---
aliases:
- /ja/bits_ai/ai_credits/
description: AI クレジットの仕組み、消費対象となる製品、料金モデル、および組織での使用状況を管理する方法について理解します。
further_reading:
- link: /account_management/billing/ai_credit_limits/
  tag: ドキュメント
  text: AI クレジット制限事項
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Code
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
- link: /actions/agents/
  tag: ドキュメント
  text: Bits Agent Builder
- link: /bits_ai/bits_remediation/
  tag: ドキュメント
  text: Bits Remediation
- link: /synthetics/bits_testing/
  tag: ドキュメント
  text: Bits Testing
title: AI クレジット
---
## 概要 {#overview}

AI クレジットは、Datadog が AI 製品の使用量を測定および請求する方法です。1 つの AI クレジットは、Datadog の AI 製品によって実行されるインテリジェントな作業の単位を表します。

このページを使用して、AI クレジットを消費する製品、料金の仕組み、使用状況の追跡方法、および組織のアクセス制御方法について理解しましょう。

## AI クレジットで請求される AI 製品 {#ai-products-billed-in-ai-credits}

以下の製品は AI クレジットを消費します。

| 製品 | 機能 |
|---|---|
| [Bits Chat][1] | テレメトリの検索と分析、ダッシュボードとノートブックの作成、自然言語によるモニター調査を行います。|
| [Bits Investigation][3] | アラートの自動調査、テレメトリの相関付け、根本原因の特定、影響の要約、および修復の適用を行います。|
| [Bits Code][2] | AI アシストによるコード生成、レビュー、デバッグを活用し、Datadog のコンテキストを迅速な問題修正につなげます。|
| [Bits Agent Builder][4] | インシデント対応やカスタムレポート作成など、価値の高いワークフローを自動化するカスタム AI エージェントを構築します。|
| [Bits Database Optimization][11] | Bits AI によって特定されたデータベースクエリの最適化をレビューし、実装します。|
| [Bits Remediation][12] | ガードレールによって管理される自動修復アクションを使用して、Datadog から直接問題を修正します。|
| [Bits Testing][13] | アプリケーションを調べて重要なユーザージャーニーをマッピングし、カバレッジギャップを埋める Synthetic テストを生成します。|

## 料金 {#pricing}

現在の料金については、[Datadog 料金ページ][5]を参照してください。AI クレジットには 3 つの料金階層があり、組み合わせて使用できます。

| 料金階層 | 仕組み |
|---|---|
| 年次コミット | 12 か月の契約で、毎月請求されます。クレジットは 1 か月あたり 500 のバンドルで購入されます。|
| 月次コミット | 月単位の契約で、年次コミットメントは不要です。クレジットは 1 か月あたり 500 のバンドルで購入されます。|
| オンデマンド | コミットメントは不要です。実際の使用量に基づいて毎月請求されます。|

### 請求サイクル {#billing-cycle}

AI クレジットは、毎月 1 日の 00:00 (UTC) にリセットされます。未使用のコミットクレジットは、翌月に繰り越されません。

### 超過分 {#overages}

使用量が月次コミットを超えた場合、追加のクレジットがオンデマンド料金で自動的に請求されます。

## 管理者制御 {#admin-controls}

使用状況の追跡と製品へのアクセスは、[**プランと使用量 > AI クレジット**][6]で管理されます。管理者はそこから以下の操作が可能です。

- **使用量の表示**: AI 製品ごとの内訳を含め、当月のクレジット消費量を確認できます。
- **AI クレジットを利用する AI 製品の有効化または無効化**: 単一の組織レベルの切り替えスイッチで、AI クレジットを利用するすべての AI 製品を制御します。無効にすると、ユーザーが製品画面や過去の結果を表示することはできますが、新しいリクエストはブロックされます。

{{< img src="account_management/billing/view-ai-credit-usage.png" alt="AI 製品の切り替えスイッチが有効になっている状態、Cost Overview セクション、および Bits Agent Builder、Bits Chat、Bits Code、Bits Investigations の AI クレジットごとの内訳を示す棒グラフ付きの Usage Overview セクションが表示された、AI クレジットページ" >}}

組織、ロール、ユーザー、またはサービスアカウントレベルで AI クレジット消費量に上限を設定するには、[AI クレジット制限事項][8]を参照してください。

Bits Chat では、{{< ui >}}Turbo{{< /ui >}} モードの応答は {{< ui >}}Standard{{< /ui >}} モードの応答の最大 2 倍の AI クレジットを消費する場合があります。Turbo の利用には、Bits Chat の他の利用と同じ AI クレジットの上限が適用されます。Bits Chat ページの [Turbo モード][14]セクションを参照してください。

