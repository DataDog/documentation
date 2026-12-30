---
code_lang: ruby
code_lang_weight: 60
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentation
  text: Instrumentation APM en une étape
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: Documentation
  text: Traçage des applications Ruby
- link: /tracing/other_telemetry/connect_logs_and_traces/ruby/
  tag: Documentation
  text: Corrélation des logs et des traces Ruby
title: Instrumentation d'un conteneur Ruby Cloud Run avec un sidecar
type: multi-code-lang
---
<div class="alert alert-info">Un exemple d'application est <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/ruby">disponible sur GitHub</a>.</div>

## Configuration {#setup}

### Instrumentation {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Déploiement YAML" %}}
   {{% gcr-install-sidecar-yaml language="ruby" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configurer le traçage APM {#set-up-apm-tracing}

   **Remarque** : si vous avez activé Single Step Instrumentation (Preview) dans l'onglet [Datadog CLI or Terraform](#instrumentation), ignorez cette section.

   Ajoutez la gem `datadog` à votre Gemfile :

   {{< code-block lang="gemfile" disable_copy="false" >}}
source 'https://rubygems.org'
gem 'datadog'
{{< /code-block >}}

   Consultez [Traçage des applications Ruby][1] pour plus d'informations sur la configuration du SDK et l'activation de l'auto-instrumentation.

### Configurer les logs {#set-up-logs}

   À l'étape [Instrumentation](#instrumentation), vous avez créé un volume partagé. Vous avez peut-être également défini la variable d'environnement `DD_SERVERLESS_LOG_PATH`, dont la valeur par défaut est `/shared-volume/logs/app.log`.

   Configurez votre bibliothèque de journalisation pour écrire les logs dans le fichier défini dans `DD_SERVERLESS_LOG_PATH`. Vous pouvez également définir un format personnalisé pour la corrélation log/trace et d'autres fonctionnalités. Datadog recommande de définir la variable d'environnement `DD_SOURCE=ruby` dans votre conteneur sidecar pour activer le parsing avancé des logs Datadog.

   Ensuite, mettez à jour votre bibliothèque de journalisation. Par exemple, vous pouvez utiliser la bibliothèque native `logger` de Ruby :

   {{< code-block lang="ruby" disable_copy="false" >}}
LOG_FILE = "/shared-logs/logs/app.log"
FileUtils.mkdir_p(File.dirname(LOG_FILE))

logger = Logger.new(LOG_FILE)
logger.formatter = proc do |severity, datetime, progname, msg|
  "[#{datetime}] #{severity}: [#{Datadog::Tracing.log_correlation}] #{msg}\n"
end

logger.info "Hello World!"
{{< /code-block >}}

   Pour plus d'informations, consultez [Corrélation des logs et des traces Ruby][2].

### Envoyer des métriques personnalisées {#send-custom-metrics}

   Pour envoyer des métriques personnalisées, [installez le client DogStatsD][3] et [consultez des exemples de code][4]. Dans serverless, seul le type de métrique *distribution* est pris en charge.

### Redéployer votre application {#redeploy-your-application}

   Si vous avez modifié le code de votre application ou votre Dockerfile dans les sections précédentes, reconstruisez votre image de conteneur et redéployez votre service Cloud Run. Si vous avez instrumenté votre application avec Datadog CLI et que votre déploiement remplace la configuration du service Cloud Run, exécutez à nouveau la commande `datadog-ci cloud-run instrument` après avoir redéployé.

{{% serverless-init-env-vars-sidecar language="ruby" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Dépannage {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#instrument-your-application
[2]: /fr/tracing/other_telemetry/connect_logs_and_traces/ruby/
[3]: /fr/extend/dogstatsd/?tab=ruby#install-the-dogstatsd-client
[4]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=ruby#code-examples-5