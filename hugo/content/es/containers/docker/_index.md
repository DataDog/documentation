---
aliases:
- /es/guides/basic_agent_usage/docker/
- /es/agent/docker
- /es/agent/basic_agent_usage/docker/
- /es/integrations/docker_daemon/
- /es/docker/
description: Instale y configure el Datadog Agent para contenedores Docker y entornos
  de ejecución de contenedores.
further_reading:
- link: https://app.datadoghq.com/release-notes?category=Container%20Monitoring
  tag: Notas de la versión
  text: ¡Consulte las últimas versiones de Datadog Containers! (Se requiere inicio
    de sesión en la aplicación).
- link: /agent/docker/log/
  tag: Documentación
  text: Recopile los registros de su aplicación
- link: /agent/docker/apm/
  tag: Documentación
  text: Recopile las trazas de su aplicación
- link: /agent/docker/prometheus/
  tag: Documentación
  text: Recopile sus métricas de Prometheus
- link: /agent/docker/integrations/
  tag: Documentación
  text: Recopile automáticamente las métricas y los registros de su aplicación
- link: /agent/guide/autodiscovery-management/
  tag: Documentación
  text: Limitar la recopilación de datos solo a un subconjunto de contenedores
- link: /agent/docker/tag/
  tag: Documentación
  text: Asignar etiquetas a todos los datos emitidos por un contenedor
- link: https://learn.datadoghq.com/courses/agent-on-docker
  tag: Centro de aprendizaje
  text: El Agent en Docker
title: Docker Agent para Docker, containerd y Podman
---
## Descripción general {#overview}

El Datadog Docker Agent es una versión del [Datadog Agent][1] que admite los entornos de ejecución Docker, containerd y Podman. Para conocer las versiones de Docker compatibles, consulte [Plataformas compatibles][2].

## Instale el Datadog Docker Agent {#install-the-datadog-docker-agent}
Siga el [flujo de instalación en la aplicación de Datadog][3]. Este es el flujo recomendado, el cual le ayuda a crear su comando `docker run` con su clave de API, las configuraciones mínimas requeridas y los selectores para varias funciones de Datadog.

{{< img src="/agent/basic_agent_usage/agent_install_docker.png" alt="Pasos de instalación en la aplicación para el Datadog Agent en Docker." style="width:90%;">}}

## Ejecute manualmente el Datadog Docker Agent {#manually-run-the-datadog-docker-agent}

El flujo de Fleet Automation ayuda a configurar su contenedor del Datadog Agent con las instrucciones recomendadas de Datadog. Para configurar esto manualmente, consulte los ejemplos a continuación.

Utilice el siguiente comando para ejecutar el Agent como un contenedor Docker una vez en cada servidor que desee monitorear. Reemplace `<DATADOG_API_KEY>` con su clave de API de Datadog y `<DATADOG_SITE>` con {{< region-param key=dd_site code="true" >}}.

{{< tabs >}}
{{% tab "Linux" %}}

```shell
docker run -d --cgroupns host --pid host --name dd-agent \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -e DD_SITE=<DATADOG_SITE> \
  -e DD_API_KEY=<DATADOG_API_KEY> \
  registry.datadoghq.com/agent:7
```
{{% /tab %}}
{{% tab "Windows" %}}
El Datadog Agent es compatible con Windows Server 2019 (LTSC) y Windows Server 2022 (LTSC). El siguiente comando de PowerShell ejecuta el contenedor del Datadog Agent:

```powershell
docker run -d --name dd-agent `
  -v \\.\pipe\docker_engine:\\.\pipe\docker_engine `
  -e DD_SITE=<DATADOG_SITE> `
  -e DD_API_KEY=<DATADOG_API_KEY> `
  registry.datadoghq.com/agent:7
```
{{% /tab %}}
{{< /tabs >}}

**Nota**: Para Docker Compose, consulte [Compose y el Datadog Agent][4]. Para implementar el Agent en Podman, consulte las instrucciones en [Uso de la integración de Docker con el entorno de ejecución de contenedores Podman][5].

