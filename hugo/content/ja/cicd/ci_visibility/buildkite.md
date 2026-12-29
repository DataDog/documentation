---
aliases:
- /ja/continuous_integration/setup_pipelines/buildkite
- /ja/continuous_integration/pipelines/buildkite/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスの調査
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: ドキュメント
  text: カスタムタグとメジャーの追加による Pipeline Visibility の拡張
title: Buildkite 向け CI Visibility のセットアップ
---
## 概要 {#overview}

[Buildkite][1] は、クラウドでオーケストレーションを管理しながら、独自のインフラストラクチャ上でビルドを実行し、セキュリティを完全に制御してビルド環境をカスタマイズできる継続的インテグレーションおよびデプロイメントのプラットフォームです。

Buildkite 向け CI Visibility を設定して、リソース使用量を最適化し、オーバーヘッドを削減し、ソフトウェア開発ライフサイクルの速度と品質を向上させます。

### 互換性 {#compatibility}

| Pipeline Visibility | プラットフォーム | 定義 |
|---|---|---|
| [部分的な再試行][9] | 部分的なパイプライン | 部分的に再試行されたパイプラインの実行を表示します。|
| [Logs Analysis][22] | Logs Analysis | 関連するログに LLM (大規模言語モデル) を使用し、失敗した CI ジョブの根本原因を分析します。|
| ログの相関 | ログの相関 | パイプラインとジョブのスパンをログに関連付けます。[Logs Storage][20] が必要です。|
| インフラストラクチャメトリクスとの相関 | インフラストラクチャメトリクスとの相関 | ジョブを Buildkite エージェントの [インフラストラクチャホストメトリクス][6] に関連付けます。|
| [手動ステップ][12] | 手動ステップ | 手動でトリガーされたパイプラインを表示します。|
| [キュー時間][13] | キュー時間 | パイプラインジョブが処理される前にキューに留まる時間を表示します。|
| [カスタムタグ][10] [および実行時のメジャー][11] | 実行時のカスタムタグとメジャー | 実行時に[カスタムタグとメジャー][6]を構成します。|
| [カスタムスパン][14] | カスタムスパン | パイプラインのカスタムスパンを構成します。|
| [クリティカルパス上の CI ジョブをフィルタリング][17] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][18] | 実行時間  | パイプラインがジョブを実行している時間を確認します。|


### 用語 {#terminology}

この表は、Datadog CI Visibility と Buildkite の概念の対応関係を示しています。

| Datadog                    | Buildkite                       |
|----------------------------|---------------------------------|
| パイプライン                   | ビルド (パイプラインの実行) |
| ジョブ                        | ジョブ (ステップの実行)       |
| ステップ                       | ジョブ内のロググループ (ジョブログが必要) |

## Datadog インテグレーションの設定 {#configure-the-datadog-integration}

[Buildkite][1] の Datadog インテグレーションを設定するには:

1. Buildkite で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notification Services{{< /ui >}} に移動し、{{< ui >}}Datadog Pipeline Visibility{{< /ui >}} の横にある {{< ui >}}Add{{< /ui >}} ボタンをクリックします。
2. フォームに以下の情報を入力します。
   * {{< ui >}}Description{{< /ui >}}: `Datadog CI Visibility integration`など、将来的に統合を識別しやすくするための説明です。
   * {{< ui >}}API key{{< /ui >}}: [Datadog API キー][2]。
   * {{< ui >}}Datadog site{{< /ui >}}: `{{< region-param key="dd_site" code="true" >}}`
   * {{< ui >}}Pipelines{{< /ui >}}: すべてのパイプライン、またはトレースするパイプラインのサブセットを選択します。
   * {{< ui >}}Branch filtering{{< /ui >}}: すべてのブランチをトレースする場合は空のままにするか、トレースするブランチのサブセットを選択します。
3. {{< ui >}}Add Datadog Pipeline Visibility Notification{{< /ui >}}をクリックして統合を保存します。

