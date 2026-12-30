---
aliases:
- /fr/agent/fleet_automation/remote_management
description: Gouvernez de manière centralisée et gérez à distance les agents Datadog
  et les collecteurs OpenTelemetry à grande échelle grâce aux vues de configuration,
  aux mises à niveau, à la collecte de flares et à la rotation des clés d'API.
disable_toc: false
further_reading:
- link: /remote_configuration
  tag: Documentation
  text: En savoir plus sur Remote Configuration
- link: /infrastructure/list/#agent-configuration
  tag: Documentation
  text: En savoir plus sur la vue de configuration de l'Agent
- link: https://www.datadoghq.com/blog/fleet-automation-central-configuration
  tag: Blog
  text: Configurez et mettez à l'échelle de manière centralisée la surveillance de
    votre infrastructure et de vos applications avec Datadog Fleet Automation
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: Blog
  text: Gérez tous vos collecteurs OpenTelemetry avec Datadog Fleet Automation.
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: Blog
  text: Centralisez et gérez votre pipeline OpenTelemetry avec la passerelle DDOT
- link: https://www.datadoghq.com/blog/fleet-automation/
  tag: Blog
  text: Gouvernez de manière centralisée et gérez à distance les agents Datadog à
    grande échelle avec Fleet Automation
title: Fleet Automation
---
## Présentation {#overview}

Datadog Fleet Automation vous permet de gouverner de manière centralisée et de gérer à distance les agents Datadog et les collecteurs OpenTelemetry (OTel) à grande échelle pour répondre à l'évolution de vos besoins en matière d'observabilité.

{{< img src="/agent/fleet_automation/fleet-automation-main.png" alt="La page Fleet Automation affichant une liste d'agents avec leurs versions, leurs statuts et les produits activés." style="width:100%;" >}}

## Fonctionnalités clés {#key-capabilities}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
Les mises à niveau du SDK et la collecte de flares à distance ne sont pas prises en charge sur US1-FED ou US2-FED.
</div>
{{< /site-region >}}

Avec Fleet Automation, vous pouvez :
- **[Consulter les configurations des Agents et des collecteurs OTel][3]** ainsi que l'historique des modifications pour confirmer les mises à jour de déploiement et vérifier la cohérence de la configuration.
- **[Configurer les Agents Datadog][4]** pour centraliser la configuration et obtenir plus rapidement une visibilité sur vos environnements.
- **[Gérer les OpenTelemetry Collectors][14]** pour afficher les pipelines et la topologie du Collector, et pour configurer le Collector de l'Agent.
- **[Configurer Agent Integrations][9]** pour déployer, mettre à jour et supprimer des fichiers de configuration d'intégration sur l'ensemble de votre parc.
- **[Configurer les logs personnalisés][10]** pour gérer les paramètres de collecte de logs personnalisés sur vos Agents à grande échelle.
- **[Gérer les tags Datadog Agent][12]** pour corriger et standardiser le tagging sur l'ensemble de votre parc.
- **[Créer des politiques de configuration][15]** _(Preview)_ pour maintenir une configuration d'Agent cohérente sur l'ensemble de votre parc et corriger automatiquement les dérives.
- **[Maintenir votre parc à jour][5]** en identifiant et en mettant à niveau les versions obsolètes des Agents et des collecteurs OTel.
- **[Mettre à niveau les SDK][11]** _(Preview)_ pour maintenir à jour les SDK qui alimentent l'APM, le Continuous Profiler et la Dynamic Instrumentation.
- **[Envoyer un flare de support à distance][6]** pour déboguer les problèmes sur un Agent ou sur le Collector de l'Agent.
- **[Afficher votre parc par cluster Kubernetes][7]** pour inspecter et configurer les agents regroupés par cluster plutôt que comme des hosts individuels.
- **[Gérer votre parc depuis des agents IA][16]** _(Preview)_ avec la `fleet-automation` boîte à outils pour le Datadog MCP Server.

## Configurer Fleet Automation {#set-up-fleet-automation}

Un Agent apparaissant dans Fleet View n'a pas nécessairement la gestion à distance activée. Pour mettre à niveau ou configurer à distance des Agents sur des VM Linux ou Windows, [activez Remote Configuration][8] et, sur les Agents antérieurs à la version 7.73, définissez `remote_updates` sur `true`. Vérifiez les exigences de version et de plateforme pour les [mises à niveau][5] et les [modifications de configuration][4].

<a id="fleet-automation-api"></a>

## Gérer Fleet Automation par programmation {#manage-fleet-automation-programmatically}

Fleet Automation fournit une API publique qui vous permet d'afficher et de gérer de manière programmatique les agents Datadog à grande échelle. Pour obtenir des détails complets sur les endpoints et des exemples d'utilisation, consultez la [documentation de l'API Fleet Automation][1]. 

<div class="alert alert-info">
L'API Fleet Automation ne prend pas en charge toutes les fonctionnalités de configuration des Datadog Agents.
</div>

Vous pouvez également créer et gérer des plannings de mise à niveau des Agents avec le fournisseur Terraform de Datadog. Définissez les hôtes cibles, les versions d'Agent et les fenêtres de maintenance dans les fichiers de configuration Terraform. Pour connaître les prérequis et consulter un exemple, consultez [Planifier les mises à niveau d'Agent avec Terraform][13].

## Contrôlez l'accès à Fleet Automation {#control-access-to-fleet-automation}

Utilisez les autorisations de rôle pour contrôler les actions de Fleet Automation que les utilisateurs peuvent effectuer, telles que la mise à niveau ou la configuration des Agents. Utilisez des autorisations à portée limitée (en préversion) pour limiter ces actions à des Agents spécifiques. Pour plus de détails, consultez [Contrôler l'accès à Fleet Automation][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/fleet-automation/
[2]: /fr/agent/fleet_automation/access_control/
[3]: /fr/agent/fleet_automation/fleet_view/
[4]: /fr/agent/fleet_automation/configure_agents/
[5]: /fr/agent/fleet_automation/upgrade_agents/
[6]: /fr/agent/troubleshooting/send_a_flare/#send-a-flare-from-the-datadog-site
[7]: /fr/agent/fleet_automation/fleet_view/#kubernetes-view
[8]: /fr/agent/guide/setup_remote_config/#enable-remote-agent-management
[9]: /fr/agent/fleet_automation/configure_integrations/
[10]: /fr/agent/fleet_automation/configure_logs/
[11]: /fr/agent/fleet_automation/upgrade_sdks/
[12]: /fr/agent/fleet_automation/modify_tags/
[13]: /fr/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades-with-terraform
[14]: /fr/agent/fleet_automation/otel_collectors/
[15]: /fr/agent/fleet_automation/configuration_policies/
[16]: /fr/mcp_server/tools/#fleet-automation