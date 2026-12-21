---
code_lang: java
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentación
  text: Instrumentación de APM de un solo paso
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: Documentación
  text: Seguimiento de aplicaciones Java
- link: /tracing/other_telemetry/connect_logs_and_traces/java/
  tag: Documentación
  text: Correlación de registros y trazas de Java
title: Instrumentación de un contenedor de Java en Cloud Run con sidecar
type: multi-code-lang
---
<div class="alert alert-info">Una aplicación de muestra está <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/java">disponible en GitHub</a>.</div>

## Configuración {#setup}

### Instrumentación {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Despliegue YAML" %}}
   {{% gcr-install-sidecar-yaml language="java" %}}
   {{% /tab %}}

   {{% tab "Otro" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configure el seguimiento de APM {#set-up-apm-tracing}

   **Nota**: Si habilitó Single Step Instrumentation (Preview) en la [pestaña Datadog CLI o Terraform](#instrumentation), omita esta sección.

   1. Agregue el SDK de Java de Datadog a su Dockerfile:

      {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ADD 'https://dtdg.co/latest-java-tracer' agent.jar
ENV JAVA_TOOL_OPTIONS="-javaagent:agent.jar"
{{< /code-block >}}

   2. Agregue los artefactos del SDK.
      {{< tabs >}}
      {{% tab "Maven" %}}
{{< code-block lang="xml" disable_copy="false" >}}
<dependency>
  <groupId>com.datadoghq</groupId>
  <artifactId>dd-trace-api</artifactId>
  <version>DD_TRACE_JAVA_VERSION_HERE</version>
</dependency>
{{< /code-block >}}
      {{% /tab %}}

      {{% tab "Gradle" %}}
{{< code-block lang="groovy" disable_copy="false" >}}
implementation 'com.datadoghq:dd-trace-api:DD_TRACE_JAVA_VERSION_HERE'
{{< /code-block >}}
      {{% /tab %}}
      {{< /tabs >}}

      See [dd-trace-java releases][1] for the latest tracer version.

   3. Agregue la anotación `@Trace` a cualquier método que desee rastrear.

   Para obtener más información, consulte [Seguimiento de aplicaciones Java][2].

### Configure los registros {#set-up-logs}

   En el paso [Instrumentation](#instrumentation), creó un volumen compartido. Es posible que también haya configurado la variable de entorno `DD_SERVERLESS_LOG_PATH`, que tiene como valor predeterminado `/shared-volume/logs/app.log`.

   Configure su biblioteca de registro para escribir registros en el archivo establecido en `DD_SERVERLESS_LOG_PATH`. En Java, Datadog recomienda escribir los registros en formato JSON. Por ejemplo, puede utilizar una biblioteca de registro de terceros como `Log4j 2`:

   {{< code-block lang="java" disable_copy="false" >}}
private static final Logger logger = LogManager.getLogger(App.class);
logger.info("Hello World!");
{{< /code-block >}}

   {{< code-block lang="xml" filename="resources/log4j2.xml" disable_copy="false" >}}
<Configuration>
  <Appenders>
    <Console name="Console"><JsonLayout compact="true" eventEol="true" properties="true"/></Console>
    <File name="FileAppender" fileName="/shared-volume/logs/app.log">
      <JsonLayout compact="true" eventEol="true" properties="true"/>
    </File>
  </Appenders>
  <Loggers><Root level="info"><AppenderRef ref="FileAppender"/></Root></Loggers>
</Configuration>
{{< /code-block >}}

   Datadog recomienda configurar las variables de entorno `DD_LOGS_INJECTION=true` (en su contenedor principal) y `DD_SOURCE=java` (en su contenedor sidecar) para habilitar el parseo avanzado de registros de Datadog.

   Para obtener más información, consulte [Correlación de registros y trazas de Java][3].

### Envíe métricas personalizadas {#send-custom-metrics}

   Para enviar métricas personalizadas, [instale el cliente DogStatsD][4] y [vea ejemplos de código][5]. En serverless, solo se admite el tipo de métrica *distribution*.

### Vuelva a implementar su aplicación {#redeploy-your-application}

   Si cambió el código de su aplicación o el Dockerfile en las secciones anteriores, vuelva a compilar su imagen de contenedor y vuelva a implementar su servicio de Cloud Run. Si realizó la instrumentación con la CLI de Datadog y su implementación reemplaza la configuración del servicio de Cloud Run, ejecute el comando `datadog-ci cloud-run instrument` nuevamente después de volver a implementar.

{{% serverless-init-env-vars-sidecar language="java" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Solución de problemas {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-java/releases
[2]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[3]: /es/tracing/other_telemetry/connect_logs_and_traces/java/
[4]: /es/extend/dogstatsd/?tab=java#install-the-dogstatsd-client
[5]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=java#code-examples-5