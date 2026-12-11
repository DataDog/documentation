---
aliases:
- /ja/real_user_monitoring/application_monitoring/android/error_tracking
- /ja/real_user_monitoring/mobile_and_tv_monitoring/android/error_tracking
code_lang: android
code_lang_weight: 10
description: Android アプリケーションの Error Tracking を設定して、クラッシュ、例外、アプリケーションエラーを監視します。
further_reading:
- link: /error_tracking/frontend
  tag: ドキュメント
  text: フロントエンドの Error Tracking
- link: https://github.com/DataDog/dd-sdk-android
  tag: ソースコード
  text: dd-sdk-android のソースコード
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking を開始する
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: ドキュメント
  text: Explorer で Error Tracking データを可視化する
title: Android のクラッシュレポートと Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

Android の [Error Tracking][1] は、クラッシュ、例外、エラーを自動的にキャプチャすることで、モバイルアプリの健全性を包括的に可視化します。この機能を使用すると、以下のことが可能です。

- 即時のクラッシュアラートと、バージョン、デバイス、ユーザーセグメント別のエラー率の追跡により、アプリの安定性をリアルタイムで監視します。
- 難読化を解除したスタックトレースと、問題の特定を容易にする ProGuard マッピングファイルの自動アップロードにより、問題を迅速にデバッグします。
- クラッシュしやすい機能を特定し、エラーの傾向を追跡し、修正の優先順位を付けることで、アプリの品質を向上させ、ユーザー満足度を高めます。
- 集計された Android のクラッシュダッシュボードと属性にアクセスします。
- 傾向分析を含む、難読化を解除した Android のクラッシュレポートを表示します。

Datadog Android SDK は、Android 5.0 以降 (API レベル 21) および Android TV をサポートしています。

クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][2] に表示されます。

## セットアップ {#setup}

Android SDK をまだ設定していない場合は、[アプリ内のセットアップ手順][3] に従うか、[Android セットアップドキュメント][4] を参照します。

### ステップ 1 - Android SDK を依存関係として宣言する {#step-1-declare-the-android-sdk-as-a-dependency}

[dd-sdk-android-rum][5] と [Gradle プラグイン][6] を、**アプリケーションモジュールの** `build.gradle` ファイルで依存関係として宣言します。

```groovy
buildscript {
    dependencies {
        classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
    }
}
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin")
    //(...)
}
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-rum:x.x.x" 
    //(...)
}

```

### ステップ 2 - UI でアプリケーションの詳細を指定する {#step-2-specify-application-details-in-the-ui}

1. [{{< ui >}}Errors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Browser and Mobile{{< /ui >}} > {{< ui >}}\+ New Application{{< /ui >}}][7] に移動します。
2. `android` をアプリケーションタイプとして選択し、アプリケーション名を入力して、一意の Datadog アプリケーション ID とクライアントトークンを生成します。
3. {{< ui >}}Create Application{{< /ui >}} をクリックします。



### ステップ 3 - アプリケーションコンテキストで Datadog SDK を初期化する {#step-3-initialize-the-datadog-sdk-with-application-context}

#### 初期化スニペットを更新する {#update-the-initialization-snippet}

初期化スニペットで、環境名、サービス名、およびバージョン番号を設定します。以下の例では、`APP_VARIANT_NAME` はデータを生成するアプリケーションのバリアントを指定します。詳細については、[Using Tags][10] を参照します。

初期化中に、以下で説明するように、RUM セッションのサンプリングレートや、GDPR に準拠するためのトラッキングへの同意を設定することもできます。ライブラリを初期化するための [その他の設定オプション][11] を参照します。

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

初期化の認証情報にはアプリケーションのバリアント名が必要で、`BuildConfig.FLAVOR` の値が使用されます。バリアントを使用することで、SDK はアプリケーションから報告されたエラーと、Gradle プラグインによってアップロードされたマッピングファイルを照合できます。バリアントがない場合、認証情報には空の文字列が使用されます。

