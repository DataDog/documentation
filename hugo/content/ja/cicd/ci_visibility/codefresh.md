---
aliases:
- /ja/continuous_integration/setup_pipelines/codefresh
- /ja/continuous_integration/pipelines/codefresh/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスの調査
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI 可視性のトラブルシューティング
title: CI 可視性のための Codefresh セットアップ
---
## 概要 {#overview}

[Codefresh][1] は、Kubernetes 向けに構築された継続的インテグレーションおよびデリバリープラットフォームであり、アプリケーションのビルド、テスト、デプロイを効率化する自動化機能を提供します。

Codefresh の CI 可視性を設定して、パイプラインの各ステップに関するデータを収集し、パフォーマンスのボトルネックを分析し、運用上の課題に対処し、デプロイワークフローを監視します。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義 |
|---|---|---|
| [部分的な再試行][7] | 部分的なパイプライン | 部分的に再試行されたパイプラインの実行を表示します。|
| [手動ステップ][8] | 手動ステップ | 手動でトリガーされたパイプラインを表示します。|
| [パラメータ][9] | パラメータ | パイプラインのトリガー時にカスタムパラメータ(例: [Codefresh 変数][6])を設定します。|
| [パイプラインの失敗理由][10] | パイプラインの失敗理由 | エラーメッセージからパイプラインの失敗理由を特定します。|
| [クリティカルパス上の CI ジョブをフィルタリング][12] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][13] | 実行時間  | パイプラインがジョブを実行していた時間を表示します。|

## Datadog インテグレーションの設定 {#configure-the-datadog-integration}

[Codefresh][1] の Datadog インテグレーションを設定するには:

1. Codefresh で **[[Account Settings > Configuration > Integrations][2]](アカウント設定 > 構成 > インテグレーション)** に移動し、Datadog の行にある {{< ui >}}Configure{{< /ui >}} をクリックします。
2. {{< ui >}}Add Integration{{< /ui >}}をクリックします。
3. フォームに以下の情報を入力します:
   * {{< ui >}}Datadog site{{< /ui >}}: `{{< region-param key="dd_site" code="true" >}}` をドロップダウンから選択します。
   * {{< ui >}}Token{{< /ui >}}: [Datadog API キー][3] を追加します。
4. {{< ui >}}Save{{< /ui >}}をクリックして、インテグレーションを保存します。

## Datadog でのパイプラインデータの可視化 {#visualize-pipeline-data-in-datadog}

[**[CI Pipeline List]**][4](CI パイプラインリスト) ページと [**[Executions]**][5](実行) ページには、パイプラインの完了後にデータが表示されます。

{{< ui >}}CI Pipeline List{{< /ui >}}ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][11] を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://codefresh.io/
[2]: https://g.codefresh.io/account-admin/account-conf/integration/datadog
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://codefresh.io/docs/docs/codefresh-yaml/variables/#user-provided-variables
[7]: /ja/glossary/#partial-retry
[8]: /ja/glossary/#manual-step
[9]: /ja/glossary/#parameter
[10]: /ja/glossary/#pipeline-failure
[11]: /ja/continuous_integration/search/#search-for-pipelines
[12]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[13]: /ja/glossary/#pipeline-execution-time