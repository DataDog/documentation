---
code_lang: php
code_lang_weight: 70
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentación
  text: Instrumentación de APM de un solo paso
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
  tag: Documentación
  text: Rastreo de aplicaciones PHP
- link: /tracing/other_telemetry/connect_logs_and_traces/php/
  tag: Documentación
  text: Correlación de registros y trazas de PHP
title: Instrumentación de un contenedor de PHP en Cloud Run con sidecar
type: multi-code-lang
---
<div class="alert alert-info">Una aplicación de muestra está <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/php">disponible en GitHub</a>.</div>

## Configuración {#setup}

### Instrumentación {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Despliegue YAML" %}}
   {{% gcr-install-sidecar-yaml language="php" %}}
   {{% /tab %}}

   {{% tab "Otro" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configure el seguimiento de APM {#set-up-apm-tracing}

   **Nota**: Si habilitó Single Step Instrumentation (Preview) en la pestaña [Datadog CLI o Terraform](#instrumentation), omita esta sección.

   Instale el SDK de PHP de Datadog en su Dockerfile:

   {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
RUN curl -LO https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php \
  && php datadog-setup.php --php-bin=all
{{< /code-block >}}

   Al ejecutar el script `datadog-setup.php`, también puede habilitar App and API Protection con el indicador `--enable-appsec` y Profiling con el indicador `--enable-profiling`.

   Si utiliza Alpine Linux, debe instalar `libgcc` antes de ejecutar el instalador:

   {{< code-block lang="shell" disable_copy="false" >}}
apk add libgcc
{{< /code-block >}}

   Para obtener más información, consulte [Seguimiento de aplicaciones PHP][1].

### Configure los registros {#set-up-logs}

   En el paso [Instrumentación](#instrumentation), creó un volumen compartido. Es posible que también haya configurado la variable de entorno `DD_SERVERLESS_LOG_PATH`, que tiene como valor predeterminado `/shared-volume/logs/app.log`.

   Configure su biblioteca de registro para escribir registros en el archivo establecido en `DD_SERVERLESS_LOG_PATH`. Por ejemplo:

   {{< code-block lang="php" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log";

function logInfo($message) {
    Log::build([
        'driver' => 'single',
        'path' => LOG_FILE,
    ])->info($message);
}

logInfo('Hello World!');
{{< /code-block >}}

   Datadog recomienda configurar la variable de entorno `DD_LOGS_INJECTION=true` (en su contenedor principal) y `DD_SOURCE=php` (en su contenedor sidecar) para habilitar el parseo avanzado de registros de Datadog.

   Para obtener más información, consulte [Correlación de registros y trazas de PHP][2].

### Enviar métricas personalizadas {#send-custom-metrics}

   Para enviar métricas personalizadas, [instale el cliente DogStatsD][3] y [vea ejemplos de código][4]. En serverless, solo se admite el tipo de métrica *distribution*.

### Vuelva a implementar su aplicación {#redeploy-your-application}

   Si cambió el código de su aplicación o su Dockerfile en las secciones anteriores, reconstruya su imagen de contenedor y vuelva a implementar su servicio de Cloud Run. Si realizó la instrumentación con la CLI de Datadog y su implementación reemplaza la configuración del servicio de Cloud Run, vuelva a ejecutar el comando `datadog-ci cloud-run instrument` después de realizar la reimplementación.

{{% serverless-init-env-vars-sidecar language="php" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Solución de problemas {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
[2]: /es/tracing/other_telemetry/connect_logs_and_traces/php/
[3]: /es/extend/dogstatsd/?tab=php#install-the-dogstatsd-client
[4]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=php#code-examples-5