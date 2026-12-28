---
aliases:
- /fr/actions/private_actions/execution_policies/
description: Contrôlez qui peut exécuter quelles actions, et où, en utilisant des
  politiques d'exécution pour les actions privées et les actions Slack.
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
title: Politiques d'exécution
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Les politiques d'exécution ne sont pas prises en charge pour votre <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

Les politiques d'exécution vous permettent de contrôler qui peut exécuter quelles actions, et où. Chaque politique d'exécution est une règle unique d'autorisation ou de refus pour un ensemble d'actions, ainsi que pour les cibles auxquelles elle s'applique. Les politiques d'exécution ne stockent aucune information d'identification. Elles contrôlent l'autorisation, pas l'authentification.

Les politiques d'exécution autorisent les types d'actions suivants :

Actions privées
: Actions qui s'exécutent sur un [runner d'actions privées][1] au sein du Datadog Agent. Les politiques ciblent les Agents, que vous sélectionnez par tags d'Agent. Les politiques d'exécution s'appliquent uniquement aux runners inscrits comme *sans propriétaire*. Un runner d'actions privées sans propriétaire est inscrit avec une clé d'API qui possède la capacité Private Action Runner, plutôt que d'être associé à un utilisateur spécifique. Voir [Inscription et propriété][2].

Actions Slack
: Actions Slack qui s'exécutent dans le cloud Datadog. Les politiques ciblent les espaces de travail Slack et les canaux privés. Les canaux publics ne nécessitent pas de politique.

Les politiques d'exécution vous offrent deux avantages principaux :

- **Gérer l'accès à grande échelle**: Avec des connexions associées aux runners, vous créez une [connexion][3] par intégration sur chaque runner d'actions privées. Cette approche devient difficile à gérer sur un large parc. Une politique d'exécution contrôle l'accès à plusieurs cibles à la fois. Une seule politique peut également lister plus d'une cible, de sorte que la même règle peut couvrir plusieurs équipes ou environnements sans être dupliquée.
- **Contrôle précis**: Autorisez ou refusez des actions spécifiques ou des ensembles d'actions. Limitez une politique à des cibles spécifiques, telles que des espaces de noms Kubernetes ou des canaux Slack.

## Prérequis {#prerequisites}

- L'autorisation **Execution Groups Write** (`ExecutionGroupWrite`). Consultez la section [Autorisations](#permissions).
- Pour les actions privées: un runner d'actions privées exécuté dans le Datadog Agent et inscrit comme sans propriétaire.
- Pour les actions Slack: l'[intégration Slack][4] installée pour votre espace de travail Slack.

## Autorisations {#permissions}

La création, la mise à jour et la suppression de politiques d'exécution nécessitent l'autorisation **Execution Groups Write** (`ExecutionGroupWrite`).

- Le rôle par défaut **Datadog Admin** inclut cette permission.
- Pour l'accorder à d'autres utilisateurs, ajoutez-la à un [rôle personnalisé][5] et attribuez ce rôle aux utilisateurs ou aux équipes qui gèrent les politiques d'exécution.

