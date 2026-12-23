---
description: Utilisez les autorisations de rôle et les autorisations à périmètre défini
  pour contrôler qui peut mettre à niveau et configurer les Agents Datadog dans Fleet
  Automation, et sur quels Agents.
disable_toc: false
further_reading:
- link: /agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
- link: /account_management/rbac/
  tag: Documentation
  text: Contrôle d'accès basé sur les rôles
- link: /account_management/rbac/granular_access/
  tag: Documentation
  text: Contrôle d'accès granulaire
- link: /account_management/teams/
  tag: Documentation
  text: Datadog Teams
title: Contrôler l'accès à Fleet Automation
---
Fleet Automation utilise deux couches de contrôle d'accès :

- **Les autorisations de rôle** contrôlent les actions qu'un utilisateur peut effectuer dans Fleet Automation, telles que la mise à niveau ou la configuration des Agents. Les autorisations de rôle sont disponibles dans chaque organisation.
- **Les autorisations à périmètre défini** limitent ces actions à des Agents spécifiques. Les autorisations à périmètre défini font partie des contrôles d'accès granulaires, qui sont en Preview.

Pour mettre à niveau ou configurer un Agent, un utilisateur doit disposer de l'autorisation de rôle pour cette action. Si votre organisation utilise des autorisations à périmètre défini, une autorisation à périmètre défini doit également accorder à l'utilisateur cette action sur cet Agent.

**Remarque** : Aucune des deux couches ne restreint les Agents que les utilisateurs peuvent voir. Tout utilisateur pouvant ouvrir Fleet Automation peut voir chaque Agent et sa configuration.

## Autorisations de rôle pour Fleet Automation {#role-permissions-for-fleet-automation}

Attribuez les autorisations suivantes via des [rôles][1] pour contrôler les actions Fleet Automation qu'un utilisateur peut effectuer :

| Autorisation | Permet aux utilisateurs de |
|---|---|
| Hosts Read | Afficher Fleet Automation. |
| API Keys Read | Afficher les détails des clés d'API sur les Agents et filtrer les Agents par clé d'API. |
| Agent Upgrade | Mettre à niveau les Agents et créer des planifications de mise à niveau. Pour démarrer ou annuler des mises à niveau via l'API, les utilisateurs ont également besoin de l'autorisation Agent Configuration Management. |
| Agent Configuration Management | Créer des configurations d'Agent. Le déploiement d'une configuration nécessite également l'autorisation Agent Upgrade. |
| Agent Flare Collection | Envoyer des flares à distance depuis Fleet Automation. |
| User Access Manage | Créer, modifier et supprimer des autorisations à périmètre défini. |

Pour obtenir des descriptions de toutes les autorisations Datadog, consultez [Autorisations de rôle Datadog][2].

## Autorisations à périmètre défini pour Fleet Automation {#scoped-permissions-for-fleet-automation}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les contrôles d'accès granulaires pour Fleet Automation sont en Preview. Pour demander l'accès, contactez votre Customer Success Manager ou le <a href="/help/">support Datadog</a>.
{{< /callout >}}

Avec les contrôles d'accès granulaires, vous utilisez des autorisations à périmètre défini pour limiter les Agents qu'une équipe, un rôle ou un utilisateur peut mettre à niveau ou configurer. Par exemple, vous pouvez laisser chaque équipe d'application gérer uniquement les Agents tagués avec le nom de leur équipe, tandis qu'une équipe de plateforme centrale gère tous les Agents.

Les autorisations à périmètre défini sont vérifiées chaque fois qu'une mise à niveau ou un déploiement de configuration démarre, que ce soit depuis l'interface utilisateur de Fleet Automation, l'API ou le Datadog MCP Server. Pour les requêtes API, Datadog vérifie l'accès de l'utilisateur ou du compte de service qui possède la clé d'application. Pour les requêtes du serveur MCP, il vérifie l'accès de l'utilisateur connecté. Les calendriers de mise à niveau gérés avec Terraform suivent les mêmes règles que les calendriers créés dans l'interface utilisateur.