## Integrations {#integrations}

Una vez que el Datadog Docker Agent esté en funcionamiento, puede [configurar las integraciones de Datadog][6] para recopilar métricas y registros automáticamente de sus contenedores de aplicaciones. El [Autodiscovery de contenedores][7] de Datadog le permite definir la configuración de monitoreo para recursos dinámicos en sistemas contenedorizados.

## Opciones de configuración para el Datadog Docker Agent {#configuration-options-for-the-datadog-docker-agent}

### Registros de contenedores {#container-registries}

Las imágenes están disponibles para arquitecturas x86 de 64 bits y Arm v8. Datadog publica imágenes de contenedor en el Datadog Container Registry, Google Artifact Registry (GAR), Amazon ECR, Azure ACR y Docker Hub:

{{% container-images-table %}}

De forma predeterminada, las instrucciones anteriores extraen la imagen del Datadog Container Registry (`registry.datadoghq.com`). Si utiliza este registro, asegúrese de que su firewall permita el tráfico a `us-docker.pkg.dev/datadog-prod/public-images`, ya que el registro puede redirigir las solicitudes a esta URL.

<div class="alert alert-warning">Docker Hub está sujeto a límites de tasa de extracción de imágenes. Si no es cliente de Docker Hub, Datadog recomienda que actualice su configuración para realizar la extracción desde otro registro. Para obtener instrucciones, consulte <a href="/agent/guide/changing_container_registry">Cambiar su registro de contenedores</a>.</div>

### Variables de entorno {#environment-variables}

En un entorno no contenedorizado, las opciones de configuración para el Datadog Agent se establecen en [`datadog.yaml`][8]. Para el Datadog Docker Agent, puede establecer `datadog.yaml` opciones de configuración a través de variables de entorno.

#### Opciones globales {#global-options}

`DD_API_KEY`
: Su clave de API de Datadog (**obligatoria**).

`DD_ENV`
: Establece la etiqueta `env` global para todos los datos emitidos.

`DD_HOSTNAME`
: Nombre de servidor que se utilizará para las métricas (si la autodetección falla).

`DD_HOSTNAME_FILE`
: En algunos entornos, la autodetección del nombre de servidor no es adecuada y no puede establecer el valor con variables de entorno. En estos casos, puede utilizar un archivo en el servidor para proporcionar un valor adecuado. Si `DD_HOSTNAME` se establece en un valor no vacío, esta opción se ignora.

`DD_TAGS`
: Etiquetas de servidor separadas por espacios. Por ejemplo, : `key1:value1 key2:value2`.

`DD_SITE`
: Sitio de destino para sus métricas, trazas y registros. Establezca su sitio de Datadog en: `{{< region-param key="dd_site" >}}`. Defaults to `datadoghq.com`.

`DD_DD_URL`
: Configuración opcional para anular la URL para el envío de métricas.

`DD_URL` (6.36+/7.36+)
: Alias para `DD_DD_URL`. Se ignora si `DD_DD_URL` ya está establecido.

`DD_CHECK_RUNNERS`
: El Agent ejecuta todas las comprobaciones de forma simultánea de manera predeterminada (valor predeterminado = `4` ejecutores). Para ejecutar las comprobaciones de forma secuencial, establezca el valor en `1`. Si necesita ejecutar una gran cantidad de comprobaciones (o comprobaciones lentas), el componente `collector-queue` puede retrasarse y hacer que la comprobación de estado falle. Puede aumentar el número de ejecutores para realizar comprobaciones en paralelo.

`DD_APM_ENABLED`
: Habilita la recopilación de rastreo. El valor predeterminado es `true`. Para obtener más información sobre variables de entorno adicionales de recopilación de rastreo, consulte [Rastreo de aplicaciones Docker][9].

`DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION`
: En algunos entornos, es posible que los registros iniciales de los servidores no incluyan las etiquetas correctas. Si faltan etiquetas de los servidores nuevos en sus registros, incluya esta variable de entorno y establézcala en `"10m"`.

