---
description: Datadog APM UI を使用しながら、ご自身の AWS アカウントに APM スパンを保存し、検索できます。
further_reading:
- link: /byoc-logs/
  tag: ドキュメント
  text: BYOC ログ
- link: /tracing/
  tag: ドキュメント
  text: APM
- link: /opentelemetry/
  tag: ドキュメント
  text: Datadog における OpenTelemetry
title: BYOC APM
---
{{< callout url="#" btn_hidden="true" header="BYOC APM はプレビュー版です" >}}
アクセスをリクエストするには、Datadog アカウントチームにお問い合わせください。プレビュー版ではセルフサービスでのインストールは利用できません。
{{< /callout >}}

## 概要 {#overview}

Bring Your Own Cloud (BYOC) APM は、APM スパンの取り込み、処理、保存をお客様自身のクラウドアカウント内で実行します。Datadog APM UI でそれらのスパンを調査します。

BYOC APM を使用すると、インフラストラクチャとトレースデータの場所を制御できます。Datadog を使用して、スパンの検索、サービスの探索、およびアプリケーションパフォーマンスの監視を行います。

BYOC APM は、ログ向けの BYOC 製品群を拡張するものです。詳細については、[BYOC Logs][1] を参照してください。

## ユースケース {#use-cases}

BYOC APM は、以下のユースケースをサポートしています。

- **大規模なトレーシング**: コストが原因でトレーシングの範囲や保持期間が制限されている場合は、お客様自身のクラウドインフラストラクチャ上でスパンを処理して保存します。BYOC APM は、オブジェクトストレージを永続的なデータレイヤーとして使用します。クラウドプロバイダーとの既存の利用コミットメントを、このインフラストラクチャに適用できます。
- **データのレジデンシーと制御**: トレースデータを、お客様自身のクラウドアカウント内、またはお客様が承認した地域に保存します。規制、会社の方針、またはアプリケーションの機密性によって必要とされる場合は、このオプションを使用します。

<div class="alert alert-info">BYOC APM はスパンストレージをお客様のクラウドアカウント内に保持しますが、一部のデータは Datadog に送信されます。クエリ結果は表示のために Datadog に送信され、トレースメトリクス、メトリクス、およびプロファイルは Datadog に保存されます。スパンストレージに加えて、これらのデータフローをデータレジデンシーのレビューに含めます。</div>

## 仕組み {#how-it-works}

BYOC APM には 2 つの部分があります。

- **データプレーン**: お客様のクラウドアカウント内で実行されます。スパンの取り込み、処理、保存を行います。
- **コントロールプレーンおよび APM UI**: Datadog で実行されます。APM UI は、お客様のクラウドアカウント内のスパンストレージにクエリを送信します。

### コンポーネント{#components}

| コンポーネント| 場所| 機能|
| --- | --- | --- |
| [Datadog Operator][2] | お客様の Kubernetes クラスター | データプレーンのデプロイとアップグレードを行います。|
| OpenTelemetry Collector | お客様の環境 | OpenTelemetry Protocol (OTLP) を介してトレースとトレースメトリクスを送信します。|
| [Observability Pipelines][3] Worker | お客様のクラウドアカウント | スパンを受信し、Datadog BYOC Traces の送信先に送信します。この送信先内で、Datadog はスパンを保存とクエリに備えて準備する固定の取り込みパイプラインを実行します。このパイプラインは編集できません。|
| トレースデータベースクラスター| お客様のクラウドアカウント| オブジェクトストレージにスパンを保存します。このクラスターはトレース専用であり、BYOC Logs のクラスターとは分離されています。|
| メトリクス、トレースメトリクス、およびプロファイル | Datadog | トレースメトリクスを処理せずに受信し、メトリクスとプロファイルを保存します。|
| APM UI およびコントロールプレーン | Datadog | お客様のクラウドアカウント内のトレースデータベースクラスターにクエリを送信し、その結果を APM UI に表示します。|

### データフロー {#data-flows}

BYOC APM は、以下の経路でデータを移動します。

- **スパン**: OpenTelemetry SDK でインストルメント化されたアプリケーションは、OTLP 経由で OpenTelemetry Collector にスパンを送信します。Collector はスパンを Observability Pipelines Worker に送信し、Worker がそれをお客様のクラウドアカウント内のトレースデータベースクラスターに書き込みます。
- **トレースメトリクス**: OpenTelemetry Collector は、RED メトリクス(リクエストレート、エラー、レイテンシ)を含む [トレースメトリクス][4] を Observability Pipelines Worker に送信します。Worker はそれらを処理せずに Datadog に送信するため、メトリクスはお客様のクラウドアカウントに保存されているスパンと一致します。トレースメトリクスは、[サービスページ][5]、[リソースページ][6]、[Catalog][7] のエントリ、および [トレースメトリクスに対するモニター][8] のデータを提供します。
- **クエリ**: Datadog の APM UI は、お客様のクラウドアカウント内のトレースデータベースクラスターに対してクエリを実行します。クエリ結果は Datadog に表示されます。

### サンプリングとスパン属性 {#sampling-and-span-attributes}

BYOC APM はスパンをサンプリングしません。スパンの量を制御するには、OpenTelemetry SDK または OpenTelemetry Collector でサンプリングを設定します。

