---
aliases:
- /fr/service_management/workflows/private_actions/
- /fr/service_management/app_builder/private_actions/
description: Exécutez des actions sur des services de votre réseau privé à partir
  des produits Datadog, en utilisant un exécuteur d'actions privé comme couche d'exécution
  et d'autorisation pour les actions sur site.
disable_toc: false
further_reading:
- link: /actions/private_actions/getting_started
  tag: Documentation
  text: Débuter avec Private Actions
- link: /actions/private_actions/set_up_agent_based
  tag: Documentation
  text: Configurez un exécuteur d'actions privé
- link: /actions/private_actions/enroll_runner
  tag: Documentation
  text: Inscription et propriété
- link: /actions/connections
  tag: Documentation
  text: Connexions
- link: /actions/private_actions/authorize_private_actions/
  tag: Documentation
  text: Autoriser les Private Actions
title: Private Actions
---
## Présentation {#overview}

Les Private Actions vous permettent d'exécuter des actions sur des services de votre réseau privé, tels que des clusters Kubernetes, des hosts internes, des bases de données et des API internes, sans exposer ces services à l'internet public. Vous les exécutez via un exécuteur d'actions privé que vous déployez dans votre environnement, soit à l'intérieur du Datadog Agent (recommandé), soit en tant qu'exécuteur autonome. Les produits Datadog qui utilisent des Private Actions incluent Workflow Automation, App Builder, Datadog MCP et Bits AI investigations

Les Private Actions reposent sur deux couches :

- [**L'exécuteur d'actions privé**](#private-action-runner) exécute les actions. Il s'exécute dans votre réseau, reçoit les tâches d'action de Datadog, exécute chaque tâche sur le service cible et renvoie le résultat à Datadog.
- [**La couche d'autorisation**](#authorization-models) est gérée dans Datadog. Elle définit quels utilisateurs et quels produits peuvent exécuter quelles actions sur quels exécuteurs, et autorise ou refuse chaque action avant qu'elle n'atteigne un exécuteur. Les actions qu'un exécuteur est autorisé à effectuer sont également restreintes côté Agent, par la liste d'autorisation des actions dans la configuration de l'Agent (`datadog.yaml`).

<div class="alert alert-danger">Sur les sites US1-FED et US2-FED, l'<a href="/actions/private_actions/set_up_standalone">exécuteur autonome</a> est l'exécuteur d'actions privées pris en charge et les <a href="/actions/connections/">Connections</a> constituent le modèle d'autorisation pris en charge.</div>

## Exécuteur d'actions privé {#private-action-runner}

L'exécuteur d'actions privé est le composant que vous déployez dans votre environnement pour exécuter des Private Actions. Il ouvre une connexion sortante vers Datadog, interroge les tâches d'action, exécute chaque tâche sur le service cible et renvoie le résultat.

{{< img src="actions/private_actions/private_action_runner_-_diagram_workflow.png" alt="Schéma de présentation illustrant le fonctionnement de Private Actions" style="width:90%;" >}}

L'exécuteur d'actions privées est disponible sous les formes suivantes :

**Exécuteur dans le Datadog Agent (recommandé)** : un composant du Datadog Agent que vous activez avec un seul indicateur de configuration. Cette option est recommandée pour les nouveaux déploiements sur les sites Datadog commerciaux, en particulier si vous utilisez déjà l'Agent et souhaitez gérer l'exécuteur via le cycle de vie de l'Agent. Pour les étapes d'installation, consultez [Configurer un exécuteur d'actions privées dans le Datadog Agent][1].

**Exécuteur autonome** : un conteneur dédié que vous installez et gérez indépendamment du Datadog Agent. Sur les sites Datadog commerciaux, utilisez cette option lorsque vous avez besoin d'une intégration qui n'est pas encore disponible dans l'Agent. L'exécuteur autonome est pris en charge en mode maintenance. Sur US1-FED et US2-FED, il s'agit de l'option de déploiement prise en charge pour les Private Actions. Pour les étapes d'installation, consultez [Configurer un exécuteur autonome][2].

## Modèles d'autorisation {#authorization-models}

Datadog propose deux modèles d'autorisation. Le modèle utilisé par un exécuteur est défini lors de son inscription et découle de la propriété de l'exécuteur. Pour plus d'informations, consultez [Inscription et propriété][3].

**Les Execution Policies** s'appliquent aux exécuteurs dans le Datadog Agent et sont conçues pour gérer les accès à grande échelle. Au lieu de créer une connexion distincte pour chaque intégration sur chaque exécuteur, vous utilisez des tags d'Agent pour cibler un ou plusieurs ensembles d'exécuteurs. Les politiques d'exécution vous offrent également un contrôle précis : vous pouvez autoriser ou refuser des actions spécifiques ou des ensembles d'actions, et appliquer des périmètres spécifiques à l'intégration, tels que les espaces de noms Kubernetes cibles pour une action Kubernetes.

**Les Connections** font référence aux identifiants de service. Les Connections associées à un exécuteur autorisent également l'accès à cet exécuteur et sont disponibles à la fois pour les exécuteurs dans le Datadog Agent et les exécuteurs autonomes. Une [connexion basée uniquement sur des identifiants][9] n'a aucun exécuteur associé et fournit des identifiants pour les actions autorisées par une [Execution Policy][5]. Pour la configuration des identifiants, consultez [Gestion des identifiants d'actions privées][8].

Pour comparer les deux modèles et décider lequel s'applique à votre exécuteur, consultez [Autoriser les Private Actions][4].

## Étapes suivantes {#next-steps}

- **Vous débutez avec les Private Actions** : suivez [Premiers pas avec les Private Actions][7] pour déployer un exécuteur et exécuter votre première action.
- **Vous disposez d'un exécuteur dans le Datadog Agent et souhaitez un contrôle d'accès à l'échelle du parc** : autorisez-le avec les [Politiques d'exécution][5].
- **Vous disposez d'un exécuteur dans l'Agent ou d'un exécuteur autonome et souhaitez autoriser un seul exécuteur** : autorisez-le avec les [Connexions][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/private_actions/set_up_agent_based/
[2]: /fr/actions/private_actions/set_up_standalone/
[3]: /fr/actions/private_actions/enroll_runner/
[4]: /fr/actions/private_actions/authorize_private_actions/
[5]: /fr/actions/execution_policies/
[6]: /fr/actions/connections/
[7]: /fr/actions/private_actions/getting_started/
[8]: /fr/actions/connections/private_action_credentials/
[9]: /fr/actions/private_actions/authorize_private_actions/#connections