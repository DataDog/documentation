---
description: Automatisez les changements d'indicateurs de fonctionnalité et réagissez
  aux événements liés aux indicateurs avec Workflow Automation.
further_reading:
- link: /actions/workflows/build/
  tag: Documentation
  text: Créez des workflows
- link: /actions/workflows/test_and_debug/
  tag: Documentation
  text: Tester et déboguer les workflows
- link: /feature_flags/concepts/approvals/
  tag: Documentation
  text: Approbations des Feature Flags
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: Documentation
  text: Déploiements progressifs et canaries
- link: /feature_flags/use_cases/kill_switches/
  tag: Documentation
  text: Kill switches
title: Feature Flags et Workflow Automation
---
## Présentation {#overview}

Utilisez [Workflow Automation][1] avec les Feature Flags pour automatiser les changements d'indicateurs et réagir aux événements liés aux indicateurs.

- Un **déclencheur** détermine quand un workflow démarre. Les déclencheurs d'indicateurs de fonctionnalité réagissent à des événements tels que l'activation d'un indicateur, la mise en pause d'un déploiement ou la demande d'une approbation.

- Une **action** est une étape que le workflow exécute. Les actions d'indicateur de fonctionnalité peuvent récupérer les détails d'un indicateur ou mettre à jour sa configuration. Par exemple, lorsqu'un moniteur déclenche une alerte, un workflow peut désactiver un indicateur dans l'environnement concerné.

Les exécutions de workflow sont soumises à la [tarification de Workflow Automation][9].

## Configurer un workflow {#set-up-a-workflow}

Pour afficher les automatisations, vous avez besoin des autorisations **Feature Flag Config Read** et **Workflows Read**. Pour créer et gérer des automatisations, vous avez également besoin de **Feature Flag Config Write** et **Workflows Write**. La modification, l'activation, la désactivation ou la suppression d'une automatisation existante nécessite un accès en modification à son workflow.

Pour plus de détails, consultez [Autorisations des Feature Flags][4] et [Autorisations des workflows][10]. Configurez les [connexions][11] requises par vos actions, comme une connexion Slack pour l'envoi de messages.

L'endroit où vous créez un workflow dépend de ce qui le déclenche :

- **Déclencheurs d'indicateurs de fonctionnalité** : Accédez à [**Feature Flags > Settings > Automations**][8] pour configurer les événements, les filtres et les étapes du workflow.
- **Autres déclencheurs** : Créez un workflow dans [Workflow Automation][2] et ajoutez une action d'indicateur de fonctionnalité.

Configurez le workflow pour qu'il s'exécute en tant que propriétaire ou compte de service ayant accès aux ressources et connexions requises. Consultez [Identité du workflow][3] et [Autorisations des Feature Flags][4]. Utilisez les paramètres d'accès de l'automatisation pour contrôler qui peut afficher ou modifier le workflow. Par défaut, le créateur dispose d'un accès en modification et l'organisation dispose d'un accès en lecture.

## Déclencheurs d'indicateur de fonctionnalité {#feature-flag-triggers}

Sélectionnez un ou plusieurs des événements suivants. Chaque événement correspondant peut démarrer une exécution de workflow.

| Événement | S'exécute lorsque |
|---------|-----------|
| Feature Flag Created | Un indicateur de fonctionnalité est créé. |
| Feature Flag Archived | Un indicateur de fonctionnalité est archivé. |
| Feature Flag Enabled | Un indicateur de fonctionnalité est activé dans un environnement. |
| Feature Flag Disabled | Un indicateur de fonctionnalité est désactivé dans un environnement. |
| Feature Flag Rollout Scheduled | Un déploiement est planifié. |
| Feature Flag Rollout Started | Un déploiement démarre. |
| Feature Flag Rollout Step | Un déploiement passe à une étape. |
| Feature Flag Rollout Paused | Un déploiement est suspendu. |
| Feature Flag Rollout Resumed | Un déploiement reprend. |
| Feature Flag Rollout Stopped | Un déploiement est arrêté. |
| Feature Flag Approvals Requested | Une approbation est demandée pour une modification d'indicateur proposée. |
| Feature Flag Approval Reviewed | Une modification d'indicateur proposée est approuvée ou rejetée. Une modification approuvée peut ne pas encore être appliquée. |
| Feature Flag Targeting Rule Created | Une règle de ciblage est créée dans un environnement. |
| Feature Flag Targeting Rule Updated | Une règle de ciblage est mise à jour dans un environnement. |
| Feature Flag Targeting Rule Deleted | Une règle de ciblage est supprimée d'un environnement. |

### Configurer un déclencheur {#configure-a-trigger}

