---
description: Adjunte automáticamente datos de evaluación de marcadores a las traces
  de APM para que pueda inspeccionar traces por variante de marcador y usar métricas
  de APM en canary rollouts.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: Documentación
  text: Despliegues progresivos y canaries
- link: /tracing/trace_explorer/
  tag: Documentación
  text: Trace Explorer
title: Configure el enriquecimiento de trazas de APM para Feature Flags
---
## Descripción general {#overview}

El enriquecimiento de trazas de APM adjunta automáticamente datos de evaluación de marcadores a sus trazas de APM. Cuando se evalúa un marcador durante una solicitud rastreada, el SDK registra qué marcadores se evaluaron y qué variantes se devolvieron. Estos datos se escriben en el tramo raíz y se procesan en el lado del servidor para que usted pueda:

- **Filtrar trazas por variante de feature flag** en [Trace Explorer][1] usando `@feature_flags.<flag_key>:<variant>` facetas.
- **Utilice la duración del tramo, la tasa de error y los atributos numéricos del tramo como métricas de guardrail** para canary rollouts.
- **Depurar problemas relacionados con feature flags** al ver qué feature flags estaban activas cuando ocurrió un error.

<div class="alert alert-warning">El enriquecimiento de trazas de APM es experimental y puede cambiar en una versión futura.</div>

El enriquecimiento de trazas de APM está disponible en los siguientes SDKs:

| Lenguaje | Versión mínima |
| -------- | --------------- |
| Go       | 2.12.0          |
| Java     | 1.69.0          |
| Node.js  | 6.24.0          |

Utilice esta configuración opcional después de que los marcadores se evalúen correctamente. Mantenga la fuente de configuración de marcadores de la aplicación al agregar tracing o enriquecimiento.

## Requisitos previos {#prerequisites}

Antes de configurar el enriquecimiento de trazas de APM, confirme lo siguiente:

- Los marcadores del lado del servidor ya están configuradas y los marcadores se están evaluando en su aplicación.
- [APM tracing][3] está habilitado y las trazas están llegando a Datadog.
- Para Java, `dd-java-agent` 1.69.0 o posterior se carga con `-javaagent`. Consulte [setup de tracing de Java][5].

## Cómo funciona el enriquecimiento de trazas de APM {#how-apm-trace-enrichment-works}

Cuando el enriquecimiento de trazas de APM está habilitado, el proveedor de OpenFeature de Datadog se conecta al ciclo de vida de evaluación:

1. Cada vez que se evalúa una feature flag, el SDK captura los metadatos de evaluación (ID de serie de la feature flag, clave de segmentación y valor de respaldo predeterminado).
2. Los metadatos se acumulan en el tramo raíz de la traza actual.
3. Cuando el tramo raíz finaliza, el SDK escribe los datos acumulados como etiquetas de tramo compactas (`ffe_flags_enc`, `ffe_subjects_enc`, `ffe_runtime_defaults`).
4. El backend de Datadog decodifica estas etiquetas y escribe `@feature_flags.<flag_key>` facetas legibles por humanos en el tramo, haciéndolas buscables en Trace Explorer.

Las etiquetas del lado del SDK son solo para transporte y se eliminan en el lado del servidor. Las etiquetas visibles para usted en Trace Explorer son las `@feature_flags.<flag_key>` facetas decodificadas.

## Habilitar el enriquecimiento de trazas de APM {#enable-apm-trace-enrichment}

Establezca la siguiente variable de entorno para habilitar el enriquecimiento de tramos:

{{< code-block lang="bash" >}}
DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
{{< /code-block >}}

Para los SDK enumerados anteriormente, esta variable activa enrichment cuando se inicializa el proveedor OpenFeature de Datadog. Node.js también admite la configuración a nivel de código como se muestra a continuación.

### Configuración específica del lenguaje {#language-specific-configuration}

{{< tabs >}}
{{% tab "Go" %}}

No se necesita configuración de código adicional. La variable de entorno `DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED` habilita el enriquecimiento de tramos cuando se inicializa `DatadogProvider`.

{{< code-block lang="go" filename="main.go" >}}
package main

