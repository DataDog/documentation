---
aliases:
- /fr/actions/private_actions/execution_policies/
description: Contrôlez qui peut exécuter quelles actions et où, en utilisant des politiques
  d'exécution pour les actions privées, Slack, AWS et Azure.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: Documentation
  text: Présentation des Private Actions
- link: /actions/private_actions/authorize_private_actions/
  tag: Documentation
  text: Autoriser les actions privées
- link: /actions/connections/
  tag: Documentation
  text: Connexions
- link: /actions/connections/integration/
  tag: Documentation
  text: Connexions d'intégration
title: Politiques d'exécution
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Les politiques d'exécution ne sont pas prises en charge pour votre <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

Les politiques d'exécution vous permettent de contrôler qui peut exécuter quelles actions et où. Chaque politique d'exécution est une règle unique d'autorisation ou de refus pour un ensemble d'actions, ainsi que pour les cibles auxquelles elle s'applique. Les politiques d'exécution ne stockent aucune information d'identification. Elles contrôlent l'autorisation, pas l'authentification.

Les politiques d'exécution autorisent les types d'actions suivants :

Actions privées
: Actions qui s'exécutent sur un [private action runner][1] au sein du Datadog Agent. Les politiques ciblent les Agents, que vous sélectionnez par tags d'Agent. Les politiques d'exécution s'appliquent uniquement aux runners inscrits comme *ownerless*. Un private action runner sans propriétaire est inscrit avec une clé d'API qui possède la capacité Private Action Runner, plutôt que d'être associé à un utilisateur spécifique. Consultez [Inscription et propriété][2].

Actions Slack
: Actions Slack qui s'exécutent dans le cloud Datadog. Les politiques ciblent les espaces de travail Slack et les canaux privés. Les canaux publics ne nécessitent pas de politique.

Actions AWS
: Actions AWS (lecture et écriture) qui s'exécutent dans le cloud Datadog en utilisant une connexion d'intégration AWS. Les politiques ciblent les comptes d'intégration AWS, avec un filtrage optionnel par région AWS. AWS applique le rôle IAM par défaut de l'intégration AWS parallèlement à vos politiques d'exécution. Consultez la section [Connexions d'intégration AWS][10] de la page Connexions d'intégration.

Actions Azure
: Actions Azure (lecture et écriture) qui s'exécutent dans le cloud Datadog en utilisant une connexion d'intégration Azure dans le cloud public Azure. Les politiques ciblent les enregistrements d'application Azure configurés dans l'intégration Azure de Datadog, avec un filtrage optionnel par abonnement Azure. Azure applique les rôles RBAC Azure de l'enregistrement d'application et les autorisations Microsoft Entra ID parallèlement à vos politiques d'exécution. Consultez la section [Connexions d'intégration Azure][11] de la page Connexions d'intégration.

Les politiques d'exécution vous offrent deux avantages principaux :

- **Gérez l'accès à grande échelle**: Avec des connexions attachées aux runners, vous créez une [connexion][3] par intégration sur chaque private action runner. Cette approche devient difficile à gérer sur un grand parc. Une politique d'exécution contrôle l'accès à de nombreuses cibles à la fois. Une seule politique peut également lister plus d'une cible, de sorte que la même règle peut couvrir plusieurs équipes ou environnements sans être dupliquée.
- **Contrôle précis**: Autorisez ou refusez des actions spécifiques ou des ensembles d'actions. Limitez une politique à des cibles spécifiques, telles que des espaces de noms Kubernetes, des canaux Slack, des régions AWS ou des abonnements Azure.

## Prérequis {#prerequisites}

