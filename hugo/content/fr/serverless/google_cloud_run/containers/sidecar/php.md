---
code_lang: php
code_lang_weight: 70
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentation
  text: Instrumentation APM en une étape
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
  tag: Documentation
  text: Tracer des applications PHP
- link: /tracing/other_telemetry/connect_logs_and_traces/php/
  tag: Documentation
  text: Corrélation des logs et des traces PHP
title: Instrumentation d'un conteneur PHP Cloud Run avec un sidecar
type: multi-code-lang
---
<div class="alert alert-info">Un exemple d'application est <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/php">disponible sur GitHub</a>.</div>

## Configuration {#setup}

### Instrumentation {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Déploiement YAML" %}}
   {{% gcr-install-sidecar-yaml language="php" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configurer le traçage APM {#set-up-apm-tracing}

   **Remarque** : si vous avez activé Single Step Instrumentation (Preview) dans l'onglet [Datadog CLI ou Terraform](#instrumentation), ignorez cette section.

   Installez le SDK PHP Datadog dans votre Dockerfile :

   {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
RUN curl -LO https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php \
  && php datadog-setup.php --php-bin=all
{{< /code-block >}}

   Lors de l'exécution du script `datadog-setup.php`, vous pouvez également activer App and API Protection avec l'option `--enable-appsec` et Profiling avec l'option `--enable-profiling`.

   Si vous utilisez Alpine Linux, vous devez installer `libgcc` avant d'exécuter le programme d'installation :

   {{< code-block lang="shell" disable_copy="false" >}}
apk add libgcc
{{< /code-block >}}

   Pour plus d'informations, consultez [Traçage des applications PHP][1].

### Configurer les logs {#set-up-logs}

   À l'étape [Instrumentation](#instrumentation), vous avez créé un volume partagé. Vous avez peut-être également défini la variable d'environnement `DD_SERVERLESS_LOG_PATH`, dont la valeur par défaut est `/shared-volume/logs/app.log`.

   Configurez votre bibliothèque de journalisation pour écrire les logs dans le fichier défini dans `DD_SERVERLESS_LOG_PATH`. Par exemple :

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

   Datadog recommande de définir la variable d'environnement `DD_LOGS_INJECTION=true` (dans votre conteneur principal) et `DD_SOURCE=php` (dans votre conteneur sidecar) pour activer le parsing avancé des logs Datadog.

   Pour plus d'informations, consultez [Corrélation des logs et des traces PHP][2].

### Envoyer des métriques personnalisées {#send-custom-metrics}

   Pour envoyer des métriques personnalisées, [installez le client DogStatsD][3] et [consultez des exemples de code][4]. Dans serverless, seul le type de métrique *distribution* est pris en charge.

### Redéployer votre application {#redeploy-your-application}

   Si vous avez modifié le code de votre application ou votre Dockerfile dans les sections précédentes, reconstruisez votre image de conteneur et redéployez votre service Cloud Run. Si vous avez instrumenté avec Datadog CLI et que votre déploiement remplace la configuration du service Cloud Run, exécutez à nouveau la commande `datadog-ci cloud-run instrument` après le redéploiement.

{{% serverless-init-env-vars-sidecar language="php" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Dépannage {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
[2]: /fr/tracing/other_telemetry/connect_logs_and_traces/php/
[3]: /fr/extend/dogstatsd/?tab=php#install-the-dogstatsd-client
[4]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=php#code-examples-5