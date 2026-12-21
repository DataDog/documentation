---
aliases:
- /ja/opentelemetry/setup/ddot_collector/custom_components/linux/
code_lang: linux
code_lang_weight: 2
further_reading:
- link: /opentelemetry/setup/agent/collector/linux
  tag: ドキュメント
  text: Linux での Agent の Collector のセットアップ
title: Linux での Agent の Collector へのコンポーネントの追加
type: multi-code-lang
---
このガイドでは、Linux ベアメタルホスト向けに、デフォルトでは含まれていない OpenTelemetry コンポーネントを含む Agent の Collector の OCI パッケージを構築する方法を説明します。含まれているコンポーネントを確認するには、[含まれているコンポーネント][1] を参照してください。

## 前提条件 {#prerequisites}

このガイドを完了するには、以下が必要です。

- [Docker][2]
- GitHub、および Agent の Collector を含む [Datadog Agent][3] のソースコードへのアクセス権。
- カスタムパッケージをホストするためのプライベートな OCI 互換コンテナレジストリ。
- 含める予定の OpenTelemetry コンポーネントは、Agent の Collector のバージョンと互換性がある必要があります。

**推奨**: 

- [カスタムコレクターの構築][4] および [OpenTelemetry Collector Builder][5] (OCB) に関する知識。
- [Go](https://go.dev/) のコンパイルプロセスと [Go modules](https://go.dev/blog/using-go-modules) に関する基本的な理解。

## 目的の Datadog Agent バージョンをシェル変数 {#store-the-desired-datadog-agent-version-in-a-shell-variable} に保存します。

これにより、すべてのファイルに互換性があることが保証されます。

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Dockerfile のダウンロード {#download-the-dockerfile}

1. ターミナルで任意のディレクトリに移動します。以下のコマンドを実行して新しいフォルダーを作成し（例: `agent-ddot`）、そのディレクトリに移動します。
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Dockerfile をダウンロードします: 
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Dockerfile:

- Ubuntu 24.04 をビルド環境として使用します (`UBUNTU_VERSION` ビルド引数で制御します)。
- Go および必要な依存関係をインストールします。
- Agent の Collector のソースコードをダウンロードして解凍します。
- Agent の Collector (`otel-agent` バイナリ) をビルドします。
- ソース OCI パッケージ (`AGENT_OCI`) 内の `otel-agent` バイナリを置き換えて結果を `OUTPUT_OCI` にプッシュする [`build-ddot-byoc`][6] ツールをビルドします。

## OpenTelemetry Collector Builder マニフェストの作成 {#create-an-opentelemetry-collector-builder-manifest}

カスタム Collector に含めるコンポーネントを定義する OpenTelemetry Collector Builder (OCB) マニフェストファイルを作成してカスタマイズします。

1. Datadog のデフォルトマニフェストをダウンロードします: 
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. `manifest.yaml` ファイルを開き、追加の OpenTelemetry コンポーネントを対応するセクション (extensions、exporters、processors、receivers、または connectors) に追加します。
   この例で強調表示されている行は、[metrics transform processor][7] を追加します: 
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

## Agent の Collector パッケージのビルドとプッシュ {#build-and-push-the-ddot-collector-agent-package}

ビルドプロセスでは、Datadog Agent OCI パッケージ内の `otel-agent` バイナリを置き換え、`build-ddot-byoc` ツールを使用して結果をレジストリに直接プッシュします。新しい Agent リリースとの互換性を維持するため、Agent のバージョンを更新するたびにこのプロセスを繰り返す必要があります。

ビルドには以下が必要です: 
- `AGENT_OCI`: ソースとなる Datadog Agent OCI パッケージの URL (例: `install.datadoghq.com/agent-package:{{% version key="ddot_version" %}}-1`)
- `OUTPUT_OCI`: 宛先のレジストリとイメージ参照。タグは `AGENT_OCI` で使用されているタグと完全に一致する必要があります (例: `<YOUR-REGISTRY>/agent-package:{{% version key="ddot_version" %}}-1`)

<div class="alert alert-warning"> のタグは、 <code>OUTPUT_OCI</code> のバージョンタグと完全に一致する必要があります。 <code>AGENT_OCI</code>。インストーラーはこのタグを使用して、カスタム OCI パッケージとインストールされている Agent のバージョン間の互換性を検証します。タグが一致しない場合、インストールは失敗します。</div>

レジストリの認証方法を以下から選択します: 

**Docker 設定ファイル (デフォルト)**: 

```shell
docker build . \
  --target builder \
  --secret id=dockerconfig,src=$HOME/.docker/config.json \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

**Google Cloud (GCR / Artifact Registry)**: 

```shell
docker build . \
  --target builder \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg REGISTRY_AUTH=gcr
```

**ユーザー名とパスワード**: 

```shell
REGISTRY_AUTH=password \
REGISTRY_USERNAME=<YOUR-USERNAME> \
REGISTRY_PASSWORD=<YOUR-PASSWORD> \
docker build . \
  --target builder \
  --build-arg REGISTRY_AUTH \
  --secret id=registry_username,env=REGISTRY_USERNAME \
  --secret id=registry_password,env=REGISTRY_PASSWORD \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

このツールは OCI パッケージ内の `otel-agent` バイナリを置き換え、結果を `OUTPUT_OCI` に直接プッシュします。別途 `docker push` ステップは不要です。

## Agent の Collector パッケージのインストール {#install-the-ddot-collector-agent-package}

ビルド完了後、カスタム Collector パッケージをインストールして、カスタム `otel-agent` バイナリに追加コンポーネントが含まれていることを確認します。

1. ホストの準備:
   - Datadog Agent が **インストールされていない**場合は、まず Datadog Agent をインストールします: 
     ```shell
     DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" DD_AGENT_MAJOR_VERSION=7 bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
     ```
   - Agent の Collector が **すでに**インストールされている場合は、続行する前に既存のパッケージを削除します: 
     ```shell
     sudo datadog-agent otel remove
     ```

2. カスタム Collector パッケージをインストールします: 
   ```shell
   sudo datadog-agent otel install --registry <YOUR-REGISTRY>
   ```
   レジストリで認証が必要な場合は、`DD_INSTALLER_REGISTRY_AUTH` をレジストリに適した値にインラインで設定します。サポートされている値: 
   - `gcr`: Google Cloud (GCR / Artifact Registry)
   - `password`: ユーザー名とパスワード (`DD_INSTALLER_REGISTRY_USERNAME` と `DD_INSTALLER_REGISTRY_PASSWORD` も設定します)
   - `dockerconfig`: Docker 設定ファイル (デフォルトでは `~/.docker/config.json` を使用)

3. `/etc/datadog-agent/otel-config.yaml` にある OpenTelemetry 設定ファイルを編集し、追加のコンポーネントを含めます。
   次の例では、追加の [metrics transform processor][7] を設定します: 
   ```yaml
   receivers:
     prometheus:
       config:
         scrape_configs:
           - job_name: "otelcol"
             scrape_interval: 60s
             static_configs:
               - targets: ["0.0.0.0:8888"]
     otlp:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
         http:
           endpoint: 0.0.0.0:4318
   exporters:
     debug:
       verbosity: detailed
     datadog:
       api:
         key: <DATADOG_API_KEY>
         site: <DATADOG_SITE>
       sending_queue:
         batch:
   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time
     infraattributes:
       cardinality: 2
     cumulativetodelta:
   connectors:
     datadog/connector:
       traces:
         compute_top_level_by_span_kind: true
         peer_tags_aggregation: true
         compute_stats_by_span_kind: true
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

4. Datadog Agent を再起動して設定を適用します: 
   ```shell
   sudo systemctl restart datadog-agent
   ```

5. Agent の Collector が起動すれば、ビルドプロセスは成功です。

## トラブルシューティング {#troubleshooting}

このセクションでは、カスタム Collector のビルド中に発生する可能性のある一般的な問題と、その解決策について説明します: 

### `awscontainerinsightreceiver` との互換性の問題 {#compatibility-issues-with-awscontainerinsightreceiver}

**問題**: ビルド中に `awscontainerinsightreceiver` に関連するエラーが発生する場合があります: 

```text
# github.com/opencontainers/runc/libcontainer/cgroups/ebpf
/go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
# github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
/go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
```

**解決策**: `manifest.yaml` ファイルから `awscontainerinsightreceiver` を削除します。このレシーバーには互換性のないライブラリが含まれているため、ビルドに含めることはできません。

### Amazon Linux 2 およびその他の古いディストリビューションでの glibc の互換性 {#glibc-compatibility-on-amazon-linux-2-and-other-older-distributions}

**問題**: `otel-agent` バイナリが Amazon Linux 2 や glibc 2.34 より古いバージョンを使用するその他の Linux ディストリビューションで実行できず、次のようなエラーが発生する場合があります: 

```text
/lib/x86_64-linux-gnu/libc.so.6: version 'GLIBC_2.34' not found
```

これは、Dockerfile のビルダーイメージに Ubuntu 22.04 以降が使用され、コンパイルされたバイナリが実行時に glibc 2.34 を必要とする場合に発生します。

**解決策**: ビルダーイメージとして Ubuntu 20.04 (glibc 2.31) を使用します: 

```shell
docker build . \
  ... \
  --build-arg UBUNTU_VERSION=20.04
```

生成されたバイナリは glibc 2.17 以降で利用可能な glibc シンボルのみに依存するため、Amazon Linux 2 (glibc 2.26)、CentOS 7、および同様の古いディストリビューションと互換性があります。

### ディスク容量不足 {#insufficient-disk-space}

**問題**: 次のような、ディスク容量不足に関連するエラーが発生する場合があります: 

```text
no space left on device
```

**解決策**: Docker の領域を解放します: 

```shell
docker system prune -a
```

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/agent/#included-components
[2]: https://docs.docker.com/engine/install/
[3]: https://github.com/DataDog/datadog-agent
[4]: https://opentelemetry.io/docs/collector/custom-collector/
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/cmd/builder/README.md
[6]: https://github.com/DataDog/datadog-agent/tree/main/tools/build-ddot-byoc
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: /ja/opentelemetry/setup/agent/collector/linux#installation