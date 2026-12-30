## `DatadogWebViewTracking`を依存関係として宣言{% #declare-datadogwebviewtracking-as-a-dependency %}

[こちら][1]のガイドに従って、`DatadogWebViewTracking`ライブラリをアプリケーションに追加します。

## Web ビューをインストルメント化{% #instrument-your-web-views %}

1. Web ページからの RUM イベントを転送する場合は、[最新バージョン][2]の RUM Kotlin Multiplatform SDK をダウンロードし、[専用ガイド][3]に従って RUM をセットアップします。
2. Web ページからのログイベントを転送する場合は、[最新バージョン][4]の Logs Kotlin Multiplatform SDK をダウンロードし、[専用ガイド][5]に従ってログをセットアップします。
3. モジュールレベルの `build.gradle.kts` ファイルで `dd-sdk-kotlin-multiplatform-webview` ライブラリを依存関係として宣言し、共通ソースセットの Gradle 依存関係を追加します: 

   ```kotlin
   kotlin {
     // ...
     sourceSets {
       commonMain.dependencies {
         implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-webview:x.x.x")
       }
     }
   }
   ```

4. 次のコードスニペットを使用して、Web ビューのトラッキングを有効にします: 

   ```kotlin
   // call it in Android or iOS source set, not in the common one
   WebViewTracking.enable(webView, allowedHosts)
   ```

5. Web ビューインスタンスを解放できるようになったら、Web ビューのトラッキングを無効にします(iOS のみ): 

   ```kotlin
   // call it in iOS source set, not in the common one
   WebViewTracking.disable(webView, allowedHosts)
   ```

`allowedHosts`は、指定されたホストとそのサブドメインに一致します。正規表現は使用できません。

[1]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-rum
[3]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-logs
[5]: /ja/logs/log_collection/kotlin_multiplatform/#setup
