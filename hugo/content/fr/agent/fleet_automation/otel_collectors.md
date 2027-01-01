---
description: Affichez et visualisez les collecteurs OpenTelemetry sur l'ensemble de
  votre parc, et configurez le collecteur de l'Agent avec Fleet Automation.
further_reading:
- link: /agent/fleet_automation/fleet_view/
  tag: Documentation
  text: Fleet View
- link: /agent/fleet_automation/configure_agents/
  tag: Documentation
  text: Configurer les Agents
- link: /opentelemetry/integrations/datadog_extension/
  tag: Documentation
  text: Datadog Extension
- link: /opentelemetry/integrations/opamp_extension/
  tag: Documentation
  text: Extension OpAMP
- link: /opentelemetry/setup/agent/
  tag: Documentation
  text: Envoyer des données OpenTelemetry via le Datadog Agent
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: Blog
  text: Gérez tous vos collecteurs OpenTelemetry avec Datadog Fleet Automation.
title: Gérer les collecteurs OpenTelemetry
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
La collecte de flares à distance depuis le collecteur de l'Agent n'est pas prise en charge sur US1-FED ou US2-FED.
</div>
{{< /site-region >}}

[Fleet Automation][1] répertorie vos collecteurs OpenTelemetry (OTel) aux côtés de vos Datadog Agents. Il fonctionne avec trois types de collecteurs :

- **Le collecteur de l'Agent** : le collecteur OTel qui s'exécute aux côtés du Datadog Agent.
- **Le collecteur DDOT** : la version Datadog du collecteur OpenTelemetry. Il ne nécessite pas le Datadog Agent, mais Datadog recommande d'exécuter l'Agent à ses côtés.
- **Collecteurs en amont** : collecteurs issus du projet OpenTelemetry, tels que la distribution contrib ou une version personnalisée.

Pour chaque type de collecteur, vous pouvez afficher sa version, sa distribution et sa configuration, et voir comment les données de télémétrie circulent dans ses pipelines. Pour le collecteur de l'Agent, vous pouvez [le configurer](#configure-the-agents-collector), [envoyer des flares](#send-a-remote-flare-from-the-agents-collector) et [le mettre à niveau](#upgrade-the-agents-collector) depuis Fleet Automation. Ces fonctionnalités utilisent [Remote Configuration][2], elles ne sont donc pas disponibles pour le collecteur DDOT ou les collecteurs en amont.

## Prérequis {#prerequisites}

- **Collecteur du Datadog Agent** : aucune configuration n'est nécessaire. La vue de configuration est activée par défaut.
- **Collecteur DDOT** : Datadog Extension est activée automatiquement. Ne la configurez pas manuellement.
- **Collecteur OpenTelemetry en amont** : ajoutez [Datadog Extension][4] (recommandée) ou l'[extension OpAMP][15] à la configuration de votre collecteur.

## Examiner un collecteur OpenTelemetry {#examine-an-opentelemetry-collector}

Dans [Fleet View][1], filtrez les collecteurs OTel et sélectionnez un collecteur pour ouvrir son panneau de détails. Pour chaque collecteur, vous pouvez voir :

- La version du Collecteur
- La distribution du Collecteur
- Le YAML de configuration du Collecteur
- Les vues de pipeline et de topologie du Collecteur
- [Événements Audit Trail][6], tels que les changements de configuration, les mises à niveau et les flares (collecteur du Datadog Agent uniquement)

## Surveiller la santé du collecteur OTel {#monitor-otel-collector-health}

{{< callout url="https://www.datadoghq.com/product-preview/otel-collector-health-in-fleet-automation/" header="Rejoignez la Preview !" >}}
La santé du collecteur OTel est en Preview. Si cette fonctionnalité vous intéresse, remplissez le formulaire pour demander l'accès.
{{< /callout >}}

