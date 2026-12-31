---
description: DDOT SDKs またはアップストリームの OpenTelemetry SDKs を使用して、OpenTelemetry でアプリケーションをインスツルメントします。Kubernetes
  上の OpenTelemetry Operator を使用して SDK を注入するか、自分でインストールして管理します。
further_reading:
- link: https://opentelemetry.io/docs/concepts/instrumentation/
  tag: 外部サイト
  text: OpenTelemetry インスツルメンテーション
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: OpenTelemetry 機能の互換性
- link: /tracing/trace_collection/
  tag: ドキュメント
  text: Datadog SDKs を使用したアプリケーションインスツルメンテーション
title: アプリケーションをインスツルメントする
---
## 概要 {#overview}

Datadog 向けに OpenTelemetry でアプリケーションをインスツルメントするには: 

1. **アプリケーションプロセスに OpenTelemetry SDK を追加します**: SDK が読み込まれると、ゼロコードインスツルメンテーションによって、対応するフレームワークやライブラリのスパン、メトリクス、ログが作成されます。インスツルメンテーションの重複を避けるため、アプリケーションプロセスごとに 1 つの SDK を実行します。
2. **OpenTelemetry Collector を実行します** (推奨): OpenTelemetry Collector は、OTLP 経由でアプリケーションのテレメトリを受信し、エンリッチして処理した後、Datadog に送信します。Datadog は、Kubernetes、ホスト、VM での実行を推奨しています。サーバーレス関数やマネージドプラットフォームなど、OpenTelemetry Collector を実行できない環境では、アプリケーションから Datadog へ直接 OTLP を送信できます。
3. **カスタムインスツルメンテーションを追加します** (オプション): ビジネスロジック用に独自のスパン、メトリクス、ログ、属性を追加します。

Datadog は、Datadog 固有の機能を利用できる DDOT コンポーネントである [DDOT SDKs][6] と [DDOT Collector][1] を推奨しています。どちらもプレビュー版です。アップストリームの OpenTelemetry SDKs と [アップストリームの OpenTelemetry Collector][2] も使用できます。Datadog Agent 経由で OpenTelemetry データを送信することもできます。[Datadog への OpenTelemetry データの送信][3]を参照してください。

すでに OpenTelemetry または Datadog のインスツルメンテーションを使用している場合は、[既存のインスツルメンテーションの移行][12]を参照し、OpenTelemetry への移行または Datadog 向けの既存の OpenTelemetry 設定の調整を行います。

## コーディングエージェントでセットアップする（推奨）{#set-up-with-your-coding-agent-recommended}

Claude Code、Codex、Cursor などのコーディングエージェントで `dd-apm` スキルを使用して、OpenTelemetry をセットアップします。インスツルメンテーションがない場合、OpenTelemetry SDKs や Datadog SDKs を使用している場合、またはそれらを併用している場合など、新規および既存のセットアップに対応します。

- **Kubernetes の場合**: このスキルは、OpenTelemetry Operator を通じて OpenTelemetry SDKs と OpenTelemetry Collectors をインストールするか、既存の設定を調整し、すでに導入されている OpenTelemetry インスツルメンテーションを維持します。その後、Datadog で各シグナルを検証し、失敗した場合はトラブルシューティングを行います。
- **ホストおよび VM の場合**: このスキルは、アプリケーションとそのビルドおよびデプロイ設定を調整します。OpenTelemetry Collector はインストールされないため、事前にセットアップします。[Datadog への OpenTelemetry データの送信][3]を参照してください。

<div class="alert alert-info">この <code>dd-apm</code> スキルは、DDOT SDKs や DDOT Collector などの DDOT コンポーネントのみをセットアップします。アップストリームのセットアップでは、以下のセットアップ方法と OpenTelemetry SDK を選択します。</div>