### 特定の製品を無効にする {#disable-specific-products}

Datadog Standard Role では、すべての AI クレジット製品がデフォルトで有効になっています。特定の製品を無効にするには、ユーザーまたはロールごとに以下の権限を削除します。

| 製品 | 権限 |
|---|---|
| [Bits Chat][1] | Bits Chat Access |
| [Bits Investigation][3] | Bits Investigations Write |
| [Bits Code][2] | Bits Code Write |
| [Bits Agent Builder][4] | Bits Agent Builder Write、Bits Agent Builder Run |
| [Bits Testing][13] | Synthetics Write\* |

\***注**: Synthetics Write を削除すると、ユーザーは Synthetic テストの作成、編集、削除もできなくなります。

権限を管理するには、[**組織の設定 > ロール**][7]に移動し、ロールを選択して、該当する権限を切り替えます。

## 請求エンリッチメント {#billing-enrichment}

請求エンリッチメントは、ユーザーのメールアドレスを結合キーとして使用し、[リファレンステーブル][9]からユーザーの AI クレジット使用量にタグを追加します。たとえば、`vp_name` または `director_name` などのタグを追加して、組織構造別に AI クレジット使用量の内訳を表示します。

請求エンリッチメントを設定するには、以下の手順に従います。

1. ユーザーのメールアドレスの列と、タグとして公開するその他の列を含む[リファレンステーブル][9]を作成します。
2. [**Bits AI > AI クレジット管理 > 請求エンリッチメント**][10]で、**請求エンリッチメントを有効にする**をオンにします。
3. **リファレンステーブル**、Datadog が結合に使用する**メールの一致列**、およびタグとして公開する **エンリッチメント列**を選択します。すべての列を含めるには、エンリッチメント列を空白のままにします。

Datadog は、請求エンリッチメントを有効にした後に処理する使用量に対して、リファレンステーブルからタグを追加します。それ以前に記録された使用量はリッチ化されません。

## 使用状況を監視する {#monitor-usage}

| 製品 | メトリクス | 説明 |
|---|---|---|
| [Bits Chat][1] | `datadog.estimated_usage.bits_chat.ai_credits` | Bits Chat によって消費された AI クレジット。|
| [Bits Investigation][3] | `datadog.estimated_usage.bits_investigation.ai_credits` | Bits Investigation によって消費された AI クレジット。|
| [Bits Code][2] | `datadog.estimated_usage.bits_code.ai_credits` | Bits Code によって消費された AI クレジット。|
| [Bits Agent Builder][4] | `datadog.estimated_usage.bits_agent_builder.ai_credits` | Bits Agent Builder によって消費された AI クレジット。|
| [Bits Testing][13] | `datadog.estimated_usage.bits_testing.ai_credits` | Bits Testing によって消費された AI クレジット。|

各メトリクスは 1 つの製品を対象としていますが、[**AI クレジット管理**][10]ページにはすべての製品の合計が表示されます。これらのメトリクスは推定値です。請求される使用量については、[**プランと使用量 > AI クレジット**][6]を使用します。

**注:** AI クレジット管理ページには、ログイン中の組織の使用量のみが表示されます。親組織では、`datadog.estimated_usage.*.ai_credits` メトリクスに子組織の使用状況も含まれ、`child_org_name` でタグ付けされます。現在の組織のみのメトリクス使用量を確認するには、`child_org_name:self` でメトリクスをフィルタリングします。

## 可用性 {#availability}

AI クレジットは、以下を除くすべての Datadog のお客様が利用できます。

- **FedRAMP** のお客様 (AI クレジット製品がサポートされていない)。
- アカウントチームを通じて AI 機能を明示的にオプトアウトしたお客様。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/
[2]: /ja/bits_ai/bits_code/
[3]: /ja/bits_ai/bits_investigation/
[4]: /ja/actions/agents/
[5]: https://www.datadoghq.com/pricing/?site=us&product=ai-credits#products
[6]: https://app.datadoghq.com/billing/ai-credits
[7]: https://app.datadoghq.com/account/login?next=%2Forganization-settings%2Froles
[8]: /ja/account_management/billing/ai_credit_limits/
[9]: /ja/reference_tables/
[10]: https://app.datadoghq.com/bits-ai/ai-credits-management
[11]: /ja/database_monitoring/bits_database_optimization/
[12]: /ja/bits_ai/bits_remediation/
[13]: /ja/synthetics/bits_testing/
[14]: /ja/bits_ai/bits_chat/#turbo-mode