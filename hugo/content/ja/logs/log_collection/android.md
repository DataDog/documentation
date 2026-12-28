---
description: Android アプリケーションからログを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: ソースコード
  text: dd-sdk-android ソースコード
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: Android ログ収集
---
## 概要 {#overview}

[Datadog の `dd-sdk-android-logs` クライアントサイドロギングライブラリ][1]を使用して Android アプリケーションから Datadog にログを送信し、以下の機能を活用します。

* Datadog にネイティブの JSON 形式でログを記録します。
* `context` と追加のカスタム属性を、送信する各ログに追加します。
* キャッチした Java または Kotlin の例外を転送します。
* 実際のクライアント IP アドレスと User-Agent を記録します。
* 自動一括送信によるネットワーク使用の最適化。

## セットアップ {#setup}

1. モジュールレベルの `build.gradle` ファイルでライブラリを依存関係として宣言し、Gradle の依存関係を追加します。以下の例の `x.x.x` を、[dd-sdk-android-logs][2]の最新バージョンに置き換えます。

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-logs:x.x.x"
    }
    ```

2. アプリケーションコンテキスト、トラッキングへの同意、[Datadog クライアントトークン][3]を使用して Datadog SDK を初期化します。セキュリティ上の理由からクライアントトークンを使用する必要があり、[Datadog API キー][4]は Android アプリケーションの APK バイトコード内でクライアント側に露出するため、Datadog SDK の設定には使用できません。

   `APP_VARIANT_NAME` は、データを生成するアプリケーションのバリアントを指定します。これは初期化時の認証情報に必須です。`BuildConfig.FLAVOR` の値を使用し、バリアントがない場合は空の文字列を使用します。適切な ProGuard `mapping.txt` ファイルはビルド時に自動的にアップロードされるため、難読化を解除したエラーのスタックトレースを表示できます。詳細については、[Android Crash Reporting and Error Tracking][5]を参照してください。

   クライアントトークンの設定に関する詳細については、[クライアントトークンのドキュメント][3]を参照してください。

   {{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
               clientToken = <CLIENT_TOKEN>,
               env = <ENV_NAME>,
               variant = <APP_VARIANT_NAME>
           ).build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="eu" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.EU1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.EU1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us3" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US3)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US3)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us5" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US5)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US5)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="gov" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US1_FED)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US1_FED)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

{{< site-region region="gov2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US2_FED)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US2_FED)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.AP1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.AP1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.AP2)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.AP2)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="uk1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.UK1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.UK1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   GDPR 規制に準拠するため、SDK は初期化時にトラッキングへの同意の値を必要とします。
   トラッキング同意には、以下のいずれかの値を指定できます。
   * `TrackingConsent.PENDING`: SDK はデータの収集とバッチ処理を開始しますが、データ
     収集エンドポイントには送信しません。SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキングへの同意の値を待ちます。
   * `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
   * `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。ログ、トレース、または
     RUM イベントを手動で送信することはできません。

   SDK の初期化後にトラッキングへの同意を更新するには、`Datadog.setTrackingConsent(<NEW CONSENT>)` を呼び出します。
   SDK は、新しい同意に従って動作を変更します。例えば、現在のトラッキングへの同意が `TrackingConsent.PENDING` で、それを以下のように更新した場合: 
   * `TrackingConsent.GRANTED`: SDK は、現在バッチ処理されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
   * `TrackingConsent.NOT_GRANTED`: SDK は、バッチ処理されているすべてのデータを消去し、今後のデータも収集しません。

   SDK が適切に初期化されているか確認するには、ユーティリティメソッド `isInitialized` を使用します: 

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   アプリケーションを作成する際、`setVerbosity` メソッドを呼び出すことで開発ログを有効にできます。ライブラリ内のすべての内部メッセージのうち、指定されたレベル以上の優先度を持つものが Android の Logcat に記録されます: 
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. Logs 機能を設定して有効にします: 

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder().build()
   Logs.enable(logsConfig)
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder().build();
   Logs.enable(logsConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}

4. Android ロガーを設定します: 

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logger = Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build()
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   Logger logger = new Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

5. 以下のいずれかの関数を使用して、カスタムログエントリを Datadog に直接送信します: 

    ```kotlin
    logger.d("A debug message.")
    logger.i("Some relevant information ?")
    logger.w("An important warning…")
    logger.e("An error was met!")
    logger.wtf("What a Terrible Failure!")
    ```

6. キャッチした例外をメッセージと共に送信できます。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   try {
       doSomething()
   } catch (e: IOException) {
       logger.e("Error while doing something", e)
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   try {
       doSomething();
   } catch (IOException e) {
       logger.e("Error while doing something", e);
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

    **Note**: All logging methods can have a throwable attached to them.

7. (任意) ログメッセージと共にマップを渡すと、送信されるログに属性を追加できます。マップの各エントリは属性として追加されます。

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   logger.i("onPageStarted", attributes = mapOf("http.url" to url))
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Map<String, Object> attributes = new HashMap<>();
   attributes.put("http.url", url);
   logger.i("onPageStarted", null, attributes);
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. バッチ処理前にログイベントの属性を変更する必要がある場合は、Logs 機能の初期化時に `EventMapper<LogEvent>` の実装を渡すことで変更できます: 

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **注**: `EventMapper<LogEvent>` の実装から null または別のインスタンスを返すと、イベントは破棄されます。

## 高度なログ記録{#advanced-logging}

### ロガーの初期化{#logger-initialization}

`Logger.Builder` の以下のメソッドは、Datadog にログを送信するロガーの初期化時に使用できます: 

| メソッド                           | 説明                                                                                                                                                                                                                                                             |
|----------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setNetworkInfoEnabled(true)`    | すべてのログに `network.client.connectivity` 属性を追加します。デフォルトで記録されるデータは、`connectivity` (`Wifi`、`3G`、`4G`...) と `carrier_name` (`AT&T - US`) です。`carrier_name` は Android API レベル 28 以上でのみ利用できます。                                    |
| `setService(<SERVICE_NAME>)` | Datadog に送信するすべてのログに付与される `service` [標準属性][6]の値として `<SERVICE_NAME>` を設定します。                                                                                                                                                          |
| `setLogcatLogsEnabled(true)`     | Logcat をロガーとして使用するには、`true` に設定します。                                                                                                                                                                                                                                 |
| `setBundleWithTraceEnabled(true)`| ログをアプリケーション内のアクティブなトレースに関連付けるには、`true` (デフォルト) に設定します。このパラメータを使用すると、Datadog ダッシュボードで特定のトレース中に送信されたすべてのログを表示できます。                                                       |
| `setBundleWithRumEnabled(true)`| ログをアプリケーション内の現在の RUM コンテキストに関連付けるには、`true` (デフォルト) に設定します。このパラメータを使用すると、Datadog RUM Explorer で特定の View がアクティブな間に送信されたすべてのログを表示できます。                                                       |
| `setName(<LOGGER_NAME>)`   | Datadog に送信するすべてのログに付与される `logger.name` 属性の値として `<LOGGER_NAME>` を設定します。                                                                                                                                                                 |
| `setRemoteSampleRate(<SAMPLE_RATE>)`   | このロガーのサンプリングレートを設定します。ロガーインスタンスが生成するすべてのログは、指定されたサンプリングレート (デフォルトは 100f = すべてのログ) に従ってランダムにサンプリングされます。**注**: Logcat のログはサンプリングされません。           |
| `setRemoteLogThreshold(<LOG_PRIORITY>)` | Datadog に送信するログの最小優先度を設定します。優先度が低いログは送信されません。デフォルト値は -1 (すべて許可) です。|
| `build()`                        | すべてのオプションを設定した新しいロガーインスタンスを構築します。                                                                                                                                                                                                                      |

