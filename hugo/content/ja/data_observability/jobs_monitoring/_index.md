---
aliases:
- /ja/data_jobs/
description: EMR、Databricks、Dataproc、Kubernetes などのプラットフォーム全体で、データ処理ジョブのパフォーマンス、信頼性、コスト効率を監視します。
further_reading:
- link: /data_observability/lineage/
  tag: ドキュメント
  text: リネージ
- link: /data_streams
  tag: ドキュメント
  text: Data Streams Monitoring
- link: /data_observability/cicd/
  tag: ドキュメント
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability モニター
- link: https://www.datadoghq.com/blog/data-observability/
  tag: ブログ
  text: Datadog Data Observability でデータライフサイクル全体にわたる信頼性を確保する
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: ブログ
  text: 'データパイプライン監視の基礎: データスタック全体の健全性とパフォーマンスを追跡する'
- link: https://www.datadoghq.com/blog/how-to-monitor-databricks-with-datadog/
  tag: ブログ
  text: Datadog で Databricks を監視する
title: 'Data Observability: Jobs Monitoring'
---
{{< img src="data_jobs/overview_052026.png" alt="Datadog Data Observability: Jobs Monitoring 概要ページ" style="width:100%;" >}}

Data Observability: Jobs Monitoring は、データ処理ジョブとその基盤となるインフラストラクチャーのパフォーマンス、信頼性、コスト効率を可視化します。Data Observability: Jobs Monitoring では、次のことを行えます。

- アカウントとワークスペース全体で、データ処理ジョブの健全性とパフォーマンスを追跡します。最もコンピューティングリソースを消費しているジョブや非効率なジョブを確認します。
- [ジョブモニター][3]を使用して、ジョブが失敗したときや完了までに時間がかかりすぎているときにアラートを受け取ります。
- ジョブの実行詳細とスタックトレースを分析します。
- [リネージ][2]を使用して、失敗しているジョブまたは遅延したジョブの上流の原因と下流への影響を評価します。
- インフラストラクチャーメトリクス、Spark UI からの Spark メトリクス、ログ、およびクラスター構成を関連付けます。
- 複数の実行を比較してトラブルシューティングを容易にし、デプロイ時のプロビジョニングと構成を最適化します。

## セットアップ{#setup}

Data Observability: Jobs Monitoring は、複数のジョブテクノロジーをサポートしています。まずはじめに、テクノロジーを選択し、インストール手順に従います。

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/databricks/" src="integrations_logos/databricks.png" alt="Databricks" >}}
  {{< image-card href="/data_observability/jobs_monitoring/airflow/" src="integrations_logos/airflow.png" alt="Airflow" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dbt" src="integrations_logos/dbt-cloud_large.svg" alt="dbt cloud" >}}
  {{< image-card href="/data_observability/jobs_monitoring/glue/" src="integrations_logos/amazon_glue.png" alt="AWS Glue" >}}
  {{< image-card href="/data_observability/jobs_monitoring/azure_data_factory/" src="integrations_logos/azure_data_factory.png" alt="Azure Data Factory" >}}
{{< /card-grid >}}

Data Observability: Jobs Monitoring は、以下のプラットフォーム上の Apache Spark ジョブもサポートしています。

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/data_observability/jobs_monitoring/emr" src="integrations_logos/amazon_emr.png" alt="Amazon EMR" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dataproc/" src="integrations_logos/google_cloud_dataproc.png" alt="GCP Dataproc" >}}
{{< /card-grid >}}

## Data Observability: Jobs Monitoring を探索する {#explore-data-observability-jobs-monitoring}

### 信頼性の低いジョブや非効率なジョブを簡単に特定する {#easily-identify-unreliable-and-inefficient-jobs}

クラウドのアカウントやワークスペースのすべてのジョブを表示します。対処が必要な失敗したジョブを特定したり、コンピューティングリソースを大量に使用していて CPU のアイドル率が高く、最適化が必要なジョブを見つけたりします。

### 問題のあるジョブに関するアラートを受け取る {#receive-alerts-on-problematic-jobs}

Datadog モニターは、ジョブが失敗した場合や、完了予定時間を過ぎてもジョブが実行されている場合にアラートを送信します。[モニターテンプレート][1]を参照して、インストール済みのインテグレーションに固有のデータジョブを監視します。

### 個別のジョブを分析およびトラブルシューティングする {#analyze-and-troubleshoot-individual-jobs}

ジョブをクリックして、複数の実行にわたるパフォーマンスや、失敗した実行のエラーメッセージを確認できます。

{{< img src="data_jobs/djm_job_062024.png" alt="「product-insights」Spark アプリケーションジョブのジョブ概要ページ" style="width:100%;" >}}

### 個別の実行を分析する {#analyze-an-individual-run}

実行をクリックすると、各 Spark ジョブとステージに費やされた時間、リソース消費の内訳、およびアイドル状態のエグゼキュータ CPU、入出力データ量、シャッフル、ディスクスピルなどの Spark メトリクスが表示されるサイドパネルが開きます。このパネルから、実行をエグゼキュータおよびドライバノードのリソース使用率、ログ、ジョブおよびクラスター構成と関連付けることができます。

[{{< ui >}}Infrastructure{{< /ui >}}] (インフラストラクチャー) タブでは、実行をインフラストラクチャーのメトリクスと関連付けることができます。

{{< img src="data_jobs/djm_run_infra_062024.png" alt="Data Observability: Jobs Monitoring > [Run] (実行) パネル、[Infrastructure] タブ" style="width:100%;" >}}

失敗した実行については、[{{< ui >}}Errors{{< /ui >}}] (エラー) タブでスタックトレースを確認して、この失敗がどこでなぜ発生したかを判別することができます。

ステージが完了するまでに時間がかかる理由を特定するには、[{{< ui >}}Spark Task Metrics{{< /ui >}}] (Spark タスクメトリクス) タブを使用して特定の Spark ステージのタスクレベルのメトリクスを表示し、データの偏りを特定します。タスクごとの実行時間と消費されたデータの分布を確認します。

{{< img src="data_jobs/djm_task_metrics.png" alt="Data Observability: Jobs Monitoring > [Run] パネル、[Spark Task Metrics] タブ" style="width:100%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/templates
[2]: /ja/data_observability/lineage/
[3]: /ja/monitors/types/data_observability/#job-monitors