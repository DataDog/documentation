---
aliases:
- /es/opentelemetry/setup/ddot_collector/custom_components/linux/
code_lang: linux
code_lang_weight: 2
further_reading:
- link: /opentelemetry/setup/agent/collector/linux
  tag: Documentación
  text: Configure el Collector del Agent en Linux
title: Agregue componentes al Collector del Agent en Linux
type: multi-code-lang
---
Esta guía explica cómo crear un paquete OCI del Collector del Agent con componentes de OpenTelemetry que no incluye de forma predeterminada, para servidores físicos con Linux. Para ver los componentes que incluye, consulte [Componentes incluidos][1].

## Requisitos previos {#prerequisites}

Para completar esta guía, necesita lo siguiente:

- [Docker][2]
- GitHub y acceso al código fuente del [Datadog Agent][3], que contiene el Collector del Agent.
- Un registro de contenedores privado compatible con OCI para alojar su paquete personalizado.
- Los componentes de OpenTelemetry que planea incluir deben ser compatibles con la versión del Collector del Agent.

**Recomendado**:

- Familiaridad con la [creación de un recopilador personalizado][4] y el [OpenTelemetry Collector Builder][5] (OCB).
- Conocimientos básicos del proceso de compilación de [Go](https://go.dev/) y de los [módulos de Go](https://go.dev/blog/using-go-modules).

## Almacene la versión deseada del Datadog Agent en una variable de shell {#store-the-desired-datadog-agent-version-in-a-shell-variable}

Esto garantiza que todos los archivos sean compatibles:

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Descargue el Dockerfile {#download-the-dockerfile}

1. Vaya al directorio que prefiera en una terminal. Ejecute los siguientes comandos para crear una carpeta nueva (por ejemplo, llamada `agent-ddot`) y acceda a ella con cd.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Descargue el Dockerfile:
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

El Dockerfile:

- Utiliza Ubuntu 24.04 como entorno de compilación (controlado por el argumento de compilación `UBUNTU_VERSION`).
- Instala Go y las dependencias necesarias.
- Descarga y descomprime el código fuente del Collector del Agent.
- Compila el Collector del Agent (el binario `otel-agent`).
- Compila la herramienta [`build-ddot-byoc`][6], que reemplaza el binario `otel-agent` dentro del paquete OCI de origen (`AGENT_OCI`) y envía el resultado a `OUTPUT_OCI`.

## Cree un manifiesto del OpenTelemetry Collector Builder {#create-an-opentelemetry-collector-builder-manifest}

Cree y personalice un archivo de manifiesto del OpenTelemetry Collector Builder (OCB), que define los componentes que se incluirán en su Collector personalizado.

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
1. Guarde los cambios en el archivo de manifiesto.

## Compile y envíe el paquete del Collector del Agent {#build-and-push-the-ddot-collector-agent-package}

El proceso de compilación reemplaza el binario `otel-agent` dentro del paquete OCI del Datadog Agent y envía el resultado directamente a su registro utilizando la herramienta `build-ddot-byoc`. Este proceso debe repetirse cada vez que actualice la versión del Agent para mantener la compatibilidad con las nuevas versiones del Agent.

La compilación requiere:
- `AGENT_OCI`: la URL del paquete OCI fuente del Datadog Agent (por ejemplo, `install.datadoghq.com/agent-package:{{% version key="ddot_version" %}}-1`)
- `OUTPUT_OCI`: su registro de destino y referencia de imagen. La etiqueta debe coincidir exactamente con la etiqueta utilizada en `AGENT_OCI` (por ejemplo, `<YOUR-REGISTRY>/agent-package:{{% version key="ddot_version" %}}-1`)

<div class="alert alert-warning">La etiqueta para <code>OUTPUT_OCI</code> debe coincidir exactamente con la etiqueta de versión de <code>AGENT_OCI</code>. El instalador utiliza esta etiqueta para verificar la compatibilidad entre el paquete OCI personalizado y la versión del Agent instalada. Una etiqueta que no coincida provocará que la instalación falle.</div>

Elija uno de los siguientes métodos de autenticación para su registro:

**Archivo de configuración de Docker (predeterminado)**:

```shell
docker build . \
  --target builder \
  --secret id=dockerconfig,src=$HOME/.docker/config.json \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

**Google Cloud (GCR / Artifact Registry)**:

```shell
docker build . \
  --target builder \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg REGISTRY_AUTH=gcr
```

**Nombre de usuario y contraseña**:

```shell
REGISTRY_AUTH=password \
REGISTRY_USERNAME=<YOUR-USERNAME> \
REGISTRY_PASSWORD=<YOUR-PASSWORD> \
docker build . \
  --target builder \
  --build-arg REGISTRY_AUTH \
  --secret id=registry_username,env=REGISTRY_USERNAME \
  --secret id=registry_password,env=REGISTRY_PASSWORD \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

La herramienta reemplaza el binario `otel-agent` dentro del paquete OCI y envía el resultado directamente a `OUTPUT_OCI`. No se necesita un paso de `docker push` separado.

## Instale el paquete del Collector del Agent {#install-the-ddot-collector-agent-package}

Después de que se complete la compilación, verifique que el binario `otel-agent` personalizado incluya sus componentes adicionales instalando el paquete del Collector personalizado.

1. Prepare el servidor:
   - Si el Datadog Agent **no** está instalado, instale primero el Datadog Agent:
     ```shell
     DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" DD_AGENT_MAJOR_VERSION=7 bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
     ```
   - Si el Collector del Agent **ya** está instalado, elimine el paquete existente antes de continuar:
     ```shell
     sudo datadog-agent otel remove
     ```

2. Instale el paquete del Collector personalizado:
   ```shell
   sudo datadog-agent otel install --registry <YOUR-REGISTRY>
   ```
   Si su registro requiere autenticación, establezca `DD_INSTALLER_REGISTRY_AUTH` en línea con el valor apropiado para su registro. Valores admitidos:
   - `gcr`: Google Cloud (GCR / Artifact Registry)
   - `password`: Nombre de usuario y contraseña (también configure `DD_INSTALLER_REGISTRY_USERNAME` y `DD_INSTALLER_REGISTRY_PASSWORD`)
   - `dockerconfig`: Archivo de configuración de Docker (predeterminado, utiliza `~/.docker/config.json`)

3. Edite el archivo de configuración de OpenTelemetry en `/etc/datadog-agent/otel-config.yaml` para incluir los componentes adicionales.
   El siguiente ejemplo configura un [procesador de transformación de métricas][7] adicional:
   ```yaml
   receivers:
     prometheus:
       config:
         scrape_configs:
           - job_name: "otelcol"
             scrape_interval: 60s
             static_configs:
               - targets: ["0.0.0.0:8888"]
     otlp:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
         http:
           endpoint: 0.0.0.0:4318
   exporters:
     debug:
       verbosity: detailed
     datadog:
       api:
         key: <DATADOG_API_KEY>
         site: <DATADOG_SITE>
       sending_queue:
         batch:
   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time
     infraattributes:
       cardinality: 2
     cumulativetodelta:
   connectors:
     datadog/connector:
       traces:
         compute_top_level_by_span_kind: true
         peer_tags_aggregation: true
         compute_stats_by_span_kind: true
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

4. Reinicie el Datadog Agent para aplicar la configuración:
   ```shell
   sudo systemctl restart datadog-agent
   ```

5. Si el Collector del Agent se inicia, entonces el proceso de compilación fue exitoso.

## Solución de problemas {#troubleshooting}

Esta sección analiza algunos problemas comunes que podría encontrar al compilar su Collector personalizado, junto con sus soluciones:

### Problemas de compatibilidad con `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver}

**Problema**: Es posible que encuentre errores relacionados con `awscontainerinsightreceiver` durante la compilación:

```text
# github.com/opencontainers/runc/libcontainer/cgroups/ebpf
/go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
# github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
/go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
```

**Solución**: Elimine `awscontainerinsightreceiver` del archivo `manifest.yaml`. Este receptor tiene bibliotecas incompatibles y no se puede incluir en la compilación.

### Compatibilidad con glibc en Amazon Linux 2 y otras distribuciones más antiguas {#glibc-compatibility-on-amazon-linux-2-and-other-older-distributions}

**Problema**: El binario `otel-agent` no se ejecuta en Amazon Linux 2 u otras distribuciones de Linux con una versión de glibc anterior a 2.34, con un error como:

```text
/lib/x86_64-linux-gnu/libc.so.6: version 'GLIBC_2.34' not found
```

Esto sucede cuando la imagen de compilación del Dockerfile utiliza Ubuntu 22.04 o una versión posterior, lo que provoca que el binario compilado requiera glibc 2.34 en tiempo de ejecución.

**Solución**: Utilice Ubuntu 20.04 (glibc 2.31) como imagen de compilación:

```shell
docker build . \
  ... \
  --build-arg UBUNTU_VERSION=20.04
```

El binario resultante solo depende de los símbolos de glibc disponibles desde glibc 2.17, lo que lo hace compatible con Amazon Linux 2 (glibc 2.26), CentOS 7 y distribuciones similares más antiguas.

### Espacio en disco insuficiente {#insufficient-disk-space}

**Problema**: Es posible que encuentre errores relacionados con espacio en disco insuficiente, como:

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
[6]: https://github.com/DataDog/datadog-agent/tree/main/tools/build-ddot-byoc
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: /es/opentelemetry/setup/agent/collector/linux#installation