Vous pouvez configurer un déclencheur à partir des paramètres de Feature Flags ou [ajouter un déclencheur Feature Flags dans Workflow Automation][15]. Pour en configurer un à partir des paramètres de Feature Flags :

1. Accédez à [**Feature Flags > Settings > Automations**][8].
1. Cliquez sur **Create Automation** et saisissez un **Automation name**.
1. Sous **Event**, sélectionnez un ou plusieurs événements.
1. Configurez les [conditions](#conditions) relatives à l'indicateur et à l'environnement qui s'appliquent aux événements sélectionnés.
1. Sélectionnez **Choose an action** pour configurer les étapes du workflow, ou **Clone existing workflow** pour copier la configuration d'un workflow existant.
1. Remplissez les entrées d'action, examinez les paramètres d'accès du workflow et cliquez sur **Create**.
1. Lorsque vous êtes prêt à exécuter l'automatisation, cliquez sur le bouton bascule en haut de la page pour l'activer.

{{< img src="/feature_flags/workflow_automation_trigger.png" alt="Automatisation d'un indicateur de fonctionnalité avec un déclencheur de déploiement suspendu, des filtres d'indicateur de fonctionnalité et d'environnement, et une action de notification Slack" style="width:100%;" >}}

Les nouvelles automatisations sont désactivées par défaut. Pour les modifications apportées dans l'éditeur de workflow, publiez toutes les modifications non publiées avant d'activer l'automatisation.

Sélectionnez au moins un événement déclencheur avant de choisir une action dans l'[Action Catalog][13]. Utilisez **Edit** dans l'aperçu du workflow pour configurer les entrées d'action, ajouter d'autres étapes et connecter des branches logiques.

Pour cloner un workflow, cliquez sur **Clone existing workflow**, sélectionnez un workflow, puis cliquez sur **Copy into form**. Examinez les événements, conditions, actions et l'identité d'exécution copiés avant de créer l'automatisation.

Utilisez **View in Workflow Editor** pour ouvrir l'automatisation enregistrée dans Workflow Automation pour des actions et une logique supplémentaires.

### Conditions {#conditions}

Pour les événements qui prennent en charge les filtres d'indicateur, choisissez {{< ui >}}All flags{{< /ui >}} ou {{< ui >}}Specific flags{{< /ui >}}. Lors du choix d'indicateurs spécifiques, sélectionnez au moins un indicateur. Pour les événements associés à un environnement, sélectionnez {{< ui >}}Environments{{< /ui >}} ou laissez le champ vide pour correspondre à tous les environnements.

- Plusieurs indicateurs sélectionnés utilisent la logique **OR** : n'importe quel indicateur sélectionné peut correspondre.
- Plusieurs environnements sélectionnés utilisent la logique **OR** : n'importe quel environnement sélectionné peut correspondre.
- Les filtres d'indicateur et d'environnement utilisent la logique **AND** : l'événement doit correspondre aux deux champs lorsque les deux sont configurés.

Par exemple, sélectionnez {{< ui >}}Feature Flag Disabled{{< /ui >}}, deux indicateurs spécifiques et l'environnement de production. Le workflow s'exécute lorsque l'un ou l'autre des indicateurs est désactivé en production.

Certains événements ne prennent en charge qu'un sous-ensemble de filtres, notamment lorsque vous sélectionnez plusieurs types d'événements :

| Événement | Conditions prises en charge |
|-------|----------------------|
| Feature Flag Created | None. L'événement s'exécute pour chaque indicateur nouvellement créé. |
| Feature Flag Archived | Filtres d'indicateur de fonctionnalité uniquement. L'archivage s'applique à l'ensemble de l'indicateur. |
| Tous les autres événements Feature Flags | Filtres d'indicateur et d'environnement. |

Si des événements individuels ont des filtres différents, modifiez-les dans l'éditeur de workflow. Le formulaire Automations conserve ces filtres et vous dirige vers l'éditeur.

### Utiliser les données des indicateurs de fonctionnalité {#use-feature-flag-data}

Utilisez les [variables d'objet source][12] dans les entrées d'action pour accéder à l'indicateur déclencheur :

| Variable | Description |
|----------|-------------|
| `{{Source.featureFlag.id}}` | Flag ID. |
| `{{Source.featureFlag.key}}` | Flag key. |
| `{{Source.featureFlag.name}}` | Flag name. |
| `{{Source.featureFlag.environmentId}}` | Environment ID, when applicable. |
| `{{Source.featureFlag.environmentName}}` | Environment name, when applicable. |
| `{{Source.featureFlag.changedBy.id}}` | ID of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.name}}` | Name of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.email}}` | E-mail de l'utilisateur responsable de l'événement. |

Pour les demandes d'approbation, `changedBy` identifie le demandeur. Les champs d'identité utilisateur non disponibles contiennent des chaînes vides.

