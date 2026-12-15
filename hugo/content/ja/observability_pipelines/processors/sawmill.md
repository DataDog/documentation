---
aliases:
- /ja/observability_pipelines/processors/integration_pipelines/
description: Sawmill プロセッサを使用して、Observability Pipelines で Datadog のすぐに使えるインテグレーションパイプラインとカスタムパイプラインを適用し、ログを送信先に送る前に解析して正規化します。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Sawmillプロセッサ
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
Sawmill プロセッサはプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Sawmill プロセッサ(旧 Integration Pipelines プロセッサ)は、Datadog のすぐに使えるログ処理パイプラインを Observability Pipelines に導入します。これを使用して、Apache や NGINX などのインテグレーションのログを、送信先に送る前に解析して正規化します。カスタム Log Management パイプラインを Observability Pipelines にインポートすることもできます。

<div class="alert alert-warning">Datadog Logs 送信先にログを送信する場合、Datadog はこのプロセッサの使用を推奨しません。Worker と Datadog の両方でログを処理すると作業が重複し、矛盾した結果が生じる可能性があります。Datadog Log Management のインテグレーションパイプラインは自動的に更新され、Worker のカタログより更新頻度が高くなっています。Datadog Logs 送信先によって、プロセッサによる解析や正規化の一部が元に戻される可能性もあります。</div>

