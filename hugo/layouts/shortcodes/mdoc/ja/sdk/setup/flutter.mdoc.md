<!--
This partial contains setup instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Flutter SDK を使用して Flutter アプリケーションをインストルメントする方法について説明します。

Flutter SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Product Analytics][6]、および [Session Replay][7] をサポートしています。

## セットアップ {% #setup %}

{% stepper level="h4" %}

{% step title="依存関係の追加" %}

まず、各プラットフォームの環境がセットアップされていることを確認します。

{% alert level="info" %}
Datadog は、Flutter 3.27 以降の iOS、Android、および Web 向けの Flutter モニタリングをサポートしています。
{% /alert %}

Datadog は、SDK の v3 から Flutter Web をサポートしていますが、いくつかの既知の制限があります。

* 長時間実行されるアクション (`startAction` および `stopAction`) はサポートされていません
* イベントマッパーはサポートされていません。

#### iOS {% #ios %}

Datadog SDK for Flutter は、CocoaPods と Swift Package Manager (SPM) の両方との統合をサポートしています。

CocoaPods を使用している場合、`ios/Podfile` にある iOS の Podfile では、`use_frameworks!` を true に設定する必要があり (Flutter ではデフォルトで true です)、ターゲットの iOS バージョンを 12.0 以上に設定する必要があります。

この制約は通常、Podfile の先頭行でコメントアウトされており、次のように記述されています。

```ruby
platform :ios, '12.0'
```

`12.0` は、サポートする iOS の最小バージョンとして、12.0 以上の任意のバージョンに置き換えることができます。

#### Android {% #android %}

Android の場合、`minSdkVersion` のバージョンは 23 以上、`compileSdkVersion` は 35 以上である必要があります。Flutter 3.27 より後のバージョンを使用している場合、通常これらの変数は Flutter の定数 (`flutter.minSdkVersion` および `flutter.compileSdkVersion`) に設定されており、手動で変更する必要はありません。

Kotlin を使用している場合、バージョンは 2.1.0 以上である必要があります。Flutter 3.27 より後のバージョンでは、古いバージョンの Kotlin はサポートされていないという警告が表示され、更新手順が示されます。

これらの制約は通常、`android/app/build.gradle` ファイルまたは `android/gradle.properties` ファイルに記載されています。

#### Web {% #web %}

Web の場合は、`index.html` の `head` タグの下に以下を追加します。

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_logs_cdn_path" /%}"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_rum_cdn_path" /%}"></script>
```

これにより、CDN 経由で配信される Logs および RUM 用の Datadog Browser SDK が読み込まれます。Datadog Flutter Plugin でサポートされている Browser SDK は、CDN 経由で配信される同期バージョンのみです。

#### プラグインの追加 {% #add-the-plugin %}

`pubspec.yaml` ファイルに以下を追加します。

```yaml
dependencies:
  datadog_flutter_plugin: ^3.0.0
