---
description: Kubernetes 上のアップストリーム OpenTelemetry Collector をコンテナイメージの変更によって DDOT Collector
  に切り替え、同様の方法で元に戻します。
further_reading:
- link: /opentelemetry/setup/ddot_collector/
  tag: ドキュメント
  text: DDOT Collector
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: ドキュメント
  text: Kubernetes への DDOT Collector のインストール
title: DDOT Collector への移行
---
{{< callout header="false" btn_hidden="true" >}}
DDOT Collector はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

Kubernetes 上のアップストリーム OpenTelemetry Collector を、コンテナイメージを変更して [DDOT Collector][1] に切り替えます。パイプライン設定はそのまま維持されます。元に戻すには、元のイメージを復元します。

エクスポーターはそのまま維持されます。OTLP HTTP エクスポーターを使用するパイプラインは切り替え後も引き続き動作し、DDOT Collector に対して Datadog が推奨する Datadog Exporter への移行は任意です。

代わりに新しい Collector をセットアップするには、[Kubernetes への DDOT Collector のインストール][2] を参照します。Datadog Agent と並行してパイプラインを実行するには、[Agent の Collector への移行][3] を参照します。

## 切り替えの前に {#before-you-switch}

1. DDOT Collector に、設定で使用するすべてのコンポーネントが含まれていることを確認します。設定内のレシーバー、プロセッサー、エクスポーター、コネクター、拡張機能を [含まれているコンポーネント][4] と比較します。設定で DDOT Collector に含まれていないコンポーネントを使用している場合、Collector は起動しません。
1. [Datadog API キーの保存][5] の説明に従い、Datadog API キーを Kubernetes シークレットに保存します。DDOT Collector は自身とそのホストに関するデータを Datadog に送信するため、パイプラインで Datadog Exporter を使用していない場合でも API キーが必要です。
1. Operator では `spec.env`、Collector Helm チャートでは `extraEnvs`、kube-stack では `collectors.<COLLECTOR_NAME>.env` の変数を Collector の環境に追加します。パイプラインの設定を変更する必要はありません: 

   ```yaml
   - name: DD_API_KEY
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: api-key
   - name: DD_SITE
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: site
   - name: K8S_NODE_NAME
     valueFrom:
       fieldRef:
         fieldPath: spec.nodeName
   - name: DD_HOSTNAME
     value: $(K8S_NODE_NAME)-<CLUSTER_NAME>
   ```

   `DD_HOSTNAME` は各ノードに一貫したホスト名を与えます。これがないと、クラウドプロバイダーのメタデータがないノードなどでホスト名を検出できない場合、Collector は終了します。Kubernetes はリスト内で先に定義された変数からしか `$(K8S_NODE_NAME)` を展開しないため、`K8S_NODE_NAME` を `DD_HOSTNAME` より上に配置します。`<CLUSTER_NAME>` をクラスター名に置き換えます。

   いずれの Helm チャート (Collector または kube-stack) を使用する場合も、`K8S_NODE_NAME` は省略し、`DD_HOSTNAME` を `$(OTEL_K8S_NODE_NAME)-<CLUSTER_NAME>` に設定します。どちらのチャートも、ユーザーのエントリより前に `OTEL_K8S_NODE_NAME` を定義しています。

1. イメージタグを選択し、次のステップで `<DDOT_VERSION>` をそのタグに置き換えます。利用可能なタグについては、Docker Hub の [datadog/ddot-collector][6] を参照します。

   最新のリリースは `{{% version key="ddot_version" %}}`, which is based on OpenTelemetry Collector `v{{% version key="collector_version" %}}`.現在実行中の OpenTelemetry Collector のバージョンを維持するには、[OpenTelemetry Collector versions][8] で対応する DDOT バージョンを選択します。

   バージョン 7.84.0 以降を使用します。以前のバージョンでは、設定で Datadog Exporter を使用していない場合に起動に失敗することがあります。

## イメージの変更 {#change-the-image}

{{< tabs >}}
{{% tab "Operator" %}}
`OpenTelemetryCollector` リソースで `spec.image` を設定します。これはこの Collector のみを変更します: 

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: <COLLECTOR_NAME>
spec:
  image: datadog/ddot-collector:<DDOT_VERSION>
