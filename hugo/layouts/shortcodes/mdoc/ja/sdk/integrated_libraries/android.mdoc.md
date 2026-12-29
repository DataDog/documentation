<!--
This partial contains integrated libraries content for the Android SDK.
It can be included in the Android SDK integrated libraries page or in the unified client_sdks view.
-->

このページでは、Android および Android TV アプリケーションで使用できる統合ライブラリを一覧表示しています。

## Coil {% #coil %}

アプリケーションで Coil を使用して画像を読み込む場合は、Datadog の [専用 Coil ライブラリ][1] を参照します。

## Fresco {% #fresco %}

アプリケーションで Fresco を使用して画像を読み込む場合は、Datadog の [専用 Fresco ライブラリ][2] を参照します。

## Glide {% #glide %}

アプリケーションで Glide を使用して画像を読み込む場合は、Datadog の [専用 Glide ライブラリ][3] を参照します。

## Jetpack Compose {% #jetpack-compose %}

Jetpack Compose は、Android でネイティブ UI を構築するためのツールキットです。アプリケーションで Jetpack Compose を使用している場合は、[専用の Jetpack Compose ライブラリ][7] を使用して手動で、または Datadog Gradle Plugin を使用して自動でインスツルメンテーションを行えます。これにより、従来の Android Views で利用できるものと同様の Real User Monitoring (リアルユーザーモニタリング、RUM) が有効になります。

{% alert level="info" %}
サポートされる Kotlin の最小バージョンは 1.9.23 です。
{% /alert %}

初期設定後、自動インスツルメンテーションと手動インスツルメンテーションのいずれかを選択します。

### セットアップ{% #setup %}

#### ステップ 1 - "dd-sdk-android-compose" を依存関係として宣言{% #step-1-declare-dd-sdk-android-compose-as-a-dependency %}

