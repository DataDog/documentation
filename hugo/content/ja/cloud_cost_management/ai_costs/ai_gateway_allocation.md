---
description: ゲートウェイが報告するトークン使用量を使用して、リクエストを送信したチーム、ユーザー、またはサービス間で共有 AI ゲートウェイの支出を分割します。
further_reading:
- link: /cloud_cost_management/ai_costs
  tag: ドキュメント
  text: AI コスト
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: ドキュメント
  text: カスタム配分ルール
- link: /llm_observability/
  tag: ドキュメント
  text: エージェントの可観測性
title: AI ゲートウェイの配分
---
<div class="alert alert-info">カスタム AI ゲートウェイ配分はプレビュー版です。</div>

## 概要{#overview}

チームが共有 AI ゲートウェイ経由で LLM リクエストを送信する場合、プロバイダーの請求書にはそのトラフィックが単一の API キーまたはプロジェクトの下で表示されます。AI ゲートウェイを接続して、ゲートウェイが報告するトークン使用量に基づき、リクエストを送信したチーム、ユーザー、またはサービス間でその支出を分割します。

[**Connect your AI Gateway**](AI ゲートウェイを接続) フローでは、ゲートウェイが報告するトークン使用量に応じて各プロバイダーの請求を分割する [カスタム配分ルール][1] が生成されます。

## 要件{#requirements}

AIゲートウェイを接続するには、以下が必要です。

- Cloud Cost Management 用に設定された、以下の AI プロバイダーのうち少なくとも 1 つ: 
  - [Anthropic][2]
  - [OpenAI][3]
- ゲートウェイのトークン使用量のソース: 
  - [Agent Observability][4] (`ml_obs.span.llm.*.tokens` メトリクスを報告)
  - [LiteLLM 統合][5] (`litellm.*_tokens.metric.count` メトリクスを報告)
- `cloud_cost_management_write`権限

プロバイダーの請求情報が Cloud Cost Management に接続されており、**かつ**使用量のデータソースがそのプロバイダーへのリクエストを報告している場合にのみ、そのプロバイダーを配分の対象にできます。

## ゲートウェイ配分ルールの作成 {#create-gateway-allocation-rules}

1. [**Cloud Cost** > **Summarize** > **AI**][6] に移動し、[**Connect your AI Gateway**] をクリックします。

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-connect-button.png" alt="Cloud Cost Management の [AI Costs](AI コスト) ページのヘッダーで、[Connect Your AI Gateway](AI ゲートウェイを接続) ボタンが強調表示されています。" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

[2. **Select usage metric**](使用量メトリクスの選択): 使用量テレメトリの取得元を選択します。
   - [**Agent Observability**] または [**LiteLLM**] を選択します。
   - 使用量メトリクスをフィルタリングして、ゲートウェイのトラフィックに絞り込みます (例: `service:ai_gateway`)。LiteLLM の場合は、代わりに [**Allocate my costs based on the entire metric**](メトリクス全体に基づいてコストを配分) を選択することもできます。
   - AI 支出の内訳に使用するタグを最大 3 つ選択します (例: `team`、`user`、または `service`)。
[3. **Match to bills**](請求書との照合): 分割するプロバイダーの請求書を選択します。各プロバイダーについて、その請求書におけるゲートウェイの支出を特定する請求書フィルターを追加します (例: Anthropic の場合は `api_key_name:gateway_api_key`、OpenAI の場合は `project_name:ai_gateway`)。請求書フィルターは `is` 演算子をサポートしています。
[4. **Confirm coverage**](カバレッジの確認): 7 日間について、トークンタイプごとに、プロバイダーが報告したトークンのうち使用量ソースが把握している割合を確認します。トークンタイプのカバレッジが 100% を超える場合は、使用量フィルターと請求書フィルターが同じ API キーまたはプロジェクトを対象としていることを確認してください。詳細については、[ゲートウェイコストの配分方法](#how-gateway-costs-are-allocated)を参照してください。

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-coverage.png" alt="[Connect your AI Gateway] フローの [Confirm coverage] ステップで、Anthropic の出力、入力、キャッシュ読み取り、キャッシュ書き込みトークンのカバレッジの割合が表示されています。" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

このフローでは、入力、出力、キャッシュ読み取り、キャッシュ書き込みトークンなど、プロバイダーとトークンタイプの組み合わせごとに 1 つの配分ルールが作成されます。

ルールが処理されると、選択したタグがプロバイダーコストに追加されます。これらのタグは、[Cloud Cost Explorer][7]、ダッシュボード、[コストレポート][8]、[モニター][9]、[予算][10] など、Cloud Cost Management 全体で使用できます。

## ゲートウェイコストの配分方法 {#how-gateway-costs-are-allocated}

ゲートウェイ配分ルールは、ゲートウェイのトークン使用量と、同じ請求範囲に対してプロバイダーが報告したトークン使用量を比較します。モデルと日付ごとに、**カバレッジ**は、ゲートウェイのトークン数をプロバイダーが報告したトークン数で割った値です。例えば、プロバイダーが報告した出力トークン数が 100,000 トークンで、ゲートウェイが報告した出力トークン数が 80,000 トークンの場合、カバレッジは 80% となります。

- カバレッジの対象となるコストは、各タグ値のトークン使用量に応じて、選択したタグに配分されます。
- 残りのコストは `uninstrumented` に配分されます。これは、ゲートウェイをバイパスしたリクエストなど、ゲートウェイが報告しなかった請求範囲内の支出を表します。
- カバレッジの上限は 100% です。ゲートウェイがプロバイダーよりも多くのトークンを報告した場合、コストの全額が選択したタグに配分されます。
- プロバイダーがある日のあるモデルのトークン使用量を報告しなかった場合、そのコストは配分されません。

## ゲートウェイ配分ルールの管理 {#manage-gateway-allocation-rules}

[**Connect your AI Gateway**] フローによって作成されたルールは、[カスタム配分ルール][1] ページの [**AI Gateway Rules**](AI ゲートウェイルール) セクションにプロバイダーごとにグループ化されて表示されます。ゲートウェイルールの表示や削除は可能ですが、編集や無効化はできません。ゲートウェイの設定を変更するには、そのルールを削除してから、[**Connect your AI Gateway**] フローを再度実行します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[2]: /ja/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[3]: /ja/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[4]: /ja/llm_observability/
[5]: /ja/integrations/litellm/
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: https://app.datadoghq.com/cost/explorer
[8]: /ja/cloud_cost_management/reporting
[9]: /ja/cloud_cost_management/cost_changes/monitors
[10]: /ja/cloud_cost_management/planning/budgets