---
description: Habilite el Agent Data Plane, una canalización de alto rendimiento que
  procesa el tráfico de DogStatsD en el Datadog Agent con un menor uso de CPU y memoria.
further_reading:
- link: /extend/dogstatsd/
  tag: Documentación
  text: Introducción a DogStatsD
- link: /extend/dogstatsd/high_throughput/
  tag: Documentación
  text: Envío de grandes volúmenes de métricas
- link: /metrics/guide/agent-side-tag-aggregation/
  tag: Documentación
  text: Agregación de etiquetas del lado del Agent
- link: /agent/architecture/
  tag: Documentación
  text: Arquitectura del Agent
title: Agent Data Plane
---
{{< callout url="#" header="false" btn_hidden="true" >}}
El Agent Data Plane está en Preview. Está deshabilitado de forma predeterminada, excepto para las implementaciones enumeradas en <a href="#default-enablement">Habilitación predeterminada</a>. Puede habilitarlo siguiendo las instrucciones de esta página.
{{< /callout >}}

## Descripción general {#overview}

El Agent Data Plane (ADP) es una canalización de datos de alto rendimiento que se ejecuta junto al Datadog Agent principal. Está diseñado para procesar telemetría de gran volumen con un uso de CPU y memoria menor y más predecible.

ADP implementa únicamente la canalización de DogStatsD. Cuando ADP está habilitado, recibe, agrega y reenvía todas las métricas, eventos y comprobaciones de servicio de DogStatsD en lugar del Agent principal. El Agent principal sigue procesando las métricas de las integraciones y las comprobaciones.

ADP se incluye con el Datadog Agent y no requiere una instalación por separado. Sus clientes, puertos y sockets de DogStatsD no cambian, y las métricas enviadas a Datadog son las mismas con o sin ADP.

## Requisitos previos {#prerequisites}

ADP requiere la versión 7.84.2 del Agent o posterior.

## Habilitación predeterminada {#default-enablement}

ADP está habilitado de forma predeterminada para los Agents de Linux implementados por el Datadog Operator cuando el Operator se instala con la versión 2.33.0 o posterior del [`datadog-operator` Helm chart][6], en todos los sitios de Datadog.

La configuración predeterminada se aplica solo cuando `spec.features.dataPlane.enabled` no está establecido en su recurso `DatadogAgent` y el Agent es de la versión 7.84.2 o posterior. Un ajuste explícito de `spec.features.dataPlane.enabled` siempre tiene prioridad.

Para desactivar el valor predeterminado para todos los recursos `DatadogAgent` administrados por el Operator, configure `defaultDataPlaneEnabled.linux` en `false` en `values.yaml` del chart `datadog-operator`:

{{< code-block lang="yaml" >}}
defaultDataPlaneEnabled:
  linux: false # true (default) or false
{{< /code-block >}}

### Registro de cambios {#changelog}

| Fecha       | Cambio | Versión |
|------------|--------|---------|
| 2026-11-19 | ADP habilitado de forma predeterminada para los Agents de Linux administrados por el Datadog Operator en todos los sitios. | `datadog-operator` Helm chart [2.33.0][9] |
| 2026-11-09 | ADP habilitado de forma predeterminada para los Agents de Linux administrados por el Datadog Operator en los sitios AP1 y AP2. | `datadog-operator` Helm chart [2.32.0][7] |

## Habilitar Agent Data Plane {#enable-the-agent-data-plane}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Con la versión 1.27.0 o posterior del Operator, agregue lo siguiente a su recurso `DatadogAgent`:

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true
  override:
    nodeAgent:
      image:
        tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Con la versión 3.202.5 o posterior del Helm chart, agregue lo siguiente a su `values.yaml`:

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
agents:
  image:
    tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Servidor" %}}

Agregue lo siguiente a su archivo [`datadog.yaml`][1] y, luego, [reinicie el Agent][2]:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

[1]: /es/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /es/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker y ECS" %}}

