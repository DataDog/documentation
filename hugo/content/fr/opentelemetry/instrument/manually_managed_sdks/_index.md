---
description: Ajoutez un SDK DDOT ou un SDK OpenTelemetry en amont au processus de
  compilation ou de déploiement de votre application, et configurez-le avec des variables
  d'environnement.
further_reading:
- link: /opentelemetry/instrument/
  tag: Documentation
  text: Instrumenter vos applications
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
title: SDK gérés manuellement
---
## Présentation {#overview}

Avec des SDK OpenTelemetry en amont gérés manuellement, vous ajoutez le SDK OpenTelemetry à la compilation, à l'image ou à la commande de démarrage de l'application. Vous le configurez avec des variables d'environnement. Cette approche fonctionne sur Kubernetes, dans d'autres conteneurs, sur des hôtes et dans des environnements sans serveur. Sur Kubernetes, vous pouvez plutôt laisser OpenTelemetry Operator injecter le SDK. Consultez [Instrumenter vos applications][1].

Chaque page consacrée à un langage présente le SDK DDOT et le SDK OpenTelemetry en amont côte à côte. Les étapes sont les mêmes : définissez la configuration principale (identité du service et exportation OTLP vers le collecteur OpenTelemetry), installez le SDK et démarrez l'application. Pour un SDK DDOT, vous définissez également quelques variables d'environnement qui l'activent. Vous choisissez le SDK et le collecteur OpenTelemetry indépendamment.

Datadog recommande de configurer OpenTelemetry avec un agent de codage et la compétence `dd-apm`. La compétence adapte vos applications, y compris leur configuration de compilation et de déploiement. Consultez [Configurer avec votre agent de codage][5].

<div class="alert alert-info">Le <code>dd-apm</code> La compétence configure uniquement les composants DDOT, tels que les SDK DDOT et le collecteur DDOT. Pour les SDK OpenTelemetry en amont, consultez les pages consacrées à chaque langage.</div>

{{< skill-callout
    title="Configurer OpenTelemetry avec un agent de codage"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT (recommandé)" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.png" alt="Votre processus de compilation, votre image ou votre commande de démarrage ajoute le SDK DDOT, la version des SDK OpenTelemetry de Datadog, à votre application, et des variables d'environnement le configurent : les variables OTEL_*, ainsi que les variables DD_* qui activent les SDK DDOT. Le SDK DDOT envoie des traces, des métriques et des logs via OTLP au collecteur DDOT, qui les transmet à Datadog. Un Datadog Agent pour les modules complémentaires, qui ne collecte aucune télémétrie OpenTelemetry principale, sert de relais pour Remote Configuration auprès du SDK DDOT et envoie les données des modules complémentaires à Datadog." style="width:100%;" >}}

Le SDK DDOT envoie ses traces, ses métriques et ses logs via OTLP au collecteur OpenTelemetry. Pour utiliser les modules complémentaires, tels que Live Debugger et Continuous Profiler, Datadog recommande un [Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "OpenTelemetry en amont" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.png" alt="Votre processus de compilation, votre image ou votre commande de démarrage ajoute le SDK OpenTelemetry en amont, maintenu par la communauté OpenTelemetry, à votre application, et les variables d'environnement standard OTEL_* le configurent. Le SDK OpenTelemetry en amont envoie des traces, des métriques et des logs via OTLP au collecteur OpenTelemetry en amont, qui les transmet à Datadog." style="width:100%;" >}}

Le SDK OpenTelemetry en amont envoie ses traces, ses métriques et ses logs via OTLP au collecteur OpenTelemetry.

{{% /tab %}}
{{< /tabs >}}

## Prérequis {#prerequisites}

Vous avez besoin d'un récepteur OTLP accessible par l'application. Datadog recommande le [collecteur DDOT][2], qui est en Preview. Le [collecteur OpenTelemetry en amont][3] fonctionne également. Vous pouvez conserver un récepteur OTLP existant s'il répond à vos exigences de routage de télémétrie.

## Choisir votre langage {#choose-your-language}

{{< card-grid card_width="170px" image_width="150" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
{{< /card-grid >}}

Pour les autres langages, consultez les [SDK OpenTelemetry en amont][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/
[2]: /fr/opentelemetry/setup/ddot_collector/
[3]: /fr/opentelemetry/setup/collector_exporter/
[4]: /fr/opentelemetry/instrument/upstream_otel_sdks/
[5]: /fr/opentelemetry/instrument/#set-up-with-your-coding-agent-recommended