{{< skill-callout
    title="コーディングエージェントを使用して OpenTelemetry をセットアップする"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Kubernetes では、`kubectl` の接続先を対象のクラスターに設定します。まずは非本番環境のクラスターから始めます。次に、アプリケーションとそのデプロイ設定を管理するリポジトリのルートからコーディングエージェントを起動し、以下のプロンプトを入力します。

{{< skill-callout
    title="コーディングエージェントにプロンプトを入力する"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
このリポジトリ内のアプリケーションに対して、Kubernetesクラスター上でOpenTelemetryを使用したDatadog APMをセットアップしてください
{{< /skill-callout >}}

同じプロンプトで、新規セットアップと移行の両方に対応できます。スキルはまずリポジトリとクラスターを調査し、各変更の承認を求めます。コーディングエージェントによる変更をデプロイ前に確認してください。

OpenTelemetryを自身でセットアップするには、セットアップ方法とOpenTelemetry SDKを選択してください。

## セットアップ方法の選択 {#choose-a-setup-method}

| | OpenTelemetry Operator による自動注入 | 手動管理の OpenTelemetry SDKs |
|---|---|---|
| **仕組み** | Kubernetes では、[OpenTelemetry Operator][4] が起動時にアノテーションが付与されたポッドへ OpenTelemetry SDK を注入します。| アプリケーションのビルド、イメージ、または起動コマンドに OpenTelemetry SDK を追加します。|
| **コードまたはイメージの変更** | なし | あり (ビルドまたはデプロイで必要) |
| **プラットフォーム** | Kubernetes | Kubernetes、その他のコンテナ、ホスト、サーバーレス |
| **設定** | `Instrumentation` リソースで一元管理し、ワークロードごとのアノテーションを使用 | アプリケーションごとに環境変数で設定 |
| **最適な用途** | 多くの Kubernetes サービスを同じ方法でインスツルメントする場合Datadog は Kubernetes での使用を推奨しています。| Kubernetes 外など、OpenTelemetry Operator を使用できないワークロード |

Kubernetes では、Go アプリケーションを含むすべての手動管理の SDK の設定を注入するために、OpenTelemetry Operator も併用することを Datadog は推奨しています。[ワークロードへのアノテーション付与][15]を参照してください。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}OpenTelemetry Operator を使用して OpenTelemetry SDKs を注入する{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}手動管理の OpenTelemetry SDKs を使用する{{< /nextlink >}}
{{< /whatsnext >}}

## OpenTelemetry SDK を選択する {#choose-an-opentelemetry-sdk}

どちらのセットアップ方法も、DDOT SDKs とアップストリームの OpenTelemetry SDKs を同じ手順でサポートしています。各セットアップページでは、それらが別々のタブに表示されます。Datadog は DDOT SDKs を推奨しています。

| | DDOT SDKs (プレビュー、推奨) | アップストリームの OpenTelemetry SDKs |
|---|---|---|
| **概要** | Datadog 版の OpenTelemetry SDKs | OpenTelemetry プロジェクトが保守する OpenTelemetry SDKs |
| **テレメトリ** | OpenTelemetry セマンティック規約に従った、OTLP 経由のトレース、メトリクス、ログ | OpenTelemetry セマンティック規約に従った、OTLP 経由のトレース、メトリクス、ログ |
| **Datadog 固有の機能** | Live Debugger、Dynamic Instrumentation、Continuous Profiler、SQL クエリレベルの Database Monitoring、Data Streams Monitoring、Data Jobs Monitoring、App and API Protection、Code Security、Feature Flags、およびリモートで設定するヘッドサンプリング。一部の機能では、アドオンを利用するために [Datadog Agent][14] が必要です。[機能の互換性][8]を参照してください。| なし |
| **サポート** | Datadog が保守およびサポート。プレビュー期間中はベストエフォートでサポート | OpenTelemetry コミュニティが保守。Datadogによるベストエフォート型サポート |
| **言語** | Java、.NET、Node.js、Python、Go | すべての OpenTelemetry 対応言語 |
| **最適な用途** | Datadog 固有の機能を使用する場合 | 既存のアップストリーム設定を維持する場合、アップストリームの OpenTelemetry コンポーネントのみを許可するポリシーに従う場合、または DDOT SDKs がサポートしていない言語を対象とする場合 |

どちらも OpenTelemetry API と同じコア設定を使用します。SDK のパッケージやイメージを変更しても、コードベースのインスツルメンテーションを維持できます。[DDOT SDKs][6] と [アップストリームの OpenTelemetry SDKs][7] を参照してください。OpenTelemetry と Datadog ネイティブのインスツルメンテーションを並行して実行するには、[OpenTelemetry と Datadog ネイティブのインスツルメンテーションの混在][13]を参照します。

## カスタムインスツルメンテーションの追加 {#add-custom-instrumentation}

<span id="customize-spans"></span>

ゼロコードインスツルメンテーションは、サポートされているフレームワークとライブラリをカバーしています。独自のコードを可視化するには、独自のスパン、メトリクス、ログ、属性を追加します: 

| | OpenTelemetry API を使用したコードベースのインスツルメンテーション | Dynamic Instrumentation (DDOT SDK のみ) |
|---|---|---|
| **仕組み** | コード内で OpenTelemetry API を使用して、スパン、メトリクス、ログ、属性を作成します。| Datadog UI からスパン、スパン属性、メトリクス、ログを追加します。これらは実行時に適用されます。|
| **コードの変更と再デプロイ** | はい | いいえ |
| **OpenTelemetry SDK** | DDOT SDK およびアップストリームの OpenTelemetry SDK | Datadog Agent を使用した DDOT SDK |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}OpenTelemetry API を使用したスパン、メトリクス、ログの追加{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Dynamic Instrumentation (DDOT SDK) を使用したスパン、メトリクス、ログの追加{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/setup/ddot_collector/
[2]: /ja/opentelemetry/setup/collector_exporter/
[3]: /ja/opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /ja/opentelemetry/instrument/ddot_sdks/
[7]: /ja/opentelemetry/instrument/upstream_otel_sdks/
[8]: /ja/opentelemetry/compatibility/#feature-compatibility
[12]: /ja/opentelemetry/instrument/migrate/
[13]: /ja/opentelemetry/instrument/mixed_instrumentation/
[14]: /ja/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /ja/opentelemetry/instrument/automatic_injection/#annotate-your-workloads