Les autorisations à périmètre défini couvrent également [le Collector de l'Agent][10]. Les modifications de configuration apportées au Collector de l'Agent sont vérifiées comme tout autre déploiement de configuration d'Agent. Lorsque le Collector est installé dans le cadre de l'Agent, la mise à niveau de l'Agent met également à niveau le Collector.

### Fonctionnement des autorisations à périmètre défini {#how-scoped-permissions-work}

Chaque autorisation à périmètre défini comporte les parties suivantes :

**Description**
: Un nom pour l'autorisation à périmètre défini.

**Scope**
: Un filtre de tag qui sélectionne un groupe d'Agents, tel que `team:checkout` ou `env:prod`. Les périmètres correspondent aux tags des hosts tels qu'ils apparaissent sur la [Hostmap][11] et dans l'[Infrastructure List][12]. Un périmètre sans filtre correspond à tous les Agents. Sur la page {{< ui >}}Access Controls{{< /ui >}}, il apparaît sous le nom {{< ui >}}Any Agent{{< /ui >}} dans la colonne {{< ui >}}Scope{{< /ui >}}. Un changement de tag de host s'applique au déploiement suivant une fois que le nouveau tag apparaît sur le host.

**Features**
: Les actions couvertes par l'autorisation à périmètre défini: {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} ou les deux.

**Has access**
 : Les Datadog Teams, rôles, utilisateurs et comptes de service qui obtiennent un accès Edit aux Agents du périmètre. Accorder l'accès à une équipe inclut ses [sous-équipes][9].

{{< img src="/agent/fleet_automation/access_controls_list.png" alt="La page Access Controls répertoriant six autorisations à périmètre défini avec les colonnes Description, Scope, Features et Has Access. Une autorisation à périmètre défini a pour périmètre Any Agent, et une autre affiche Unrestricted dans la colonne Has Access." style="width:100%;" >}}

### Combinaison des autorisations à périmètre défini {#how-scoped-permissions-combine}

- **L'accès est refusé par défaut** : un utilisateur ne peut mettre à niveau ou configurer un Agent que si une autorisation à périmètre défini lui accorde cette fonctionnalité sur cet Agent.
- **Les autorisations à périmètre défini ne font qu'ajouter des droits d'accès** : lorsqu'elles se chevauchent, l'utilisateur bénéficie des droits d'accès combinés de toutes ces autorisations. Vous ne pouvez pas exclure un utilisateur ou une équipe d'une autorisation à périmètre défini.
- **Les autorisations à périmètre défini Unrestricted accordent l'accès à tous** : une autorisation à périmètre défini pour laquelle personne ne figure sous {{< ui >}}Has access{{< /ui >}} apparaît comme {{< ui >}}Unrestricted{{< /ui >}}. Tout utilisateur disposant de [l'autorisation de rôle correspondante](#role-permissions-for-fleet-automation) peut agir sur ses Agents. Si le périmètre d'une autorisation à périmètre défini Unrestricted est {{< ui >}}Any Agent{{< /ui >}}, aucune autre autorisation à périmètre défini ne restreint les fonctionnalités qu'elle couvre. Une autorisation à périmètre défini avec {{< ui >}}Organization access{{< /ui >}} défini sur {{< ui >}}Editor{{< /ui >}} fonctionne de la même manière, mais affiche votre organisation sous {{< ui >}}Has access{{< /ui >}}.

Pour voir des exemples de combinaison des autorisations à périmètre défini, consultez [Exemples de configuration](#example-setups).

### Avant de commencer {#before-you-begin}

- Pour créer, modifier ou supprimer des autorisations à périmètre défini, vous avez besoin de l'autorisation User Access Manage. Les utilisateurs qui ne l'ont pas voient la page {{< ui >}}Access Controls{{< /ui >}} en mode lecture seule.
- Assurez-vous que les Agents que vous souhaitez regrouper partagent un tag de host, tel que `team` ou `env`.

### Remplacer l'autorisation à périmètre défini Default {#replace-the-default-scoped-permission}

Lorsque Datadog active les autorisations à périmètre défini pour votre organisation, une autorisation à périmètre défini initiale appelée {{< ui >}}Default{{< /ui >}} est créée. L'autorisation à périmètre défini Default couvre tous les Agents et accorde l'accès à tous les utilisateurs qui disposent déjà de l'autorisation Agent Upgrade ou Agent Configuration Management. Par conséquent, personne ne gagne ni ne perd d'accès lorsque Preview est activée.

Pour remplacer l'autorisation à périmètre défini Default par la vôtre :

1. [Créez des autorisations à périmètre défini](#create-a-scoped-permission) pour chaque groupe d'Agents et les équipes qui les gèrent.
1. Vérifiez que chaque équipe qui doit mettre à niveau ou configurer des Agents y a accès grâce à l'une de vos nouvelles autorisations à périmètre défini.
1. Supprimez l'autorisation à périmètre défini Default. Tant que vous ne la supprimez pas, vos autres autorisations à périmètre défini ne restreignent pas l'accès.

<div class="alert alert-warning">Si vous supprimez toutes vos autorisations à périmètre défini, Datadog restaure l'autorisation à périmètre défini Default. L'autorisation à périmètre défini Default accorde à tout utilisateur disposant de l'autorisation de rôle correspondante un accès Upgrades et Configurations à tous les Agents.</div>

### Créer une autorisation à périmètre défini {#create-a-scoped-permission}

1. Dans [Fleet Automation][3], cliquez sur {{< ui >}}Permissions{{< /ui >}} pour ouvrir la [{{< ui >}}Access Controls{{< /ui >}} page][4].
1. Cliquez sur {{< ui >}}Add Permission{{< /ui >}}.
1. Saisissez une description.
1. Sous {{< ui >}}Grant access to{{< /ui >}}, choisissez {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} ou les deux.
1. Sous {{< ui >}}Select the Agents this permission applies to{{< /ui >}}, utilisez la liste déroulante {{< ui >}}env{{< /ui >}}, ou cliquez sur {{< ui >}}Filter{{< /ui >}} pour ajouter un filtre pour un autre tag, tel que `team`. Le tableau répertorie les Agents correspondants.

   {{< img src="/agent/fleet_automation/create_scoped_permission.png" alt="La boîte de dialogue Create Scoped Permission avec la description Checkout, les fonctionnalités Configurations et Upgrades sélectionnées et un filtre team:checkout qui correspond à 214 Agents." style="width:100%;" >}}

1. Cliquez sur {{< ui >}}Save & Define Access{{< /ui >}}. L'autorisation à périmètre défini est créée avec le statut Unrestricted.
1. Dans la boîte de dialogue {{< ui >}}Who has access?{{< /ui >}}, cliquez sur {{< ui >}}Restrict Access{{< /ui >}}.
1. Sélectionnez des équipes, des rôles, des utilisateurs ou des comptes de service, puis cliquez sur {{< ui >}}Add{{< /ui >}}. Vous êtes ajouté en tant qu'Editor par défaut. Pour vous supprimer, sélectionnez {{< ui >}}Remove Access{{< /ui >}} dans la liste déroulante à côté de votre nom.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

<div class="alert alert-warning">Une autorisation à périmètre défini est Unrestricted si vous cliquez sur <strong>Do It Later</strong> au lieu de restreindre l'accès. Définir <strong>Organization access</strong> sur <strong>Editor</strong> a le même effet. Dans les deux cas, tout utilisateur disposant de l'autorisation de rôle correspondante peut agir sur ses Agents. Pour restreindre l'accès, laissez <strong>Organization access</strong> défini sur <strong>Viewer</strong>.</div>

### Modifier ou supprimer une autorisation à périmètre défini {#edit-or-delete-a-scoped-permission}

Sur la [page {{< ui >}}Access Controls{{< /ui >}}][4], survolez une autorisation limitée, puis cliquez sur l'une des options suivantes :

- {{< ui >}}Edit Definition{{< /ui >}} (icône crayon) : Modifiez la description, les fonctionnalités ou le périmètre.
- {{< ui >}}Modify who has access{{< /ui >}} (icône personnes) : Ajoutez ou supprimez des équipes, des rôles, des utilisateurs ou des comptes de service.
- {{< ui >}}Delete{{< /ui >}} (icône corbeille) : Supprimez l'autorisation à périmètre défini.

### Exemples de configurations {#example-setups}

Les exemples suivants montrent comment combiner des autorisations à périmètre défini pour atteindre des objectifs courants. Remplacez les tags, les équipes et les rôles par les vôtres.

#### Exemple : équipe plateforme centrale et équipes d'application {#example-central-platform-team-and-application-teams}

Dans cet exemple, une équipe plateforme gère tous les Agents, et chaque équipe d'application gère uniquement ses propres Agents.

| Description | Périmètre | Fonctionnalités | A accès |
|---|---|---|---|
| Plateforme | Any Agent | Configurations, Upgrades | Équipe plateforme |
| Checkout | `team:checkout` | Configurations, Upgrades | Équipe Checkout |
| Payments | `team:payments` | Configurations, Upgrades | Équipe Payments |

Après avoir [supprimé l'autorisation à périmètre défini par défaut](#replace-the-default-scoped-permission), les membres de l'équipe plateforme peuvent mettre à niveau et configurer chaque Agent. Les membres des équipes Checkout et Payments peuvent mettre à niveau et configurer uniquement les Agents associés au tag de leur équipe. Les autres utilisateurs ne peuvent mettre à niveau ou configurer aucun Agent.

#### Exemple : Séparer les mises à niveau de production de la configuration de staging {#example-separate-production-upgrades-from-staging-configuration}

Dans cet exemple, seuls les ingénieurs en Site Reliability Engineering (SRE) peuvent mettre à niveau les Agents de production, et les développeurs peuvent modifier les configurations en staging.

| Description | Périmètre | Fonctionnalités | A accès |
|---|---|---|---|
| Mises à niveau de production | `env:prod` | Upgrades | Rôle SRE |
| Configuration de staging | `env:staging` | Configurations | Rôle de développeur |

Comme le déploiement d'une configuration nécessite l'autorisation Agent Upgrade, les développeurs doivent disposer à la fois d'Agent Upgrade et d'Agent Configuration Management dans leur rôle. Même après avoir [supprimé l'autorisation à périmètre défini par défaut](#replace-the-default-scoped-permission), ils ne peuvent mettre à niveau aucun Agent, car aucune autorisation à périmètre défini ne leur donne accès à Upgrades.

### Dépannage {#troubleshooting}

#### Un utilisateur ne peut pas mettre à niveau ou configurer un Agent {#a-user-cant-upgrade-or-configure-an-agent}

- Vérifiez que le rôle de l'utilisateur dispose des autorisations requises :
  - Upgrades dans l'interface utilisateur : Agent Upgrade
  - Upgrades via l'API : Agent Upgrade et Agent Configuration Management
  - Déploiements de configuration : Agent Upgrade et Agent Configuration Management
- Vérifiez qu'une autorisation à périmètre défini donne à l'utilisateur accès à cette fonctionnalité, avec un périmètre incluant l'Agent.
- Lorsque l'utilisateur lance une mise à niveau ou une modification de configuration, ouvrez l'onglet {{< ui >}}Excluded from deployment{{< /ui >}} pour voir pourquoi chaque Agent a été exclu. Les Agents auxquels l'utilisateur n'a pas accès sont répertoriés sous {{< ui >}}Outside your access{{< /ui >}}. Les Agents peuvent également être exclus pour d'autres raisons, comme le fait que [Remote Agent Management][5] ne soit pas activé.
- Si un Agent correspond à votre filtre de déploiement mais est répertorié sous {{< ui >}}Outside your access{{< /ui >}}, comparez ses tags de host sur la [Hostmap][11] avec les tags de votre filtre. Les périmètres correspondent aux tags de host, mais les filtres de déploiement correspondent aux tags signalés par l'Agent, et les deux peuvent différer.

#### Un utilisateur peut toujours mettre à niveau ou configurer un Agent que vous avez restreint {#a-user-can-still-upgrade-or-configure-an-agent-you-restricted}

Les autorisations à périmètre défini ne font qu'ajouter des accès ; une autre autorisation à périmètre défini pourrait donc lui en donner. Vérifiez si l'une des autorisations à périmètre défini suivantes inclut l'Agent :

- Autorisations à périmètre défini avec le statut Unrestricted, y compris celles dont le périmètre est {{< ui >}}Any Agent{{< /ui >}}
- Autorisations à périmètre défini qui indiquent votre organisation comme Editor sous {{< ui >}}Has access{{< /ui >}}
- Autorisations à périmètre défini accordées à une équipe ou à un rôle auquel l'utilisateur appartient
- L'autorisation à périmètre défini par défaut

#### Un planning de mise à niveau a ignoré certains Agents {#an-upgrade-schedule-skipped-some-agents}

Les [plannings de mise à niveau][6] s'exécutent avec les droits d'accès de l'utilisateur qui les a créés. Chaque fois qu'un planning s'exécute, il ignore sans avertissement les Agents auxquels cet utilisateur n'a pas accès pour les mises à niveau. Le planning de mise à niveau par défaut n'est pas affecté.

Pour corriger cela, donnez au créateur du planning accès aux Agents ignorés ou demandez à un utilisateur qui y a accès de recréer le planning. Modifier le planning ne change pas l'utilisateur dont les droits d'accès sont utilisés lors de son exécution.

### Limitations {#limitations}

- Les autorisations à périmètre défini ne restreignent pas la consultation. Pour éviter que des valeurs sensibles ne figurent dans les configurations d'Agent, utilisez la [gestion des secrets][7].
- Les autorisations à périmètre défini ne s'appliquent pas aux flares, aux politiques de basculement, aux déploiements Kubernetes ou à l'installation d'Agent.
- Vous pouvez gérer les autorisations à périmètre défini uniquement dans l'interface utilisateur Datadog. L'API et Terraform ne prennent pas en charge la création ou la modification des autorisations à périmètre défini.
- Les autorisations à périmètre défini sont distinctes de [Data Access Control][8]. Data Access Control ne masque pas les Agents dans Fleet Automation, et les autorisations à périmètre défini ne restreignent pas les données ailleurs dans Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/
[2]: /fr/account_management/rbac/permissions/
[3]: https://app.datadoghq.com/fleet
[4]: https://app.datadoghq.com/fleet/access-scopes
[5]: /fr/agent/guide/setup_remote_config/#enable-remote-agent-management
[6]: /fr/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades
[7]: /fr/agent/configuration/secrets-management/
[8]: /fr/account_management/rbac/data_access/
[9]: /fr/account_management/teams/manage/#team-hierarchies
[10]: /fr/opentelemetry/setup/ddot_collector/install/
[11]: /fr/infrastructure/hostmap/
[12]: /fr/infrastructure/list/