Certains événements incluent un contexte supplémentaire. Par exemple, l'événement {{< ui >}}Feature Flag Approval Reviewed{{< /ui >}} fournit `{{Source.approvalReview.decision}}`, with a value of `approved` or `rejected`. L'éditeur de workflow propose la saisie semi-automatique pour les variables disponibles.

### Exemple : avertir votre équipe lorsqu'un déploiement est mis en pause {#example-notify-your-team-when-a-rollout-pauses}

Sélectionnez l'événement **Feature Flag Rollout Paused** et choisissez les indicateurs de fonctionnalité et les environnements à surveiller. Ajoutez une action Slack **Send message**, puis configurez le message, le canal et l'espace de travail.

Utilisez des variables sources dans le message, par exemple :

```text
Feature flag {{Source.featureFlag.key}} rollout paused in {{Source.featureFlag.environmentName}}.
```

Lorsqu'un déploiement est mis en pause pour un indicateur de fonctionnalité et un environnement sélectionnés, le workflow envoie une notification Slack. Le workflow réagit à la mise en pause ; il ne met pas le déploiement lui-même en pause.

### Exemple : avertir les personnes chargées de la révision d'une demande d'approbation {#example-notify-reviewers-of-an-approval-request}

- **Événement :** Feature Flag Approvals Requested.
- **Conditions :** Sélectionnez les indicateurs de fonctionnalité et les environnements nécessitant une révision.
- **Action :** Envoyez un message contenant le nom de l'indicateur de fonctionnalité et `{{Source.featureFlag.changedBy.name}}` afin que les réviseurs sachent qui a demandé la modification.

<!-- vale Datadog.headings = NO -->
### Exemple : Communiquer les décisions d'approbation {#example-report-approval-decisions}
<!-- vale Datadog.headings = YES -->

- **Événement :** Feature Flag Approval Reviewed.
- **Conditions :** Sélectionnez les indicateurs de fonctionnalité et les environnements à surveiller.
- **Actions :** Créez des branches selon `{{Source.approvalReview.decision}}` et envoyez une notification d'approbation ou de rejet.

## Actions sur les indicateurs de fonctionnalité {#feature-flag-actions}

Ajoutez des actions depuis l'intégration **Datadog Feature Flags** pour lire ou mettre à jour la configuration des indicateurs de fonctionnalité :

| Catégorie d'action | Actions disponibles |
| --- | --- |
| Lire la configuration | {{< ui >}}List feature flags{{< /ui >}}<br>{{< ui >}}Get feature flag{{< /ui >}}<br>{{< ui >}}List environments{{< /ui >}} |
| Créer et modifier des indicateurs de fonctionnalité | {{< ui >}}Create feature flag{{< /ui >}}<br>{{< ui >}}Update feature flag metadata{{< /ui >}} |
| Contrôler les indicateurs de fonctionnalité | {{< ui >}}Enable feature flag{{< /ui >}}<br>{{< ui >}}Disable feature flag{{< /ui >}}<br>{{< ui >}}Archive feature flag{{< /ui >}} |
| Configurer l'évaluation | {{< ui >}}Update default variant{{< /ui >}}<br>{{< ui >}}Set feature flag targeting rules{{< /ui >}} |

Dans le générateur de workflow, ajoutez une étape, recherchez l'action et configurez ses entrées. Lorsque vous utilisez des variables pour les entrées d'indicateur de fonctionnalité ou d'environnement, fournissez leurs ID plutôt que leurs clés ou leurs noms.

**Remarque** : **Set feature flag targeting rules** remplace l'ensemble de la configuration de ciblage de l'environnement sélectionné. Les allocations existantes omises dans l'entrée sont supprimées.

### Exemple : désactiver un indicateur de fonctionnalité lorsqu'un moniteur déclenche une alerte {#example-disable-a-flag-when-a-monitor-alerts}

Utilisez un moniteur pour désactiver automatiquement un indicateur de fonctionnalité lorsqu'une métrique de service dépasse un seuil. Par exemple, désactivez l'indicateur de fonctionnalité d'une nouvelle fonctionnalité de paiement lorsque le taux d'erreur du service de paiement dépasse le seuil d'alerte du moniteur.

<div class="alert alert-info">Si la désactivation de l'indicateur de fonctionnalité nécessite une approbation, l'action crée une modification suggérée et renvoie une erreur avec un lien vers la révision. L'action ne désactive pas l'indicateur de fonctionnalité et le workflow ne reprend pas automatiquement après l'approbation.</div>

