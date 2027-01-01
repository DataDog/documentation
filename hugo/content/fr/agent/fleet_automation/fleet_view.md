---
description: Affichez et inspectez les agents Datadog et les collecteurs OpenTelemetry
  sur l'ensemble de votre parc.
further_reading:
- link: /agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
- link: /agent/fleet_automation/otel_collectors/
  tag: Documentation
  text: Gérer les Collectors OpenTelemetry
- link: /agent/troubleshooting/send_a_flare/
  tag: Documentation
  text: Envoyer un flare
- link: /containers/kubernetes/installation/
  tag: Documentation
  text: Installer le Datadog Agent sur Kubernetes
title: Fleet View
---
Utilisez [Fleet View][1] pour obtenir un aperçu des lacunes en matière d'observabilité sur vos hosts, des agents ou collecteurs OTel obsolètes, et des agents présentant des problèmes d'intégration.

Pour chaque Datadog Agent, vous pouvez voir :
- La version de l'Agent
- Si l'Agent présente des intégrations non configurées ou mal configurées
- Les services que l'Agent surveille
- Le statut de Remote Configuration de l'Agent
- Les produits activés sur l'Agent
- Les événements Audit Trail de l'Agent, y compris les modifications de configuration, les mises à niveau et les flares

Pour chaque Collecteur OTel, vous pouvez voir :
- La version du Collecteur
- La distribution du Collecteur
- Le YAML de configuration du Collecteur
- Les vues de pipeline et de topologie du Collecteur

Pour savoir quelles fonctionnalités de Fleet Automation chaque type de Collector prend en charge, consultez [Gérer les Collectors OpenTelemetry][10].

## Prérequis {#prerequisites}