### ジョブログの管理 {#manage-job-logs}

#### ログ分析 {#logs-analysis}

Logs Analysis では、LLM (大規模言語モデル) を使用して、Buildkite から送信される関連ログに基づき、ジョブの失敗を根本原因別に分類します。

詳細については、[Logs Analysis の使用][22] に関するガイドを参照してください。

Logs Analysis は、Datadog でデフォルトで有効になっています。分析用の Buildkite ジョブログを受信するには、Buildkite Agent からジョブログを OpenTelemetry ログとして [Datadog OTLP Logs エンドポイント][25] にエクスポートします。エクスポートを有効にするには、Buildkite の [OpenTelemetry ジョブログのエクスポートに関するドキュメント][24] に従います。

Logs Analysis の設定を管理するには、[CI/CD Repository settings][23] に移動し、Datadog の組織レベルまたは対象のリポジトリで Logs Analysis を設定します。

#### Logs Storage {#logs-storage}

上記のように Buildkite Agent からジョブログをエクスポートした後、[CI/CD Repository settings][23] に移動し、Datadog の組織レベルまたは対象のリポジトリで Logs Storage を有効にします。

Logs Storage は、CI Visibility とは別に課金されます。[Log Management][21] で、ログの保持期間、除外フィルター、インデックスを設定します。これらのルールを Buildkite のログに適用するには、`datadog.product:cipipeline` タグと `source:buildkite` タグでフィルタリングします。

{{% collapse-content title="Datadog Buildkite インテグレーション (レガシー)" level="h4" expanded=false id="legacy-buildkite-integration-job-log-collection" %}}

Datadog Buildkite インテグレーションは、ジョブログを収集するためのレガシーな方法です。OpenTelemetry を使用できない場合は、Datadog の担当者にお問い合わせください。

インストールと設定の手順については、[Buildkite インテグレーションのドキュメント][19] を参照してください。

<div class="alert alert-warning">このインテグレーションは、Buildkite API を通じてジョブログを取得します。ログの収集により、Buildkite API のレート制限の大部分が消費される可能性があります。</div>

{{% /collapse-content %}}

### ジョブステップの収集 {#collect-job-steps}

Datadog は、ジョブの [ロググループ][26] から各 Buildkite ジョブのステップを作成します。各ロググループは、グループ名と所要時間とともに、ジョブ配下のステップになります。

ステップにはジョブログが必要です。ステップを収集するには:

