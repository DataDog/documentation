<!--
This partial contains advanced configuration instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Datadog Unity SDK for RUM をまだ設定していない場合は、[アプリ内の設定手順][1]に従うか、[RUM Unity 設定ドキュメント][2]を参照します。

## 高度な初期化オプション {% #advanced-initialization-options %}

`Custom Endpoint`
: 任意  
**型**: String  
**デフォルト**: `undefined` 
デフォルトの Datadog エンドポイントの代わりに、カスタムエンドポイントにデータを送信します。これは、カスタムサーバーを介してデータをプロキシする場合に便利です。

`SDK Verbosity`
: 任意  
**型**: Enum  
**デフォルト**: `Warn` 
Datadog SDK が出力するデバッグ情報のレベルです。レベルが高いほど、より多くの情報が出力されます。このオプションは、期待通りに動作しない場合に SDK からデバッグ情報を取得したり、コンソールログから SDK 関連のデバッグエントリを削除したりするのに役立ちます。

`Telemetry Sample Rate`
: 任意  
**型**: Double  
**デフォルト**: `20` 
Datadog が内部テレメトリデータを送信する割合です。値が 100 の場合、すべてのテレメトリデータがサンプリングされ、Datadog に送信されます。

## RUM データのエンリッチメント {% #enrich-rum-data %}

カスタムコンテキストやユーザー情報などを RUM イベントに追加するには、[RUM データのエンリッチメント][3]を参照します。

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ja/real_user_monitoring/setup/install/?platform=unity
[3]: /ja/real_user_monitoring/enrich_rum_data/
