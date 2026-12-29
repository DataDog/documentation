---
code_lang: go
code_lang_weight: 30
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
  tag: Documentación
  text: Rastreo de aplicaciones Go
- link: /tracing/other_telemetry/connect_logs_and_traces/go/
  tag: Documentación
  text: Correlación de registros y trazas de Go
title: Instrumentación de un contenedor de Go en Cloud Run con sidecar
type: multi-code-lang
---
<div class="alert alert-info">Una aplicación de muestra está <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/go">disponible en GitHub</a>.</div>

## Configuración {#setup}

### Instrumentación {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform %}}
   {{% /tab %}}

   {{% tab "Despliegue YAML" %}}
   {{% gcr-install-sidecar-yaml language="go" %}}
   {{% /tab %}}

   {{% tab "Otro" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configure el rastreo de APM {#set-up-apm-tracing}

   1. En su aplicación principal, agregue el SDK de `dd-trace-go`.

      {{< code-block lang="shell" disable_copy="false" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace/tracer
{{< /code-block >}}

   2. Agregue lo siguiente al código de su aplicación para inicializar el trazador:
      {{< code-block lang="go" disable_copy="false" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

   También puede agregar paquetes adicionales:

   {{< code-block lang="shell" disable_copy="false" >}}
# Enable Profiling
go get github.com/DataDog/dd-trace-go/v2/profiler

# Patch /net/http
go get github.com/DataDog/dd-trace-go/contrib/net/http/v2
{{< /code-block >}}

   Para obtener más información, consulte [Rastreo de aplicaciones Go][1] y el [README del trazador][2].

### Configure los registros {#set-up-logs}

   En el paso [Instrumentación](#instrumentation), creó un volumen compartido. Es posible que también haya configurado la variable de entorno `DD_SERVERLESS_LOG_PATH`, que tiene como valor predeterminado `/shared-volume/logs/app.log`.

   Configure su biblioteca de registro para escribir registros en el archivo establecido en `DD_SERVERLESS_LOG_PATH`. En Go, Datadog recomienda escribir los registros en formato JSON. Por ejemplo, puede utilizar una biblioteca de registro de terceros como `logrus`:

   {{< code-block lang="go" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log"

os.MkdirAll(filepath.Dir(LOG_FILE), 0755)
logFile, err := os.OpenFile(LOG_FILE, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0666)
defer logFile.Close()

logrus.SetOutput(logFile)
logrus.SetFormatter(&logrus.JSONFormatter{})
logrus.AddHook(&dd_logrus.DDContextLogHook{})

logrus.WithContext(ctx).Info("Hello World!")
{{< /code-block >}}

   Datadog recomienda configurar la variable de entorno `DD_SOURCE=go` en su contenedor sidecar para habilitar el parseo avanzado de registros de Datadog.

   Para obtener más información, consulte [Correlación de registros y trazas de Go][3].

### Envíe métricas personalizadas {#send-custom-metrics}

   Para enviar métricas personalizadas, [instale el cliente DogStatsD][4] y [vea ejemplos de código][5]. En serverless, solo se admite el tipo de métrica *distribution*.

### Vuelva a implementar su aplicación {#redeploy-your-application}

   Si cambió el código de su aplicación o el Dockerfile en las secciones anteriores, vuelva a compilar la imagen de su contenedor y vuelva a implementar su servicio de Cloud Run. Si realizó la instrumentación con la CLI de Datadog y su implementación reemplaza la configuración del servicio de Cloud Run, ejecute el comando `datadog-ci cloud-run instrument` nuevamente después de volver a implementar.

{{% serverless-init-env-vars-sidecar language="go" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Solución de problemas {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
[2]: https://github.com/DataDog/dd-trace-go?tab=readme-ov-file#installing
[3]: /es/tracing/other_telemetry/connect_logs_and_traces/go/
[4]: /es/extend/dogstatsd/?tab=go#install-the-dogstatsd-client
[5]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=go#code-examples-5