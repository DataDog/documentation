---
algolia:
  tags:
  - unified service tags
  - unified
  - unified service
  - service tags
description: Conecte la telemetría a través de trazas, métricas y registros utilizando
  etiquetas estandarizadas de entorno, servicio y versión para un monitoreo consistente.
further_reading:
- link: /getting_started/tagging/using_tags
  tag: Documentación
  text: Aprenda a usar etiquetas en la aplicación de Datadog
- link: /tracing/version_tracking
  tag: Documentación
  text: Use etiquetas de versión dentro de Datadog APM para monitorear implementaciones
- link: https://www.datadoghq.com/blog/autodiscovery-docker-monitoring/
  tag: Blog
  text: Obtenga más información sobre Autodiscovery
title: Unified Service Tagging
---
## Descripción general {#overview}

Unified Service Tagging vincula la telemetría de Datadog mediante el uso de tres [etiquetas reservadas][1]: `env`, `service` y `version`.

Con estas tres etiquetas, usted puede:

- Identificar el impacto de la implementación con métricas de trazas y contenedores filtradas por versión
- Navegar sin problemas a través de trazas, métricas y registros con etiquetas consistentes
- Ver datos de servicio basados en el entorno o la versión de manera unificada

{{< img src="tagging/unified_service_tagging/overview.mp4" alt="Unified Service Tagging" video=true >}}

**Notas**:

- Se espera que la etiqueta `version` cambie con cada nueva implementación de la aplicación. Dos versiones diferentes del código de su aplicación deben tener etiquetas `version` distintas.
- El `service` oficial de un registro toma como valor predeterminado el nombre abreviado de la imagen del contenedor si no hay una configuración de registros de Autodiscovery presente. Para anular el `service` oficial de un registro, utilice las siguientes opciones de Unified Service Tagging o añada una configuración personalizada completa de registros de Autodiscovery para [Docker][21] o [Kubernetes][22].
- La información del servidor se excluye de los tramos de bases de datos y caché porque el servidor asociado con el tramo no es el servidor de la base de datos o la caché.

### Requisitos {#requirements}

- Unified Service Tagging requiere la configuración de un [Datadog Agent][3] de la versión 6.19.x/7.19.x o superior.

- Unified Service Tagging requiere una versión del SDK que admita nuevas configuraciones de las [etiquetas reservadas][1]. Puede encontrar más información por lenguaje en las [instrucciones de configuración][4].


| Lenguaje         | Versión mínima del SDK |
|--------------|------------|
| .NET    |  1.17.0+       |
| C++    |  0.1.0+       |
| Go         |  1.24.0+       |
| Java   |  0.50.0+      |
| Node    |  0.20.3+       |
| PHP  |  0.47.0+      |
| Python  |  0.38.0+      |
| Ruby  |  0.34.0+      |

- Unified Service Tagging requiere saber configurar etiquetas. Si no está seguro de cómo configurar las etiquetas, lea la documentación de [Introducción al etiquetado][1] y [Asignación de etiquetas][5] antes de proceder con la configuración.

## Configuración {#configuration}

Para comenzar a configurar Unified Service Tagging, elija su entorno:

