---
algolia:
  tags:
  - cd gates
aliases:
- /fr/deployment_gates/explore
description: Réduisez les incidents de déploiement en évaluant les moniteurs et Watchdog
  Faulty Deployment Detection pendant un déploiement, afin que votre pipeline puisse
  interrompre les mises en production lorsque des régressions sont détectées.
further_reading:
- link: /deployment_gates/setup
  tag: Documentation
  text: Configurez Deployment Gates
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: Blog
  text: Détectez les incidents et suspendez automatiquement les déploiements défectueux
    avec les Deployment Gates
- link: continuous_delivery
  tag: Documentation
  text: En savoir plus sur Continuous Delivery Visibility
- link: continuous_delivery/deployments
  tag: Documentation
  text: Découvrez comment configurer CD Visibility
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: Blog
  text: Détectez les incidents et suspendez automatiquement les déploiements défectueux
    avec les Datadog Deployment Gates
title: Portes de déploiement
---
Un Deployment Gate est un point de contrôle automatisé entre vos étapes de déploiement. Pendant un déploiement en production, le point de contrôle vérifie l'état de santé du service à l'aide de signaux que Datadog collecte déjà. Lorsqu'une [règle](#rules) échoue, le point de contrôle renvoie un verdict d'échec afin que votre pipeline puisse suspendre le déploiement. Cela permet d'éviter que les erreurs et autres problèmes n'atteignent une base d'utilisateurs plus large.

Lorsqu'un point de contrôle échoue, la page [{{< ui >}}Evaluations{{< /ui >}}][5] affiche la version déployée, les règles ayant échoué et la raison pour laquelle chaque règle a échoué. Vous pouvez suivre les traces associées pour commencer à enquêter sur le problème.

{{< img src="/deployment_gates/evaluations_rule_failure.png" alt="La page Deployment Gates Evaluations avec un panneau latéral affichant une évaluation de règle de moniteur ayant échoué." style="width:100%" >}}

Pour les instructions de configuration, consultez [Configurer les Deployment Gates][3].

## Fonctionnement des Deployment Gates {#how-deployment-gates-work}

