---
aliases:
- /ja/tracing/setup_overview/setup/android
- /ja/tracing/setup/android
- /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/android
code_lang: android
code_lang_weight: 80
description: Androidアプリケーションからトレースを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: ソースコード
  text: dd-sdk-android ソースコード
- link: tracing/visualization/
  tag: ドキュメント
  text: サービス、リソース、トレースを探索
title: Android アプリケーションのトレース
type: multi-code-lang
---
[Datadog の `dd-sdk-android-trace` クライアント側 SDK][2]を使用して Android アプリケーションから Datadog に[トレース][1]を送信し、以下の機能を活用します。

* アプリケーション内の操作に対してカスタム[スパン][3]を作成します。
* 送信される各スパンに`context`と追加のカスタム属性を付与します。
* 自動一括送信によるネットワーク使用の最適化。

{{% android-trace-datadog-api-waning %}}
{{% android-otel-note %}}

## セットアップ {#setup}

1. `build.gradle` ファイルでライブラリを依存関係として宣言し、Gradle の依存関係を追加します: 
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
   }
   ```
2. アプリケーションコンテキスト、追跡への同意、[Datadog クライアントトークン][4]を使用して Datadog SDK を初期化します。セキュリティ上の理由からクライアントトークンを使用する必要があります。[Datadog API キー][5]は Android アプリケーションの APK バイトコード内でクライアント側に公開されるため、Datadog SDK の設定には使用できません。クライアントトークンの設定について詳しくは、[クライアントトークンのドキュメント][4]を参照します: 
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

   GDPR規則に準拠するため、SDKでは追跡への同意の値を
   初期化時に指定する必要があります。
   追跡同意には、次のいずれかの値を指定できます。

   * `TrackingConsent.PENDING`：SDKはデータの収集とバッチ処理を開始しますが、
     データ
     収集エンドポイントには送信しません。SDKは、追跡への同意の新しい値に応じて、
     バッチ処理されたデータをどう扱うか決定するまで待機します。
   * `TrackingConsent.GRANTED`：SDKはデータの収集を開始し、データ収集
     エンドポイントに送信します。
   * `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。手動で
     ログ、トレース、
     RUMイベントを送信することもできません。

   SDK の初期化後に追跡への同意を更新するには、次を呼び出します: 
   `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   SDKは新しい同意に従って動作を変更します。例えば、現在の追跡への
   同意が `TrackingConsent.PENDING` で、それを次の値に更新した場合: 

   * `TrackingConsent.GRANTED`: SDK は現在バッチ処理されているすべてのデータと今後のデータを、
     データ収集エンドポイントに直接送信します。
   * `TrackingConsent.NOT_GRANTED`：SDKはバッチ処理されたすべてのデータを消去し、今後の
     データを一切収集しません。

   **注**: 初期化に必要な認証情報には、アプリケーションのバリアント名も
   必要であり、`BuildConfig.FLAVOR` の値(バリアントを使用していない場合は空の文字列)を使用する必要が
   あります。これは、適切なProGuard `mapping.txt`ファイルを
   ビルド時に自動的にアップロードし、難読化が解除されたRUMエラーのスタックトレースを表示できるようにするために重要です。詳細については、
   [Androidソースマッピングファイルのアップロードガイド][7]を参照してください。

   SDK が正しく初期化されているかを確認するには、ユーティリティメソッド `isInitialized` を使用します: 

   ```kotlin
   if (Datadog.isInitialized()) {
     // your code here
   }
   ```

   アプリケーションを作成する際、`setVerbosity`メソッドを呼び出すことで開発ログを有効にできます。
   ライブラリ内で優先度が指定レベル以上のすべての内部メッセージは、
   Android の Logcat に記録されます: 

   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```
3. トレース機能を設定して有効にします: 
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder().build()
   Trace.enable(traceConfig)
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   TraceConfiguration traceConfig = new TraceConfiguration.Builder().build();
   Trace.enable(traceConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}
