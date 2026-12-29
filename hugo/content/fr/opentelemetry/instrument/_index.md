---
description: Instrumentez vos applications avec OpenTelemetry en utilisant les SDK
  DDOT ou les SDK OpenTelemetry amont. Injectez le SDK avec l'OpenTelemetry Operator
  sur Kubernetes, ou installez-le et gérez-le vous-même.
further_reading:
- link: https://opentelemetry.io/docs/concepts/instrumentation/
  tag: Site externe
  text: Instrumentation OpenTelemetry
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité des fonctionnalités OpenTelemetry
- link: /tracing/trace_collection/
  tag: Documentation
  text: Instrumentation d'application avec les SDK Datadog
title: Instrumenter vos applications
---
## Présentation {#overview}

Pour instrumenter une application avec OpenTelemetry pour Datadog :

1. **Ajoutez un SDK OpenTelemetry au processus de l'application** : lorsque le SDK se charge, son instrumentation sans code crée des spans, des métriques et des logs pour les frameworks et bibliothèques pris en charge. Exécutez un seul SDK par processus d'application pour éviter une instrumentation en double.
2. **Exécutez un OpenTelemetry Collector** (recommandé) : l'OpenTelemetry Collector reçoit la télémétrie de vos applications via OTLP, l'enrichit, la traite et l'envoie à Datadog. Datadog le recommande sur Kubernetes, les hôtes et les machines virtuelles. Lorsque vous ne pouvez pas exécuter un OpenTelemetry Collector, par exemple dans les fonctions serverless et sur les plateformes gérées, vos applications peuvent envoyer des données OTLP directement à Datadog.
3. **Ajoutez une instrumentation personnalisée** (facultatif) : ajoutez vos propres spans, métriques, logs et attributs pour votre logique métier.

Datadog recommande les composants DDOT pour leurs capacités spécifiques à Datadog : les [SDK DDOT][6] et le [DDOT Collector][1], tous deux en Preview. Les SDK OpenTelemetry amont et l'[OpenTelemetry Collector amont][2] fonctionnent également. Vous pouvez également envoyer des données OpenTelemetry via le Datadog Agent. Voir [Envoyer des données OpenTelemetry à Datadog][3].

Si vous disposez déjà d'une instrumentation OpenTelemetry ou Datadog, consultez [Migrer une instrumentation existante][12] pour la migrer vers OpenTelemetry ou pour adapter une configuration OpenTelemetry existante à Datadog.

## Configuration avec votre agent de codage (recommandé) {#set-up-with-your-coding-agent-recommended}

Utilisez un agent de codage, tel que Claude Code, Codex ou Cursor, avec la compétence `dd-apm` pour configurer OpenTelemetry. Cela fonctionne pour les configurations nouvelles et existantes : aucune instrumentation, SDK OpenTelemetry, SDK Datadog ou un mélange des deux.

- **Sur Kubernetes** : la compétence installe les SDK OpenTelemetry via l'OpenTelemetry Operator et les OpenTelemetry Collectors, ou adapte votre configuration existante et conserve l'instrumentation OpenTelemetry déjà en place. Ensuite, elle vérifie chaque signal dans Datadog et diagnostique et résout les problèmes éventuels.
- **Sur les hôtes et les machines virtuelles** : la compétence adapte vos applications ainsi que leur configuration de compilation et de déploiement. Elle n'installe pas d'OpenTelemetry Collector. Configurez-en donc un au préalable. Voir [Envoyer des données OpenTelemetry à Datadog][3].

<div class="alert alert-info">Le <code>dd-apm</code> La compétence configure uniquement les composants DDOT, tels que les SDK DDOT et le DDOT Collector. Pour une configuration en amont, choisissez une méthode de configuration et un SDK OpenTelemetry ci-dessous.</div>

