---
code_lang: linux
code_lang_weight: 30
further_reading:
- link: /security/application_security/how-it-works/
  tag: Documentation
  text: Fonctionnement de la protection des applications et des API
- link: /security/default_rules/?category=cat-application-security
  tag: Documentation
  text: Règles de protection des applications et des API prêtes à l'emploi
- link: /security/application_security/troubleshooting
  tag: Documentation
  text: Dépannage de la protection des applications et des API
title: Configurer App and API Protection pour .NET sous Linux
type: multi-code-lang
---
{{% aap/aap_and_api_protection_dotnet_setup_options platform="linux" %}}
{{% aap/aap_and_api_protection_dotnet_overview %}}

## Prérequis {#prerequisites}

- Système d'exploitation Linux
- Application .NET
- Privilèges root ou sudo
- Systemd (pour la gestion des services)
- Votre clé d'API Datadog
- SDK Datadog .NET (voir les exigences de version [ici][1])

## 1. Installation du Datadog Agent {#1-installing-the-datadog-agent}

Installez le Datadog Agent en suivant les [instructions d'installation pour les hôtes Linux][2].

## 2. Activation de la surveillance de la protection des applications et des API {#2-enabling-app-and-api-protection-monitoring}

{{% aap/aap_and_api_protection_dotnet_navigation_menu %}}
{{% appsec-remote-config-activation %}}

### Activation manuelle de la surveillance de la protection des applications et des API {#manually-enabling-app-and-api-protection-monitoring}

**Accédez au [paquet Datadog .NET Tracer][3]** pour connaître la dernière version à télécharger.

{{< tabs >}}
{{% tab "Plateformes AMD 64" %}}

**Téléchargez et installez** la dernière version du *paquet Datadog .NET Tracer* compatible avec votre système d'exploitation et votre architecture.

<div class="alert alert-danger">
  <strong>Remarque sur la version :</strong> remplacez <strong>&#60;TRACER_VERSION&#62;</strong> par la version à trois composants la plus récente de la bibliothèque (par ex. : 3.21.0)
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

Exécutez la commande suivante pour installer le paquet et créer le répertoire de logs du traceur .NET `/var/log/datadog/dotnet` avec les autorisations appropriées :

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && /opt/datadog/createLogPath.sh
```
{{% /tab %}}
{{% tab "Plateformes ARM 64" %}}

**Téléchargez et installez** la dernière version du *paquet Datadog .NET Tracer* compatible avec votre système d'exploitation et votre architecture.

<div class="alert alert-danger">
  <strong>Remarque sur la version :</strong> remplacez <strong>&#60;TRACER_VERSION&#62;</strong> par la version à trois composants la plus récente de la bibliothèque (par ex. : 3.21.0)
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

Exécutez la commande suivante pour installer le paquet et créer le répertoire de logs du traceur .NET `/var/log/datadog/dotnet` avec les autorisations appropriées :

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz && /opt/datadog/createLogPath.sh
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger">
  Si vous rencontrez des problèmes lors de l'installation du SDK, consultez le <a href="/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux">guide d'installation du traceur</a>
  <em>Remarque sur la version :</em> remplacez <em>&lt;TRACER_VERSION&gt;</em> par la version à trois composants la plus récente de la bibliothèque (par ex. : 3.21.0)
</div>


{{% collapse-content title="Traçage APM activé" level="h4" %}}
Définissez les variables d'environnement requises et démarrez votre application .NET :

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
```
{{% /collapse-content %}}

{{% collapse-content title="Traçage APM désactivé" level="h4" %}}
Pour désactiver le traçage APM tout en conservant la protection des applications et des API activée, vous devez définir la variable de traçage APM sur false.

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
export DD_APM_TRACING_ENABLED=false
```

{{% /collapse-content %}}

## 3. Exécutez votre application {#3-run-your-application}

Démarrez votre application .NET avec les paramètres ci-dessus.

{{% aap/aap_and_api_protection_verify_setup %}}

## Dépannage {#troubleshooting}

Si vous rencontrez des problèmes lors de la configuration d'App and API Protection pour votre application .NET, consultez le [guide de dépannage d'App and API Protection pour .NET][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/application_security/setup/compatibility/dotnet
[2]: /fr/agent/?tab=Linux
[3]: https://github.com/DataDog/dd-trace-dotnet/releases
[4]: /fr/security/application_security/setup/dotnet/troubleshooting