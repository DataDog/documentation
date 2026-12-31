---
aliases:
- /es/logs/faq/how-to-set-up-only-logs
further_reading:
- link: /containers/docker/log/?tab=containerinstallation
  tag: Documentación
  text: Log Collection de Docker
- link: /containers/kubernetes/log/
  tag: Documentación
  text: Log Collection de Kubernetes
title: Use el Datadog Agent solo para Log Collection
---
<div class="alert alert-warning">Deshabilitar las cargas útiles detiene todo el envío de métricas desde el servidor, incluidas las métricas de tiempo de ejecución de APM y las Custom Metrics. Si este servidor también envía datos de APM, siga las indicaciones correspondientes a su plan de APM:
<ul>
<li><strong>APM adquirido con Infrastructure Monitoring</strong>: No deshabilite las cargas útiles. Infrastructure Monitoring es un requisito previo para APM.</li>
<li><strong>APM adquirido sin Infrastructure Monitoring</strong>: En lugar de deshabilitar las cargas útiles, establezca el <a href="/agent/configuration/infrastructure-modes/#none">modo de infraestructura</a> del Agent en <code>none</code> (Agent v7.77.0+). El Agent continúa enviando trazas de APM, métricas de tiempo de ejecución y Custom Metrics.</li>
</ul>
Si no está seguro de qué plan tiene, no deshabilite las cargas útiles. Comuníquese con su representante de cuenta o <a href="mailto:success@datadoghq.com">success@datadoghq.com</a>.</div>

Para deshabilitar las cargas útiles, debe estar ejecutando Agent v6.4+. Esto deshabilita el envío de datos de métricas (incluidas las Custom Metrics) para que los servidores dejen de aparecer en Datadog. Siga estos pasos:

{{< tabs >}}
{{% tab "Servidor " %}}

1. Abra el [archivo de configuración datadog.yaml][1].
2. Agregue `enable_payloads` como un atributo de nivel superior en cualquier parte del archivo de configuración con los siguientes ajustes:

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [Configure el Agent para recopilar Logs][2].
4. [Reinicie el Agent][3].

[1]: /es/agent/configuration/agent-configuration-files/
[2]: /es/logs/log_collection/
[3]: /es/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Si está utilizando el Agent en contenedor de Docker, establezca las siguientes variables de entorno en `false`:
- `DD_ENABLE_PAYLOADS_EVENTS`
- `DD_ENABLE_PAYLOADS_SERIES`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS`
- `DD_ENABLE_PAYLOADS_SKETCHES`

Aquí tiene un ejemplo de cómo incluir estos ajustes en su comando docker run:

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
           -e DD_PROCESS_AGENT_ENABLED=false \
           -e DD_PROCESS_CONFIG_CONTAINER_COLLECTION_ENABLED=false \
           -v /var/run/docker.sock:/var/run/docker.sock:ro \
           -v /proc/:/host/proc/:ro \
           -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \
           -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
           registry.datadoghq.com/agent:latest
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Si está implementando el Agent en Kubernetes, realice los siguientes cambios en su chart de Helm además de la configuración del Agent:

```yaml
 ## Send logs only
clusterAgent:
  enabled: false
datadog:
[...]
  processAgent:
    enabled: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}