Gradle プラグインは、ビルド時に適切な ProGuard `mapping.txt` ファイルを自動的にアップロードするため、難読化を解除したエラーのスタックトレースを表示できます。詳細については、[マッピングファイルのアップロード](#upload-your-mapping-file) セクションを参照します。

#### 機能を有効にしてデータ送信を開始する {#enable-the-feature-to-start-sending-data}

Android SDK でデータの送信を開始できるようにするには: 

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```

{{% /tab %}}
{{< /tabs >}}

すべてのビュー (アクティビティ、フラグメントなど) の自動追跡を有効にするには、[`ViewTrackingStrategy`][12] を参照します。

#### WebView をインストルメント化する (オプション) {#instrument-your-webviews-optional}

Android アプリケーションで WebView を使用して Web コンテンツを表示する場合、WebView をインストルメント化して、Web コンテンツ内で発生する JavaScript エラーやクラッシュを追跡できます。

WebView をインストルメント化するには: 

1. build.gradle ファイルで dd-sdk-android-webview を依存関係として宣言し、Gradle 依存関係を追加します: 

   ```groovy
   dependencies {
    implementation "com.datadoghq:dd-sdk-android-webview:<latest_version>"
   }
   ```
2. 追跡するホストのリストを指定して、特定の WebView インスタンスの WebView 追跡を有効にします: 

   ```kotlin
   WebViewTracking.enable(webView, hosts)
   ```

詳細については、[Web View Tracking][8] を参照します。

### ステップ 4 - NDK のクラッシュレポート機能を追加する {#step-4-add-ndk-crash-reporting}

Android アプリで Android NDK (Native Development Kit) を介してネイティブコード (C/C++) を使用している場合、このネイティブコードで発生するクラッシュを追跡できます。ネイティブコードは、パフォーマンスが重要な操作、画像処理、または既存の C/C++ ライブラリを再利用する場合によく使用されます。

NDK クラッシュレポートがないと、ネイティブコードでのクラッシュが Error Tracking に表示されず、アプリケーションのこの部分の問題をデバッグすることが困難になります。

NDK クラッシュレポートを有効にするには、Datadog NDK プラグインを使用します: 

1. `build.gradle` ファイルでライブラリを依存関係として宣言し、Gradle 依存関係を追加します: 

   ```kotlin
    dependencies {
        implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
        //(...)
    }
   ```
2. SDK の初期化後に NDK クラッシュ収集を有効にします: 

    ```kotlin
    NdkCrashReports.enable()
    ```

### ステップ 5 - ANR レポートを追加する {#step-5-add-anr-reporting}

「Application Not Responding」([ANR][18]) は、アプリケーションが長時間応答しない場合に発生する Android 固有のエラーです。RUM 構成に ANR レポートを追加して、これらのアプリケーションの応答性の問題を監視できます。

ANR レポートを有効にするには、RUM 構成に以下を追加します: 

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```
{{% /tab %}}
{{< /tabs >}}

ANR は SDK を通じてのみ報告されます (Logs を通じてではありません)。

**注**: クラッシュレポートに `com.datadog.android.rum.internal.anr.ANRException` が表示される場合、Datadog SDK は ANR の原因ではありません。`ANRException` は、Error Tracking で ANR を検出して表示するための SDK のメカニズムです。根本的な原因は、常にメインスレッドをブロックしているアプリケーションコードです。

#### 致命的な ANR の報告 {#reporting-fatal-anrs}
致命的な ANR はクラッシュを引き起こします。アプリケーションが応答しなくなったときに致命的な ANR が報告され、Android OS がユーザーにポップアップダイアログを表示し、ユーザーはそのポップアップからアプリの強制終了を選択します。

{{< img src="real_user_monitoring/error_tracking/rum-anr-fatal.png" alt="Error Tracking における致命的なクラッシュレポート。" >}}

- {{< ui >}}Error Tracking{{< /ui >}} ページでは、致命的な ANR は類似性に基づいてグループ化され、その結果、複数の **個別の問題** が作成されることがあります。
- デフォルトでは、Datadog は [ApplicationExitInfo API][19] (*[Android 30+][20]* 以降で利用可能) を通じて致命的な ANR を検出し、その情報は次回のアプリ起動時に読み取ることができます。
- *[Android 29][21] 以下*では、致命的な ANR を報告できません。

#### 致命的でない ANR の報告 {#reporting-non-fatal-anrs}
致命的でない ANR は、アプリケーションの終了 (クラッシュ) につながる場合とつながらない場合があります。

{{< img src="real_user_monitoring/error_tracking/rum-anr-non-fatal.png" alt="Error Tracking における致命的でないクラッシュレポート。" >}}

- {{< ui >}}Error Tracking{{< /ui >}} ページでは、致命的でない ANR はノイズが多いため、**1 つ**の問題にグループ化されます。
- デフォルトでは、*Android 30+* における致命的でない ANR の報告は、致命的な ANR に比べてノイズが多くなるため **無効** になっています。しかし、*Android 29* 以下では、これらのバージョンで致命的な ANR を報告できないため、致命的でない ANR の報告はデフォルトで **有効**になっています。

どの Android バージョンでも、SDK の初期化時に `trackNonFatalAnrs` を `true` または `false` に設定することで、致命的でない ANR の報告に関するデフォルト設定を上書きできます。


###  ステップ 6 - 難読化を解除したスタックトレースの取得{#step-6-get-deobfuscated-stack-traces}

Android アプリを本番環境向けにビルドする際、アプリのサイズを削減し知的財産を保護するために、通常、コードは ProGuard または R8 を使用して難読化されます。この難読化により、クラッシュレポートのスタックトレースが読み取れなくなり、`com.example.MyClass.myMethod()` の代わりに `a.b.c()` のような意味のないクラス名やメソッド名が表示されます。

デバッグのためにこれらのスタックトレースを読み取れるようにするには、マッピングファイルを Datadog にアップロードする必要があります。これらのファイルには難読化されたコードと元のコードの対応関係が含まれており、Datadog はエラーレポート内のスタックトレースの難読化を自動的に解除できます。

#### 仕組み {#how-it-works}

Datadog は各ビルドに対して生成される一意のビルド ID を使用して、スタックトレースを正しいマッピングファイルと自動的に照合します。これにより、以下が保証されます。

- スタックトレースは、アップロード時期に関係なく、常に正しいマッピングファイルで難読化解除されます。
- プリプロダクションビルドまたはプロダクションビルド中にマッピングファイルをアップロードできます。
- このプロセスは、異なるビルドバリアントや環境間でシームレスに機能します。

照合方法は、使用している [Android Gradle plugin][22] のバージョンによって異なります: 

- **バージョン 1.13.0 以降**: `build_id` フィールドを使用します(Datadog Android SDK 2.8.0 以降が必要です)。
- **古いバージョン**: `service`、`version`、`variant` フィールドの組み合わせを使用します。

#### マッピングファイルのアップロード{#upload-your-mapping-file}

Android Gradle プラグインはマッピングファイルのアップロードを自動化します。設定後、アプリをビルドすると、プラグインは各ビルドバリアントに適した ProGuard/R8 マッピングファイルを自動的にアップロードします。

**注**: バージョンが変更されていない場合、マッピングファイルを再アップロードしても既存のファイルは上書きされません。ファイルサイズの制限やその他の制約については、[制限](#limitations)セクションを参照してください。

#### アップロードタスクの実行{#run-the-upload-tasks}

プラグインの設定後、Gradle タスクを実行して、ProGuard/R8 マッピングファイルと NDK シンボルファイルを Datadog にアップロードします: 

```bash
./gradlew uploadMappingRelease
./gradlew uploadNdkSymbolFilesRelease
```

個々のエラーについて、関連するスタックトレースの各フレームのファイルパス、行番号、およびコードスニペットにアクセスできます。

{{< tabs >}}
{{% tab "US" %}}

1. 以下のコードスニペットを使用して、[Android Gradle Plugin][22] を Gradle プロジェクトに追加します。

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [専用の Datadog API キーを作成][23]し、`DD_API_KEY` または `DATADOG_API_KEY` という名前の環境変数としてエクスポートします。あるいは、タスクプロパティとして渡すか、プロジェクトのルートに `datadog-ci.json` ファイルがある場合は、そのファイル内の `apiKey` プロパティから取得することもできます。
3. 必要に応じて、`build.gradle` スクリプトでプラグインを設定し、ファイルを EU リージョンにアップロードします: 
   
   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 難読化された APK のビルド後に、アップロードタスクを実行します: 
    
   ```bash
   ./gradlew uploadMappingRelease
   ```

5. ネイティブコードを実行している場合は、NDK シンボルアップロードタスクを実行します: 
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**注**: プロジェクトで追加のフレーバーを使用している場合、プラグインは難読化が有効な各バリアントに対してアップロードタスクを提供します。この場合、適切なバリアント名で Android SDK を初期化します(必要な API はバージョン `1.8.0` 以降で利用できます)。

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "EU" %}}
1. 以下のコードスニペットを使用して、[Android Gradle Plugin][22] を Gradle プロジェクトに追加します。

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [専用の Datadog API キーを作成][23]し、`DD_API_KEY` または `DATADOG_API_KEY` という名前の環境変数としてエクスポートします。あるいは、タスクプロパティとして渡すか、プロジェクトのルートに `datadog-ci.json` ファイルがある場合は、そのファイルの `apiKey` プロパティから取得することもできます。
3. アプリの `build.gradle` スクリプトファイルに以下のスニペットを追加して、プラグインが EU リージョンを使用するように設定します: 

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 難読化された APK のビルド後に、アップロードタスクを実行します: 
   
   ```bash
   ./gradlew uploadMappingRelease
   ```
   