Pour afficher les signaux de santé d'un collecteur, activez la [télémétrie interne][16] du collecteur. Si vous utilisez l'extension OpAMP, consultez [Envoyer la télémétrie interne du collecteur][17].

Avec les signaux de santé du collecteur OTel, vous pouvez :

- Détecter les pertes silencieuses de télémétrie et les anomalies qui affectent vos pipelines et services OTel.
- Diagnostiquer et résoudre les problèmes liés aux configurations en cours d'exécution et aux topologies de pipeline, avec un contexte de dépannage guidé.
- Identifier et atténuer les risques émergents liés aux pipelines dans l'ensemble de votre parc en un coup d'œil.

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="Fleet View avec le panneau Agent & Collector Health Issues ouvert, montrant les Agents et les collecteurs OTel dont l'état de santé est dégradé ou fait l'objet d'un avertissement." style="width:100%;" >}}

Pour afficher les signaux de santé dans Fleet View, consultez [Surveiller la santé de l'Agent et du collecteur OTel][7].

## Visualisez les pipelines OTel {#visualize-otel-pipelines}

L'onglet {{< ui >}}Configuration{{< /ui >}} d'un collecteur OTel inclut des vues {{< ui >}}Pipeline{{< /ui >}} et {{< ui >}}Topology{{< /ui >}}. Ces vues montrent comment les données de télémétrie circulent dans vos pipelines OTel.

Pour accéder à ces vues :

1. Accédez à [**Fleet Automation**][1].
1. Filtrez pour les collecteurs OTel.
1. Sélectionnez un collecteur pour ouvrir le panneau de détails.
1. Cliquez sur l'onglet {{< ui >}}Configuration{{< /ui >}}.
1. Sélectionnez {{< ui >}}Pipeline{{< /ui >}} ou {{< ui >}}Topology{{< /ui >}} parmi les options {{< ui >}}View as{{< /ui >}}.

### Vue Pipeline {#pipeline-view}

{{< ui >}}Pipeline{{< /ui >}}La vue affiche le pipeline de télémétrie pour un seul collecteur OTel. Utilisez la vue Pipeline pour :

- Validez le routage de la télémétrie entre les récepteurs, processeurs et exportateurs configurés.
- Identifiez les problèmes de flux de données, tels que les pertes de données et les goulots d'étranglement, en activant le commutateur {{< ui >}}Show traffic{{< /ui >}}. Le commutateur nécessite la [télémétrie interne][16] du collecteur.
- Enquêtez sur les alertes de pipeline en examinant les alertes de monitor actives affichées sur les nœuds de composants.

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="Vue Pipeline montrant le routage de la télémétrie entre les composants du collecteur OTel." style="width:100%;" >}}

### Vue Topology {#topology-view}

<div class="alert alert-info">Pour afficher les collecteurs passerelles dans la vue Topology, configurez Datadog Extension sur chaque collecteur du pipeline. Consultez <a href="/opentelemetry/integrations/datadog_extension/#5-optional-configure-gateway-topology">Configurer la topologie de la passerelle</a>.</div>

La vue {{< ui >}}Topology{{< /ui >}} affiche la chaîne de transfert à travers les collecteurs OTel déployés en tant que DaemonSets et gateways. Utilisez la vue Topology pour :

- Validez le routage de la télémétrie entre les collecteurs dans une architecture DaemonSet-to-gateway.
- Repérez les pertes de données et les goulots d'étranglement en activant le commutateur {{< ui >}}Show traffic{{< /ui >}} pour superposer les débits de flux de données sur chaque arête.
- Enquêtez sur les problèmes de pipeline en examinant les alertes de monitor actives affichées sur les nœuds du collecteur.

{{< img src="/agent/fleet_automation/fleet-automation-gateway-topology.png" alt="Vue Topology montrant les DaemonSet Collectors transmettant via des gateway Collectors à Datadog." style="width:100%;" >}}

