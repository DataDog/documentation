---
aliases:
- /fr/incident_response/incident_management/incident_settings/automations/
description: Déclenchez automatiquement des actions basées sur des événements d'incident,
  tels que des changements de gravité ou des transitions d'état, à l'aide de Datadog
  Workflow Automation.
further_reading:
- link: /actions/workflows/
  tag: Documentation
  text: Workflow Automation
- link: /incident_response/incident_management/setup_and_configuration/notification_rules
  tag: Documentation
  text: Règles de notification
title: Automations
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation est en préversion sur votre site Datadog sélectionné ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

{{< img src="/incident_response/incident_automations_workflow.png" alt="Diagramme des workflows d'automatisation des incidents montrant les actions d'automatisation." style="width:100%;" >}}

Les automatisations vous permettent de personnaliser et d'étendre la gestion des incidents pour l'adapter aux processus spécifiques de votre organisation. Déclenchez automatiquement des actions basées sur des événements d'incident, tels que des changements de gravité ou des transitions d'état.

Les automatisations sont alimentées par [Datadog Workflow Automation][1] et sont incluses dans votre facturation Incident Management sans coût supplémentaire.

## Prérequis {#prerequisites}

Pour créer et gérer des automatisations, vous devez disposer des autorisations suivantes :

- `Workflows Write` autorisation
- `Incident Settings Write` **OU** `Incident Notification Settings Write` autorisation

Pour exécuter des automatisations sur des **incidents privés**, utilisez un utilisateur ou un compte de service avec l'autorisation `Private Incidents Global Access`. Sans cette autorisation, l'automatisation ne peut pas accéder aux données d'incident.

Pour plus d'informations sur les autorisations, consultez [Autorisations des rôles Datadog][2].

## Accéder aux automatisations {#accessing-automations}

