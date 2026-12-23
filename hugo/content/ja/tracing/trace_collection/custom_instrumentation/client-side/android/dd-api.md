---
aliases:
- /ja/tracing/trace_collection/custom_instrumentation/android/dd-api
code_lang: dd-api
code_lang_weight: 2
description: Datadog API を使用してコードをインストルメント化します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: ソースコード
  text: dd-sdk-android ソースコード
- link: tracing/visualization/
  tag: ドキュメント
  text: サービス、リソース、トレースの調査
title: Datadog API を使用した Android および Android TV のカスタムインストルメンテーション
type: multi-code-lang
---
Android アプリケーションから [トレース][1] を Datadog に送信するには、[Datadog の
`dd-sdk-android-trace` クライアント側 SDK][2] を使用し、次の機能を活用できます。

* アプリケーション内の操作に対してカスタム [スパン][3] を作成します。
* `context` および追加のカスタム属性を送信される各スパンに追加します。
* 自動一括送信によるネットワーク使用の最適化。

{{% otel-custom-instrumentation-lang %}}

{{% android-trace-datadog-api-waning %}}
{{% android-otel-note %}}

## セットアップ{#setup}

1. `build.gradle` ファイルでライブラリを依存関係として宣言し、Gradle 依存関係を追加します: 
   ```groovy
   dependencies {
     implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
   }
   ```
