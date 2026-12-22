---
description: OpenTelemetry OpAMP 拡張機能を使用して、Fleet Automation でアップストリームの OpenTelemetry
  Collector の構成と健全性を表示します。
further_reading:
- link: /opentelemetry/integrations/datadog_extension/
  tag: ドキュメント
  text: Datadog Extension
- link: /opentelemetry/integrations/collector_health_metrics/
  tag: ドキュメント
  text: Collector の健全性メトリクス
- link: /opentelemetry/fleet_automation/
  tag: ドキュメント
  text: OpenTelemetry Collector 向け Fleet Automation
- link: https://opentelemetry.io/docs/specs/opamp/
  tag: 外部サイト
  text: Open Agent Management Protocol (OpAMP) の仕様
site_support_id: opamp_extension
title: OpAMP 拡張機能
---
{{< callout header="false" btn_hidden="true" >}}
OpAMP 拡張機能はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

[OpenTelemetry OpAMP 拡張機能][1]は、[Open Agent Management Protocol (OpAMP)][2]を使用して、アップストリームの OpenTelemetry (OTel) Collector を Datadog に接続します。Collector は、その構成、健全性、利用可能なコンポーネントを報告します。これらは [Fleet Automation][3] で表示できます。

OpAMP 拡張機能は、アップストリームの Collector を Fleet Automation に接続する推奨方法である [Datadog Extension][4] の代替手段です。OpAMP 拡張機能は、Collector のリモート構成をサポートしていません。

OpAMP 拡張機能は、OpenTelemetry Collector Contrib の一部です。この拡張機能はアップストリームの OpenTelemetry Collector の contrib および k8s ディストリビューションに含まれており、[カスタムビルド][6] に追加できます。この拡張機能のアップストリームの安定性レベルは alpha です。

<div class="alert alert-info"><a href="/opentelemetry/setup/agent/#agents-collector">Agent's Collector</a> または <a href="/opentelemetry/setup/ddot_collector/">DDOT Collector</a> を使用している場合、OpAMP 拡張機能は不要です。どちらも追加の構成なしで Fleet Automation に接続します。</div>

## セットアップ {#setup}

OpAMP 拡張機能には、OpenTelemetry Collector Contrib v0.154.0 以降が必要です。

### 1. Collector の構成に OpAMP 拡張機能を追加 {#1-add-the-opamp-extension-to-your-collector-configuration}

`opamp` 拡張機能を追加し、`service.extensions` の下に記載します: 

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
```

以下の環境変数を設定します。

- `DD_OPAMP_ENDPOINT`: [Datadog サイト][10]の Datadog OpAMP エンドポイント。
- `DD_API_KEY`: [Datadog API キー][7]。

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
`DD_OPAMP_ENDPOINT` を Datadog サイトの OpAMP エンドポイントに設定します: {{< region-param key="opamp_endpoint" code="true" >}}.
{{< /site-region >}}

この拡張機能の `reports_health`、`reports_effective_config`、`reports_available_components` の機能はデフォルトで有効です。これらを無効にしないでください。Fleet Automation では、これらを以下のように使用します: 

| 機能 | 用途 | 無効にした場合 |
|---|---|---|
| `reports_health` | Fleet Automation での Collector の健全性 | Fleet Automation に Collector の健全性ステータスが表示されません。|
| `reports_effective_config` | Collector の構成とそれに基づく推奨事項 | 構成に依存する推奨事項が表示されません。|
| `reports_available_components` | Collector のコンポーネントとバージョンに基づく推奨事項 | コンポーネントに依存する推奨事項が表示されません。|

### 2. (任意) 個々の Collector を識別 {#2-optional-identify-individual-collectors}

Fleet Automation は、各 Collector をその OpAMP `instance_uid` で識別します。`instance_uid` を設定しない場合、Collector が起動するたびに拡張機能が新しい値を生成します。デプロイのたびに、Fleet Automation には実行されなくなった Collector が一覧表示され、Collector の健全性には報告が停止した状態として表示されます。

このノイズを減らし、個々の Collector を識別しやすくするには: 

- `service.telemetry.resource` の下で Collector にタグを付け、OpAMP 拡張機能がタグを Fleet Automation に送信するように `include_resource_attributes` を設定します: 

  ```yaml
  extensions:
    opamp:
      agent_description:
        include_resource_attributes: true

  service:
    telemetry:
      resource:
        deployment.environment.name: production
        k8s.cluster.name: <CLUSTER_NAME>
  ```

- ID を生成して保存する [OpAMP Supervisor][12] を使って、各 Collector に永続的なインスタンス ID を割り当てます。Kubernetes では、Supervisor と Collector の両方を含むカスタムイメージと、ID 用の永続ストレージが必要です。ゲートウェイ Collector の場合は、`instance_uid` を未設定のままにできます。

### 3. Collector の内部テレメトリを送信 {#3-send-the-collectors-internal-telemetry}

Collector の内部メトリクスを Datadog に送信して、Collector の健全性とパイプラインのスループットを監視します。OTLP メトリクス取り込みエンドポイントに直接プッシュするか、Prometheus レシーバーでスクレイピングできます。どちらの設定についても、[Collector の健全性メトリクス][8]を参照します。

## OpAMP 拡張機能の設定例 {#opamp-extension-configuration-example}

以下の例では、OpAMP 拡張機能と、[Datadog OTLP メトリクス取り込みエンドポイント][9]に送信する内部テレメトリを組み合わせています。レシーバー、エクスポーター、パイプラインを定義する既存の Collector 構成に、これをマージします: 

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
  telemetry:
    metrics:
      readers:
        - periodic:
            interval: 10000
            exporter:
              otlp:
                protocol: http/protobuf
                endpoint: ${env:DD_OTLP_METRICS_ENDPOINT}
                temporality_preference: delta
                headers:
                  - name: dd-api-key
                    value: ${env:DD_API_KEY}
```

`DD_OTLP_METRICS_ENDPOINT` を、[Datadog サイト][10]の OTLP メトリクス取り込みエンドポイントに設定します: {{< region-param key="otlp_metrics_endpoint" code="true" >}}. この設定では、パイプラインプロセッサーを省略します。ホストタグと環境タグを追加するには、[Collector の健全性メトリクス][8]を参照します。

## Fleet Automation で Collector を表示 {#view-the-collector-in-fleet-automation}

1. [Fleet Automation][11] に移動します。
1. [OTel Collectors](OTel Collector) でフィルタリングします。
1. Collector を選択して、詳細パネルを開きます。
1. [{{< ui >}}Configuration{{< /ui >}}] タブをクリックして、Collector の構成を表示します。

各種類の Collector がサポートする Fleet Automation の機能については、[OpenTelemetry Collector 向け Fleet Automation][3]を参照します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/opampextension
[2]: https://opentelemetry.io/docs/specs/opamp/
[3]: /ja/opentelemetry/fleet_automation/
[4]: /ja/opentelemetry/integrations/datadog_extension/
[6]: https://opentelemetry.io/docs/collector/custom-collector/
[7]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /ja/opentelemetry/integrations/collector_health_metrics/
[9]: /ja/opentelemetry/setup/otlp_ingest/metrics/
[10]: /ja/getting_started/site
[11]: https://app.datadoghq.com/fleet
[12]: https://opentelemetry.io/docs/collector/management/