{{< skill-callout
    title="Configurer OpenTelemetry avec un agent de codage"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Sur Kubernetes, pointez `kubectl` vers le cluster cible. Commencez avec un cluster hors production. Ensuite, lancez votre agent de codage depuis la racine du dépôt qui contient les applications et leur configuration de déploiement, et donnez-lui cette invite :

{{< skill-callout
    title="Fournissez une invite à votre agent de codage"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configurez Datadog APM avec OpenTelemetry sur mon cluster Kubernetes pour les applications de ce dépôt
{{< /skill-callout >}}

La même invite fonctionne pour une nouvelle configuration et pour une migration. La compétence inspecte d'abord le dépôt et le cluster, et vous demande d'approuver chaque modification. Examinez les modifications de l'agent de codage avant de les déployer.

Pour configurer OpenTelemetry vous-même, choisissez une méthode de configuration et un SDK OpenTelemetry.

## Choisir une méthode de configuration {#choose-a-setup-method}

| | Injection automatique avec l'OpenTelemetry Operator | SDK OpenTelemetry gérés manuellement |
|---|---|---|
| **Comment cela fonctionne** | Sur Kubernetes, l'[OpenTelemetry Operator][4] injecte le SDK OpenTelemetry dans les pods annotés au démarrage. | Vous ajoutez le SDK OpenTelemetry à la compilation, à l'image ou à la commande de démarrage de l'application. |
| **Modifications du code ou de l'image** | Non | Oui, lors de la compilation ou du déploiement |
| **Plateformes** | Kubernetes | Kubernetes, autres conteneurs, hôtes et environnements sans serveur |
| **Configuration** | Centralisée dans la ressource `Instrumentation`, avec des annotations par charge de travail | Par application, avec des variables d'environnement |
| **Idéal pour** | Instrumenter de nombreux services Kubernetes de la même manière. Datadog le recommande sur Kubernetes. | Charges de travail pour lesquelles l'OpenTelemetry Operator n'est pas une option, par exemple en dehors de Kubernetes |

Sur Kubernetes, Datadog recommande également d'utiliser l'OpenTelemetry Operator pour injecter la configuration des SDK gérés manuellement, y compris pour toutes les applications Go. Voir [Annoter vos charges de travail][15].

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Injecter les SDK OpenTelemetry avec l'OpenTelemetry Operator{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Utiliser des SDK OpenTelemetry gérés manuellement{{< /nextlink >}}
{{< /whatsnext >}}

## Choisir un SDK OpenTelemetry {#choose-an-opentelemetry-sdk}

Les deux méthodes de configuration prennent en charge les SDK DDOT et les SDK OpenTelemetry amont, selon les mêmes étapes. Chaque page de configuration les présente dans des onglets séparés. Datadog recommande les SDK DDOT.

| | SDK DDOT (Preview, recommandés) | SDK OpenTelemetry amont |
|---|---|---|
| **Ce que c'est** | La version Datadog des SDK OpenTelemetry | Les SDK OpenTelemetry maintenus par le projet OpenTelemetry |
| **Télémétrie** | Traces, métriques et logs via OTLP, en suivant les conventions sémantiques OpenTelemetry | Traces, métriques et logs via OTLP, en suivant les conventions sémantiques OpenTelemetry |
| **Fonctionnalités spécifiques à Datadog** | Live Debugger, Dynamic Instrumentation, Continuous Profiler, Database Monitoring au niveau des requêtes SQL, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags et échantillonnage en tête configuré à distance. Certaines nécessitent le [Datadog Agent pour les modules complémentaires][14]. Voir [Compatibilité des fonctionnalités][8]. | Aucun |
| **Support** | Maintenu et pris en charge par Datadog. Assistance dans la mesure du possible pendant la Preview | Maintenu par la communauté OpenTelemetry. Assistance assurée dans la mesure du possible par Datadog |
| **Langages** | Java, .NET, Node.js, Python et Go | Tous les langages OpenTelemetry |
| **Idéal pour** | Utiliser les fonctionnalités spécifiques à Datadog | Conserver une configuration amont existante, suivre une politique qui autorise uniquement les composants OpenTelemetry amont, ou couvrir des langages que les SDK DDOT ne prennent pas en charge |

Les deux utilisent les API OpenTelemetry et la même configuration de base. Vous pouvez changer le package ou l'image du SDK et conserver votre instrumentation basée sur le code. Voir [SDK DDOT][6] et [SDK OpenTelemetry amont][7]. Pour exécuter l'instrumentation OpenTelemetry et l'instrumentation native Datadog côte à côte, voir [Instrumentation mixte OpenTelemetry et native Datadog][13].

## Ajouter une instrumentation personnalisée {#add-custom-instrumentation}

<span id="customize-spans"></span>

L'instrumentation sans code couvre les frameworks et bibliothèques pris en charge. Pour obtenir une visibilité sur votre propre code, ajoutez vos propres spans, métriques, logs et attributs :

| | Instrumentation basée sur le code avec l'API OpenTelemetry | Dynamic Instrumentation (SDK DDOT uniquement) |
|---|---|---|
| **Fonctionnement** | Créez des spans, des métriques, des logs et des attributs avec l'API OpenTelemetry dans votre code. | Ajoutez des spans, des attributs de span, des métriques et des logs depuis l'interface utilisateur Datadog. Ils s'appliquent au moment de l'exécution. |
| **Modifications de code et redéploiements** | Oui | Non |
| **SDK OpenTelemetry** | SDK DDOT et SDK OpenTelemetry en amont | SDK DDOT avec un Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Ajouter des spans, des métriques et des logs avec l'API OpenTelemetry{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Ajouter des spans, des métriques et des logs avec Dynamic Instrumentation (SDK DDOT){{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/setup/ddot_collector/
[2]: /fr/opentelemetry/setup/collector_exporter/
[3]: /fr/opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /fr/opentelemetry/instrument/ddot_sdks/
[7]: /fr/opentelemetry/instrument/upstream_otel_sdks/
[8]: /fr/opentelemetry/compatibility/#feature-compatibility
[12]: /fr/opentelemetry/instrument/migrate/
[13]: /fr/opentelemetry/instrument/mixed_instrumentation/
[14]: /fr/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /fr/opentelemetry/instrument/automatic_injection/#annotate-your-workloads