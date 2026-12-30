---
description: Configuración de Network Path
further_reading:
- link: https://www.datadoghq.com/blog/datadog-network-path-monitoring/
  tag: Blog
  text: Obtenga visibilidad completa de la red de extremo a extremo con Network Path
    y haga un seguimiento de SD-WAN.
- link: /network_monitoring/cloud_network_monitoring/guide/detecting_application_availability/
  tag: Guía
  text: Detección de disponibilidad de aplicaciones mediante Network Insights
- link: /network_monitoring/network_path/guide/traceroute_variants/
  tag: Guía
  text: Variantes de traceroute de Network Path
is_beta: true
title: Configuración
---
## Descripción general {#overview}

La configuración de Network Path implica configurar su entorno para hacer un seguimiento y trazar las rutas de red entre sus servicios y puntos finales. Esto ayuda a identificar cuellos de botella, problemas de latencia y posibles puntos de falla en su infraestructura de red. Network Path le permite configurar manualmente rutas de red individuales, descubrirlas automáticamente o utilizar ambos métodos simultáneamente, según sus necesidades.

**Nota**: Si su configuración de red restringe el tráfico saliente, siga las instrucciones de configuración en la documentación de [Configuración de proxy del Agent][2].

## Configuración {#setup}

### Elija un tipo de prueba {#choose-a-test-type}