#### Configuración de proxy {#proxy-settings}

A partir del Agent v6.4.0 (y v6.5.0 para el Trace Agent), puede anular la configuración de proxy del Agent con las siguientes variables de entorno:

`DD_PROXY_HTTP`
: Una URL HTTP que se utilizará como proxy para las solicitudes `http`.

`DD_PROXY_HTTPS`
: Una URL HTTPS que se utilizará como proxy para las solicitudes `https`.

`DD_PROXY_NO_PROXY`
: Una lista de URL separadas por espacios para las cuales no se debe utilizar ningún proxy.

Para obtener más información sobre la configuración de proxy, consulte la [documentación del proxy del Agent v6][10].

#### Agents de recopilación opcionales {#optional-collection-agents}

Los Agents de recopilación opcionales están deshabilitados de forma predeterminada por motivos de seguridad o rendimiento. Utilice estas variables de entorno para habilitarlos:

`DD_APM_NON_LOCAL_TRAFFIC`
: Permitir tráfico no local al [realizar seguimiento desde otros contenedores][11].

`DD_LOGS_ENABLED`
: Habilitar la [recopilación de registros][12] con el Logs Agent.

`DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED`
: Habilitar la [recopilación de procesos en vivo][13] con el Process Agent. La [vista de contenedores en vivo][14] ya está habilitada de forma predeterminada si el socket de Docker está disponible.

#### DogStatsD (métricas personalizadas) {#dogstatsd-custom-metrics}

Envíe métricas personalizadas con [el protocolo StatsD][15]:

`DD_DOGSTATSD_NON_LOCAL_TRAFFIC`
: Escuche paquetes de DogStatsD de otros contenedores (necesario para enviar métricas personalizadas).

`DD_HISTOGRAM_PERCENTILES`
: Los percentiles de histograma a calcular (separados por espacios). El valor predeterminado es `0.95`.

`DD_HISTOGRAM_AGGREGATES`
: Los agregados de histograma a calcular (separados por espacios). El valor predeterminado es `"max median avg count"`.

`DD_DOGSTATSD_SOCKET`
: Ruta al socket unix en el que escuchar. Debe estar en un volumen montado `rw`.

`DD_DOGSTATSD_ORIGIN_DETECTION`
: Habilitar la detección y el etiquetado de contenedores para métricas de socket UNIX.

`DD_DOGSTATSD_TAGS`
: Etiquetas adicionales para agregar a todas las métricas, eventos y comprobaciones de servicio recibidos por este servidor DogStatsD. Por ejemplo: `"env:golden group:retrievers"`.

`DD_USE_DOGSTATSD`
: Habilitar o deshabilitar el envío de métricas personalizadas desde la biblioteca DogStatsD.
Obtenga más información sobre [DogStatsD a través de sockets de dominio Unix][16].

#### Etiquetado {#tagging}

Como práctica recomendada, Datadog recomienda usar [el etiquetado unificado de servicios][17] al asignar etiquetas.

Datadog recopila automáticamente etiquetas comunes de Docker, Kubernetes, ECS, Swarm, Mesos, Nomad y Rancher. Para extraer aún más etiquetas, use las siguientes opciones:

`DD_CONTAINER_LABELS_AS_TAGS`
: Extraer etiquetas de contenedor. Esta variable de entorno es equivalente a `DD_DOCKER_LABELS_AS_TAGS`.

`DD_CONTAINER_ENV_AS_TAGS`
: Extraer variables de entorno de contenedor. Esta variable de entorno es equivalente a `DD_DOCKER_ENV_AS_TAGS`.

`DD_COLLECT_EC2_TAGS`
: Extraer etiquetas personalizadas de EC2 sin usar la integración de AWS.

Consulte la documentación de [extracción de etiquetas de Docker][18] para obtener más información.

#### Uso de archivos secretos {#using-secret-files}