4. `DatadogTracer`を設定および登録します。アプリケーションの `onCreate()` メソッド内で行うのが一般的で、設定と登録は 1 回だけで済みます: 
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
       DatadogTracing.newTracerBuilder(Datadog.getInstance())
           .build()
   );
   ```
   {{% /tab %}}
   {{< /tabs >}}
5. (オプション) アプリケーションが生成するスパンの数に応じて SDK の処理負荷を最適化するため、部分フラッシュのしきい値を設定します。ライブラリは、完了したスパンの数がしきい値を超えるまで待機してから、それらをディスクに書き込みます。この値を`1`に設定すると、各スパンは完了次第すぐに書き込まれます。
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
               } finally {
                   innerScope.close();
               }
           } catch (Throwable e) {
               childSpan.logThrowable(e);
           } finally {
               childSpan.finish();
           }
       } finally {
           scope.close();
       }
   } catch (Throwable e) {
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
           new Thread(() -> {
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
   } catch (Throwable e){
       span.logThrowable(e);
   } finally {
       span.finish();
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

9. (オプション) 環境間でのトレースの手動分散(例: フロントエンドからバックエンドへ): 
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
       }
   );
   Request request = tracedRequestBuilder.build();
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{< /tabs >}}
   1. サーバーコード内のヘッダーからクライアントのトレーサーコンテキストを抽出します。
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

   **注**: OkHttp クライアントを使用するコードベースの場合、Datadog は [以下の実装](#okhttp)を提供します。

10. (オプション) スパンに追加のタグを付けるには: 
    ```kotlin
    span.setTag("http.url", url)
    ```
11. (オプション) スパンをエラーがあるものとしてマークするには、対応するメソッドでエラーを記録します: 
    ```kotlin
    span.logThrowable(throwable)
    ```
    ```kotlin
    span.logErrorMessage(message)
    ```
12. バッチ処理前に Span イベントの属性を変更する必要がある場合は、トレース機能を有効にするときに `SpanEventMapper` の実装を指定します: 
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

特定のラムダのパフォーマンスを監視するには、`withinSpan()`メソッドを使用できます。デフォルトではスパンのスコープが作成されますが、`activate` パラメータを false に設定すると、この動作を無効にできます。

```kotlin
import com.datadog.android.trace.withinSpan
import com.datadog.android.trace.api.span.DatadogSpan

