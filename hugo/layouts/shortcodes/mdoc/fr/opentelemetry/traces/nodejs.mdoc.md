<!--
This partial contains Node.js traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Configuration {% #setup-otel-nodejs %}

Pour instrumenter votre application, initialisez le traceur Datadog (`dd-trace`) et enregistrez explicitement son `TracerProvider` auprès de l'API OpenTelemetry. Cela garantit que tous les appels OpenTelemetry sont acheminés via Datadog.

1. **Ajoutez les dépendances** :
   ```sh
   npm install dd-trace @opentelemetry/api
   ```

2. **Initialisez et enregistrez le traceur** dans le fichier d'entrée de votre application (par exemple, `index.js`), avant toute autre importation :

### Exemple complet {% #complete-example-otel-nodejs %}

```javascript
// 1. Import the dd-trace library (do not initialize it yet)
const ddtrace = require('dd-trace');

// 2. Initialize the Datadog tracer. This must be the first operation.
const tracer = ddtrace.init({
  // service: 'my-nodejs-app'
  // ... other Datadog configurations
});

// 3. Create and register Datadog's TracerProvider.
const provider = new tracer.TracerProvider();
provider.register(); // This wires the @opentelemetry/api to Datadog

// 4. Import and use the OpenTelemetry API
const otel = require('@opentelemetry/api');
const otelTracer = otel.trace.getTracer(
  'my-custom-instrumentation' // A name for your specific instrumentation
);

// You can now use 'otelTracer' to create spans throughout your application.
```

Datadog combine ces spans OpenTelemetry avec d'autres spans Datadog APM en une seule trace de votre application. Il prend également en charge [l'instrumentation d'intégration][120] et [l'instrumentation automatique OpenTelemetry][121].

## Ajout de tags de span {% #adding-span-tags-otel-nodejs %}

Ajoutez des attributs personnalisés à vos spans pour fournir un contexte supplémentaire :

```javascript
function processData(i, param1, param2) {
  return otelTracer.startActiveSpan(`processData:${i}`, (span) => {
    const result = someOperation(param1, param2);

    // Add an attribute to the span
    span.setAttribute('app.processedData', result.toString());
    span.end();
    return result;
    });
}
```

## Création de spans {% #creating-spans-otel-nodejs %}

Pour créer un nouveau span et le fermer correctement, utilisez la méthode `startActiveSpan` :

```javascript
function performTask(iterations, param1, param2) {
  // Create a span. A span must be closed.
  return otelTracer.startActiveSpan('performTask', (span) => {
    const results = [];
    for (let i = 0; i < iterations; i++) {
      results.push(processData(i, param1, param2));
    }
    // Be sure to end the span!
    span.end();
    return results;
  });
}
```

## Ajout d'événements de span {% #adding-span-events-otel-nodejs %}

{% alert level="info" %}
L'ajout d'événements de span nécessite la version 5.17.0/4.41.0 ou supérieure du SDK.
{% /alert %}

Vous pouvez ajouter des événements de span en utilisant l'API `addEvent` :

```javascript
span.addEvent('Event With No Attributes')
span.addEvent('Event With Some Attributes', {"int_val": 1, "string_val": "two", "int_array": [3, 4], "string_array": ["5", "6"], "bool_array": [true, false]})
```

Lisez la [spécification OpenTelemetry pour l'ajout d'événements][103] pour plus d'informations.

### Enregistrement d'exceptions {% #recording-exceptions-otel-nodejs %}

Pour enregistrer des exceptions, utilisez l'API `recordException` :

```javascript
span.recordException(new TestError())
```

Lisez la [spécification OpenTelemetry pour l'enregistrement des exceptions][104] pour plus d'informations.

## Filtrage des requêtes {% #filtering-requests-otel-nodejs %}

Dans certains cas, vous pouvez souhaiter exclure certaines requêtes de l'instrumentation, comme les vérifications d'état ou le trafic synthétique. Vous pouvez utiliser l'option `blocklist` ou `allowlist` sur le plugin `http` pour ignorer ces requêtes.

```javascript
// at the top of the entry point right after tracer.init()
tracer.use('http', {
  blocklist: ['/health', '/ping']
})
```

Vous pouvez également diviser la configuration entre le client et le serveur si nécessaire :

```javascript
tracer.use('http', {
  server: {
    blocklist: ['/ping']
  }
})
```

De plus, vous pouvez exclure des traces en fonction de leur nom de ressource pour empêcher l'Agent de les envoyer à Datadog. Pour plus d'informations sur la sécurité et le réglage précis des configurations de l'Agent, lisez la documentation [Security][106] ou [Ignorer les ressources indésirables][107].

[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[106]: /fr/tracing/security
[107]: /fr/tracing/guide/ignoring_apm_resources/
[120]: /fr/tracing/trace_collection/compatibility/nodejs/#supported-integrations
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/
