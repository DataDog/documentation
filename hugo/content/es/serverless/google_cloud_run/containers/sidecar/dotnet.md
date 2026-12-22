---
code_lang: dotnet
code_lang_weight: 50
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentación
  text: Instrumentación de APM de un solo paso
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
  tag: Documentación
  text: Seguimiento de aplicaciones .NET Core
- link: /tracing/other_telemetry/connect_logs_and_traces/dotnet/
  tag: Documentación
  text: Correlación de registros y trazas de .NET
title: Instrumentación de un contenedor de .NET en Cloud Run con sidecar
type: multi-code-lang
---
<div class="alert alert-info">Una aplicación de muestra está <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/dotnet">disponible en GitHub</a>.</div>

## Configuración {#setup}

### Instrumentación {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="csharp" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="dotnet" %}}
   {{% /tab %}}

   {{% tab "Despliegue YAML" %}}
   {{% gcr-install-sidecar-yaml language="csharp" %}}
   {{% /tab %}}

   {{% tab "Otro" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configure el seguimiento de APM {#set-up-apm-tracing}

   **Nota**: Si habilitó Single Step Instrumentation (Preview) en la pestaña [Datadog CLI o Terraform](#instrumentation), omita esta sección.

   Instale el SDK de Datadog para .NET en su Dockerfile:

   {{< tabs >}}
   {{% tab "Linux estándar (glibc)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ARG TRACER_VERSION
RUN curl -L -s "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm_${TRACER_VERSION}_amd64.deb" --output datadog-dotnet-apm.deb && \
   dpkg -i datadog-dotnet-apm.deb
{{< /code-block >}}
   {{% /tab %}}

   {{% tab "Alpine (musl)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
# For alpine use datadog-dotnet-apm-2.57.0-musl.tar.gz
ARG TRACER_VERSION
ADD https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm-${TRACER_VERSION}.tar.gz /tmp/datadog-dotnet-apm.tar.gz

RUN mkdir -p /dd_tracer/dotnet/ && tar -xzvf /tmp/datadog-dotnet-apm.tar.gz -C /dd_tracer/dotnet/ && rm /tmp/datadog-dotnet-apm.tar.gz
{{< /code-block >}}
   {{% /tab %}}
   {{< /tabs >}}

   Consulte las [versiones de dd-trace-dotnet][1] para ver la versión más reciente del trazador.

   Para obtener más información, consulte [Seguimiento de aplicaciones .NET][2].

### Configure los registros {#set-up-logs}

   En el paso [Instrumentación](#instrumentation), creó un volumen compartido. Es posible que también haya configurado la variable de entorno `DD_SERVERLESS_LOG_PATH`, que tiene como valor predeterminado `/shared-volume/logs/app.log`.

   Configure su biblioteca de registro para escribir registros en el archivo establecido en `DD_SERVERLESS_LOG_PATH`. En .NET, Datadog recomienda escribir los registros en formato JSON. Por ejemplo, puede utilizar una biblioteca de registro de terceros como `Serilog`:

   {{< code-block lang="csharp" disable_copy="false" >}}
using Serilog;

const string LOG_FILE = "/shared-volume/logs/app.log";

builder.Host.UseSerilog((context, config) =>
{
    // Ensure the directory exists
    Directory.CreateDirectory(Path.GetDirectoryName(LOG_FILE)!);

    config.WriteTo.Console(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true))
          .WriteTo.File(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true), LOG_FILE);
});

logger.LogInformation("Hello World!");
{{< /code-block >}}

   Datadog recomienda configurar las variables de entorno `DD_LOGS_INJECTION=true` (en su contenedor principal) y `DD_SOURCE=csharp` (en su contenedor sidecar) para habilitar el parseo avanzado de registros de Datadog.

   Para obtener más información, consulte [Correlación de registros y trazas de .NET][3].

### Envíe métricas personalizadas {#send-custom-metrics}

   Para enviar métricas personalizadas, [instale el cliente DogStatsD][4] y [vea ejemplos de código][5]. En serverless, solo se admite el tipo de métrica *distribution*.

### Vuelva a implementar su aplicación {#redeploy-your-application}

   Si cambió el código de su aplicación o el Dockerfile en las secciones anteriores, vuelva a compilar la imagen de su contenedor y vuelva a implementar su servicio de Cloud Run. Si realizó la instrumentación con la CLI de Datadog y su implementación reemplaza la configuración del servicio de Cloud Run, ejecute el comando `datadog-ci cloud-run instrument` nuevamente después de volver a implementar.

{{% serverless-init-env-vars-sidecar language="csharp" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Solución de problemas {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet/releases/
[2]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
[3]: /es/tracing/other_telemetry/connect_logs_and_traces/dotnet/
[4]: /es/extend/dogstatsd/?tab=dotnet#install-the-dogstatsd-client
[5]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=dotnet#code-examples-5