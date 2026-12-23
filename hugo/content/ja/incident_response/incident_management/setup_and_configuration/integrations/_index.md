---
aliases:
- /ja/service_management/incident_management/integrations/
- /ja/service_management/incident_management/incident_settings/integrations/
- /ja/incident_response/incident_management/integrations
description: Datadog Incident Management をサードパーティ製ツールと接続し、ワークフローの自動化、コミュニケーションの同期、インシデント対応の効率化を実現する方法を学びます。
title: インシデントインテグレーション
---
## 概要 {#overview}

Datadog Incident Management は、サードパーティ製プラットフォームと統合し、コラボレーションと対応をサポートします。インテグレーションにより、インシデントワークフローをチケットシステム、コミュニケーションチャネル、ステータスページと接続できるため、チームは既存のツールを使って連携し、インシデントをエスカレーションして解決できます。

Datadog Incident Management のインテグレーションを使用して、以下を行います。

- **ワークフローの自動化:** Datadog のインシデントから直接、外部システムでのアクション (Jira チケットの作成や Statuspage の更新など) をトリガーします。
- **コミュニケーションの集約:** インシデントの更新情報や通知をチャットツール、チケットプラットフォーム、オンコールシステムと同期し、関係者に最新情報を伝えます。
- **対応のカスタマイズ:** 組織のインシデント対応プロセスに合わせてインテグレーション設定を調整し、適切なタイミングで適切な担当者やシステムが関与できるようにします。

## インテグレーション設定 {#integration-settings}

[**Incident Settings**](インシデント設定) ページから、インシデント関連のインテグレーションを設定および管理します。Slack や Microsoft Teams などのツールを接続して、インシデント発生時の通知、チケット作成、コラボレーションを自動化します。

Incident Management をサードパーティ製アプリケーションと統合するには、[Datadog インテグレーションライブラリ][1]からそのアプリケーションのインテグレーションをインストールします。

次に、[**[Incidents] (インシデント) > [Settings] (設定) > [Integrations] (インテグレーション)**][2] に移動して、Incident Management 用のインテグレーションを設定します。

## セットアップ {#setup}

{{< whatsnext desc="Datadog Incident Management のコンテキスト内で、以下のインテグレーションを設定して使用します。">}}
    {{< nextlink href="/incident_response/incident_management/integrations/slack" >}}Slack{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/microsoft_teams" >}}Microsoft Teams{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/google_meet" >}}Google Meet{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration" >}}Zoom{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/google_chat" >}}Google Chat{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/jira" >}}Jira{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/servicenow" >}}ServiceNow{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/status_pages" >}}ステータスページ{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/statuspage" >}}Atlassian Statuspage{{< /nextlink >}}
{{< /whatsnext >}}

## その他のインテグレーション {#other-integrations}

Incident Managementは、以下とも統合されます。

- [Datadog On-Call][3] (インシデントからオンコールチームを呼び出すため)。Incident Management では、関連するインシデントが解決されたときに、紐づけられた On-Call の呼び出しを自動的に解決済みにするよう設定できます。
- [PagerDuty][4] および [Opsgenie][5] (オンコールエンジニアにインシデント通知を送信するため)。PagerDuty を使用すると、関連する Datadog インシデントが解決されたときに、関連付けられた PagerDuty インシデントを自動的に解決することもできます。
- [Confluence][6] および [Google Drive][7] (インシデントのポストモーテムを保存するため)。これを設定するには、Confluence または Google Drive を保存場所として指定した [ポストモーテムテンプレート][8] を作成します。
- [Webhooks][9] (Webhook を使用してインシデント通知を送信するため (例: [Twilio への SMS 送信][10]))。

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/incidents/settings#Integrations
[3]: /ja/incident_response/on-call/
[4]: /ja/integrations/pagerduty/
[5]: /ja/integrations/opsgenie/
[6]: /ja/integrations/confluence/
[7]: /ja/integrations/google-drive/
[8]: /ja/incident_response/incident_management/setup_and_configuration/templates/#save-location
[9]: /ja/integrations/webhooks/
[10]: /ja/integrations/webhooks/#sending-sms-through-twilio