- [En contenedores](#containerized-environment)
- [Sin contenedores](#non-containerized-environment)
- [Serverless](#serverless-environment)
- [OpenTelemetry](#opentelemetry)

### Entorno en contenedores {#containerized-environment}

En entornos en contenedores, `env`, `service` y `version` se establecen mediante las variables de entorno o etiquetas del servicio (por ejemplo, etiquetas de despliegue y pod de Kubernetes, etiquetas de contenedor de Docker). El Datadog Agent detecta esta configuración de etiquetado y la aplica a los datos que recopila de los contenedores.

Para configurar Unified Service Tagging en un entorno en contenedores:

1. Habilite [Autodiscovery][6]. Esto permite que el Datadog Agent identifique automáticamente los servicios que se ejecutan en un contenedor específico y recopile datos de esos servicios para asignar variables de entorno a las etiquetas `env`, `service,` y `version`.

2. Si está utilizando [Docker][2], asegúrese de que el Agent pueda acceder al [socket de Docker][7] de su contenedor. Esto permite que el Agent detecte las variables de entorno y las asigne a las etiquetas estándar.

3. Configure su entorno que corresponde a su servicio de orquestación de contenedores basándose en la configuración completa o la configuración parcial como se detalla a continuación.

#### Configuración {#configuration-1}

{{< tabs >}}
{{% tab "Kubernetes" %}}

##### Configuración completa {#full-configuration}

Para obtener todas las funciones de Unified Service Tagging en Kubernetes, agregue las siguientes etiquetas tanto a la carga de trabajo principal como a la plantilla de pod.

- `tags.datadoghq.com/env: "<ENV>"`
- `tags.datadoghq.com/service: "<SERVICE>"`
- `tags.datadoghq.com/version: "<VERSION>" `

Para aplicaciones con APM habilitado, configure adicionalmente las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION` para los trazadores de Datadog.

Puede configurar estas variables de entorno manualmente o con la [API descendente de Kubernetes][2]. Si utiliza el [Controlador de admisión][1] del Cluster Agent para mutar sus pods, esas tres variables de entorno se inyectan automáticamente para coincidir con sus etiquetas.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    tags.datadoghq.com/env: "<ENV>"
    tags.datadoghq.com/service: "<SERVICE>"
    tags.datadoghq.com/version: "<VERSION>" 
# (...)
spec: 
  template:
    metadata:
      labels:
        tags.datadoghq.com/env: "<ENV>"
        tags.datadoghq.com/service: "<SERVICE>"
        tags.datadoghq.com/version: "<VERSION>" 
    containers:
    - # (...)
      env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version']
```

También puede usar las variables de entorno de atributos de recursos de OpenTelemetry para establecer las etiquetas `env`, `service` y `version`:

```yaml
  containers:
  -  ...
     env:
         - name: OTEL_RESOURCE_ATTRIBUTES
           value: "service.name=<SERVICE>,service.version=<VERSION>,deployment.environment.name=<ENV>"
         - name: OTEL_SERVICE_NAME
           value: "<SERVICE>"
```
<div class="alert alert-danger">El <code>OTEL_SERVICE_NAME</code> la variable de entorno tiene prioridad sobre el <code>service.name</code> atributo en el <code>OTEL_RESOURCE_ATTRIBUTES</code> variable de entorno.</div>

Estas etiquetas cubren las métricas de CPU, memoria, red y disco de Kubernetes, así como el etiquetado general de contenedores y la recopilación de registros. Estas etiquetas también las utilizan el Cluster Agent y las [Kubernetes State Metrics][3] que este reporta.

##### Configuración parcial {#partial-configuration}

###### Gestión global del entorno {#global-env-handling}
Si su clúster de Kubernetes pertenece por completo a un solo entorno, por ejemplo, si solo tiene nodos y cargas de trabajo `env:production`, puede indicarlo en la configuración de su Agent en lugar de etiquetar cada carga de trabajo individualmente.

Con el Datadog Operator:

```yaml
#(...)
spec:
  global:
    tags:
      - "env:<ENV>"
```

Con el Helm Chart de Datadog:

```yaml
datadog:
  #(...)
  tags:
    - "env:<ENV>"
```

Esto se establece como una etiqueta a nivel de servidor que heredan todos los datos asociados con cada servidor. Esto también se aplica a todas las [Kubernetes State Metrics][3] y es el `env` predeterminado en sus tramos de APM. Tenga cuidado con estas etiquetas, ya que si tiene una etiqueta `env` global establecida y una etiqueta `env` *diferente* establecida en su pod, los datos de ese pod contienen **ambas** etiquetas `env`.

###### Métricas a nivel de pod {#pod-level-metrics}

Las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION` solo son necesarias si utiliza APM en sus aplicaciones; de lo contrario, puede omitirlas. Agregue las siguientes etiquetas estándar (`tags.datadoghq.com`) a la especificación del pod y, opcionalmente, también a la carga de trabajo principal, como el Deployment, StatefulSet o trabajo:

```yaml
template:
  metadata:
    labels:
      tags.datadoghq.com/env: "<ENV>"
      tags.datadoghq.com/service: "<SERVICE>"
      tags.datadoghq.com/version: "<VERSION>" 
```

Si tiene varios contenedores por pod, puede especificar etiquetas estándar por contenedor:

```yaml
tags.datadoghq.com/<CONTAINER_NAME>.env
tags.datadoghq.com/<CONTAINER_NAME>.service
tags.datadoghq.com/<CONTAINER_NAME>.version 
```

###### SDK de Datadog y cliente StatsD {#datadog-sdk-and-statsd-client}

Para configurar las variables de entorno del [SDK de Datadog][5] y del [cliente StatsD][6], utilice la [API descendente de Kubernetes][2] en el formato siguiente:

```yaml
containers:
-  ...
    env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version'] 
```

[1]: /es/agent/cluster_agent/admission_controller/
[2]: https://kubernetes.io/docs/tasks/inject-data-application/downward-api-volume-expose-pod-information/#capabilities-of-the-downward-api
[3]: /es/integrations/kubernetes_state_core/?tab=helm#data-collected
[4]: https://github.com/DataDog/integrations-core/blob/master/kubernetes_state/datadog_checks/kubernetes_state/data/conf.yaml.example
[5]: /es/tracing/send_traces/
[6]: /es/integrations/statsd/

{{% /tab %}}

{{% tab "Docker" %}}
##### Configuración completa {#full-configuration-1}

Establezca las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION` y las etiquetas de Docker correspondientes para su contenedor a fin de aprovechar todas las funciones de Unified Service Tagging.

Los valores para `service` y `version` se pueden proporcionar en el Dockerfile:

```yaml
ENV DD_SERVICE <SERVICE>
ENV DD_VERSION <VERSION> 

LABEL com.datadoghq.tags.service="<SERVICE>"
LABEL com.datadoghq.tags.version="<VERSION>" 
```

Dado que `env` probablemente se determine en el momento de la implementación, puede inyectar la variable de entorno y la etiqueta más tarde:

```shell
docker run -e DD_ENV=<ENV> -l com.datadoghq.tags.env=<ENV> ...
```

También puede preferir establecer todo en el momento de la implementación:

```shell
docker run -e DD_ENV="<ENV>" \
           -e DD_SERVICE="<SERVICE>" \
           -e DD_VERSION="<VERSION>" \ 
           -l com.datadoghq.tags.env="<ENV>" \
           -l com.datadoghq.tags.service="<SERVICE>" \
           -l com.datadoghq.tags.version="<VERSION>" \ 
           ...
```

##### Configuración parcial {#partial-configuration-1}

Si su servicio no necesita las variables de entorno de Datadog (por ejemplo, software de terceros como Redis, PostgreSQL, NGINX y aplicaciones sin seguimiento de trazas mediante APM), puede usar las etiquetas de Docker:

```yaml
com.datadoghq.tags.env
com.datadoghq.tags.service
com.datadoghq.tags.version 
```

Como se explica en la configuración completa, estas etiquetas se pueden establecer en un Dockerfile o como argumentos para iniciar el contenedor.

{{% /tab %}}

{{% tab "ECS" %}}

<div class="alert alert-danger">
En ECS Fargate con Fluent Bit o FireLens, el etiquetado unificado de servicios solo está disponible para métricas y trazas, no para la recopilación de registros.
</div>

##### Configuración completa {#full-configuration-2}

Establezca las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION` (opcional con el etiquetado automático de versiones) y las etiquetas de Docker correspondientes en el entorno de ejecución del contenedor de cada servicio a fin de aprovechar todas las funciones del etiquetado unificado de servicios. Por ejemplo, puede establecer toda esta configuración en un solo lugar a través de su definición de tarea de ECS:

```
"environment": [
  {
    "name": "DD_ENV",
    "value": "<ENV>"
  },
  {
    "name": "DD_SERVICE",
    "value": "<SERVICE>"
  },
  {
    "name": "DD_VERSION",
    "value": "<VERSION>"
  }
   
],
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```
<div class="alert alert-danger">
En ECS Fargate, debe agregar estas etiquetas al contenedor de su aplicación, <strong>no</strong> al contenedor de Datadog Agent.
</div>

##### Configuración parcial {#partial-configuration-2}

Si su servicio no necesita las variables de entorno de Datadog (por ejemplo, software de terceros como Redis, PostgreSQL, NGINX y aplicaciones sin seguimiento de trazas mediante APM), puede usar las etiquetas de Docker en su definición de tarea de ECS:

```
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```

{{% /tab %}}
{{% /tabs %}}

##### Etiquetado automático de versiones para datos de APM en entornos contenedorizados {#automatic-version-tagging-for-apm-data-in-containerized-environments}

<div class="alert alert-info">Esta función solo está habilitada para datos de <a href="/tracing/">Application Performance Monitoring (APM)</a>.</div>

Puede usar la etiqueta `version` en APM para [monitorear implementaciones][18] e identificar implementaciones de código defectuosas mediante la [Detección automática de implementaciones defectuosas][19].

Para datos de APM, Datadog establece la etiqueta `version` por usted en el siguiente orden de prioridad. Si establece manualmente `version`, Datadog no sobrescribe su valor de `version`.

| Prioridad         | Valor de versión |
|--------------|------------|
| 1    |  {your version value}       |
| 2   | {image_tag}_{first_7_digits_of_git_commit_sha}       |
| 3         |  {image_tag} o {first_7_digits_of_git_commit_sha} si solo uno está disponible      |

Requisitos: 
- Datadog Agent versión 7.52.0 o superior
- Si sus servicios se ejecutan en un entorno contenedorizado y `image_tag` es suficiente para rastrear nuevas implementaciones de versiones, no se necesita configuración adicional.
- Si sus servicios no se ejecutan en un entorno contenedorizado, o para incluir el Git SHA, [incorpore información de Git en sus artefactos de compilación][20].

### Entorno sin contenedores {#non-containerized-environment}

Dependiendo de cómo compile e implemente los binarios o ejecutables de sus servicios, puede tener varias opciones disponibles para configurar variables de entorno. Dado que puede ejecutar uno o más servicios por servidor, Datadog recomienda limitar estas variables de entorno a un solo proceso.

Para formar un punto único de configuración para toda la telemetría emitida directamente desde el tiempo de ejecución de sus servicios para [trazas][8], [registros][9], [recursos RUM][10], [pruebas de Synthetics][11], [métricas de StatsD][12] o métricas del sistema, ya sea:

1. Exporte las variables de entorno en el comando para su ejecutable:

   ```
   DD_ENV=<env> DD_SERVICE=<service> DD_VERSION=<version> /bin/my-service
   ```

2. O utilice [Chef][13], [Ansible][14] u otra herramienta de orquestación para completar el archivo de configuración systemd o initd de un servicio con las variables de entorno `DD`. Cuando se inicia el proceso del servicio, este tiene acceso a esas variables.

   {{< tabs >}}
   {{% tab "Trazas" %}}

   Al configurar sus trazas para el etiquetado unificado de servicios:

   1. Configure el [SDK de Datadog][1] con `DD_ENV` para mantener la definición de `env` más cerca de la aplicación que genera las trazas. Este método permite que la etiqueta `env` se obtenga automáticamente de una etiqueta en los metadatos del tramo.

   2. Configure los tramos con `DD_VERSION` para agregar la versión a todos los tramos que correspondan al servicio que pertenece al SDK (generalmente `DD_SERVICE`). Esto significa que si su servicio crea tramos con el nombre de un servicio externo, esos tramos no reciben `version` como etiqueta.

      Siempre que la versión esté presente en los tramos, se agrega a las métricas de traza generadas a partir de esos tramos. La versión se puede agregar manualmente en el código o automáticamente mediante el SDK de Datadog. Cuando se configuran, estos son utilizados por el APM y los [clientes de DogStatsD][2] para etiquetar los datos de traza y las métricas de StatsD con `env`, `service` y `version`. Si está habilitado, el SDK de Datadog también inyecta los valores de estas variables en sus registros.

      **Nota**: Solo puede haber **un servicio por tramo**. Las métricas de traza generalmente también tienen un solo servicio. Sin embargo, si tiene un servicio diferente definido en las etiquetas de sus servidores, esa etiqueta de servicio configurada aparece en todas las métricas de traza emitidas desde ese servidor.

[1]: /es/tracing/setup/
[2]: /es/extend/dogstatsd/
   {{% /tab %}}

   {{% tab "Registros" %}}

   Si está utilizando [registros y trazas conectados][1], habilite la inyección automática de registros si es compatible con su SDK de Datadog. Luego, el SDK de Datadog inyecta automáticamente `env`, `service` y `version` en sus registros, eliminando así la configuración manual para esos campos en otros lugares.

[1]: /es/tracing/other_telemetry/connect_logs_and_traces/
   {{% /tab %}}

   {{% tab "RUM y Session Replay" %}}

   Si está utilizando [RUM y trazas conectadas][1], especifique la aplicación de navegador en el campo `service`, defina el entorno en el campo `env` y enumere las versiones en el campo `version` de su archivo de inicialización.

   Cuando [cree una aplicación RUM][2], confirme los nombres de `env` y `service`.


[1]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[2]: /es/real_user_monitoring/setup/install/?platform=browser
   {{% /tab %}}

   {{% tab "Sintéticos" %}}

   Si está utilizando [pruebas Synthetic de navegador y trazas conectadas][1], especifique una URL a la cual enviar encabezados en la sección {{< ui >}}APM Integration for Browser Tests{{< /ui >}} de la [página de configuración de integración][2].

   Puede usar `*` para comodines, por ejemplo: `https://*.datadoghq.com`.

[1]: /es/synthetics/apm/
[2]: https://app.datadoghq.com/synthetics/settings/integrations
   {{% /tab %}}

   {{% tab "Custom Metrics" %}}

   Las etiquetas de las [métricas personalizadas de StatsD][1] solo se agregan; no se reemplazan ni se eliminan. Por ejemplo, si tiene dos valores diferentes para `env`, las métricas se etiquetan con ambos entornos. No existe un orden en el que una etiqueta sobrescriba a otra del mismo nombre.

   Si su servicio tiene acceso a `DD_ENV`, `DD_SERVICE` y `DD_VERSION`, entonces el cliente de DogStatsD agrega automáticamente las etiquetas correspondientes a sus métricas personalizadas.

   **Nota**: Los clientes de Datadog DogStatsD para .NET y PHP no admiten esta funcionalidad.

[1]: /es/metrics/
   {{% /tab %}}

   {{% tab "Métricas del sistema" %}}

   Puede agregar etiquetas `env` y `service` a sus métricas de infraestructura. En contextos sin contenedores, el etiquetado de las métricas de servicio se configura a nivel del Agent.

   Debido a que esta configuración no cambia para cada invocación del proceso de un servicio, no se recomienda agregar `version`.

#### Un solo servicio por servidor {#single-service-per-host}

Establezca la siguiente configuración en el [archivo de configuración principal][1] del Agent:

```yaml
env: <ENV>
tags:
  - service:<SERVICE>
```

Esta configuración garantiza un etiquetado consistente de `env` y `service` para todos los datos emitidos por el Agent.

#### Múltiples servicios por servidor {#multiple-services-per-host}

Establezca la siguiente configuración en el [archivo de configuración principal][1] del Agent:

```yaml
env: <ENV>
```

Para obtener etiquetas `service` únicas en las métricas de CPU, memoria y E/S de disco a nivel de proceso, configure una [verificación de procesos][2] en la carpeta de configuración del Agent (por ejemplo, en la carpeta `conf.d` dentro de `process.d/conf.yaml`):

```yaml
init_config:
instances:
    - name: web-app
      search_string: ["/bin/web-app"]
      exact_match: false
      service: web-app
    - name: nginx
      search_string: ["nginx"]
      exact_match: false
      service: nginx-web-app
```

**Nota**: Si ya tiene una etiqueta `service` configurada globalmente en el archivo de configuración principal de su Agent, las métricas de proceso se etiquetan con dos servicios. Dado que esto puede causar confusión al interpretar las métricas, se recomienda configurar la etiqueta `service` solo en la configuración de la verificación de procesos.

[1]: /es/agent/configuration/agent-configuration-files
[2]: /es/integrations/process
    {{% /tab %}}
    {{< /tabs >}}

### Entorno Serverless {#serverless-environment}

Para obtener más información sobre las funciones de AWS Lambda, consulte [cómo conectar su telemetría de Lambda usando etiquetas][15].

### OpenTelemetry {#opentelemetry}

Al usar OpenTelemetry, asigne los siguientes [atributos de recurso][16] a sus convenciones de Datadog correspondientes:

| Convención de OpenTelemetry | Convención de Datadog |
| --- | --- |
| `deployment.environment` <sup>1</sup>  | `env` |
| `deployment.environment.name` <sup>2</sup> | `env` |
| `service.name` | `service` |
| `service.version` | `version` |

1: `deployment.environment` está en desuso en favor de `deployment.environment.name` en las [convenciones semánticas de OpenTelemetry v1.27.0][17].  
2: `deployment.environment.name` es compatible con Datadog Agent 7.58.0+, Datadog Exporter v0.110.0+ y la ingesta OTLP de Datadog.

<div class="alert alert-danger">Variables de entorno específicas de Datadog como <code>DD_SERVICE</code>, <code>DD_ENV</code> o <code>DD_VERSION</code> no son compatibles de forma nativa en su configuración de OpenTelemetry.</div>

{{< tabs >}}
{{% tab "Variables de entorno" %}}

Para establecer atributos de recurso mediante variables de entorno, configure `OTEL_RESOURCE_ATTRIBUTES` con los valores apropiados:

```shell
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-service,deployment.environment.name=production,service.version=1.2.3"
```

{{% /tab %}}

{{% tab "SDK" %}}

Para establecer atributos de recurso en el código de su aplicación, cree un `Resource` con los atributos deseados y asígnelo a su `TracerProvider`.

Aquí tiene un ejemplo usando Python:

```python
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider

resource = Resource(attributes={
   "service.name": "<SERVICE>",
   "deployment.environment.name": "<ENV>",
   "service.version": "<VERSION>"
})
tracer_provider = TracerProvider(resource=resource)
```

{{% /tab %}}

{{% tab "Collector" %}}

Para establecer atributos de recursos desde el OpenTelemetry Collector, utilice el [transform processor][100] en su archivo de configuración del Collector. El transform processor modifica los atributos antes de que el Collector exporte la telemetría:

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          - set(attributes["service.name"], "my-service")
          - set(attributes["deployment.environment.name"], "production")
          - set(attributes["service.version"], "1.2.3")
...
```

[100]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/tagging/
[2]: /es/agent/docker/integrations/?tab=docker
[3]: /es/getting_started/agent
[4]: /es/tracing/setup
[5]: /es/getting_started/tagging/assigning_tags?tab=noncontainerizedenvironments
[6]: /es/getting_started/agent/autodiscovery
[7]: /es/agent/docker/?tab=standard#optional-collection-agents
[8]: /es/getting_started/tracing/
[9]: /es/getting_started/logs/
[10]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[11]: /es/getting_started/synthetics/
[12]: /es/integrations/statsd/
[13]: https://www.chef.io/
[14]: https://www.ansible.com/
[15]: /es/serverless/configuration/#connect-telemetry-using-tags
[16]: https://opentelemetry.io/docs/languages/js/resources/
[17]: https://github.com/open-telemetry/semantic-conventions/releases/tag/v1.27.0
[18]: /es/tracing/services/deployment_tracking/
[19]: /es/watchdog/faulty_deployment_detection/
[20]: /es/integrations/guide/source-code-integration/?tab=go#embed-git-information-in-your-build-artifacts
[21]: /es/containers/docker/log
[22]: /es/containers/kubernetes/log