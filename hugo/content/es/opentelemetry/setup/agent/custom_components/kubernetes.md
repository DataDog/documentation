---
aliases:
- /es/opentelemetry/setup/ddot_collector/custom_components/kubernetes/
- /es/opentelemetry/setup/ddot_collector/custom_components/
code_lang: kubernetes
code_lang_weight: 1
further_reading:
- link: /opentelemetry/setup/agent/collector/kubernetes_daemonset
  tag: Documentación
  text: Configure el Collector del Agent como un DaemonSet de Kubernetes
title: Agregue componentes al Collector del Agent en Kubernetes
type: multi-code-lang
---
Esta guía explica cómo compilar una imagen del Datadog Agent con componentes de OpenTelemetry que el Collector del Agent no incluye de forma predeterminada. Para ver los componentes que incluye, consulte [Componentes incluidos][1].

## Requisitos previos {#prerequisites}

Para completar esta guía, necesita lo siguiente:

- [Docker][2]
- GitHub y acceso al código fuente del [Datadog Agent][3] que contiene el Collector del Agent.
- Los componentes de OpenTelemetry que planea incluir en el código fuente del Agent deben ser compatibles con la versión del Collector del Agent.

**Recomendado**:

- Familiaridad con la [compilación de un collector personalizado][4] y el [OpenTelemetry Collector Builder][5] (OCB).
- Conocimiento básico del proceso de compilación de [Go](https://go.dev/) y de los [módulos de Go](https://go.dev/blog/using-go-modules).

## Almacene la versión deseada del Datadog Agent en una variable de shell {#store-the-desired-datadog-agent-version-in-a-shell-variable}

Esto asegura que todos los archivos sean compatibles:

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Descargue el Dockerfile {#download-the-dockerfile}

Descargue la plantilla del Dockerfile:

1. Vaya a la ubicación de archivo de su preferencia en una terminal. Ejecute los siguientes comandos para crear una carpeta nueva (por ejemplo, llamada `agent-ddot`) y acceda a ella.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Descargue el Dockerfile
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

El Dockerfile:

- Crea una [compilación de varias etapas][6] con Ubuntu 24.04 y `datadog/agent:{{% version key="ddot_version" %}}-full`.
- Instala Go, Python y las dependencias necesarias.
- Descarga y descomprime el código fuente del Collector del Agent.
- Crea un entorno virtual e instala los paquetes de Python requeridos.
- Compila el Collector del Agent (el binario `otel-agent`) y copia el binario resultante a la imagen final.

## Cree un manifiesto del OpenTelemetry Collector Builder {#create-an-opentelemetry-collector-builder-manifest}

Cree y personalice un archivo de manifiesto del OpenTelemetry Collector Builder (OCB), el cual define los componentes que se incluirán en su Datadog Agent personalizado.

1. Descargue el manifiesto predeterminado de Datadog:
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. Abra el archivo `manifest.yaml` y agregue los componentes adicionales de OpenTelemetry a las secciones correspondientes (extensiones, exportadores, procesadores, receptores o conectores).
   La línea resaltada en este ejemplo agrega un [procesador de transformación de métricas][7]:
   {{< highlight json "hl_lines=22" >}}
connectors:
# You will see a list of connectors already included by Datadog
# Add your desired connectors here

dist:
  description: Datadog OpenTelemetry Collector
  module: github.com/DataDog/datadog-agent/comp/otelcol/collector-contrib/impl
  name: otelcol-contrib
  output_path: ./comp/otelcol/collector-contrib/impl
  version: {{< version key="collector_version" >}}

exporters:
# You will see a list of exporters already included by Datadog
# Add your desired exporters here

extensions:
# You will see a list of extensions already included by Datadog
# Add your desired extensions here

processors:
# adding metrics transform processor to modify metrics
  - gomod: github.com/open-telemetry/opentelemetry-collector-contrib/processor/metricstransformprocessor v{{< version key="collector_version" >}}

providers:
# You will see a list of config providers already included by Datadog
# Add your desired providers here

receivers:
# You will see a list of receivers already included by Datadog
# Add your desired receivers here

replaces:
# You will see a list of go module replacements included by Datadog
# Add your desired dependency overrides here
{{< /highlight >}}
1. Guarde sus cambios en el archivo de manifiesto.

## Compile y envíe la imagen del Agent {#build-and-push-the-ddot-collector-agent-image}

La imagen personalizada del Agent que compile debe almacenarse en el registro de contenedores privado de su organización para que sus clústeres puedan acceder a ella. Además, este proceso de compilación debe repetirse cada vez que actualice la versión del Agent para mantener la compatibilidad con las nuevas versiones del Agent.

Compile su imagen personalizada del Datadog Agent y envíela a un registro de contenedores.

1. Compile la imagen con Docker:
   ```shell
   docker build . -t agent-ddot --no-cache \
     --build-arg AGENT_VERSION=$DD_AGENT_VERSION
   ```
2. Etiquete y envíe la imagen. La etiqueta de la imagen debe coincidir con la versión del Datadog Agent a partir de la cual se creó su imagen:
   ```shell
   docker tag agent-ddot datadog/agent:$DD_AGENT_VERSION
   docker push datadog/agent:$DD_AGENT_VERSION
   ```
   Asegúrese de que el nombre de su imagen personalizada sea `datadog/agent` para garantizar que todas las funciones de la plataforma funcionen correctamente. Si el repositorio de destino no es Docker Hub, debe incluir el nombre del repositorio:
   ```shell
   docker push <REPOSITORY-NAME>/datadog/agent:$DD_AGENT_VERSION
   ```

3. Para una instalación con un chart de Helm, establezca la etiqueta de la imagen en su archivo de valores:
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
agents:
  image:
    repository: <YOUR-REPO>
    tag: {{< version key="ddot_version" >}}
    doNotCheckTag: true
   {{< /code-block >}}
   Reemplace `<YOUR-REPO>` con el nombre de su repositorio y establezca `tag` en la versión del Agent a partir de la cual se creó su imagen personalizada.

<div class="alert alert-danger">
El chart de Helm de Datadog lee <code>agents.image.tag</code> como una versión del Agent y la utiliza para habilitar o deshabilitar el comportamiento dependiente de la versión. Una etiqueta que no es una versión válida del Agent, como <code>byoc-0.0.2</code>, provoca que el chart falle o que el Agent se configure incorrectamente. Configuración <code>doNotCheckTag: true</code> solo omite la verificación de la versión mínima del chart; no exime a la etiqueta de ser analizada como una versión.
</div>

Para distinguir entre compilaciones de la misma versión del Agent, añada un identificador de prelanzamiento [SemVer][10] a la versión, como `{{< version key="ddot_version" >}}-byoc.1`.

## Pruebe y valide {#test-and-validate}

Cree un archivo de configuración de muestra y ejecute su imagen personalizada del Agent para asegurarse de que todo funcione correctamente.

1. Cree un archivo de configuración de OpenTelemetry de muestra con los componentes adicionales.
  El siguiente ejemplo configura un [procesador de transformación de métricas][7] adicional:
   ```yaml
   receivers:
     otlp:
       protocols:
         http:
           endpoint: "0.0.0.0:4318"
         grpc:
           endpoint: "0.0.0.0:4317"

   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time

   exporters:
     datadog:
       api:
         site: ${env:DD_SITE}
         key: ${env:DD_API_KEY}
       sending_queue:
         batch:
           flush_timeout: 10s
           min_size:  100
           max_size: 1000

   connectors:
     datadog/connector:
       traces:

   service:
     pipelines:
       traces:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog, datadog/connector]
       metrics:
         receivers: [otlp, datadog/connector, prometheus]
         processors: [metricstransform, infraattributes, cumulativetodelta]
         exporters: [datadog]
       logs:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog]
   ```
2. Ejecute la imagen personalizada del Agent con el siguiente comando de Docker.
   ```shell
   docker run -it \
     -e DD_API_KEY=XX \
     -e DD_SITE=datadoghq.com \
     -e DD_HOSTNAME=datadog \
     -v $(pwd)/config.yaml:/config.yaml \
     -p 4317:4317 \
     -p 4318:4318 \
     --entrypoint otel-agent \
     agent-ddot --config /config.yaml
   ```
3. Si el Collector del Agent se inicia, entonces el proceso de compilación fue exitoso.

Ahora puede usar esta nueva imagen para instalar el Collector del Agent. Esto habilita las capacidades de monitoreo de Datadog junto con los componentes adicionales de OpenTelemetry que ha agregado.

Para obtener instrucciones detalladas sobre cómo instalar y configurar el Collector del Agent con componentes adicionales de OpenTelemetry, consulte la guía [Configurar el Collector del Agent][9].

## Solución de problemas {#troubleshooting}

Esta sección analiza algunos problemas comunes que podría encontrar al compilar y ejecutar su Collector personalizado, junto con sus soluciones:

### Problemas de compatibilidad con `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver}

**Problema**: Es posible que encuentre errores relacionados con `awscontainerinsightreceiver` durante la compilación:

```text
#0 0.879 go: downloading github.com/tidwall/gjson v1.17.1
#0 0.889 go: downloading code.cloudfoundry.org/go-diodes v0.0.0-20240604201846-c756bfed2ed3
#0 0.916 go: downloading github.com/hashicorp/go-retryablehttp v0.7.5
#0 0.940 go: downloading github.com/tidwall/pretty v1.2.1
#0 88.24 # github.com/opencontainers/runc/libcontainer/cgroups/ebpf
#0 88.24 /go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
#0 89.14 # github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
#0 89.14 /go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
------
```

**Solución**: Elimine `awscontainerinsightreceiver` del archivo `manifest.yaml`. Este receptor tiene bibliotecas incompatibles y no puede incluirse en la compilación.

### Fallos en el proceso de compilación {#build-process-failures}

**Problema**: Recibe el siguiente error:

```text
ERROR: failed to solve: process "/bin/sh -c . venv/bin/activate && invoke otel-agent.build" did not complete successfully: chown /var/lib/docker/overlay2/r75bx8o94uz6t7yr3ae6gop0b/work/work: no such file or directory
```

**Solución**: Ejecute el comando de compilación nuevamente:

```shell
docker build . -t agent-otel --no-cache
```

### Espacio en disco insuficiente{#insufficient-disk-space}

**Problema**: Es posible que encuentre errores relacionados con espacio en disco insuficiente, tales como:

```text
no space left on device
```

**Solución**: Libere espacio de Docker:

```shell
docker system prune -a
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/agent/#included-components
[2]: https://docs.docker.com/engine/install/
[3]: https://github.com/DataDog/datadog-agent
[4]: https://opentelemetry.io/docs/collector/custom-collector/
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/cmd/builder/README.md
[6]: https://docs.docker.com/build/building/multi-stage/
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jmxreceiver/README.md
[9]: /es/opentelemetry/setup/agent/collector/
[10]: https://semver.org/