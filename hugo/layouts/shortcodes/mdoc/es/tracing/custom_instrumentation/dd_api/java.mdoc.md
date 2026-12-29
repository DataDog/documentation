<!--
This partial contains Java custom instrumentation content for the Datadog API.
-->

{% alert level="info" %}
El rastreador de Java de Datadog interopera con la biblioteca `opentracing-api` para instrumentación personalizada. Si prefiere usar la API de OpenTelemetry para su instrumentación personalizada, consulte [Instrumentación personalizada de Java usando OpenTelemetry][13] en su lugar.
{% /alert %}

## Requisitos previos {% #prerequisites-java %}

- Si no ha leído las instrucciones de configuración para la instrumentación automática, comience con las [Instrucciones de configuración de Java][11].
- Para compilar los ejemplos en esta página, agregue la dependencia [opentracing-api][12] a su proyecto.

## Agregar etiquetas {% #adding-tags-java %}

Agregue [etiquetas de tramo][1] personalizadas a sus [tramos][2] para personalizar su observabilidad dentro de Datadog. Las etiquetas de tramo se aplican a sus trazas entrantes, lo que le permite correlacionar el comportamiento observado con información a nivel de código, como el nivel del comerciante, el monto de la compra o el ID de usuario.

### Agregar etiquetas de tramo personalizadas {% #add-custom-span-tags-java %}

Agregue etiquetas personalizadas a sus tramos correspondientes a cualquier valor dinámico dentro del código de su aplicación, como `customer.id`.

```java
import org.apache.cxf.transport.servlet.AbstractHTTPServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

@WebServlet
class ShoppingCartServlet extends AbstractHttpServlet {
    @Override
    void doGet(HttpServletRequest req, HttpServletResponse resp) {
        // Get the active span
        final Span span = GlobalTracer.get().activeSpan();
        if (span != null) {
          // customer_id -> 254889
          // customer_tier -> platinum
          // cart_value -> 867
          span.setTag("customer.id", customer_id);
          span.setTag("customer.tier", customer_tier);
          span.setTag("cart.value", cart_value);
        }
        // [...]
    }
}
```

### Agregar etiquetas globalmente a todos los tramos {% #adding-tags-globally-java %}

La propiedad `dd.tags` permite establecer etiquetas en todos los tramos generados para una aplicación. Esto puede ser útil para agrupar estadísticas de sus aplicaciones, centros de datos o cualquier otra etiqueta que desee ver dentro de la interfaz de usuario de Datadog.

```text
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
     -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
     -jar <YOUR_APPLICATION_PATH>.jar
```

### Establecer errores en un tramo {% #set-errors-on-a-span-java %}

Para personalizar un error asociado con uno de sus tramos, establezca la etiqueta de error en el tramo y use `Span.log()` para establecer un "evento de error". El evento de error es un `Map<String,Object>` que contiene una entrada `Fields.ERROR_OBJECT->Throwable`, un `Fields.MESSAGE->String` o ambos.

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import io.opentracing.log.Fields;
...
    // Get active span if not available in current method
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.log(Collections.singletonMap(Fields.ERROR_OBJECT, ex));
    }
```

**Nota**: `Span.log()` es un mecanismo genérico de OpenTracing para asociar eventos a la marca de tiempo actual. El rastreador de Java solo admite el registro de eventos de error.
Alternativamente, puede establecer etiquetas de error directamente en el tramo sin `log()`:

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.DDTags;
import java.io.PrintWriter;
import java.io.StringWriter;

...
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.setTag(DDTags.ERROR_MSG, ex.getMessage());
      span.setTag(DDTags.ERROR_TYPE, ex.getClass().getName());

      final StringWriter errorString = new StringWriter();
      ex.printStackTrace(new PrintWriter(errorString));
      span.setTag(DDTags.ERROR_STACK, errorString.toString());
    }
```

**Nota**: Puede agregar cualquier metadato de error relevante listado en la [documentación de la vista de trazas][3]. Si el tramo actual no es el tramo raíz, márquelo como un error utilizando la biblioteca `dd-trace-api` para obtener el tramo raíz con `MutableSpan`, luego utilice `setError(true)`. Consulte la sección [configuración de etiquetas y errores en un tramo raíz][4] para obtener más detalles.

### Establecer etiquetas y errores en un tramo raíz desde un tramo hijo {% #set-tags-errors-root-span-java %}

Cuando ocurre un evento o una condición en un componente posterior, es posible que desee que ese comportamiento o valor se refleje como una etiqueta en el nivel superior o en el tramo raíz. Esto puede ser útil para contar un error o para medir el rendimiento, o para establecer una etiqueta dinámica para la observabilidad.