5. ネイティブコードを実行している場合は、NDK シンボルアップロードタスクを実行します: 
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**注**: プロジェクトで追加のフレーバーを使用している場合、プラグインは難読化が有効な各バリアントに対してアップロードタスクを提供します。この場合、適切なバリアント名で Android SDK を初期化します(必要な API はバージョン `1.8.0` 以降で利用できます)。

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

#### アップロードされたマッピングファイルの一覧 {#list-uploaded-mapping-files}

アップロードされたすべてのシンボルを表示するには、[[RUM Debug Symbols][24]](RUM デバッグシンボル) ページを参照します。

## Advanced Error Tracking の高度な機能{#advanced-error-tracking-features}

{{% collapse-content title="追跡同意の設定(GDPR(一般データ保護規則)への準拠)" level="h3" expanded=false id="set-tracking-consent" %}}

GDPR に準拠するため、SDK の初期化時には追跡同意の値が必要です。

追跡同意には、以下のいずれかの値を指定できます。

- `TrackingConsent.PENDING`: (デフォルト) SDK はデータの収集とバッチ処理を開始しますが、
 収集エンドポイントには送信しません。SDKは、バッチ処理されたデータの取り扱いを決定するために、新しい追跡同意の値を待機します。
- `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。手動でログ、トレース、イベントを送信することはできません。

SDK の初期化後に **追跡同意を更新**するには、`Datadog.setTrackingConsent(<NEW CONSENT>)` を呼び出します。SDK は新しい同意に基づいて動作を変更します。例えば、現在の追跡同意が `TrackingConsent.PENDING` で、次のいずれかに更新した場合: 

- `TrackingConsent.GRANTED`: SDK は、現在バッチ処理されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
- `TrackingConsent.NOT_GRANTED`: SDK は、バッチ処理されているすべてのデータを消去し、今後のデータは収集しません。

{{% /collapse-content %}}

{{% collapse-content title="セッションサンプリングレート" level="h3" expanded=false id="sample-session-rates" %}}

アプリケーションが Datadog に送信するデータを制御するには、[RUM を初期化する][11]際にセッションのサンプリングレートを指定できます。サンプリングレートは 0 から 100 までの割合です。デフォルトでは、`sessionSamplingRate` は 100(すべてのセッションを保持)に設定されています。

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
        // Here 75% of the RUM sessions are sent to Datadog
        .setSessionSampleRate(75.0f)
        .build()
Rum.enable(rumConfig)
```