### グローバル設定{#global-configuration}

特定のロガーから送信されるすべてのログに対してタグと属性を追加または削除する関数を以下に示します。

#### グローバルタグ{#global-tags}

##### タグの追加{#add-tags}

`addTag("<TAG_KEY>", "<TAG_VALUE>")` 関数を使用して、特定のロガーから送信されるすべてのログにタグを追加します: 

```kotlin
// This adds a tag "build_type:debug" or "build_type:release" accordingly
logger.addTag("build_type", BuildConfig.BUILD_TYPE)

// This adds a tag "device:android"
logger.addTag("device", "android")
```

`<TAG_VALUE>` は `String` である必要があります。

##### タグの削除{#remove-tags}

`removeTagsWithKey("<TAG_KEY>")` 関数を使用して、特定のロガーから送信されるすべてのログからタグを削除します: 

```kotlin
// This removes any tag starting with "build_type"
logger.removeTagsWithKey("build_type")
```

詳細については、[Getting Started with Tags][7]を参照してください。

#### グローバル属性 {#global-attributes}

##### 属性の追加 {#add-attributes}

デフォルトでは、ロガーによって送信されるすべてのログに、以下の属性が追加されます。

* `http.useragent` と、そこから抽出された `device` および `OS` プロパティ
* `network.client.ip` と、そこから抽出された地理的プロパティ (`country`、`city`)