## Configurer le collecteur de l'Agent {#configure-the-agents-collector}

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" header="Rejoignez la Preview !" >}}
La configuration du collecteur de l'Agent avec Fleet Automation est en Preview. Si cette fonctionnalité vous intéresse, remplissez le formulaire pour demander l'accès.
{{< /callout >}}

Utilisez Fleet Automation pour mettre à jour la configuration OTel du collecteur de l'Agent sur de nombreux hôtes à la fois. Vous pouvez mettre à jour des champs spécifiques ou remplacer l'intégralité de la configuration YAML.

### Prérequis pour la configuration du collecteur de l'Agent {#prerequisites-for-configuring-the-agents-collector}

- [Remote Configuration][2] activée pour votre organisation et la clé d'API de l'Agent
- Agent version 7.83.1 ou ultérieure, avec le [collecteur de l'Agent][9] activé
- VM Linux installées avec le script d'installation ou le rôle Ansible Datadog, ou VM Windows

### Configurer le collecteur de l'Agent sur plusieurs hôtes {#configure-the-agents-collector-on-multiple-hosts}

1. Dans Fleet Automation, ouvrez l'onglet [Configuration][10].
1. Sur la carte {{< ui >}}Configure OTel with YAML{{< /ui >}}, cliquez sur {{< ui >}}Configure{{< /ui >}}.

   {{< img src="/agent/fleet_automation/fa-configure-otel-yaml.png" alt="Onglet Configuration de Fleet Automation avec la carte Configure OTel with YAML mise en évidence parmi les options de configuration de l'Agent." style="width:100%;" >}}

1. Définissez le périmètre de la configuration pour les collecteurs cibles. Filtrez par informations du host ou par tags pour cibler un groupe spécifique.
1. Mettez à jour les champs cibles ou remplacez l'intégralité de la configuration YAML.

1. Examinez le plan de déploiement pour confirmer les collecteurs inclus dans le périmètre et les paramètres de déploiement, tels que le nombre de déploiements simultanés.
1. Cliquez sur {{< ui >}}Deploy Configuration{{< /ui >}} pour démarrer le déploiement. Suivez sa progression sur la [page Deployments][11].

Pour modifier la configuration du collecteur d'un seul Agent, consultez [Modifier la configuration d'un seul Agent ou de son collecteur][12].

## Envoyer un flare distant depuis le collecteur de l'Agent {#send-a-remote-flare-from-the-agents-collector}

Vous pouvez envoyer un flare depuis le collecteur de l'Agent après avoir activé Remote Configuration sur l'Agent. Pour obtenir des instructions, consultez [Envoyer un flare distant][13].

## Mettre à niveau le collecteur de l'Agent {#upgrade-the-agents-collector}

Le collecteur de l'Agent est fourni avec l'Agent ; la mise à niveau de l'Agent met donc également à niveau son collecteur. Pour mettre à niveau les Agents à distance, consultez [Mettre à niveau les Agents][14].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /fr/agent/guide/setup_remote_config
[4]: /fr/opentelemetry/integrations/datadog_extension/#setup
[6]: /fr/agent/fleet_automation/fleet_view/#view-audit-trail-events
[7]: /fr/agent/fleet_automation/fleet_view/#monitor-agent-and-otel-collector-health
[9]: /fr/opentelemetry/setup/ddot_collector/install/
[10]: https://app.datadoghq.com/fleet/agent-management
[11]: https://app.datadoghq.com/fleet/deployments
[12]: /fr/agent/fleet_automation/configure_agents/#edit-the-configuration-of-a-single-agent-or-its-collector
[13]: /fr/agent/fleet_automation/fleet_view/#send-a-remote-flare
[14]: /fr/agent/fleet_automation/upgrade_agents/
[15]: /fr/opentelemetry/integrations/opamp_extension/
[16]: /fr/opentelemetry/integrations/datadog_extension/#4-enable-the-collectors-internal-telemetry
[17]: /fr/opentelemetry/integrations/opamp_extension/#3-send-the-collectors-internal-telemetry