withinSpan("<SPAN_NAME>", parentSpan, activate) {
   // Your code here
}
```

### SQLite トランザクションのトレース {#tracing-sqlite-transaction}

`SQLiteDatabase`を使用してデータをローカルに永続化している場合は、次のメソッドでデータベーストランザクションをトレースできます: 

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
これは`core-ktx` AndroidXパッケージで提供されている`SQLiteDatabase.transaction`メソッドと同様に動作し、スパン操作名のみが必要です。

## 統合{#integrations}

手動トレースに加えて、Datadog SDKは以下の統合を提供します。

### OkHttp {#okhttp}

OkHttp リクエストをトレースする場合は、提供されている [Interceptor][6](`dd-sdk-android-okhttp` ライブラリにあります)を次のように追加します: 

1. モジュールレベルの `build.gradle` ファイルに `dd-sdk-android-okhttp` ライブラリの Gradle 依存関係を追加します: 
   ```groovy
   dependencies {
     implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```
2. `OkHttpClient`に`DatadogInterceptor`を追加します。各ホストエントリには、通常のホスト名(例: `"example.com"`)または単一の `*` を含むワイルドカードパターン(例: `"*.example.com"`)を指定できます。ワイルドカードは登録可能なドメインのサブドメインにのみ一致するため、`"*.com"`のようなパターンは拒否されます。
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracedHosts = listOf("example.com", "example.eu", "*.example.eu")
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
   List<String> tracedHosts = Arrays.asList("example.com", "example.eu", "*.example.eu");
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

これにより、OkHttpClient が処理する各リクエスト(指定されたホストに一致するもの)にスパンが作成され、関連情報(URL、メソッド、ステータスコード、エラー)が自動的に設定され、トレース情報がバックエンドに伝播して Datadog 内で統合されたトレースを取得できます。

ネットワークトレースは、調整可能なサンプリングレートでサンプリングされます。デフォルトでは100%のサンプリングが適用されます。

インターセプターは、アプリケーションレベルでリクエストを追跡します。ネットワークレベルで `TracingInterceptor` を追加して、リダイレクトの追跡時など、より詳細な情報を取得することもできます。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHosts = listOf("example.com", "example.eu", "*.example.eu")
val okHttpClient =  OkHttpClient.Builder()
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
List<String> tracedHosts = Arrays.asList("example.com", "example.eu", "*.example.eu");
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

この場合、特定のリクエストに対してアップストリームのインターセプターが行ったトレースサンプリングの決定は、ダウンストリームのインターセプターによって尊重されます。

OkHttp リクエストはスレッドプールを使用して実行されるため、リクエストのスパンは、そのリクエストを開始したスパンに自動的にはリンクされません。次のように `Request.Builder.parentSpan` 拡張メソッドを使用して、`OkHttp Request.Builder` に親スパンを手動で指定できます: 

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
* 複数のインターセプターを使用する場合は、このインターセプターを最初に呼び出す必要があります。
* Datadog 設定でカスタムトレースヘッダータイプを定義し、`GlobalDatadogTracer` に登録された SDK を使用している場合は、使用中の SDK にも同じトレースヘッダータイプが設定されていることを確認してください。

### Cronet {#cronet}

OkHttp の代わりに Cronet を使用している場合は、分散トレース用に `CronetEngine` をインスツルメントできます。

1. モジュールレベルの `build.gradle` ファイルに Gradle 依存関係を追加します。
   ```groovy
   dependencies {
     implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
   }
   ```
2. `CronetEngine.Builder` をインスツルメントします。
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

これにより、指定されたホストに一致し、`CronetEngine` によって処理される各リクエストに対してスパンが作成されます。関連するすべての情報(URL、メソッド、ステータスコード、エラー)が自動的に入力され、トレース情報がバックエンドに伝播されます。

#### リダイレクトのトレース {#tracing-redirects}

デフォルトでは、トレーシングはアプリケーションレベルで適用されます。リダイレクトされたリクエストもトレースするには、トレーススコープを `ALL` に設定します。

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu")
    ).setTraceScope(ApmNetworkTracingScope.ALL)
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

#### ヘッダー伝播のみ {#header-propagation-only}

ローカルスパンを作成せずにトレースヘッダーを伝播するには、ヘッダー伝播専用モードを使用します。

**注**: このモードでは RUM を有効にする必要があります。リソーストラッキングは RUM のインスツルメンテーションによって処理されるためです。`configureDatadogInstrumentation` 呼び出しで `RumNetworkInstrumentationConfiguration` を指定する必要があります。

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

#### サンプリングレート {#sampling-rate}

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
* Cronet API の制限により、リダイレクトされたリクエストに対してトレースヘッダーは伝播されません。
* リトライをインスツルメントすることはできません。

## バッチ収集 {#batch-collection}

すべてのスパンは、まずローカルデバイスにバッチで保存されます。各バッチはインテーク仕様に従います。ネットワークが利用可能で、Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないようバッテリー残量が十分にある場合に送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードが失敗した場合、バッチは正常に送信されるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。

ディスク上のデータは、SDK がディスク容量を過度に使用しないよう、古くなりすぎると自動的に破棄されます。

## 初期化 {#initialization}
`DatadogTracer` を初期化する際には、`DatadogTracerBuilder` の以下のメソッドを使用できます: 

| メソッド                                            | 説明                                                                                                                                                                                  |
|---------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `withServiceName(<SERVICE_NAME>)	`                | `service`の値を設定します。                                                                                                                                                            |
| `withPartialFlushMinSpans(<INT>)`                 | このしきい値に達すると(送信待ちの終了済みスパンの数が指定された `<INT>` に達すると)、フラッシュ処理が開始され、保留中の終了済みスパンがすべて処理されてインテークに送信されます。|
| `withTag(<KEY>, <VALUE>)`                         | Tracer によって作成されたスパンに追加する `<KEY>:<VALUE>` タグのペアを設定します。                                                                                                              |
| `setBundleWithRumEnabled(true)`                   | スパンに現在の RUM View 情報を付加するには、`true` に設定します。これにより、RUM Explorer で特定の View の存続期間中に生成されたすべてのスパンを確認できます。  |
| `withSampleRate(<FLOAT>)`                         | 収集するトレースの割合を定義するには、`0-100` の値を設定します。                                                                                                                          |
| `withTracingHeadersTypes(Set<TracingHeaderType>)` | Tracer によって注入される可能性のあるトレースヘッダースタイルを設定します。                                                                                                                          |
| `setTraceRateLimit(<INT>)`                        | トレースレート制限を設定します。これは、受け入れられる 1 秒あたりのトレースの最大数です。                                                                                           |

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/glossary/#trace
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace
[3]: /ja/glossary/#span
[4]: /ja/account_management/api-app-keys/#client-tokens
[5]: /ja/account_management/api-app-keys/#api-keys
[6]: https://square.github.io/okhttp/interceptors/

[7]: /ja/error_tracking/frontend/mobile/android/?tab=us#upload-your-mapping-file