Las credenciales de integración se pueden almacenar en secretos de Docker o Kubernetes y utilizarse en plantillas de Autodiscovery. Para obtener más información, consulte la [documentación de Gestión de secretos][19].

#### Ignorar contenedores {#ignore-containers}

Excluya contenedores de la recopilación de registros, la recopilación de métricas y Autodiscovery. Datadog excluye los contenedores de Kubernetes y OpenShift `pause` de forma predeterminada. Estas listas de permitidos y bloqueados se aplican solo a Autodiscovery; las trazas y DogStatsD no se ven afectados. El valor de estas variables de entorno admite expresiones regulares.

`DD_CONTAINER_INCLUDE`
: Lista de contenedores permitidos para incluir (separados por espacios). Use `.*` para incluir todos. Por ejemplo: `"image:image_name_1 image:image_name_2"`, `image:.*`  Cuando utilice ImageStreams dentro de entornos de OpenShift, use el nombre del contenedor en lugar de la imagen. Por ejemplo: `"name:container_name_1 name:container_name_2"`, `name:.*`

`DD_CONTAINER_EXCLUDE`
: Lista de contenedores bloqueados para excluir (separados por espacios). Use `.*` para excluir todos. Por ejemplo: `"image:image_name_3 image:image_name_4"`, `image:.*` (**Nota**: Esta variable solo se tiene en cuenta para Autodiscovery.)

`DD_CONTAINER_INCLUDE_METRICS`
: Lista de contenedores permitidos cuyas métricas desea incluir.

`DD_CONTAINER_EXCLUDE_METRICS`
: Lista de contenedores bloqueados cuyas métricas desea excluir.

`DD_CONTAINER_INCLUDE_LOGS`
: Lista de contenedores permitidos cuyos registros desea incluir.

`DD_CONTAINER_EXCLUDE_LOGS`
: Lista de contenedores bloqueados cuyos registros desea excluir.

`DD_AC_INCLUDE`
: **Obsoleto**. Lista de contenedores permitidos para incluir (separados por espacios). Use `.*` para incluir todos. Por ejemplo: `"image:image_name_1 image:image_name_2"`, `image:.*`

`DD_AC_EXCLUDE`
: **Obsoleto**. Lista de contenedores bloqueados para excluir (separados por espacios). Use `.*` para excluir todos. Por ejemplo: `"image:image_name_3 image:image_name_4"`, `image:.*` (**Nota**: Esta variable solo se tiene en cuenta para Autodiscovery.)

Hay ejemplos adicionales disponibles en la página [Gestión de descubrimiento de contenedores][20].

**Nota**: Las métricas `kubernetes.containers.running`, `kubernetes.pods.running`, `docker.containers.running`, `.stopped`, `.running.total` y `.stopped.total` no se ven afectadas por estos ajustes. Se cuentan todos los contenedores. Esto no afecta su facturación por contenedor.

**Nota**: Al usar containerd, es posible ignorar contenedores por espacio de nombres usando `DD_CONTAINERD_NAMESPACES` y `DD_CONTAINERD_EXCLUDE_NAMESPACES`. Ambas contienen una lista de espacios de nombres separados por espacios. Cuando se establece `DD_CONTAINERD_NAMESPACES`, el Agent informa datos para los contenedores que pertenecen a un espacio de nombres presente en la lista. Cuando se establece `DD_CONTAINERD_EXCLUDE_NAMESPACES`, el Agent informa datos para todos los contenedores excepto los que pertenecen a un espacio de nombres de la lista.

#### Autodiscovery {#autodiscovery}

`DD_LISTENERS`
: Listeners de Autodiscovery que se deben ejecutar.

`DD_EXTRA_LISTENERS`
: Listeners adicionales de Autodiscovery que se deben ejecutar. Se agregan además de las variables definidas en la sección `listeners` del archivo de configuración `datadog.yaml`.

`DD_CONFIG_PROVIDERS`
: Los proveedores que el Agent debe llamar para recopilar configuraciones de comprobaciones. El proveedor predeterminado es `docker`. El proveedor de Docker maneja plantillas integradas en etiquetas de contenedor.

