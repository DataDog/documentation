<!--
This partial contains troubleshooting content for the Flutter SDK.
It can be included in the Flutter SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog RUM で予期しない動作が発生した場合は、このガイドを使用して問題を解決します。問題が解決しない場合は、[Datadog サポート][1]までお問い合わせください。

## 重複するインターフェース (iOS) {% #duplicate-interface-ios %}

`datadog_flutter_plugin` v2.0 にアップグレードした後、iOS のビルド中にこのエラーが表示される場合: 

```
Semantic Issue (Xcode): Duplicate interface definition for class 'DatadogSdkPlugin'
/Users/exampleuser/Projects/test_app/build/ios/Debug-iphonesimulator/datadog_flutter_plugin/datadog_flutter_plugin.framework/Headers/DatadogSdkPlugin.h:6:0
```

`flutter clean` && `flutter pub get` を実行してから、リビルドを試します。通常、これで問題は解決します。

## 重複するクラス (Android) {% #duplicate-classes-android %}

`datadog_flutter_plugin` v2.0 にアップグレードした後、Android のビルド中にこのエラーが表示される場合: 

```
FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':app:checkDebugDuplicateClasses'.
> A failure occurred while executing com.android.build.gradle.internal.tasks.CheckDuplicatesRunnable
```

`build.gradle` ファイルで、Kotlin のバージョンを少なくとも 1.8 に更新していることを確認します。

## CocoaPods の問題 {% #cocoapods-issues %}

Datadog SDK を追加した後、CocoaPods によってスローされるエラーが原因で iOS アプリケーションのビルドに問題が発生した場合は、どのようなエラーが発生しているかを確認します。最も一般的なエラーは、CocoaPods から最新のネイティブライブラリを取得する際の問題で、`ios` ディレクトリで以下を実行すると解決できます: 

```bash
pod install --repo-update
```

もう 1 つの一般的なエラーは、Apple シリコン搭載 Mac で FFI(外部関数インターフェース)ライブラリを読み込む際の問題です。以下のようなエラーが表示される場合: 

```bash
LoadError - dlsym(0x7fbbeb6837d0, Init_ffi_c): symbol not found - /Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi_c.bundle
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:6:in `rescue in <top (required)>'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:3:in `<top (required)>'
```

Apple シリコンで Flutter を使用するための [Flutter ドキュメント][2]の指示に従います。

## 未定義のシンボル (iOS) {% #undefined-symbol-ios %}

Flutter の `build ios-framework` コマンドを使用すると、以下のようなエラーが表示されることがあります。

```
Undefined symbol: _OBJC_CLASS_$_PLCrashReport
Undefined symbol: _OBJC_CLASS_$_PLCrashReportBinaryImageInfo
Undefined symbol: _OBJC_CLASS_$_PLCrashReportStackFrameInfo
...
```

これは、`build ios-framework` コマンドに、Datadog Flutter SDK が依存する PLCrashReporter が適切に含まれていないために発生します。この問題を解決するために、Datadog では PLCrashReporter を依存関係として手動で追加することを推奨しています。フレームワークとその追加手順は、[GitHub ページ][8]で確認できます。

## sdkVerbosity の設定 {% #set-sdkverbosity %}

アプリを実行できても、Datadog サイトで期待どおりのデータが表示されない場合は、`DatadogSdk.initialize` を呼び出す前に、コードに以下を追加してみます: 

```dart
DatadogSdk.instance.sdkVerbosity = CoreLoggerLevel.debug;
```

これにより、SDK は実行内容や発生しているエラーに関する追加情報を出力するため、お客様や Datadog Support が問題を特定するのに役立つ場合があります。

## エラーが表示されない {% #not-seeing-errors %}

RUM でエラーが表示されない場合は、ビューが開始されていない可能性があります。`DatadogSdk.instance.rum?.startView` でビューを開始したことを確認するか、`DatadogNavigationObserver` を使用している場合は、現在の Route に名前が付けられていることを確認します。

## 自動リソース追跡と分散トレーシングに関する問題 {% #issues-with-automatic-resource-tracking-and-distributed-tracing %}

[Datadog 追跡 HTTP クライアント][3]パッケージは、[`http`][4]や [`Dio`][5]を含む、`dart:io` に依存する一般的な Flutter ネットワークパッケージのほとんどで動作します。

RUM Sessions でリソースが表示されている場合は、追跡 HTTP クライアントは機能していますが、分散トレーシングを使用するために他の手順が必要になる場合があります。

デフォルトでは、Datadog RUM Flutter SDK は、リソースリクエストの 20% のみで分散トレースをサンプリングします。設定に問題があるかどうかを調べる間は、以下の行を使用して初期化処理を変更し、トレースのサンプリング率を 100% に設定します: 

```dart
final configuration = DdSdkConfiguration(
   //
   rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
    tracingSamplingRate: 100.0
   ),
);
```

それでも問題が解決しない場合は、`firstPartyHosts` プロパティが正しく設定されていることを確認します。これらにはホストのみを指定し、スキームやパスは含めません。また、正規表現やワイルドカードはサポートされていません。例: 

    ✅ Good - 'example.com', 'api.example.com', 'us1.api.sample.com'
    ❌ Bad - 'https://example.com', '*.example.com', 'us1.sample.com/api/*', 'api.sample.com/api'

## 「Deobfuscation failed」という警告 {% #deobfuscation-failed-warning %}

スタックトレースの難読化解除に失敗すると、警告が表示されます。スタックトレースが最初から難読化されていない場合は、この警告を無視してかまいません。そうでない場合は、[RUM Debug Symbols ページ][6]を使用して、アップロードされたすべてのシンボルファイル、dSYM、およびマッピングファイルを確認します。[RUM デバッグシンボルによる難読化されたスタックトレースの調査][7]を参照します。

[1]: /ja/help
[2]: https://github.com/flutter/flutter/wiki/Developing-with-Flutter-on-Apple-Silicon
[3]: https://pub.dev/packages/datadog_tracking_http_client
[4]: https://pub.dev/packages/http
[5]: https://pub.dev/packages/dio
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /ja/real_user_monitoring/guide/debug-symbols
[8]: https://github.com/microsoft/plcrashreporter
