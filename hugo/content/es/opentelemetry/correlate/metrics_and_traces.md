---
further_reading:
- link: /opentelemetry/setup/
  tag: Documentación
  text: Enviar datos de OpenTelemetry a Datadog
title: Correlacione trazas y métricas de OpenTelemetry
---
## Descripción general {#overview}

Correlacionar trazas con métricas de servidor le permite pasar de una solicitud lenta directamente a las métricas de CPU y memoria del servidor o contenedor en el que se ejecutó. Esto le ayuda a determinar si la contención de recursos fue la causa raíz de un problema de rendimiento.

La correlación entre trazas y métricas depende de los siguientes atributos de recurso:

- `host.name`: Para correlacionar con métricas de servidor (CPU, memoria, disco).
- `container.id`: Para correlacionar con métricas de contenedor.

## Requisitos {#requirements}

Antes de comenzar, asegúrese de haber configurado el [etiquetado de servicio unificado][1]. Esto es necesario para toda la correlación de datos en Datadog.

## Configuración {#setup}

Para correlacionar trazas y métricas, debe:

1. **Recopile métricas de servidor**: Debe tener configurado OpenTelemetry Collector para recopilar y enviar métricas de servidor a Datadog.

2. **Asegure un etiquetado consistente**: Sus trazas y métricas deben compartir un atributo `host.name` (para servidores) o `container.id` (para contenedores) consistente para que Datadog pueda vincularlas.


### 1. Recopile métricas de servidor {#1-collect-host-metrics}

Para recopilar métricas a nivel de sistema de su infraestructura, habilite el receptor `hostmetrics` en la configuración de su OpenTelemetry Collector. Este receptor recopila métricas como el uso de CPU, memoria, disco y red.

Agregue el receptor `hostmetrics` a la sección `receivers` de la configuración de su Collector y habilítelo en su canalización `metrics`:


```yaml
receivers:
  hostmetrics:
    collection_interval: 10s
    scrapers:
      cpu:
      memory:
      disk:
      ...

service:
  pipelines:
    metrics:
      receivers: [hostmetrics, ...]
      processors: [...]
      exporters: [...]
```

Para obtener la configuración completa y funcional, incluida la configuración específica de Kubernetes, consulte la documentación de [Métricas de servidor][2].

### 2. Asegure un etiquetado consistente de servidores y contenedores {#2-ensure-consistent-host-and-container-tagging}

Para que la correlación funcione, el atributo `host.name` (o `container.id`) en sus trazas debe coincidir con el atributo correspondiente en las métricas recopiladas por el receptor `hostmetrics`.

## Vea los datos correlacionados en Datadog {#view-correlated-data-in-datadog}

Después de que su aplicación envíe trazas y el Collector envíe métricas de servidor, puede ver la correlación en APM Trace View.

1. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3].
2. Busque una traza de su servicio instrumentado y haga clic en ella.
3. En el gráfico de llama de la traza, seleccione un tramo que se ejecutó en el servidor instrumentado.
4. En el panel de detalles, haga clic en la pestaña {{< ui >}}Infrastructure{{< /ui >}}. Debería ver las métricas del servidor, como la utilización de CPU y memoria, del servidor que ejecutó esa parte de la solicitud.

Esto le permite determinar inmediatamente si un pico en las métricas del servidor corresponde con el rendimiento de una solicitud específica.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /es/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces