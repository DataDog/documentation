---
title: Azure Cosmos DB のサーバーレス監視
---
## 概要 {#overview}

Datadog APM は、**推定スパン**を使用して、Azure Cosmos DB の CRUD (作成、読み取り、更新、削除) 操作からトレースとトレースメトリクスを収集します。これらのスパンは、フレームチャートおよびウォーターフォールビューに直接表示されます。Cosmos DB の分散トレーシングには、APM ユーザー向けの既存のインスツルメンテーション以外に追加の設定は必要ありません。

{{< img src="serverless/azure_database_messaging/azure_cosmosdb/azure_cosmos_flame_graph.png" alt="分散 .NET アプリケーションで、API とキュー処理のスパンと並んで Cosmos DB のデータベーススパンを表示する Datadog のフレームチャート。" style="width:100%;">}}

## サポートされているランタイム {#supported-runtimes}

| ランタイム | トレーサーの最小バージョン | Lambda レイヤーの最小バージョン | Azure SDK の最小バージョン |
|---|---|---|---|
| Python 3.10+ | dd-trace-py v4.8.0 | lambda-python v8.125.0 | azure-cosmos >= 4.9.0 |
| Node.js | dd-trace-js v5.105.0 | N/A | @azure/cosmos >= 4.4.1 |
| .NET | dd-trace-dotnet v3.36.0 | N/A | Microsoft.Azure.Cosmos.Client >= 3.12.0 |