---
code_lang: java
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentation
  text: Instrumentation APM en une étape
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: Documentation
  text: Traçage des applications Java
- link: /tracing/other_telemetry/connect_logs_and_traces/java/
  tag: Documentation
  text: Corrélation des logs et des traces Java
title: Instrumentation d'un conteneur Java Cloud Run avec un sidecar
type: multi-code-lang
---
<div class="alert alert-info">Une application d'exemple est <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/java">disponible sur GitHub</a>.</div>

## Configuration {#setup}

### Instrumentation {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Déploiement YAML" %}}
   {{% gcr-install-sidecar-yaml language="java" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configurer le traçage APM {#set-up-apm-tracing}

   **Remarque** : si vous avez activé Single Step Instrumentation (Preview) dans l'onglet [Datadog CLI ou Terraform](#instrumentation), ignorez cette section.

   1. Ajoutez le SDK Java Datadog à votre Dockerfile :

      {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ADD 'https://dtdg.co/latest-java-tracer' agent.jar
ENV JAVA_TOOL_OPTIONS="-javaagent:agent.jar"
{{< /code-block >}}

   2. Ajoutez les artefacts du SDK.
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

   3. Ajoutez l'annotation `@Trace` à toute méthode que vous souhaitez tracer.

   Pour plus d'informations, consultez [Traçage des applications Java][2].

### Configurer les logs {#set-up-logs}

   À l'étape [Instrumentation](#instrumentation), vous avez créé un volume partagé. Vous avez peut-être également défini la variable d'environnement `DD_SERVERLESS_LOG_PATH`, dont la valeur par défaut est `/shared-volume/logs/app.log`.

   Configurez votre bibliothèque de journalisation pour écrire les logs dans le fichier défini dans `DD_SERVERLESS_LOG_PATH`. En Java, Datadog recommande d'écrire les logs au format JSON. Par exemple, vous pouvez utiliser une bibliothèque de journalisation tierce telle que `Log4j 2` :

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

   Datadog recommande de définir les variables d'environnement `DD_LOGS_INJECTION=true` (dans votre conteneur principal) et `DD_SOURCE=java` (dans votre conteneur sidecar) pour activer le parsing avancé des logs Datadog.

   Pour plus d'informations, consultez [Corrélation des logs et des traces Java][3].

### Envoyer des métriques personnalisées {#send-custom-metrics}

   Pour envoyer des métriques personnalisées, [installez le client DogStatsD][4] et [consultez des exemples de code][5]. Dans serverless, seul le type de métrique *distribution* est pris en charge.

### Redéployer votre application {#redeploy-your-application}

   Si vous avez modifié le code de votre application ou votre Dockerfile dans les sections précédentes, reconstruisez votre image de conteneur et redéployez votre service Cloud Run. Si vous avez effectué l'instrumentation avec Datadog CLI et que votre déploiement remplace la configuration du service Cloud Run, exécutez à nouveau la commande `datadog-ci cloud-run instrument` après le redéploiement.

{{% serverless-init-env-vars-sidecar language="java" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Dépannage {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-java/releases
[2]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[3]: /fr/tracing/other_telemetry/connect_logs_and_traces/java/
[4]: /fr/extend/dogstatsd/?tab=java#install-the-dogstatsd-client
[5]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=java#code-examples-5