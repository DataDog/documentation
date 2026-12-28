---
aliases:
- /ja/opentelemetry/setup/ddot_collector/custom_components/kubernetes/
- /ja/opentelemetry/setup/ddot_collector/custom_components/
code_lang: kubernetes
code_lang_weight: 1
further_reading:
- link: /opentelemetry/setup/agent/collector/kubernetes_daemonset
  tag: ドキュメント
  text: Agent の Collector を Kubernetes DaemonSet としてセットアップ
title: Kubernetes 上の Agent の Collector へのコンポーネントの追加
type: multi-code-lang
---
このガイドでは、Agent の Collector にデフォルトで含まれていない OpenTelemetry コンポーネントを使用して、Datadog Agent イメージを構築する方法を説明します。含まれているコンポーネントを確認するには、[含まれているコンポーネント][1] を参照します。

## 前提条件 {#prerequisites}

このガイドを完了するには、以下が必要です。

- [Docker][2]
- GitHub、および Agent の Collector を含む [Datadog Agent][3] のソースコードへのアクセス。
- Agent のソースコードに含める予定の OpenTelemetry コンポーネントは、Agent の Collector のバージョンと互換性がある必要があります。

**推奨**: 

- [カスタムコレクターの構築][4] および [OpenTelemetry Collector Builder][5] (OCB) に関する知識。
- [Go](https://go.dev/) のコンパイルプロセスおよび [Go modules](https://go.dev/blog/using-go-modules) に関する基本的な理解。

## 目的の Datadog Agent バージョンをシェル変数に保存 {#store-the-desired-datadog-agent-version-in-a-shell-variable}

これにより、すべてのファイルに互換性があることが保証されます。

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Dockerfile のダウンロード {#download-the-dockerfile}

Dockerfile テンプレートをダウンロードします。

1. ターミナルで任意のファイル保存先に移動します。以下のコマンドを実行して新しいフォルダーを作成し（例: `agent-ddot`）、そのフォルダーに移動します。
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Dockerfile のダウンロード
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Dockerfile: 

- Ubuntu 24.04 と `datadog/agent: を使用して [マルチステージビルド][6] を作成します。{{% version key="ddot_version" %}}-full`。
- Go、Python、および必要な依存関係をインストールします。
- Agent の Collector のソースコードをダウンロードして解凍します。
- 仮想環境を作成し、必要な Python パッケージをインストールします。
- Agent の Collector (`otel-agent` バイナリ) をビルドし、生成されたバイナリを最終イメージにコピーします。

## OpenTelemetry Collector Builder マニフェストの作成 {#create-an-opentelemetry-collector-builder-manifest}

カスタム Datadog Agent に含めるコンポーネントを定義する OpenTelemetry Collector Builder (OCB) マニフェストファイルを作成してカスタマイズします。

1. Datadog のデフォルトマニフェストをダウンロードします: 
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. `manifest.yaml` ファイルを開き、対応するセクション (extensions、exporters、processors、receivers、または connectors) に追加の OpenTelemetry コンポーネントを追加します。
   この例で強調表示されている行では、[メトリクス変換プロセッサ][7] を追加します: 
   {{< highlight json "hl_lines=22" >}}
connectors:
# You will see a list of connectors already included by Datadog
# Add your desired connectors here

dist:
  description: Datadog OpenTelemetry Collector
  module: github.com/DataDog/datadog-agent/comp/otelcol/collector-contrib/impl
  name: otelcol-contrib
  output_path: ./comp/otelcol/collector-contrib/impl
  version: {{< version key="collector_version" >}}

exporters:
# You will see a list of exporters already included by Datadog
# Add your desired exporters here

extensions:
# You will see a list of extensions already included by Datadog
# Add your desired extensions here

processors:
# adding metrics transform processor to modify metrics
  - gomod: github.com/open-telemetry/opentelemetry-collector-contrib/processor/metricstransformprocessor v{{< version key="collector_version" >}}

providers:
# You will see a list of config providers already included by Datadog
# Add your desired providers here

receivers:
# You will see a list of receivers already included by Datadog
# Add your desired receivers here

replaces:
# You will see a list of go module replacements included by Datadog
# Add your desired dependency overrides here
{{< /highlight >}}
1. マニフェストファイルへの変更を保存します。

## Agent イメージのビルドとプッシュ {#build-and-push-the-ddot-collector-agent-image}

ビルドしたカスタム Agent イメージは、クラスターからアクセスできるように、組織のプライベートコンテナレジストリに保存する必要があります。さらに、新しい Agent リリースとの互換性を維持するために、Agent のバージョンを更新するたびに、このビルドプロセスを繰り返す必要があります。

カスタム Datadog Agent イメージをビルドし、コンテナレジストリにプッシュします。

1. Dockerを使用してイメージをビルドします:
   ```shell
   docker build . -t agent-ddot --no-cache \
     --build-arg AGENT_VERSION=$DD_AGENT_VERSION
   ```
2. イメージにタグを付けてプッシュします。イメージタグは、イメージのビルド元となる Datadog Agent のバージョンと一致している必要があります: 
   ```shell
   docker tag agent-ddot datadog/agent:$DD_AGENT_VERSION
   docker push datadog/agent:$DD_AGENT_VERSION
   ```
   すべてのプラットフォーム機能が正しく動作するように、カスタムイメージ名を`datadog/agent`にしてください。ターゲットリポジトリが Docker Hub でない場合は、リポジトリ名を含める必要があります: 
   ```shell
   docker push <REPOSITORY-NAME>/datadog/agent:$DD_AGENT_VERSION
   ```

3. Helm チャートでインストールする場合は、values ファイルでイメージタグを設定します: 
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
agents:
  image:
    repository: <YOUR-REPO>
    tag: {{< version key="ddot_version" >}}
    doNotCheckTag: true
   {{< /code-block >}}
   `<YOUR-REPO>` をリポジトリ名に置き換え、`tag` にカスタムイメージのビルド元となる Agent のバージョンを設定します。

<div class="alert alert-danger">
Datadog Helm チャートは <code>agents.image.tag</code> を Agent のバージョンとして読み取り、それを使用してバージョン依存の動作を有効または無効にします。有効な Agent バージョンではないタグ (例:  <code>byoc-0.0.2</code>) は、チャートの失敗や Agent の誤設定の原因となります。設定すると <code>doNotCheckTag: true</code> チャートの最小バージョンチェックがスキップされるだけで、タグのバージョン解析は免除されません。
</div>

同じ Agent バージョンのビルドを区別するには、バージョンに [SemVer][10] のプレリリース識別子を付加します (例: `{{< version key="ddot_version" >}}-byoc.1`.

## テストと検証 {#test-and-validate}

サンプル設定ファイルを作成し、カスタム Agent イメージを実行して、すべてが正しく動作することを確認します。

1. 追加のコンポーネントを含むサンプルの OpenTelemetry 設定ファイルを作成します。
  次の例では、追加の [メトリクス変換プロセッサ][7] を設定します: 
   ```yaml
   receivers:
     otlp:
       protocols:
         http:
           endpoint: "0.0.0.0:4318"
         grpc:
           endpoint: "0.0.0.0:4317"

   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time

   exporters:
     datadog:
       api:
         site: ${env:DD_SITE}
         key: ${env:DD_API_KEY}
       sending_queue:
         batch:
           flush_timeout: 10s
           min_size:  100
           max_size: 1000

   connectors:
     datadog/connector:
       traces:

   service:
     pipelines:
       traces:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog, datadog/connector]
       metrics:
         receivers: [otlp, datadog/connector, prometheus]
         processors: [metricstransform, infraattributes, cumulativetodelta]
         exporters: [datadog]
       logs:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog]
   ```
2. 次の Docker コマンドを使用して、カスタム Agent イメージを実行します。
   ```shell
   docker run -it \
     -e DD_API_KEY=XX \
     -e DD_SITE=datadoghq.com \
     -e DD_HOSTNAME=datadog \
     -v $(pwd)/config.yaml:/config.yaml \
     -p 4317:4317 \
     -p 4318:4318 \
     --entrypoint otel-agent \
     agent-ddot --config /config.yaml
   ```
3. Agent の Collector が起動すれば、ビルドプロセスは成功です。

これで、この新しいイメージを使用して Agent の Collector をインストールできます。これにより、追加した OpenTelemetry コンポーネントとともに Datadog の監視機能が有効になります。

OpenTelemetry コンポーネントを追加した Agent の Collector のインストールおよび設定に関する詳細な手順については、[Set Up the Agent's Collector][9] ガイドを参照します。

## トラブルシューティング {#troubleshooting}

このセクションでは、カスタムコレクターのビルドおよび実行中に発生する可能性のある一般的な問題と、その解決策について説明します。

### `awscontainerinsightreceiver` との互換性の問題 {#compatibility-issues-with-awscontainerinsightreceiver}

**問題**: ビルド中に `awscontainerinsightreceiver` に関連するエラーが発生する場合があります: 

```text
#0 0.879 go: downloading github.com/tidwall/gjson v1.17.1
#0 0.889 go: downloading code.cloudfoundry.org/go-diodes v0.0.0-20240604201846-c756bfed2ed3
#0 0.916 go: downloading github.com/hashicorp/go-retryablehttp v0.7.5
#0 0.940 go: downloading github.com/tidwall/pretty v1.2.1
#0 88.24 # github.com/opencontainers/runc/libcontainer/cgroups/ebpf
#0 88.24 /go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
#0 89.14 # github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
#0 89.14 /go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
------
```

**解決策**: `manifest.yaml` ファイルから `awscontainerinsightreceiver` を削除します。このレシーバーには互換性のないライブラリが含まれており、ビルドに含めることはできません。

### ビルドプロセスの失敗 {#build-process-failures}

**問題**: 次のエラーが発生します: 

```text
ERROR: failed to solve: process "/bin/sh -c . venv/bin/activate && invoke otel-agent.build" did not complete successfully: chown /var/lib/docker/overlay2/r75bx8o94uz6t7yr3ae6gop0b/work/work: no such file or directory
```

**解決策**: ビルドコマンドを再実行します: 

```shell
docker build . -t agent-otel --no-cache
```

### ディスク容量不足{#insufficient-disk-space}

**問題**: ディスク容量不足に関連する以下のようなエラーが発生する場合があります: 

```text
no space left on device
```

**解決策**: Docker のディスク領域を解放します: 

```shell
docker system prune -a
```

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/agent/#included-components
[2]: https://docs.docker.com/engine/install/
[3]: https://github.com/DataDog/datadog-agent
[4]: https://opentelemetry.io/docs/collector/custom-collector/
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/cmd/builder/README.md
[6]: https://docs.docker.com/build/building/multi-stage/
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jmxreceiver/README.md
[9]: /ja/opentelemetry/setup/agent/collector/
[10]: https://semver.org/