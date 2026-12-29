## WebView を計測する{% #instrument-your-web-views %}

1. Web ページから RUM イベントを転送する場合は、[最新バージョン][1]の RUM Android SDK をダウンロードし、[専用ガイド][2]に従って RUM をセットアップします。
2. Web ページからログイベントを転送する場合は、[最新バージョン][3]の Logs Android SDK をダウンロードし、[専用ガイド][4]に従って Logs をセットアップします。
3. モジュールレベルの `build.gradle` ファイルで `dd-sdk-android-webview` ライブラリを依存関係として宣言し、Gradle の依存関係を追加します。

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-webview:x.x.x"
   }
   ```

4. 次のコードスニペットを使用して、WebView のトラッキングを有効にします。

   ```kotlin
   WebViewTracking.enable(webView, allowedHosts)
   ```

`allowedHosts` は、単純なホスト名 (例: `"example.com"`。そのサブドメインにも一致します) と、単一の `*` を使用したワイルドカードパターン (例: `"*.example.com"` または `"preview-*.example.com"`) を受け入れます。無効なエントリは警告とともに破棄されます。

**注**: WebView コンポーネントでインスツルメンテーションを機能させるには、WebView で JavaScript を有効にする必要があります。有効にするには、次のコードスニペットを使用します。

```kotlin
webView.settings.javaScriptEnabled = true
```

[1]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-rum
[2]: /ja/real_user_monitoring/setup/install/?platform=android
[3]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-logs
[4]: /ja/logs/log_collection/android/?tab=kotlin#setup
