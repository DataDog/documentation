---
code_lang: dotnet
code_lang_weight: 50
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: Documentation
  text: Instrumentation APM en une étape
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
  tag: Documentation
  text: Traçage des applications .NET Core
- link: /tracing/other_telemetry/connect_logs_and_traces/dotnet/
  tag: Documentation
  text: Corrélation des logs et des traces .NET
title: Instrumentation d'un conteneur .NET Cloud Run avec un sidecar
type: multi-code-lang
---
<div class="alert alert-info">Un exemple d'application est <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/dotnet">disponible sur GitHub</a>.</div>

## Configuration {#setup}

### Instrumentation {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="csharp" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="dotnet" %}}
   {{% /tab %}}

   {{% tab "Déploiement YAML" %}}
   {{% gcr-install-sidecar-yaml language="csharp" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Configurer le traçage APM {#set-up-apm-tracing}

   **Remarque** : si vous avez activé Single Step Instrumentation (Preview) dans l'onglet [Datadog CLI ou Terraform](#instrumentation), ignorez cette section.

   Installez le SDK Datadog .NET dans votre Dockerfile :

   {{< tabs >}}
   {{% tab "Linux standard (glibc)" %}}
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

   Consultez les [versions de dd-trace-dotnet][1] pour voir la dernière version du traceur.

   Pour plus d'informations, consultez [Traçage des applications .NET][2].

### Configurer les logs {#set-up-logs}

   À l'étape [Instrumentation](#instrumentation), vous avez créé un volume partagé. Vous avez peut-être également défini la variable d'environnement `DD_SERVERLESS_LOG_PATH`, dont la valeur par défaut est `/shared-volume/logs/app.log`.

   Configurez votre bibliothèque de journalisation pour écrire les logs dans le fichier défini dans `DD_SERVERLESS_LOG_PATH`. Dans .NET, Datadog recommande d'écrire les logs au format JSON. Par exemple, vous pouvez utiliser une bibliothèque de journalisation tierce telle que `Serilog` :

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

   Datadog recommande de définir les variables d'environnement `DD_LOGS_INJECTION=true` (dans votre conteneur principal) et `DD_SOURCE=csharp` (dans votre conteneur sidecar) pour activer le parsing avancé des logs Datadog.

   Pour plus d'informations, consultez [Corrélation des logs et des traces .NET][3].

### Envoyer des métriques personnalisées {#send-custom-metrics}

   Pour envoyer des métriques personnalisées, [installez le client DogStatsD][4] et [consultez des exemples de code][5]. Dans serverless, seul le type de métrique *distribution* est pris en charge.

### Redéployer votre application {#redeploy-your-application}

   Si vous avez modifié le code de votre application ou votre Dockerfile dans les sections précédentes, reconstruisez votre image de conteneur et redéployez votre service Cloud Run. Si vous avez effectué l'instrumentation avec Datadog CLI et que votre déploiement remplace la configuration du service Cloud Run, exécutez à nouveau la commande `datadog-ci cloud-run instrument` après le redéploiement.

{{% serverless-init-env-vars-sidecar language="csharp" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Dépannage {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet/releases/
[2]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
[3]: /fr/tracing/other_telemetry/connect_logs_and_traces/dotnet/
[4]: /fr/extend/dogstatsd/?tab=dotnet#install-the-dogstatsd-client
[5]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=dotnet#code-examples-5