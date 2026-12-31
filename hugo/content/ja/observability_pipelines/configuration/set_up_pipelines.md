---
aliases:
- /ja/observability_pipelines/set_up_pipelines/
description: Observability Pipelines のパイプラインのソース、プロセッサ、送信先を設定する方法を学びます。
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/pipeline_simulation/
  tag: ドキュメント
  text: Pipeline Simulation を使用して、プロセッサを追加、更新、検証します。
- link: observability_pipelines/configuration/update_existing_pipelines/
  tag: ドキュメント
  text: 既存のパイプラインを更新する
- link: observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
  tag: ドキュメント
  text: Observability Pipelines の高度な Worker 構成
- link: observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
  tag: ドキュメント
  text: ホスト上で複数のパイプラインを実行する
- link: observability_pipelines/guide/manage_pipelines_with_terraform_and_api/
  tag: ドキュメント
  text: API または Terraform を使用して Observability Pipelines を管理する
- link: observability_pipelines/monitoring_and_troubleshooting/troubleshooting/
  tag: ドキュメント
  text: Observability Pipelinesのトラブルシューティング
title: パイプラインのセットアップ
---
## 概要 {#overview}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Observability Pipelines は、選択した <a href="/getting_started/site">Datadog サイト</a>で早期オンボーディングをご利用いただけます ({{< region-param key="dd_site_name" >}}).Observability Pipelines Worker は、まだ FIPS(米国連邦情報処理標準)に準拠していません。早期オンボーディングをリクエストするには、<a href="/help/">Datadog Support</a>またはアカウントチームにお問い合わせください。</div>
{{< /site-region >}}

<div class="alert alert-info">このドキュメントで説明されているパイプラインとプロセッサは、オンプレミスのログ環境に固有のものです。クラウドベースのログを集約、処理、ルーティングするには、<a href="https://docs.datadoghq.com/logs/log_configuration/pipelines/?tab=source">Log Management Pipelines</a>を参照してください。</div>

Observability Pipelines では、パイプラインは 3 種類のコンポーネントで構成される一連の経路です: 
- [ソース][1]: データソース (Datadog Agent など)からデータを受信します。
- [プロセッサ][2]: データをエンリッチして変換します。
- [送信先][3]: 処理されたデータの送信先です。

{{< img src="observability_pipelines/archive_log_pipeline.png" alt="1 つのソースが 2 つのプロセッサグループと 2 つの送信先に接続されているパイプライン" style="width:100%;" >}}

以下のいずれかの方法でパイプラインを作成できます。