2. アプリケーションコンテキスト、追跡の同意、および
   [Datadogクライアントトークン][4]を使用してDatadog SDKを初期化します。セキュリティ上の理由から、クライアントトークンを使用する必要があります。
   Datadog SDKの設定に[Datadog APIキー][5]を使用することはできません。キーが
   AndroidアプリケーションのAPKバイトコード内でクライアント側に露出してしまうためです。クライアントトークンの設定について詳しくは、
   [クライアントトークンのドキュメント][4] を参照します: 
   {{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
              Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
            .useSite(DatadogSite.UK1)
            .build();

          Datadog.initialize(this, configuration, trackingConsent);
      }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   GDPR規制に準拠するため、SDKでは
   初期化時にトラッキング同意の値を指定する必要があります。
   トラッキング同意には、以下のいずれかの値を指定できます。
   * `TrackingConsent.PENDING`: SDK はデータの収集とバッチ処理を開始しますが、
   データ
   収集エンドポイントには送信しません。SDKは新しいトラッキング同意の値が設定されるのを待ち、
   バッチ処理されたデータに対してどうするかを決定します。
   * `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ
   収集エンドポイントに送信します。
   * `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。手動で
   ログやトレース、または
   RUM イベントを送信することはできません。

   SDKの初期化後にトラッキング同意を更新するには、以下を呼び出します。
   `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   SDKは新しい同意内容に従って動作を変更します。例えば、現在のトラッキング
   同意が `TrackingConsent.PENDING` で、それを以下のように更新した場合: 
   * `TrackingConsent.GRANTED`: SDKは、現在バッチ処理されているすべてのデータと今後のデータを直接
   データ収集エンドポイントに送信します。
   * `TrackingConsent.NOT_GRANTED`: SDKはバッチ処理されたすべてのデータを消去し、今後の
   データを収集しません。

   **注**: 初期化に必要な認証情報には、アプリケーションのバリアント名も
   必要です。バリアント名には `BuildConfig.FLAVOR` の値を使用します(バリアントがない場合は
   空の文字列を使用します)。これは、適切な ProGuard `mapping.txt` ファイルが
   ビルド時に自動的にアップロードされ、難読化が解除された RUM エラーのスタックトレースを表示できるようになるため、重要です。詳細については、
   [Androidソースマッピングファイルのアップロードガイド][7]を参照してください。

   ユーティリティメソッド`isInitialized`を使用して、SDKが適切に初期化されているかを確認します。

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   アプリケーションを作成する際、`setVerbosity`メソッドを呼び出すことで開発ログを有効にできます。
   ライブラリ内のすべての内部メッセージのうち、指定されたレベル以上の優先度を持つものが
   AndroidのLogcatに記録されます。

   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```
3. トレース機能を設定して有効化します: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder().build()
   Trace.enable(traceConfig)
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
   Trace.enable(traceConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}
4. `DatadogTracer` を設定して登録します。これは一度だけ実行すればよく、通常はアプリケーションの
   `onCreate()`メソッド内で行います。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   import com.datadog.android.trace.GlobalDatadogTracer
   import com.datadog.android.trace.DatadogTracing

   GlobalDatadogTracer.registerIfAbsent(
     DatadogTracing.newTracerBuilder()
       .build()
   )
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   import com.datadog.android.trace.GlobalDatadogTracer;
   import com.datadog.android.trace.DatadogTracing;

   GlobalDatadogTracer.registerIfAbsent(
     DatadogTracing.newTracerBuilder(Datadog.getInstance()).build()
   );
   ```
   {{% /tab %}}
   {{< /tabs >}}

5. (任意) - アプリケーションが生成する
   スパンの数に基づいてSDKの負荷を最適化するため、部分フラッシュのしきい値を設定します。ライブラリは、完了したスパンの数が
   しきい値を超えるまで待機してから、ディスクに書き込みます。この値を`1`に設定すると、各スパンは
   完了するとすぐに書き込まれます。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = DatadogTracing.newTracerBuilder()
     .withPartialFlushMinSpans(10)
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = DatadogTracing.newTracerBuilder(Datadog.getInstance())
     .withPartialFlushMinSpans(10)
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

6. 次のメソッドを使用してカスタムスパンを開始します: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME>").start();
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish();
   ```
   {{% /tab %}}
   {{< /tabs >}}
7. 同期呼び出しでスコープを使用するには: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try {
     val scope = tracer.activateSpan(span)
     scope?.use {
       // Do something ...
       // ...
       // Start a new Scope
       val childSpan = tracer.buildSpan("<SPAN_NAME2>").start()
       try {
         val innerScope = tracer.activateSpan(childSpan).use { innerScope ->
           // Do something ...
         }
       } catch (e: Throwable) {
         childSpan.logThrowable(e)
       } finally {
         childSpan.finish()
       }
     }
   } catch (e: Throwable) {
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
     DatadogScope scope = tracer.activateSpan(span);
     try {
       // Do something ...
       // ...
       // Start a new Scope
       DatadogSpan childSpan = tracer.buildSpan("<SPAN_NAME2>").start();
       try {
         DatadogScope innerScope = tracer.activateSpan(childSpan);
         try {
           // Do something ...
         }
         finally {
           innerScope.close();
         }
       } catch (Throwable e) {
         childSpan.logThrowable(e);
       } finally {
         childSpan.finish();
       }
     }
     finally {
       scope.close();
     }
   } catch (Throwable e){
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. 非同期呼び出しでスコープを使用するには: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try {
     val scope = tracer.activateSpan(span)
     scope.use {
       // Do something ...
       Thread {
         // Step 2: reactivate the Span in the worker thread
         tracer.activateSpan(span).use {
           // Do something ...
         }
       }.start()
     }
   } catch (e: Throwable) {
     span.logThrowable(e)
   } finally {
     span.finish()
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
       DatadogScope scope = tracer.activateSpan(span);
       try {
           // Do something ...
           new Thread(() ->{
               // Step 2: reactivate the Span in the worker thread
               DatadogScope scopeContinuation = tracer.activateSpan(span);
               try {
                   // Do something
               } finally {
                   scope.close();
               }
           }).start();

       } finally {
           scope.close();
       }
   } catch (Throwable e) {
         span.logThrowable(e);
   } finally {
         span.finish();
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
9. (任意) 環境間でトレースを手動で分散させるには(例: フロントエンドから
   バックエンドへ): 
   1. クライアントリクエストにトレーサーコンテキストを注入します。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   val tracedRequestBuilder = Request.Builder()
   tracer.propagate().inject<Request.Builder?>(
     span.context(),
     tracedRequestBuilder
   ) { builder, key, value ->
     builder?.addHeader(key, value)
   }
   val request = tracedRequestBuilder.build()
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME>").start();
   Request.Builder tracedRequestBuilder = new Request.Builder();
   tracer.propagate().inject(
     span.context(),
     tracedRequestBuilder,
     new Function3<Request.Builder,String,String,Unit>(){
       @Override
       public Unit invoke(Request.Builder builder, String key, String value) {
         builder.addHeader(key, value);
         return Unit.INSTANCE;
       }
     });
   Request request = tracedRequestBuilder.build();
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{< /tabs >}}
   1. サーバーコード内のヘッダーからクライアントトレーサーコンテキストを抽出します。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val extractedContext = tracer.propagate()
     .extract(request) { carrier, classifier ->
       val headers = carrier.headers.toMultimap()
         .map { it.key to it.value.joinToString(";") }
         .toMap()

       for ((key, value) in headers) classifier(key, value)
     }

   val serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").withParentContext(extractedContext).start()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpanContext extractedContext = tracer.propagate()
     .extract(request,
       new Function2<Request, Function2<? super String, ? super String, Boolean>, Unit>() {
         @Override
         public Unit invoke(
           Request carrier,
           Function2<? super String, ? super String, Boolean> classifier
         ) {
           request.headers().forEach(pair -> {
             String key = pair.component1();
             String value = pair.component2();

             classifier.invoke(key, value);
           });

           return Unit.INSTANCE;
         }
       });
   DatadogSpan serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").withParentContext(extractedContext).start();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **注**: OkHttp クライアントを使用するコードベースの場合、Datadog は
   [以下の実装](#okhttp)を提供します。

10. (任意) スパンに追加のタグを付けるには: 
    ```kotlin
    span.setTag("http.url", url)
    ```
11. (任意) スパンにエラーがあることを示すには、対応するメソッドを使用してエラーを記録します: 
    ```kotlin
    span.logThrowable(throwable)
    ```
    ```kotlin
    span.logErrorMessage(message)
    ```
12. バッチ処理の前にスパンイベントの属性を変更する必要がある場合は、
    トレース機能を有効にする際に `SpanEventMapper` の実装を提供することで実行できます: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder()
     // ...
     .setEventMapper(spanEventMapper)
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   TraceConfiguration config = new TraceConfiguration.Builder()
     // ...
     .setEventMapper(spanEventMapper)
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

## Kotlin Extensions {#kotlin-extensions}

### スパン内でのラムダの実行 {#running-a-lambda-within-a-span}

特定のラムダのパフォーマンスを監視するには、`withinSpan()`メソッドを使用できます。デフォルトでは、スパンに対して
スコープが作成されますが、`activate`
パラメータをfalseに設定することで、この動作を無効にできます。

```kotlin
import com.datadog.android.trace.withinSpan
import com.datadog.android.trace.api.span.DatadogSpan

withinSpan("<SPAN_NAME>", parentSpan, activate) {
  // Your code here
}
```

### SQLite トランザクションのトレース{#tracing-sqlite-transaction}

`SQLiteDatabase`を使用してデータをローカルに永続化している場合は、データベーストランザクションを
次のメソッドを使用してトレースできます: 

```kotlin
import com.datadog.android.trace.sqlite.transactionTraced
import android.database.sqlite.SQLiteDatabase

sqliteDatabase.transactionTraced("<SPAN_NAME>", isExclusive) { database ->
  // Your queries here
  database.insert("<TABLE_NAME>", null, contentValues)

  // Decorate the Span
  setTag("<TAG_KEY>", "<TAG_VALUE>")
}
```

これは、`core-ktx` AndroidXパッケージで提供されている`SQLiteDatabase.transaction`メソッドと同様に動作し、
スパン操作名のみを必要とします。

## インテグレーション{#integrations}

手動トレースに加え、Datadog SDKでは以下のインテグレーションを提供しています。

### OkHttp {#okhttp}

OkHttp リクエストをトレースする場合は、提供されている [Interceptor][6]( 
`dd-sdk-android-okhttp` ライブラリに含まれています)を次のように追加できます: 

1. モジュールレベルの`dd-sdk-android-okhttp`
   `build.gradle` ファイルに  ライブラリの Gradle 依存関係を追加します: 
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```
2. `OkHttpClient` に `DatadogInterceptor` を追加します: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracedHosts = listOf("example.com", "example.eu")
   val okHttpClient = OkHttpClient.Builder()
     .addInterceptor(
       DatadogInterceptor.Builder(tracedHosts)
         .setTraceSampleRate(20f)
         .build()
     )
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
   OkHttpClient okHttpClient = new OkHttpClient.Builder()
     .addInterceptor(
       new DatadogInterceptor.Builder(tracedHosts)
         .setTraceSampleRate(20f)
         .build()
     )
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

これにより、OkHttpClientで処理される各リクエスト（指定されたホストに一致するもの）の周囲にスパンが作成され、
関連するすべての情報（URL、メソッド、ステータスコード、エラー）が自動的に記録され、
トレース情報がバックエンドに伝播され、Datadog内で一元化されたトレースを取得できます。

ネットワークトレースは、調整可能なサンプリングレートでサンプリングされます。サンプリング率はデフォルトで
100%です。

インターセプターはアプリケーションレベルでリクエストを追跡します。また、ネットワークレベルに`TracingInterceptor`を追加して、
リダイレクトを追跡する場合などに、より詳しい情報を取得できます。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHosts = listOf("example.com", "example.eu")
val okHttpClient = OkHttpClient.Builder()
  .addInterceptor(
    DatadogInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .addNetworkInterceptor(
    TracingInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(100f)
      .build()
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
OkHttpClient okHttpClient = new OkHttpClient.Builder()
  .addInterceptor(
    new DatadogInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .addNetworkInterceptor(
    new TracingInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

この場合、特定のリクエストに対してアップストリームのインターセプターによって行われたトレースサンプリングの決定は、
ダウンストリームのインターセプターによって尊重されます。

OkHttpリクエストの実行方法（スレッドプールを使用）のため、リクエストスパンは、リクエストをトリガーしたスパンと
自動的にリンクされません。手動で親
スパンを`OkHttp Request.Builder`に指定できます。これには`Request.Builder.parentSpan`拡張
メソッドを次のように使用します。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val request = Request.Builder()
  .url(requestUrl)
  .parentSpan(parentSpan)
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
Request.Builder requestBuilder = new Request.Builder()
  .url(requestUrl);
Request request = OkHttpRequestExtKt
  .parentSpan(requestBuilder, parentSpan)
  .build();
```
{{% /tab %}}
{{< /tabs >}}

**注**: 

* 複数のインターセプターを使用する場合、このインターセプターを最初に呼び出す必要があります。
* Datadog の設定でカスタムトレースヘッダータイプを定義し、SDK を使用している場合は、
  `GlobalDatadogTracer` に登録されているものと同じトレースヘッダータイプが、使用する
  トレーサーにも設定されていることを確認します。

### Cronet {#cronet}

OkHttp の代わりに Cronet を使用する場合、`CronetEngine` を分散
トレース用に計測できます。

1. モジュールレベルの `build.gradle` ファイルに Gradle の依存関係を追加します:
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
   }
   ```
2. `CronetEngine.Builder` を計測します:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val cronetEngine = CronetEngine.Builder(context)
     .configureDatadogInstrumentation(
       apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
         tracedHosts = listOf("example.com", "example.eu")
       )
     )
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   CronetEngine.Builder builder = new CronetEngine.Builder(context);
   CronetEngine cronetEngine = CronetIntegrationPluginKt
     .configureDatadogInstrumentation(
       builder,
       null,
       new ApmNetworkInstrumentationConfiguration(
         Arrays.asList("example.com", "example.eu")
       )
     )
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

これにより、指定されたホストに一致し、`CronetEngine`によって処理される各リクエストの周囲にスパンが作成されます。
 関連するすべての情報(URL、メソッド、ステータスコード、エラー)が自動的に入力され、
トレース情報がバックエンドに伝播されます。

#### リダイレクトのトレース{#tracing-redirects}

デフォルトでは、トレースはアプリケーションレベルで適用されます。リダイレクトされたリクエストもトレースするには、
トレーススコープを `ALL` に設定します:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu"),
    )
    .setTraceScope(ApmNetworkTracingScope.ALL)
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    null,
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setTraceScope(ApmNetworkTracingScope.ALL)
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

#### ヘッダー伝播のみ{#header-propagation-only}

ローカルスパンを作成せずにトレースヘッダーを伝播するには、ヘッダー伝播専用モードを使用します。

**注**: このモードでは、リソース追跡が RUM の
インストゥルメンテーションによって処理されるため、RUM を有効にする必要があります。`RumNetworkInstrumentationConfiguration` を
`configureDatadogInstrumentation` 呼び出しで指定する必要があります。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    rumInstrumentationConfiguration = RumNetworkInstrumentationConfiguration(),
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu")
    ).setHeaderPropagationOnly()
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    new RumNetworkInstrumentationConfiguration(),
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setHeaderPropagationOnly()
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

#### サンプリングレート{#sampling-rate}

トレースサンプリングレートを設定するには:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu")
    ).setTraceSampleRate(20f)
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    null,
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setTraceSampleRate(20f)
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

**既知の制限事項**:
* Cronet API の制限により、リダイレクトされたリクエストに対してトレースヘッダーが伝播されません。
* 再試行は計測できません。

## バッチ収集 {#batch-collection}

すべてのスパンは、まずローカルデバイス上にバッチで保存されます。各バッチはインテークの
仕様に従います。ネットワークが利用可能になると、バッテリー残量が十分であれば、
Datadog SDK がエンドユーザーの体験に影響を与えないように、バッチが送信されます。ネットワークが利用できない場合、
アプリケーションがフォアグラウンドにある間、またはデータのアップロードに失敗した場合、バッチは
正常に送信できるまで保持されます。

つまり、ユーザーがオフラインの状態でアプリケーションを開いた場合でも、データが失われることはありません。

ディスク上のデータは、SDK が
ディスク容量を過度に使用しないよう、古くなりすぎると自動的に破棄されます。

## 初期化{#initialization}
`DatadogTracerBuilder` の以下のメソッドは、`DatadogTracer` を初期化する際に使用できます。

| メソッド                                            | 説明                                                                                                                                                                                  |
|---------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `withServiceName(<SERVICE_NAME>)	`                | `service`の値を設定します。                                                                                                                                                            |
| `withPartialFlushMinSpans(<INT>)`                 | このしきい値に達すると(`<INT>` 個のスパンがクローズされ、送信を待機している状態になると)、フラッシュ処理が開始され、保留中のクローズ済みスパンがすべて処理されてインテークに送信されます。|
| `withTag(<KEY>, <VALUE>)`                         | Tracer によって作成されたスパンに追加する `<KEY>:<VALUE>` タグのペアを設定します。                                                                                                              |
| `setBundleWithRumEnabled(true)`                   | 現在の RUM ビュー情報でスパンをエンリッチできるようにするには、`true` に設定します。これにより、RUM Explorer で特定のビューの存続期間中に生成されたすべてのスパンを確認できます。  |
| `withSampleRate(<FLOAT>)`                         | 収集するトレースの割合を定義するために、値 `0-100` を設定します。                                                                                                                          |
| `withTracingHeadersTypes(Set<TracingHeaderType>)` | Tracer によって挿入される可能性のあるトレースヘッダーのスタイルを設定します。                                                                                                                          |
| `setTraceRateLimit(<INT>)`                        | トレースのレート制限を設定します。これは、受け入れられる 1 秒あたりの最大トレース数です。                                                                                           |

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/visualization/#trace

[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace

[3]: /ja/tracing/visualization/#spans

[4]: /ja/account_management/api-app-keys/#client-tokens

[5]: /ja/account_management/api-app-keys/#api-keys

[6]: https://square.github.io/okhttp/interceptors/

[7]: /ja/error_tracking/frontend/mobile/android/?tab=us#upload-your-mapping-file