<!--
This partial contains setup instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Android SDK を使用して Android アプリケーションをインスツルメントする方法について説明します。

Android SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Session Replay][3]、[Product Analytics][4] をサポートしています。Android 6.0 以降 (API レベル 23) で動作し、Android TV、Android Automotive OS、Amazon Fire OS を含む Android エコシステムおよび Android ベースのオペレーティングシステムをサポートしています。

## セットアップ {% #setup %}

**セットアップ方法を選択します:**

- **[Agentic Onboarding (プレビュー版)][5]**: AI コーディングエージェント (Cursor、Claude Code) を使用し、1 つのプロンプトでアプリケーションを自動的にインスツルメントします。エージェントがプロジェクト構造を検出し、RUM SDK を自動的に構成します。
- **手動セットアップ** (以下): 手順に従って、SDK を手動で追加および構成します。

### 手動セットアップ {% #manual-setup %}

{% stepper level="h4" %}

{% step title="依存関係の追加" %}
[dd-sdk-android-rum][6] と [Gradle プラグイン][7] を、**アプリケーションモジュールの** `build.gradle` ファイルで依存関係として宣言します。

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
{% /step %}

{% step title="SDK の初期化" %}

初期化スニペットで、環境名、サービス名、バージョン番号を設定します。以下の例では、`APP_VARIANT_NAME` はデータを生成するアプリケーションのバリアントを指定します。詳細については、[タグの使用][8]を参照してください。

アプリケーションの新しいバージョンをデプロイせずに Datadog から SDK の設定を更新するには、`setRemoteConfigurationId()` を使用して RUM アプリケーションのリモート構成 ID を追加します。詳細については、[RUM Remote Configuration][9] を参照します。ライブラリを初期化するための[その他の構成オプション][10]を参照します。

{% site-region region="us" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
            clientToken = "<CLIENT_TOKEN>",
            env = "<ENV_NAME>",
            variant = "<APP_VARIANT_NAME>"
        )
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.EU1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.EU1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US3)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US3)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US5)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US5)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US1_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US1_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US2_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US2_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP2)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP2)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.UK1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.UK1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

初期化認証情報にはアプリケーションのバリアント名が必要で、`BuildConfig.FLAVOR` の値を使用します。バリアントを使用すると、SDK はアプリケーションから報告されたエラーを、Gradle プラグインによってアップロードされたマッピングファイルと照合できます。バリアントがない場合、認証情報には空の文字列が使用されます。

Gradle プラグインは、ビルド時に適切な ProGuard `mapping.txt` ファイルを自動的にアップロードするため、難読化が解除されたエラーのスタックトレースを確認できます。詳細については、[デバッグシンボルのアップロード][11]を参照します。

`setSessionSampleRate` を使用してセッションのサンプリングレートを調整できますが、Datadog では保持するデータ量を制御するために[保持フィルター][13]を使用することを推奨しています。詳細については、[セッションの管理][14]を参照してください。

{% /step %}

{% step title="トラッキング同意の設定 (GDPR コンプライアンス)" %}

GDPR 規制を遵守するため、SDK は初期化時にトラッキング同意の値を必要とします。

トラッキング同意には、以下のいずれかの値を指定できます。

- `TrackingConsent.PENDING`: (デフォルト) SDK はデータの収集とバッチ処理を開始しますが、データを
 収集エンドポイントには送信しません。SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキング同意値を待ちます。
- `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。ログ、トレース、イベントを手動で送信することはできません。

SDK の初期化後に**トラッキング同意を更新**するには、`Datadog.setTrackingConsent(<NEW CONSENT>)` を呼び出します。SDK は、新しい同意内容に基づいて動作を変更します。例えば、現在のトラッキング同意が `TrackingConsent.PENDING` で、それを以下のように更新する場合:

- `TrackingConsent.GRANTED`: SDK は、現在バッチ処理されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はバッチ処理されたすべてのデータを消去し、今後のデータも収集しません。
{% /step %}

{% step title="データ送信を開始するための RUM の有効化" %}

RUM データの送信を開始するには、[Datadog RUM モジュールを有効にする][12]を参照します。
{% /step %}

{% /stepper %}

## デバイスがオフラインのときのデータ送信 {% #sending-data-when-device-is-offline %}

Android SDK は、ユーザーのデバイスがオフラインのときでもデータを利用可能な状態に保ちます。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少なすぎる場合は、すべてのイベントがまずローカルデバイスにバッチとして保存されます。

各バッチはインテーク仕様に従います。バッチはネットワークが利用可能になり、かつ Datadog SDK がエンドユーザーの体験に影響を与えない程度にバッテリー残量が十分にあるときに送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードが失敗した場合、そのバッチは正常に送信できるようになるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。SDK がディスク容量を過度に使用しないように、ディスク上のデータは古くなりすぎると自動的に破棄されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/android
[3]: /ja/session_replay/mobile/
[4]: /ja/product_analytics/
[5]: /ja/agentic_onboarding/?tab=realusermonitoring
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[7]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[8]: /ja/getting_started/tagging/using_tags/#rum--session-replay
[9]: /ja/real_user_monitoring/remote_configuration/
[10]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[11]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[12]: /ja/real_user_monitoring/setup/enable_rum/?platform=android
[13]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