1. Créez un workflow dans [Workflow Automation][2].
1. Ajoutez un déclencheur **Monitor** et laissez **Automatic triggering** activé.
1. Ajoutez l'action **Disable feature flag** et connectez-la au déclencheur.
1. Sélectionnez un **Feature flag** et un **Environment** à utiliser pour les tests.
1. [Testez le workflow][5], puis vérifiez le résultat dans **Run History**. Le test exécute l'action de désactivation, utilisez donc un indicateur de fonctionnalité dans un environnement de test.
1. Remplacez les valeurs des champs **Feature flag** et **Environment** par celles que le workflow doit désactiver, enregistrez le workflow, puis cliquez sur **Publish**.
1. Modifiez le moniteur. Sous **Configure notifications & automations**, cliquez sur **+ Add Workflow** et sélectionnez le workflow.
1. Placez la mention du workflow générée dans une condition d'alerte, puis enregistrez le moniteur :

   ```text
   {{#is_alert}}
   @workflow-<WORKFLOW_HANDLE>
   {{/is_alert}}
   ```

See [Monitor triggers][6] for configuration details.

{{< img src="/feature_flags/workflow_automation_monitor_rollback.png" alt="Workflow déclenché par un moniteur avec une action Disable feature flag configurée pour New Checkout Flow en prod, suivie d'une notification Slack" style="width:100%;" >}}

Vérifiez que votre application se comporte comme prévu lorsque l'indicateur de fonctionnalité est désactivé. Le comportement résultant dépend de la valeur par défaut configurée dans le code de votre application. Consultez [Résultats de l'évaluation des indicateurs de fonctionnalité][7].

Ajoutez une action de notification après l'action de désactivation pour avertir l'équipe lorsque l'indicateur de fonctionnalité est désactivé. D'autres workflows peuvent avertir les personnes chargées de la révision lorsqu'une approbation est demandée, ou avertir l'équipe lorsqu'un indicateur de fonctionnalité est activé.

## Tester les automatisations et afficher les exécutions {#test-automations-and-view-executions}

1. Créez une automatisation pour un indicateur de fonctionnalité de test et un environnement. Utilisez un événement qui prend en charge les filtres d'indicateur de fonctionnalité et d'environnement, tel que {{< ui >}}Feature Flag Enabled{{< /ui >}}.
1. Activez l'automatisation.
1. Effectuez l'opération sélectionnée sur l'indicateur de fonctionnalité de test, par exemple son activation ou sa désactivation.
1. Ouvrez l'automatisation et cliquez sur {{< ui >}}View in Workflow Editor{{< /ui >}}.
1. Ouvrez {{< ui >}}Run History{{< /ui >}} pour inspecter le contexte de déclenchement, les entrées et sorties des étapes, ainsi que toute erreur.

Pour plus d'informations, consultez [Test and Debug Workflows][14].

## Gérer les automatisations {#manage-automations}

La [page Automations][8] répertorie les workflows avec des déclencheurs Feature Flags. Recherchez par nom, ouvrez une automatisation pour la modifier, ou utilisez son bouton bascule pour l'activer ou la désactiver.

### Modifier, activer ou désactiver {#edit-enable-or-disable}

Ouvrez une automatisation depuis la liste pour modifier son nom, ses événements, ses conditions ou son workflow. Les modifications apportées au nom, aux événements et aux filtres de l'automatisation enregistrée sont sauvegardées automatiquement. Attendez {{< ui >}}All changes saved{{< /ui >}} avant de quitter la page.

Utilisez le bouton bascule sur la page de l'automatisation ou dans la liste pour l'activer ou la désactiver. Publiez ou abandonnez tout brouillon non publié dans l'éditeur de workflow avant de modifier des événements ou des filtres depuis la page Automations.

### Supprimer une automatisation {#delete-an-automation}

Cliquez sur l'icône de suppression de l'automatisation dans la liste, puis confirmez avec {{< ui >}}Delete Workflow{{< /ui >}}. Ceci supprime définitivement l'intégralité du workflow des automatisations Feature Flags et de Workflow Automation, y compris ses déclencheurs et ses actions.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/workflows/
[2]: https://app.datadoghq.com/workflow
[3]: /fr/actions/workflows/access_and_auth/#workflow-identity
[4]: /fr/feature_flags/concepts/permissions/
[5]: /fr/actions/workflows/test_and_debug/#test-a-monitor-trigger
[6]: /fr/actions/workflows/trigger/#monitor-triggers
[7]: /fr/feature_flags/concepts/evaluation_results/
[8]: https://app.datadoghq.com/feature-flags/settings/automations
[9]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[10]: /fr/actions/workflows/access_and_auth/#workflow-permissions
[11]: /fr/actions/connections/
[12]: /fr/actions/workflows/variables/#source-object-variables
[13]: /fr/actions/actions_catalog/
[14]: /fr/actions/workflows/test_and_debug/
[15]: /fr/actions/workflows/trigger/#feature-flags-triggers