Les automatisations sont configurées par [type d'incident][3]. Pour gérer les automatisations :

1. Accédez à [**Incidents > Settings**][4].
2. Sélectionnez un type d'incident dans la liste.
3. Cliquez sur l'onglet **Automations**.

Depuis cette page, vous pouvez afficher, créer, activer, désactiver et gérer vos automatisations.

<div class="alert alert-info">Tout utilisateur disposant de <code>Incident Settings Write</code> ou <code>Incident Notification Settings Write</code> autorisations peut activer ou désactiver les automatisations. Ceci est vrai même s'ils n'ont pas d'accès en modification à l'automatisation elle-même. Les administrateurs peuvent rapidement désactiver les automatisations problématiques si nécessaire.</div>

## Création d'une automatisation {#creating-an-automation}

Vous pouvez créer des automatisations entièrement depuis l'interface des paramètres d'Incident Management. Pour des workflows plus avancés, ouvrez l'automatisation dans l'éditeur [Workflow Automation][1] pour accéder à des actions et des capacités logiques supplémentaires.

Lorsque vous cliquez sur **New Automation**, vous disposez de deux options pour créer votre workflow :

### Commencer avec un blueprint {#start-with-a-blueprint}

Les Blueprints fournissent des modèles d'automatisation préconfigurés pour des cas d'utilisation courants, tels que l'envoi d'un message Slack sur le canal d'incident. L'utilisation d'un blueprint est le moyen le plus rapide de commencer.

### Choisir une action {#choose-an-action}

Pour les processus personnalisés, vous pouvez créer une automatisation à partir de zéro en commençant par une action individuelle. Vous pouvez choisir parmi des actions spécifiques aux incidents ou explorer l'ensemble de l'[Action Catalog][5] de Datadog, qui contient des milliers d'intégrations.

## Configuration des déclencheurs et des conditions {#configuring-triggers-and-conditions}

### Types de déclencheurs {#trigger-types}

Sélectionnez le moment où votre automatisation doit s'exécuter :

| Type de déclencheur | Description |
|--------------|-------------|
| **Lorsque l'incident est déclaré** | S'exécute une fois lorsqu'un incident est déclaré pour la première fois et qu'il remplit les conditions définies. |
| **Lorsque l'incident est déclaré ou mis à jour** | S'exécute lorsqu'un incident est déclaré ou lorsqu'une modification de champ amène l'incident à remplir les conditions. |
| **Selon un planning** | S'exécute de manière répétée par incident (par exemple, toutes les 10 minutes pour chaque incident actif qui remplit les conditions). Utile pour les rappels périodiques et les vérifications d'état. |

### Conditions {#conditions}

Définissez des conditions pour spécifier quels incidents déclenchent l'automatisation. Les conditions reposent sur des attributs d'incident tels que Severity, State, Teams ou d'autres champs de propriétés personnalisés.

*   **Logique au sein d'une ligne** : La sélection de plusieurs valeurs pour une seule propriété (comme `SEV-1` et `SEV-2`) utilise la logique `OR`.
*   **Logique entre les lignes** : L'ajout de plusieurs filtres de propriété utilise la logique `AND`.

**Exemple** : Définissez des conditions pour `severity:SEV-1`, `severity:SEV-2` et `summary:is empty`. L'automatisation s'exécute lorsque l'incident est (SEV-1 **OU** SEV-2) **ET** que le résumé est vide.

{{< img src="/incident_response/incident_automations_conditions.png" alt="Capture d'écran montrant la configuration des conditions d'automatisation des incidents dans Datadog. Affiche l'interface utilisateur pour définir les conditions de déclenchement, de gravité et de résumé." style="width:90%;" >}}

## Création de workflows d'automatisation {#building-automation-workflows}

Les automatisations utilisent le moteur Datadog Workflow Automation. Chaque automatisation est un workflow pouvant inclure plusieurs actions et étapes logiques.

### Utilisation des données d'incident {#using-incident-data}

Les automatisations ont accès à toutes les données d'incident via la variable de contexte `incident`, qui inclut :

- `incident.id` : L'identifiant unique de l'incident
- `incident.attributes` : Tous les attributs de l'incident (gravité, état, titre, champs personnalisés, etc.)
- `incident.fieldDiffs` : Une liste des champs ayant été modifiés (pour les déclencheurs de mise à jour)

Utilisez ces variables dans vos actions d'automatisation en y faisant référence entre accolades, comme `{{ incident.id }}`.

### Configuration des actions {#configuring-actions}

Chaque action de votre automatisation nécessite une configuration. Par exemple, pour envoyer un message sur le canal Slack d'un incident :

1. Ajoutez l'action **Get incident Slack channel**.
2. Définissez le paramètre d'entrée sur `{{ incident.id }}`.
3. Ajoutez l'action **Send Slack message**.
4. Configurez le contenu du message à l'aide des variables d'incident.

L'éditeur de workflow propose la saisie semi-automatique des variables disponibles et valide votre configuration.

## Test des automatisations {#testing-automations}

Il existe deux manières de tester vos automatisations :

### Option 1 : Déclarer un incident de test {#option-1-declare-a-test-incident}

1. Activez les [incidents de test][6] dans vos paramètres d'incident.
2. Déclarez un incident de test qui correspond aux conditions de votre automatisation.
3. Affichez l'exécution de l'automatisation dans la chronologie de l'incident.

### Option 2 : Tester à partir d'un incident existant {#option-2-test-from-an-existing-incident}

1. Ouvrez l'automatisation dans l'éditeur de workflow.
2. Cliquez sur le bouton **Run**.
3. Sélectionnez **Test from incident**.
4. Choisissez un incident existant pour simuler le déclencheur.

Cela renseigne la variable de contexte `incident` à partir des données de l'incident sélectionné sans réellement déclencher l'automatisation pour cet incident.

## Affichage des exécutions d'automatisation {#viewing-automation-executions}

### Depuis la chronologie de l'incident {#from-the-incident-timeline}

Chaque exécution d'automatisation apparaît dans la [chronologie de l'incident][7]. Les entrées de la chronologie incluent :

- Le nom de l'automatisation
- Horodatage de l'exécution
- Lien vers la vue détaillée de l'exécution
- Statut de l'exécution (succès ou échec)

Vous pouvez filtrer la chronologie pour afficher uniquement les exécutions d'automatisation ou les exclure entièrement.

### Depuis l'historique des exécutions {#from-execution-history}

Pour afficher toutes les exécutions d'une automatisation :

1. Ouvrez l'automatisation.
2. Cliquez sur **Run History** dans l'éditeur de workflow.

L'historique des exécutions affiche :
- Tous les paramètres d'entrée et leurs valeurs
- Les données de contexte `incident`
- Le `fieldDiffs` montrant ce qui a été modifié
- Résultats d'exécution étape par étape
- Toute erreur ou tout échec

## Autorisations et contrôle d'accès {#permissions-and-access-control}

### Modifier l'accès {#edit-access}

Par défaut, seul le créateur de l'automatisation peut modifier une automatisation. Pour accorder un accès en modification à d'autres utilisateurs :

1. Ouvrez l'automatisation.
2. Cliquez sur **Edit Access**.
3. Ajoutez des utilisateurs ou des comptes de service.

<div class="alert alert-tip">Accorder un accès en modification permet à d'autres personnes d'utiliser la Datadog API en votre nom ou en tant que compte de service. Utilisez des comptes de service pour les automatisations partagées afin d'éviter les problèmes lorsque des utilisateurs quittent l'organisation.</div>