BYOC APM は、これらの主要な OpenTelemetry スパン属性を Datadog のスパンフィールドにマッピングします: 

- サービス
- オペレーション名
- リソース名
- スパンタイプ
- ステータスとエラー

### 組織のセットアップ {#organization-setup}

BYOC APM を使用する Datadog 組織では、以下のようになります。

- すべてのトレースは、お客様のクラウドアカウント内の 1 つのトレースデータベースクラスターに保存されます。
- ログは Datadog または [BYOC Logs][1] に保存できます。

## 要件 {#requirements}

BYOC APM を使用するには、以下が必要です。

- AWS アカウントおよび Amazon EKS クラスター
- [Datadog Operator][2] のインストールと運用を含む、データプレーンを運用できるプラットフォームチーム
- データプレーンが使用するコンピューティングおよびオブジェクトストレージの予算
- APM UI およびメトリクス用の Datadog 組織。Datadog ホスト型 APM と BYOC APM を同じ組織内で併用することはできません。
- OpenTelemetry Collector を介して OTLP でトレースを送信する、[OpenTelemetry][9] でインストルメント化されたアプリケーション

プレビュー版は Amazon EKS のみをサポートしています。他のクラウドプロバイダーやオンプレミス環境へのデプロイはサポートされていません。

BYOC APM のインストールは、BYOC Logs のインストールと類似しています。最小バージョンや作成が必要なクラウドリソースなどの前提条件については、[Install BYOC Logs on Amazon EKS][10] を参照してください。

## プレビュー機能 {#preview-capabilities}

以下の表は、プレビュー版で BYOC APM がサポートしている機能とサポートしていない機能をまとめたものです。

| 領域 | サポート対象 | サポート対象外 |
| --- | --- | --- |
| 取り込み | クラウドアカウント内での OTLP トレースの取り込みとスパンの保存 | Datadog Agent による取り込み、パイプラインのカスタマイズ |
| 検索と分析 | 過去のスパンクエリ | トレースクエリ、ライブ検索、DDSQL、複数の属性によるグループ化、文字列属性による並べ替え、計算フィールド、[Trace Explorer][11] でのクラスター選択 |
| 視覚化 | | [散布図][12] および [ポイントプロット][13] ウィジェット |
| メトリクス | RED(Rate, Errors, Duration) メトリクス: リクエストレート、エラー、レイテンシー | エラー率による並べ替え、パーセンタイル、分布ウィジェット、[スパンから生成されたカスタムメトリクス][14] |
| サービス | [サービスページ][5]、[リソースページ][6]、[[Catalog](カタログ)][7] のエントリー | サービス依存関係グラフ、サービスリマッピング構成、[Error Tracking][15] |
| モニターと SLO(サービスレベル目標) | [APM(アプリケーションパフォーマンスモニタリング) メトリクスモニター][8] (しきい値および異常検知)、[メトリクスベースの SLO][16] | トレース分析モニター |
| ログ | [ログとトレースの相関][17]、各ログのトレース ID の使用 | |
| AI(人工知能) エージェント | [Datadog MCP(Model Context Protocol) Server][18] ツール (スパンの検索、トレースの取得、トレースの要約を行う) | |
| スパンデータ | | スパンリンク、スパンイベント、エンリッチメント |
| データ管理 | | 保持フィルター、Sensitive Data Scanner |

Datadog は、トレースパターン、レイテンシーの内訳、[Generate Metrics](メトリクスの生成)、APM 設定ページなど、サポートされていない機能を UI(ユーザーインターフェイス) 上で非表示にします。

## 責任 {#responsibilities}

BYOC(Bring Your Own Cloud) APM デプロイメントについては、お客様と Datadog で責任を共有します。データプレーンはお客様のクラウドアカウント内で実行されるため、お客様のチームがデータプレーンを運用し、そこで問題が発生した際に最初に対応します。Datadog はデータプレーンで実行されるソフトウェアを提供し、コントロールプレーンと APM UI を運用します。

| 担当者 | 責任 |
| --- | --- |
| お客様 | データプレーン (Kubernetes クラスター、クラウドインフラストラクチャ、バージョン管理) の運用。Datadog Operator を使用したデプロイメントとアップグレードの自動化。データプレーンが使用するコンピューティングリソースとオブジェクトストレージの料金の支払い。|
| Datadog | Datadog Operator および取り込みパイプラインの提供。コントロールプレーンと APM UI の運用。|

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/byoc-logs/
[2]: /ja/containers/datadog_operator/
[3]: /ja/observability_pipelines/
[4]: /ja/tracing/metrics/
[5]: /ja/tracing/services/service_page/
[6]: /ja/tracing/services/resource_page/
[7]: /ja/internal_developer_portal/catalog/
[8]: /ja/monitors/types/apm/
[9]: /ja/opentelemetry/
[10]: /ja/byoc-logs/install/aws_eks/#prerequisites
[11]: /ja/tracing/trace_explorer/
[12]: /ja/dashboards/widgets/scatter_plot/
[13]: /ja/dashboards/widgets/point_plot/
[14]: /ja/tracing/trace_pipeline/generate_metrics/
[15]: /ja/tracing/error_tracking/
[16]: /ja/service_level_objectives/metric/
[17]: /ja/tracing/other_telemetry/connect_logs_and_traces/
[18]: /ja/mcp_server/