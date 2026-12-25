<!--
This partial contains Node.js traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Configuración {% #setup-otel-nodejs %}

Para instrumentar su aplicación, inicialice el tracer de Datadog (`dd-trace`) y registre explícitamente su `TracerProvider` con la API de OpenTelemetry. Esto garantiza que todas las llamadas de OpenTelemetry se enruten a través de Datadog.

1. **Agregue las dependencias**:
   ```sh
   npm install dd-trace @opentelemetry/api
   ```

2. **Inicialice y registre el tracer** en el archivo de entrada de su aplicación (por ejemplo, `index.js`), antes de cualquier otra importación:

### Ejemplo completo {% #complete-example-otel-nodejs %}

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

Datadog combina estos tramos de OpenTelemetry con otros tramos de Datadog APM en una sola traza de su aplicación. También admite [instrumentación de integración][120] e [instrumentación automática de OpenTelemetry][121].

## Adición de etiquetas de tramo {% #adding-span-tags-otel-nodejs %}

Agregue atributos personalizados a sus tramos para proporcionar contexto adicional:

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

## Creación de tramos {% #creating-spans-otel-nodejs %}

Para crear un nuevo tramo y cerrarlo correctamente, utilice el método `startActiveSpan`:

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

## Adición de eventos de tramo {% #adding-span-events-otel-nodejs %}

{% alert level="info" %}
La adición de eventos de tramo requiere la versión 5.17.0/4.41.0 o superior del SDK.
{% /alert %}

Puede agregar eventos de tramo utilizando la API `addEvent`:

```javascript
span.addEvent('Event With No Attributes')
span.addEvent('Event With Some Attributes', {"int_val": 1, "string_val": "two", "int_array": [3, 4], "string_array": ["5", "6"], "bool_array": [true, false]})
```

Lea la [especificación de OpenTelemetry para agregar eventos][103] para obtener más información.

### Registro de excepciones {% #recording-exceptions-otel-nodejs %}

Para registrar excepciones, utilice la API `recordException`:

```javascript
span.recordException(new TestError())
```

Lea la [especificación de OpenTelemetry para registrar excepciones][104] para obtener más información.

## Filtrado de solicitudes {% #filtering-requests-otel-nodejs %}

En algunos casos, es posible que desee excluir ciertas solicitudes de la instrumentación, como las comprobaciones de estado o el tráfico sintético. Puede utilizar la opción `blocklist` o `allowlist` en el plugin `http` para ignorar estas solicitudes.

```javascript
// at the top of the entry point right after tracer.init()
tracer.use('http', {
  blocklist: ['/health', '/ping']
})
```

También puede dividir la configuración entre el cliente y el servidor si es necesario:

```javascript
tracer.use('http', {
  server: {
    blocklist: ['/ping']
  }
})
```

Además, puede excluir trazas según su nombre de recurso para evitar que el Agent las envíe a Datadog. Para obtener más información sobre seguridad y el ajuste de las configuraciones del Agent, lea la documentación de [Security][106] o [Cómo ignorar recursos no deseados][107].

[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[106]: /es/tracing/security
[107]: /es/tracing/guide/ignoring_apm_resources/
[120]: /es/tracing/trace_collection/compatibility/nodejs/#supported-integrations
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/