`DD_EXTRA_CONFIG_PROVIDERS`
: Proveedores de configuración de Autodiscovery adicionales para usar. Se agregan además de las variables definidas en la sección `config_providers` del archivo de configuración `datadog.yaml`.

#### Varios {#miscellaneous}

`DD_PROCESS_AGENT_CONTAINER_SOURCE`
: Anula la detección automática de la fuente del contenedor para forzar una única fuente. p. ej., `"docker"`, `"ecs_fargate"`, `"kubelet"`. Esto ya no es necesario desde Agent v7.35.0.

`DD_HEALTH_PORT`
: Establezca esto en `5555` para exponer la verificación de estado del Agent en el puerto `5555`.

## Comandos {#commands}

Consulte las [guías de comandos del Agent][21] para descubrir todos los comandos de Docker Agent.

## Datos recopilados {#data-collected}

### Métricas {#metrics}

De forma predeterminada, Docker Agent recopila métricas con las siguientes verificaciones principales. Para recopilar métricas de otras tecnologías, consulte la sección [Integrations](#integrations).

| Verificación       | Métricas       |
| ----------- | ------------- |
| Contenedor   | [Métricas][22] |
| CPU         | [System][23]  |
| Disco        | [Disk][24]    |
| Docker      | [Docker][25]  |
| Descriptor de archivo | [System][23]  |
| E/S          | [System][23]  |
| Carga        | [System][23]  |
| Memoria      | [System][23]  |
| Red     | [Network][26] |
| NTP         | [NTP][27]     |
| Tiempo de actividad      | [System][23]  |

### Events {#events}

El Docker Agent envía eventos a Datadog cuando se inicia o reinicia un Agent.

### Verificaciones de servicio {#service-checks}

**datadog.agent.up** <br>
Devuelve `CRITICAL` si el Agent no puede conectarse a Datadog; de lo contrario, devuelve `OK`.

**datadog.agent.check_status** <br>
Devuelve `CRITICAL` si una verificación del Agent no puede enviar métricas a Datadog; de lo contrario, devuelve `OK`.

## Desinstalar la instrumentación de APM de un solo paso {#uninstall-single-step-apm-instrumentation}

Si instaló el Datadog Docker Agent con la instrumentación de APM de un solo paso y desea desinstalar el Agent, debe [ejecutar comandos adicionales][28] para desinstalar la instrumentación de APM.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/
[2]: /es/agent/supported_platforms/?tab=cloudandcontainers
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=docker
[4]: /es/containers/guide/compose-and-the-datadog-agent/
[5]: /es/containers/guide/podman-support-with-docker-integration/
[6]: /es/containers/docker/integrations/
[7]: /es/getting_started/containers/autodiscovery
[8]: /es/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /es/containers/docker/apm/
[10]: /es/agent/configuration/proxy/#agent-v6
[11]: /es/containers/docker/apm/?tab=linux#tracing-from-other-containers
[12]: /es/containers/docker/log/
[13]: /es/infrastructure/process/
[14]: /es/infrastructure/livecontainers/
[15]: /es/extend/dogstatsd/
[16]: /es/extend/dogstatsd/unix_socket/
[17]: /es/getting_started/tagging/unified_service_tagging/?tab=docker
[18]: /es/containers/docker/tag
[19]: /es/agent/configuration/secrets-management/?tab=linux
[20]: /es/containers/guide/container-discovery-management/?tab=containerizedagent
[21]: /es/agent/configuration/agent-commands/
[22]: /es/integrations/container/
[23]: /es/integrations/system/#metrics
[24]: /es/integrations/disk/#metrics
[25]: /es/containers/docker/data_collected/#metrics
[26]: /es/integrations/network/#metrics
[27]: /es/integrations/ntp/#metrics
[28]: /es/tracing/trace_collection/automatic_instrumentation/single-step-apm/docker/#remove-single-step-apm-instrumentation-from-your-agent