{{% /collapse-content %}}

{{% collapse-content title="ネットワークイベント追跡用インターセプターの初期化" level="h3" expanded=false id="interceptor" %}}

ネットワークインターセプターは HTTP リクエストとレスポンスを自動的に追跡し、ネットワークの問題をアプリのクラッシュやユーザーエクスペリエンスの問題と関連付けるのに役立つネットワークエラー、タイムアウト、パフォーマンスの問題をキャプチャします。ネットワークイベントを追跡するためのインターセプターを初期化するには: 

1. 分散トレーシングを行うには、[Trace 機能を追加して有効にします][13]。
2. モジュールレベルの `build.gradle` ファイルに、`dd-sdk-android-okhttp` ライブラリの Gradle 依存関係を追加します: 

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

3. OkHttp リクエストをリソースとして追跡するには、提供されている[インターセプター][14]を追加します: 

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHostsWithHeaderType = mapOf(
    "example.com" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT),
    "example.eu" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT))
val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}

{{% tab "Java" %}}

```java
Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
Set<TracingHeaderType> datadogAndW3HeadersTypes = new HashSet<>(Arrays.asList(TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
tracedHostsWithHeaderType.put("example.com", datadogAndW3HeadersTypes);
tracedHostsWithHeaderType.put("example.eu", datadogAndW3HeadersTypes);
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

4. OkHttp リクエストの RUM リソースとスパンを自動的に作成するには、`DatadogInterceptor` をインターセプターとして使用します。
   - これにより、`OkHttpClient` によって処理された各リクエストがリソースとして記録され、関連するすべての情報(URL、メソッド、ステータスコード、エラー)が自動的に設定されます。ビューがアクティブなときに開始されたネットワークリクエストのみが追跡されます。アプリケーションがバックグラウンドにあるときにリクエストを追跡するには、[手動でビューを作成][15]します。
      
5. ネットワークのリダイレクトや再試行を監視するには、`DatadogInterceptor` を[ネットワークインターセプター][16]として使用できます:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val okHttpClient = OkHttpClient.Builder()
    .addNetworkInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addNetworkInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

**注**: 
- スパンのみを使用し、RUM リソースを使用しない場合は、上記のように `DatadogInterceptor` の代わりに `TracingInterceptor` を使用できます。
- 複数のインターセプターを使用する場合は、`DatadogInterceptor` を最初に追加します。

また、`OkHttpClient` の `EventListener` を追加して、サードパーティプロバイダーとネットワークリクエストの[リソースタイミングを自動的に追跡][17]することもできます。

{{% /collapse-content %}}

{{% collapse-content title="バックグラウンドイベントの追跡" level="h3" expanded=false id="track-background-events" %}}

アプリケーションがバックグラウンドにある場合（アクティブなビューがない場合など）でも、クラッシュやネットワークリクエストなどのイベントを追跡できます。

設定時に以下のスニペットを追加します。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{< /tabs >}}
<div class="alert alert-info"><p>バックグラウンドイベントを追跡するとセッション数が増加する可能性があり、請求に影響を与える場合があります。ご不明な点がある場合は、<a href="https://docs.datadoghq.com/help/">Datadog サポートにお問い合わせください。</a></p>
</div>

{{% /collapse-content %}}

{{% collapse-content title="デバイスがオフラインの時のデータ送信" level="h3" expanded=false id="sending-data-device-offline" %}}

Android SDK は、ユーザーのデバイスがオフラインのときでもデータの可用性を確保します。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少ない場合は、すべてのイベントがまずローカルデバイスにバッチで保存されます。

各バッチは、取り込み仕様に従います。バッチは、ネットワークが利用可能になり、Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないだけのバッテリー残量が確保されると送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードが失敗した場合、バッチは正常に送信されるまで保持されます。
 
つまり、ユーザーがオフライン中にアプリケーションを開いた場合でも、データが失われることはありません。SDKがディスク容量を過度に使用しないように、ディスク上のデータは古くなると自動的に破棄されます。

{{% /collapse-content %}}

{{% collapse-content title="プラグインの構成オプション" level="h3" expanded=false id="plugin-config-options" %}}

プラグイン拡張機能を通じて構成できるプラグインプロパティがいくつかあります。複数のバリアントを使用している場合は、バリアント内の特定のフレーバーに対してプロパティ値を設定できます。

たとえば、`fooBarRelease` バリアントの場合、次の構成を使用できます。

```kotlin
datadog {
    foo {
        versionName = "foo"
    }
    bar {
        versionName = "bar"
    }
    fooBar {
        versionName = "fooBar"
    }
}
```

このバリアントのタスク構成は、以下の順序で提供される 3 つすべてのフレーバー構成からマージされます。

1. `bar`
2. `foo`
3. `fooBar`

これにより、`versionName` プロパティの最終値が `fooBar` として解決されます。

| プロパティ名              | 説明                                                                                                                                                                                               |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `versionName`              | アプリケーションのバージョン名(デフォルトでは、`build.gradle` スクリプトの `android` ブロックで宣言されたバージョン)。                                                                                                              |
| `serviceName`              | アプリケーションのサービス名(デフォルトでは、`build.gradle` スクリプトの `android` ブロックで宣言されたアプリケーションのパッケージ名)。                                                                                                                         |
| `site`                     | データをアップロードする Datadog サイト(US1、US3、US5、EU1、US1_FED、US2_FED、AP1、AP2、または UK1)。                                                                                                                                      |
| `remoteRepositoryUrl`      | ソースコードがデプロイされたリモートリポジトリの URL。これが指定されていない場合、この値はタスク実行時に Git の設定から取得されます。                    |
| `checkProjectDependencies` | このプロパティは、Datadog Android SDK が依存関係に含まれているかどうかをプラグインがチェックするかどうかを制御します。含まれていない場合、`none` ではチェックを無視し、`warn` では警告をログに記録し、`fail` ではエラーによりビルドを失敗させます(デフォルト)。|

{{% /collapse-content %}}

{{% collapse-content title="CI/CDパイプラインとの統合" level="h3" expanded=false id="plugin-config-options" %}}

デフォルトでは、アップロードマッピングタスクはビルドグラフ内の他のタスクから独立しています。マッピングをアップロードする必要がある場合は、タスクを手動で実行します。

このタスクを CI/CD パイプラインで実行し、そのタスクをビルドグラフの一部にする必要がある場合は、マッピングファイルの生成後にアップロードタスクが実行されるように設定できます。

例:

```kotlin
tasks["minify${variant}WithR8"].finalizedBy { tasks["uploadMapping${variant}"] }
```
{{% /collapse-content %}}

## 制限事項{#limitations}

### ファイルサイズ{#file-sizing}
[マッピングファイル](#upload-your-mapping-file)のサイズは、それぞれ**800 MB**までに制限されています。プロジェクトのマッピングファイルがこれより大きい場合は、次のいずれかの方法でファイルサイズを削減します。

- `mappingFileTrimIndents` オプションを `true` に設定します。これにより、ファイルサイズが平均で 5% 削減されます。
- `mappingFilePackagesAliases` のマップを設定します: これにより、パッケージ名が短いエイリアスに置き換えられます。**注**: Datadog のスタックトレースでは元のパッケージ名の代わりに同じエイリアスが使用されるため、このオプションはサードパーティの依存関係に使用することをお勧めします。

```kotlin
datadog {
    mappingFileTrimIndents = true
    mappingFilePackageAliases = mapOf(
        "kotlinx.coroutines" to "kx.cor",
        "com.google.android.material" to "material",
        "com.google.gson" to "gson",
        "com.squareup.picasso" to "picasso"
    )
}
```

マッピングファイルがまだ大きすぎる場合は、`dd-compress-mapping-file` Gradle プロパティを設定して、アップロード前に圧縮します(Datadog Android Gradle プラグイン 1.30.0 以降が必要です)。その場合、800 MB の制限は圧縮後のファイルに適用され、解凍後のファイルサイズは **2 GB** 未満である必要があります。

`gradle.properties`でプロパティを設定します:

```properties
dd-compress-mapping-file=true
```

または、アップロードタスクの実行時にコマンドラインで設定します:

```bash
./gradlew uploadMappingRelease -Pdd-compress-mapping-file
```

### 収集{#collection}
Android の RUM Crash Reporting の動作を確認する際は、以下を考慮してください。

- クラッシュは、SDK が初期化された後にのみ検出されます。そのため、アプリケーションの `onCreate` メソッド内で、できるだけ早く SDK を初期化することをお勧めします。
- RUM クラッシュは、RUM ビューに紐付ける必要があります。ビューが表示される前(通常は `onResume` 状態の Activity または Fragment)、またはエンドユーザーがアプリから離れてアプリがバックグラウンドに移された後にクラッシュが発生した場合、そのクラッシュは報告・収集されません。これを軽減するには、`RumConfiguration` ビルダーで `trackBackgroundEvents()` [メソッド][25]を使用します。
- サンプリングされたセッションで発生したクラッシュのみが保持されます。[セッションサンプリングレートが 100% でない][24]場合、一部のクラッシュは報告されません。

## 実装をテストする {#test-your-implementation}

Android の Crash Reporting と Error Tracking の設定を確認するには、アプリケーションでクラッシュを発生させ、Datadog にエラーが表示されることを確認する必要があります。

実装をテストするには:

1. Android エミュレーターまたは実機でアプリケーションを実行します。
2. エラーやクラッシュを引き起こすコードを実行します。例:

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. クラッシュが発生した後、アプリケーションを再起動し、Android SDK が[{{< ui >}}Error Tracking{{< /ui >}}][2]にクラッシュレポートをアップロードするまで待ちます。

## Kotlin extensions {#kotlin-extensions}

### `Closeable` 拡張機能 {#closeable-extension}

`Closeable` インスタンスの使用状況は、`useMonitored` メソッドを使用して監視できます。このメソッドはエラーを Datadog に報告し、その後リソースを閉じます:

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

### ローカルアセットをリソースとして追跡する {#track-local-assets-as-resources}

`getAssetAsRumResource`拡張メソッドを使用して、アセットへのアクセスを追跡できます:

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

ローカルリソースの使用状況は、`getRawResAsRumResource`拡張メソッドを使用して追跡できます:

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/error_tracking/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: https://app.datadoghq.com/rum/application/create
[4]: /ja/real_user_monitoring/setup/install/?platform=android
[5]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://app.datadoghq.com/error-tracking/settings/setup/client
[8]: /ja/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[9]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[10]: /ja/getting_started/tagging/using_tags/
[11]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[12]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[13]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/
[14]: https://square.github.io/okhttp/features/interceptors/
[15]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[16]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[17]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests
[18]: https://developer.android.com/topic/performance/vitals/anr
[19]: https://developer.android.com/reference/android/app/ApplicationExitInfo
[20]: https://developer.android.com/tools/releases/platforms#11
[21]: https://developer.android.com/tools/releases/platforms#10
[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
[24]: https://app.datadoghq.com/source-code/setup/rum
[25]: /ja/real_user_monitoring/setup/install/?platform=android