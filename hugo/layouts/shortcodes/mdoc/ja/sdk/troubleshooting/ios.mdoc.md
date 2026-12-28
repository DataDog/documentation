<!--
This partial contains troubleshooting content for the iOS SDK.
It can be included in the iOS SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog RUM で予期しない動作が発生した場合は、このガイドを使用して問題を解決します。問題が解決しない場合は、[Datadog Support][1] にお問い合わせください。

## Datadog SDK が正しく初期化されているか確認する {% #check-if-datadog-sdk-is-properly-initialized %}

Datadog SDK を設定し、初めてアプリを実行した後、Xcode のデバッガコンソールを確認します。SDK はいくつかの整合性チェックを実行し、設定に誤りがある場合は関連する警告を出力します。

## デバッグ {% #debugging %}
アプリケーションを作成する際、`verbosityLevel` 値を設定することで開発ログを有効にできます。SDK からの関連メッセージのうち、指定されたレベル以上の優先度を持つものが、Xcode のデバッガコンソールに出力されます。

```swift
Datadog.verbosityLevel = .debug
```

その際、RUM データのバッチが正常にアップロードされたことを示す、以下のような出力が表示されるはずです。

```
[DATADOG SDK] 🐶 → 17:23:09.849 [DEBUG] ⏳ (rum) Uploading batch...
[DATADOG SDK] 🐶 → 17:23:10.972 [DEBUG]    → (rum) accepted, won't be retransmitted: success
```

**推奨事項:**  `DEBUG` の設定では `Datadog.verbosityLevel` を使用し、`RELEASE` では設定を解除します。

## macOS アプリのトラブルシューティング {% #troubleshoot-macos-apps %}

### iOS 専用オプションによるビルドエラー {% #build-errors-with-ios-only-options %}

`uiKitViewsPredicate`、`trackBackgroundEvents`、`trackWatchdogTerminations` などの一部のオプションは、macOS には存在しません。iOS と macOS の両方でビルドされるコードでそれらを使用すると、macOS のビルドが失敗します。Swift では引数リスト内で `#if` を使用できないため、これらのオプションは `RUM.Configuration` イニシャライザに渡すのではなく、`#if !os(macOS)` ブロック内のプロパティとして設定します。macOS の場合は `appKitViewsPredicate` と `macOSActionsPredicate` を使用します。全リストについては、[macOS サポート][2] を参照します。

### サンドボックス化されたアプリからデータがアップロードされない {% #no-data-is-uploaded-from-a-sandboxed-app %}

App Sandbox を使用するアプリが Datadog にデータを送信するには、Xcode で [**Outgoing Connections (Client)**] と表示される `com.apple.security.network.client` エンタイトルメントが必要です。これがないと、アップロードは失敗します。

## 「Deobfuscation failed」という警告 {% #deobfuscation-failed-warning %}

スタックトレースの難読化解除に失敗すると、警告が表示されます。スタックトレースが最初から難読化されていない場合は、この警告を無視してかまいません。そうでない場合は、[RUM Debug Symbols page][4] を使用して、アップロード済みのすべての dSYM を表示します。[RUM デバッグシンボルを使用して難読化されたスタックトレースを調査する][5] を参照します。

[1]: /ja/help
[2]: /ja/real_user_monitoring/setup/install/?platform=ios#macos-support
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /ja/real_user_monitoring/guide/debug-symbols
