---
description: OpenTelemetry Operator と Instrumentation リソースを使用して、アプリケーションやイメージを変更することなく、DDOT
  SDK またはアップストリームの OpenTelemetry SDK をアノテーション付きの Kubernetes ワークロードに注入します。
further_reading:
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 外部サイト
  text: OpenTelemetry Operator による自動インスツルメンテーション
- link: /opentelemetry/instrument/manually_managed_sdks/
  tag: ドキュメント
  text: 手動で管理される SDK
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
title: OpenTelemetry Operator による自動注入
---
## 概要 {#overview}

Kubernetes では、[OpenTelemetry Operator][1] がコードやイメージを変更することなくアプリケーションをインスツルメントします。ワークロードにアノテーションを付けると、OpenTelemetry Operator がポッドの起動時に OpenTelemetry SDK を注入します。設定は、OpenTelemetry Operator が定義する Kubernetes リソースタイプである `Instrumentation` カスタムリソースという 1 か所で管理します。

`Instrumentation` リソースでは、OpenTelemetry Operator が注入する OpenTelemetry SDK (DDOT SDK またはアップストリームの OpenTelemetry SDK) も設定します。どちらも OpenTelemetry セマンティック規約に従い、OTLP 経由でテレメトリを送信し、標準の OpenTelemetry 設定を使用します: 

- **DDOT SDK** (プレビュー、推奨): DDOT SDK イメージと、DDOT SDK を有効にする環境変数を設定します。DDOT SDK は、Live Debugger、Dynamic Instrumentation、SQL クエリレベルの Database Monitoring、Data Streams Monitoring、Continuous Profiler など、Datadog 固有の機能を追加します。
- **アップストリーム OpenTelemetry SDK**: OpenTelemetry プロジェクトのデフォルトイメージを保持します。

各ワークロードに対して、OpenTelemetry Operator は以下のいずれかを注入します。

- **OpenTelemetry SDK とその設定**: Java、.NET、Node.js、Python アプリケーションには `instrumentation.opentelemetry.io/inject-<language>` アノテーションを使用します。
- **OpenTelemetry SDK の設定のみ**: すでに OpenTelemetry SDK が含まれているワークロードには `instrumentation.opentelemetry.io/inject-sdk` アノテーションを使用します。これには、[手動で管理される OpenTelemetry SDK][15] を使用するアプリケーションや、Go アプリケーションのようにコンパイル時に OpenTelemetry SDK が組み込まれるアプリケーションが含まれます ([Go ページ][2]を参照)。これらのワークロードには、`Instrumentation` リソースの共通設定 (`spec.env` や `spec.exporter` など) のみが適用されます。