Un Deployment Gate évalue une ou plusieurs [règles](#rules) pour décider si un déploiement doit se poursuivre. Il est défini pour un service donné et, éventuellement, un environnement.

Après avoir reçu le verdict d'[évaluation](#evaluations) d'un point de contrôle, votre pipeline de déploiement décide de la marche à suivre, par exemple interrompre le déploiement ou revenir à la version précédente.

### Où sont stockées les configurations des points de contrôle {#where-gate-configurations-are-stored}

Une configuration de Deployment Gate peut être :

- **En ligne** : Le point de contrôle est défini dans le code aux côtés de votre configuration de déploiement. La configuration du point de contrôle est envoyée avec chaque demande d'évaluation. Il n'y a aucune configuration à effectuer dans Datadog.
  - Pour créer un point de contrôle en ligne, consultez [Configurer des Deployment Gates en ligne][8].
- **Préconfiguré** : Le point de contrôle est créé et stocké dans Datadog.
  - Pour créer un point de contrôle préconfiguré, consultez [Configurer des Deployment Gates préconfigurés][9].

## Règles {#rules}

Il existe deux types de règles : [règles de moniteur](#monitor-rules) et [règles de Watchdog Faulty Deployment Detection](#watchdog-faulty-deployment-detection-rules). Un seul point de contrôle peut combiner plusieurs règles de types différents.

Chaque règle surveille les indicateurs de santé pendant une période d'évaluation configurable allant jusqu'à 2 heures.

Pour configurer chaque type de règle, consultez les sections « Règles » de [Configurer des Deployment Gates en ligne][10] et [Configurer des Deployment Gates préconfigurés][11].

### Règles de moniteur {#monitor-rules}

Une règle de moniteur vérifie l'état d'un ou plusieurs [moniteurs][1] que vous avez déjà configurés dans Datadog. Sélectionnez des moniteurs à l'aide d'une [requête de recherche](#monitor-search-queries) ou d'une liste de moniteurs spécifiques.

Une règle de moniteur échoue si l'un des moniteurs qu'elle évalue est à l'état `ALERT` ou `NO_DATA` à tout moment pendant la période d'évaluation. Elle échoue également s'il n'y a rien à évaluer (par exemple, la requête ne correspond à aucun moniteur, ou tous les moniteurs correspondants sont mis en sourdine), si un ID de moniteur spécifique n'existe pas dans votre organisation, ou si la règle inclut plus de 300 moniteurs.

{{% collapse-content title="Requêtes de recherche de moniteurs" level="h4" id="monitor-search-queries" %}}
Les requêtes de recherche de moniteurs utilisent la [syntaxe de recherche de moniteurs][4]. Vous pouvez filtrer sur des tags statiques (`service:transaction-backend`), des tags dans la requête du moniteur (`scope:"service:transaction-backend"`), ou des tags de [groupement de moniteurs][6] (`group:"service:transaction-backend"`).

<div class="alert alert-info">Les filtres de tags statiques (tels que <code>env</code> ou <code>team</code>) et <code>scope</code> les filtres sélectionnent les moniteurs à évaluer, y compris tous leurs groupes. Un <code>group</code> filtre limite également l'évaluation aux groupes correspondants dans chaque moniteur, afin que les alertes sur d'autres groupes ne fassent pas échouer la règle.</div>

Exemples de requêtes :

- `env:prod service:transaction-backend`
- `env:prod (service:transaction-backend OR group:"service:transaction-backend" OR scope:"service:transaction-backend")`
- `tag:"use_deployment_gates" team:payment`
- `tag:"use_deployment_gates" AND (NOT group:("team:frontend"))`
{{% /collapse-content %}}

<br>

### Règles de Watchdog Faulty Deployment Detection {#watchdog-faulty-deployment-detection-rules}

Une règle de [Watchdog Faulty Deployment Detection][2] (FDD) compare la version déployée aux versions précédentes du même service. La règle échoue si l'analyse détecte de nouveaux types d'erreurs ou des augmentations significatives des taux d'erreur sur n'importe quelle [ressource][7].

Les règles FDD prennent en charge les services instrumentés par APM qui définissent le tag `version` via [Unified Service Tagging][13]. Les services marqués comme `database` ou `inferred service` ne sont pas pris en charge. Pour définir le périmètre de l'analyse, vous pouvez lister les ressources à inclure ou à exclure (telles que les points de terminaison à faible priorité).

La règle exécute une analyse distincte pour chaque valeur de [tag principal supplémentaire][12], ainsi qu'une analyse globale. Pour analyser une seule valeur de tag principal, spécifiez-la en tant que `primary_tag` dans les attributs de la demande d'évaluation.

## Évaluations {#evaluations}

Une évaluation est une exécution unique des règles d'un point de contrôle pour un déploiement spécifique. Votre pipeline demande l'évaluation d'un point de contrôle, et Datadog renvoie immédiatement un ID d'évaluation. L'évaluation finit par aboutir à `pass` ou `fail`.

Les évaluations des points de contrôle en ligne et préconfigurés apparaissent sur la page [{{< ui >}}Evaluations{{< /ui >}}][5].

### Modes d'évaluation {#evaluation-modes}

Il existe deux modes d'évaluation : [simulation](#dry-run-mode) et [actif](#active-mode). Vous pouvez définir le mode d'évaluation séparément pour chaque point de contrôle et chaque règle. Le mode détermine si leurs verdicts affectent votre déploiement.

#### Mode simulation {#dry-run-mode}

Utilisez la simulation pour voir quels déploiements seraient suspendus et pourquoi, pendant que les déploiements se poursuivent normalement.

Le verdict d'un point de contrôle en mode simulation est enregistré sur [{{< ui >}}Evaluations{{< /ui >}}][5] mais n'affecte pas votre déploiement. C'est-à-dire qu'un point de contrôle en mode simulation renvoie toujours `pass` à votre pipeline. Le verdict d'une règle en mode simulation ne compte pas dans le verdict du point de contrôle associé.

#### Mode actif {#active-mode}

Utilisez le mode actif lorsque vous êtes prêt à ce que votre workflow soit suspendu lorsqu'une vérification requise échoue.

Un point de contrôle actif renvoie son verdict réel (`pass` ou `fail`) à votre pipeline. Le verdict d'une règle active compte dans le verdict du point de contrôle associé.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/
[2]: /fr/watchdog/faulty_deployment_detection/
[3]: /fr/deployment_gates/setup
[4]: /fr/monitors/manage/search/
[5]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[6]: /fr/monitors/manage/#triggered-monitors
[7]: /fr/tracing/services/resource_page/
[8]: /fr/deployment_gates/setup/inline
[9]: /fr/deployment_gates/setup/preconfigured
[10]: /fr/deployment_gates/setup/inline/#rules
[11]: /fr/deployment_gates/setup/preconfigured/#rules
[12]: /fr/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[13]: /fr/getting_started/tagging/unified_service_tagging/