- [パイプライン UI](#set-up-a-pipeline-in-the-ui)
- [API](#set-up-a-pipeline-with-the-api)
- [Terraform](#set-up-a-pipeline-with-terraform)

UI で作成したパイプラインをプログラムでデプロイする場合は、[パイプライン構成を JSON または Terraform にエクスポートする][14]を参照してください。

## UI でパイプラインを設定する {#set-up-a-pipeline-in-the-ui}

### パイプラインコンポーネントを設定する {#set-up-pipeline-components}

{{< tabs >}}
{{% tab "ログ" %}}

1. [Observability Pipelines][1] に移動します。
1. ユースケースに基づいて[テンプレート][2]を選択するか、{{< ui >}}New Pipeline{{< /ui >}}をクリックして {{< ui >}}Logs Pipeline{{< /ui >}}を選択します。
1. [ログソース][3]を選択して設定します。ソースを追加するには、[別のソースを追加](#add-another-log-source)を参照してください。
1. 処理されたログの[送信先][5]を選択して設定します。
1. ソースごと、または共有のプロセッサ（{{< tooltip glossary="プレビュー" case="title" >}})を複数のソースに追加するには: 
    1. ソースをクリックし、パネルの{{< ui >}}Source-Level Processors{{< /ui >}}タブを選択します。
    1. Add [processors][4].
    - 詳細については、[ソースごとおよび共有のプロセッサ][7]を参照してください。
1. プロセッサグループの{{< ui >}}Edit{{< /ui >}}をクリックし、[Pipeline Simulation][6]を使用して[プロセッサ][4]を追加、更新、検証します。
    - **注**: 
      - パイプラインキャンバスには、プロセッサグループを 25 個、プロセッサを合計 150 個まで配置できます。
      - プロセッサをコピーする場合は、そのプロセッサのコピーアイコンをクリックしてから、`command-v`を使用して貼り付けます。

#### 別のソースを追加 {#add-another-log-source}

{{< img src="observability_pipelines/setup/another_source.png" alt="2 つのソースが 1 つのプロセッサグループと 1 つの送信先にログを送信しているパイプラインページ。" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_source %}}

#### 別のプロセッサグループを追加 {#add-another-processor-group}

{{< img src="observability_pipelines/setup/another_processor_group.png" alt="2 つのプロセッサグループが同じ送信先にログを送信しているパイプラインページ" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_processor_group %}}

#### 別のプロセッサと送信先のセットを追加 {#add-another-set-of-processors-and-destinations}

{{< img src="observability_pipelines/setup/another_set_processor_destination.png" alt="2 つのプロセッサグループが 2 つの異なる送信先にログを送信しているパイプラインページ。" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_set_of_processors_and_destinations %}}

#### プロセッサグループに別の送信先を追加 {#add-another-destination-to-a-processor-group}

{{< img src="observability_pipelines/setup/another_destination.png" alt="1 つのプロセッサグループが 2 つの異なる送信先にログを送信しているパイプラインページ。" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_destination %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/explore_templates/
[3]: /ja/observability_pipelines/sources/?tab=logs#sources
[4]: /ja/observability_pipelines/processors/
[5]: /ja/observability_pipelines/destinations/?tab=logs#destinations
[6]: /ja/observability_pipelines/configuration/pipeline_simulation/
[7]: /ja/observability_pipelines/processors#per-source-and-shared-processors
[11]: /ja/observability_pipelines/search_syntax/logs/

{{% /tab %}}
{{% tab "メトリクス" %}}

1. [Observability Pipelines][1] に移動します。
1. [Metric Tag Governance][2] テンプレートを選択するか、{{< ui >}}New Pipeline{{< /ui >}}をクリックして {{< ui >}}Metrics Pipeline{{< /ui >}}を選択します。
1. [メトリクスソース][3]を選択して設定します。ソースを追加するには、[別のソースを追加](#add-another-metrics-source)を参照してください。
1. 処理されたメトリクスの[送信先][5]を選択して設定します。
1. ソースごと、または共有のプロセッサ（{{< tooltip glossary="プレビュー" case="title" >}})を複数のソースに追加するには: 
    1. ソースをクリックし、パネルの{{< ui >}}Source-Level Processors{{< /ui >}}タブを選択します。
    1. Add [processors][4].
    - 詳細については、[ソースごとおよび共有のプロセッサ][7]を参照してください。
1. プロセッサグループの {{< ui >}}Edit{{< /ui >}}をクリックし、[Pipeline Simulation][6] を使用して[プロセッサ][4]を追加、更新、検証します。
    - **注**: 
      - パイプラインキャンバスには、プロセッサグループを 25 個、プロセッサを合計 150 個まで配置できます。
      - プロセッサをコピーする場合は、そのプロセッサのコピーアイコンをクリックしてから貼り付けます (Mac では `Cmd+V`、Windows/Linux では `Ctrl+V`)。

#### 別のソースを追加 {#add-another-metrics-source}

{{< img src="observability_pipelines/setup/another_source_metrics.png" alt="2 つのソースが 1 つのプロセッサグループと 1 つの送信先にメトリクスを送信しているパイプラインページ。" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_source %}}

#### 別のプロセッサグループを追加 {#add-another-processor-group-1}

{{< img src="observability_pipelines/setup/another_processor_group_metrics.png" alt="2 つのプロセッサグループが同じ送信先にメトリクスを送信しているパイプラインページ" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_processor_group %}}

#### 別のプロセッサと送信先のセットを追加 {#add-another-set-of-processors-and-destinations-1}

{{< img src="observability_pipelines/setup/another_set_processor_destination_metrics.png" alt="2 つのプロセッサグループが 2 つの異なる送信先にメトリクスを送信しているパイプラインページ" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_set_of_processors_and_destinations %}}

#### プロセッサグループに別の送信先を追加 {#add-another-destination-to-a-processor-group-1}

{{< img src="observability_pipelines/setup/another_destination_metrics.png" alt="1 つのプロセッサグループが 2 つの異なる送信先にメトリクスを送信しているパイプラインページ" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_destination %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/explore_templates/?tab=metrics#metric-tag-governance
[3]: /ja/observability_pipelines/sources/?tab=metrics#sources
[4]: /ja/observability_pipelines/processors/?tab=metrics#processors
[5]: /ja/observability_pipelines/destinations/?tab=metrics#destinations
[6]: /ja/observability_pipelines/configuration/pipeline_simulation/
[7]: /ja/observability_pipelines/processors#per-source-and-shared-processors
[11]: /ja/observability_pipelines/search_syntax/metrics/

{{% /tab %}}
{{< /tabs >}}

### Worker をインストールしてパイプラインをデプロイ {#install-the-worker-and-deploy-the-pipeline}

ソース、プロセッサ、送信先を設定したら、{{< ui >}}Next: Install{{< /ui >}}をクリックします。お使いのプラットフォームに Worker をインストールする方法については、[Worker のインストール][12]を参照してください。ブートストラップのオプションについては、[高度な Worker 構成][5]を参照してください。

デプロイ後にパイプラインを変更したい場合は、[既存のパイプラインの更新][11]を参照してください。

### パイプライン用の標準搭載モニターを有効にする {#enable-out-of-the-box-monitors-for-your-pipeline}

1. [Pipelines][4] ページに移動し、パイプラインを探します。
1. パイプラインの{{< ui >}}Monitors{{< /ui >}}列にある{{< ui >}}Enable monitors{{< /ui >}}をクリックします。
1. 推奨されるユースケースのいずれかについてモニターを設定するには、{{< ui >}}Start{{< /ui >}}をクリックします。<br>
    - メトリクスモニターは、選択したユースケースに基づいて構成されます。構成を更新して、さらにカスタマイズすることができます。詳細については、[メトリクスモニターのドキュメント][13]を参照してください。

## API を使用してパイプラインを設定する {#set-up-a-pipeline-with-the-api}

1. Observability Pipelines API を使用して[パイプラインを作成][6]します。リクエストペイロードの例については、API リファレンスを参照してください。

1. パイプラインを作成した後、[Worker をインストール][7]して、パイプライン経由でデータを送信します。
    - Worker をインストールする際に、各種ソース、プロセッサ、送信先で必要となる環境変数の一覧については、[環境変数][9]を参照してください。

既存のパイプラインに変更を加えるには、[パイプラインの更新][8]エンドポイントを使用します。

ブートストラップのオプションについては、[高度な Worker 構成][5]を参照します。

## Terraform でのパイプラインの設定 {#set-up-a-pipeline-with-terraform}

<div class="alert alert-warning"><a href="https://github.com/DataDog/terraform-provider-datadog/releases/tag/v3.84.0">Terraform 3.84.0</a>では、スタンドアロンプロセッサが<a href="/observability_pipelines/processors/#processor-groups">プロセッサグループ</a>に置き換わります。これは破壊的変更です。Terraform 3.84.0 にアップグレードする場合は、既存のリソースの移行手順について<a href="https://github.com/DataDog/terraform-provider-datadog/pull/3346">PR の説明</a>を参照します。</div>

1. [datadog_observability_pipeline][10] モジュールを使用して、Terraform でパイプラインを作成できます。
    - 複数のソースを持つパイプラインなど、パイプライン構成の例については、[API または Terraform を使用した Observability Pipelines の管理][17]を参照します。

1. パイプラインを作成した後、[Worker をインストール][16]して、パイプライン経由でデータを送信します。
    - Worker をインストールする際に必要な、各ソース、プロセッサ、送信先の環境変数の一覧については、[環境変数][9]を参照します。

[datadog_observability_pipeline][10] モジュールを使用して、既存のパイプラインに変更を加えます。

ブートストラップのオプションについては、[高度な Worker 構成][5]を参照します。

## パイプラインのクローン {#clone-a-pipeline}

UI でパイプラインをクローンするには: 

1. [Observability Pipelines][4] に移動します。
1. クローンするパイプラインを選択します。
1. ページ右上の歯車アイコンをクリックし、{{< ui >}}Clone Pipeline{{< /ui >}}を選択します。

## コンポーネントの検索 {#search-for-a-component}

パイプライン内のソース、プロセッサ、または送信先を見つけるには: 

1. [Observability Pipelines][4] に移動します。
1. パイプラインを選択します。
1. ページ右上の歯車アイコンをクリックし、{{< ui >}}Search Components{{< /ui >}}を選択します。
1. コンポーネントの ID またはタイプを入力します。

{{< img src="observability_pipelines/setup/search_components_id_type.png" alt="ソースとプロセッサ、およびそのコンポーネント ID が表示されているコンポーネント検索ボックス。" style="width:80%;" >}}

## パイプラインの削除 {#delete-a-pipeline}

UI でパイプラインを削除するには: 

1. [Observability Pipelines][4] に移動します。
1. 削除するパイプラインを選択します。
1. ページ右上の歯車アイコンをクリックし、{{< ui >}}Delete Pipeline{{< /ui >}}を選択します。

**注**: アクティブなパイプラインは削除できません。パイプラインを削除するには、そのパイプラインのすべての Worker を停止する必要があります。

## パイプラインの要件と制限 {#pipeline-requirements-and-limits}

- パイプラインには少なくとも 1 つの送信先が必要です。プロセッサグループの送信先が 1 つしかない場合、その送信先は削除できません。
- 1 つのパイプラインに合計 10 個のソースを追加できます。
- 1 つのパイプラインに合計 20 個の送信先を追加できます。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/sources/
[2]: /ja/observability_pipelines/processors/
[3]: /ja/observability_pipelines/destinations/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[6]: /ja/api/latest/observability-pipelines/#create-a-new-pipeline
[7]: /ja/observability_pipelines/configuration/install_the_worker/?interface=api&platform=docker&secrets_source=secrets_management
[8]: /ja/api/latest/observability-pipelines/#update-a-pipeline
[9]: /ja/observability_pipelines/guide/environment_variables/
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[11]: /ja/observability_pipelines/configuration/update_existing_pipelines/?
[12]: /ja/observability_pipelines/configuration/install_the_worker/
[13]: /ja/monitors/types/metric/
[14]: /ja/observability_pipelines/configuration/export_pipeline_configuration/
[16]: /ja/observability_pipelines/configuration/install_the_worker/?interface=terraform&platform=docker&secrets_source=secrets_management
[17]: /ja/observability_pipelines/guide/manage_pipelines_with_terraform_and_api/#manage-pipelines-with-terraform