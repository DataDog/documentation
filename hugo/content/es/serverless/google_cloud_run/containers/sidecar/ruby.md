---
code_lang: ruby
code_lang_weight: 60
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentación
  text: Instrumentación de APM de un solo paso
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: Documentación
  text: Seguimiento de aplicaciones Ruby
- link: /tracing/other_telemetry/connect_logs_and_traces/ruby/
  tag: Documentación
  text: Correlación de registros y trazas de Ruby
title: Instrumentación de un contenedor de Ruby en Cloud Run con sidecar
type: multi-code-lang
---
<div class="alert alert-info">Una aplicación de muestra está <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/ruby">disponible en GitHub</a>.</div>

## Configuración {#setup}

### Instrumentación {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Despliegue YAML" %}}
   {{% gcr-install-sidecar-yaml language="ruby" %}}
   {{% /tab %}}

   {{% tab "Otro" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configure el seguimiento de APM {#set-up-apm-tracing}

   **Nota**: Si habilitó Single Step Instrumentation (Preview) en la pestaña [Datadog CLI or Terraform](#instrumentation), omita esta sección.

   Agregue la gema `datadog` a su Gemfile:

   {{< code-block lang="gemfile" disable_copy="false" >}}
source 'https://rubygems.org'
gem 'datadog'
{{< /code-block >}}

   Consulte [Seguimiento de aplicaciones Ruby][1] para obtener información adicional sobre cómo configurar el SDK y habilitar la instrumentación automática.

### Configure los registros {#set-up-logs}

   En el paso [Instrumentation](#instrumentation), creó un volumen compartido. Es posible que también haya configurado la variable de entorno `DD_SERVERLESS_LOG_PATH`, que tiene como valor predeterminado `/shared-volume/logs/app.log`.

   Configure su biblioteca de registro para escribir registros en el archivo establecido en `DD_SERVERLESS_LOG_PATH`. También puede establecer un formato personalizado para la correlación de registros/trazas y otras funciones. Datadog recomienda establecer la variable de entorno `DD_SOURCE=ruby` en su contenedor sidecar para habilitar el parseo avanzado de registros de Datadog.

   Luego, actualice su biblioteca de registro. Por ejemplo, puede usar la biblioteca nativa `logger` de Ruby:

   {{< code-block lang="ruby" disable_copy="false" >}}
LOG_FILE = "/shared-logs/logs/app.log"
FileUtils.mkdir_p(File.dirname(LOG_FILE))

logger = Logger.new(LOG_FILE)
logger.formatter = proc do |severity, datetime, progname, msg|
  "[#{datetime}] #{severity}: [#{Datadog::Tracing.log_correlation}] #{msg}\n"
end

logger.info "Hello World!"
{{< /code-block >}}

   Para obtener más información, consulte [Correlación de registros y trazas de Ruby][2].

### Enviar métricas personalizadas {#send-custom-metrics}

   Para enviar métricas personalizadas, [instale el cliente DogStatsD][3] y [vea ejemplos de código][4]. En serverless, solo se admite el tipo de métrica *distribution*.

### Vuelva a implementar su aplicación {#redeploy-your-application}

   Si cambió el código de su aplicación o el Dockerfile en las secciones anteriores, reconstruya su imagen de contenedor y vuelva a implementar su servicio de Cloud Run. Si realizó la instrumentación con Datadog CLI y su implementación reemplaza la configuración del servicio de Cloud Run, ejecute el comando `datadog-ci cloud-run instrument` nuevamente después de volver a implementar.

{{% serverless-init-env-vars-sidecar language="ruby" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Solución de problemas {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#instrument-your-application
[2]: /es/tracing/other_telemetry/connect_logs_and_traces/ruby/
[3]: /es/extend/dogstatsd/?tab=ruby#install-the-dogstatsd-client
[4]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=ruby#code-examples-5