```java
import java.util.Collections;
import io.opentracing.Span;
import io.opentracing.Scope;
import datadog.trace.api.interceptor.MutableSpan;
import io.opentracing.log.Fields;
import io.opentracing.util.GlobalTracer;
import io.opentracing.util.Tracer;

Tracer tracer = GlobalTracer.get();
final Span span = tracer.buildSpan("<OPERATION_NAME>").start();
// Note: The scope in the try with resource block below
// will be automatically closed at the end of the code block.
// If you do not use a try with resource statement, you need
// to call scope.close().
try (final Scope scope = tracer.activateSpan(span)) {
    // exception thrown here
} catch (final Exception e) {
    // Set error tag on span as normal
    span.log(Collections.singletonMap(Fields.ERROR_OBJECT, e));

    // Set error on root span
    if (span instanceof MutableSpan) {
        MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
        localRootSpan.setError(true);
        localRootSpan.setTag("some.other.tag", "value");
    }
} finally {
    // Close span in a finally block
    span.finish();
}
```

Si no está creando un tramo manualmente, aún puede acceder al tramo raíz a través de `GlobalTracer`:

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.interceptor.MutableSpan;

...

final Span span = GlobalTracer.get().activeSpan();
if (span != null && (span instanceof MutableSpan)) {
    MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
    // do stuff with root span
}
```

**Nota**: Aunque `MutableSpan` y `Span` comparten muchos métodos similares, son tipos distintos. `MutableSpan` es específico de Datadog y no forma parte de la API de OpenTracing.

## Agregar tramos {% #adding-spans-java %}

Si no está utilizando la [instrumentación de un framework compatible][5] o desea mayor profundidad en las [trazas][3] de su aplicación, es posible que desee agregar instrumentación personalizada a su código para obtener gráficos de llama completos o medir los tiempos de ejecución de partes del código.

Si no es posible modificar el código de la aplicación, utilice la variable de entorno `dd.trace.methods` para detallar estos métodos.

Si tiene `@Trace` existentes o anotaciones similares, o prefiere usar anotaciones para completar cualquier traza incompleta dentro de Datadog, utilice Trace Annotations.

### Métodos de trazado de Datadog {% #datadog-trace-methods-java %}

Utilizando la propiedad del sistema `dd.trace.methods`, puede obtener visibilidad en frameworks no compatibles sin cambiar el código de la aplicación.

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession] -jar path/to/application.jar
```

Para trazar varias funciones dentro de la misma clase, utilice la siguiente sintaxis:

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession,loadSession] -jar path/to/application.jar
```

La única diferencia entre este enfoque y el uso de anotaciones `@Trace` son las opciones de personalización para los nombres de operación y recurso. Con DD Trace Methods, `operationName` es `trace.annotation` y `resourceName` es `SessionManager.saveSession`.

### Anotaciones de trazado {% #trace-annotations-java %}

Agregue `@Trace` a los métodos para que sean rastreados al ejecutarse con `dd-java-agent.jar`. Si el Agent no está adjunto, esta anotación no tiene efecto en su aplicación.

La anotación Trace de Datadog es proporcionada por la [dependencia dd-trace-api][6].

Los argumentos disponibles para la anotación `@Trace` son:

- `operationName`: Establezca el nombre de la operación para la traza (predeterminado: el nombre del método).
- `resourceName`: Establezca el nombre del recurso para la traza (predeterminado: el mismo valor que `operationName`).
- `noParent`: Establezca en `true` para iniciar siempre un nuevo rastreo en ese método. `dd-trace-java` es compatible a partir de la versión v1.22.0+ (predeterminado: `false`).

```java
import datadog.trace.api.Trace;

public class SessionManager {

    @Trace(operationName = "database.persist", resourceName = "SessionManager.saveSession")
    public static void saveSession() {
        // your method implementation here
    }
}
```

**Nota**: A través de la propiedad del sistema `dd.trace.annotations`, otras anotaciones de métodos de rastreo pueden ser reconocidas por Datadog como `@Trace`. Puede encontrar una lista en [TraceAnnotationsInstrumentation.java][7] si ha decorado su código previamente.

### Creación manual de un nuevo tramo {% #manually-creating-a-new-span-java %}

Además de la instrumentación automática, la anotación `@Trace` y las configuraciones `dd.trace.methods`, puede personalizar su observabilidad creando tramos mediante programación alrededor de cualquier bloque de código. Los tramos creados de esta manera se integran automáticamente con otros mecanismos de rastreo. En otras palabras, si ya se ha iniciado una traza, el tramo manual tendrá como tramo principal el tramo desde el que se llamó. De manera similar, cualquier método rastreado que se llame desde el bloque de código envuelto tendrá al tramo manual como tramo principal.

```java
import datadog.trace.api.DDTags;
import io.opentracing.Scope;
import io.opentracing.Span;
import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