特定のロガーから送信されるすべてのログにカスタム属性を追加するには、`addAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` 関数を使用します: 

```kotlin
// This adds an attribute "version_code" with an Integer value for this logger instance
logger.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value for this logger instance
logger.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

以下を使用すると、すべての Logs インスタンスに属性をグローバルに追加できます (例: サービス名、環境): 

```kotlin
// This adds an attribute "version_code" with an integer value in all Logs instances.
Logs.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value in all Logs instances.
Logs.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

`<ATTRIBUTE_VALUE>`には、任意のプリミティブ、`String`、または`Date`を指定できます。

##### 属性の削除 {#remove-attributes}

特定のロガーから送信されるすべてのログからカスタム属性を削除するには、`removeAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")`関数を使用します。

```kotlin
// This removes the attribute "version_code" from all further log send.
logger.removeAttribute("version_code")

// This removes the attribute "version_name" from all further log send.
logger.removeAttribute("version_name")
```

すべての Logs インスタンスからグローバル属性を削除するには、次のようにします。

```kotlin
// This removes the attribute "version_code" from all Logs instances.
Logs.removeAttribute("version_code")

// This removes the attribute "version_name" from all Logs instances.
Logs.removeAttribute("version_name")
```

## バッチ収集 {#batch-collection}

すべてのログは、まずローカルデバイスにバッチとして保存されます。各バッチは、取り込み仕様に従います。Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないよう、ネットワークが利用可能になり、バッテリー残量が十分になり次第、送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードに失敗した場合、バッチは正常に送信されるまで保持されます。

つまり、ユーザーがオフラインの状態でアプリケーションを開いたとしても、データが失われることはありません。

ディスク上のデータは、SDK がディスク容量を過度に使用しないよう、古くなりすぎると自動的に破棄されます。

データが Datadog にアップロードされる前は、アプリケーションのキャッシュディレクトリにクリアテキストで保存されます。このキャッシュフォルダーは [Android のアプリケーションサンドボックス][8] によって保護されているため、ほとんどのデバイスでは、このデータを他のアプリケーションから読み取ることはできません。ただし、モバイルデバイスがルート化されている場合や、誰かが Linux カーネルを改ざんした場合、保存されたデータが読み取られる可能性があります。

## 拡張機能 {#extensions}

### Timber {#timber}

既存のコードベースで Timber を使用している場合は、[専用ライブラリ][9] を使用することで、それらのログすべてを Datadog に自動的に転送できます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-logs
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/CHANGELOG.md
[3]: /ja/account_management/api-app-keys/#client-tokens
[4]: /ja/account_management/api-app-keys/#api-keys
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[6]: /ja/logs/processing/attributes_naming_convention/
[7]: /ja/getting_started/tagging/
[8]: https://source.android.com/security/app-sandbox
[9]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-timber