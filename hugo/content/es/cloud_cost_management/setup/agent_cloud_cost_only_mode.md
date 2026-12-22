---
algolia:
  tags:
  - cloud cost only
  - cloud_cost_only
  - ccm mode
  - infrastructure mode
  - agent
description: Ejecute el Datadog Agent en modo Cloud Cost Only para habilitar la asignación
  de costos de contenedores y recomendaciones de cómputo sin Infrastructure ni Container
  Monitoring.
further_reading:
- link: /agent/configuration/infrastructure-modes/
  tag: Documentación
  text: Configure los modos de infraestructura del Agent
- link: /cloud_cost_management/allocation/container_cost_allocation/
  tag: Documentación
  text: Asignación de costos de contenedores
- link: /cloud_cost_management/recommendations/
  tag: Documentación
  text: Recomendaciones de Cloud Cost
title: Recopile datos de contenedores y servidores con el Agent en modo Cloud Cost
  Only
---
## Descripción general {#overview}

El modo Cloud Cost Only (`infrastructure_mode: cloud_cost_only`) es un modo del Datadog Agent que envía únicamente los datos que Cloud Cost Management (CCM) necesita para la asignación de costos de contenedores, la asignación de costos de volúmenes persistentes y las recomendaciones de dimensionamiento de cómputo. Los servidores y contenedores en este modo no se facturan por Infrastructure Monitoring ni por Container Monitoring.

Utilice el modo Cloud Cost Only cuando desee:

- **Usar CCM sin Infrastructure Monitoring**: Asigne costos de clúster de Kubernetes a cargas de trabajo y obtenga recomendaciones de cómputo sin monitorear los servidores en Datadog.
- **Extender la cobertura de CCM a servidores que no monitorea**: Si ejecuta el Agent en modo Full en algunos servidores, ejecútelo en modo Cloud Cost Only en el resto para que CCM cubra todo su entorno.

Para monitorear también estos servidores y contenedores con funciones de Datadog como paneles, monitores y Live Containers, mantenga el Agent en el [modo Full][1] predeterminado. CCM también utiliza datos de los Agents en modo Full.

## Requisitos {#requirements}