class SomeClass {
    void someMethod() {
        Tracer tracer = GlobalTracer.get();

        // Service and resource name tags are required.
        // You can set them when creating the span:
        Span span = tracer.buildSpan("<OPERATION_NAME>")
            .withTag(DDTags.SERVICE_NAME, "<SERVICE_NAME>")
            .withTag(DDTags.RESOURCE_NAME, "<RESOURCE_NAME>")
            .start();
        // Note: The scope in the try with resource block below
        // will be automatically closed at the end of the code block.
        // If you do not use a try with resource statement, you need
        // to call scope.close().
        try (Scope scope = tracer.activateSpan(span)) {
            // Alternatively, set tags after creation
            span.setTag("my.tag", "value");

            // The code you're tracing

        } catch (Exception e) {
            // Set error on span
        } finally {
            // Close span in a finally block
            span.finish();
        }
    }
}
```

### Extensión de los rastreadores {% #extending-tracers-java %}

Las bibliotecas de rastreo están diseñadas para ser extensibles. Los clientes pueden considerar escribir un posprocesador personalizado llamado `TraceInterceptor` para interceptar tramos y luego ajustarlos o descartarlos según corresponda (por ejemplo, basándose en expresiones regulares). El siguiente ejemplo implementa dos interceptores para lograr una lógica de posprocesamiento compleja.

```java
import java.util.List;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import datadog.trace.api.interceptor.TraceInterceptor;
import datadog.trace.api.interceptor.MutableSpan;

class FilteringInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        List<MutableSpan> filteredTrace = new ArrayList<>();
        for (final MutableSpan span : trace) {
          String orderId = (String) span.getTags().get("order.id");

          // Drop spans when the order id starts with "TEST-"
          if (orderId == null || !orderId.startsWith("TEST-")) {
            filteredTrace.add(span);
          }
        }

        return filteredTrace;
    }

    @Override
    public int priority() {
        // some high unique number so this interceptor is last
        return 100;
    }
}

class PricingInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        for (final MutableSpan span : trace) {
          Map<String, Object> tags = span.getTags();
          Double originalPrice = (Double) tags.get("order.price");
          Double discount = (Double) tags.get("order.discount");

          // Set a tag from a calculation from other tags
          if (originalPrice != null && discount != null) {
            span.setTag("order.value", originalPrice - discount);
          }
        }

        return trace;
    }

    @Override
    public int priority() {
        return 20; // some unique number
    }
}
```

Cerca del inicio de su aplicación, registre los interceptores con lo siguiente:

```java
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new FilteringInterceptor());
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new PricingInterceptor());
```

## Configuración del cliente de rastreo y del Agent {% #trace-client-agent-config-java %}

Existen configuraciones adicionales para el cliente de rastreo y Datadog Agent que permiten propagar el contexto y excluir recursos específicos del envío de trazas a Datadog cuando no se desea incluirlas en las métricas calculadas, como Health Checks.

### Propagación de contexto con extracción e inyección de encabezados {% #propagating-context-java %}

Puede configurar la propagación de contexto para rastreos distribuidos mediante la inyección y extracción de encabezados. Lea [Propagación del contexto de trazas][8] para obtener información.

### Filtrado de recursos {% #resource-filtering-java %}

Los rastreos pueden excluirse según su nombre de recurso, para eliminar el tráfico sintético, como las comprobaciones de estado, de los rastreos reportados a Datadog. Esta y otras configuraciones de seguridad y ajuste preciso se pueden encontrar en la página [Security][9] o en [Ignorar recursos no deseados][10].

[13]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=java
[1]: /es/tracing/glossary/#span-tags
[2]: /es/tracing/glossary/#spans
[3]: /es/tracing/glossary/#trace
[4]: /es/tracing/custom_instrumentation/java/#set-tags-errors-on-a-root-span-from-a-child-span
[5]: /es/tracing/setup/java/#compatibility
[6]: https://mvnrepository.com/artifact/com.datadoghq/dd-trace-api
[7]: https://github.com/DataDog/dd-trace-java/blob/master/dd-java-agent/instrumentation/trace-annotation/src/main/java/datadog/trace/instrumentation/trace_annotation/TraceAnnotationsInstrumentation.java#L37
[8]: /es/tracing/trace_collection/trace_context_propagation/
[9]: /es/tracing/security
[10]: /es/tracing/guide/ignoring_apm_resources/
[11]: /es/tracing/setup/java/
[12]: https://mvnrepository.com/artifact/io.opentracing/opentracing-api