import (
    "log"

    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    tracer.Start()
    defer tracer.Stop()

    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := provider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")
    // Flag evaluations now enrich APM spans automatically
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

Con tracing de APM de Java configurado, establezca `DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true` e inicie la aplicación con `dd-java-agent`:

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

Java también admite la propiedad del sistema `-Ddd.experimental.flagging.provider.span.enrichment.enabled=true` como alternativa a la variable de entorno de enrichment.

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");
// Flag evaluations now enrich APM spans automatically
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

También puede habilitar el enriquecimiento de tramos en el código:

Establezca solo la opción de enrichment a continuación. El ajuste externo `flaggingProvider.enabled` (en desuso) también selecciona la entrega del Agent cuando no hay una fuente explícita.

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';

tracer.init({
  experimental: {
    flaggingProvider: {
      spanEnrichment: {
        enabled: true,
      },
    },
  },
});
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Verificar el enriquecimiento de trazas de APM {#verify-apm-trace-enrichment}

Después de implementar con el enriquecimiento de tramos habilitado:

1. Genere solicitudes en su aplicación que evalúen los marcadores.
2. Vaya a [Trace Explorer][1] y busque una traza reciente de su servicio.
3. Abra una traza y busque los atributos `@feature_flags.<flag_key>` en el tramo raíz.

El SDK escribe etiquetas codificadas compactas (`ffe_flags_enc`, `ffe_subjects_enc`, `ffe_runtime_defaults`) en el tramo raíz. El backend de Datadog decodifica estos y produce facetas `@feature_flags.<flag_key>` legibles por humanos. Este procesamiento toma unos segundos después de que se ingiere el tramo.

Después del procesamiento del backend, el tramo raíz contiene atributos como los siguientes ejemplos:

| Atributo de ejemplo | Valor de ejemplo |
| --------- | ------------- |
| `@feature_flags.checkout-flow` | `treatment` |
| `@feature_flags.dark-mode` | `control` |

Cada clave de atributo es `@feature_flags.<flag_key>` y el valor es la variante devuelta por la evaluación.

### Solución de problemas {#troubleshooting}

Si los atributos `@feature_flags.<flag_key>` no aparecen en sus trazas:

- Confirme que el enriquecimiento de tramo esté habilitado (`DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true`).
- Verifique que su aplicación esté evaluando feature flags durante las solicitudes rastreadas. El enriquecimiento solo ocurre cuando se evalúa una feature flag mientras una traza está activa.
- Espere unos segundos después de que se ingiera el tramo. Las facetas `@feature_flags.<flag_key>` se derivan del procesamiento del backend y no aparecen en los metadatos sin procesar del tramo.
- Para depurar, inspeccione los metadatos sin procesar del tramo para buscar la etiqueta `ffe_flags_enc`. Si esta etiqueta está presente, el SDK está emitiendo datos de enriquecimiento. O el backend aún no lo ha procesado, o el marcador gate no está habilitada para su organización.
- Si las feature flags no se están evaluando en absoluto, consulte [Server-Side Feature Flags][2] para obtener información sobre la configuración y la solución de problemas específica del lenguaje.

## Buscar y filtrar por variante de Feature Flag {#search-and-filter-by-flag-variant}

Estos ejemplos utilizan las facetas `@feature_flags.<flag_key>` para filtrar trazas en Trace Explorer:

| Incidencia | Ejemplo de consulta |
| -------- | ------------- |
| Trazas para una variante específica de Feature Flag | `@feature_flags.checkout-flow:treatment` |
| Errores bajo una variante de Feature Flag | `@feature_flags.checkout-flow:treatment status:error` |
| Cualquier traza donde se evaluó un Feature Flag | `@feature_flags.checkout-flow:*` |
| Múltiples Feature Flags en la misma solicitud | `@feature_flags.checkout-flow:treatment @feature_flags.new-search:enabled` |
| Con alcance a servicio y entorno | `env:production service:api-gateway @feature_flags.rate-limit-v2:enabled` |

## Utilice trazas enriquecidas en todo Datadog {#use-enriched-traces-across-datadog}

Los atributos de los Feature Flags en las trazas están disponibles en todo Datadog:

- **Monitores**: Alertar cuando el recuento de errores para una variante específica supere un umbral para detectar regresiones específicas de la variante.
- **Dashboards**: Agregue un widget de series temporales que compare la latencia p99 entre variantes utilizando `@feature_flags.<flag_key>` como dimensión de agrupación.
- **Notebooks**: Cree un notebook de investigación que compare el rendimiento entre variantes de marcador.
- **Visualizaciones**: Utilice la Top List view en Trace Explorer para verificar que la distribución del tráfico de despliegue coincida con sus reglas de segmentación.

## Uso con canary rollouts {#use-with-canary-rollouts}

<div class="alert alert-info">Las métricas de guardrail de APM para canary rollouts están en Preview. Comuníquese con su representante de Datadog para solicitar acceso.</div>

El enrichment de traces de APM es necesario para usar métricas de APM como guardrails para [canary rollouts][4]. El enrichment asocia cada trace retenida con la asignación del marcador, la variante y el sujeto utilizados por el canary. Sin estos metadatos, el canary no puede comparar datos de APM entre los grupos de control y de tratamiento.

Los canary rollouts admiten las siguientes métricas de guardrail de APM:

- Duración media del tramo
- Tasa de error
- P90 de duración de tramo
- Promedio de un atributo numérico de tramo

El análisis de canary utiliza traces retenidas que coinciden con la consulta de métricas de APM. Un volumen bajo de traces retenidas puede retrasar una decisión hasta que haya suficientes sujetos y eventos muestreados disponibles. Para aumentar la muestra aleatoria retenida, configure la retención temporal de traces para el canary.

{{< img src="feature_flags/apm_canaries/apm-canary-metric-monitored-with-retention.png" alt="Configuración de canary con un guardrail de duración de tramo P90, acción de abortar, retención temporal de traces de APM y una variante de control." style="width:90%;" >}}

Para obtener instrucciones de configuración, consulte [Progressive Rollouts and Canaries][4].

## Límites {#limits}

El SDK aplica los siguientes límites por tramo para restringir el tamaño de la carga útil:

| Límite | Valor |
| ----- | ----- |
| IDs de serie de Feature Flag por tramo | 128 a 200 (varía según el SDK) |
| Asuntos por tramo | 10 a 25 (varía según el SDK) |
| Claves predeterminadas de tiempo de ejecución por tramo | 5 |
| Longitud predeterminada del valor de tiempo de ejecución | 64 caracteres (truncado) |

Las evaluaciones que excedan estos límites se descartarán para ese tramo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_explorer/
[2]: /es/feature_flags/server/
[3]: /es/tracing/
[4]: /es/feature_flags/use_cases/progressive_rollouts/
[5]: /es/tracing/trace_collection/dd_libraries/java/