---
further_reading:
- link: /opentelemetry/setup/
  tag: Documentación
  text: Enviar datos de OpenTelemetry a Datadog
title: Métricas de Podman
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/podman_metrics.png" alt="El panel 'Containers - Overview', que muestra métricas de uso de CPU y memoria." style="width:100%;" >}}

El [receptor de Podman][1] recopila métricas que completan el panel [Containers - Overview][5].

Este panel muestra métricas de todos los entornos de ejecución de contenedores. Para ver sus datos de Podman, utilice la variable de plantilla {{< ui >}}runtime{{< /ui >}} en la parte superior del panel para seleccionar `podman`.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor de Podman][1].

## Configuración {#setup}

Este ejemplo utiliza identificadores de componentes de OpenTelemetry Collector Contrib v0.154.0. Para otras versiones o distribuciones, utilice los identificadores que admita su distribución.

El receptor de Podman lee el socket de la API de Podman, por lo que no se ejecuta en Windows. Antes de comenzar, active el servicio de la API de Podman: ejecute `sudo systemctl enable --now podman.socket` para Podman con privilegios de root, o `systemctl --user enable --now podman.socket` para Podman sin privilegios de root. Ejecute el Collector como un usuario que pueda leer el socket.

Agregue las siguientes líneas a su configuración de Collector:

```yaml
receivers:
  podman_stats:
    endpoint: unix:///run/podman/podman.sock
```

Este punto de conexión es el socket para Podman con privilegios de root. Podman se ejecuta sin privilegios de root de forma predeterminada. Para Podman sin privilegios de root, establezca `endpoint` en `unix:///run/user/<UID>/podman/podman.sock` y reemplace `<UID>` con el ID del usuario que ejecuta Podman.

Agregue `podman_stats` a la lista `receivers` de la canalización de métricas en su configuración. Mantenga los procesadores que ya están en esa canalización. La ingesta de métricas OTLP de Datadog solo acepta métricas delta, y este receptor produce sumas acumulativas, por lo que la canalización necesita `cumulativetodelta`. La [configuración de Collector recomendada][4] lo incluye.

Para ver todas las opciones de configuración, consulte la [documentación del receptor de Podman][1].

## Datos recopilados {#data-collected}

{{< mapping-table resource="podman.csv">}}

Para ver la asignación completa entre los nombres de métricas de OpenTelemetry y Datadog, consulte [Asignación de métricas de OpenTelemetry][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/podmanreceiver
[2]: /es/opentelemetry/guide/metrics_mapping/
[4]: /es/opentelemetry/setup/collector_exporter/
[5]: https://app.datadoghq.com/dash/integration/30657/containers---overview