```

{% /step %}

{% step title="SDK の初期化" %}

次のスニペットを使用して、Datadog の各機能 (Logs や RUM など) の設定オブジェクトを作成します。特定の機能の設定を渡さない場合、その機能は無効になります。

```dart
// Determine the user's consent to be tracked
final trackingConsent = ...
final configuration = DatadogConfiguration(
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true,
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
  )
);
```

利用可能な設定オプションの詳細については、[DatadogConfiguration オブジェクトのドキュメント][3]を参照してください。

データを保護するには、クライアントトークンを使用する必要があります。Datadog API キーを使用して Datadog [Flutter Plugin][4] を設定することはできません。

* RUM を使用している場合は、{% ui %}クライアントトークン{% /ui %}と {% ui %}アプリケーション ID{% /ui %}を設定します。
* Logs のみを使用している場合は、クライアントトークンを使用してライブラリを初期化します。

`main.dart` ファイル内で、2 つの方法のいずれかを使用してライブラリを初期化できます。

* [Error Tracking][5] を自動的に設定するには、`DatadogSdk.runApp` を使用します。

```dart
await DatadogSdk.runApp(configuration, TrackingConsent.granted, () async {
  runApp(const MyApp());
})
```

* [Error Tracking][5] を手動で設定することもできます。`DatadogSdk.runApp` は `WidgetsFlutterBinding.ensureInitialized` を呼び出すため、`DatadogSdk.runApp` を使用していない場合は、`DatadogSdk.instance.initialize` を呼び出す前にこのメソッドを呼び出す必要があります。

```dart
WidgetsFlutterBinding.ensureInitialized();
final originalOnError = FlutterError.onError;
FlutterError.onError = (details) {
  DatadogSdk.instance.rum?.handleFlutterError(details);
  originalOnError?.call(details);
};
final platformOriginalOnError = PlatformDispatcher.instance.onError;
PlatformDispatcher.instance.onError = (e, st) {
  DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
  );
  return platformOriginalOnError?.call(e, st) ?? false;
};
await DatadogSdk.instance.initialize(configuration, TrackingConsent.granted);
runApp(const MyApp());
```

`sessionSamplingRate` パラメータを使用してセッションのサンプリングレートを調整できますが、保持するデータ量の制御には [保持フィルタ][8] の使用を Datadog は推奨しています。詳細については、[セッションの管理][9]を参照してください。

{% /step %}

{% step title="追跡への同意の設定 (GDPR 準拠)" %}

GDPR に準拠するため、Datadog Flutter SDK では初期化時に `trackingConsent` の値が必要です。

`trackingConsent` を次のいずれかの値に設定します。

* `TrackingConsent.pending`: Datadog Flutter SDK はデータの収集とバッチ処理を開始しますが、Datadog には送信しません。新しい追跡への同意の値を待ち、その値に基づいてバッチ処理されたデータの扱いを決定します。
* `TrackingConsent.granted`: Datadog Flutter SDK はデータの収集を開始し、Datadog に送信します。
* `TrackingConsent.notGranted`: Datadog Flutter SDK はデータを一切収集しないため、ログ、トレース、イベントは Datadog に送信されません。

SDK の初期化後に追跡への同意の値を変更するには、`DatadogSdk.setTrackingConsent` API 呼び出しを使用します。

SDK は新しい値に従って動作を変更します。例えば、現在の追跡への同意が `TrackingConsent.pending` の場合: 

* これを `TrackingConsent.granted` に変更すると、SDK は現在および将来のすべてのデータを Datadog に送信します。
* これを `TrackingConsent.notGranted` に変更すると、SDK は現在のすべてのデータを消去し、将来のデータも収集しません。

{% /step %}

{% step title="RUM の有効化とデータ送信の開始" %}

RUM は、SDK の設定に `rumConfiguration` を渡すと有効になります。ビュー、ユーザーインタラクション、ネットワークリクエストなど、RUM が収集する内容を設定するには、[Datadog RUM モジュールを有効にする][10]に進みます。

{% /step %}

{% /stepper %}

## デバイスがオフラインのときのデータ送信 {% #sending-data-when-device-is-offline %}

Flutter SDK は、ユーザーのデバイスがオフラインのときもデータを利用できるようにします。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少ない場合、すべてのイベントはまずローカルデバイスにバッチとして保存されます。ネットワークが利用可能になり、バッテリー残量が十分になると送信されるため、Flutter SDKがエンドユーザーの体験に影響を与えることはありません。アプリケーションがフォアグラウンドで実行されているときにネットワークを利用できない場合や、データのアップロードに失敗した場合、バッチは正常に送信できるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いても、データが失われることはありません。

**注**: ディスク上のデータは、Flutter SDK がディスク容量を過度に使用しないよう、古くなると自動的に削除されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/flutter/
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[4]: https://pub.dev/packages/datadog_flutter_plugin
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[6]: /ja/product_analytics/
[7]: /ja/session_replay/?platform=flutter
[8]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[10]: /ja/real_user_monitoring/setup/enable_rum/?platform=flutter
