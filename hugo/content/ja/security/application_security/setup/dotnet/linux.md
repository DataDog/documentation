---
code_lang: linux
code_lang_weight: 30
further_reading:
- link: /security/application_security/how-it-works/
  tag: ドキュメント
  text: App and API Protection の仕組み
- link: /security/default_rules/?category=cat-application-security
  tag: ドキュメント
  text: OOTB(Out of the Box) App and API Protection ルール
- link: /security/application_security/troubleshooting
  tag: ドキュメント
  text: App and API Protection のトラブルシューティング
title: Linux 上の .NET 向け App and API Protection のセットアップ
type: multi-code-lang
---
{{% aap/aap_and_api_protection_dotnet_setup_options platform="linux" %}}
{{% aap/aap_and_api_protection_dotnet_overview %}}

## 前提条件 {#prerequisites}

- Linux オペレーティングシステム
- .NET アプリケーション
- root 権限または sudo 権限
- Systemd (サービス管理用)
- Datadog API キー
- Datadog .NET SDK (バージョン要件は [こちら][1] を参照)

## 1. Datadog Agent のインストール {#1-installing-the-datadog-agent}

[Linux ホストのセットアップ手順][2] に従って、Datadog Agent をインストールします。

## 2. App and API Protection モニタリングの有効化 {#2-enabling-app-and-api-protection-monitoring}

{{% aap/aap_and_api_protection_dotnet_navigation_menu %}}
{{% appsec-remote-config-activation %}}

### App and API Protection モニタリングの手動有効化 {#manually-enabling-app-and-api-protection-monitoring}

**[Datadog .NET Tracer パッケージ][3]** にアクセスし、ダウンロードする最新リリースを確認します。

{{< tabs >}}
{{% tab "AMD 64 プラットフォーム" %}}

**ダウンロードしてインストール**するパッケージには、お使いのオペレーティングシステムとアーキテクチャに対応する最新の *Datadog .NET Tracer パッケージ*を使用します。

<div class="alert alert-danger">
  <strong>バージョンに関する注記: </strong><strong>&#60;TRACER_VERSION&#62;</strong> をライブラリの最新の 3 要素のバージョン (例: 3.21.0) に置き換えます。
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

以下のコマンドを実行してパッケージをインストールし、適切な権限で .NET トレーサーのログディレクトリ `/var/log/datadog/dotnet`を作成します:

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && /opt/datadog/createLogPath.sh
```
{{% /tab %}}
{{% tab "ARM 64 プラットフォーム" %}}

**ダウンロードしてインストール**するパッケージには、お使いのオペレーティングシステムとアーキテクチャに対応する最新の *Datadog .NET Tracer パッケージ*を使用します。

<div class="alert alert-danger">
  <strong>バージョンに関する注記: </strong><strong>&#60;TRACER_VERSION&#62;</strong> をライブラリの最新の 3 要素のバージョン (例: 3.21.0) に置き換えます。
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

以下のコマンドを実行してパッケージをインストールし、適切な権限で .NET トレーサーのログディレクトリ `/var/log/datadog/dotnet`を作成します:

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz && /opt/datadog/createLogPath.sh
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger">
  SDK のインストールで問題が発生した場合は、<a href="/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux">トレーサーインストールガイド</a>を確認します。
  <em>バージョンに関する注記: </em><em>&lt;TRACER_VERSION&gt;</em> をライブラリの最新の 3 要素のバージョン (例: 3.21.0) に置き換えます。
</div>


{{% collapse-content title="APM(アプリケーションパフォーマンスモニタリング) トレーシング有効" level="h4" %}}
必要な環境変数を設定し、.NET アプリケーションを起動します:

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
```
{{% /collapse-content %}}

{{% collapse-content title="APM トレーシング無効" level="h4" %}}
App and API Protection を有効にしたまま APM トレーシングを無効にするには、APM トレーシング変数を false に設定する必要があります。

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
export DD_APM_TRACING_ENABLED=false
```

{{% /collapse-content %}}

## 3. アプリケーションの実行 {#3-run-your-application}

上記の設定で .NET アプリケーションを起動します。

{{% aap/aap_and_api_protection_verify_setup %}}

## トラブルシューティング {#troubleshooting}

.NET アプリケーションの App and API Protection の設定中に問題が発生した場合は、[.NET App and API Protection トラブルシューティングガイド][4] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/application_security/setup/compatibility/dotnet
[2]: /ja/agent/?tab=Linux
[3]: https://github.com/DataDog/dd-trace-dotnet/releases
[4]: /ja/security/application_security/setup/dotnet/troubleshooting