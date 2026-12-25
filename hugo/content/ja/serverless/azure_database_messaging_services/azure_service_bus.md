---
title: Azure Service Bus のサーバーレスモニタリング
---
## 概要 {#overview}

Datadog APM は、**推論スパン**を使用して、Azure Service Bus からトレースおよびトレースメトリクスを収集します。これらのスパンは、フレームグラフおよびウォーターフォールビューに直接表示されます。

Python および Node.js の場合、Datadog は Service Bus プロデューサーと Azure Functions コンシューマーをトレースします。.NET は、完全なプロデューサーおよびコンシューマートレーシングをサポートしています。Service Bus の分散トレーシングには、APM ユーザー向けの既存のインスツルメンテーション以外に追加のセットアップは必要ありません。

{{< img src="serverless/azure_database_messaging/azure_service_bus/azure_service_bus_service_map.png" alt="Azure API Management を経由してバックエンドサービスに流れるリクエストを示すサービスマップ。推奨される代替テキスト: フロントエンドのリクエストから Azure API Management を経由してバックエンドの .NET サービスにつながる Datadog の分散トレース。" style="width:100%;">}}

## サポートされているランタイム {#supported-runtimes}

| ランタイム | 最小トレーサーバージョン | 最小 Lambda レイヤー | 最小 Azure SDK |
|---|---|---|---|
| Python 3.8/3.9 (プロデューサー + Azure Functions コンシューマー) | dd-trace-py v3.10.0 | lambda-python v3.19.6 | azure-servicebus >= 7.14.2 |
| Python 3.10+ (プロデューサー + Azure Functions コンシューマー) | dd-trace-py v3.10.0 | lambda-python v4.8.1 | azure-servicebus >= 7.14.2 |
| Node.js (プロデューサー + Azure Functions コンシューマー) | dd-trace-js v5.73.0 | lambda-js v12.129.0 | @azure/service-bus >= 7.9.2 |
| .NET (プロデューサーおよびコンシューマー) | dd-trace-dotnet v3.30.0 | N/A | Azure.Messaging.ServiceBus >= 7.14.0 |