---
aliases:
- /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/
  tag: ドキュメント
  text: シングルステップ APM インスツルメンテーション
title: 互換性
---
## 概要 {#overview}

シングルステップインスツルメンテーション (SSI) には、オペレーティングシステム、環境、言語ランタイムによって異なる互換性要件があります。このページでは、ご利用の環境で SSI に影響する可能性がある、サポート対象のプラットフォーム、要件、既知の制限事項について説明します。

## アプリケーション環境別の互換性 {#compatibility-by-application-environment}

環境を選択して、互換性の要件と制限事項を確認します。

{{< tabs >}}
{{% tab "Linux ホスト" %}}

### 互換性 {#compatibility}

- **ステータス**: GA
- **サポートされているオペレーティングシステム**: [Linux ディストリビューションのリファレンス](#linux-distributions-reference)を参照します
- **サポートされているアーキテクチャ**: x86_64、arm64

### 要件 {#requirements}

- APM インスツルメンテーションが有効な Datadog Agent
- [サポートされている Linux ディストリビューション](#linux-distributions-reference)

### 制限事項 {#limitations}

- **SELinux**: セキュリティが強化された SELinux 環境はサポートされていません。
- **小規模な VM インスタンス**: 非常に小規模なインスタンスタイプ (例: `t2.micro`) では、タイムアウトが発生する可能性があります。`t2.small`など、それ以上のサイズのインスタンスタイプを使用します。

{{% /tab %}}

{{% tab "Docker" %}}

### 互換性 {#compatibility-1}

- **ステータス**: GA
- **サポートされているオペレーティングシステム**: [Linux ディストリビューションのリファレンス](#linux-distributions-reference)を参照します
- **サポートされているアーキテクチャ**: x86_64、arm64

### 要件 {#requirements-1}

- APM インスツルメンテーションが有効な Datadog Agent
- [サポートされている Linux ディストリビューション](#linux-distributions-reference)で実行されている Docker

### 制限事項 {#limitations-1}

- **ルートレス Docker モード**: Docker をルートレスモードで実行する場合は、SSI が Docker に接続できるように `/etc/datadog-agent/inject/docker_config.yaml` のソケットパスを更新します。デフォルトのパスは `/run/user/$UID/docker.sock` ですが、環境によって異なる場合があります。
- **カスタム `runc` シム**: 環境でカスタム `runc` シム (GPU ワークロード用など) を使用している場合は、`/etc/datadog-agent/inject/docker_config.yaml` の `runtimes` エントリを更新して、カスタムランタイムと SSI に必要な Datadog ランタイムの両方を含めます。

{{% /tab %}}

{{% tab "Kubernetes" %}}

<div class="alert alert-info">EKS Fargate サポートはプレビュー版です。</div>

### 互換性 {#compatibility-2}

- **ステータス**: GA
- **サポートされているノードプール**: Linux ノードのみ ([Linux ディストリビューションのリファレンス](#linux-distributions-reference)を参照)
- **サポートされているアーキテクチャ**: x86_64、arm64

### 要件 {#requirements-2}

- [Datadog Admission Controller][1]が有効
- Kubernetes ノードが [サポートされている Linux ディストリビューション](#linux-distributions-reference)で実行されていること

### 制限事項 {#limitations-2}

- **Linux ノードプールのみ**: Linux ノードプールのみがサポートされています。
- **Windows ポッド**: Windows ポッドを含む Kubernetes クラスターの場合は、名前空間の包含/除外を使用するか、アプリケーションにアノテーションを指定して、Windows ポッドをライブラリインジェクションから除外します。

[1]: /ja/containers/cluster_agent/admission_controller/

{{% /tab %}}

{{% tab "Windows IIS" %}}

### 互換性 {#compatibility-3}

- **ステータス**: GA
- **サポートされているランタイム**: .NET のみ

### 要件 {#requirements-3}

- Datadog Agent v7.67.1 以降
- Datadog .NET SDK v3.19.0 以降
- IIS で実行されているアプリケーション

### 制限事項 {#limitations-3}

- **IIS のみ**: IIS で実行されている .NET アプリケーションのみがサポートされています。

{{% /tab %}}

{{% tab "サーバーレス" %}}

### 互換性 {#compatibility-4}

- **ステータス**: プレビュー
- **サポートされているプラットフォーム**:
  - **Amazon ECS Fargate**: Linuxタスク（`x86_64`、`arm64`）
  - **Google Cloud Run**: コンテナサービスおよび第2世代の関数（`x86_64`）
  - **Azure Container Apps**: コンテナアプリ (`x86_64`)
  - **Azure App Service**: コードベースの Linux Web Apps (`x86_64`)

### 要件 {#requirements-4}

- 以下のサポートされている Datadog インスツルメンテーションツールのいずれか:
  - Datadog CLI (`@datadog/datadog-ci`) v5.25.0以降
  - Amazon ECS Fargate Terraform モジュール v1.3.0以降
  - Google Cloud Run Terraform モジュール v2.3.0以降
  - Azure Container Apps Terraform モジュール v1.3.0以降
  - `datadog-cdk-constructs-v2` v5.3.0以降 (Amazon ECS Fargate のみ)
- **Azure App Service (Linux Code)**: アプリの [SCM (Kudu) サイト][1]へのアクセス

### 制限事項 {#limitations-4}

- **サポートされていないワークロード**: Windows タスクおよびアプリ、Cloud Run 関数 (第1世代)、Cloud Run ジョブ、コンテナ化された Azure Web Apps、および Azure Function Apps はサポートされていません。
- **プラットフォームランタイムの制約**: .NET は ECS Fargate `arm64`ではサポートされていません。Ruby は Azure App Service (Linux Code) ではサポートされていません。
- **Go**: Go はサポートされていません。代わりに `dd-trace-go` をアプリケーションイメージにインストールします。

[1]: https://learn.microsoft.com/en-us/azure/app-service/resources-kudu

{{% /tab %}}
{{< /tabs >}}

## サポートされている言語ランタイム {#supported-language-runtimes}

SSI は、実行時に [互換性のある Datadog Language SDK を読み込む][2]ことで、以下の言語で記述されたアプリケーションを自動的にインストルメント化します。言語を選択して、最小 SDK バージョン、サポートされているランタイムバージョン、および制限事項を確認します。

<div class="alert alert-info">

SSI の互換性は、次の 2 つの要因に依存します。

1. **SDK バージョン**: SSI は Datadog Language SDK バージョンをサポートしている必要があります。
2. **ランタイムバージョン**: Datadog Language SDK は、アプリケーションの言語ランタイムバージョンをサポートしている必要があります。

いずれかの要件が満たされない場合、SSI は正常にフォールバックし、アプリケーションはインストルメンテーションなしで実行されます。

</div>

{{< programming-lang-wrapper langs="java,python,ruby,nodejs,dotnet,php" >}}

{{< programming-lang lang="java" >}}

### 最小 SDK バージョン {#minimum-sdk-version}

**Java SDK**: 1.44.0 以上

### サポートされているランタイムバージョン {#supported-runtime-versions}

サポートされている Java バージョンの完全なリストについては、[Java SDK 互換性ドキュメント][1]を参照してください。

<div class="alert alert-info">SSI は、 <code>--enable-native-access=ALL-UNNAMED</code> フラグを Java 24 以降で使用し、クラスパス上のすべてのコードに対してネイティブアクセスを有効にします。これは、ネイティブアクセスを必要とする Profiling などの製品に必要です。詳細については、<a href="https://openjdk.org/jeps/472">JEP 472</a> を参照します。</div>

### 制限事項 {#limitations-5}

デフォルトでは、SSI はパフォーマンスのオーバーヘッドや対処につながらないトレースを避けるため、一部の Java アプリケーションおよびライブラリをインストルメント化しません。これらの除外対象は、[Java SDK の拒否リスト][2]で定義されています。ワークロードがこの拒否リストに含まれる場合、SSI は Java SDK の読み込みをスキップします。

### 既知の問題 {#known-issues}

**環境変数の長さ**: アプリケーションで多数のコマンドラインオプションや環境変数を使用している場合、初期化に失敗する可能性があります。これは通常、多くの JVM 引数やその他の起動設定がある場合に発生します。これを解決するには:
- 不要な JVM 引数を最小限に抑えます
- 一部の設定を `.properties` ファイルに移動することを検討します
- アプリケーションログで特定の初期化エラーを確認します

[1]: /ja/tracing/trace_collection/compatibility/java/
[2]: https://github.com/DataDog/dd-trace-java/blob/master/metadata/requirements.json

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

### 最小 SDK バージョン {#minimum-sdk-version-1}

**Python SDK**: 2.20.1 以上

### サポートされているランタイムバージョン {#supported-runtime-versions-1}

**最小 Python バージョン**: 3.7 以上

サポートされている Python バージョンの完全なリストについては、[Python SDK 互換性ドキュメント][1] を参照してください。

### オペレーティングシステムに関する考慮事項 {#operating-system-considerations}

Python 3.7 以降は、デフォルトでは以下の環境でのみ利用可能です。
- CentOS Stream 8+
- Red Hat Enterprise Linux 8+

その他のディストリビューションでは、Python 3.7 以降を別途インストールする必要がある場合があります。

### 既知の問題 {#known-issues-1}

**プリフォーク型 WSGI サーバー**: プリフォーク型 WSGI サーバーで実行されている Python アプリケーションでは、SSI が有効な場合、起動時にワーカープロセスがクラッシュ (SIGSEGV) する可能性があります。これは、プリフォークモードの uWSGI、`--preload` を使用する gunicorn、およびプリロードを有効にしたデーモンモードの Apache `mod_wsgi` に影響します。

最近の Python SDK リリースには、部分的な修正が含まれています。最新のステータスについては、[dd-trace-py リリースページ][2] を参照してください。

軽減策:
- 影響を受けるサービスで SSI を無効にします。削除手順については、[お使いのプラットフォームの SSI セットアップページ][3] を参照してください。
- レイジーローディングのデプロイパターンに切り替えます (例: `--preload` を使用しない gunicorn、または lazy-apps モードを使用する uWSGI)。
- SSI を使用する代わりに、[Python SDK][4] を手動でインストールします (`pip install ddtrace` + `ddtrace-run`)。

[1]: /ja/tracing/trace_collection/compatibility/python
[2]: https://github.com/DataDog/dd-trace-py/releases
[3]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/#instrument-sdks-across-applications
[4]: /ja/tracing/trace_collection/dd_libraries/python/

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

### 最小 SDK バージョン {#minimum-sdk-version-2}

**Ruby SDK**: 2.6.0 以上


### サポートされているランタイムバージョン {#supported-runtime-versions-2}

サポートされている Ruby バージョンの完全なリストについては、[Ruby SDK 互換性ドキュメント][1] を参照してください。

### オペレーティングシステムの要件 {#operating-system-requirements}

- glibc 2.17 以降を使用する Linux ディストリビューションが必要
- Alpine Linux やその他の musl ベースのディストリビューションとは互換性なし
- Bundler >= 2.4, < 4.0 および RubyGems >= 3.4, < 4.0 が必要

### 既知の問題 {#known-issues-2}

**SSI のアンインストール**: Ruby アプリケーションから Single Step Instrumentation をアンインストールする際は、エラーを防ぐために以下の手順に従います:

1. **アンインストール前**: `Gemfile` と `Gemfile.lock` のバックアップを作成します。
2. **アンインストール後**、以下のいずれかを行います:
   - 元の `Gemfile` と `Gemfile.lock` を復元します。
   - `bundle install` を実行して依存関係を再構築します。

[1]: /ja/tracing/trace_collection/compatibility/ruby

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

### 最小 SDK バージョン {#minimum-sdk-version-3}

**Node.js SDK**: 4.0 以上

### サポートされているランタイムバージョン {#supported-runtime-versions-3}

サポートされている Node.js バージョンの完全なリストについては、[Node.js SDK 互換性ドキュメント][1] を参照してください。

### オペレーティングシステムに関する考慮事項 {#operating-system-considerations-1}

サポートされている Node.js バージョンは、デフォルトでは以下の環境でのみ利用可能です。
- CentOS Stream 9+
- Red Hat Enterprise Linux 9 以降

その他のディストリビューションでは、Node.js を別途インストールする必要がある場合があります。

### 制限事項 {#limitations-6}

- **ESM モジュール**: ESM (ECMAScript modules) のインストルメンテーションはサポートされていません。

[1]: /ja/tracing/trace_collection/compatibility/nodejs

{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

### 最小 SDK バージョン {#minimum-sdk-version-4}

**.NET SDK**: 3.7.0 以上

### サポートされているランタイムバージョン {#supported-runtime-versions-4}

SSI は .NET Core と .NET Framework の両方のランタイムをサポートしています。サポートされているバージョンの完全なリストについては、以下を参照してください。

- [.NET Core SDK compatibility][1]
- [.NET Framework SDK compatibility][2]

### 既知の問題 {#known-issues-3}

**既存の .NET プロファイラー**: .NET CLR Profiling API は、プロセスごとに 1 つのプロファイラーのみを読み込みます。アプリケーションにすでに .NET プロファイラー (Datadog または他の APM ベンダー) がある場合、SSI は正常にインストールされますが、実行時には既存のプロファイラーが優先されます。その結果、Datadog のトレースが Agent に到達しません。

これを解決するには、SSI を有効にする前に、競合する `CORECLR_*` 環境変数および既存のプロファイラーを参照する `LD_PRELOAD` エントリを削除します:

- **Linux ホストおよび Docker**: アプリケーションの起動環境から変数を削除し、アプリケーションを再起動します。
- **Kubernetes**: SSI アドミッション Webhook は、他のベンダーのオペレーター、init コンテナ、またはポッドテンプレートによって注入された `CORECLR_*` 変数を上書きしません。変数を作成元 (注入したオペレーター、init コンテナ、ポッドテンプレート、または Helm の値) から削除し、影響を受けるポッドを再起動します。

.NET CLR のプロセスあたり 1 つのプロファイラーという制約の詳細については、[.NET Core のインストール][3] を参照してください。

[1]: /ja/tracing/trace_collection/compatibility/dotnet-core
[2]: /ja/tracing/trace_collection/compatibility/dotnet-framework
[3]: /ja/tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}

### 最小 SDK バージョン {#minimum-sdk-version-5}

**PHP SDK**: 1.6.0 以上

### サポートされているランタイムバージョン {#supported-runtime-versions-5}

サポートされている PHP バージョンの完全なリストについては、[PHP SDK 互換性ドキュメント][1] を参照してください。

### 制限事項 {#limitations-7}

SSI は、以下を検出すると自動的に無効になります。
- PHP のジャストインタイム (JIT) コンパイル
- 以下のいずれかの拡張機能:
  - Xdebug
  - ionCube Loader
  - NewRelic
  - Blackfire
  - pcov

<div class="alert alert-info">これらのツールと併用して SSI を実行する必要がある場合は、以下を設定することで強制的に有効にできます。 <code>DD_INJECT_FORCE=true</code>.</div>

[1]: /ja/tracing/trace_collection/compatibility/php

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Linux ディストリビューションのリファレンス {#linux-distributions-reference}

すべてのデプロイメントプラットフォーム (Linux ホスト、Docker、Kubernetes) において、以下の Linux ディストリビューションおよびアーキテクチャが SSI でサポートされています。

| OS                           | バージョン                                          | アーキテクチャ                        |
|------------------------------|--------------------------------------------------|-------------------------------------|
| Amazon Linux                 | 2, 2022, 2023                                    | x86_64, arm64                       |
| CentOS                       | 7, 8                                             | x86_64, arm64                       |
| Debian                       | 8, 9, 10, 11, 12, 13                             | x86_64, arm64 (9 以降)         |
| Red Hat                      | 7, 8, 9, 10                                      | x86_64, arm64                       |
| Ubuntu                       | 14.04, 16.04, 18.04, 20.04, 22.04, 24.04, 26.04 (LTS) | x86_64, arm64 (16.04 以降) |
| Fedora                       | 26 以降                                     | x86_64, arm64 (27 以降)        |
| AlmaLinux                    | 8, 9, 10                                         | x86_64, arm64                       |
| Oracle Linux                 | 8, 9, 10                                         | x86_64, arm64                       |
| Rocky Linux                  | 8, 9, 10                                         | x86_64, arm64                       |
| SUSE Linux Enterprise Server | 12, 15, 16                                       | x86_64                              |
| openSUSE Leap                | 15, 16                                           | x86_64                              |

<div class="alert alert-info">ご使用のプログラミング言語に固有のオペレーティングシステムの要件については、<a href="#supported-language-runtimes">サポートされている言語ランタイム</a>を参照します。</div>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/cluster_agent/admission_controller/
[2]: /ja/tracing/guide/injectors/