{{< tabs >}}
{{% tab "DDOT" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.png" alt="OpenTelemetry Operator は、DDOT SDK (Datadog 版 OpenTelemetry SDK)、またはその設定のみをアプリケーションに注入します。DDOT SDK はトレース、メトリクス、ログを OTLP 経由で DDOT Collector に送信し、DDOT Collector はそれらを Datadog に、必要に応じて他の OTLP バックエンドにも送信します。アドオン用の Datadog Agent は、コアとなる OpenTelemetry テレメトリを収集せず、DDOT SDK の Remote Configuration をプロキシし、アドオンデータを Datadog に送信します。" style="width:100%;" >}}

OpenTelemetry Operator はワークロードのセットアップのみを行います。DDOT SDK は、トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。アドオンを使用する場合、Datadog は、Remote Configuration をプロキシしてアドオンデータを転送する [アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) にも DDOT SDK を接続することを推奨しています。

{{% /tab %}}
{{% tab "アップストリーム OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.png" alt="OpenTelemetry Operator は、アップストリームの OpenTelemetry SDK、またはその設定のみをアプリケーションに注入します。アップストリームの OpenTelemetry SDK は、トレース、メトリクス、ログを OTLP 経由でアップストリームの OpenTelemetry Collector に送信し、その Collector はそれらを Datadog に、必要に応じて他の OTLP バックエンドにも送信します。" style="width:100%;" >}}

OpenTelemetry Operator はワークロードのセットアップのみを行います。アップストリームの OpenTelemetry SDK は、トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

{{% /tab %}}
{{< /tabs >}}

## 前提条件 {#prerequisites}

- Kubernetes クラスター、および `kubectl` クラスター全体に適用されるコンポーネントをインストールする権限でのクラスターへのアクセス。
- [Helm][20]。
- [Datadog API キー][21]。
- [Datadog サイト][23]: {{< region-param key="dd_site" code="true" >}}.

## コンポーネントのインストール {#install-the-components}

OpenTelemetry Operator と OpenTelemetry Collector を、3 つの方法のいずれかでインストールします。DDOT SDK を使用する場合、Datadog はアドオン用の Datadog Agent も推奨しています。これらのコンポーネントの一部がすでにクラスターにインストールされている場合、Datadog はコーディングエージェントを使ってそれらを調整することを推奨しています。自分で調整する場合は、[独自の OpenTelemetry Operator を使用する場合](#with-your-own-opentelemetry-operator) を参照します。

### コーディングエージェントを使用する場合（推奨）{#with-a-coding-agent-recommended}

<span id="install-or-adapt-with-your-coding-agent-recommended"></span>
<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

Claude Code、Codex、Cursor などのコーディングエージェントを、`dd-apm` スキルとともに使用します。

<div class="alert alert-info">この <code>dd-apm</code> スキルは、DDOT SDK や DDOT Collector などの DDOT コンポーネントのみをセットアップします。アップストリームのセットアップを行うには、<a href="#install-with-the-opentelemetry-kube-stack-installer">OpenTelemetry Kube Stack インストーラー</a> をアップストリームコンポーネントとともに使用します。</div>

{{< skill-callout
    title="コーディングエージェントを使用した OpenTelemetry のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

`kubectl` の対象をターゲットクラスターに設定します。非本番環境のクラスターから始めます。次に、アプリケーションとそのデプロイ設定を管理しているリポジトリのルートからコーディングエージェントを起動し、以下のプロンプトを入力します。

{{< skill-callout
    title="コーディングエージェントへのプロンプト"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
このリポジトリ内のアプリケーションに対して、Kubernetes クラスター上で OpenTelemetry を使用した Datadog APM をセットアップしてください。
{{< /skill-callout >}}

同じプロンプトが、新規セットアップと移行の両方で機能します。このスキルは、まずリポジトリとクラスターを調査し、各変更の承認を求めます。

アプリケーションは、インスツルメンテーションがない状態、OpenTelemetry SDK または Datadog SDK が導入されている状態、あるいはそれらが混在している状態のいずれでもかまいません。このスキルは、既存の OpenTelemetry インスツルメンテーションを維持します。[既存のインスツルメンテーションの移行][19]も参照します。

- **OpenTelemetry がセットアップされていないクラスターの場合**: このスキルは [OpenTelemetry Kube Stack インストーラー](#install-with-the-opentelemetry-kube-stack-installer) を実行し、OpenTelemetry Operator を通じて OpenTelemetry SDK と OpenTelemetry Collector をインストールします。
- **既存のセットアップがあるクラスターの場合**: このスキルは、OpenTelemetry Collector、`Instrumentation` リソース、および OpenTelemetry SDK の設定を調整します。

次に、スキルがセットアップを検証し、失敗のトラブルシューティングを行います。

### OpenTelemetry Kube Stackインストーラーを使用する場合{#with-the-opentelemetry-kube-stack-installer}

<span id="install-with-the-opentelemetry-kube-stack-installer"></span>
<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>

コンポーネントを自分でインストールするには、[OpenTelemetry Kube Stack Helm チャート][16]に基づいて構築された Datadog の OpenTelemetry Kube Stack インストーラーを使用します。インストーラーは、DDOT およびアップストリームのコンポーネントをサポートしています。1回のインストールで、次の2つがセットアップされます。

- **ワークロードの自動インスツルメンテーション**: インストーラーは、`Instrumentation` リソースと `daemon` OpenTelemetry Collector を伴う OpenTelemetry Operator をデプロイします。この DaemonSet はポッドのテレメトリを受信し、Kubernetes およびホストのメタデータでエンリッチメントを行います。
- **Kubernetes モニタリング**: OpenTelemetry Collector はクラスターも監視します。`daemon` OpenTelemetry Collector は、各ノードのホストメトリクス、kubelet メトリクス、およびコンテナログを収集します。`cluster` OpenTelemetry Collector は、クラスターレベルのメトリクスと Kubernetes イベントを収集します。

クラスターに cert-manager がない場合は、インストーラーが cert-manager もインストールします。DDOT の場合、デフォルトで DDOT SDK アドオン用の Datadog Agent もインストールされます。Datadog ではアドオン用にこの Datadog Agent を推奨していますが、必須ではありません。これがない場合 (`DD_AGENT_ENABLED=false`)、DDOT SDK は引き続きトレース、メトリクス、ログを OpenTelemetry Collector に送信します。アップストリームのインストールでは、Datadog Agent はインストールされません。

インストーラーを使用するには:

1. 以下のいずれかの方法でコンポーネントをインストールします。
   - [Kubernetes クイックスタート][25]のステップ 1 と 2 に従います。
   - クラスター用のコマンドが生成される Datadog UI から、[Kubernetes に OpenTelemetry をインストール][24]します。
2. [ワークロードにアノテーションを付けます](#annotate-your-workloads)。

インストーラーのオプション、検証手順、アンインストールについては、[インストーラーの README][6]を参照してください。

### 独自の OpenTelemetry Operator を使用する場合 {#with-your-own-opentelemetry-operator}

<span id="set-up-the-opentelemetry-operator-yourself"></span>

<span id="create-the-instrumentation-resource"></span>

クラスターにすでにインストールされている OpenTelemetry Operator と OpenTelemetry Collector を使用する場合、または OpenTelemetry Kube Stack インストーラーを使用せずにそれらをインストールする場合:

1. [独自の OpenTelemetry Operator を使用する][22]の手順に従います。そのページでは、OpenTelemetry Collector DaemonSet、DDOT SDK アドオン用の Datadog Agent、および `Instrumentation` リソースについて説明しています。
2. [ワークロードにアノテーションを付けます](#annotate-your-workloads)。

## ワークロードにアノテーションを付けます {#annotate-your-workloads}

各ワークロードのポッドテンプレートに以下を追加します。これらは、両方の種類の OpenTelemetry SDK で共通です。

- アプリケーションの言語用のインジェクションアノテーション。
- サービスのリソース属性用のアノテーション。
- Datadog Admission Controller によるインジェクションからワークロードを除外するラベル。

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python.
        # The value is the <namespace>/<name> of the Instrumentation resource: here, the installer's one
        instrumentation.opentelemetry.io/inject-java: opentelemetry-operator-system/opentelemetry-kube-stack
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

インジェクションアノテーションの値は、OpenTelemetry Operator が適用する `Instrumentation` リソースであり、`<namespace>/<name>` となります。OpenTelemetry Kube Stack インストーラーは、`opentelemetry-operator-system` 名前空間に `opentelemetry-kube-stack` を作成します。独自の `Instrumentation` リソースを作成する場合は、その名前空間と名前を使用します。ワークロードの名前空間に `Instrumentation` リソースが 1 つしかない場合は、`"true"` を使用することもできます。

`datadog.log.source` リソース属性を `java`、`csharp`、`nodejs`、または `python` に設定します。これにより、ログを解析する Datadog [ログ統合パイプライン][8]が有効になります。

Datadog では、サービスのリソース属性を OpenTelemetry の[Kubernetes リソース属性の規則][17]から導出することを推奨しています。OpenTelemetry Operator は、SDK をインジェクトする際にこれらの規則に従います。

- **`service.name`**: `resource.opentelemetry.io/service.name` アノテーションで設定します。アノテーションがない場合、値は `app.kubernetes.io/instance` または `app.kubernetes.io/name` ラベル、あるいは Deployment 名などのワークロード名から取得されます。
- **`service.version`**: コンテナイメージタグを使用し、アプリケーションのバージョンごとに新しいタグを使用します。OpenTelemetry Operator と OpenTelemetry Collector の `k8s_attributes` プロセッサは、タグから `service.version` を導出します。新しいイメージはそれぞれ新しいバージョンであり、更新するアノテーションはありません。
- **`service.namespace`**および **`service.instance.id`**: Kubernetes 名前空間、ならびに名前空間、ポッド、コンテナの名前から取得します。

OpenTelemetry Operator は、例えば `kubectl rollout restart deployment/my-app -n my-namespace` の後など、ポッドが再起動したときに SDK を注入します。

すでに OpenTelemetry SDK が含まれているワークロードの場合は、`inject-<language>` の代わりに `instrumentation.opentelemetry.io/inject-sdk` アノテーションを同じ値で使用します。これには、Go アプリケーションや、手動で管理される OpenTelemetry SDK を持つアプリケーションが含まれます。すると、OpenTelemetry Operator は `Instrumentation` リソースの設定のみを環境変数として注入します:

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: opentelemetry-operator-system/opentelemetry-kube-stack
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

`inject-sdk` を使用すると、共有の `env` リストのみが適用され、言語セクションは適用されません。[DDOT `Instrumentation` の例 ](/opentelemetry/instrument/automatic_injection/manual_setup/#create-the-instrumentation-resource) では、Go ワークロードは `DD_LOGS_OTEL_ENABLED=true` を取得します。手動で管理される DDOT SDK を使用する .NET、Node.js、または Python アプリケーションの場合は、優先される `DD_LOGS_OTEL_ENABLED=false` をコンテナの `env` に設定します。

## Datadog固有の機能を有効にする{#enable-datadog-specific-capabilities}

環境変数を使用して、DDOT SDK の Datadog 固有の機能を有効にします。これには、Continuous Profiler、SQL クエリレベルのデータベースモニタリング、データストリームモニタリング、Live Debugger、および Dynamic Instrumentation が含まれます。以下のいずれかの場所に変数を設定します。

- **すべてのワークロードに対して**：`Instrumentation`リソースの`env`リスト。
- **1 つのワークロードに対して**: 優先される、そのコンテナの `env`。

例:

```yaml
    # Continuous Profiler
    - name: DD_PROFILING_ENABLED
      value: "true"
    # SQL query-level Database Monitoring: service passes the service name to the database,
    # full also passes the trace context, disabled turns propagation off
    - name: DD_DBM_PROPAGATION_MODE
      value: service
    # Data Streams Monitoring
    - name: DD_DATA_STREAMS_ENABLED
      value: "true"
```

機能、その最小バージョン、および要件については、[Feature Compatibility][9]を参照してください。

## 確認 {#verify}

1. 例えば `kubectl describe pod <POD_NAME> -n my-namespace` を使用して、ポッドに OpenTelemetry SDK の init コンテナと環境変数が含まれていることを確認します。
2. SDK の有効な構成を確認します。DDOT SDK を使用している場合は、[startup logs][10]を参照します。
3. トラフィックを生成します。次に、[Trace Explorer](トレースエクスプローラー) の[Trace Explorer][11]でサービスのトレースを、[Metrics Explorer](メトリクスエクスプローラー) の[Metrics Explorer][12]でメトリクスを、[Log Explorer](ログエクスプローラー) の[Log Explorer][13]でログを探します。

テレメトリの欠落やその他の問題については、[Troubleshoot application instrumentation][14]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /ja/opentelemetry/instrument/manually_managed_sdks/go/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[8]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[10]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /ja/tracing/trace_explorer/
[12]: /ja/metrics/explorer/
[13]: /ja/logs/explorer/
[14]: /ja/opentelemetry/instrument/troubleshooting/
[15]: /ja/opentelemetry/instrument/manually_managed_sdks/
[16]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[17]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[19]: /ja/opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /ja/opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /ja/getting_started/site/
[25]: /ja/opentelemetry/getting_started/kubernetes/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector