<!--
.NET profiler setup — self-contained.
Includes its own Requirements, Installation, Enabling the Profiler, and Configuration sections.
-->

プロファイラーは Datadog SDK に付属しています。アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールはスキップして、そのままプロファイラーの有効化に進んでください。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][2]」をお読みください。

.NET Framework でサポートされているオペレーティングシステム
: Windows 10{% br /%}
Windows Server バージョン 2012 以降

.NET Core および .NET 5 以上でサポートされているオペレーティングシステム
: glibc 2.17 以上を搭載した Linux (例: CentOS 7+) および musl ベースの Linux (Alpine){% br /%}
Windows 10{% br /%}
Windows Server バージョン 2012 以降

Serverless
: Azure App Service Windows および Linux - Web Apps のみ。Function Apps はサポートされていません。

サポートされている .NET ランタイム (64 ビットアプリケーション)
: .NET Framework 4.6.1 以上{% br /%}
.NET Core 2.1、3.1{% br /%}
.NET 5{% br /%}
.NET 6{% br /%}
.NET 7{% br /%}
.NET 8{% br /%}
.NET 9{% br /%}
.NET 10

{% alert level="danger" %}
コンテナの場合、**2 つ以上のコア**が必要です。詳細については、[トラブルシューティングのドキュメント][3]をお読みください。
{% /alert %}

サポート対象言語
: C#、F#、Visual Basic など、.NET ランタイムをターゲットとするすべての言語。

以下のプロファイリング機能は、`dd-trace-dotnet` ライブラリの以下の最小バージョンで利用可能です。

| 機能                    | 必要な `dd-trace-dotnet` バージョン | 必要な .NET ランタイムバージョン                                                           |
|----------------------------|------------------------------------|------------------------------------------------------------------------------------------|
| ウォールタイムプロファイリング        | 2.7.0 以上                             | サポートされているすべてのランタイムバージョン。                                                         |
| CPU プロファイリング              | 2.15.0 以上                            | サポートされているすべてのランタイムバージョン。                                                         |
| GC CPU 消費量         | 3.19.0 以上                            | .NET 5 以上                                                          |
| 例外プロファイリング       | 2.31.0 以上                            | サポートされているすべてのランタイムバージョン。                                                         |
| アロケーションプロファイリング      | 3.12.0 以上 / 3.28.0 以上                  | .NET Framework (Datadog Agent 7.51 以上および 3.12.0 以上が必要) / .NET 6 以上 (2.18.0 以上が必要ですが、Datadog では 3.28 以上を備えた .NET 10 を推奨します)。  |
| ロック競合プロファイリング  | 2.49.0 以上                            | .NET Framework (Datadog Agent 7.51 以上が必要) および .NET 5 以上                                |
| ライブヒーププロファイリング        | 3.28.0 以上                            | .NET 7 以上が必要ですが、Datadog は .NET 10 以上を推奨します。                                                                                 |
| [トレースとプロファイリングの統合][4]         | 2.30.0 以上                            | サポートされているすべてのランタイムバージョン。                                                         |
| [エンドポイントプロファイリング][5]  | 2.15.0 以上                            | サポートされているすべてのランタイムバージョン。                                                         |
| タイムライン                  | 2.30.0 以上 (ベータ版の 50 ミリ秒より長い送信 HTTP リクエストとスレッド開始/終了イベントには 3.19.0 以上)     | サポートされているすべてのランタイムバージョン (ガベージコレクションの詳細には .NET 5 以上が、送信 HTTP リクエストには .NET 7 以上が必要です)。|
| [メモリリークの調査][6] | 3.33.0 以上      | .NET 6 以上 (プレビュー版)  |

- .NET Framework のアロケーションおよびロック競合プロファイリングでは、Datadog Agent とプロファイリング対象のアプリケーションが同じマシン上で実行されている必要があります。
- .NET Framework の制限により、アロケーションプロファイリングではアロケーションのサイズは表示されません。代わりに、カウントのみが表示されます。
- アロケーションおよびライブヒーププロファイリングは .NET 10 で利用可能です。.NET の他の古いバージョンでは、アロケーションサンプリングの統計分布が正確でない可能性があるため、より大きなオブジェクトが表示されることが多くなると予想されます。
- Continuous Profiler は AWS Lambda ではサポートされいません。
- Continuous Profiler では ARM64 をサポートしていません。

{% alert level="danger" %}
APM とは異なり、Continuous Profiler は APM パッケージがインストールされてもデフォルトでは有効になりません。プロファイリングするアプリケーションに対して明示的に有効にする必要があります。
{% /alert %}

## インストール {% #installation %}

Datadog Agent v6 以上がインストールされ、実行されていることを確認します。Datadog では、[Datadog Agent v7 以上][7]の使用を推奨しています。プロファイラーは v2.8.0 以降の SDK に付属しているため、アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールをスキップして、そのまま[プロファイラーの有効化](#enabling-the-profiler)に進んでください。

それ以外の場合は、お使いのオペレーティングシステムに応じて、以下の手順でプロファイラーをインストールします。

{% alert level="danger" %}
Datadog 自動インスツルメンテーションは、.NET CLR Profiling API に依存します。この API で許可されるサブスクライバーは 1 つのみなので、アプリケーション環境で実行する APM ソリューションは 1 つのみにしてください。
{% /alert %}

Datadog .NET プロファイラーは、マシン上のすべてのサービスをインスツルメントできるようにマシン全体にインストールすることも、開発者がアプリケーションの依存関係を通じてインスツルメンテーションを管理できるようにアプリケーションごとにインストールすることもできます。マシン全体のインストール手順を見るには、「**Windows**」または「**Linux**」タブをクリックしてください。アプリケーションごとのインストール手順を見るには、「**NuGet**」タブをクリックしてください。

{% tabs %}

{% tab label="シングルステップ APM インスツルメンテーションを使用する Linux" %}
1. [シングルステップ APM インスツルメンテーション][8]を使用する場合、他にインストールするものはありません。「[プロファイラーの有効化](#enabling-the-profiler)」に進み、アプリケーションでプロファイラーを有効にする方法を確認してください。

{% alert level="danger" %}
APM が既に手動でインストールされている場合は、以下の環境変数を削除してアンインストールする必要があります。{% br /%}
- `CORECLR_ENABLE_PROFILING`{% br /%}
- `CORECLR_PROFILER`{% br /%}
- `CORECLR_PROFILER_PATH`{% br /%}
- `LD_PRELOAD` で `Datadog.Linux.ApiWrapper.x64.so` を指す値 {% br /%}
{% br /%}
たとえば、サービスの Dockerfile でこれらの環境変数を設定している場合は、シングルステップインスツルメンテーションとの競合を避けるために、それらを削除する必要があります。
これらの環境変数が設定されたままになっていると、シングルステップインスツルメンテーションでインストールされたバージョンではなく、以前にインストールされた対応するバージョンが通知なしに使用されます。
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
.NET プロファイラーをマシン全体にインストールするには、次のようにします。

1. お使いのオペレーティングシステムとアーキテクチャに対応した最新の [.NET トレーサーパッケージ][9]をダウンロードします。

2. 以下のコマンドのいずれかを実行して、パッケージをインストールし、適切な権限で .NET ログディレクトリ `/var/log/datadog/dotnet` を作成します。

   Debian または Ubuntu
   : `sudo dpkg -i ./datadog-dotnet-apm_<TRACER_VERSION>_amd64.deb && sudo /opt/datadog/createLogPath.sh`

   CentOS 7 以降または Fedora
   : `sudo rpm -Uvh datadog-dotnet-apm<TRACER_VERSION>-1.x86_64.rpm && sudo /opt/datadog/createLogPath.sh`

   Alpine などの musl ベースのディストリビューション
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm<TRACER_VERSION>-musl.tar.gz && sudo sh /opt/datadog/createLogPath.sh`

   その他のディストリビューション
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && sudo /opt/datadog/createLogPath.sh`
{% /tab %}

{% tab label="Windows" %}
.NET プロファイラーをマシン全体にインストールするには、次のようにします。

1. [.NET Monitoring MSI インストーラー][9]を使用して、最新バージョンをインストールするか、最新バージョンにアップグレードします。Continuous Profiler は 64 ビット Windows をサポートしているため、`datadog-dotnet-apm-<VERSION>-x64.msi` のようなファイルが必要です。

2. 管理者権限でインストーラーを実行します。
{% /tab %}

{% tab label="NuGet" %}
{% alert level="danger" %}
このインストールは、IIS で動作するアプリケーションをインスツルメントするものではありません。IIS で実行されるアプリケーションについては、Windows マシン全体のインストールプロセスに従ってください。
{% /alert %}

.NET プロファイラーをアプリケーションごとにインストールするには、次のようにします。

1. `Datadog.Trace.Bundle` [NuGet パッケージ][10]をアプリケーションに追加します。
{% /tab %}

{% tab label="Azure App Service" %}
{% alert level="danger" %}
Web Apps のみがサポートされています。Functions はサポートされていません。
{% /alert %}

.NET プロファイラーを Web アプリごとにインストールするには、次のようにします。
1. [Windows 向け][11]の Azure App Service Datadog APM 拡張機能をインストールするか、Web アプリの [Linux セットアップ][12]を使用します。
{% /tab %}

{% /tabs %}

## プロファイラーの有効化 {% #enabling-the-profiler %}

{% alert level="danger" %}
Datadog では、マシンレベルまたはすべての IIS アプリケーションに対してプロファイラーを有効にすることは推奨しません。マシン全体で有効にしている場合は、[トラブルシューティングのドキュメント][13]を読み、すべてのシステムアプリケーションでプロファイラーを有効にした場合に生じるオーバーヘッドを削減する方法を確認してください。
{% /alert %}

{% tabs %}

{% tab label="シングルステップ APM インスツルメンテーションを使用する Linux" %}
[シングルステップ APM インスツルメンテーション][8]を使用している場合、アプリケーションのプロファイラーを有効にするために必要なのは `DD_PROFILING_ENABLED` の設定のみです。

```text
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

`DD_PROFILING_ENABLED` 環境変数でサポートされる値は次のとおりです。

| 値                         | 説明                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `1` または `true`                 | プロファイラーを有効にします。                                                                                               |
| `Auto`                        | (1) トレースが作成され、かつ (2) アプリケーションが 30 秒を超えて実行される場合にのみ、プロファイラーを有効にします。|
| `0` または `false`                | プロファイラーを無効にします。                                                                                                |

{% alert %}
Auto 値は、トレースのない短時間で終了するプロセスをプロファイリング対象から除外します。この機能はプレビュー版です。
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
自動インスツルメンテーションをアプリケーションにアタッチするために、以下の必要な環境変数を設定します。

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
DD_DOTNET_TRACER_HOME=/opt/datadog
LD_PRELOAD=/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

スタンドアロンアプリケーションの場合は、通常通り手動でアプリケーションを再起動します。

オプション: [Source Code Integration][14] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

アプリケーションの起動から数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][15]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][16]ガイドを参照してください。
{% /tab %}

{% tab label="IIS (Internet Information Services)" %}
プロファイラーを設定および有効にするために必要な環境変数を設定します。
IIS アプリケーションでプロファイラーを有効にするには、レジストリの `HKLM\System\CurrentControlSet\Services\WAS` および `HKLM\System\CurrentControlSet\Services\W3SVC` ノードの下で `DD_PROFILING_ENABLED` 環境変数を設定する必要があります。

{% alert %}
v2.14.0 以降、MSI を使用して SDK をインストールした場合は、`CORECLR_PROFILER` および `COR_PROFILER` の設定は不要です。
{% /alert %}

**レジストリエディターを使用する場合:**

レジストリエディターで、`HKLM\System\CurrentControlSet\Services\WAS` および `HKLM\System\CurrentControlSet\Services\W3SVC` ノードにある `Environment` という名前の複数の文字列値を変更し、値のデータを次のように設定します。

.NET Core および .NET 5 以上の場合:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="レジストリエディターを使用して IIS の .NET Core アプリケーションの環境変数を作成する" style="width:90%" /%}

.NET Framework の場合:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="レジストリエディターを使用して IIS の .NET Framework アプリケーションの環境変数を作成する" style="width:90%" /%}

環境変数は*すべて*の IIS アプリケーションに適用されます。IIS 10 以降では、[`C:\Windows\System32\inetsrv\config\applicationhost.config` ファイル][17]で各 IIS アプリケーションの環境変数を設定できます。詳細については、[Microsoft のドキュメント][18]をお読みください。

管理者として次のコマンドを実行し、IIS を完全に停止してから開始します。

```shell
net stop /y was
net start w3svc
```

{% alert level="danger" %}
`stop` および `start` コマンドを使用します。リセットや再起動では機能しない場合があります。
{% /alert %}

オプション: [Source Code Integration][14] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

アプリケーションの起動から数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][15]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][16]ガイドを参照してください。
{% /tab %}

{% tab label="Windows サービス" %}
プロファイラーを設定および有効にするために必要な環境変数を設定します。ご使用のサービスでプロファイラーを有効にするには、そのサービスに関連付けられたレジストリキーに `DD_PROFILING_ENABLED` 環境変数を設定する必要があります。プロファイラーが単独で実行されている場合 (SDK が無効化されている場合) は、必要に応じて `DD_SERVICE`、`DD_ENV`、および `DD_VERSION` 環境変数を追加できます。

{% alert %}
v2.14.0 以降、MSI を使用して SDK をインストールした場合は、`CORECLR_PROFILER` および `COR_PROFILER` の設定は不要です。
{% /alert %}

**レジストリエディターを使用する場合:**

レジストリエディターで、`HKLM\System\CurrentControlSet\Services\MyService` キーに `Environment` という名前の複数行文字列値を作成し、値のデータを次のように設定します。

.NET Core および .NET 5 以上の場合:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="レジストリエディターを使用して Windows サービスの環境変数を作成する" style="width:90%" /%}

.NET Framework の場合:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="レジストリエディターを使用して Windows サービスの環境変数を作成する" style="width:90%" /%}

**PowerShell スクリプトを使用する場合:**

.NET Core および .NET 5 以上の場合:

```powershell
[string[]] $v = @(
    "CORECLR_ENABLE_PROFILING=1",
    "CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

.NET Framework の場合:

```powershell
[string[]] $v = @(
    "COR_ENABLE_PROFILING=1",
    "COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

オプション: [Source Code Integration][14] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

アプリケーションの起動から数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][15]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][16]ガイドを参照してください。
{% /tab %}

{% tab label="Windows スタンドアロンアプリケーション" %}
{% alert %}
v2.14.0 以降、MSI を使用して SDK をインストールした場合は、`CORECLR_PROFILER` および `COR_PROFILER` の設定は不要です。
{% /alert %}

コンソール、ASP.NET (Core)、Windows Forms、WPF などの非サービスアプリケーションでプロファイラーを設定および有効にするために、必要な環境変数を設定します。スタンドアロンアプリケーションでプロファイラーを有効にするには、`DD_PROFILING_ENABLED` 環境変数を設定する必要があります。プロファイラーが単独で実行されている場合 (SDK が無効になっている場合) は、必要に応じて `DD_SERVICE`、`DD_ENV`、および `DD_VERSION` 環境変数を設定できます。推奨される方法は、これらの環境変数を設定してアプリケーションを起動するバッチファイルを作成し、そのバッチファイルを使用してアプリケーションを実行することです。

.NET Core および .NET 5 以上の場合:

```shell
SET CORECLR_ENABLE_PROFILING=1
SET CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

.NET Framework の場合:

```shell
SET COR_ENABLE_PROFILING=1
SET COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

オプション: [Source Code Integration][14] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

アプリケーションの起動から数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][15]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][16]ガイドを参照してください。
{% /tab %}

{% tab label="NuGet" %}
プロファイリングをアプリケーションにアタッチするために、以下の必要な環境変数を設定します。

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=<System-dependent path>
DD_PROFILING_ENABLED=1
LD_PRELOAD=<System-dependent path>
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
DD_DOTNET_TRACER_HOME=<APP_DIRECTORY>/datadog
```

`<APP_DIRECTORY>` プレースホルダーの値は、アプリケーションの `.dll` ファイルが含まれるディレクトリのパスです。環境変数 `CORECLR_PROFILER_PATH` の値は、アプリケーションが動作しているシステムに応じて変化します。

| オペレーティングシステムとプロセスアーキテクチャ | CORECLR_PROFILER_PATH の値 | LD_PRELOAD の値 |
|------------------------------------------|-------------------------------------|---------------------------|
| Alpine Linux x64 | `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux x64        | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Trace.ClrProfiler.Native.so` | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux ARM64      | `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Linux.ApiWrapper.x64.so`|
| Windows x64      | `<APP_DIRECTORY>\datadog\win-x64\Datadog.Trace.ClrProfiler.Native.dll` | 該当なし |
| Windows x86      | `<APP_DIRECTORY>\datadog\win-x86\Datadog.Trace.ClrProfiler.Native.dll` | 該当なし |

Linux 上で実行される Docker イメージの場合は、`createLogPath.sh` スクリプトを実行するようにイメージを構成します。

```text
RUN /<APP_DIRECTORY>/datadog/createLogPath.sh
```

Docker のサンプルは [`dd-trace-dotnet` リポジトリ][19]で公開されています。

スタンドアロンアプリケーションの場合は、手動でアプリケーションを再起動します。
{% /tab %}

{% tab label="Azure App Service" %}
`DD_PROFILING_ENABLED=1` を設定してプロファイラーを有効にするには、上記のインストールのガイドライン ([Windows][11] または [Linux][12]) に従います。
{% /tab %}

{% /tabs %}

## 構成 {% #configuration %}

以下の環境変数を使用してプロファイラーを構成できます。これらの設定のほとんどは、トレーサーの構成にも適用されます。これらの設定のいずれかを変更したら、アプリケーションを再起動します。

| 環境変数                             | 型          | 説明                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                   | 文字列        | [環境][20]名 (例: `production`)。設定されていない場合は `unspecified-environment` | になります。
| `DD_SERVICE`               | 文字列        | [サービス][20]名 (例: `web-backend`)。これが指定されていない場合、.NET プロファイラーはアプリケーション名 (プロセスエントリアセンブリまたはプロセス名) からサービス名を自動的に判別しようとします。   |
| `DD_VERSION`               | 文字列        | サービスの[バージョン][20]。設定されていない場合は `unspecified-version` | になります。
| `DD_TAGS`                  | 文字列        | アップロードされたプロファイルに適用するタグ。`<key>:<value>` のカンマ区切りリストである必要があります (例: `layer:api,team:intake`)。  |
| `DD_AGENT_HOST`            | 文字列        | プロファイルの送信先ホスト (Agent が実行されているホスト) を設定します。ホスト名または IP アドレスを指定できます。`DD_TRACE_AGENT_URL` が設定されている場合は無視されます。デフォルトは `localhost` です。 |
| `DD_TRACE_AGENT_PORT`      | 文字列        | プロファイルの送信先ポート (Agent が接続をリッスンしているポート) を設定します。`DD_TRACE_AGENT_URL` が設定されている場合は無視されます。デフォルトは `8126` です。 |
| `DD_TRACE_AGENT_URL`       | 文字列        | プロファイルの送信先 URL エンドポイントを設定します。設定されている場合、`DD_AGENT_HOST` および `DD_TRACE_AGENT_PORT` を上書きします。デフォルトは `http://<DD_AGENT_HOST>:<DD_TRACE_AGENT_PORT>` です。 |
| `DD_TRACE_DEBUG`           | ブール値        | デバッグログを有効または無効にします (トラブルシューティングの調査に役立つ場合があります)。有効な値は、`true` または `false` です。デフォルトは `false` です。 |
| `DD_TRACE_LOG_DIRECTORY`   | 文字列        | .NET プロファイラーログのディレクトリを設定します。デフォルトは `%ProgramData%\Datadog .NET Tracer\logs\` です。(v2.24 より前では、デフォルトディレクトリは `%ProgramData%\Datadog-APM\logs\` でした)  |
| `DD_PROFILING_ENABLED`     | ブール値        | `true` に設定すると、.NET プロファイラーが有効になります。デフォルトは `false` です。 |
| `DD_PROFILING_WALLTIME_ENABLED` | ブール値        | `false` に設定すると、ウォールタイムプロファイリングが無効になります。デフォルトは `true` です。 |
| `DD_PROFILING_CPU_ENABLED` | ブール値        | `false` に設定すると、CPU プロファイリングが無効になります。デフォルトは `true` です。 |
| `DD_PROFILING_EXCEPTION_ENABLED` | ブール値        | `false` に設定すると、例外プロファイリングが無効になります。デフォルトは `true` です。 |
| `DD_PROFILING_ALLOCATION_ENABLED` | ブール値        | `true` に設定すると、アロケーションプロファイリング (プレビュー版) が有効になります。デフォルトは `false` です。 |
| `DD_PROFILING_LOCK_ENABLED` | ブール値        | `false` に設定すると、ロック競合プロファイリングが無効になります。デフォルトは `true` です。 |
| `DD_PROFILING_HEAP_ENABLED` | ブール値        | `true` に設定すると、ライブヒーププロファイリング (プレビュー版) が有効になります。デフォルトは `false` です。 |
| `DD_PROFILING_GC_ENABLED` | ブール値        | `false` に設定すると、タイムラインユーザーインターフェイスで使用されるガベージコレクションプロファイリングが無効になります。デフォルトは `true` です。 |
| `DD_PROFILING_HTTP_ENABLED` | ブール値        | `true` に設定すると、タイムラインユーザーインターフェイスで使用される送信 HTTP リクエストプロファイリングが有効になります。デフォルトは `false` です。 |
| `DD_PROFILING_HEAPSNAPSHOT_ENABLED` | ブール値        | `true` に設定すると、メモリ消費量の増加が検出されたときにヒープスナップショットを定期的に生成する機能が有効になります。これは[メモリリークユーザーインターフェイス][6]で使用されます。デフォルトは `false` です。 |

{% alert level="danger" %}
IIS アプリケーションの場合は、上記の「Windows サービス」タブに示されているように、レジストリ (`HKLM\System\CurrentControlSet\Services\WAS` および `HKLM\System\CurrentControlSet\Services\W3SVC` ノードの下) で環境変数を設定する必要があります。環境変数は*すべて*の IIS アプリケーションに適用されます。
IIS 10 以降では、[`C:\Windows\System32\inetsrv\config\applicationhost.config` ファイル][17]で各 IIS アプリケーションの環境変数を設定できます。詳細については、[Microsoft のドキュメント][18]をお読みください。
{% /alert %}

[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: /ja/profiler/profiler_troubleshooting/dotnet#linux-containers
[4]: /ja/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[5]: /ja/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[6]: /ja/profiler/guide/solve-memory-leaks/
[7]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[8]: https://docs.datadoghq.com/ja/tracing/trace_collection/automatic_instrumentation/single-step-apm
[9]: https://github.com/DataDog/dd-trace-dotnet/releases
[10]: https://www.nuget.org/packages/Datadog.Trace.Bundle
[11]: /ja/serverless/azure_app_services/azure_app_services_windows/?tab=net#installation
[12]: /ja/serverless/azure_app_services/azure_app_services_linux/?tab=nodenetphppython#setup
[13]: /ja/profiler/profiler_troubleshooting/?code-lang=dotnet#avoid-enabling-the-profiler-machine-wide
[14]: /ja/integrations/guide/source-code-integration/?tab=net
[15]: https://app.datadoghq.com/profiling
[16]: /ja/profiler/profiler_troubleshooting/dotnet/
[17]: https://docs.microsoft.com/en-us/iis/get-started/planning-your-iis-architecture/introduction-to-applicationhostconfig
[18]: https://docs.microsoft.com/en-us/iis/configuration/system.applicationhost/applicationpools/add/environmentvariables/
[19]: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples/NugetDeployment
[20]: /ja/getting_started/tagging/unified_service_tagging
