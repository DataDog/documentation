<!--
This partial contains Java traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Configuración {% #setup-otel-java %}

{% alert level="info" %}
OpenTelemetry es compatible con Java a partir de la versión 1.24.0.
{% /alert %}

Para configurar OpenTelemetry para usar el proveedor de trazas de Datadog:

1. Si aún no ha leído las instrucciones para la auto-instrumentación y la configuración, comience con las [Instrucciones de configuración de Java][100].

2. Asegúrese de depender únicamente de la API de OpenTelemetry (y no del SDK de OpenTelemetry).

3. Establezca la propiedad del sistema `dd.trace.otel.enabled` o la variable de entorno `DD_TRACE_OTEL_ENABLED` en `true`.

## Cómo agregar etiquetas de tramo {% #adding-span-tags-otel-java %}

### Agregue etiquetas de tramo personalizadas {% #add-custom-span-tags-otel-java %}

Agregue etiquetas personalizadas a sus tramos que correspondan a cualquier valor dinámico dentro del código de su aplicación, como `customer.id`.

```java
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setAttribute("user-name", "Some User");
}
```

### Cómo agregar etiquetas globalmente a todos los tramos {% #adding-tags-globally-otel-java %}

La propiedad `dd.tags` le permite establecer etiquetas en todos los tramos generados para una aplicación. Esto es útil para agrupar estadísticas de sus aplicaciones, centros de datos o cualquier otra etiqueta que desee ver en Datadog.

```shell
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
    -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
    -jar <YOUR_APPLICATION_PATH>.jar
```

### Cómo establecer errores en un tramo {% #setting-errors-on-span-otel-java %}

Para establecer un error en un tramo, utilice el método `setStatus`:

```java
import static io.opentelemetry.api.trace.StatusCode.ERROR;
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setStatus(ERROR, "Some error details...");
}
```

### Cómo establecer etiquetas y errores en un tramo raíz desde un tramo secundario {% #setting-tags-errors-root-span-otel-java %}

Cuando desee establecer etiquetas o errores en el tramo raíz desde un tramo secundario, puede utilizar la API de contexto de OpenTelemetry:

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Context;
import io.opentelemetry.context.ContextKey;
import io.opentelemetry.context.Scope;

public class Example {

  private final static ContextKey<Span> CONTEXT_KEY =
    ContextKey.named("opentelemetry-traces-local-root-span");

  public void begin() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span parentSpan = tracer.spanBuilder("begin").startSpan();
    try (Scope scope = parentSpan.makeCurrent()) {
      createChildSpan();
    } finally {
      parentSpan.end();
    }
  }

  private void createChildSpan() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span childSpan = tracer.spanBuilder("child-span").startSpan();
    try {
      Span rootSpan = Context.current().get(CONTEXT_KEY);
        if (null != rootSpan) {
          rootSpan.setAttribute("my-attribute", "my-attribute-value");
          rootSpan.setStatus(StatusCode.ERROR, "Some error details...");
        }
    } finally {
      childSpan.end();
    }
  }

}
```

## Cómo agregar tramos {% #adding-spans-otel-java %}

Si no está utilizando una [instrumentación de un framework compatible][101], o si desea una mayor profundidad en las [trazas][102] de su aplicación, es posible que desee agregar una instrumentación personalizada a su código para obtener gráficos de llama completos o para medir los tiempos de ejecución de partes del código.

Si no es posible modificar el código de la aplicación, utilice la variable de entorno `dd.trace.methods` para detallar estos métodos.

Si tiene anotaciones `@Trace` existentes o similares, o prefiere usar anotaciones para completar cualquier traza incompleta en Datadog, utilice Trace Annotations.

### Anotaciones de traza {% #trace-annotations-otel-java %}

Agregue `@WithSpan` a los métodos para que sean rastreados al ejecutar OpenTelemetry y el `dd-java-agent.jar`. Si el Agent no está adjunto, esta anotación no tiene efecto en su aplicación.

La anotación `@WithSpan` de OpenTelemetry es proporcionada por la dependencia `opentelemetry-instrumentation-annotations`.

```java
import io.opentelemetry.instrumentation.annotations.WithSpan;