- L'autorisation **Execution Groups Write** (`execution_groups_write`). Consultez la section [Autorisations](#permissions).
- Pour les actions privées: un runner d'action privé exécuté dans le Datadog Agent, inscrit sans propriétaire.
- Pour les actions Slack: l'[intégration Slack][4] installée pour votre espace de travail Slack.
- Pour les actions AWS : une [intégration AWS Datadog][12] active configurée avec [Role Delegation][13] (les clés d'accès IAM ne sont pas prises en charge).
- Pour les actions Azure : une [intégration Azure Datadog][14] active avec un enregistrement d'application dans le cloud public Azure (Azure Government et les clouds souverains ne sont pas pris en charge).

## Autorisations {#permissions}

La création, la mise à jour et la suppression de politiques d'exécution nécessitent l'autorisation **Execution Groups Write** (`execution_groups_write`). La consultation des politiques d'exécution nécessite l'autorisation **Execution Groups Read** (`execution_groups_read`).

- Le rôle par défaut **Datadog Admin** inclut **Execution Groups Write** (`execution_groups_write`), et tous les rôles gérés par défaut incluent **Execution Groups Read** (`execution_groups_read`).
- Pour accorder **Execution Groups Write** à d'autres utilisateurs, ajoutez-la à un [rôle personnalisé][5] et attribuez ce rôle aux utilisateurs ou aux équipes qui gèrent les politiques d'exécution.

Ces autorisations contrôlent qui peut gérer les politiques d'exécution. Pour contrôler qui peut utiliser une politique d'exécution spécifique, consultez la section [Access](#access). Pour les actions AWS et Azure, les autorisations de configuration de l'intégration (**AWS Configuration Read**, **AWS Configuration Edit**, **AWS Configurations Manage**, **Azure Configuration Read**, **Azure Configuration Edit** et **Azure Configurations Manage**) contrôlent uniquement qui peut consulter ou modifier la configuration de l'intégration dans Datadog, et non qui peut exécuter des actions.

## Structure de la politique{#policy-structure}

Une politique d'exécution est une règle unique d'autorisation ou de refus composée des éléments suivants :

Effet
: **Allow** ou **Deny**. Les nouvelles politiques sont définies par défaut sur **Allow**.

Actions
: Les actions couvertes par la politique, à partir d'une seule intégration. Vous pouvez sélectionner des actions spécifiques, sélectionner des ensembles entiers ou utiliser les sélecteurs qui couvrent toutes les actions ou toutes les actions en lecture seule.

Targets
: Où la politique s'applique. Les cibles dépendent du type d'action. Voir la section [Cibles](#targets).

Accès
: Qui peut voir et modifier la politique, et à qui la politique s'applique. Voir la section [Access](#access).

### Cibles {#targets}

Les cibles choisissent où une politique d'exécution s'applique. Une politique peut définir plusieurs cibles, de sorte que la même règle peut couvrir plusieurs ensembles de ressources sans qu'il soit nécessaire de dupliquer la politique.

{{% collapse-content title="Actions privées : Agents" level="h4" id="targets-private-actions" %}}

Pour les actions privées, une cible est un ensemble de tags d'Agent qui détermine les Agents (exécutant un private action runner) auxquels la politique s'applique. Par exemple, vous pouvez définir une Target par équipe ou par environnement.

- Les tags sont mis en correspondance selon une logique ET. Un Agent doit posséder tous les tags d'une cible pour correspondre à celle-ci.
- Pour faire correspondre chaque Datadog Agent disposant d'un private action runner activé, utilisez un caractère générique `*` seul comme Target.
- Les caractères génériques partiels ou basés sur un motif, tels que `env:*` ou `*:prod`, ainsi que la combinaison de `*` avec d'autres tags, ne sont pas pris en charge.
- Optionnellement, nommez une Target pour aider à distinguer plusieurs Targets sur la même politique.

Lors de la modification des tags d'une Target, Datadog affiche un décompte en temps réel du nombre de Datadog Agents qui y correspondent.

Certaines intégrations prennent également en charge un périmètre qui limite davantage la politique. Par exemple, pour Kubernetes, définissez **Target Namespaces** pour limiter la politique à des espaces de noms spécifiques.

Une politique d'exécution sans Targets est valide, mais n'a aucun effet. Elle ne correspond jamais à un Datadog Agent, donc elle n'autorise jamais rien. Datadog étiquette ces politiques comme « targets nothing » afin que vous sachiez qu'il faut les compléter ou les supprimer.

{{% /collapse-content %}}

{{% collapse-content title="Actions Slack : espaces de travail et canaux" level="h4" id="targets-slack" %}}

Pour les actions Slack, une politique cible des espaces de travail Slack et des canaux privés :

Espaces de travail
: Les espaces de travail Slack auxquels la politique s'applique. Sélectionnez un ou plusieurs espaces de travail, ou **All workspaces**. Une politique sans espace de travail est inactive.

Canaux
: Les canaux privés auxquels la politique s'applique, mis en correspondance par nom de canal. Saisissez un nom de canal exact, tel que `incident-response`, ou utilisez `*` pour correspondre à n'importe quelle séquence de caractères, telle que `incident-*`. Laissez **Channels** vide pour faire correspondre tous les canaux privés des espaces de travail sélectionnés.

Une politique ne peut couvrir que les actions Slack qui ciblent un canal.

{{% /collapse-content %}}

{{% collapse-content title="Actions AWS : comptes et régions" level="h4" id="targets-aws" %}}

Pour les actions AWS, une politique cible des comptes d'intégration AWS et limite éventuellement le périmètre d'exécution à des régions AWS spécifiques :

Comptes cibles
: Les comptes AWS configurés dans l'intégration AWS de Datadog auxquels la politique s'applique. Recherchez par nom de compte, ID de compte AWS à 12 chiffres ou ID d'intégration. Lorsqu'un compte est sélectionné, la correspondance s'effectue à partir de l'UUID de son intégration AWS à Datadog (`aws_integration_id:<uuid>`). Une politique peut inclure jusqu'à 100 cibles. Optionnellement, ajoutez un nom de cible pour distinguer plusieurs cibles sur la même politique.

Target Regions
: Facultatif. Limitez la politique à des régions AWS spécifiques. Sélectionnez dans la liste des régions AWS ou saisissez un modèle utilisant `*` comme caractère générique (par exemple, `us-east-*`). Laissez le champ **Target Regions** vide pour appliquer la politique à toutes les régions. Les actions AWS qui ne nécessitent pas d'entrée `region` ne sont pas restreintes par un filtre de région.

Une politique d'exécution sans cible est valide, mais n'a aucun effet et n'autorise jamais d'actions.

{{% /collapse-content %}}

{{% collapse-content title="Actions Azure : enregistrements d'applications et abonnements" level="h4" id="targets-azure" %}}

Pour les actions Azure, une politique cible les enregistrements d'applications Azure configurés dans l'intégration Azure de Datadog (Azure public uniquement) et limite éventuellement l'exécution à des abonnements Azure spécifiques :

App Registration
: Les enregistrements d'applications Azure configurés dans l'intégration Azure de Datadog auxquels la politique s'applique, identifiés par l'ID de locataire et l'ID client (`Tenant: <tenant_id>, Account : <client_id>`). Une politique peut inclure jusqu'à 100 cibles. Optionnellement, ajoutez un nom de cible pour distinguer plusieurs cibles sur la même politique.

Target Subscriptions
: Optionnel. Limitez la politique à des abonnements Azure spécifiques. Sélectionnez parmi les abonnements appartenant aux enregistrements d'applications sélectionnés, ou saisissez un ID d'abonnement ou un modèle utilisant `*` comme caractère générique. Laissez le champ **Target Subscriptions** vide pour appliquer la politique à tous les abonnements. Les actions Azure qui ne nécessitent pas d'entrée `subscriptionId` ne sont pas restreintes par un filtre d'abonnement.

Une politique d'exécution sans cible est valide, mais n'a aucun effet et n'autorise jamais d'actions.

{{% /collapse-content %}}

### Access {#access}

Les politiques d'exécution possèdent des paramètres **Access** qui contrôlent qui peut les consulter et les gérer, et à qui une politique d'exécution s'applique. L'accès fonctionne conjointement avec l'autorisation **Execution Groups Write** (`execution_groups_write`) (voir la section [Autorisations](#permissions)). La permission décide qui peut gérer les politiques d'exécution, tandis que Access détermine quelles politiques d'exécution chaque utilisateur peut consulter, modifier ou auxquelles il est soumis.

| Niveau d'accès | Peut consulter | Peut modifier | Concerné par la politique |
|---|:---:|:---:|:---:|
| **Viewer** | Oui | Non | Non |
| **Resolver** | Oui | Non | Oui |
| **Editor** | Oui | Oui | Oui |

La question de savoir si une politique « applies to » un utilisateur est ce qui relie Access à l'autorisation. Une politique **Allow** n'accorde ses actions qu'aux utilisateurs auxquels elle s'applique, et une politique **Deny** ne restreint que les utilisateurs auxquels elle s'applique. Un **Viewer** peut voir la politique mais n'est jamais autorisé ni restreint par celle-ci.

Lorsque vous créez une politique d'exécution, vous en devenez l'Editor. Pour appliquer la politique à d'autres utilisateurs, cliquez sur **Edit access** et accordez un accès **Resolver** ou **Editor** aux utilisateurs, aux équipes ou à votre organisation.

## Créer une politique d'exécution {#create-an-execution-policy}

1. Accédez à [**Actions > Execution Policies**][6] (ou, pour AWS ou Azure, ouvrez la tuile d'intégration **Amazon Web Services** ou **Azure**, sélectionnez un compte ou un enregistrement d'application, puis cliquez sur **Execution Policies**), puis cliquez sur **Create Execution Policy**.
2. Saisissez un **Name** (par exemple, `read-only-kubernetes`) ou utilisez le nom généré automatiquement.
3. Définissez **Effect** sur **Allow** ou **Deny**.
4. Sous **Actions**, sélectionnez l'**Integration**, puis sélectionnez les actions à inclure.
5. Définissez les cibles pour l'intégration :
    - **Actions privées** : éventuellement, définissez un périmètre, tel que **Target Namespaces** pour Kubernetes. Sous **Targets**, ajoutez un ou plusieurs tags pour sélectionner les Agents auxquels s'applique cette politique. Consultez la section [Actions privées : Agents](#targets-private-actions).
    - **Actions Slack** : sous **Workspaces**, sélectionnez un ou plusieurs espaces de travail Slack, ou **All workspaces**. Sous **Channels**, saisissez des noms ou des modèles de canaux, ou laissez le champ vide. Consultez la section [Actions Slack : espaces de travail et canaux](#targets-slack).
    - **Actions AWS** : sous **Targets**, sélectionnez un compte sous **Target Accounts** (cliquez sur **Add target** pour ajouter d'autres comptes). Éventuellement, sous **Target Regions**, sélectionnez des régions AWS ou saisissez des modèles génériques, ou laissez le champ vide pour toutes les régions. Consultez la section [Actions AWS : comptes et régions](#targets-aws).
    - **Actions Azure** : sous **Targets**, sélectionnez un **App Registration** (cliquez sur **Add target** pour ajouter d'autres enregistrements d'application). Éventuellement, sous **Target Subscriptions**, sélectionnez des abonnements Azure ou saisissez des modèles génériques, ou laissez le champ vide pour tous les abonnements. Consultez la section [Actions Azure : enregistrements d'applications et abonnements](#targets-azure).
6. Sous **Access**, cliquez sur **Edit access** et définissez qui peut afficher et modifier la politique, et à qui elle s'applique. Consultez la section [Access](#access).
7. Cliquez sur **Create**.

Pour voir les politiques d'une intégration sur la page Execution Policies, sélectionnez-la dans la facette **Integration**.

## Utiliser une politique d'exécution dans un workflow {#use-an-execution-policy-in-a-workflow}

Seul le propriétaire du workflow peut activer les Execution Policies pour un workflow.

1. Ouvrez un workflow dont vous êtes propriétaire.
1. Cliquez sur l'icône en forme de roue dentée (**Settings**), puis cliquez sur **Edit permissions**.
1. Sous **Execution Policies**, activez **Enable actions to run using Execution Policies**.
1. Cliquez sur **Save**.

<div class="alert alert-warning">Si un workflow s'exécute en tant que son propriétaire, ses éditeurs peuvent exécuter n'importe quelle action autorisée par les politiques du propriétaire. Pour limiter cela, définissez l'identité <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> du workflow sur <strong>Initiator</strong> ou <strong>Service Account</strong>.</div>

### Cibler un Agent depuis une étape d'action privée {#target-an-agent-from-a-private-action-step}

Lorsque vous configurez une étape d'action privée dans un workflow, vous pouvez cibler un Agent directement :

1. Dans le sélecteur de connexion de l'étape, choisissez **Target** au lieu de **Connection**.
2. Sélectionnez comment identifier le Datadog Agent:
    - **Hostname** : à utiliser pour un exécuteur d'actions privées sur un host Datadog Agent spécifique.
    - **Orch Cluster ID** : à utiliser pour un exécuteur d'actions privées dans un Kubernetes Cluster Agent.
3. Saisissez le hostname ou l'Orch Cluster ID du target Datadog Agent.
4. Si l'action nécessite une authentification, sous **Credentials**, sélectionnez une [connexion basée uniquement sur des identifiants][9].

Le ciblage d'un Agent crée une connexion virtuelle pour l'étape, identifiée uniquement par l'Agent cible. La connexion virtuelle ne contient aucune information d'identification. Si vous sélectionnez une connexion basée uniquement sur des identifiants, celle-ci fournit les informations d'identification. Lorsque le workflow s'exécute, l'action s'exécute uniquement si une politique d'exécution l'autorise pour ce Target et pour l'utilisateur demandeur.

Pour obtenir des instructions sur la configuration des identifiants, consultez [Gestion des identifiants des actions privées][8].

### Cibler un canal Slack privé depuis une étape Slack {#target-a-private-slack-channel-from-a-slack-step}

Dans une étape Slack, sélectionnez l'espace de travail et saisissez un canal privé qu'une politique d'exécution vous autorise à utiliser.

Lorsque les politiques d'exécution sont désactivées pour le workflow, les étapes Slack qui ciblent un canal privé affichent **Enable Execution Policies to target private Slack channels**. Si vous êtes le propriétaire du workflow, cliquez sur **Enable**. Sinon, contactez le propriétaire du workflow.

### Cibler un compte AWS depuis une étape AWS {#target-an-aws-account-from-an-aws-step}

Dans une étape AWS, ouvrez le menu déroulant **Connection**, faites défiler jusqu'à **Existing AWS Integrations** et sélectionnez un compte AWS qu'une politique d'exécution vous autorise à utiliser.

Lorsque les politiques d'exécution sont désactivées pour le workflow, l'éditeur de workflow affiche **Enable Execution Policies to save this workflow**. Si vous êtes le propriétaire du workflow, cliquez sur **Enable**. Sinon, contactez le propriétaire du workflow.

Lors de l'exécution du workflow, Datadog vérifie les politiques d'exécution pour l'identité [**Run as**][15] du workflow, et AWS applique les autorisations associées au rôle IAM par défaut de l'intégration AWS. Pour assumer un rôle IAM différent dans le même compte AWS, créez une [connexion AWS Assume Role][3] dédiée.

### Cibler un enregistrement d'application Azure depuis une étape Azure {#target-an-azure-app-registration-from-an-azure-step}

Dans une étape Azure, ouvrez le menu déroulant **Connection**, faites défiler jusqu'à **Existing Azure Integrations** et sélectionnez un enregistrement d'application qu'une politique d'exécution vous autorise à utiliser.

Lorsque les politiques d'exécution sont désactivées pour le workflow, l'éditeur de workflow affiche **Enable Execution Policies to save this workflow**. Si vous êtes le propriétaire du workflow, cliquez sur **Enable**. Sinon, contactez le propriétaire du workflow.

Lors de l'exécution du workflow, Datadog vérifie les politiques d'exécution pour l'identité [**Run as**][15] du workflow, et Azure applique les rôles RBAC Azure et les autorisations Microsoft Entra ID attribués à l'enregistrement d'application.

## Intégrations prises en charge {#supported-integrations}

Les politiques d'exécution autorisent des actions pour les intégrations suivantes :

| Intégration | Type | Cibles |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | Actions privées | Agents, avec des Target Namespaces facultatifs |
| **Remote Action** (`com.datadoghq.remoteaction.*`), y compris le bundle rshell (l'action `runCommand`) et les actions de chemin réseau | Actions privées | Agents |
| **Script** (`com.datadoghq.script.*`) | Actions privées | Agents |
| **HTTP** (`com.datadoghq.http.*`) | Actions privées | Agents |
| **MongoDB** (`com.datadoghq.mongodb.*`) | Actions privées | Agents |
| **Slack** | Actions Slack | Espaces de travail et canaux privés |
| **AWS** (`com.datadoghq.aws.*`) | Actions AWS | Comptes d'intégration AWS, avec des Target Regions facultatives |
| **Azure** (`com.datadoghq.azure.*`) | Actions Azure | Enregistrements d'application Azure (Public Azure), avec des Target Subscriptions facultatifs |

La [référence des exécuteurs d'actions privées][7] indique les actions privées prises en charge par chaque type de runner. Si votre intégration ne peut pas être autorisée via des politiques d'exécution, utilisez plutôt [Connections][3].

## Politiques d'exécution par défaut {#default-execution-policies}

Pour les actions privées, Datadog met à disposition des politiques d'exécution par défaut dans votre organisation afin que les actions en lecture seule fonctionnent dès qu'un runner s'inscrit. Aucune configuration de votre part n'est requise. Elles :

- Ciblent chaque Agent qui exécute un private action runner (sélecteur de cible `*`).
- Accordez l'accès aux actions Kubernetes et Remote Action en lecture seule.
- Permettez à tout le monde dans votre organisation d'exécuter ces actions en lecture seule. Les utilisateurs disposant de l'autorisation `execution_groups_write`, incluse par défaut dans le rôle Datadog Admin, peuvent également les modifier.

Les politiques d'exécution par défaut ne couvrent que les actions privées en lecture seule. Pour exécuter des actions en écriture, ou pour limiter l'accès à des Agents, espaces de noms, équipes ou utilisateurs spécifiques, consultez la section [Créer une politique d'exécution](#create-an-execution-policy).

Les actions AWS et Azure ne disposent pas de politiques d'exécution par défaut automatiques. Avant d'exécuter des actions utilisant une connexion d'intégration AWS ou Azure, un utilisateur disposant de l'autorisation **Execution Groups Write** (`execution_groups_write`) doit créer une politique d'exécution **Allow** pour le compte ou l'enregistrement d'application cible. Consultez la section [Créer une politique d'exécution](#create-an-execution-policy).

## Workflow d'autorisation {#authorization-workflow}

L'autorisation a lieu dans Datadog avant l'exécution d'une action. Chaque évaluation suit deux règles :

- **Default deny** : si aucune politique n'autorise explicitement l'action, celle-ci est refusée.
- **Deny overrides allow** : si une politique correspondante refuse l'action, celle-ci est refusée, même si une autre politique l'autorise.

### Actions privées {#private-actions}

Comme l'autorisation s'effectue avant l'envoi d'une tâche, le runner n'exécute que les actions qui ont déjà été autorisées. Lorsqu'une action privée est demandée sur un runner dans le Datadog Agent :

1. Datadog identifie l'Agent cible (par son nom de host ou l'identifiant du cluster d'orchestration) et ses tags.
2. Datadog trouve les politiques d'exécution dont les **Targets** correspondent à ces tags.
3. Datadog évalue les politiques correspondantes pour l'action demandée et l'utilisateur demandeur.
4. Si une politique autorise l'action et qu'aucune politique ne l'interdit, la tâche est envoyée à l'Agent, qui l'exécute. Sinon, l'action est refusée et n'atteint jamais l'Agent.

### Actions Slack {#slack-actions}

Lorsqu'une action Slack s'exécute :

1. Datadog détermine l'espace de travail et le canal cibles.
2. Si le canal est public, l'action s'exécute. Datadog ne vérifie pas les politiques.
3. Si le canal est privé, Datadog évalue les politiques d'exécution pour cette action, cet espace de travail et ce canal, ainsi que pour l'identité qui exécute l'action.
4. Si une politique autorise l'action et qu'aucune politique ne la refuse, l'action s'exécute. Sinon, l'action est refusée.

### Actions AWS {#aws-actions}

L'exécution d'une action AWS avec une connexion d'intégration AWS nécessite une autorisation à la fois dans Datadog et dans AWS. Les politiques d'exécution n'accordent pas les autorisations IAM AWS manquantes, et les autorisations IAM AWS ne contournent pas l'autorisation Datadog.

Lorsqu'une action AWS s'exécute à l'aide d'une connexion d'intégration AWS :

1. Datadog identifie le compte d'intégration AWS cible (`aws_integration_id:<uuid>`) et, si l'action inclut une entrée `region`, la région AWS cible.
2. Datadog évalue les politiques d'exécution qui correspondent à l'action, au compte cible, au périmètre régional facultatif et à l'identité qui exécute l'action (l'identité [**Run as**][15] du workflow dans un workflow, ou l'utilisateur qui exécute l'action dans les autres cas).
3. Si aucune politique **Allow** correspondante ne s'applique à cette identité (accès **Resolver** ou **Editor**), ou si une politique **Deny** correspondante s'applique, Datadog refuse l'action avant d'appeler AWS.
4. Si Datadog autorise l'action, Datadog endosse le rôle IAM par défaut de l'intégration AWS et envoie la requête à AWS. AWS vérifie indépendamment les autorisations du rôle IAM et n'exécute l'opération que si le rôle l'y autorise.

### Actions Azure {#azure-actions}

L'exécution d'une action Azure avec une connexion d'intégration Azure nécessite une autorisation à la fois dans Datadog et dans Azure. Les politiques d'exécution n'accordent pas les autorisations RBAC Azure ou Microsoft Entra ID manquantes, et les autorisations Azure ne contournent pas l'autorisation Datadog.

Lorsqu'une action Azure s'exécute à l'aide d'une connexion d'intégration Azure :

1. Datadog identifie l'enregistrement d'application Azure cible (par ID de locataire et ID client) et, si l'action inclut une entrée `subscriptionId`, l'abonnement Azure cible.
2. Datadog évalue les politiques d'exécution qui correspondent à l'action, à l'enregistrement d'application cible, au périmètre facultatif de l'abonnement et à l'identité qui exécute l'action (l'identité [**Run as**][15] du workflow dans un workflow, ou l'utilisateur qui exécute l'action dans les autres cas).
3. Si aucune politique **Allow** correspondante ne s'applique à cette identité (accès **Resolver** ou **Editor**), ou si une politique **Deny** correspondante s'applique, Datadog refuse l'action avant d'appeler Azure.
4. Si Datadog autorise l'action, Datadog s'authentifie auprès de l'enregistrement d'application dans le cloud Azure public et envoie la demande à Azure. Azure vérifie indépendamment les rôles RBAC Azure et les autorisations Microsoft Entra ID applicables à l'enregistrement d'application. Azure n'exécute l'opération que si ces autorisations le permettent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/private_actions/
[2]: /fr/actions/private_actions/enroll_runner/
[3]: /fr/actions/connections/
[4]: /fr/integrations/slack/
[5]: /fr/account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /fr/actions/private_actions/reference/
[8]: /fr/actions/connections/private_action_credentials/
[9]: /fr/actions/private_actions/authorize_private_actions/#connections
[10]: /fr/actions/connections/integration/#aws-integration-connections
[11]: /fr/actions/connections/integration/#azure-integration-connections
[12]: /fr/integrations/amazon_web_services/
[13]: /fr/integrations/guide/aws-manual-setup/?tab=roledelegation
[14]: /fr/integrations/azure/
[15]: /fr/actions/workflows/access_and_auth/#workflow-identity