1. [ジョブログの管理](#manage-job-logs)で説明されているように、Buildkite のジョブログを Datadog に送信します。
2. [CI/CD Repository settings][23] で、Logs Analysis、Logs Storage、またはその両方を有効にします。

## 高度な設定{#advanced-configuration}

### カスタムタグの設定{#set-custom-tags}

カスタムタグは、`buildkite-agent meta-data set` コマンドを使用して Buildkite のトレースに追加できます。
`dd_tags.` で始まるキーを持つメタデータタグはすべて、ジョブとパイプラインのスパンに追加されます。これらの
タグを使用して文字列ファセットを作成し、パイプラインを検索および整理できます。

以下の YAML は、チーム名と Go のバージョンを示すタグが
設定された単純なパイプラインを示しています。

```yaml
steps:
  - command: buildkite-agent meta-data set "dd_tags.team" "backend"
  - command: go version | buildkite-agent meta-data set "dd_tags.go.version"
    label: Go version
  - commands: go test ./...
    label: Run tests
```

以下のタグは、Datadog のルートスパンと関連するジョブスパンに表示されます。

- `team: backend`
- `go.version: go version go1.17 darwin/amd64`(出力はランナーによって異なります)

結果として得られるパイプラインは以下のようになります。

{{< img src="ci/buildkite-custom-tags.png" alt="カスタムタグ付きの Buildkite パイプラインのトレース" style="width:100%;">}}

`dd-measures.` で始まるキーを持ち、数値を含むメタデータはすべて、
数値メジャーの作成に使用できるメトリックタグとして設定されます。

`buildkite-agent meta-data set` コマンドを使用して、これらのタグを作成できます。

例えば、このコマンドを使用してパイプライン内のバイナリサイズを測定できます。

```yaml
steps:
  - commands:
    - go build -o dst/binary .
    - ls -l dst/binary | awk '{print \$5}' | tr -d '\n' | buildkite-agent meta-data set "dd_measures.binary_size"
    label: Go build
```

結果として得られるパイプラインには、パイプラインスパンに以下に示すタグが含まれます。

- `binary_size: 502` (出力はファイルサイズによって異なります)

この例では、`binary_size` の値を使用して、バイナリサイズの経時的な変化をプロットできます。

### インフラストラクチャメトリクスをジョブに関連付ける {#correlate-infrastructure-metrics-to-jobs}

Buildkite エージェントを使用している場合は、ジョブを実行しているインフラストラクチャとジョブを関連付けることができます。
この機能を動作させるには、Buildkite エージェントを実行しているホストに [Datadog Agent][7] をインストールします。

## 部分パイプラインとダウンストリームパイプラインを表示する {#view-partial-and-downstream-pipelines}

以下のフィルターを使用して、[CI Visibility Explorer][15] での検索クエリをカスタマイズできます。

{{< img src="ci/partial_retries_search_tags.png" alt="[Pipeline executions](パイプライン実行) ページで、検索クエリに Partial Pipeline:retry と入力した状態" style="width:100%;">}}

| ファセット名 | ファセット ID | 可能な値 |
|---|---|---|
| [Downstream Pipeline](ダウンストリームパイプライン) | `@ci.pipeline.downstream` | `true`、`false` |
| [Manually Triggered](手動でトリガー) | `@ci.is_manual` | `true`、`false` |
| [Partial Pipeline](部分パイプライン) | `@ci.partial_pipeline` | `retry`、`paused`、`resumed` |

ページの左側にあるファセットパネルを使用して、これらのフィルターを適用することもできます。

{{< img src="ci/partial_retries_facet_panel.png" alt="[Partial Pipeline] ファセットを展開して [Retry](再試行) を選択し、[Partial Retry](部分的な再試行) ファセットを展開して true を選択した状態のファセットパネル" style="width:20%;">}}

## Datadog でパイプラインデータを可視化する {#visualize-pipeline-data-in-datadog}

[[**CI Pipeline List**](CI パイプライン一覧)][3] ページと [[**Executions**](実行)][4] ページには、パイプラインの終了後にデータが表示されます。

{{< ui >}}CI Pipeline List{{< /ui >}} ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][16] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://buildkite.com
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/ci/pipelines
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: /ja/continuous_integration/pipelines/buildkite/#view-partial-and-downstream-pipelines
[6]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[7]: /ja/agent/
[8]: /ja/continuous_integration/pipelines/buildkite/#correlate-infrastructure-metrics-to-jobs
[9]: /ja/glossary/#partial-retry
[10]: /ja/glossary/#custom-tag
[11]: /ja/glossary/#custom-measure
[12]: /ja/glossary/#manual-step
[13]: /ja/glossary/#queue-time
[14]: /ja/glossary/#custom-span
[15]: /ja/continuous_integration/explorer
[16]: /ja/continuous_integration/search/#search-for-pipelines
[17]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[18]: /ja/glossary/#pipeline-execution-time
[19]: /ja/integrations/buildkite/
[20]: /ja/continuous_integration/pipelines/buildkite/#logs-storage
[21]: /ja/logs/
[22]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[23]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[24]: https://buildkite.com/docs/agent/self-hosted/monitoring-and-observability/tracing#exporting-job-logs-as-opentelemetry-logs
[25]: /ja/opentelemetry/setup/otlp_ingest/logs/
[26]: https://buildkite.com/docs/pipelines/configure/managing-log-output