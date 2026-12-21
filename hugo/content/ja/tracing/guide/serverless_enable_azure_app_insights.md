---
description: アプリケーションに再度インストゥルメンテーションを施すことなく、Azure Application Insights の分散トレースを Datadog
  APM に取り込みます。
further_reading:
- link: /integrations/azure/
  tag: ドキュメント
  text: Microsoft Azure インテグレーション
title: Azure App Insights インテグレーション
---
{{< callout url="https://www.datadoghq.com/product-preview/azure-app-insights-integration/" header="プレビューへの参加" >}}
Azure App Insights インテグレーションは現在プレビュー版です。このフォームからアクセスをリクエストします。
{{< /callout >}}

## 概要 {#overview}

Azure Application Insights の分散トレースを Datadog APM に取り込みます。Datadog は App Insights のトレースを APM スパンに変換し、サポート対象サービスのスパンに Azure リソースメタデータを付与します。

{{< img src="tracing/guide/serverless_enable_azure_app_insights/app-insights-azure-fn-example.png" alt="Datadog APM のフレームチャートに表示された Azure Application Insights のトレース。選択したスパンの Azure リソースメタデータも表示されています。" style="width:100%;" >}}

このインテグレーションは、ログとして Datadog に転送された App Insights レコードを読み取り、そこから APM スパンを生成します。アプリケーションコードやインストゥルメンテーションを変更する必要はありません。

## 仕組み {#how-it-works}

ワークロードで Application Insights が有効になり、Azure ログが Datadog に送信されている場合、Datadog は以下の処理を行います: 

1. 転送された Azure ログから App Insights レコードを読み取ります。
2. 各 App Insights 操作を Datadog APM スパンに変換し、従来の階層型 Request-Id 形式と W3C Trace Context の両方で親子関係を保持します。
3. [サポートされている Azure サービス](#supported-azure-services)のスパンに、リソースグループ、サブスクリプション、リージョン、リソースタグなどの Azure リソースメタデータを付与します。

変換後、これらのスパンは他の Datadog APM スパンと同様に動作します。これらは同じウォーターフォールビューに表示され、トレース検索をサポートし、ログやメトリクスと関連付けられます。

## アクセスをリクエストする {#request-access}

Azure App Insights インテグレーションは現在プレビュー版です。アクセスをリクエストするには、[プレビューフォーム][4]から申し込みます。Datadog チームが 1 週間以内に回答し、アクセスについて確認します。Datadog がアクセスを承認すると、[**Generate APM Traces**](APM トレースの生成)ページに [**Azure Application Insights**](Azure Application Insights)オプションが表示されます。トレース生成を有効にするには、[[Setup](#set-up-the-azure-app-insights-integration)](セットアップ)セクションの手順に従います。

## Azure App Insights インテグレーションのセットアップ {#set-up-the-azure-app-insights-integration}

Azure App Insights インテグレーションをセットアップするには、以下の手順を実行します: 

従来の Application Insights SDK を使用して、トレースする Azure ワークロードで 1. **Azure Application Insights を有効にします**。ワークロードで [Azure Monitor OpenTelemetry Distro][5] を使用している場合は、代わりに [OpenTelemetry in Datadog][6] を参照します。
2. **[Azure Automated Log Forwarding][2] を設定して**、Azure App Insights ログを Datadog に転送します。スパンに Azure リソースメタデータを付与できるように、[Microsoft Azure インテグレーション][1]でメトリクスとリソースの収集が有効になっていることを確認します。
Datadog で3. **トレース生成を有効にします**。この設定は、Datadog がプレビューへのアクセスを承認した後にのみ利用できます。[アクセスのリクエスト](#request-access)セクションを参照します。
   1. [**Logs** > **Configuration** > **Generate APM Traces**][7] に移動します。
   2. [**Azure Application Insights**] の行で、[**Set Up**](セットアップ)をクリックします。
   3. [**Generate traces**](トレースを生成)をオンにして、[**Save**](保存)をクリックします。

{{% serverless/log_to_trace_indexing_note %}}

## サポートされている Azure サービス {#supported-azure-services}

Datadog は、変換されたスパンに以下のサービスの Azure リソースメタデータを付与します: 

- Azure Functions
- Azure App Service
- Azure Storage
- Azure Cosmos DB
- Azure API Management
- Azure Cache for Redis

他の Azure サービスからのトレースは APM スパンに変換されますが、Azure リソースメタデータは付与されません。

## 制限事項 {#limitations}

- **プレビューの提供状況**このインテグレーションは、限られたデザインパートナーを対象にプレビューとして提供されています。プレビューフォームから申し込んだ後、アクセス権が付与されます。
- **トレースサンプリングなし**Datadog は、受信した Application Insights ログの 100% をトレースに変換します。Datadog は、これらのトレースのサンプリングをサポートしていません。トレース量を削減するには、[Application Insights でのサンプリング][8]を設定します。
- **サービスごとに異なるリソースメタデータの付与**[サポート対象リスト](#supported-azure-services)以外の Azure サービスのスパンは変換されますが、Azure リソースメタデータは付与されません。
- **スパンリンクに依存する混合形式のトレース階層**一部の Azure ワークロードは、従来の階層型 Request-Id 形式と W3C Trace Context の両方を出力します。Datadog は [スパンリンク][3]を使用して 2 つの形式を接続するため、関連するトレース間を移動できます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/azure/
[2]: /ja/logs/guide/azure-automated-log-forwarding/
[3]: /ja/tracing/trace_collection/span_links/
[4]: https://www.datadoghq.com/product-preview/azure-app-insights-integration/
[5]: https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable
[6]: /ja/opentelemetry/
[7]: https://app.datadoghq.com/logs/apm-traces#azure_app_insights
[8]: https://learn.microsoft.com/en-us/previous-versions/azure/azure-monitor/app/sampling-classic-api