```

変更を適用します: 

```shell
kubectl apply -f <COLLECTOR_FILE>
```
{{% /tab %}}
{{% tab "Helm" %}}
1. Collector のチャート値ファイルで、`image.repository` と `image.tag` を設定します: 

   ```yaml
   image:
     repository: datadog/ddot-collector
     tag: <DDOT_VERSION>
   ```

1. 値ファイルで `command.name` が設定されている場合は、削除します。DDOT Collector イメージには、`otelcol-contrib` などのアップストリームバイナリは含まれていません。
1. リリース名とチャートバージョンを確認します。`CHART` 列にバージョンが表示されます。例: `opentelemetry-collector-{{% version key="otel_collector_chart_version" %}}`:

   ```shell
   helm list
   ```

1. リリースをアップグレードします。`--version` を現在実行中のチャートバージョンに設定し、アップグレードでイメージのみが変更されるようにします: 

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-collector \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```
{{% /tab %}}
{{% tab "Kube-stack" %}}
1. `opentelemetry-kube-stack` の値ファイルで、Operator のデフォルトの Collector イメージを設定します: 

   ```yaml
   opentelemetry-operator:
     manager:
       collectorImage:
         repository: datadog/ddot-collector
         tag: <DDOT_VERSION>
   ```

   このイメージは、独自の `image` を設定していないリリース内のすべての Collector に適用されます。

1. リリース名とチャートバージョンを確認します。`CHART` 列にバージョンが表示されます: 

   ```shell
   helm list
   ```

1. リリースをアップグレードします。`--version` を現在実行中のチャートバージョンに設定し、アップグレードでイメージのみが変更されるようにします: 

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-kube-stack \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```

Operator が再起動し、各 Collector を更新します。これには 1 分ほどかかる場合があります。
{{% /tab %}}
{{< /tabs >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">FED の場合は、タグを使用します <code>&lt;DDOT_VERSION&gt;-fips</code> FIPS 準拠の DDOT イメージ用です。<a href="/agent/configuration/fips-compliance/">FIPSコンプライアンス</a>を参照してください。</div>
{{% /site-region %}}

## 切り替えの確認 {#check-the-switch}

1. 新しいポッドが実行されるまで待ちます。`<DAEMONSET_NAME>` を Collector の DaemonSet 名に置き換えます: 
   - Operator: `<COLLECTOR_NAME>-collector`
   - Collector Helm チャート: `<RELEASE_NAME>-opentelemetry-collector-agent`
   - Kube-stack: `<RELEASE_NAME>-<COLLECTOR_NAME>-collector`

   ```shell
   kubectl rollout status daemonset/<DAEMONSET_NAME> --timeout=5m
   ```

1. ポッドが DDOT Collector イメージを実行していることを確認します: 

   ```shell
   kubectl get daemonset <DAEMONSET_NAME> -o jsonpath='{.spec.template.spec.containers[0].image}'
   ```

1. [セットアップの検証][7] の説明に従い、データが Datadog に到達していることを確認します。ポッドが起動しない場合は、[トラブルシューティング](#troubleshooting)を参照してください。

## 元に戻す{#switch-back}

以前使用していたイメージに戻し、同じ方法で変更を適用します: Operator の場合は `kubectl apply`、Helm チャートの場合は `helm upgrade` を使用します。Operator の場合、`spec.image` を削除して Operator のデフォルトイメージを使用することもできます。Collector チャートの値から `command.name` を削除した場合は、復元します。

`DD_HOSTNAME` など、DDOT Collector のために追加した変数はそのままにしておいて構いません。アップストリームの Collector はそれらを無視します。

## トラブルシューティング {#troubleshooting}

Collector のログで以下のエラーを確認します: 

```shell
kubectl logs daemonset/<DAEMONSET_NAME>
```

`'receivers' unknown type: "<NAME>"`
: 設定で、DDOT Collector に含まれていないコンポーネントが使用されています。エラーには、`receivers` や `exporters` のようなコンポーネントタイプが記載されています。コンポーネントを削除するか、元に戻します。

`panic: config was not properly validated`
: Collector が API キーを見つけられません。`DD_API_KEY` がシークレットから設定されていること、およびそのシークレットが Collector の名前空間にあることを確認します。

`unable to reliably determine the host name`
: [切り替えの前に](#before-you-switch) の説明に従い、`DD_HOSTNAME` を設定します。`DD_HOSTNAME` が設定されているにもかかわらずエラーが続く場合は、その値に展開されていない `$(K8S_NODE_NAME)` や `$(OTEL_K8S_NODE_NAME)` が含まれていないか確認します。

`exec: "/otelcol-contrib": stat /otelcol-contrib: no such file or directory`
: Collector チャートの値で `command.name` が設定されています。削除します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/setup/ddot_collector/
[2]: /ja/opentelemetry/setup/ddot_collector/kubernetes/
[3]: /ja/opentelemetry/migrate/ddot_collector/
[4]: /ja/opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
[5]: /ja/opentelemetry/setup/ddot_collector/kubernetes/#store-your-datadog-api-key
[6]: https://hub.docker.com/r/datadog/ddot-collector/tags
[7]: /ja/opentelemetry/setup/ddot_collector/kubernetes/#verify-the-setup
[8]: /ja/opentelemetry/setup/ddot_collector/#opentelemetry-collector-versions