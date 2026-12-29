### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求に影響する可能性があります。

1. [RUM Browser Monitoring][1] をセットアップします。

2. RUM SDK を初期化します。ブラウザアプリケーションから呼び出される内部のファーストパーティオリジンのリストを使用して、`allowedTracingUrls` 初期化パラメータを設定します。

   **npm install** の場合: 
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      allowedTracingUrls: [
        "https://api.example.com",
        // Matches any subdomain of my-api-domain.com, such as https://foo.my-api-domain.com
        /^https:\/\/[^\/]+\.my-api-domain\.com/,
        // You can also use a function for advanced matching:
        (url) => url.startsWith("https://api.example.com")
      ],
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100, // if not specified, defaults to 100
      trackResources: true,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

   **CDN install** の場合: 

   ```javascript
   window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      allowedTracingUrls: [
        "https://api.example.com",
        // Matches any subdomain of my-api-domain.com, such as https://foo.my-api-domain.com
        /^https:\/\/[^\/]+\.my-api-domain\.com/,
        // You can also use a function for advanced matching:
        (url) => url.startsWith("https://api.example.com")
      ],
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100, // if not included, the default is 100
      trackResources: true,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
   ```

    To connect RUM to Traces, specify your browser application in the `service` field.

    `allowedTracingUrls` matches the full URL (`<scheme>://<host>[:<port>]/<path>[?<query>][#<fragment>]`). It accepts the following types:
      - `string`: matches any URL that starts with the value, so `https://api.example.com` matches `https://api.example.com/v1/resource`.
      - `RegExp`: matches if any substring of the URL matches the provided RegExp. For example, `/^https:\/\/[^\/]+\.my-api-domain\.com/` matches URLs like `https://foo.my-api-domain.com/path`, but not `https://notintended.com/?from=guess.my-api-domain.com`. **Note**: The RegExp is not anchored to the start of the URL unless you use `^`. Be careful, as overly broad patterns can unintentionally match unwanted URLs and cause CORS errors.
      - `function`: evaluates with the URL as parameter. Returning a `boolean` set to `true` indicates a match.

{% alert level="danger" %}
RegExp を使用する場合、パターンはプレフィックスだけでなく、URL 全体に対して部分文字列としてテストされます。意図しない一致を避けるため、RegExp を `^` でアンカーし、可能な限り具体的に指定します。
{% /alert %}

3. _(任意)_ `traceSampleRate` 初期化パラメータを設定して、バックエンドトレースを指定した割合で保持します。設定されていない場合、ブラウザリクエストからのトレースの 100% が Datadog に送信されます。例えば、バックエンドトレースの 20% を保持する場合: 

    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        traceSampleRate: 20
    })
    ```

**注**: `traceSampleRate`RUM セッションのサンプリングには **影響しません**。バックエンドトレースのみがサンプリングによって除外されます。

4. _(任意)_ `traceSampleRate` を設定し、バックエンドサービスのサンプリングの決定を引き続き適用する場合は、`traceContextInjection` 初期化パラメータを `sampled` に設定します(デフォルトは `sampled` です)。

    例えば、Browser SDK で `traceSampleRate` を 20% に設定した場合: 
    - `traceContextInjection` が `all` に設定されている場合、バックエンドトレースの **20%** が保持され、**80%** が破棄されます。

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_all-2.png" alt="traceContextInjection set to all" style="width:90%;" /%}

    - `traceContextInjection` が `sampled` に設定されている場合、バックエンドトレースの **20%** が保持されます。残りの **80%** については、ブラウザ SDK はサンプリングの決定を **挿入しません**。この決定はサーバー側で行われ、SDK のヘッドベースサンプリングの [設定][2] に基づきます。以下の例では、バックエンドのサンプルレートが 40% に設定されているため、残りのバックエンドトレースの 32% が保持されます。

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_sampled-3.png" alt="traceContextInjection を sampled に設定" style="width:90%;" /%}

{% alert level="info" %}
エンドツーエンドトレーシングは、Browser SDK が初期化された後に送信されたリクエストに対して利用可能です。初期 HTML ドキュメントおよび初期のブラウザリクエストのエンドツーエンドトレーシングはサポートされていません。
{% /alert %}

### セットアップの確認{% #verifying-setup %}

1. アプリケーションのページに移動します。
2. ブラウザの開発者ツールで、[{% ui %}Network{% /ui %}](ネットワーク) タブに移動します。
3. 相関付けられると予想されるリソースリクエストのリクエストヘッダーに、[Datadog の相関ヘッダー](#how-rum-resources-are-linked-to-traces) が含まれていることを確認します。

### OpenTelemetry のサポート{% #opentelemetry-support %}

**注**: OpenTelemetry を使用する Next.js/Vercel などのバックエンドフレームワークを使用している場合は、以下の手順に従います。

1. 上記の説明に従って、RUM と APM を接続するように設定します。

2. `allowedTracingUrls` を次のように変更します。
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        allowedTracingUrls: [
          { match: "https://api.example.com", propagatorTypes: ["tracecontext"]}
        ]
    })
    ```
    `match` accepts the same parameter types (`string`, `RegExp` or `function`) as when used in its basic form, described above.

    `propagatorTypes` accepts a list of strings for desired propagators:
      - `datadog`: Datadog's propagator (`x-datadog-*`)
      - `tracecontext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`, `tracestate`)
      - `b3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `b3multi`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

### クロスオリジンリクエストでのトレーシングヘッダーの許可{% #allow-tracing-headers-on-cross-origin-requests %}

トレーシング HTTP ヘッダーは CORS セーフリストに含まれていないため、SDK が監視するように設定されたリクエストを処理するサーバーで [Access-Control-Allow-Headers を設定][3] する必要があります。サーバーは、クロスサイト URL でトレーシングが許可されている場合に、すべてのリクエストの前にブラウザが送信する [プリフライトリクエスト][4] (OPTIONS リクエスト)も受け入れる必要があります。

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
[2]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#head-based-sampling
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Headers
[4]: https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request
