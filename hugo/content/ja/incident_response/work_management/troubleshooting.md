---
aliases:
- /ja/service_management/case_management/troubleshooting/
- /ja/incident_response/case_management/troubleshooting/
title: トラブルシューティング
---
## 概要 {#overview}

このガイドは、Work Management におけるサードパーティのインテグレーションに関する問題を解決するためのものです。引き続き問題が解決しない場合は、[Datadog サポート][1]へお問い合わせください。

## Jira {#jira}

カスタムフィールドを持つ Jira 課題タイプ、非公開の Jira プロジェクト、およびオンプレミスの Jira インスタンスはサポートされていません。同期による Jira チケットの自動作成で問題が発生している場合は、以下のセクションを参照してください:

### 構成{#configuration}

1. Jira インテグレーションの設定画面のドロップダウンに Jira プロジェクトが表示されない場合は、`manage_integrations` 権限を持っていることを確認してください。

1. Jira からイベントを受信するように Webhook が設定されていることを確認してください。

### 同期と更新 {#syncing-and-updates}

1. Jira 課題と同期されているワークアイテムを別の Work Management プロジェクトに移動すると、同期は停止します。移動後、新しいプロジェクトのワークアイテムには Jira 課題が添付されません。
1. Jira のワークフローで許可されていない方法でワークアイテムのステータスを更新すると、ワークアイテムはステータスマッピングと同期されなくなります。
1. Work Management または Jira のいずれかで行われたコメントの更新 (削除を含む) は、もう一方には反映されません。
1. 双方向インテグレーションが有効になった後に作成されたワークアイテムのみが同期されます。Datadog は、インテグレーションが有効になる前に存在していたワークアイテムを遡及的に同期することはありません。

### Jira 課題の報告者 {#jira-issue-reporter}

1. Jira 課題の報告者が、Jira インテグレーションを設定した Datadog ユーザーとして反映される場合がいくつかあります。これらのシナリオには以下が含まれます:
    - ワークアイテムを作成した Datadog ユーザーが Jira アカウントを持っていない場合
    - Jira ユーザーがメールアドレスを非公開にしている場合
1. ミラーリングされた Jira 課題の報告者が更新されても、[created by] (作成者) フィールドは編集できないため、Work Management には反映されません。



[1]: https://docs.datadoghq.com/ja/help/