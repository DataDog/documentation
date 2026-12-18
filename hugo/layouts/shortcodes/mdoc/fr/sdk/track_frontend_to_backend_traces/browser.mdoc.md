### Configuration {% #setup %}

**Remarque** : La configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez la [surveillance RUM du navigateur][1].

2. Initialisez le SDK RUM. Configurez le paramètre d'initialisation `allowedTracingUrls` avec la liste des origines internes propriétaires appelées par votre application de navigateur.

   Pour **npm install** :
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

   Pour **CDN install** :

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
Avec RegExp, la recherche de correspondance s'effectue dans toute l'URL, et non uniquement dans son préfixe. Pour éviter les correspondances involontaires, ancrez votre RegExp avec `^` et soyez aussi précis que possible.
{% /alert %}

3. _(Facultatif)_ Configurez le paramètre d'initialisation `traceSampleRate` pour conserver un pourcentage défini des traces backend. Si ce paramètre n'est pas défini, 100 % des traces provenant des requêtes du navigateur sont envoyées à Datadog. Pour conserver 20 % des traces backend, par exemple :

    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        traceSampleRate: 20
    })
    ```

**Remarque** : `traceSampleRate` **n'a pas d'impact** sur l'échantillonnage des sessions RUM. Seules les traces backend sont exclues par l'échantillonnage.

4. _(Facultatif)_ Si vous définissez un `traceSampleRate` et souhaitez que les décisions d'échantillonnage des services backend continuent de s'appliquer, configurez le paramètre d'initialisation `traceContextInjection` sur `sampled` (défini sur `sampled` par défaut).

    Par exemple, si vous définissez le `traceSampleRate` sur 20 % dans le SDK du navigateur :
    - Lorsque `traceContextInjection` est défini sur `all`, **20 %** des traces backend sont conservées et **80 %** des traces backend sont supprimées.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_all-2.png" alt="traceContextInjection défini sur all" style="width:90%;" /%}

    - Lorsque `traceContextInjection` est défini sur `sampled`, **20 %** des traces backend sont conservées. Pour les **80 %** restants, le SDK du navigateur **n'injecte pas** de décision d'échantillonnage. La décision est prise côté serveur et repose sur la [configuration][2] de l'échantillonnage en tête du SDK. Dans l'exemple ci-dessous, le taux d'échantillonnage du backend est défini sur 40 %, et par conséquent, 32 % des traces backend restantes sont conservées.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_sampled-3.png" alt="traceContextInjection défini sur sampled" style="width:90%;" /%}

{% alert level="info" %}
Le traçage de bout en bout est disponible pour les requêtes déclenchées après l'initialisation du SDK du navigateur. Le traçage de bout en bout du document HTML initial et des premières requêtes du navigateur n'est pas pris en charge.
{% /alert %}

### Vérification de la configuration {% #verifying-setup %}

1. Accédez à une page de votre application.
2. Dans les outils de développement de votre navigateur, accédez à l'onglet {% ui %}Network{% /ui %}.
3. Vérifiez que les en-têtes d'une requête de ressource censée être corrélée contiennent les [en-têtes de corrélation de Datadog](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

**Remarque** : si vous utilisez un framework backend tel que Next.js/Vercel qui utilise OpenTelemetry, suivez ces étapes.

1. Configurez RUM pour le connecter à APM, comme décrit ci-dessus.

2. Modifiez `allowedTracingUrls` comme suit :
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

### Autoriser les en-têtes de traçage sur les requêtes interorigines {% #allow-tracing-headers-on-cross-origin-requests %}

Les en-têtes HTTP de traçage ne figurent pas sur la liste des en-têtes autorisés par défaut par CORS. Vous devez donc [configurer Access-Control-Allow-Headers][3] sur le serveur qui traite les requêtes que le SDK est configuré pour surveiller. Le serveur doit également accepter les [requêtes de pré-vérification][4] (requêtes OPTIONS), qui sont effectuées par le navigateur avant chaque requête lorsque le traçage est autorisé sur des URL intersites.

[1]: /fr/real_user_monitoring/setup/install/?platform=browser
[2]: /fr/tracing/trace_pipeline/ingestion_mechanisms/#head-based-sampling
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Headers
[4]: https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request
