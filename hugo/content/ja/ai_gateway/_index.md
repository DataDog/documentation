---
aliases:
- /ja/llm_observability/configure/ai_gateway/
description: LLM へのリクエストを Datadog AI Gateway 経由でルーティングし、モデルへのアクセス、ルーティング、支出を制御するとともに、Agent
  Observability でリクエストを監視します。
further_reading:
- link: /llm_observability/
  tag: ドキュメント
  text: Agent Observability
- link: /account_management/personal-access-tokens/
  tag: ドキュメント
  text: 個人アクセストークン
- link: /account_management/org_settings/service_accounts/
  tag: ドキュメント
  text: サービスアカウント
- link: /ai_gateway/getting_started/
  tag: ドキュメント
  text: AI Gateway を始める
- link: https://www.datadoghq.com/blog/govern-access-datadog-ai-gateway/
  tag: ブログ
  text: Datadog AI Gateway で LLM トラフィックを管理し、支出を制御する
title: AI Gateway
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

Datadog の AI Gateway を使用すると、エージェントやアプリケーションのトラフィックを単一のエンドポイント経由でルーティングし、組織による LLM (大規模言語モデル) の使用方法を管理できます。すべてのリクエストが単一の制御点を通るようになるため、以下のことが可能になります。

- 1 つのエンドポイントと 1 セットの Datadog 資格情報を使用して、複数のプロバイダーのモデルを呼び出す
- [ルーティングルール](/ai_gateway/routing/)と順序付けられたフォールバックを使用して、呼び出し元に安定したモデル識別子を提供する
- 各モデルを使用できるチーム、ユーザー、サービスアカウントを[アクセスポリシー](/ai_gateway/access_control/)で制御する
- [サブスクリプションプロバイダー](/ai_gateway/providers/#use-subscription-providers)を使用して、Claude Code と Codex の使用料を各ユーザー個人の Claude または ChatGPT のサブスクリプションに請求する
- [予算](/ai_gateway/spend_controls/#set-budgets)を使用して、支出を追跡および制限する
- [レート制限](/ai_gateway/spend_controls/#set-rate-limits)を使用して、1 分あたりのリクエスト数、トークン数、支出に上限を設定する
- AI Guard を活用した[ガードレール](/ai_gateway/security/#apply-guardrails)でプロンプトとレスポンスを評価する
- Agent Observability でスパンを使用してリクエストを調査する

## 開始する {#get-started}

[AI Gateway 経由で最初のリクエストを送信](/ai_gateway/getting_started/)し、Agent Observability でそのリクエストを確認します。

## 構成ガイド {#configuration-guides}

| タスク | ガイド |
|---|---|
| プロバイダーアカウントを接続してモデルを検出する | [プロバイダーを接続する](/ai_gateway/providers/) |
| リクエストを承認し、リクエスト形式、エンドポイント、モデル識別子を選択する | [リクエストを送信する](/ai_gateway/requests/) |
| コーディングエージェントを Trajectory に接続するか、クライアントと SDK を設定する | [アプリケーションを接続する](/ai_gateway/applications/) |
| モデルエイリアスの作成、セッションごとのトラフィックの分割、タスクごとのルーティング、フォールバックの追加を行う | [リクエストをルーティングする](/ai_gateway/routing/) |
| モデルとルーティングルールへのアクセス権を付与する | [モデルアクセスの制御](/ai_gateway/access_control/) |
| 予算とレート制限を設定する | [支出と使用量を制御する](/ai_gateway/spend_controls/) |
| ガードレールを適用し、記録されたプロンプトと応答の内容を制御する | [セキュリティとデータ取得](/ai_gateway/security/) |
| 使用量を確認し、リクエストを検査する | [AI Gateway のアクティビティを監視する](/ai_gateway/observability/) |
| ゲートウェイを計画して運用する | [ベストプラクティス](/ai_gateway/best_practices/) |
| 失敗したリクエストや欠落したリクエストを診断する | [トラブルシューティング](/ai_gateway/troubleshooting/) |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}