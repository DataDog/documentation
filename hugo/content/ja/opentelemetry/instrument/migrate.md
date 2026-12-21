---
description: 既存のインストルメンテーションを、ワークロードごとに DDOT SDK またはアップストリームの OpenTelemetry SDK へ移行します。Datadog
  SDK、アップストリームの OpenTelemetry SDK、または既存の OpenTelemetry Operator や OpenTelemetry Collector
  のセットアップから開始します。
further_reading:
- link: /opentelemetry/instrument/troubleshooting/
  tag: ドキュメント
  text: アプリケーションのインストルメンテーションのトラブルシューティング
title: 既存のインストルメンテーションの移行
---
## 概要 {#overview}

このページを使用して、既存のインストルメンテーションを OpenTelemetry へ移行します。以下の移行元に対応しています。

- [Datadog SDK](#from-datadog-sdks)、手動で管理するか Single Step Instrumentation で注入
- [Upstream OpenTelemetry SDKs](#from-upstream-opentelemetry-sdks)
- 既存の [OpenTelemetry Operator または OpenTelemetry Collector のセットアップ](#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup)
- [DDOT SDK からアップストリームの OpenTelemetry SDK への移行](#from-ddot-sdks-to-upstream-opentelemetry-sdks)

新規セットアップについては、[アプリケーションのインストルメンテーション][1]を参照します。

<div class="alert alert-info"><strong>Datadog は、コーディングエージェント</strong>と<a href="#migrate-with-your-coding-agent-recommended"><code>dd-apm</code> スキル</a>を使用した移行を強く推奨しています。移行には SDK、OpenTelemetry Collector、OpenTelemetry Operator、Datadog Agent、モニター、ダッシュボードが関与するため、適切な変更内容は環境によって異なります。このページのステップでは、主な変更点をまとめています。このスキルでは、各セットアップのオプションについて説明しています。</div>

## 移行の原則 {#migration-principles}

- **まずセットアップの構成を把握**: 適切な変更内容は環境によって異なります。
  - SDK をアプリケーションに導入する方法: Single Step Instrumentation、OpenTelemetry Operator、コンテナイメージ、または起動コマンド
  - OpenTelemetry Collector、OpenTelemetry Operator、または Datadog Agent がすでにインストールされているか、インストール方法と管理者
  - パイプラインとエクスポーター、サンプリング、サービス名、ログ収集、使用中の Datadog 固有の機能など、維持する構成

  `dd-apm`スキルがこのインベントリを代わりに作成します。
- **段階的な移行**: まず非本番環境で、ワークロードを 1 つずつ、または少数ずつ移行します。移行済みサービスと未移行サービスは、W3C(ワールドワイドウェブコンソーシアム) Trace Context を通じて同じトレース内で接続されたままになります([OpenTelemetry と Datadog ネイティブのインストルメンテーションの併用][13]を参照)。ワークロードをロールバックするには、その OpenTelemetry 構成を削除します。
- **ワークロードごとに 1 つの SDK**: ワークロードでは、DDOT SDK または Datadog SDK のいずれか一方を実行します。DDOT SDK は、OTLP(OpenTelemetry Protocol) で OpenTelemetry のセマンティクスを使用します。Datadog SDK は、Datadog プロトコルで Datadog のセマンティクスを使用します。Datadog Admission Controller と OpenTelemetry Operator を併用するなどして、ワークロードを二重にインストルメントしないでください。
- **サービスの識別情報の維持**: ワークロードが Datadog ですでに使用しているサービス名、環境、バージョンを維持します。そうすることで、その APM(アプリケーションパフォーマンスモニタリング)サービスとモニターを継続して利用でき、履歴も維持されます。
- **切り替え前の変更点の確認**: ワークロードのモニター、SLO(サービスレベル目標)、ダッシュボードをリストアップします。移行によって影響を受けるものを更新します（[変更点](#what-changes)を参照）。

## コーディングエージェントを使用した移行(推奨) {#migrate-with-your-coding-agent-recommended}

<span id="migrate-to-ddot-with-your-coding-agent-recommended"></span>
<span id="migrate-to-ddot-with-a-coding-agent-recommended"></span>

`dd-apm`スキルは、Claude Code、Codex、Cursor などのコーディングエージェントと連携します。アクセス権があれば、リポジトリやクラスターを検査します。次に、検出した内容に合わせて、OpenTelemetry SDK の構成、OpenTelemetry Collector、OpenTelemetry Operator の `Instrumentation` リソース、および Datadog Agent を調整します。Kubernetes では、セットアップを検証し、障害のトラブルシューティングも行います。

<div class="alert alert-info">その <code>dd-apm</code> スキルは、DDOT SDK や DDOT Collector など、DDOT コンポーネントのみをセットアップします。アップストリームの OpenTelemetry コンポーネントを維持する場合、または DDOT からそれらに戻す場合は、以下のセクションの手順に従います。</div>

{{< skill-callout
    title="コーディングエージェントを使用した OpenTelemetry のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

`kubectl`を対象のクラスターに向けます。まず非本番環境のクラスターから始めます。次に、アプリケーションとそのデプロイ構成を管理するリポジトリのルートからコーディングエージェントを起動し、以下のプロンプトを入力します。

{{< skill-callout
    title="コーディングエージェントへのプロンプト入力"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
このリポジトリ内のアプリケーションに対して、Kubernetes クラスター上で OpenTelemetry を使用した Datadog APM をセットアップしてください
{{< /skill-callout >}}

同じプロンプトが、新規セットアップと移行の両方で機能します。このスキルは、まずリポジトリとクラスターを調査し、各変更を承認するよう求めてきます。コーディングエージェントは、競合と実行できなかったチェックを報告します。変更をデプロイする前に、その内容を確認します。

## Datadog SDK からの移行 {#from-datadog-sdks}

DDOT SDK は、Datadog SDK と同じ SDK バイナリですが、構成が異なります。ワークロードを移行するには、その構成を変更します。

1. **インストール済みの Datadog SDK の維持**: 該当する言語のページにある [DDOT SDK 構成][3]を追加します。これには、基本設定、DDOT SDK を有効にする変数、Datadog 固有の機能に推奨される Datadog Agent が含まれます。
2. **サービスの識別情報の維持**: ワークロードが Datadog ですでに使用している `service`、`env`、`version` を維持します。これらは、`DD_SERVICE`、`DD_ENV`、`DD_VERSION`、または`tags.datadoghq.com/*`ラベルから取得されます。そうでない場合、移行したワークロードは Datadog APM で新しいサービスとして表示される可能性があります。
   - **Kubernetes の場合**: Datadog は OpenTelemetry の [Kubernetes リソース属性の規約][14]を推奨しています。`resource.opentelemetry.io/*` ポッドアノテーション(`resource.opentelemetry.io/service.name` や `resource.opentelemetry.io/deployment.environment.name` など)を使用して、サービスのリソース属性を設定します。OpenTelemetry Operator は、OpenTelemetry SDK を注入する際にこれらを読み取ります。OpenTelemetry Collector の `k8s_attributes` プロセッサもこれらを読み取ります。

     `service.version` にはコンテナイメージタグを使用し、バージョンごとに新しいタグを付けます。OpenTelemetry Operator と `k8s_attributes` プロセッサはタグから `service.version` を導出するため、リリースごとにアノテーションを更新する必要はありません。

     `DD_VERSION` や `tags.datadoghq.com/version` ラベルなどを使用して、バージョンをイメージタグとは異なる値に手動で設定している場合があります。その場合、Datadogはそのバージョンを維持することを推奨します。以下の 3 か所に同じ値を設定します。
     - `tags.datadoghq.com/version` ポッドラベル
     - `resource.opentelemetry.io/service.version` ポッドアノテーション
     - `OTEL_RESOURCE_ATTRIBUTES`の`service.version`エントリ

     [ワークロードのアノテーション][15]を参照します。
   - **その他の環境**: `OTEL_SERVICE_NAME` を設定します。`OTEL_RESOURCE_ATTRIBUTES` に `deployment.environment.name` と `service.version` を設定します。
3. **Single Step Instrumentation が Datadog SDK を注入する場合**: ワークロードを、DDOT SDK を注入する [OpenTelemetry Operator][4] に移行します。これは Java、.NET、Node.js、Python のワークロードに適用されます。Ruby と PHP のワークロードには DDOT SDK がないため、引き続き Single Step Instrumentation を使用します。ポッドテンプレート内: 
   - 注入用アノテーションと `admission.datadoghq.com/enabled: "false"` ラベルを追加します。このラベルにより、Datadog Admission Controller が Datadog SDK を注入しなくなります。
   - `tags.datadoghq.com/*` ラベルを `resource.opentelemetry.io/*` アノテーションと同じ値で保持します。Datadog Agent は、これらのラベルを使用して、コンテナについて収集したテレメトリにタグを付けます。

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: my-service
     labels:
       # Datadog Unified Service Tagging: keep the current values
       tags.datadoghq.com/service: my-service
       tags.datadoghq.com/env: prod
       # Only if the version was set manually to a value that differs from the image tag
       tags.datadoghq.com/version: "1.2.3"
   spec:
     template:
       metadata:
         annotations:
           # <language>: java, dotnet, nodejs, or python
           instrumentation.opentelemetry.io/inject-<language>: <namespace>/<instrumentation-name>
           # OpenTelemetry service identity: the same values as the Datadog labels
           resource.opentelemetry.io/service.name: my-service
           resource.opentelemetry.io/deployment.environment.name: prod
           # Only if the version was set manually; otherwise service.version comes from the image tag
           resource.opentelemetry.io/service.version: "1.2.3"
         labels:
           tags.datadoghq.com/service: my-service
           tags.datadoghq.com/env: prod
           tags.datadoghq.com/version: "1.2.3" # only if the version was set manually
           # Stop the injection of the Datadog SDK by the Datadog Admission Controller
           admission.datadoghq.com/enabled: "false" # label values are strings: keep the quotes
       spec:
         containers:
           - name: my-service
             image: registry.example.com/my-service:1.2.3
             env:
               # The OpenTelemetry service identity, read from the pod annotations, so that each value is set once
               - name: OTEL_SERVICE_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.name']
               - name: OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/deployment.environment.name']
               # Only if the version was set manually; otherwise remove it and its OTEL_RESOURCE_ATTRIBUTES entry
               - name: OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.version']
               - name: OTEL_RESOURCE_ATTRIBUTES
                 value: deployment.environment.name=$(OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME),service.version=$(OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION)
   ```

   OpenTelemetry Operator も、OpenTelemetry SDK を挿入する際に `resource.opentelemetry.io/*` アノテーションからサービスの識別情報を設定します。コンテナに `OTEL_SERVICE_NAME` と `OTEL_RESOURCE_ATTRIBUTES` を設定すると、識別情報が明示されます。また、OpenTelemetry Operator を使用せずにワークロードを構成する場合も、識別情報が保持されます。
4. **ワークロードの送信先を OpenTelemetry Collector に設定**: Datadog は、Preview 段階の [DDOT Collector][5] を DaemonSet として使用することを推奨します。
5. **検証後に重複する収集を無効化**: OpenTelemetry Collector が同じテレメトリを収集していることを確認してから、ログ収集などの Datadog Agent の収集機能を無効にします。Live Debugger や Continuous Profiler などの機能のために、Datadog Agent のポート `8126` の APM リスナーは有効なままにします。SDK のインストールを Single Step Instrumentation に依存するサービスがなくなったら、Single Step Instrumentation を無効にできます。

OpenTelemetry API を使用したカスタムインスツルメンテーションは引き続き機能します。Java の `@Trace` のように、Datadog API で作成したスパンは、引き続き DDOT SDK を経由します。

## アップストリームの OpenTelemetry SDK から {#from-upstream-opentelemetry-sdks}

<div class="alert alert-info">アップストリームの OpenTelemetry SDK は Datadog で動作します。アップストリームの OpenTelemetry SDK からのトレース、メトリクス、ログを Datadog に送信するために、DDOT SDK に移行する必要はありません。Datadog は、Live Debugger、Dynamic Instrumentation、Continuous Profiler などの Datadog 固有の機能を利用できるため、DDOT SDK を推奨します。<a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDK</a> および <a href="/opentelemetry/compatibility/">機能の互換性</a> を参照します。</div>

DDOT SDK は、アップストリームの OpenTelemetry SDK と同じ OpenTelemetry API と標準構成を使用します。ワークロードを移行するには: 

1. **アップストリームの OpenTelemetry SDK から DDOT SDK への置き換え**: `Instrumentation` リソースの自動インスツルメンテーションイメージ、SDK パッケージ、または Go の場合はビルドツールを変更します。[OpenTelemetry Operator による自動インジェクション][4] および [言語ごとのページ][3] を参照します。
2. **OpenTelemetry API のインスツルメンテーションと標準の OpenTelemetry 環境変数の維持**: DDOT SDK を有効にする変数を追加します。
3. **アップストリームの OpenTelemetry SDK を設定するコードの確認**: これには、アプリケーションが作成するトレーサープロバイダー、メータープロバイダー、ロガープロバイダー、プロセッサー、エクスポーターが含まれます。DDOT SDK はこれらを自動的に設定します。
4. **アプリケーションが登録するアップストリームの OpenTelemetry インスツルメンテーションライブラリの確認**: DDOT SDK も同じライブラリをインスツルメントする場合は、どちらか一方のみを残します。[OpenTelemetry インスツルメンテーションライブラリ][7] を参照します。

## 既存の OpenTelemetry Operator または OpenTelemetry Collector のセットアップから {#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup}

<span id="existing-opentelemetry-operator-and-opentelemetry-collector-setups"></span>

- **OpenTelemetry Operator**: `Instrumentation` リソースのイメージを DDOT SDK のイメージに変更します。DDOT SDK を有効にする変数を追加します。[OpenTelemetry Operator による自動インジェクション][4] を参照します。
- **OpenTelemetry Collector**: 既存のパイプラインとエクスポーターを維持し、Datadog へのエクスポートを追加します。各コネクタを対応するエクスポーターと組み合わせます: Datadog コネクタは Datadog エクスポーターと、スパンメトリクスコネクタは OTLP HTTP エクスポーターと組み合わせます。組み合わせを混在させないようにします。Datadog エクスポーターを使用する場合、スパンメトリクスコネクタのメトリクスはカスタムメトリクスとして課金されます。OTLP HTTP エクスポーターを使用する場合、Datadog コネクタはトレースメトリクスを生成しません。

## DDOT SDK からアップストリームの OpenTelemetry SDK へ {#from-ddot-sdks-to-upstream-opentelemetry-sdks}

1. DDOT SDK のイメージまたはパッケージをアップストリームの OpenTelemetry SDK に戻します。Go の場合は、ビルドツールを変更します。
2. DDOT SDK の変数を削除します。

OpenTelemetry API のインスツルメンテーションと標準構成はそのまま維持されます。Live Debugger や Dynamic Instrumentation などの Datadog 固有の機能は利用できなくなります。Datadog 固有の API を使用しているコードは、変更が必要になる場合があります。

## 変更点 {#what-changes}

| | Datadog SDK から DDOT SDK へ | アップストリームの OpenTelemetry SDK から DDOT SDK へ |
|---|---|---|
| **Datadog APM のオペレーション名とトレースメトリクス** (`trace.<operation>.hits`) | Java では、例えば `servlet.request` が維持されます。Python、Node.js、.NET、Go では、一部のスパンのオペレーション名が異なります。例えば、`http.server.request` が `flask.request` または `aspnet_core.request` に取って代わります。| 一部のオペレーション名が変わります。DDOT SDK では、Java の `servlet.request` のような統合固有の名前を使用できます。アップストリームの OpenTelemetry SDK では、これらのスパンには `http.server.request` のような名前が付けられます。|
| **Datadog APM のリソース名と HTTP タグ** | OpenTelemetry セマンティック規約に従います。HTTP クライアントスパンと、フレームワークのルートがない HTTP サーバースパンでは、例えば `GET` のようにメソッドがリソース名になります。| 変更なし |
| **ランタイムメトリクス** | `jvm.memory.used` |  などの OpenTelemetry ランタイムメトリクスに置き換えられます|
| **ログ** | トレースとログの相関のために `DD_LOGS_INJECTION=true` を維持します。`DD_LOGS_OTEL_ENABLED` の値は言語によって異なります。各 [言語ページ][3] を参照します。| Java の Log4j 2 など、アップストリームのロギングライブラリのインスツルメンテーションを通じて OTLP 経由でのみ Datadog に到達していたログは、エクスポートされなくなります。これらのログは標準出力から収集します。|

ワークロードを切り替える前に、次のいずれかを行うモニター、SLO、ダッシュボードを更新します: 

- そのトレースメトリクスをクエリする
- `operation_name` または `resource_name` でフィルタリングする
- そのランタイムメトリクスを使用する

HTTP クライアントスパンでは、`DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING` がリクエストパスをリソース名にマッピングします。例えば、`/users/*:/users/?` から `GET /users/?` が得られます。

## 検証 {#verify}

移行した各ワークロードについて: 

1. DDOT SDK の [起動ログ][10] で、有効な OpenTelemetry 構成を確認します。
2. [Trace Explorer][11] とサービスページで、切り替え前後のサービスのトレース、トレースメトリクス、ログを比較します。
3. 移行していないサービスとトレースがつながったままであることを確認します。

問題が発生した場合は、[アプリケーションのインスツルメンテーションのトラブルシューティング][12] を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/
[3]: /ja/opentelemetry/instrument/manually_managed_sdks/
[4]: /ja/opentelemetry/instrument/automatic_injection/
[5]: /ja/opentelemetry/setup/ddot_collector/
[7]: /ja/opentelemetry/instrument/instrumentation_libraries/
[10]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /ja/tracing/trace_explorer/
[12]: /ja/opentelemetry/instrument/troubleshooting/
[13]: /ja/opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /ja/opentelemetry/instrument/automatic_injection/#annotate-your-workloads