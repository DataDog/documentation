---
description: Exécutez des actions Slack à partir de workflows, d'applications et de
  l'Action Catalog, et contrôlez l'accès aux canaux Slack privés avec des politiques
  d'exécution Slack.
disable_toc: false
further_reading:
- link: /integrations/slack/
  tag: Documentation
  text: Intégration Slack
- link: /integrations/guide/slack-actions/
  tag: Documentation
  text: Actions Slack
- link: /actions/execution_policies/
  tag: Documentation
  text: Politiques d'exécution
- link: /actions/workflows/access_and_auth/
  tag: Documentation
  text: Accès et authentification pour les workflows
- link: /actions/connections/
  tag: Documentation
  text: Connexions
title: Utiliser Slack dans Actions
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Les politiques d'exécution Slack ne sont pas prises en charge pour votre <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}). Les actions Slack ne peuvent pas agir sur les canaux privés de ce site.</div>
{{< /site-region >}}

## Présentation {#overview}

Les actions Slack vous permettent d'envoyer des messages, de lire l'historique des canaux, de gérer les canaux et plus encore. Les actions Slack sont disponibles dans [Workflow Automation][1], [App Builder][2] et l'[Action Catalog][3].

- **Canaux publics**: Les actions Slack fonctionnent sans configuration supplémentaire.
- **Canaux privés**: Un administrateur autorise l'accès avec une **politique d'exécution Slack**. La politique précise les actions, les espaces de travail et les canaux qu'elle couvre, ainsi que les utilisateurs auxquels elle s'applique.

Les actions Slack s'exécutent dans le cloud Datadog, et non sur un exécuteur d'actions privé. Les politiques d'exécution Slack utilisent le même modèle d'autorisation et de refus que les actions privées, mais elles sélectionnent des espaces de travail et des canaux Slack au lieu d'Agents. Pour savoir comment les politiques sont structurées et évaluées, consultez [Politiques d'exécution][4].

## Authentification {#authentication}

