---
description: Contrôlez qui peut lire et écrire des indicateurs de fonctionnalité et
  des environnements dans Datadog.
further_reading:
- link: /feature_flags/concepts/approvals
  tag: Documentation
  text: Approbations
- link: /account_management/rbac/
  tag: Documentation
  text: Access Control basé sur les rôles
title: Autorisations et Access Control pour les Feature Flags
---
## Présentation {#overview}

Les Feature Flags de Datadog prennent en charge les autorisations au niveau de l'organisation et les contrôles d'accès granulaires par indicateur. Utilisez ces contrôles pour limiter qui peut afficher ou modifier la configuration des indicateurs et les environnements.

## Autorisations au niveau de l'organisation {#organization-level-permissions}

Contrôlez l'accès au niveau de l'organisation avec les autorisations suivantes :

| Autorisation | Description |
|------------|-------------|
| **Feature Flag Config Read** | Afficher la configuration des indicateurs de fonctionnalité |
| **Feature Flag Config Write** | Créer, cloner et modifier la configuration des indicateurs de fonctionnalité |
| **Feature Flag Environment Config Read** | Afficher la configuration de l'environnement |
| **Feature Flag Environment Config Write** | Créer et modifier des environnements |
| **Feature Flag Approvals Override** | Désactiver les approbations sur les indicateurs existants et remplacer le workflow d'approbation |

Attribuez ces autorisations via les [rôles Datadog][1].

## Accès granulaire sur des indicateurs individuels {#granular-access-on-individual-flags}

Restreignez l'accès à un indicateur spécifique en sélectionnant **Settings > Permissions** sur la page des détails de l'indicateur :

{{< img src="feature_flags/concepts/flag-grace-modal-2.png" alt="Panneau des paramètres d'autorisations sur un indicateur de fonctionnalité affichant des contrôles d'accès granulaires pour les utilisateurs, les comptes de service, les rôles et les équipes." style="width:65%;" >}}

Accordez l'un des niveaux d'accès suivants à des utilisateurs, comptes de service, rôles ou équipes individuels :

| Niveau d'accès | Description |
|--------------|-------------|
| **Viewer** | Consulter l'indicateur. |
| **Contributor** | Consulter l'indicateur et [soumettre des suggestions de modification][2] pour examen. Impossible d'approuver ou de rejeter des suggestions ou de gérer les autorisations sur l'indicateur. |
| **Editor** | Consulter l'indicateur, soumettre des suggestions de modification pour examen et [approuver ou rejeter][3] les modifications suggérées. Peut également gérer les autorisations sur l'indicateur. |

Les utilisateurs sans accès granulaire peuvent toujours consulter l'indicateur s'ils disposent d'autorisations de lecture au niveau de l'organisation.

## Autorisations de clonage {#cloning-permissions}

Pour cloner un indicateur, vous avez besoin de **Feature Flag Config Write** et d'un accès permettant de consulter l'indicateur source. Consultez [Clonage des Feature Flags][5] pour connaître les exigences complètes en matière d'autorisations et savoir comment le clone copie les contrôles d'accès granulaires.

## Autorisations d'approbation d'expérience {#experiment-approval-permissions}

Les approbations d'expérience nécessitent également un accès à l'expérience. La soumission ou l'application d'une action d'expérience nécessite `product_analytics_experiments_write` et un accès Editor à l'expérience. L'approbation d'une demande sans son application, ou le rejet d'une demande, nécessite un accès Editor à l'indicateur ou **Feature Flag Approvals Override**. Aucune de ces actions ne nécessite l'autorisation de modifier l'expérience. Consultez [Experiment Approvals][4] pour obtenir la matrice complète des autorisations et une configuration de rôle permettant la soumission sans approbation.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/
[2]: /fr/feature_flags/concepts/approvals/#submit-changes-for-review
[3]: /fr/feature_flags/concepts/approvals/#approve-reject-or-apply
[4]: /fr/experiments/approvals/#permissions
[5]: /fr/feature_flags/concepts/cloning/#permissions