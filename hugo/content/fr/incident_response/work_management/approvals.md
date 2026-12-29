---
aliases:
- /fr/incident_response/case_management/approvals/
further_reading:
- link: /incident_response/work_management/automation_rules
  tag: Documentation
  text: Règles d'automatisation des éléments de travail
- link: /incident_response/work_management
  tag: Documentation
  text: Work Management
title: Approbations des éléments de travail
---
## Présentation {#overview}

Les approbations d'éléments de travail vous permettent de demander la validation d'un ou plusieurs membres de l'équipe avant d'agir sur un élément de travail. Cette fonctionnalité est disponible sur tous les types de travail standard et personnalisés. Toute activité d'approbation est suivie dans la chronologie d'activité de l'élément de travail.

## Demander des approbations {#requesting-approvals}

Pour demander une approbation sur un élément de travail :
1. Depuis un élément de travail, cliquez sur l'icône **More Options** sur le côté droit.
1. Sélectionnez **Request approval**.
1. Utilisez la liste déroulante **Add reviewer** pour sélectionner un ou plusieurs utilisateurs.
1. (Facultatif) Saisissez un message dans le champ **Describe your request**.
1. Cliquez sur **Request**.

**Remarque** : la demande ne peut pas être modifiée une fois qu'un approbateur a répondu.

Après avoir demandé une approbation, une section **Reviewers** apparaît dans le panneau des détails de l'élément de travail. Le nom et le statut actuel (Requested, Approved ou Declined) de chaque approbateur sont affichés. Pour modifier la liste des approbateurs, cliquez sur l'icône de modification en regard de **Reviewers**. Tous les événements d'approbation sont enregistrés dans la chronologie d'activité de l'élément de travail.

### Notifications {#notifications}

- Les approbateurs sont avertis par e-mail lorsque leur approbation est demandée.
- Le demandeur est averti chaque fois qu'une approbation ou un refus est reçu.

### Autorisations {#permissions}

| Action | Autorisation requise |
|---|---|
| Demander une approbation sur un élément de travail | Cases Write |
| Être ajouté en tant qu'approbateur sur un élément de travail | Cases Read |
| Approuver ou refuser un élément de travail | Cases Read |

Pour plus d'informations, consultez [Autorisations des rôles Datadog][2].

## Règles d'automatisation {#automation-rules}

Vous pouvez déclencher des règles d'automatisation des éléments de travail en fonction des événements d'approbation des éléments de travail. Par exemple, vous pouvez déclencher un workflow pour mettre à jour automatiquement le statut d'un élément de travail une fois que toutes les approbations sont reçues.

Les déclencheurs disponibles incluent :
- La première approbation, chaque approbation ou toutes les approbations reçues par un élément de travail
- Le premier refus ou chaque refus reçu par un élément de travail

Consultez [Règles d'automatisation des éléments de travail][1] pour obtenir des instructions de configuration.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/work_management/automation_rules
[2]: /fr/account_management/rbac/permissions/#case-and-incident-management