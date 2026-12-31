---
description: DDOT SDK またはアップストリームの OpenTelemetry SDK をアプリケーションのビルドやデプロイに追加し、環境変数で設定します。
further_reading:
- link: /opentelemetry/instrument/
  tag: ドキュメント
  text: アプリケーションのインスツルメンテーション
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
title: 手動で管理される SDK
---
## 概要 {#overview}

手動で管理される OpenTelemetry SDK では、アプリケーションのビルド、イメージ、または起動コマンドに OpenTelemetry SDK を追加します。環境変数を使用して設定を行います。このアプローチは、Kubernetes、その他のコンテナ、ホスト、およびサーバーレス環境で機能します。Kubernetes では、代わりに OpenTelemetry Operator を使用して SDK をインジェクトすることもできます。[アプリケーションのインスツルメンテーション][1] を参照してください。

各言語のページでは、DDOT SDK とアップストリームの OpenTelemetry SDK を並べて紹介しています。手順は同じで、コア設定(サービス ID と OpenTelemetry Collector への OTLP エクスポート)を行い、SDK をインストールして、アプリケーションを起動します。DDOT SDK の場合は、それを有効にするための環境変数もいくつか設定します。SDK と OpenTelemetry Collector はそれぞれ個別に選択します。

Datadog では、コーディングエージェントと `dd-apm` スキルを使用して OpenTelemetry をセットアップすることを推奨しています。このスキルは、ビルドやデプロイの設定を含め、アプリケーションを適切に変更します。[コーディングエージェントを使用したセットアップ][5] を参照してください。

<div class="alert alert-info">この <code>dd-apm</code> スキルは、DDOT SDK や DDOT Collector などの DDOT コンポーネントのみをセットアップします。アップストリームの OpenTelemetry SDK については、各言語のページに従ってください。</div>

{{< skill-callout
    title="コーディングエージェントを使用した OpenTelemetry のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT (推奨)" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.png" alt="ビルド、イメージ、または起動コマンドによって、Datadog 版の OpenTelemetry SDK である DDOT SDK をアプリケーションに追加し、OTEL_* 変数および DDOT SDK を有効にする DD_* 変数で設定します。DDOT SDK は、トレース、メトリクス、ログを OTLP 経由で DDOT Collector に送信し、DDOT Collector がそれらを Datadog に送信します。アドオン用の Datadog Agent は、コアとなる OpenTelemetry テレメトリを収集せず、DDOT SDK 向けに Remote Configuration をプロキシし、アドオンデータを Datadog に送信します。" style="width:100%;" >}}

DDOT SDK は、トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。Live Debugger や Continuous Profiler などのアドオンを使用するには、Datadog は [アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) の使用を推奨しています。

{{% /tab %}}
{{% tab "アップストリームの OpenTelemetry" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.png" alt="ビルド、イメージ、または起動コマンドによって、OpenTelemetry コミュニティが管理するアップストリームの OpenTelemetry SDK をアプリケーションに追加し、標準の OTEL_* 環境変数で設定します。アップストリームの OpenTelemetry SDK は、トレース、メトリクス、ログを OTLP 経由でアップストリームの OpenTelemetry Collector に送信し、OpenTelemetry Collector がそれらを Datadog に送信します。" style="width:100%;" >}}

アップストリームの OpenTelemetry SDK は、トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

{{% /tab %}}
{{< /tabs >}}

## 前提条件 {#prerequisites}

アプリケーションから到達可能な OTLP レシーバーが必要です。Datadog は、プレビュー版である [DDOT Collector][2] を推奨しています。[アップストリームの OpenTelemetry Collector][3] も使用できます。テレメトリのルーティング要件を満たしている場合は、既存の OTLP レシーバーをそのまま使用できます。

## 言語の選択 {#choose-your-language}

{{< card-grid card_width="170px" image_width="150" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
{{< /card-grid >}}

その他の言語については、[アップストリームの OpenTelemetry SDK][4] を参照してください。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/
[2]: /ja/opentelemetry/setup/ddot_collector/
[3]: /ja/opentelemetry/setup/collector_exporter/
[4]: /ja/opentelemetry/instrument/upstream_otel_sdks/
[5]: /ja/opentelemetry/instrument/#set-up-with-your-coding-agent-recommended