public class SessionManager {

  @WithSpan
  public static void saveSession() {
    // your method implementation here
  }
}
```

### Creación manual de un nuevo tramo {% #manually-creating-a-new-span-otel-java %}

Para crear manualmente nuevos tramos dentro del contexto de traza actual:

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

public class Example {

  public void doSomething() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span span = tracer.spanBuilder("my-resource").startSpan();
    try (Scope scope = span.makeCurrent()) {
      // do some work
    } catch (Throwable t) {
      span.recordException(t);
      throw t;
    } finally {
      span.end();
    }
  }
}
```

## Adición de eventos de tramo {% #adding-span-events-otel-java %}

{% alert level="info" %}
Agregar eventos de tramo requiere la versión 1.40.0 o superior del SDK.
{% /alert %}

Puede agregar eventos de tramo utilizando la API `addEvent`. Este método requiere un parámetro `name` y acepta opcionalmente los parámetros `attributes` y `timestamp`. El método crea un nuevo evento de tramo con las propiedades especificadas y lo asocia con el tramo correspondiente.

- **Nombre** [_obligatorio_]: Una cadena que representa el nombre del evento.
- **Atributos** [_opcional_]: Pares clave-valor donde la clave es una cadena no vacía y el valor es un tipo primitivo o una matriz homogénea de valores primitivos.
- **Marca de tiempo** [_opcional_]: Una marca de tiempo UNIX que representa la hora en que ocurrió el evento. Espera un objeto `Instant`.

```java
Attributes eventAttributes = Attributes.builder()
    .put(AttributeKey.longKey("int_val"), 1L)
    .put(AttributeKey.stringKey("string_val"), "two")
    .put(AttributeKey.longArrayKey("int_array"), Arrays.asList(3L, 4L))
    .put(AttributeKey.stringArrayKey("string_array"), Arrays.asList("5", "6"))
    .put(AttributeKey.booleanArrayKey("bool_array"), Arrays.asList(true, false))
    .build();

span.addEvent("Event With No Attributes");
span.addEvent("Event With Some Attributes", eventAttributes);
```

Lea la [especificación de OpenTelemetry para agregar eventos][103] para obtener más información.

### Registro de excepciones {% #recording-exceptions-otel-java %}

Para registrar excepciones, utilice la API `recordException`:

```java
span.recordException(new Exception("Error Message"));
span.recordException(new Exception("Error Message"),
    Attributes.builder().put(AttributeKey.stringKey("status"), "failed").build());
```

Lea la [especificación de OpenTelemetry para el registro de excepciones][104] para obtener más información.

## Configuración del cliente de rastreo y del Agent {% #trace-client-agent-config-otel-java %}

Tanto el cliente de rastreo como el Datadog Agent ofrecen opciones de configuración adicionales para la propagación de contexto. También puede excluir recursos específicos del envío de trazas a Datadog si no desea que esas trazas se incluyan en las métricas calculadas, como las relacionadas con las comprobaciones de estado.

### Propagación de contexto con extracción e inyección de encabezados {% #propagating-context-otel-java %}

Puede configurar la propagación de contexto para trazas distribuidas mediante la inyección y extracción de encabezados. Lea [Propagación del contexto de trazas][105] para obtener información.

### Filtrado de recursos {% #resource-filtering-otel-java %}

Las trazas pueden excluirse según el nombre del recurso para evitar que se envíen a Datadog trazas de tráfico sintético, como las de comprobaciones de estado. Esta y otras configuraciones de seguridad y ajuste fino se pueden encontrar en la página de [Security][106] o en [Ignorar recursos no deseados][107].

[100]: /es/tracing/setup/java/
[101]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /es/tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /es/tracing/trace_collection/trace_context_propagation/
[106]: /es/tracing/security
[107]: /es/tracing/guide/ignoring_apm_resources/