インスツルメンテーションを行う各モジュールに、`dd-sdk-android-compose` を依存関係として追加します。これには、アプリケーションモジュール、Jetpack Compose UI モジュール、または Jetpack Compose を使用する機能モジュールが含まれます。
Jetpack Compose のインスツルメンテーションに必要な `dd-sdk-android-compose` の最小バージョンは 2.21.0 です。

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-compose:x.x.x"
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   dependencies {
       implementation("com.datadoghq:dd-sdk-android-compose:x.x.x")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### ステップ 2 - `RumConfiguration`  でアクション追跡オプションを有効化{% #step-2-enable-actions-tracking-option-in-rumconfiguration %}

依存関係を追加した後、`RumConfiguration` で Compose アクション追跡を有効にします。このステップは、インスツルメンテーションモードに関係なく必須です。

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val rumConfig = RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build()
   Rum.enable(rumConfig)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build();
   Rum.enable(rumConfig);
   ```
{% /tab %}
{% /tabs %}

### 自動インスツルメンテーション{% #automatic-instrumentation %}

最小限のセットアップで RUM を完全にカバーするには、Jetpack Compose アプリケーションに自動でインスツルメンテーションを行えます。

[Android のセットアップセクション][13] のステップ 1 で説明したように、ビルドスクリプトで [Datadog Gradle Plugin][3] を宣言し、インスツルメンテーションを行う各モジュールに適用します。

{% alert level="info" %}
Datadog Gradle Plugin は `@Composable` 関数をスキャンし、その修飾子に Semantics タグを追加します。これらのタグにより、Datadog RUM は正しいターゲット情報を使用して Compose コンポーネント上のユーザーインタラクションを追跡できます。このプラグインは `NavHost` の使用も検出し、Jetpack Compose のナビゲーションイベントをリッスンします。
{% /alert %}

#### ステップ 1 - ビルドスクリプトで Datadog Gradle Plugin を宣言 {% #step-1-declare-the-datadog-gradle-plugin-in-your-buildscript %}

Jetpack Compose のインスツルメンテーションに必要な Datadog Gradle Plugin の最小バージョンは 1.17.0 です。

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   buildscript {
       dependencies {
           classpath "com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x"
       }
   }

   plugins {
       id 'com.datadoghq.dd-sdk-android-gradle-plugin'
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   buildscript {
       dependencies {
           classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
       }
   }

   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### ステップ 2 - インスツルメンテーションモードの選択 {% #step-2-select-the-instrumentation-mode %}

モジュールの Gradle 設定で、目的の Compose インスツルメンテーションモードを定義します。

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   datadog {
   	// Other configurations that you may set before.
   	//(...)

   	// Jetpack Compose instrumentation mode option.
   	composeInstrumentation = "AUTO"
   }
   ```

   利用可能なインスツルメンテーションモード:

   - `"AUTO"`: すべての `@Composable` 関数にインスツルメンテーションを行います。
   - `"ANNOTATION"`: `@ComposeInstrumentation` アノテーションが付いた `@Composable` 関数にのみインスツルメンテーションを行います。このアノテーションを使用して、自動インスツルメンテーションの対象範囲を定義できます。
   - `"DISABLE"`: インスツルメンテーションを完全に無効にします。
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   datadog {
     // Other configurations that you may set before.
     //(...)

     // Jetpack Compose instrumentation mode option.
     composeInstrumentation = InstrumentationMode.AUTO
   }
   ```

   利用可能なインスツルメンテーションモード:

   - `InstrumentationMode.AUTO`: すべての `@Composable` 関数にインスツルメンテーションを行います。
   - `InstrumentationMode.ANNOTATION`: `@ComposeInstrumentation` アノテーションが付いた `@Composable` 関数にのみインスツルメンテーションを行います。このアノテーションを使用して、自動インスツルメンテーションの対象範囲を定義できます。
   - `InstrumentationMode.DISABLE`: インスツルメンテーションを完全に無効にします。
{% /tab %}
{% /tabs %}

**注**: `datadog` ブロック内で `composeInstrumentation` を宣言しない場合、自動インスツルメンテーションはデフォルトで無効になります。

#### 自動インスツルメンテーションによる名前の割り当て {% #how-names-are-assigned-with-auto-instrumentation %}

自動インスツルメンテーションが有効な場合:

- **Compose ナビゲーションルート**が **ビュー名**として使用されます。
- インタラクティブな要素をラップする **直接のコンポーザブル関数の名前**が、**アクションターゲット**として使用されます。

```kotlin
@Composable
fun AppScaffold(){
    NavHost(navController = rememberNavController(), startDestination = "Home Screen"){
      composable("Home Screen"){
        HomeScreen()
      }
    }
}

@Composable
fun CustomButton(onClick: () -> Unit) {
    Button(onClick = onClick){
       Text("Welcome Button")
    }
}
```

上記の例では:

- `HomeScreen()` が読み込まれると、「Home Screen」が **ビュー名**として使用されます。
ボタンがクリックされると、- 「CustomButton」が **アクションターゲット**として使用されます。

{% img src="real_user_monitoring/android/android-auto-instrumentation-naming.png" alt="自動インスツルメンテーションのデフォルトの命名" style="width:90%;" /%}

### 手動インスツルメンテーション {% #manual-instrumentation %}

アクションとビューの追跡をさらにカスタマイズ、制御する必要がある場合は、アプリケーションに手動でインスツルメンテーションを行えます。

#### アクションの追跡{% #actions-tracking %}

特定の Jetpack Compose コンポーネントに対するユーザーの操作を追跡するには、`datadog` モディファイアを適用します。`name` 引数は、RUM イベントリストに表示されるビュー名を定義します。

```kotlin
@Composable
fun HomeScreen(){
 Column{
     Image(modifier = Modifier.datadog(name = "Welcome Image").clickable{
       // Action can be tracked if this image is clickable
     },
      // Other arguments
     )

     Text(modifier = Modifier.datadog(name = "Welcome Text").clickable{
       // Action can be tracked if this text is clickable
     },
      // Other arguments
     )
 }
}
```

上記の例では、RUM アクション追跡でインタラクティブな要素にカスタム名が使用されています。

{% img src="real_user_monitoring/android/android-actions-tracking-1.png" alt="アクション追跡におけるコンポーネント名" style="width:90%;" /%}

#### ビューの追跡{% #views-tracking %}

Jetpack Compose ナビゲーションに基づく RUM ビュー追跡を有効にするには、`NavigationViewTrackingEffect` API を呼び出し、アプリの `NavHostController` を渡します。

```kotlin
@Composable
fun AppScaffold(){
	val navController = rememberNavController()
	NavigationViewTrackingEffect(
	    navController = navController,
	    trackArguments = true,
	    destinationPredicate = AcceptAllNavDestinations()
	)
	NavHost(navController = navController,
	    // other arguments
	) {
	   // (...)
	}
}
```

## RxJava {% #rxjava %}

アプリケーションで RxJava を使用している場合は、Datadog の [専用 RxJava ライブラリ][8] を参照します。

## Picasso {% #picasso %}

Picasso を使用する場合は、Picasso によるネットワークリクエストの RUM および APM 情報を取得するために、Datadog SDK でインスツルメンテーションを行った `OkHttpClient` と併用します。

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val picasso = Picasso.Builder(context)
      .downloader(OkHttp3Downloader(okHttpClient))
      // …
      .build()
   Picasso.setSingletonInstance(picasso)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Picasso picasso = new Picasso.Builder(context)
      .downloader(new OkHttp3Downloader(okHttpClient))
      // …
      .build();
   Picasso.setSingletonInstance(picasso);
   ```
{% /tab %}
{% /tabs %}

## Retrofit {% #retrofit %}

Retrofit を使用する場合は、Retrofit によるネットワークリクエストの RUM および APM 情報を取得するために、Datadog SDK でインスツルメンテーションを行った `OkHttpClient` と併用します。

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val retrofitClient = Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build()
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Retrofit retrofitClient = new Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build();
   ```
{% /tab %}
{% /tabs %}

## SQLDelight {% #sqldelight %}

アプリケーションで SQLDelight を使用している場合は、Datadog の [専用 SQLDelight ライブラリ][4] を参照します。

## SQLite {% #sqlite %}

SQLiteOpenHelper の [生成された API ドキュメント][5] に従うと、実装が必要なのは
コンストラクター内の `DatabaseErrorHandler` -> `DatadogDatabaseErrorHandler` のみです。

これにより、データベースが破損したときにそれを検出し、該当する
RUM エラーイベントを送信します。

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   class <YourOwnSqliteOpenHelper>: SqliteOpenHelper(
                                    <Context>,
                                    <DATABASE_NAME>,
                                    <CursorFactory>,
                                    <DATABASE_VERSION>,
                                    DatadogDatabaseErrorHandler()) {
      // …

   }
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   public class <YourOwnSqliteOpenHelper> extends SqliteOpenHelper {
      public <YourOwnSqliteOpenHelper>(){
            super(<Context>,
                  <DATABASE_NAME>,
                  <CursorFactory>,
                  <DATABASE_VERSION>,
                  new DatadogDatabaseErrorHandler());
      }
   }
   ```
{% /tab %}
{% /tabs %}

## Apollo (GraphQL) {% #apollo-graphql %}

アプリケーションで Apollo (GraphQL) を使用している場合は、Datadog の [Apollo 用拡張機能付き専用ライブラリ][11] および [Android の高度なネットワーク設定][12] を参照します。

## Android TV (Leanback) {% #android-tv-leanback %}

Leanback API を使用して Android TV アプリケーションにアクションを追加する場合は、Datadog の [専用 Android TV ライブラリ][6] を参照します。

## Kotlin Coroutines {% #kotlin-coroutines %}

Kotlin Coroutines を使用する場合は、Datadog の [RUM 用拡張機能を備えた専用ライブラリ][9]と [Trace 用拡張機能][10]を参照します。

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-coil
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-fresco
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-glide
[4]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-sqldelight
[5]: https://developer.android.com/reference/android/database/sqlite/SQLiteOpenHelper
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-tv
[7]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-compose
[8]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rx
[9]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rum-coroutines
[10]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-trace-coroutines
[11]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-apollo
[12]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#apollo-graphql
[13]: /ja/real_user_monitoring/setup/install/?platform=android
