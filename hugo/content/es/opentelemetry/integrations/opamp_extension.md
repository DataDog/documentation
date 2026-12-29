---
description: Utilice la extensión OpAMP de OpenTelemetry para ver la configuración
  y el estado del Collector de OpenTelemetry upstream en Fleet Automation.
further_reading:
- link: /opentelemetry/integrations/datadog_extension/
  tag: Documentación
  text: Extensión de Datadog
- link: /opentelemetry/integrations/collector_health_metrics/
  tag: Documentación
  text: Métricas de salud del colector
- link: /opentelemetry/fleet_automation/
  tag: Documentación
  text: Fleet Automation para Collectors de OpenTelemetry
- link: https://opentelemetry.io/docs/specs/opamp/
  tag: Sitio externo
  text: Especificación del Open Agent Management Protocol (OpAMP)
site_support_id: opamp_extension
title: Extensión OpAMP
---
{{< callout header="false" btn_hidden="true" >}}
La extensión OpAMP está en Preview.
{{< /callout >}}

## Descripción general {#overview}

La [extensión OpAMP de OpenTelemetry][1] utiliza el [Open Agent Management Protocol (OpAMP)][2] para conectar un Collector de OpenTelemetry (OTel) upstream a Datadog. El Collector informa su configuración, estado y componentes disponibles, los cuales puede ver en [Fleet Automation][3].

La extensión OpAMP es una alternativa a la [Datadog Extension][4], que es la forma recomendada de conectar Collectors upstream a Fleet Automation. La extensión OpAMP no admite la configuración remota del Collector.

La extensión OpAMP es parte de OpenTelemetry Collector Contrib. Está incluida en las distribuciones contrib y k8s del Collector de OpenTelemetry upstream, y puede agregarla a [compilaciones personalizadas][6]. El nivel de estabilidad upstream de la extensión es alfa.

<div class="alert alert-info">Si utiliza el <a href="/opentelemetry/setup/agent/#agents-collector">Collector del Agent</a> o el <a href="/opentelemetry/setup/ddot_collector/">Collector DDOT</a>, no necesita la extensión OpAMP. Ambos se conectan a Fleet Automation sin configuración adicional.</div>

## Configuración {#setup}

La extensión OpAMP requiere OpenTelemetry Collector Contrib v0.154.0 o posterior.

### 1. Agregue la extensión OpAMP a su configuración del Collector {#1-add-the-opamp-extension-to-your-collector-configuration}

Agregue la extensión `opamp` y enumérela bajo `service.extensions`:

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
```

Establezca las siguientes variables de entorno:

- `DD_OPAMP_ENDPOINT`: El punto de conexión de OpAMP de Datadog para su [sitio de Datadog][10].
- `DD_API_KEY`: Su [clave de API de Datadog][7].

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Establezca `DD_OPAMP_ENDPOINT` en el punto de conexión de OpAMP para su sitio de Datadog: {{< region-param key="opamp_endpoint" code="true" >}}.
{{< /site-region >}}

Las capacidades de `reports_health`, `reports_effective_config` y `reports_available_components` de la extensión están activadas de forma predeterminada. No las desactive. Fleet Automation las utiliza de la siguiente manera:

| Capacidad | Utilizada para | Si la desactiva |
|---|---|---|
| `reports_health` | Estado de salud del Collector en Fleet Automation | Fleet Automation no muestra el estado de salud del Collector. |
| `reports_effective_config` | La configuración del Collector y las recomendaciones basadas en ella | Las recomendaciones que dependen de la configuración no aparecen. |
| `reports_available_components` | Recomendaciones basadas en los componentes y versiones del Collector | Las recomendaciones que dependen de los componentes no aparecen. |

### 2. (Opcional) Identifique los Collectors individuales {#2-optional-identify-individual-collectors}

Fleet Automation identifica cada Collector mediante su `instance_uid` de OpAMP. Si no configura `instance_uid`, la extensión genera uno nuevo cada vez que se inicia el Collector. Después de cada implementación, Fleet Automation enumera los Collectors que ya no se ejecutan, y el estado de salud del Collector indica que ya no envían informes.

Para reducir este ruido y facilitar la identificación de los Collectors individuales:

- Etiquete sus Collectors en `service.telemetry.resource` y configure `include_resource_attributes` para que la extensión de OpAMP envíe las etiquetas a Fleet Automation:

  ```yaml
  extensions:
    opamp:
      agent_description:
        include_resource_attributes: true

  service:
    telemetry:
      resource:
        deployment.environment.name: production
        k8s.cluster.name: <CLUSTER_NAME>
  ```

- Asigne a cada Collector un ID de instancia persistente con el [OpAMP Supervisor][12], el cual genera y almacena el ID. En Kubernetes, esto requiere una imagen personalizada que incluya tanto el Supervisor como el Collector, y almacenamiento persistente para el ID. Para los Collectors de puerta de enlace, puede dejar `instance_uid` sin configurar.

### 3. Envíe la telemetría interna del Collector {#3-send-the-collectors-internal-telemetry}

Envíe las métricas internas del Collector a Datadog para monitorear el estado del Collector y el rendimiento de la canalización. Puede enviarlas directamente al punto de conexión de ingesta de métricas OTLP, o recopilarlas con el receptor de Prometheus. Para ambas configuraciones, consulte [Métricas de estado del Collector][8].

## Ejemplo de configuración de la extensión OpAMP {#opamp-extension-configuration-example}

El siguiente ejemplo combina la extensión OpAMP con la telemetría interna enviada al [punto de conexión de ingesta de métricas OTLP de Datadog][9]. Combínelo con su configuración existente del Collector, la cual define sus receptores, exportadores y canalizaciones:

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
  telemetry:
    metrics:
      readers:
        - periodic:
            interval: 10000
            exporter:
              otlp:
                protocol: http/protobuf
                endpoint: ${env:DD_OTLP_METRICS_ENDPOINT}
                temporality_preference: delta
                headers:
                  - name: dd-api-key
                    value: ${env:DD_API_KEY}
```

Establezca `DD_OTLP_METRICS_ENDPOINT` en el punto de conexión de ingesta de métricas OTLP para su [sitio de Datadog][10]: {{< region-param key="otlp_metrics_endpoint" code="true" >}}. Esta configuración omite los procesadores de canalización. Para agregar etiquetas de servidor y entorno, consulte [Métricas de estado del Collector][8].

## Ver el Collector en Fleet Automation {#view-the-collector-in-fleet-automation}

1. Vaya a [Fleet Automation][11].
1. Filtre por OTel Collectors.
1. Seleccione un Collector para abrir su panel de detalles.
1. Haga clic en la pestaña {{< ui >}}Configuration{{< /ui >}} para ver la configuración del Collector.

Para ver qué funciones de Fleet Automation admite cada tipo de Collector, consulte [Fleet Automation para Collectors de OpenTelemetry][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/opampextension
[2]: https://opentelemetry.io/docs/specs/opamp/
[3]: /es/opentelemetry/fleet_automation/
[4]: /es/opentelemetry/integrations/datadog_extension/
[6]: https://opentelemetry.io/docs/collector/custom-collector/
[7]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /es/opentelemetry/integrations/collector_health_metrics/
[9]: /es/opentelemetry/setup/otlp_ingest/metrics/
[10]: /es/getting_started/site
[11]: https://app.datadoghq.com/fleet
[12]: https://opentelemetry.io/docs/collector/management/