---
description: Définissez une configuration d'Agent souhaitée une seule fois et maintenez
  votre parc en conformité avec celle-ci à l'aide des politiques de configuration
  de Fleet Automation.
further_reading:
- link: /agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
- link: /agent/fleet_automation/configure_agents/
  tag: Documentation
  text: Configurer les Agents
- link: /agent/fleet_automation/modify_tags/
  tag: Documentation
  text: Modifier les tags
title: Politiques de configuration
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les politiques de configuration sont en version Preview. Pour demander l'accès, contactez votre Customer Success Manager ou <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Définissez une configuration d'Agent souhaitée une seule fois et appliquez-la à tous les Agents ou à un sous-ensemble que vous filtrez par informations sur les hosts ou par tags. Fleet Automation réapplique la politique selon un planning et signale les Agents qui s'en écartent.

## Qu'est-ce qu'une politique de configuration ? {#what-is-a-configuration-policy}

Lorsque vous effectuez des modifications depuis l'onglet {{< ui >}}Configuration{{< /ui >}} de Fleet Automation, Fleet Automation applique ces modifications une seule fois, lors d'un déploiement ponctuel, et ne corrige pas les modifications ultérieures sur le host. Utilisez une _politique de configuration_ pour définir la configuration souhaitée, puis maintenez-la en place. Fleet Automation réapplique la politique toutes les heures aux Agents correspondants, y compris aux Agents qui rejoignent le périmètre ultérieurement.

Une politique s'ajoute à la configuration locale existante sur chaque Agent. Si un paramètre de politique entre en conflit avec un paramètre local, le paramètre de la politique prévaut.

## Prérequis {#prerequisites}

- [Remote Configuration][6] activée pour votre organisation et pour la clé d'API utilisée par vos Agents. Les deux sont activés par défaut.
- Agent version 7.86.0 ou ultérieure. Pour mettre à niveau vos Agents, consultez [Upgrade Agents][8].
- VM Linux (installées avec le script d'installation ou le rôle Ansible Datadog) ou VM Windows.
- L'autorisation `Agent Configuration Management`.

Les politiques de configuration ne prennent pas en charge les Agents dans Kubernetes.

## Créer une politique de configuration {#create-a-configuration-policy}

1. Dans Fleet Automation, accédez à l'onglet [{{< ui >}}Configuration{{< /ui >}}][1], puis cliquez sur {{< ui >}}Create Policy{{< /ui >}} dans la section {{< ui >}}Configuration Policies{{< /ui >}}.
1. Saisissez un nom de politique et une description facultative.
1. Définissez le périmètre de la configuration pour les Agents cibles. Filtrez par informations du host ou par tags pour cibler un groupe spécifique. Si vous n'ajoutez pas de périmètre, la politique cible tous les Agents éligibles.
1. Choisissez un ou plusieurs types de configuration. Chaque type sélectionné ajoute sa propre étape au workflow. Pour obtenir des conseils sur chaque type, consultez :

    - {{< ui >}}Datadog Products{{< /ui >}} : [Configurer les Agents][2]
    - {{< ui >}}Agent Integrations{{< /ui >}} : [Configurer Agent Integrations][3]
    - {{< ui >}}Custom Logs{{< /ui >}} : [Configurer des logs personnalisés][4]
    - {{< ui >}}Modify Tags{{< /ui >}} : [Modifier les tags][5]

1. Une fois toutes les configurations définies, passez votre politique en revue. Choisissez un {{< ui >}}Policy status{{< /ui >}} :

    - {{< ui >}}Enabled{{< /ui >}} : Déployez immédiatement la politique sur les Agents correspondants, puis vérifiez chaque heure si de nouveaux Agents ont été ajoutés ou si la configuration d'Agents a dérivé. Cliquez sur {{< ui >}}Save and Enable{{< /ui >}}.
    - {{< ui >}}Disabled{{< /ui >}} : Enregistrez la politique sans la déployer. Cliquez sur {{< ui >}}Save as Disabled{{< /ui >}}. Pour activer la politique ultérieurement, utilisez {{< ui >}}Enable Policy{{< /ui >}} dans la liste des politiques.

## Afficher les politiques {#view-policies}

Affichez toutes vos politiques de configuration dans l'onglet [{{< ui >}}Configuration{{< /ui >}}][1] de Fleet Automation.

{{< img src="agent/fleet_automation/configuration_policies_list.png" alt="La liste Configuration Policies dans Fleet Automation affiche cinq politiques. Chaque politique possède un état, un nom, une date de dernière exécution, un résumé de ce qu'elle configure et un périmètre indiquant le nombre d'Agents et les tags qui les ciblent. Quatre politiques sont activées et une est désactivée." style="width:100%;" >}}

Cliquez sur le menu à trois points à droite du nom de n'importe quelle politique pour activer ou désactiver la politique, ou pour la modifier, la dupliquer ou la supprimer.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /fr/agent/fleet_automation/configure_agents/
[3]: /fr/agent/fleet_automation/configure_integrations/
[4]: /fr/agent/fleet_automation/configure_logs/
[5]: /fr/agent/fleet_automation/modify_tags/
[6]: /fr/agent/guide/setup_remote_config
[8]: /fr/agent/fleet_automation/upgrade_agents/