Les actions Slack utilisent les identifiants de la [tuile d'intégration Slack][5], vous n'avez donc pas besoin de créer une connexion distincte.

Les politiques d'exécution Slack ne modifient pas la façon dont les actions s'authentifient. Les politiques d'exécution Slack contrôlent quels utilisateurs peuvent exécuter quelles actions sur quels canaux privés.

## Prérequis {#prerequisites}

- L'[intégration Slack][5] installée pour votre espace de travail Slack.
- L'application Datadog invitée dans chaque canal privé ciblé par vos actions. Dans le canal, exécutez `/invite @Datadog`. Pour plus d'informations, consultez [Configurer les canaux Slack pouvant recevoir des notifications][9].
- Pour créer, mettre à jour ou supprimer des politiques d'exécution Slack: , la permission **Execution Groups Write** (`ExecutionGroupWrite`) est requise. Le rôle par défaut **Datadog Admin** inclut cette permission. Pour l'accorder à d'autres utilisateurs, ajoutez-la à un [rôle personnalisé][6].

## Fonctionnement des politiques d'exécution Slack {#how-slack-execution-policies-work}

Lorsqu'une action Slack est exécutée :

1. Datadog résout l'espace de travail et le canal cibles, et recherche le nom actuel du canal.
2. Si le canal est public, l'action s'exécute. Datadog ne vérifie pas les politiques.
3. Si le canal est privé, Datadog évalue les politiques d'exécution Slack pour cette action, cet espace de travail et ce nom de canal. Dans un workflow, Datadog vérifie les politiques pour l'identité [**Run as**][8] du workflow. Ailleurs, il vérifie les politiques pour l'utilisateur qui exécute l'action.
4. L'action ne s'exécute que si une politique l'autorise et qu'aucune politique ne la refuse.

L'évaluation suit deux règles :

- **Refus par défaut**: Si aucune politique n'autorise explicitement l'action, celle-ci est refusée.
- **Le refus prévaut sur l'autorisation**: Si une politique correspondante refuse l'action, celle-ci est refusée, même si une autre politique l'autorise.

Une politique par défaut autorise un ensemble d'anciennes actions Slack sur tous les canaux privés. Voir [Politique d'exécution Slack par défaut](#default-slack-execution-policy).

## Structure de la politique{#policy-structure}

Une politique d'exécution Slack est une règle unique d'autorisation ou de refus composée des éléments suivants :

Effect
: **Allow** ou **Deny**. Les nouvelles politiques sont définies par défaut sur **Allow**.

Actions
: Les actions Slack couvertes par la politique. Sélectionnez des actions spécifiques, choisissez **Select all** pour couvrir toutes les actions Slack éligibles (y compris celles ajoutées ultérieurement), ou choisissez **Select all read-only**. Seules les actions Slack ciblant un canal peuvent être couvertes par une politique.

Workspaces
: Les espaces de travail Slack auxquels la politique s'applique. Sélectionnez un ou plusieurs espaces de travail, ou **All workspaces**. Une politique sans espace de travail est inactive.

Channels
: Les canaux privés auxquels la politique s'applique, par nom de canal ou par motif. Laissez vide pour appliquer la politique à tous les canaux privés dans les espaces de travail sélectionnés. Voir [Canaux](#channels).

Accès
: Qui peut afficher et modifier la politique, et à qui la politique s'applique. Voir [Accès](#access).

{{% collapse-content title="Canaux" level="h3" id="channels" %}}

Les politiques d'exécution Slack s'appliquent uniquement aux canaux privés. Les sélecteurs de canal correspondent au **nom** actuel du canal au moment où l'action est exécutée. Si un canal est renommé, les politiques correspondent à son nouveau nom, même si un workflow fait référence au canal par son ID.

- Saisissez un nom de canal exact, tel que `incident-response`.
- Utilisez `*` pour faire correspondre n'importe quelle séquence de caractères, telle que `incident-*`. `*` est le seul caractère générique. Tous les autres caractères sont interprétés littéralement.
- Laissez le champ **Channels** vide pour faire correspondre tous les canaux privés dans les espaces de travail sélectionnés.

Pour cibler des messages directs avec un utilisateur Slack, saisissez l'ID de membre Slack de l'utilisateur, tel que `U0123ABCDEF`.

Les sélecteurs suivent ces règles :

- La correspondance tient compte de la casse. Les noms de canaux Slack sont en minuscules ; utilisez donc des sélecteurs en minuscules. Les ID de membre Slack sont en majuscules.
- Les sélecteurs peuvent contenir des lettres, des chiffres, `_`, `.`, `-` et `*`. N'incluez pas de `#` au début.
- Chaque sélecteur peut comporter jusqu'à 80 caractères. Une politique peut comporter jusqu'à 100 sélecteurs.

{{% /collapse-content %}}

{{% collapse-content title="Accès" level="h3" id="access" %}}

Les politiques d'exécution Slack possèdent des paramètres **Access** qui contrôlent qui peut les consulter et les gérer, et à qui une politique s'applique. L'autorisation **Execution Groups Write** détermine qui est habilité à gérer les politiques. Access détermine les politiques précises que chaque utilisateur peut consulter ou modifier, ainsi que celles qui s'appliquent à lui.

Les politiques d'exécution Slack ne stockent pas d'identifiants. Access contrôle uniquement l'autorisation.

| Niveau d'accès | Peut consulter | Peut modifier | Concerné par la politique |
|---|:---:|:---:|:---:|
| **Viewer** | Oui | Non | Non |
| **Resolver** | Oui | Non | Oui |
| **Editor** | Oui | Oui | Oui |

Pour exécuter des actions Slack sur des canaux privés, un utilisateur a besoin au minimum d'un accès **Resolver** à une politique **Allow** qui couvre l'action et le canal. Un **Viewer** peut voir la politique mais n'est jamais autorisé ni restreint par celle-ci.

Lorsque vous créez une politique d'exécution Slack, vous obtenez le rôle Editor et tous les autres membres de votre organisation obtiennent un accès Viewer. Tant que vous ne modifiez pas son accès, la politique ne s'applique qu'à vous. Pour l'appliquer à d'autres personnes, cliquez sur **Edit access** et accordez un accès **Resolver** ou **Editor** aux utilisateurs, aux équipes ou à votre organisation.

{{% /collapse-content %}}

## Créer une politique d'exécution Slack {#create-a-slack-execution-policy}

1. Allez dans [**Actions > Execution Policies**][7] et cliquez sur **Create Execution Policy**.
2. Saisissez un nom dans **Name** (par exemple, `read-incident-channels`) ou utilisez celui qui est automatiquement généré.
3. Définissez **Effect** sur **Allow** ou **Deny**.
4. Sous **Actions**, sélectionnez **Slack** comme **Integration**, puis sélectionnez les actions à inclure. Pour plus d'informations, consultez [Structure des politiques](#policy-structure).
5. Sous **Workspaces**, sélectionnez un ou plusieurs espaces de travail Slack, ou **All workspaces**.
6. Sous **Channels**, saisissez des noms ou des motifs de noms de canaux, tels que `incident-*`, ou laissez le champ vide pour couvrir tous les canaux privés. Pour plus d'informations, consultez [Channels](#channels).
7. Sous **Access**, cliquez sur **Edit access** et accordez l'accès **Resolver** aux utilisateurs ou aux équipes auxquels la politique s'applique. Pour plus d'informations, consultez [Access](#access).
8. Cliquez sur **Create**.

Pour voir uniquement les politiques Slack sur la page Execution Policies, sélectionnez **Slack** dans la facette **Integration**.

## Exécuter des actions Slack sur des canaux privés {#run-slack-actions-on-private-channels}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Les politiques d'exécution Slack ne sont pas prises en charge pour votre <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}). Les actions Slack ne peuvent pas être exécutées sur les canaux privés de ce site.</div>
{{< /site-region >}}

### Depuis l'Action Catalog {#from-the-action-catalog}

1. Dans l'[Action Catalog][3], recherchez une action Slack éligible, telle que **Conversations history**, puis cliquez dessus.
2. Sélectionnez le **Workspace** et saisissez un nom ou un ID de canal privé dans **Channel**. Une politique d'exécution Slack doit vous permettre d'exécuter cette action sur le canal.
3. Cliquez sur **Run**. Le résultat s'affiche sous **Run results**.

### Dans un workflow {#in-a-workflow}

Seul le propriétaire du workflow peut activer les politiques d'exécution pour un workflow.

1. Ouvrez un workflow dont vous êtes propriétaire.
1. Cliquez sur l'icône en forme de roue dentée (Settings), puis sur **Edit permissions**.
1. Sous **Execution Policies**, activez **Enable actions to run using Execution Policies**.
1. Cliquez sur **Save**.

Vous pouvez également activer les politiques d'exécution depuis une étape Slack. Si les politiques d'exécution sont désactivées, une étape Slack ciblant un canal privé affiche le message **Enable Execution Policies to target private Slack channels**. Si vous êtes le propriétaire du workflow, cliquez sur **Enable**. Sinon, contactez le propriétaire du workflow.

Si les politiques d'exécution sont désactivées, les étapes Slack du workflow ne peuvent agir que sur des canaux publics. L'exception concerne les actions couvertes par la [politique d'exécution Slack par défaut](#default-slack-execution-policy).

Les politiques d'exécution ne contrôlent pas qui peut voir les sorties d'action. Toute personne pouvant voir les exécutions d'un workflow peut voir le contenu des canaux privés renvoyé par ses étapes Slack. Restreignez l'accès aux workflows qui lisent des données depuis des canaux privés.

<div class="alert alert-warning">Si un workflow s'exécute en tant que son propriétaire, ses éditeurs peuvent exécuter des actions Slack sur tout canal privé autorisé par les politiques du propriétaire. Pour limiter cela, définissez l'identité <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> du workflow sur <strong>Initiator</strong> ou <strong>Service Account</strong>.</div>

## Politique d'exécution Slack par défaut {#default-slack-execution-policy}

Certaines actions Slack pouvaient accéder aux canaux privés avant que les politiques d'exécution Slack ne soient disponibles. Pour qu'elles continuent de fonctionner, votre organisation dispose d'une politique par défaut nommée **Datadog Default Slack Policy**. Elle autorise les actions suivantes sur tous les espaces de travail et tous les canaux privés :

- Send message
- Make a decision
- Send block kit message
- Prompt user with modal
- Set channel topic
- Archive channel
- Add Datadog App to channel
- Add reactions
- Get reactions

Tout le monde dans votre organisation dispose d'un accès **Resolver** à la politique par défaut ; elle s'applique donc à tous les utilisateurs. Ces actions fonctionnent sur les canaux privés dans les workflows, les applications et l'Action Catalog, même lorsque les politiques d'exécution sont désactivées pour un workflow.

Pour restreindre ces actions sur les canaux privés, modifiez la politique par défaut ou créez une politique **Deny**. Les utilisateurs disposant de l'autorisation **Execution Groups Write** peuvent modifier ou supprimer la politique par défaut.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/workflows/
[2]: /fr/actions/app_builder/
[3]: /fr/actions/actions_catalog/
[4]: /fr/actions/execution_policies/
[5]: /fr/integrations/slack/
[6]: /fr/account_management/rbac/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=slack
[8]: /fr/actions/workflows/access_and_auth/#workflow-identity
[9]: /fr/integrations/slack/#configure-which-slack-channels-can-receive-notifications