- **Plan**: Un plan Enterprise de Cloud Cost Management. Comuníquese con su equipo de cuenta de Datadog o con el [soporte de Datadog][2] para confirmar su plan antes de implementar Agents en este modo.
- **Versión del Agent**: Datadog Agent 7.82.0 o posterior. Para Kubernetes, Datadog recomienda la versión 7.86.0 o posterior, ya que las versiones anteriores requieren [una configuración adicional](#agent-versions-7820-to-785x).
- **Datos de costos en la nube**: Costos de [AWS][3], [Azure][4] o [Google Cloud][5] configurados en CCM. CCM asigna los costos de su factura de la nube a los servidores y contenedores que reporta el Agent.
- **Recopilador**: El Datadog Agent. Los recopiladores de OpenTelemetry no admiten el modo Cloud Cost Only.

## Capacidades por modo {#capabilities-by-mode}

| Capacidad | Cloud Cost Only | Full (predeterminado) |
|---|---|---|
| [Asignación de costos de contenedores][6] (Kubernetes) | {{< X >}} | {{< X >}} |
| Asignación de costos de volúmenes persistentes | {{< X >}} | {{< X >}} |
| [Recomendaciones de ajuste de tamaño de cómputo](#supported-recommendations) | {{< X >}} | {{< X >}} |
| Métricas de costos de CCM en paneles, monitores y Metrics Explorer | {{< X >}} | {{< X >}} |
| Métricas personalizadas y verificaciones personalizadas | {{< X >}} | {{< X >}} |
| Métricas del Agent en paneles, monitores y Metrics Explorer | | {{< X >}} |
| Vistas de Infrastructure List, mapa de servidores y contenedores | | {{< X >}} |
| Live Containers y Live Processes | | {{< X >}} |

**Nota**: Las métricas de [verificaciones personalizadas][7] (verificaciones con el prefijo `custom_`) y las métricas que envía a través de DogStatsD funcionan de la misma manera en ambos modos. Están disponibles en todo Datadog y se facturan como [métricas personalizadas][8].

## Configurar el modo Cloud Cost Only {#set-up-cloud-cost-only-mode}

Establezca el modo al instalar el Agent para que el servidor informe en el modo Cloud Cost Only desde su primera conexión a Datadog. Datadog factura Infrastructure Monitoring por todo el tiempo que un servidor informe en modo Full.

### Kubernetes {#kubernetes}

Establezca `DD_INFRASTRUCTURE_MODE` en `cloud_cost_only` en cada componente del Agent en el clúster: el Agent de nodo, el Cluster Agent y, si los usa, los Cluster Check Runners. Si solo lo establece en el Agent de nodo, el Cluster Agent seguirá informando en modo Full.

Siga las [instrucciones de instalación de Kubernetes][9] para su método de instalación y agregue la siguiente configuración.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

En `spec.global.env`, establezca `DD_INFRASTRUCTURE_MODE`. Las variables de entorno globales se aplican al Agent de nodo, al Cluster Agent y a los Cluster Check Runners.

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_INFRASTRUCTURE_MODE
        value: cloud_cost_only
  features:
    orchestratorExplorer:
      enabled: true
{{< /code-block >}}

Aplique la configuración:

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

En Helm, `datadog.env` se aplica solo a los Agents de nodo. Establezca `DD_INFRASTRUCTURE_MODE` en `datadog.env`, `clusterAgent.env` y `clusterChecksRunner.env`.

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
datadog:
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
  orchestratorExplorer:
    enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterAgent:
  enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterChecksRunner:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
{{< /code-block >}}

Instale o actualice la versión:

```shell
helm upgrade --install datadog-agent datadog/datadog -f datadog-values.yaml
```

{{% /tab %}}
{{< /tabs >}}

Reemplace `<CLUSTER_NAME>` con el nombre de su clúster y `<DATADOG_SITE>` con {{< region-param key="dd_site" code="true" >}}.

#### Versiones del Agent 7.82.0 a 7.85.x {#agent-versions-7820-to-785x}

Si su clúster ejecuta el Agent 7.82.0 a 7.85.x y no puede actualizarlo, agregue también la siguiente configuración para que Datadog trate los recursos de Kubernetes del clúster como Cloud Cost Only:

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    orchestratorExplorer:
      enabled: true
      extraTags:
        - infra_mode:cloud_cost_only
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
clusterAgent:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
    - name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
      value: "infra_mode:cloud_cost_only"
```

{{% /tab %}}
{{< /tabs >}}

Después de actualizar a 7.86.0 o posterior, puede eliminar esta configuración.

### Hosts {#hosts}

{{< tabs >}}
{{% tab "Linux" %}}

Reemplace `<API_KEY>` con su [clave de API de Datadog][101] y `<DATADOG_SITE>` con {{< region-param key="dd_site" code="true" >}}:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DATADOG_SITE>" \
DD_INFRASTRUCTURE_MODE="cloud_cost_only" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Windows" %}}

Reemplace `<API_KEY>` con su [clave de API de Datadog][101] y `<DATADOG_SITE>` con {{< region-param key="dd_site" code="true" >}}:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DATADOG_SITE>" DD_INFRASTRUCTURE_MODE="cloud_cost_only"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Agent existente" %}}

1. [Actualice el Agent][101] a la versión 7.82.0 o posterior. Para verificar la versión instalada, ejecute `datadog-agent version` o abra [Fleet Automation][102].
1. En el [archivo de configuración del Agent][103], agregue `infrastructure_mode` en el nivel raíz:

    {{< code-block lang="yaml" filename="datadog.yaml" >}}
infrastructure_mode: cloud_cost_only
    {{< /code-block >}}

1. [Reinicie el Agent][104].

[101]: /es/agent/guide/upgrade_agent_fleet_automation/
[102]: https://app.datadoghq.com/fleet
[103]: /es/agent/configuration/agent-configuration-files/
[104]: /es/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{< /tabs >}}

### Habilite las integraciones en la nube para obtener recomendaciones {#enable-cloud-integrations-for-recommendations}

Las recomendaciones de ajuste de tamaño también utilizan métricas de las integraciones de [AWS][10], [Azure][11] y [Google Cloud][12], como el rendimiento y las operaciones de disco. Habilite la integración para cada cuenta de nube de cuyos recursos desee obtener recomendaciones. Sin la integración, CCM genera menos recomendaciones.

Las integraciones en la nube se facturan según su precio estándar. El modo Cloud Cost Only se aplica únicamente a los datos que envía el Agent.

## Evite cargos de infraestructura inesperados {#avoid-unexpected-infrastructure-charges}

El modo Cloud Cost Only se aplica únicamente a los datos del Agent. Lo siguiente aún puede generar cargos por Infrastructure Monitoring o Container Monitoring:

- **Integraciones de nube y virtualización**: Si la integración de AWS, Azure, Google Cloud, vSphere, Proxmox o Nutanix descubre una VM, esa VM puede facturarse como un servidor de infraestructura incluso si su Agent se ejecuta en modo Cloud Cost Only. Para evitar esto, excluya esas VM de la recopilación de servidores de la integración (por ejemplo, con los [filtros de recopilación de recursos de la integración de AWS][13]) y permita que el Agent recopile los datos que CCM necesita.
- **Componentes del Agent que permanecen en modo Full**: En Kubernetes, cualquier Agent de nodo, Cluster Agent o Cluster Check Runner sin `DD_INFRASTRUCTURE_MODE=cloud_cost_only` informa en modo Full.
- **Uso antes del cambio**: Se factura a los servidores por el tiempo que informaron en modo Full antes de configurar el modo Cloud Cost Only.
- **Productos que requieren Infrastructure Monitoring**: Productos como Kubernetes Autoscaling necesitan Agents en modo Full.

Para verificar qué servidores siguen informando en modo Full, consulte [Verifique el modo](#verify-the-mode).

## Verifique el modo {#verify-the-mode}

1. Vaya a [Fleet Automation][14] y seleccione la pestaña {{< ui >}}View Agents{{< /ui >}}.
1. En el menú desplegable {{< ui >}}Group by{{< /ui >}}, seleccione {{< ui >}}Infrastructure Mode{{< /ui >}}.
1. Confirme que sus servidores estén en el grupo `cloud_cost_only`. Los servidores del grupo `full` siguen informando en modo Full.

Para verificar un Agent, ejecute `datadog-agent config | grep infrastructure_mode` en el servidor, o `kubectl exec` en el pod del Agent o del Cluster Agent y ejecute `agent config | grep infrastructure_mode`.

Después de que el Agent informe durante unas horas, los costos de los contenedores aparecerán en la página [Containers][15] de CCM.

## Recomendaciones admitidas {#supported-recommendations}

Con los Agents en modo Cloud Cost Only, CCM genera las siguientes recomendaciones:

| Cloud | Recomendaciones |
|---|---|
| AWS | Downsize EC2 Instance, Terminate Unused EC2 Instance, Downsize Auto Scaling Group |
| Azure | Downsize Azure VM Instance, Delete Azure VM Instance |
| Google Cloud | Downsize Compute Instance, Delete Compute Instance |

## Datos recopilados {#data-collected}

CCM utiliza los siguientes datos de los Agents en modo Cloud Cost Only y de las integraciones en la nube.

**Métricas del Agent**:

- `kubernetes.cpu.usage.total`
- `kubernetes.memory.usage`
- `kubernetes_state.pod.uptime`
- `kubernetes.kubelet.volume.stats.used_bytes`
- `kubernetes.kubelet.volume.stats.available_bytes`
- `gpu.gr_engine_active`
- `system.cpu.user`
- `system.mem.pct_usable`
- `system.net.bytes_rcvd`
- `system.net.bytes_sent`

**Recursos**: pods de Kubernetes, nodos, volúmenes persistentes y reclamaciones de volúmenes persistentes; contenedores; y servidores.

**Métricas de integración en la nube** (cuando la integración está habilitada):

- Bytes y operaciones de lectura y escritura de volúmenes EBS (`aws.ebs.volume_*`)
- Bytes y operaciones de lectura y escritura de discos administrados de Azure (`azure.compute_disks.composite_disk_*`)
- Bytes y operaciones de lectura y escritura de discos de Google Cloud (`gcp.gce.instance.disk.*`)

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/configuration/infrastructure-modes/#full
[2]: /es/help/
[3]: /es/cloud_cost_management/setup/aws/
[4]: /es/cloud_cost_management/setup/azure/
[5]: /es/cloud_cost_management/setup/google_cloud/
[6]: /es/cloud_cost_management/allocation/container_cost_allocation/
[7]: /es/extend/custom_checks/
[8]: /es/metrics/custom_metrics/
[9]: /es/containers/kubernetes/installation/
[10]: /es/integrations/amazon_web_services/
[11]: /es/integrations/azure/
[12]: /es/integrations/google_cloud_platform/
[13]: /es/integrations/amazon_web_services/#resource-collection
[14]: https://app.datadoghq.com/fleet
[15]: https://app.datadoghq.com/cost/containers