Configure la siguiente variable de entorno en el contenedor del Agent:

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Qué esperar {#what-to-expect}

Cuando ADP está habilitado:

- **Se ejecuta un nuevo contenedor o proceso**:
  - En Kubernetes, el pod del Agent incluye un contenedor `agent-data-plane`.
  - En Docker y ECS, un proceso `agent-data-plane` se ejecuta dentro del contenedor del Agent existente.
  - En hosts Linux, se ejecuta un servicio systemd `datadog-agent-data-plane`.
  - En hosts macOS, se ejecuta un servicio launchd `agent-data-plane`.
  - En hosts Windows, se ejecuta un proceso `agent-data-plane`, administrado por el Agent.
- **El uso de recursos cambia a ADP**: El contenedor o proceso `agent-data-plane` utiliza CPU y memoria para DogStatsD que el Agent principal utilizaba antes. Compare el uso de recursos en todo el Agent, no en un solo contenedor o proceso. Las cargas de trabajo de DogStatsD de alto volumen suelen experimentar una disminución neta.
- **ADP tiene su propio estado y registros**: La salida de [estado del Agent][2] incluye una sección **Agent Data Plane**. ADP escribe registros en `agent-data-plane.log` en el [directorio de registros del Agent][3].
- **Algunas opciones de ajuste de DogStatsD no tienen efecto**: Se ignoran opciones como `dogstatsd_pipeline_count`, `dogstatsd_queue_size`, `dogstatsd_mem_based_rate_limiter` y `dogstatsd_stats_enable`. Para obtener la lista completa de opciones admitidas, consulte la [referencia de configuración de ADP][4].

### Ejecute comandos de depuración de DogStatsD {#run-dogstatsd-debug-commands}

Cuando ADP está habilitado, ejecute los comandos de depuración de DogStatsD con el binario `agent-data-plane` en lugar del binario `agent`. Por ejemplo, para ver las métricas más procesadas:

{{< tabs >}}
{{% tab "Kubernetes" %}}

{{< code-block lang="shell" >}}
kubectl exec -it <AGENT_POD_NAME> -c agent-data-plane -- agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker" %}}

{{< code-block lang="shell" >}}
docker exec -it <AGENT_CONTAINER_NAME> agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Linux y macOS" %}}

{{< code-block lang="shell" >}}
sudo -u dd-agent /opt/datadog-agent/embedded/bin/agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Windows" %}}

Ejecute lo siguiente en PowerShell como administrador:

{{< code-block lang="powershell" >}}
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent\agent-data-plane.exe" dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

La siguiente tabla asigna los comandos principales del Agent a sus equivalentes en ADP:

| Comando principal del Agent                | Comando de ADP                                  |
|-----------------------------------|----------------------------------------------|
| `agent dogstatsd-stats`           | `agent-data-plane dogstatsd stats`           |
| `agent dogstatsd top`             | `agent-data-plane dogstatsd top`             |
| `agent dogstatsd-capture`         | `agent-data-plane dogstatsd capture`         |
| `agent dogstatsd-replay`          | `agent-data-plane dogstatsd replay`          |
| `agent dogstatsd dump-contexts`   | `agent-data-plane dogstatsd dump-contexts`   |

El comando `agent-data-plane dogstatsd stats` siempre está disponible. No necesita habilitar `dogstatsd_stats_enable` ni reiniciar el Agent.

### Telemetría del Agent {#agent-telemetry}

Si monitorea los aspectos internos de DogStatsD del Agent con la [integración de Go-Expvar][5], los contadores de DogStatsD del Agent principal informan `0` cuando ADP está habilitado. Es lo esperado, ya que ADP procesa ese tráfico. Las métricas internas de ADP se exponen a través del punto de conexión de telemetría de OpenMetrics del Agent (`localhost:5000/telemetry`) y están etiquetadas con `emitter:agent-data-plane`. Algunos nombres de métricas y etiquetas difieren de los emitidos por el Agent principal.

## Requisitos de recursos {#resource-requirements}

El uso de CPU de ADP escala con la cantidad de paquetes de DogStatsD recibidos por segundo. Su uso de memoria escala con la cantidad de contextos activos. Un contexto es una combinación única de un nombre de métrica y su conjunto de etiquetas. En Kubernetes, el contenedor `agent-data-plane` no tiene solicitudes ni límites de recursos de forma predeterminada.

Según sus paquetes de DogStatsD por segundo, utilice la siguiente tabla para establecer los recursos para el contenedor `agent-data-plane`:

| Paquetes por segundo | Solicitud de CPU | Solicitud y límite de memoria |
|--------------------|-------------|--------------------------|
| Menos de 1.000   | 150m        | 256Mi                    |
| 1.000 a 10.000    | 500m        | 2Gi                      |
| 10.000 a 50.000   | 2           | 2.5Gi                    |
| Más de 50.000   | 2 o más   | 2.5Gi o más            |

Si conoce la cantidad máxima de contextos activos, dimensione la memoria según esa cantidad. Establezca la solicitud y el límite de memoria en al menos 128 MiB más 2.5 KiB por contexto. Por ejemplo, 1.000.000 de contextos requieren aproximadamente 2.5Gi.

Datadog recomienda no establecer un límite de CPU en el contenedor `agent-data-plane`. El volumen de tráfico de DogStatsD puede fluctuar, y la limitación de CPU puede causar la pérdida de paquetes. Si su clúster requiere un límite de CPU, establézcalo muy por encima de los picos observados.

Para medir el volumen de DogStatsD, utilice las siguientes métricas del [punto de conexión de telemetría OpenMetrics](#agent-telemetry) del Agent (`localhost:5000/telemetry`):

| Medición        | Métrica                                             |
|--------------------|----------------------------------------------------|
| Paquetes por segundo | `dogstatsd__udp_packets`, `dogstatsd__uds_packets` |
| Contextos activos    | `aggregator__dogstatsd_contexts`                   |

Las métricas de paquetes son contadores, así que grafíquelas como una tasa para obtener paquetes por segundo. También puede ver los conteos de paquetes en la salida de [estado del Agent][2]. Aparecen en la sección **DogStatsD**, o en la sección **Agent Data Plane** cuando ADP está habilitado.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

{{< code-block lang="yaml" >}}
spec:
  override:
    nodeAgent:
      containers:
        agent-data-plane:
          resources:
            requests:
              cpu: 500m
              memory: 2Gi
            limits:
              memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

{{< code-block lang="yaml" >}}
agents:
  containers:
    agentDataPlane:
      resources:
        requests:
          cpu: 500m
          memory: 2Gi
        limits:
          memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

**Notas**:
- Estos valores se basan en el uso observado en toda la infraestructura de Datadog. Las cargas de trabajo con muchas métricas de distribución, alta cardinalidad de etiquetas o clientes de DogStatsD sin búfer pueden necesitar más recursos.
- Estos valores se aplican solo al contenedor `agent-data-plane`. Dimensione el contenedor `agent` principal por separado.

## Deshabilite Agent Data Plane {#disable-the-agent-data-plane}

Deshabilitar ADP devuelve el procesamiento de DogStatsD al Agent principal. Si ADP está [habilitado de forma predeterminada][8] para su implementación, utilice estos ajustes para deshabilitarlo.

Si está deshabilitando ADP debido a un problema, [envíe un flare][1] al soporte de Datadog primero. El flare incluye datos de diagnóstico de ADP solo mientras ADP se está ejecutando.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Configure lo siguiente en su recurso `DatadogAgent`:

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Configure lo siguiente en su `values.yaml`:

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Servidor" %}}

Configure lo siguiente en su archivo [`datadog.yaml`][1], luego [reinicie el Agent][2]:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: false
{{< /code-block >}}

[1]: /es/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /es/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker y ECS" %}}

Configure la siguiente variable de entorno en el contenedor del Agent:

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=false
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/troubleshooting/send_a_flare/
[2]: /es/agent/configuration/agent-status-page/
[3]: /es/agent/configuration/agent-log-files/
[4]: https://github.com/DataDog/saluki/blob/main/docs/agent-data-plane/configuration/configuration.md
[5]: /es/integrations/go_expvar/
[6]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog-operator
[7]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.32.0
[8]: #default-enablement
[9]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.33.0