インテグレーションパイプラインのカタログは、Worker のリリースを通じて更新されます。詳細については、[インテグレーションパイプラインカタログの更新](#update-the-integration-pipelines-catalog)を参照します。

プロセッサのフィルターに一致するすべてのログに対して、以下が実行されます。

1. Worker は、インテグレーションパイプラインに一致するかどうかに関係なく、ログを正規化して前処理します。特定のログ属性に対して前処理を構成できます。詳細については、[共通の正規化](#common-normalization)と [前処理オプション](#preprocessing-options)を参照します。
1. Worker は正規化されたログの `source`を使用してログをインテグレーションパイプラインに一致させます。たとえば、NGINX パイプラインでは `source:nginx`を使用します。
1. インテグレーションパイプラインは、ログを解析、再マッピング、エンリッチします。パイプラインに一致しないログは、このステップをスキップします。
1. 有効になっている各[カスタムパイプライン](#custom-pipelines)は、ログがそのフィルターに一致する場合にログを処理します。
1. Workerは、[予約済み属性](/logs/log_configuration/attributes_naming_convention/#reserved-attributes)ではない属性を`attributes`の下にグループ化します。

{{< img src="observability_pipelines/processors/sawmill_panel.png" alt="有効なパイプラインとそのソースフィルターを一覧表示する [Manage Sawmill](Sawmill の管理) パネルの [Integration Pipelines](インテグレーションパイプライン) タブ" style="width:100%;" >}}

**注**: 

- Datadog は、Datadog Archives 送信先にログを送信する際、このプロセッサを使用してログを解析し正規化することを強く推奨します。
- インテグレーションパイプラインを有効にしても、Worker がすべてのログをそのパイプライン経由で送信するわけではありません。`source`または `ddsource`ログ属性(`source:nginx`など)によって、ログがインテグレーションパイプラインに一致するかどうかが決まります。ログにこれらの属性のいずれかが含まれていることを確認してください。
    - Worker に送信された Datadog Agent のログには、すでに `ddsource`が追加されています。
- インテグレーションパイプラインは GeoIP プロセッサをサポートしていません。
- インテグレーションパイプラインのカタログには、Worker に同梱されているすぐに使えるパイプラインのみが含まれています。カスタム Log Management パイプラインを Observability Pipelines にインポートするには、[カスタムパイプライン](#custom-pipelines)を参照します。

## セットアップ{#setup}

Sawmill プロセッサをセットアップするには: 

1. プロセッサに入力するログを選択するためのフィルタークエリを定義します。詳細については、[検索構文][1]を参照します。
    - 一致するログのみが正規化および処理されます。
    - フィルタークエリに一致するかどうかにかかわらず、すべてのログがパイプラインの次のステップに送信されます。
1. (オプション) {{< ui >}}Normalization & Preprocessing{{< /ui >}}をクリックして、Worker が前処理に使用する予約済み属性のマッピングを設定します。詳細については、[前処理オプション](#preprocessing-options)を参照します。
1. {{< ui >}}Integration Pipelines{{< /ui >}}行の {{< ui >}}Edit{{< /ui >}}をクリックして、有効または無効になっているインテグレーションパイプラインの一覧を表示します。
1. {{< ui >}}Manage Sawmill{{< /ui >}}パネルで、インテグレーションパイプラインを有効または無効にします。{{< ui >}}Enabled{{< /ui >}}ボタンが選択されている場合、一覧には有効なすべてのインテグレーションパイプラインが表示されます。
    {{< img src="observability_pipelines/processors/integration_pipelines_enabled_disabled.png" alt="[Enabled](有効) と [Disabled](無効) の切り替えボタンが強調表示された [Manage Sawmill] パネル" style="width:100%;" >}}
    - To enable integration pipelines:
      1. Click {{< ui >}}Disabled{{< /ui >}} to see the list of disabled pipelines.
      1. Select the checkboxes for the pipelines you want to enable.
      1. Click {{< ui >}}Enable Selected{{< /ui >}}.
    - To disable integration pipelines:
      1. Click {{< ui >}}Enabled{{< /ui >}} to see the list of enabled pipelines.
      1. Select the checkboxes for the pipelines you want to disable.
      1. Click {{< ui >}}Disable Selected{{< /ui >}}.
1. (オプション) {{< ui >}}Custom Pipelines{{< /ui >}}行の {{< ui >}}Edit{{< /ui >}}をクリックして、カスタムパイプラインをインポートして管理します。詳細については、[カスタムパイプライン](#custom-pipelines)を参照します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。
1. インテグレーションパイプラインまたはカスタムパイプラインを変更した場合は、変更を反映するために Observability Pipelines パイプラインを再デプロイします。

### 前処理オプション {#preprocessing-options}

前処理では、ログ属性を予約済み属性にマッピングします。各予約済み属性には確認対象のログ属性が順序付きリストとして設定されており、Worker はそのリスト内で最初に一致する属性の値を使用します。{{< ui >}}Normalization & Preprocessing{{< /ui >}}設定で、各リストにログ属性を追加できます。

たとえば、予約済み属性 `host`のリストで `hostname`の前に `custom_host`を追加すると、Worker は `custom_host`を最初に確認します。リストをクリアすると、その予約済み属性の再マッピングが無効になります。

**注**: `status`が設定されていない場合、`status`のリストが空であっても、デフォルトで `info`になります。

| 予約済み属性 | デフォルトのログ属性（記載順） |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `timestamp`        | `@timestamp`, `timestamp`, `_timestamp`, `Timestamp`, `eventTime`, `date`, `published_date`, `syslog.timestamp` |
| `host`             | `host`, `hostname`, `syslog.hostname`                                                                           |
| `message`          | `message`, `msg`, `log`                                                                                         |
| `service`          | `service`, `syslog.appname`, `dd.service`                                                                       |
| `status`           | `status`, `severity`, `level`, `syslog.severity`                                                                |
| `trace_id`         | `dd.trace_id`, `contextMap.dd.trace_id`, `named_tags.dd.trace_id`, `trace_id`                                   |
| `span_id`          | `dd.span_id`, `contextMap.dd.span_id`, `named_tags.dd.span_id`, `span_id`                                       |

## カスタムパイプライン {#custom-pipelines}

[Log Management][3] で作成したカスタムパイプラインを Sawmill プロセッサにインポートして、ログを処理できます。プロセッサは、まずログを統合パイプラインフィルターと照合し、次にカスタムパイプラインフィルターと照合しようとします。

カスタムパイプラインは、{{< ui >}}Custom Pipelines{{< /ui >}}タブに表示された順序で、上から下へ実行されます。各ログは、統合パイプラインで処理済みのログも含め、フィルターに一致する有効なカスタムパイプラインすべてによって処理されます。

**注**: カスタムパイプラインには Worker バージョン 2.25.0 以降が必要です。カスタムパイプラインをデプロイする前に、パイプライン内のすべての Worker をアップグレードします。

<div class="alert alert-warning">Worker は、GeoIP パーサー、Reference Table ルックアップ、脅威インテリジェンスプロセッサをサポートしていません。パイプラインをインポートすると、インポートされたコピーからサポートされていないプロセッサが削除されます。インポートモーダルには、各パイプラインに含まれるサポートされていないプロセッサの数が表示されます。</div>

### Log Management からのパイプラインのインポート {#import-pipelines-from-log-management}

1. Sawmill プロセッサで、{{< ui >}}Custom Pipelines{{< /ui >}}行の {{< ui >}}Edit{{< /ui >}}をクリックします。
1. [{{< ui >}}Import Pipelines{{< /ui >}}] をクリックします。
1. [{{< ui >}}Import Custom Pipelines{{< /ui >}}] モーダルで、インポートする Log Management のパイプラインを選択します。名前、ID、またはフィルターでパイプラインを検索できます。各パイプラインのトグルは、Log Managementでそのパイプラインが有効か無効かを示しています。
    {{< img src="observability_pipelines/processors/integration_pipelines_import_custom_pipelines.png" alt="Log Management のパイプラインを一覧表示し、インポート対象として 3 つのパイプラインが選択された [Import Custom Pipelines](カスタムパイプラインのインポート) モーダル。" style="width:100%;" >}}
1. [{{< ui >}}Import{{< /ui >}}] をクリックします。
1. [{{< ui >}}Save{{< /ui >}}] をクリックし、ログパイプラインを再デプロイします。

**注**: 

- カスタムパイプラインをインポートすると、プロセッサ内にコピーが作成されます。Log Managementで後からカスタムパイプラインに変更を加えても、同期されません。変更を適用するには、カスタムパイプラインを再度インポートし、ログパイプラインを再デプロイします。
- プロセッサからカスタムパイプラインを削除しても、Log Managementの元のパイプラインには影響しません。
- インポートされたカスタムパイプラインは、Log Managementでの有効または無効の状態を保持します。
- インポートされたカスタムパイプラインは、Log ManagementでのIDを保持します。同じパイプラインを再度インポートすると、名前、フィルター、有効状態、プロセッサを含む既存のカスタムパイプラインが上書きされます。
- 複製されたカスタムパイプラインには新しいIDが割り当てられるため、元のパイプラインを再度インポートしても複製は上書きされません。
- Log Managementでフィルターが設定されていないカスタムパイプラインには、すべてのログに一致する`*`フィルターが割り当てられます。

### カスタムパイプラインの管理{#manage-custom-pipelines}

[{{< ui >}}Custom Pipelines{{< /ui >}}] タブでは、以下の操作が可能です。

- カスタムパイプラインの有効化または無効化。[{{< ui >}}Enabled{{< /ui >}}] と [{{< ui >}}Disabled{{< /ui >}}] のトグルを使用して、リストを切り替えます。
- パイプラインをドラッグして、実行順序を変更します。
- パイプラインの名前とフィルタークエリを編集します。Observability Pipelinesではプロセッサを編集できません。変更するには、Log Management でパイプラインを編集し、再度インポートします。
- パイプラインを複製または削除します。

変更を加えた後、[{{< ui >}}Save{{< /ui >}}] をクリックし、ログパイプラインを再デプロイして変更を反映させます。

{{< img src="observability_pipelines/processors/sawmill_custom_pipelines_tab.png" alt="並べ替えハンドル付きの有効なカスタムパイプラインを 2 つ表示する、[Manage Sawmill](Sawmill の管理) パネルの [Custom Pipelines](カスタムパイプライン) タブ。" style="width:100%;" >}}

## CPUサイジング{#cpu-sizing}

SawmillプロセッサはCPU負荷が高いです。保守的な初期見積もりとして **仮想 CPU (vCPU) あたり毎秒 10,000 イベント**を使用し、その後、サンプルログと有効なパイプラインを使用して Worker のサイズを決定します。

CPU使用率は、以下の要因によって変わります。

- 有効なインテグレーションパイプラインに一致するログの割合。
- インテグレーションパイプラインで必要とされる処理量。例えば、Grok、User-Agent、URLパーサーは、通常、リマッパーよりも多くの処理を必要とします。
- プロセッサのフィルターに一致するすべてのログを正規化するための処理オーバーヘッド（インテグレーションパイプラインに一致しないログも含む）。

インテグレーションパイプラインを増やしても、Worker が各ログの `source` または `ddsource` 属性に基づいてルーティングするため、イベントごとの処理オーバーヘッドが必ずしも増加するわけではありません。すべての有効なインテグレーションパイプラインにログを送信するわけではありません。必要に応じてプロセッサのフィルターを使用して特定のログを対象とし、トラフィックの急増に備えて CPU に余裕を持たせます。

## 一般的な正規化{#common-normalization}

Workerは、ログがインテグレーションパイプラインに一致しない場合でも、プロセッサのフィルターに一致するすべてのログを正規化します。正規化プロセスでは、以下の処理を行います。

- `message`内のJSONオブジェクトを解析し、そのフィールドを抽出します。例えば、次のログ: 
  ```json
  {
    "message": "{\"message\":\"request complete\",\"http.status_code\":200}"
  }
  ```
  次のように正規化されます: 
  ```json
  {
    "message": "request complete",
    "attributes": {
      "http": {
        "status_code": 200
      }
    }
  }
  ```
    In this example, the Worker:
    - Parses the JSON in `message`.
    - Expands the dotted key `http.status_code` into a nested object.
    - Moves the non-reserved `http` attribute under `attributes`.
- ログ属性を`timestamp`、`host`、`service`、`message`、`status`、`trace_id`、`span_id`などの予約済み属性にマッピングします。例えば、`hostname`は`host`に、`level`は`status`に値を設定できます。詳細については、[前処理オプション](#preprocessing-options)を参照します。
- インテグレーションパイプラインを選択する前に、ログのソースを解決します。

## インテグレーションパイプラインカタログの更新{#update-the-integration-pipelines-catalog}

Worker のインテグレーションパイプラインカタログは、新しい Worker リリースを通じてのみ更新されます。カタログの更新を受け取るには、Workerをアップグレードする必要があります。

Sawmill プロセッサを最初に追加してデプロイした際、利用可能なすべてのインテグレーションパイプラインはデフォルトで有効になっています。ただし、その後の Worker リリースで導入されたインテグレーションパイプラインは、既存のプロセッサでは 自動的には有効になり**ません**。手動で有効にする必要があります。

## ヘルス指標{#health-metrics}

すべてのプロセッサから出力される指標の詳細については、[Processor buffer metrics][2] を参照します。このプロセッサでフィルタリングまたはグループ化を行うには、`component_type:integration_pipelines`を使用してください。

### Sawmill指標{#sawmill-metrics}

Sawmill プロセッサは、各インテグレーションパイプラインおよびカスタムパイプラインについて、以下の指標を出力します。

取り込まれたイベント
: **指標**: `pipelines.sawmill_ingested_events_total`
: **説明**: パイプラインによって処理されたイベントの数。

取り込まれたイベントバイト数
: **指標**: `pipelines.sawmill_ingested_event_bytes_total`
: **説明**: パイプラインによって処理されたイベントのバイトサイズです。サイズは、前処理が行われる前の、イベントがプロセッサに入力された時点で測定されます。

[コンポーネントタグ][4]に加えて、Sawmill指標には以下のタグがあります。

- `sawmill_pipeline_id`: インテグレーションパイプラインのID（`apache`など）、またはカスタムパイプラインのIDです。**注**: タグ値は小文字になるため、小文字の ID でフィルタリングします。
- `sawmill_pipeline_name`: パイプラインに名前がある場合は、その名前です。
- `is_transformed`: パイプラインがイベントを変更した場合は`true`、それ以外の場合は`false`となります。
    - `is_transformed:true`を使用して、パイプラインが変更したイベントまたはバイト数を確認します。その値を合計値と比較して、パイプラインが処理しているデータ量を確認します。

例えば、[Metrics Explorer][5]または[ダッシュボードグラフ][6]で以下のクエリを使用して、Sawmillプロセッサ内の各インテグレーションパイプラインまたはカスタムパイプラインが変更したイベント数を確認します。

```text
sum:pipelines.sawmill_ingested_events_total{component_id:<COMPONENT_ID>, is_transformed:true} by {sawmill_pipeline_id}.as_count()
```
以下のプレースホルダー `<COMPONENT_ID>` を Sawmill プロセッサの ID に置き換えます。


[1]: /ja/observability_pipelines/search_syntax/logs/
[2]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#buffer
[3]: /ja/logs/log_configuration/pipelines/
[4]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[5]: /ja/metrics/explorer/
[6]: /ja/dashboards/widgets/types/