| Tipo de prueba | Qué supervisa | Ideal para | Crear en la UI (Preview) |
|-----------|------------------|----------|----------------------------|
| **[Pruebas&nbsp;programadas](#scheduled-tests)** | Destinos que usted define | Un conjunto conocido de endpoints, como APIs críticas o servicios de socios | Sí |
| **[Pruebas&nbsp;dinámicas](#dynamic-tests)** | Destinos descubiertos a partir del tráfico observado por [Cloud Network Monitoring][1] | Visibilidad amplia sin listar cada destino | Solo filtros |
| **[Dynamic&nbsp;Tests&nbsp;for&nbsp;NetFlow](#dynamic-tests-for-netflow-experimental)** (Experimental) | IPs de destino observadas en [NetFlow Monitoring][6] | Visibilidad de ruta salto a salto para tráfico de NetFlow | No |

Estos tipos de prueba se ejecutan en sus Datadog Agents, y usted puede configurar cada tipo en los archivos de configuración del Agent.

### Elija un método de configuración {#choose-a-setup-method}

| Método | Pruebas ejecutadas desde | Dónde configura las pruebas |
|--------|----------------|---------------------------|
| **[UI](#create-tests-in-the-ui)** (Preview) | Sus Datadog Agents | En la UI de Network Path, después de una configuración única en cada Agent que desee seleccionar como destino |
| **[Archivos de configuración del Agent](#configure-tests-in-the-agent-configuration)** | Sus Datadog Agents | En los archivos de configuración de cada servidor |
| **[Synthetic Monitoring][15]** | Ubicaciones gestionadas por Datadog | En Synthetic Monitoring, como pruebas Synthetic |

Puede utilizar la UI y los archivos de configuración del Agent en el mismo Agent. Para Synthetic Monitoring, consulte [Network Path Testing en Synthetic Monitoring][15].

### Crear pruebas en la UI (Preview) {#create-tests-in-the-ui}

Cree y gestione pruebas programadas desde la UI de [Network Path][4] y establezca los filtros que controlan qué conexiones supervisan las pruebas dinámicas. Usted activa las pruebas dinámicas en la configuración del Agent, como se muestra en el paso 3 a continuación. Datadog envía estas configuraciones a los Agents seleccionados a través de [Remote Configuration][16], por lo que los cambios posteriores en la UI se aplican sin reiniciar el Agent.

**Un Agent aparece como elegible en el flujo de trabajo de creación de pruebas solo después de completar toda la siguiente configuración.**

#### Requisitos previos {#prerequisites}

- El Agent `v7.83.2+` está instalado.
- [Remote Configuration][17] está habilitada para su organización y para la clave de API del Agent.
- Su rol de Datadog tiene el permiso **Network Path Remote Configuration Write** (`network_path_config_settings_write`).
- Para pruebas dinámicas: [Cloud Network Monitoring][1] está habilitado.

#### Configure el Agent {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. Habilite el módulo `system-probe` traceroute en `/etc/datadog-agent/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

   En el Agent `v7.84+`, omita este paso si solo crea pruebas dinámicas. El Agent habilita el módulo de traceroute automáticamente para esas pruebas.

2. Habilite Network Path Remote Configuration en `/etc/datadog-agent/datadog.yaml`:

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Para pruebas dinámicas, habilite también el monitoreo de conexiones en `/etc/datadog-agent/datadog.yaml`. La sección `network_path` completa se ve así:

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Reinicie el Agent.

{{% /tab %}}
{{% tab "macOS" %}}

1. Habilite el módulo `system-probe` traceroute en `/opt/datadog-agent/etc/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

   En el Agent `v7.84+`, omita este paso si solo crea pruebas dinámicas. El Agent habilita el módulo de traceroute automáticamente para esas pruebas.

2. Habilite Network Path Remote Configuration en `/opt/datadog-agent/etc/datadog.yaml`:

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Para pruebas dinámicas, habilite también el monitoreo de conexiones en `/opt/datadog-agent/etc/datadog.yaml`. La sección `network_path` completa se ve así:

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Reinicie el Agent.

{{% /tab %}}
{{% tab "Windows" %}}

1. Habilite el módulo de traceroute `system-probe` en `%ProgramData%\Datadog\system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

   En el Agent `v7.84+`, omita este paso si solo crea pruebas dinámicas. El Agent habilita el módulo de traceroute automáticamente para esas pruebas.

2. Habilite Network Path Remote Configuration en `%ProgramData%\Datadog\datadog.yaml`:

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Para pruebas dinámicas, habilite también el monitoreo de conexiones en `%ProgramData%\Datadog\datadog.yaml`. La sección `network_path` completa se ve así:

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Reinicie el Agent.

{{% /tab %}}
{{< /tabs >}}

Después de que el Agent se reinicie, vaya a [Network Path][4] y cree una prueba. El Agent aparece como elegible. Si no es así, confirme la versión del Agent, que Remote Configuration esté habilitada para la clave de API del Agent y que `network_path.remote_config.enabled` sea `true`.

### Configure las pruebas en la configuración del Agent {#configure-tests-in-the-agent-configuration}

Para configurar las pruebas en los archivos de configuración del Agent en su lugar, configure uno o más tipos de prueba: [pruebas programadas](#scheduled-tests), [pruebas dinámicas](#dynamic-tests) o [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental). Puede usar un tipo por sí solo o combinarlos.

### Pruebas programadas {#scheduled-tests}

Puede hacer un seguimiento de rutas de red específicas definiéndolas en el archivo de configuración del Agent ubicado en `/etc/datadog-agent/conf.d/network_path.d/conf.yaml`.

Para comenzar, copie la [configuración de ejemplo][5], elimine la extensión `.example` y actualícela con la configuración deseada, o utilice una de las configuraciones específicas del entorno a continuación. Para la optimización del rendimiento en entornos grandes, consulte [aumentar el número de trabajadores](#increase-the-number-of-workers).

{{< tabs >}}
{{% tab "Linux" %}}

Se requiere el Agent `v7.59+`.

1. Habilite el módulo `system-probe` traceroute en `/etc/datadog-agent/system-probe.yaml` agregando lo siguiente:

   ```
   traceroute:
     enabled: true
   ```

2. Habilite `network_path` para supervisar nuevos destinos desde este Agent mediante la creación o edición del archivo `/etc/datadog-agent/conf.d/network_path.d/conf.yaml`:

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

{{% /tab %}}
{{% tab "macOS" %}}

Se requiere el Agent `v7.75+`.

1. Habilite el módulo `system-probe` traceroute en `/opt/datadog-agent/etc/system-probe.yaml` agregando lo siguiente:

   ```
   traceroute:
     enabled: true
   ```

2. Habilite `network_path` para supervisar nuevos destinos desde este Agent mediante la creación o edición del archivo `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml`:

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

{{% /tab %}}
{{% tab "Windows" %}}

Se requiere el Agent `v7.72+`.

1. Habilite el módulo de traceroute `system-probe` en `%ProgramData%\Datadog\system-probe.yaml` agregando lo siguiente:

   ```
   traceroute:
     enabled: true
   ```

2. Habilite `network_path` para hacer un seguimiento de nuevos destinos desde este Agent creando o editando el archivo `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml`:

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack, syn_socket (Windows only)
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: TCP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
    ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

{{% /tab %}}
{{% tab "Helm" %}}

Se requiere el Agent `v7.59+`.

<div class="alert alert-info">Se requiere Helm chart v3.109.1+. Para obtener más información, consulte la <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">documentación de Datadog Helm Chart</a> y la documentación <a href="https://docs.datadoghq.com/containers/kubernetes/integrations/?tab=helm#configuration">para Kubernetes y Integrations.</a></div>

Para habilitar Network Path en nodos de Kubernetes con Linux usando Helm, agregue lo siguiente a su archivo `values.yaml`.

  ```yaml
  datadog:
    traceroute:
      enabled: true
    confd:
      network_path.yaml: |-
        init_config:
          min_collection_interval: 60 # in seconds, default 60 seconds
        instances:
          # configure the endpoints you want to monitor, one check instance per endpoint
          # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

          - hostname: api.datadoghq.eu # endpoint hostname or IP
            protocol: TCP
            port: 443
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"
            min_collection_interval: 120 # set min_collection_interval at the instance level
            ## optional configs:
            # max_ttl: 30 # max traceroute TTL, default is 30
            # timeout: 1000 # timeout in milliseconds per hop, default is 1s
            # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
            # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
            # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

          # more endpoints
          - hostname: 1.1.1.1 # endpoint hostname or IP
            protocol: UDP
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"

```

{{% /tab %}}
{{% tab "Autodiscovery (Kubernetes)" %}}
Datadog Autodiscovery allows you to enable Network Path on a per-service basis through Kubernetes annotations. 

<div class="alert alert-info">Helm chart v3.109.1+ is required. For more information, see the <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">Datadog Helm Chart documentation</a>.</div>

1. Enable the traceroute module in the Datadog `values.yaml` file, which the Network Path integration depends on.

   ```yaml
   datadog:
     traceroute:
       enabled: true
   ```

2. After the module is enabled, Datadog automatically detects Network Path annotations added to your Kubernetes pod. For more information, see [Kubernetes and Integrations][2].

   ```yaml
   apiVersion: v1
   kind: Pod
   # (...)
   metadata:
     name: '<POD_NAME>'
     annotations:
       ad.datadoghq.com/<CONTAINER_NAME>.checks: |
         {
           "network_path": {
             "init_config": {
               "min_collection_interval": 300
             },
             "instances": [
               {
                 "protocol": "TCP",
                 "port": 443,
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "api.datadoghq.eu"
               },
               {
                 "protocol": "UDP",
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "1.1.1.1"
               }
             ]
           }
         }
       # (...)
   spec:
     containers:
       - name: '<CONTAINER_NAME>'
   # (...)
   ```
    If you define pods indirectly (with deployments, ReplicaSets, or ReplicationControllers), add pod annotations under `spec.template.metadata`.

[1]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/README.md#enabling-system-probe-collection
[2]: https://docs.datadoghq.com/es/containers/kubernetes/integrations/?tab=annotations#configuration

{{% /tab %}}
{{< /tabs >}}

#### Increase the number of workers 

Network Path monitoring for individual paths runs as an Agent Integration. The number of concurrent workers is controlled by the `check_runners` setting in the `datadog.yaml` file.

To increase the number of workers, add the following configuration to your `datadog.yaml` file:

```yaml
## @param check_runners - integer - optional - default: 4
## @env DD_CHECK_RUNNERS - integer - optional - default: 4
## The `check_runners` refers to the number of concurrent check runners available for check instance execution.
## The scheduler attempts to spread the instances over the collection interval and will _at most_ be
## running the number of check runners instances concurrently.
##
## The level of concurrency has effects on the Agent's: RSS memory, CPU load, resource contention overhead, etc.
#
check_runners: <NUMBER_OF_WORKERS>
```

### Dynamic tests 

**Prerequisites**: [CNM][1] must be enabled.

Configure dynamic tests to allow the Agent to automatically discover and monitor network paths based on actual network traffic, eliminating the need to manually configure individual endpoints. See [filter syntax](#filter-syntax) to include/exclude domain or IPs.

{{< tabs >}}
{{% tab "Linux" %}}

Se requiere el Agent `v7.73+`.

1. (Agent `v7.83` y versiones anteriores) Habilite el módulo `system-probe` traceroute en `/etc/datadog-agent/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. Habilite `network_path` para hacer un seguimiento de las conexiones CNM creando o editando el archivo `/etc/datadog-agent/datadog.yaml`:

    ```yaml
    network_path:
      connections_monitoring:
        enabled: true
      # collector:
        # workers: <NUMBER OF WORKERS> # default 4
    ```

    For additional configuration options, see the [example config][3], or use the following:

    ```yaml
    network_path:
      connections_monitoring:
        ## @param enabled - boolean - optional - default: false
        ## Enable network path collection for CNM connections. Required for dynamic tests.
        #
        enabled: true
      collector:
        ## @param workers - integer - optional - default: 4
        ## Number of workers that can collect paths in parallel
        #
        # workers: <NUMBER OF WORKERS> # default 4

        # @param pathtest_interval - string - optional - default: "30m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
        # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
        # pathtest_interval: "30m"

        # @param pathtest_ttl - string - optional - default: "70m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
        # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
        # The TTL is reset each time the connection is seen again.
        # pathtest_ttl: "70m"

        ## @param filters - list - optional
        ## Include or exclude specific domains or IP ranges from dynamic monitoring.
        ## Filters are applied sequentially, with later filters taking precedence.
        ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
        #
        # filters:
        #   - match_domain: '*.example.com'
        #     type: exclude
        #   - match_ip: 10.0.0.0/8
        #     type: exclude
        #   - match_domain: 'api.datadoghq.com'
        #     type: include

    ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example

{{% /tab %}}
{{% tab "macOS" %}}

Se requiere el Agent `v7.79+`.

1. (Agent `v7.83` y versiones anteriores) Habilite el módulo `system-probe` traceroute en `/opt/datadog-agent/etc/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. Agregue detalles de configuración adicionales en el archivo `/opt/datadog-agent/etc/datadog.yaml` o consulte el [archivo de configuración de ejemplo][3]:

   <div class="alert alert-info">En <a href="/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path">dispositivos de usuario final</a>, las pruebas dinámicas básicas ya están habilitadas. Omita este paso para mantener las pruebas dinámicas básicas. Complete este paso solo cuando desee pruebas dinámicas completas, las cuales reemplazan a las pruebas dinámicas básicas. </div> Nota: Las pruebas dinámicas completas pueden generar cargos.

   ```yaml
   network_path:
     connections_monitoring:
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_darwin.yaml.example

{{% /tab %}}
{{% tab "Windows" %}}

Se requiere el Agent `v7.73+`.

1. (Agent `v7.83` y versiones anteriores) Habilite el módulo `system-probe` traceroute en `%ProgramData%\Datadog\system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. Habilite `network_path` para supervisar las conexiones CNM mediante la creación o edición del archivo `%ProgramData%\Datadog\datadog.yaml`:

   <div class="alert alert-info">En <a href="/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path">dispositivos de usuario final</a>, las pruebas dinámicas básicas ya están habilitadas. Omita este paso para mantener las pruebas dinámicas básicas. Complete este paso solo cuando desee pruebas dinámicas completas, las cuales reemplazan a las pruebas dinámicas básicas.</div>
   
    Note: Full dynamic tests may incur charges.

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
     # collector:
       # workers: <NUMBER OF WORKERS> # default 4
   ```

   Para opciones de configuración adicionales, consulte el [archivo de configuración de ejemplo][3] o utilice lo siguiente:

   ```yaml
   network_path:
     connections_monitoring:
       ## @param enabled - boolean - optional - default: false
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       #
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. Reinicie el Agent después de realizar estos cambios de configuración para comenzar a ver las rutas de red.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_windows.yaml.example

{{% /tab %}}
{{% tab "Helm" %}}

Se requieren el Agent `v7.73+` y el Helm chart `v3.124.0+`. La configuración de filtros requiere adicionalmente el Agent `v7.83.2+` y el Helm chart `v3.249.0+`.

Para habilitar Network Path en nodos de Kubernetes con Linux usando Helm, agregue lo siguiente a su archivo `values.yaml`.
Para obtener más información, consulte la [documentación de Datadog Helm Chart][1] y la documentación de [Kubernetes and Integrations][2].

```yaml
# Network Path filters require Agent v7.83.2+.
# agents:
#   image:
#     tag: "<AGENT_VERSION>"

datadog:
  ## Required with Agent versions earlier than v7.84, which don't enable the traceroute module automatically,
  ## and with Helm chart versions earlier than v3.263.0, which set this option to false by default.
  traceroute:
    enabled: true

  ## Enable Cloud Network Monitoring, which is required for dynamic tests.
  networkMonitoring:
    enabled: true

  networkPath:
    connectionsMonitoring:
      enabled: true

    ## @param collector - custom object - optional
    ## Configuration related to Network Path Collector.
    #
    # collector:
      ## @param workers - integer - optional - default: 4
      ## @env DD_NETWORK_PATH_COLLECTOR_WORKERS - integer - optional - default: 4
      ## The `workers` refers to the number of concurrent workers available for network path execution.
      #
      # workers: 4

      ## @param pathtestInterval - string - optional - default: 30m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: 30m
      ## The `pathtestInterval` refers to the traceroute run interval for monitored connections.
      #
      # pathtestInterval: 30m

      ## @param pathtestTTL - string - optional - default: 70m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: 70m
      ## The `pathtestTTL` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
      ## The TTL is reset each time the connection is seen again.
      #
      # pathtestTTL: 70m

      ## @param filters - list - optional
      ## Include or exclude specific domains or IP ranges from dynamic monitoring.
      ## Filters are applied sequentially, with later filters taking precedence.
      ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
      #
      # filters:
      #   - match_domain: '*.example.com'
      #     type: exclude
      #   - match_ip: 10.0.0.0/8
      #     type: exclude
      #   - match_domain: 'api.datadoghq.com'
      #     type: include
```
[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[2]: https://docs.datadoghq.com/es/containers/kubernetes/integrations/?tab=helm#configuration


{{% /tab %}}
{{< /tabs >}}

#### Pruebas dinámicas básicas {#basic-dynamic-tests}

##### Requisitos previos {#prerequisites-basic-dynamic-tests}
 - [CNM][1] está habilitado.
 - El Agent `v7.84+` está instalado.

Las pruebas dinámicas básicas proporcionan visibilidad salto a salto de [Network Path][7] en sus conexiones de mayor tráfico, sin configurar destinos individuales. Las pruebas dinámicas básicas se incluyen con CNM sin costo adicional.

A partir del Agent `v7.86`, las pruebas dinámicas básicas están habilitadas de forma predeterminada en los servidores con CNM. En el Agent `v7.84` y `v7.85`, o con versiones del Helm chart anteriores a `v3.263.0`, habilite las pruebas dinámicas básicas como se describe en [Configuración](#setup-basic-dynamic-tests).

Cada hora, cada Agent selecciona hasta cinco de sus rutas de mayor tráfico y ejecuta una prueba de Network Path en cada una.

Las pruebas dinámicas básicas proporcionan una cobertura representativa de sus rutas más transitadas, pero no garantizan que se pruebe una conexión específica. Para una cobertura más amplia de las rutas que observa CNM, utilice [pruebas dinámicas](#dynamic-tests).

##### Configuración {#setup-basic-dynamic-tests}

En el Agent `v7.86+`, las pruebas dinámicas básicas se ejecutan de forma predeterminada cuando CNM está habilitado, excepto con versiones del Helm chart anteriores a `v3.263.0` (consulte la pestaña **Helm**). En el Agent `v7.84` y `v7.85`, habilítelas de la siguiente manera:

{{< tabs >}}
{{% tab "Linux" %}}

1. Agregue lo siguiente a `/etc/datadog-agent/datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Reinicie el Agent.

{{% /tab %}}
{{% tab "macOS" %}}

1. Agregue lo siguiente a `/opt/datadog-agent/etc/datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Reinicie el Agent.

{{% /tab %}}
{{% tab "Windows" %}}

1. Agregue lo siguiente a `%ProgramData%\Datadog\datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Reinicie el Agent.

{{% /tab %}}
{{% tab "Helm" %}}

Se requieren el Agent `v7.84+` y el Helm chart `v3.124.0+`. Con el Agent `v7.86+` y el Helm chart `v3.263.0+`, solo necesita habilitar CNM.

Agregue lo siguiente a su archivo `values.yaml` y, a continuación, actualice su versión de Helm:

```yaml
datadog:
  ## Enable Cloud Network Monitoring, which is required for basic dynamic tests.
  networkMonitoring:
    enabled: true

  ## Required with Helm chart versions earlier than v3.263.0, which set this option to false
  ## by default and prevent the Agent from enabling the traceroute module automatically.
  traceroute:
    enabled: true

  ## Required with Agent v7.84 and v7.85 only. Agent v7.86+ enables basic dynamic tests by default.
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

##### Deshabilitar pruebas dinámicas básicas {#disable-basic-dynamic-tests}

Establezca `basic_tests_enabled` en `false` en `datadog.yaml` y, a continuación, reinicie el Agent:

```yaml
network_path:
  connections_monitoring:
    basic_tests_enabled: false
```

Para Helm u otros Agents en contenedores, configure la variable de entorno `DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED` en `"false"`. Por ejemplo, con Helm, agregue lo siguiente a su archivo `values.yaml` y luego actualice su versión de Helm:

```yaml
datadog:
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "false"
```

##### Ver resultados {#view-results}

Aproximadamente cinco minutos después de reiniciar el Agent, abra [Network Path][4] y filtre por `test_run_type:dynamic`. Este filtro muestra rutas de todas las pruebas dinámicas, incluidas las pruebas dinámicas estándar y Dynamic Tests for NetFlow.

Las pruebas dinámicas básicas solo seleccionan destinos permitidos por sus [filtros][8].

##### Solución de problemas {#troubleshooting-basic-dynamic-tests}

Si no aparecen rutas con `test_run_type:dynamic` en [Network Path][4], verifique lo siguiente:

 - Se cumplen los [requisitos previos](#prerequisites-basic-dynamic-tests) y han pasado al menos cinco minutos desde que se reinició el Agent.
 - `basic_tests_enabled` está configurado en `true`. Su valor predeterminado es `true` en el Agent `v7.86+`. En el Agent `v7.84` y `v7.85`, configúrelo explícitamente.
 - CNM muestra las conexiones desde el servidor en la página [CNM Analytics][9].
 - `traceroute.enabled` no está configurado en `false` en `system-probe.yaml`. En el Agent `v7.86+`, las pruebas dinámicas básicas no se ejecutan cuando `traceroute.enabled` está configurado en `false`, y el Agent registra `Network Path basic dynamic tests are disabled because system-probe traceroute is explicitly disabled`. Para versiones del Helm chart anteriores a `v3.263.0`, configure `datadog.traceroute.enabled` en `true`.
 - El servidor tiene conexiones salientes a destinos con un nombre de dominio. De forma predeterminada, las pruebas dinámicas omiten los destinos sin un nombre de dominio. Para incluir estos destinos, configure `network_path.collector.monitor_ip_without_domain` en `true`.
 - Sus [filtros][8] no excluyen los destinos que espera ver.

### Pruebas dinámicas para NetFlow (experimentales) {#dynamic-tests-for-netflow-experimental}

<div class="alert alert-info">Las pruebas dinámicas para NetFlow son experimentales y requieren el Agent <code>v7.81+</code>. Para habilitar esta función, comuníquese con el equipo de soporte de Datadog o con su equipo de cuenta.</div>

Configure las pruebas dinámicas para NetFlow para ejecutar pruebas de Network Path desde el servidor del Agent hasta las IP de destino observadas en los registros de NetFlow. Las pruebas dinámicas para NetFlow no requieren [Cloud Network Monitoring][1] o `network_path.connections_monitoring.enabled`.

Las pruebas dinámicas para NetFlow se ejecutan desde el Datadog Agent que recopila el tráfico de NetFlow. No se ejecutan desde el exportador de NetFlow, el enrutador o la fuente original. Implemente el Agent lo suficientemente cerca de las fuentes de flujo observadas para que los traceroutes desde ese Agent representen las rutas que desea investigar.

**Requisitos previos**:

- [NetFlow Monitoring][6] debe estar configurado y recibiendo flujos.
- Se requiere el Agent `v7.81+`.

{{< tabs >}}
{{% tab "Linux" %}}

1. Habilite el módulo `system-probe` de traceroute en `/etc/datadog-agent/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. Habilite las pruebas dinámicas para NetFlow en `/etc/datadog-agent/datadog.yaml`:

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true` es necesario porque las pruebas dinámicas para NetFlow tienen como objetivo las direcciones IP de destino observadas y el recopilador de Network Path omite los destinos que solo tienen IP de forma predeterminada.

3. Reinicie el Agent después de realizar estos cambios de configuración.

{{% /tab %}}
{{% tab "Windows" %}}

1. Habilite el módulo de traceroute `system-probe` en `%ProgramData%\Datadog\system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. Habilite las pruebas dinámicas para NetFlow en `%ProgramData%\Datadog\datadog.yaml`:

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true` es necesario porque las pruebas dinámicas para NetFlow tienen como objetivo las direcciones IP de destino observadas y el recopilador de Network Path omite los destinos que solo tienen IP de forma predeterminada.

3. Reinicie el Agent después de realizar estos cambios de configuración.

{{% /tab %}}
{{< /tabs >}}

Después de que el Agent informe las rutas, abra la interfaz de usuario de [Network Path][4] y filtre por `origin:netflow` para ver las rutas generadas a partir del tráfico de NetFlow.

### Sintaxis de filtro {#filter-syntax}

Configure filtros para incluir o excluir dominios e IPs, lo que le permite:

- Reduzca la sobrecarga de monitoreo para redes internas
- Concéntrese en los patrones de tráfico externo
- Excluya los rangos de infraestructura conocidos que no requieren monitoreo

La misma lista `network_path.collector.filters` se aplica a las pruebas dinámicas y a las Pruebas dinámicas para NetFlow. Para las Pruebas dinámicas para NetFlow, utilice filtros `match_ip` porque las Pruebas dinámicas para NetFlow se dirigen a las direcciones IP de destino observadas.

Para la configuración de Helm, agregue la misma lista de filtros a `datadog.networkPath.collector.filters` en `values.yaml`.

Para incluir o excluir dominios o rangos de IP específicos de las pruebas dinámicas, agregue lo siguiente a su archivo `/etc/datadog-agent/datadog.yaml`:

```yaml
network_path:
  collector:
    filters:
      # exclude single domain
      - match_domain: 'api.slack.com'
        type: exclude

      # exclude domain using `*` wildcard
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: '*.zoom.us'
        match_domain_strategy: wildcard      # use simple wildcard matching (wildcard matching is the default)
        type: exclude

      # exclude single IP or using CIDR notation
      - match_ip: 10.10.10.10
        type: exclude
      - match_ip: 10.20.0.0/24
        type: exclude

      # exclude using regex
      - match_domain: '.*\.zoom\.us'
        match_domain_strategy: regex         # use regex matching strategy
        type: exclude

      # include
      - match_domain: 'api.datadoghq.com'
        type: include
```

**Nota**:
Los filtros se aplican de forma secuencial, y los filtros posteriores tienen prioridad sobre los anteriores.

Por ejemplo, todos los dominios que coinciden con `*.datadoghq.com` se ignoran, excepto `api.datadoghq.com`.

```yaml
network_path:
  collector:
    filters:
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: 'api.datadoghq.com'
        type: include
```

### Resolución de IP pública de fuente {#source-public-ip-resolution}

<div class="alert alert-info">La resolución de IP pública de fuente está disponible en el Agent v7.75+.</div>

Network Path resuelve la dirección IP pública del servidor de fuente para proporcionar una visualización precisa de la ruta para el tráfico con destino a internet. El Agent contacta servicios externos de verificación de IP a través de HTTPS para determinar la IP pública del servidor.

Esta función **no es necesaria** para que Network Path funcione. Si estos servicios no están accesibles, Network Path continúa operando normalmente, pero la IP pública de fuente no se resuelve y las visualizaciones de ruta no muestran los metadatos de la IP de fuente.

Si su red restringe el tráfico saliente y desea la resolución de la IP pública de la fuente, agregue las siguientes URL a la lista de permitidos de su firewall (Agent `v7.86+`):

| URL | Proveedor |
|-----|----------|
| `https://checkip.amazonaws.com` | Amazon |
| `https://whatismyip.akamai.com` | Akamai |
| `https://icanhazip.com` | Cloudflare |

El Agent intenta cada servicio en orden y utiliza la primera respuesta exitosa. Todas las solicitudes se realizan a través de HTTPS (puerto 443).

Las versiones del Agent `v7.75` a `v7.85` utilizan una lista diferente, en este orden: `https://icanhazip.com`, `https://ipinfo.io/ip`, `https://checkip.amazonaws.com`, `https://api.ipify.org`, `https://whatismyip.akamai.com`.

En el Agent `v7.82+`, puede desactivar la resolución de la IP pública de la fuente. Las pruebas siguen ejecutándose y las rutas se siguen recopilando, sin la IP pública de la fuente ni los detalles de la ubicación y el proveedor de red de la fuente.

- Para [pruebas dinámicas](#dynamic-tests) (estándar y básicas) y [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental), configure lo siguiente en `datadog.yaml`, o configure la variable de entorno `DD_NETWORK_PATH_COLLECTOR_DISABLE_SOURCE_PUBLIC_IP_COLLECTION` en `"true"`:

  ```yaml
  network_path:
    collector:
      disable_source_public_ip_collection: true
  ```

- Para [pruebas programadas](#scheduled-tests), configure `disable_source_public_ip_collection: true` en la sección `init_config` de `conf.d/network_path.d/conf.yaml` para aplicarlo a todas las instancias, o en una instancia individual.

## Solución de problemas {#troubleshooting}

Utilice las siguientes pautas para solucionar problemas con Network Path. Si necesita ayuda adicional, comuníquese con el [Datadog Support][3].

### No hay datos de Network Path en la UI {#no-network-path-data-in-the-ui}

Si no aparecen datos en la [Network Path][4] UI, es posible que la función no esté completamente habilitada. Network Path requiere lo siguiente:

1. El módulo de traceroute debe estar habilitado. En el Agent `v7.84+`, el Agent lo habilita automáticamente para las pruebas dinámicas y las pruebas dinámicas básicas, a menos que `traceroute.enabled` esté configurado en `false`. De lo contrario, agregue lo siguiente a su archivo `system-probe.yaml` (para Helm, configure `datadog.traceroute.enabled: true`):

   ```yaml
   traceroute:
     enabled: true
   ```

2. Al menos una función de Network Path debe estar activa, como:

   - [Pruebas programadas](#scheduled-tests) configuradas a través del archivo `conf.d/network_path.d`.
   - [Pruebas dinámicas](#dynamic-tests) configuradas al habilitar tanto `network_path.connections_monitoring.enabled` como [Cloud Network Monitoring][1].
   - [Pruebas dinámicas para NetFlow](#dynamic-tests-for-netflow-experimental) configuradas al habilitar `network_path.netflow_monitoring.enabled` y [NetFlow Monitoring][6].

### No hay datos de pruebas dinámicas para NetFlow en la UI {#no-dynamic-tests-for-netflow-data-in-the-ui}

Si no aparecen rutas con `origin:netflow` en la [Network Path][4] UI, verifique lo siguiente:

1. El Agent es de la versión `7.81+`.
2. [NetFlow Monitoring][6] está habilitado y recibiendo flujos.
3. El módulo de traceroute está habilitado en `system-probe.yaml`.
4. `network_path.netflow_monitoring.enabled` y `network_path.collector.monitor_ip_without_domain` están configurados en `true` en `datadog.yaml`.
5. Su configuración de `network_path.collector.filters` no excluye las IP de destino que espera hacer un seguimiento.

Las pruebas dinámicas para NetFlow omiten automáticamente los registros de NetFlow cuya IP de fuente está asignada al servidor del Agent antes de que se evalúen los filtros de destino. Esto evita bucles de auto-programación y es un comportamiento esperado. Para casos de NAT o alias donde el tráfico originado por el Agent aparece desde otra IP de fuente, use `network_path.collector.source_excludes` para excluir esas IP de fuente.

Luego, filtre la UI de Network Path para `origin:netflow`.

### Error: código de estado: 404 {#error-status-code-404}

Si encuentra un error como el siguiente:

   ```text
   Error: failed to trace path: traceroute request failed: Probe Path <path>, url: <url>, status code: 404
   ```

   - Esto indica que el módulo de traceroute no está habilitado. Asegúrese de que el módulo de traceroute esté habilitado en su archivo `system-probe.yaml`.



## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/network_monitoring/cloud_network_monitoring/setup/
[2]: /es/agent/configuration/proxy/?tab=linux
[3]: /es/help
[4]: https://app.datadoghq.com/network/path
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/network_path.d/conf.yaml.example
[6]: /es/network_monitoring/netflow/
[7]: /es/network_monitoring/network_path/
[8]: /es/network_monitoring/network_path/setup/#filter-syntax
[9]: https://app.datadoghq.com/network
[15]: /es/synthetics/network_path_tests/
[16]: /es/remote_configuration/
[17]: /es/remote_configuration/#enable-remote-configuration