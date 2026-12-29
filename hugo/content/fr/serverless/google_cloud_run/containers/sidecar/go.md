---
code_lang: go
code_lang_weight: 30
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
  tag: Documentation
  text: Traçage d'applications Go
- link: /tracing/other_telemetry/connect_logs_and_traces/go/
  tag: Documentation
  text: Corrélation des logs et des traces Go
title: Instrumentation d'un conteneur Go Cloud Run avec un sidecar
type: multi-code-lang
---
<div class="alert alert-info">Un exemple d'application est <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/go">disponible sur GitHub</a>.</div>

## Configuration {#setup}

### Instrumentation {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform %}}
   {{% /tab %}}

   {{% tab "Déploiement YAML" %}}
   {{% gcr-install-sidecar-yaml language="go" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configurer le traçage APM {#set-up-apm-tracing}

   1. Dans votre application principale, ajoutez le SDK depuis `dd-trace-go`.

      {{< code-block lang="shell" disable_copy="false" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace/tracer
{{< /code-block >}}

   2. Ajoutez ce qui suit à votre code d'application pour initialiser le traceur :
      {{< code-block lang="go" disable_copy="false" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

   Vous pouvez également ajouter des packages supplémentaires :

   {{< code-block lang="shell" disable_copy="false" >}}
# Enable Profiling
go get github.com/DataDog/dd-trace-go/v2/profiler

# Patch /net/http
go get github.com/DataDog/dd-trace-go/contrib/net/http/v2
{{< /code-block >}}

   Pour plus d'informations, consultez [Traçage d'applications Go][1] et le [README du traceur][2].

### Configurer les logs {#set-up-logs}

   À l'étape [Instrumentation](#instrumentation), vous avez créé un volume partagé. Vous avez peut-être également défini la variable d'environnement `DD_SERVERLESS_LOG_PATH`, dont la valeur par défaut est `/shared-volume/logs/app.log`.

   Configurez votre bibliothèque de journalisation pour écrire les logs dans le fichier défini dans `DD_SERVERLESS_LOG_PATH`. En Go, Datadog recommande d'écrire les logs au format JSON. Par exemple, vous pouvez utiliser une bibliothèque de journalisation tierce telle que `logrus` :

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

   Datadog recommande de définir la variable d'environnement `DD_SOURCE=go` dans votre conteneur sidecar pour activer le parsing avancé des logs Datadog.

   Pour plus d'informations, consultez [Corrélation des logs et des traces Go][3].

### Envoyer des métriques personnalisées {#send-custom-metrics}

   Pour envoyer des métriques personnalisées, [installez le client DogStatsD][4] et [consultez des exemples de code][5]. Dans serverless, seul le type de métrique *distribution* est pris en charge.

### Redéployer votre application {#redeploy-your-application}

   Si vous avez modifié votre code d'application ou votre Dockerfile dans les sections précédentes, reconstruisez votre image de conteneur et redéployez votre service Cloud Run. Si vous avez instrumenté votre application avec Datadog CLI et que votre déploiement remplace la configuration du service Cloud Run, exécutez à nouveau la commande `datadog-ci cloud-run instrument` après le redéploiement.

{{% serverless-init-env-vars-sidecar language="go" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Dépannage {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
[2]: https://github.com/DataDog/dd-trace-go?tab=readme-ov-file#installing
[3]: /fr/tracing/other_telemetry/connect_logs_and_traces/go/
[4]: /fr/extend/dogstatsd/?tab=go#install-the-dogstatsd-client
[5]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=go#code-examples-5