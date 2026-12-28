---
title: Azure Event Hubs のサーバーレスモニタリング
---
## 概要 {#overview}

Datadog APM は、**推定スパン**を使用して、Azure Event Hubs からトレースおよびトレースメトリクスを収集します。これらのスパンは Datadog トレーサー SDK によって生成され、フレームチャートおよびウォーターフォールビューに直接表示されます。

Python と Node.js はプロデューサーをサポートし、.NET はプロデューサーとコンシューマーの両方をサポートします。Event Hubs の分散トレーシングには、APM ユーザー向けの既存のインストゥルメンテーション以外に追加のセットアップは必要ありません。

## サポートされているランタイム {#supported-runtimes}

| ランタイム | トレーサーの最小バージョン | Lambda レイヤーの最小バージョン | Azure SDK の最小バージョン |
|---|---|---|---|
| Python 3.8/3.9 (プロデューサーのみ) | dd-trace-py v3.17.0 | lambda-python v3.19.6 | azure-eventhub >= 5.12.2 |
| Python 3.10+ (プロデューサーのみ) | dd-trace-py v3.17.0 | lambda-python v4.8.1 | azure-eventhub >= 5.12.2 |
| Node.js (プロデューサーのみ) | dd-trace-js v5.72.0 | lambda-js v12.129.0 | @azure/event-hubs >= 6.0.0 |
| .NET (プロデューサーおよびコンシューマー) | dd-trace-dotnet v3.30.0 | N/A | Azure.Messaging.EventHubs >= 5.9.2 |