Cette autorisation détermine qui peut gérer les politiques d'exécution. Pour contrôler qui peut utiliser une politique d'exécution spécifique, consultez les paramètres [Access](#access) de cette politique.

## Structure de la politique{#policy-structure}

Une politique d'exécution est une règle unique d'autorisation ou de refus composée des éléments suivants :

Effet
: **Allow** ou **Deny**. Les nouvelles politiques sont définies par défaut sur **Allow**.

Actions
: Les actions couvertes par la politique, à partir d'une seule intégration. Vous pouvez sélectionner des actions spécifiques, sélectionner des ensembles entiers ou utiliser les sélecteurs qui couvrent toutes les actions ou toutes les actions en lecture seule.

Targets
: Où la politique s'applique. Les cibles dépendent du type d'action. Consultez la section [Cibles](#targets).

Accès
: Qui peut consulter et modifier la politique, et à qui la politique s'applique. Consultez la section [Accès](#access).

### Cibles {#targets}

Les cibles déterminent où s'applique une politique d'exécution. Une politique peut définir plusieurs cibles, de sorte que la même règle peut couvrir plusieurs ensembles de ressources sans qu'il soit nécessaire de dupliquer la politique.

{{% collapse-content title="Actions privées : Agents" level="h4" id="targets-private-actions" %}}

Pour les actions privées, une cible est un ensemble de tags d'Agent qui détermine les Agents (exécutant un runner d'actions privées) auxquels la politique s'applique. Par exemple, vous pouvez définir une Target par équipe ou par environnement.

- La correspondance des tags suit une logique ET. Un Agent doit porter tous les tags d'une cible pour correspondre à celle-ci.
- Pour faire correspondre chaque Datadog Agent disposant d'un private action runner activé, utilisez un caractère générique `*` seul comme Target.
- Les caractères génériques partiels ou reposant sur un motif, tels que `env:*` ou `*:prod`, ainsi que la combinaison de `*` avec d'autres tags, ne sont pas pris en charge.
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
: Les canaux privés auxquels la politique s'applique, mis en correspondance par nom de canal. Saisissez un nom de canal exact, tel que `incident-response`, ou utilisez `*` pour correspondre à n'importe quelle séquence de caractères, telle que `incident-*`. Laissez **Channels** vide pour correspondre à tous les canaux privés dans les espaces de travail sélectionnés.

Une politique ne peut couvrir que les actions Slack qui ciblent un canal.

{{% /collapse-content %}}

### Accès {#access}

Les politiques d'exécution possèdent des paramètres **Access** qui contrôlent qui peut les consulter et les gérer, et à qui une politique d'exécution s'applique. L'accès fonctionne conjointement avec la [`ExecutionGroupWrite`permission](#permissions). La permission décide qui peut gérer les politiques d'exécution, tandis que Access détermine quelles politiques d'exécution chaque utilisateur peut consulter, modifier ou auxquelles il est soumis.

| Niveau d'accès | Peut consulter | Peut modifier | Concerné par la politique |
|---|:---:|:---:|:---:|
| **Viewer** | Oui | Non | Non |
| **Resolver** | Oui | Non | Oui |
| **Editor** | Oui | Oui | Oui |

La question de savoir si une politique « applies to » un utilisateur est ce qui relie Access à l'autorisation. Une politique **Allow** n'accorde ses actions qu'aux utilisateurs auxquels elle s'applique, et une politique **Deny** ne restreint que les utilisateurs auxquels elle s'applique. Un **Viewer** peut voir la politique mais n'est jamais autorisé ni restreint par celle-ci.

Lorsque vous créez une politique d'exécution, vous en devenez l'Editor. Pour appliquer la politique à d'autres, cliquez sur **Edit access** et accordez un accès **Resolver** ou **Editor** aux utilisateurs, aux équipes ou à votre organisation.

## Créer une politique d'exécution {#create-an-execution-policy}

1. Allez dans [**Actions > Execution Policies**][6] et cliquez sur **Create Execution Policy**.
2. Saisissez un nom dans **Name** (par exemple, `read-only-kubernetes`) ou utilisez celui qui est automatiquement généré.
3. Définissez **Effect** sur **Allow** ou **Deny**.
4. Sous **Actions**, sélectionnez l'**Intégration**, puis sélectionnez les actions à inclure.
5. Définissez les cibles pour l'intégration :
    - **Actions privées** : éventuellement, définissez un périmètre, tel que **Target Namespaces** pour Kubernetes. Sous **Cibles**, ajoutez un ou plusieurs tags pour sélectionner les Agents auxquels s'applique cette politique. Consultez la section [Actions privées : Agents](#targets-private-actions).
    - **Actions Slack** : sous **Workspaces**, sélectionnez un ou plusieurs espaces de travail Slack, ou **All workspaces**. Sous **Channels**, saisissez des noms de canaux ou des modèles, ou laissez le champ vide. Consultez la section [Actions Slack : espaces de travail et canaux](#targets-slack).
6. Sous **Access**, cliquez sur **Edit access** et définissez qui peut afficher et modifier la politique, et à qui elle s'applique. Consultez la section [Accès](#access).
7. Cliquez sur **Create**.

Pour voir les politiques d'une intégration sur la page Execution Policies, sélectionnez-la dans la facette **Intégration**.

## Utiliser une politique d'exécution dans un workflow {#use-an-execution-policy-in-a-workflow}

Seul le propriétaire du workflow peut activer les politiques d'exécution pour un workflow.

1. Ouvrez un workflow dont vous êtes propriétaire.
1. Cliquez sur l'icône en forme de roue dentée (**Settings**), puis cliquez sur **Modifier les autorisations**.
1. Sous **Execution Policies**, activez **Enable actions to run using Execution Policies**.
1. Cliquez sur **Save**.

<div class="alert alert-warning">Si un workflow s'exécute en tant que son propriétaire, ses éditeurs peuvent exécuter toute action autorisée par les politiques du propriétaire. Pour limiter cela, définissez l'identité <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> du workflow sur <strong>Initiator</strong> ou <strong>Compte de service</strong>.</div>

### Cibler un Agent depuis une étape d'action privée {#target-an-agent-from-a-private-action-step}

Lorsque vous configurez une étape d'action privée dans un workflow, vous pouvez cibler directement un Agent :

1. Dans le sélecteur de connexion de l'étape, choisissez **Target** au lieu de **Connection**.
2. Sélectionnez comment identifier le Datadog Agent:
    - **Hostname** : à utiliser pour un exécuteur d'actions privées sur un host Datadog Agent spécifique.
    - **Orch Cluster ID** : à utiliser pour un exécuteur d'actions privées dans un Kubernetes Cluster Agent.
3. Saisissez le hostname ou l'Orch Cluster ID du target Datadog Agent.
4. Si l'action nécessite une authentification, sous **Credentials**, sélectionnez une [connexion contenant uniquement des identifiants][9].

Cibler un Agent crée une connexion virtuelle pour l'étape, identifiée uniquement par l'Agent cible. La connexion virtuelle ne contient aucune information d'identification. Si vous sélectionnez une connexion contenant uniquement des identifiants, elle fournit les informations d'identification. Lorsque le workflow s'exécute, l'action s'exécute uniquement si une politique d'exécution l'autorise pour ce Target et pour l'utilisateur demandeur.

Pour obtenir des instructions sur la configuration des informations d'identification, consultez [Handling private action credentials][8].

### Cibler un canal Slack privé depuis une étape Slack {#target-a-private-slack-channel-from-a-slack-step}

Dans une étape Slack, sélectionnez l'espace de travail et saisissez un canal privé qu'une politique d'exécution vous autorise à utiliser.

Lorsque les politiques d'exécution sont désactivées pour le workflow, les étapes Slack qui ciblent un canal privé affichent **Enable Execution Policies to target private Slack channels**. Si vous êtes le propriétaire du workflow, cliquez sur **Enable**. Sinon, contactez le propriétaire du workflow.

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

La [référence des exécuteurs d'actions privées][7] indique les actions privées prises en charge par chaque type d'exécuteur. Si votre intégration ne peut pas être autorisée via des politiques d'exécution, utilisez plutôt [Connections][3].

## Politiques d'exécution par défaut {#default-execution-policies}

Pour les actions privées, Datadog provisionne des politiques d'exécution par défaut dans votre organisation afin que les actions en lecture seule fonctionnent dès qu'un exécuteur s'enregistre. Aucune configuration de votre part n'est requise. Elles :

- Ciblent chaque Agent qui exécute un private action runner (sélecteur de cible `*`).
- Accordez l'accès aux actions Kubernetes et Remote Action en lecture seule.
- Permettez à tous les membres de votre organisation d'exécuter ces actions en lecture seule. Les utilisateurs disposant de l'autorisation `ExecutionGroupWrite`, incluse par défaut dans le rôle Datadog Admin, peuvent également les modifier.

Les politiques d'exécution par défaut ne couvrent que les actions privées en lecture seule. Pour exécuter des actions en écriture, ou pour limiter l'accès à des Agents, espaces de noms, équipes ou utilisateurs spécifiques, consultez la section [Créer une politique d'exécution](#create-an-execution-policy).

## Workflow d'autorisation {#authorization-workflow}

L'autorisation s'effectue dans Datadog avant l'exécution d'une action. Chaque évaluation suit deux règles :

- **Default deny** : si aucune politique n'autorise explicitement l'action, celle-ci est refusée.
- **Deny overrides allow** : si une politique correspondante refuse l'action, celle-ci est refusée, même si une autre politique l'autorise.

### Actions privées {#private-actions}

Comme l'autorisation s'effectue avant l'envoi d'une tâche, l'exécuteur n'exécute que les actions qui ont déjà été autorisées. Lorsqu'une action privée est demandée sur un runner dans le Datadog Agent :

1. Datadog identifie l'Agent cible (par nom de host ou identifiant du cluster d'orchestration) et ses tags.
2. Datadog trouve les politiques d'exécution dont les **Targets** correspondent à ces tags.
3. Datadog évalue les politiques correspondantes pour l'action demandée et l'utilisateur demandeur.
4. Si une politique autorise l'action et qu'aucune politique ne l'interdit, la tâche est envoyée à l'Agent, qui l'exécute. Sinon, l'action est refusée et n'atteint jamais l'Agent.

### Actions Slack {#slack-actions}

Lorsqu'une action Slack s'exécute :

1. Datadog résout l'espace de travail et le canal cibles.
2. Si le canal est public, l'action s'exécute. Datadog ne vérifie pas les politiques.
3. Si le canal est privé, Datadog évalue les politiques d'exécution pour cette action, cet espace de travail et ce canal, ainsi que pour l'identité exécutant l'action.
4. Si une politique autorise l'action et qu'aucune politique ne la refuse, l'action s'exécute. Sinon, l'action est refusée.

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