### Comptes de service {#service-accounts}

L'utilisation d'un compte de service pour exécuter des automatisations présente plusieurs avantages :

- Les automatisations continuent de s'exécuter si le créateur quitte l'organisation
- Meilleure séparation des tâches et contrôle des accès
- Pistes d'audit plus claires

Pour utiliser un compte de service :

1. Ouvrez l'automatisation.
2. Cliquez sur **Run as Service Account**.
3. Créez un nouveau compte de service avec les rôles appropriés ou sélectionnez-en un existant.

Vous devez disposer de l'autorisation `Service Account Write` pour configurer des comptes de service pour les automatisations.

## Incidents privés {#private-incidents}

Les automatisations peuvent s'exécuter sur des incidents privés en tenant compte des éléments suivants :

### Autorisations requises {#required-permissions}

Pour exécuter des automatisations sur des incidents privés, utilisez un compte utilisateur ou un compte de service disposant de l'autorisation `Private Incidents Global Access`. Sans cette autorisation, l'automatisation ne peut pas accéder aux données d'incident.

### Considérations de sécurité {#security-considerations}

Par défaut, l'historique d'exécution (y compris les données des incidents privés) est visible par toute personne de votre organisation. Pour exécuter des automatisations sur des incidents privés en toute sécurité :

1. Utilisez un compte de service disposant de l'autorisation `Private Incidents Global Access`.
1. Restreignez l'accès des lecteurs aux seuls utilisateurs autorisés à voir les données des incidents privés.

## Différences avec les règles de notification {#differences-from-notification-rules}

Les automatisations et les [règles de notification][8] peuvent toutes deux répondre aux événements d'incident, mais elles servent des objectifs différents :

| Fonctionnalité | Automatisations | Règles de notification |
|---------|-------------|-------------------|
| **Objectif** | Exécuter des workflows et des intégrations complexes | Envoyer des notifications aux parties prenantes |
| **Déclencheurs** | Déclaré, mis à jour ou planifié | Déclaré ou mis à jour |
| **Actions** | Accès à l'ensemble du Datadog Action Catalog | Limité aux canaux de notification |
| **Complexité** | Workflows en plusieurs étapes avec logique | Notification unique par règle |
| **Coût** | Inclus dans Incident Management | Inclus dans Incident Management |

Utilisez les règles de notification pour les notifications simples et les automatisations pour les processus complexes en plusieurs étapes.


## Cas d'utilisation et exemples {#use-cases-and-examples}

Utilisez les exemples suivants pour vous aider à créer vos propres automatisations d'incidents.

{{% collapse-content title="Ajouter des équipes au canal d'incident" level="h3" expanded=false %}}

**Déclencheur** : Lorsqu'un incident est déclaré ou mis à jour<br>
**Condition** : La gravité est `SEV-1` ou `SEV-2`<br>
**Actions** :
1. Détecter les modifications du champ teams
2. Ajouter de nouvelles équipes à la liste des équipes d'incident
3. Pour tous les utilisateurs de l'équipe, les inviter à rejoindre le canal Slack de l'incident

Accédez au [blueprint dans Datadog][9].
{{% /collapse-content %}}

{{% collapse-content title="Rappels de statut périodiques" level="h3" expanded=false %}}

**Déclencheur** : Selon un planning (toutes les 30 minutes)<br>
**Condition** : La gravité est `SEV-1` ou `SEV-2`, l'état est `Active` ou `Stable`<br>
**Actions** :
1. Vérifier le temps écoulé depuis la dernière mise à jour
2. Envoyer un rappel Slack si le délai est > 30 minutes
3. Inviter la personne chargée de diriger la gestion de l'incident à mettre à jour le statut de l'incident

Accédez au [blueprint dans Datadog][10].

{{% /collapse-content %}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/workflows/
[2]: /fr/account_management/rbac/permissions/#case-and-incident-management
[3]: /fr/incident_response/incident_management/setup_and_configuration/#incident-types
[4]: https://app.datadoghq.com/incidents/settings
[5]: https://app.datadoghq.com/actions/action-catalog
[6]: /fr/incident_response/incident_management/setup_and_configuration/information#test-incidents
[7]: /fr/incident_response/incident_management/investigate/timeline
[8]: /fr/incident_response/incident_management/setup_and_configuration/notification_rules
[9]: https://app.datadoghq.com/workflow/blueprints/add-datadog-team-to-incident-channel
[10]: https://app.datadoghq.com/workflow/blueprints/nudge-incident-commander-old-incident