<!--
This partial contains advanced configuration instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Datadog Flutter SDK for RUM をまだ設定していない場合は、[アプリ内のセットアップ手順][1]に従うか、[RUM Flutter セットアップドキュメント][2]を参照します。[OpenTelemetry と RUM Flutter の設定方法を学びます](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#opentelemetry-support)。他の Flutter ライブラリとの統合については、[追加プラグインと統合][3]を参照します。

## 初期化パラメータ{% #initialization-parameters %}

SDK を初期化する際、設定で以下のパラメータを指定できます。

`clientToken`
: 必須  
**型**: 文字列  
RUM またはログ/APM 用のクライアントトークンです。このトークンは Datadog で取得できます。

`env`
: 必須  
**型**: 文字列  
Datadog に送信される環境名です。`env` を使用して、環境ごとにイベントをフィルタリングできます(例: `staging` や `production`)。

`site`
: 必須  
**型**: 列挙型  
データが送信される Datadog サイトです。列挙値: `us1`、`us3`、`us5`、`eu1`、`us1Fed`、`ap1`、および `ap2`。

`nativeCrashReportEnabled`
: 任意  
**型**: ブール値  
**デフォルト**: `false` 
ネイティブクラッシュレポートを有効にします。

`service`
: 任意  
**型**: 文字列  
アプリケーションのサービス名です。

`uploadFrequency`
: 任意  
**型**: 列挙型  
**デフォルト**: `average` 
Datadog SDK がデータバッチのアップロードを試みる頻度です。列挙値: `frequent`、`average`、および`rare`。

`batchSize`
: 任意  
**型**: 列挙型  
**デフォルト**: `medium` 
Datadog サーバーにデータをアップロードする前にデータをバッチ処理する、Datadog SDK のポリシーを定義します。バッチサイズを大きくすると、ネットワークリクエストのサイズは大きくなりますが、リクエスト数は少なくなります。バッチサイズを小さくすると、ネットワークリクエストのサイズは小さくなりますが、リクエスト数は多くなります。列挙値: `small`、`medium`、および`large`。

`batchProcessingLevel`
: 任意  
**型**: 列挙型  
**デフォルト**: `medium` 
1回の読み取りおよびアップロードサイクル内で、遅延なしで連続して処理されるバッチの最大数を定義します。レベルを高くすると、1 回のアップロードサイクルで送信されるデータ量が増え、データの処理に使用される CPU とメモリの量も増えます。レベルを低くすると、1 回のアップロードサイクルで送信されるデータ量が減り、データの処理に使用される CPU とメモリの量も減ります。列挙値: `low`、`medium`、および`high`。

`version`
: 任意  
**型**: 文字列  
アプリケーションのバージョン番号です。`version` は Datadog タグであるため、[タグの定義][4]のルールに従う必要があります。

`flavor`
: 任意  
**型**: 文字列  
アプリケーションのフレーバー(バリアント)です。スタックトレースの難読化解除を行うには、シンボルアップロード時に設定したフレーバーと一致させる必要があります。

`firstPartyHosts`
: 任意  
**Type**: List&lt;String&gt;  
Datadog ネットワーク追跡パッケージと組み合わせて使用する、ファーストパーティホストのリストです。`firstPartyHostsWithTracingHeaders`で設定された値を上書きします。ホストごとに異なるヘッダーを指定するには、代わりに `firstPartyHostsWithTracingHeaders` を使用します。

`firstPartyHostsWithTracingHeaders`
: 任意  
**Type**: Map&lt;String, Set&lt;TracingHeaderType&gt;&gt;  
Datadog ネットワーク追跡パッケージと組み合わせて使用する、Datadog がリソース呼び出し時に自動的に挿入するトレースヘッダーの種類をファーストパーティホストごとに指定したマップです。例:
  ```dart
  final configuration = DatadogConfiguration(
   clientToken: <CLIENT_TOKEN>,
   env: `prod`,
   site: DatadogSite.us1,
   firstPartyHostsWithTracingHeaders: {
    'example.com': {TracingHeaderType.b3},
   },
  );
  ```
  `TracingHeaderType`列挙型には、以下の値があります:
  - `datadog`: Datadog の[`x-datadog-*` ヘッダー][5]
  - `b3`: OpenTelemetry B3 [single header][6]
  - `b3multi`: OpenTelemetry B3 [multiple headers][7]
  - `tracecontext`: W3C [trace context header][8]

`rumConfiguration`
: 任意  
**型**: Object  
[RUM設定](#rum-configuration-flutter)を参照してください。

### RUM 設定 {% #rum-configuration-flutter %}

`DatadogRumConfiguration` クラスには以下のパラメータを使用します。

`applicationId`
: 必須  
**型**: 文字列  
RUM アプリケーション ID です。

`sessionSamplingRate`
: 任意  
**型**: Double  
**デフォルト**: `100.0` 
RUM セッションのサンプリングレートです。`0.0`(RUM イベントは送信されません)から `100.0`(すべての RUM イベントが送信されます)の間である必要があります。詳細については、[セッションの管理][25]を参照します。

`traceSampleRate`
: 任意  
**型**: Double  
**デフォルト**: `20.0` 
リソーストレーシングのサンプリングレートです。`0.0`（リソースにAPMトレーシングは含まれません）から`100.0`（すべてのリソースにAPMトレーシングが含まれます）の間である必要があります。

`traceContextInjection`
: 任意  
**型**: 列挙型  
**デフォルト**: `all` 
リクエストにトレースコンテキストを注入するための戦略です。列挙値には、`all`(すべてのリクエストにトレースコンテキストを注入)または `sampled`(サンプリングされたリクエストのみにトレースコンテキストを注入)を指定できます。

`detectLongTasks`
: 任意  
**型**: ブール値  
**デフォルト**: `true` 
ロングタスク検出を有効または無効にします。この機能は、アプリケーションがメインアイソレートまたはネイティブスレッドで過剰な処理を行い、アプリがスムーズなフレームレートでレンダリングできなくなる可能性がある状況を検出しようとします。

`longTaskThreshold`
: 任意  
**型**: Double  
**デフォルト**: `0.1` 
_ロングタスク_と判定する基準となる経過時間です(単位: 秒)。メインアイソレートがマイクロタスクの処理にこの時間を超えて要した場合、Datadog RUM Explorer でロングタスクとして表示されます。最小値: `0.02`。常に `0.05` 秒の値を使用する Flutter Web では、この引数は無視されます。

`trackFrustrations`
: 任意  
**型**: ブール値  
**デフォルト**: `true` 
[ユーザーの不満の自動収集][9]を有効にします。

`vitalUpdateFrequency`
: 任意  
**型**: 列挙型  
**デフォルト**: `average` 
モバイルバイタルを収集するための推奨頻度です。列挙値: `frequent`（100 ms）、`average`（500 ms）、および`rare`（1000 ms）。モバイルバイタルの収集を無効にするには、このパラメータを `null` に設定します。

`reportFlutterPerformance`
: 任意  
**型**: ブール値  
**デフォルト**: `false` 
ビルド時間やラスタ時間を含む、Flutter固有のパフォーマンスメトリクスのレポートを有効にします。

`customEndpoint`
: 任意  
**型**: 文字列  
RUM データを送信するためのカスタムエンドポイントです。

`telemetrySampleRate`
: 任意  
**型**: Double  
**デフォルト**: `20.0` 
エラーやデバッグログなどのテレメトリデータのサンプリングレートです。

## バックグラウンドアイソレートからの追跡 {% #tracking-from-background-isolates %}

v3 以降、Datadog Flutter SDK は複数のアイソレートから監視できますが、監視はバックグラウンドアイソレートから初期化する必要があります:

バックグラウンドアイソレートを初期化する際は、`DatadogSdk.instance.attachToBackgroundIsolate` を呼び出します。例:

```dart
Future<void> _spawnIsolate() async {
    final receivePort = ReceivePort();
    receivePort.listen((message) {
      //
    });
    await Isolate.spawn(_backgroundWork, receivePort.sendPort);
  }

void _backgroundWork(SendPort port) async {
  await DatadogSdk.instance.attachToBackgroundIsolate();

  // Your background work
}
```

`attachToBackgroundIsolate` は、メインアイソレートで Datadog が初期化された **後** に呼び出す必要があり、そうしないと呼び出しはエラーを出さずに失敗し、追跡できません。

[Datadog Tracking HTTP Client][10] を使用して [リソースを自動的に追跡][23] している場合、`attachToBackgroundIsolate` は呼び出し元のアイソレートからリソースの追跡を自動的に開始します。ただし、`http` パッケージの `Client` や `Dio` を使用する場合は、バックグラウンドアイソレートからそれらのパッケージの HTTP 追跡を再初期化する必要があります。

## RUM データをエンリッチする {% #enrich-rum-data %}

グローバル属性の追加、ユーザーやアカウントの追跡、イベントの変更や破棄については、[RUM データのエンリッチ][27] を参照します。

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ja/real_user_monitoring/setup/install/?platform=flutter
[3]: /ja/real_user_monitoring/setup/additional_plugins/?platform=flutter
[4]: /ja/getting_started/tagging/#defining-tags
[5]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#how-rum-resources-are-linked-to-traces
[6]: https://github.com/openzipkin/b3-propagation#single-headers
[7]: https://github.com/openzipkin/b3-propagation#multiple-headers
[8]: https://www.w3.org/TR/trace-context/#tracestate-header
[9]: /ja/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter
[10]: https://pub.dev/packages/datadog_tracking_http_client
[23]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[25]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[27]: /ja/real_user_monitoring/enrich_rum_data/
