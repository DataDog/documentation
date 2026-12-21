### Configuración {% #setup %}

**Nota**: La configuración de RUM y trazas utiliza datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM Browser Monitoring][1].

2. Inicialice el SDK de RUM. Configure el parámetro de inicialización `allowedTracingUrls` con la lista de orígenes internos propios a los que llama su aplicación de navegador.

   Para **npm install**:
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

   Para la **instalación mediante CDN**:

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
Al usar RegExp, el patrón se prueba contra la URL completa como una subcadena, no solo contra el prefijo. Para evitar coincidencias no deseadas, ancle su RegExp con `^` y sea lo más específico posible.
{% /alert %}

3. _(Opcional)_ Configure el parámetro de inicialización `traceSampleRate` para conservar un porcentaje definido de las trazas de backend. Si no se establece, el 100 % de las trazas provenientes de las solicitudes del navegador se envían a Datadog. Para conservar el 20 % de las trazas de backend, por ejemplo:

    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        traceSampleRate: 20
    })
    ```

**Nota**: `traceSampleRate` **no** afecta el muestreo de sesiones RUM. Solo se descartan las trazas de backend.

4. _(Opcional)_ Si establece un `traceSampleRate` y desea que las decisiones de muestreo de los servicios de backend sigan aplicándose, configure el parámetro de inicialización `traceContextInjection` en `sampled` (establecido en `sampled` de forma predeterminada).

    Por ejemplo, si establece el `traceSampleRate` en 20 % en el SDK de navegador:
    - Cuando `traceContextInjection` se establece en `all`, se conserva el **20 %** de las trazas de backend y se descarta el **80 %** de las trazas de backend.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_all-2.png" alt="traceContextInjection establecido en all" style="width:90%;" /%}

    - Cuando `traceContextInjection` se establece en `sampled`, se conserva el **20 %** de las trazas de backend. Para el **80 %** restante, el SDK de navegador **no inyecta** una decisión de muestreo. La decisión se toma en el servidor y se basa en la [configuración][2] de muestreo basado en el inicio de la traza del SDK. En el ejemplo siguiente, la tasa de muestreo del backend se establece en un 40 % y, por lo tanto, se conserva el 32 % de las trazas de backend restantes.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_sampled-3.png" alt="traceContextInjection establecido en sampled" style="width:90%;" /%}

{% alert level="info" %}
El rastreo de extremo a extremo está disponible para las solicitudes enviadas después de que se inicializa el SDK de navegador. No se admite el rastreo de extremo a extremo del documento HTML inicial ni de las primeras solicitudes del navegador.
{% /alert %}

### Verificación de la configuración {% #verifying-setup %}

1. Vaya a una página en su aplicación.
2. En las herramientas de desarrollador de su navegador, vaya a la pestaña {% ui %}Network{% /ui %}.
3. Compruebe que los encabezados de una solicitud de recurso que espera que esté correlacionada contengan los [encabezados de correlación de Datadog](#how-rum-resources-are-linked-to-traces).

### Compatibilidad con OpenTelemetry {% #opentelemetry-support %}

**Nota**: Si está utilizando un framework de backend como Next.js/Vercel que usa OpenTelemetry, siga estos pasos.

1. Configure RUM para conectarse con APM como se describió anteriormente.

2. Modifique `allowedTracingUrls` de la siguiente manera:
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

### Permitir encabezados de rastreo en solicitudes de origen cruzado {% #allow-tracing-headers-on-cross-origin-requests %}

Los encabezados HTTP de rastreo no están en la lista de permitidos de CORS, por lo que debe [configurar Access-Control-Allow-Headers][3] en su servidor que maneja las solicitudes que el SDK está configurado para monitorear. El servidor también debe aceptar [solicitudes de verificación previa][4] (solicitudes OPTIONS), que el navegador realiza antes de cada solicitud cuando se permite el rastreo en URL de otros sitios.

[1]: /es/real_user_monitoring/setup/install/?platform=browser
[2]: /es/tracing/trace_pipeline/ingestion_mechanisms/#head-based-sampling
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Headers
[4]: https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request