- La vue de configuration est activée par défaut pour les agents et les collecteurs OTel en version 7.47.0 et ultérieure. Pour l'activer manuellement pour les versions antérieures, définissez `inventories_configuration_enabled` sur `true` dans votre [fichier de configuration d'Agent][3], ou utilisez la variable d'environnement `DD_INVENTORIES_CONFIGURATION_ENABLED`.
- La configuration de l'intégration de l'Agent est activée par défaut dans la version 7.49.0 de l'Agent ou une version ultérieure. Pour l'activer manuellement sur les anciennes versions, définissez `inventories_checks_configuration_enabled` sur `true` dans votre [fichier de configuration de l'Agent][3], ou utilisez la variable d'environnement `DD_INVENTORIES_CHECKS_CONFIGURATION_ENABLED`.

<div class="alert alert-info">Pour afficher la configuration et les pipelines d'un Collector OpenTelemetry en amont, Fleet Automation nécessite la <a href="/opentelemetry/integrations/datadog_extension/#setup">Datadog Extension</a> (recommandée) ou l'<a href="/opentelemetry/integrations/opamp_extension/">extension OpAMP</a>. Pour connaître les prérequis par type de Collector, consultez <a href="/agent/fleet_automation/otel_collectors/#prerequisites">Gérer les Collectors OpenTelemetry</a>.</div>

## Examinez un Datadog Agent ou un collecteur OpenTelemetry {#examine-a-datadog-agent-or-opentelemetry-collector}

Sélectionnez un Datadog Agent ou un collecteur OTel pour afficher sa configuration, ses intégrations connectées, ses événements d'audit et un onglet de support pour envoyer un flare à distance.

{{< img src="agent/fleet_automation/fleet-automation-view-config.png" alt="Le panneau de détails de l'Agent affichant la configuration, les intégrations connectées et les événements d'audit." style="width:100%;" >}}

Le statut **Remote Configuration** de l'Agent indique s'il peut recevoir une configuration de Datadog. Son statut **Remote Agent Management** indique si la gestion à distance est activée. Un Agent peut apparaître dans Fleet View et être connecté à Remote Configuration alors que la gestion à distance est **NOT ENABLED**. Pour activer les mises à niveau et les modifications de configuration sur les VM, consultez [Activer la gestion à distance de l'Agent][8].

## Rechercher et filtrer {#search-and-filter}

Utilisez la barre de recherche en haut de Fleet View pour trouver des Agents, des collecteurs OTel ou des clusters spécifiques dans votre parc. Vous pouvez effectuer les opérations suivantes :

- Effectuez une recherche en texte libre par nom de host ou nom de cluster
- Filtrez par host et par tags d'Agent, tels que le système d'exploitation, l'environnement (`env`), l'équipe et les produits activés (`products_enabled`)

## Surveiller l'état de santé de l'Agent et du Collector OTel {#monitor-agent-and-otel-collector-health}

<div class="alert alert-info">Les signaux d'état de santé de l'Agent et du Collector OTel sont en Preview. Pour configurer les signaux d'état de santé pour les Collectors OTel, consultez <a href="/agent/fleet_automation/otel_collectors/#monitor-otel-collector-health">Surveiller l'état de santé du Collector OTel</a>.</div>

Grâce aux signaux d'état de santé de l'Agent et du Collector OTel, vous pouvez :

- Comprendre l'état de santé de votre parc d'Agents et de Collectors OTel.
- Identifier et corriger les problèmes de télémétrie grâce à des étapes de diagnostic et de remédiation guidées.

## Visualisez les pipelines OTel {#visualize-otel-pipelines}

L'onglet {{< ui >}}Configuration{{< /ui >}} d'un collecteur OTel inclut des vues {{< ui >}}Pipeline{{< /ui >}} et {{< ui >}}Topology{{< /ui >}}. Pour ouvrir et utiliser ces vues, consultez [Visualiser les pipelines OTel][11].

## Afficher les événements Audit Trail {#view-audit-trail-events}

L'onglet {{< ui >}}Audit Events{{< /ui >}} affiche les événements Audit Trail associés à l'Agent ou au Collector OTel sélectionné.
Utilisez cet onglet pour :
- Identifier les changements de configuration, les mises à jour de clés d'API, les installations, les mises à niveau et les flares de support pour les Agents et le Collector de l'Agent
- Déterminer quand et où les changements ont été effectués

La visibilité des événements Audit Trail dépend de votre forfait. Lorsque Audit Trail est activé dans votre organisation, vous pouvez afficher les événements de l'Agent jusqu'à 90 jours selon vos paramètres de rétention Audit Trail. Si Audit Trail n'est pas activé dans votre organisation, vous pouvez consulter les événements des 24 dernières heures.

## Envoyer un flare à distance {#send-a-remote-flare}

Vous pouvez envoyer un flare depuis le Datadog Agent ou le Collector de l'Agent après avoir activé Remote Configuration sur l'Agent. Pour obtenir des instructions, consultez [Envoyer un flare depuis le site Datadog][2].

Lorsque vous contactez le support Datadog avec Remote Configuration activé, l'équipe de support peut lancer un flare depuis votre environnement pour aider à résoudre votre problème plus rapidement.

{{< img src="agent/fleet_automation/fleet_automation_remote_flare.png" alt="L'onglet de support pour un Agent avec le bouton Send Flare." style="width:100%;" >}}

## Vue Kubernetes {#kubernetes-view}

La vue Kubernetes vous permet de voir les Datadog Agents et les OTel Collectors s'exécutant dans des environnements Kubernetes. Elle offre une vue unifiée de votre parc sur une infrastructure basée sur des hosts et conteneurisée.

Par défaut, Fleet View répertorie l'infrastructure sous forme de hosts individuels. Utilisez le {{< ui >}}View by infra type{{< /ui >}} bouton bascule pour passer à la [vue Kubernetes][4], qui affiche les agents par cluster Kubernetes.

Chaque ligne correspond à un cluster géré par le [Datadog Operator][5] ou le Helm chart. Les Node Agents, le Cluster Agent et les Cluster Check Runners du cluster apparaissent regroupés plutôt que sous forme de hosts individuels.

### Prérequis pour la vue Kubernetes {#prerequisites-for-kubernetes-view}

La plupart des fonctionnalités de la vue Kubernetes sont disponibles sans exigence de version. Des fonctionnalités spécifiques nécessitent :

| Fonctionnalité | Exigence |
|---|---|
| Afficher la configuration `DatadogAgent` | Datadog Operator v1.24 ou version ultérieure |
| Afficher les valeurs du Helm Chart | Datadog Helm Chart v3.157.0 ou version ultérieure |
| Afficher les intégrations sur un Cluster Agent | Agent v7.72.0 ou version ultérieure |
| Afficher le statut de l'intégration sur un Cluster Agent | Agent v7.79.0 ou version ultérieure |

### Afficher les clusters Kubernetes {#view-kubernetes-clusters}

Les clusters sont listés par ordre alphabétique selon leur nom. Le tableau liste le nom de chaque cluster, la méthode de déploiement (Datadog Operator ou Helm), l'espace de nommage, la version de l'Agent, le statut du pod de l'Agent, la disponibilité, l'ancienneté et le nombre de redémarrages.

Pour trouver un cluster spécifique, vous pouvez [effectuer une recherche](#search-and-filter) par nom de cluster.

Cliquez sur un cluster pour afficher :

- Les détails du cluster, tels que l'environnement et les tags
- Les Agents au niveau du cluster (Cluster Agent et Cluster Check Runners)
- Les Agents de nœud

Dans l'onglet {{< ui >}}Configuration{{< /ui >}}, vous pouvez afficher la configuration :

- **Datadog Operator v1.24 ou version ultérieure** : Affichez la configuration de la ressource personnalisée `DatadogAgent`.
- **Datadog Helm Chart v3.157.0 ou version ultérieure** : Affichez les valeurs du Helm Chart (`values.yaml`).

### Limitations {#limitations}

Par rapport à la vue par défaut, la vue Kubernetes présente les limitations suivantes :

- Vous ne pouvez pas envoyer de flares de support à distance.
- Vous pouvez voir quels OTel Collectors sont en cours d'exécution, mais vous ne pouvez pas afficher leur configuration dans la vue Kubernetes.
- L'accès à l'API Fleet Automation n'est pas disponible.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /fr/agent/troubleshooting/send_a_flare/#send-a-flare-from-the-datadog-site
[3]: /fr/agent/configuration/agent-configuration-files/
[4]: https://app.datadoghq.com/fleet?view_by=clusters
[5]: /fr/containers/datadog_operator
[8]: /fr/agent/guide/setup_remote_config/#enable-remote-agent-management
[10]: /fr/agent/fleet_automation/otel_collectors/
[11]: /fr/agent/fleet_automation/otel_collectors/#visualize-otel-pipelines