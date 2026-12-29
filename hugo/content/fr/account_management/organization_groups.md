---
description: Gérez de manière centralisée les rôles, les politiques et les utilisateurs
  au sein de plusieurs organisations Datadog grâce à Organization Groups.
further_reading:
- link: /account_management/multi_organization/
  tag: Documentation
  text: Gestion des comptes multi-organisations
- link: /account_management/organization_topology/
  tag: Documentation
  text: Topologie de l'organisation
- link: /account_management/rbac/
  tag: Documentation
  text: Role Based Access Control (RBAC)
- link: /account_management/organization_groups/shared_roles/
  tag: Documentation
  text: Rôles partagés
title: Groupes d'organisation
---
## Présentation {#overview}

Pour les organisations qui restent réparties sur plusieurs organisations, Organization Groups introduit une gouvernance centralisée entre les organisations, ce qui réduit la charge opérationnelle liée à la gestion de plusieurs organisations.

## Centraliser la gouvernance entre les organisations {#centralize-governance-across-organizations}

Organization Groups permet aux administrateurs de gérer plusieurs organisations Datadog comme une seule unité. Au lieu de configurer les rôles, les politiques et les paramètres individuellement par organisation, les administrateurs les définissent une fois au niveau du groupe et les déploient vers les organisations membres.

- **Afficher et gérer les organisations au sein d'un groupe.** Visualisez toutes les organisations membres du groupe et naviguez entre elles.
- **Déployer les politiques du groupe vers les organisations membres.** Définissez des politiques dans l'organisation propriétaire et appliquez-les aux organisations membres.
- **Partager des rôles personnalisés entre les organisations membres.** Définissez un rôle personnalisé une seule fois dans l'organisation propriétaire et provisionnez-le dans chaque organisation membre. Consultez [Rôles partagés][1].

{{< img src="account_management/org-groups-policies.png" alt="Organization Settings dans Datadog, affichant la section des politiques d'Organization Groups." style="width:100%;" >}}

## Fonctionnement {#how-it-works}

### Types d'organisation {#organization-types}

Chaque organisation au sein d'un groupe d'organisations appartient à au moins l'un des types suivants :

| Type | Description |
| ---------- | ----------------- |
| **Propriétaire** | Crée et gère le groupe d'organisations. Définit les politiques, les niveaux d'application et les rôles partagés pour toutes les organisations membres. |
| **Membre** | Gouverné par le groupe. Une organisation appartient à exactement un groupe d'organisations à la fois. Une organisation propriétaire peut également être membre de son propre groupe d'organisations. |

Les administrateurs de l'organisation propriétaire ont accès à la page **Organization Groups** dans **Organization Settings**, où ils peuvent gérer les membres du groupe, les politiques et les rôles partagés. Pour afficher et gérer les groupes d'organisations, les utilisateurs de l'organisation propriétaire doivent disposer des autorisations **Org Group Read** et **Org Group Write**. Aucune autorisation supplémentaire n'est requise dans les organisations membres. Consultez les [autorisations des rôles Datadog][2].

### Groupe par défaut pour les organisations enfants {#default-group-for-child-organizations}

Lorsque vous créez une organisation enfant, Datadog l'ajoute automatiquement au groupe Organization Groups de son organisation parente immédiate. L'organisation enfant reçoit immédiatement les politiques et les rôles partagés du groupe d'organisations parent.

Ce comportement s'applique, que vous créiez l'organisation enfant dans l'interface utilisateur, via l'API (`POST /api/v1/org`) ou avec Terraform. Vous pouvez également créer une organisation enfant directement à partir d'un groupe Organization Groups dans l'interface utilisateur.

### Politiques de groupe d'organisations {#organization-group-policies}

Une politique de groupe d'organisations cible une configuration d'organisation spécifique et l'associe à une valeur et à un niveau d'application. Les politiques sont créées par l'organisation propriétaire et appliquées à toutes les organisations membres.

#### Niveaux d'application {#enforcement-tiers}

Chaque politique de groupe d'organisations possède un niveau d'application qui contrôle la latitude dont disposent les organisations membres :

| Niveau | Comportement |
| --- | --- |
| **Group managed** | La valeur du groupe est verrouillée pour toutes les organisations membres. Aucun écart par organisation n'est autorisé. |
| **Override allowed** | Le groupe définit une valeur de référence. Les organisations membres peuvent modifier le paramètre dans leurs propres paramètres d'organisation. |

{{< img src="account_management/org-groups-create-policy.png" alt="Organization Settings dans Datadog, montrant la création d'une politique Organization Groups." style="width:100%;" >}}

### Rôles partagés {#shared-roles}

Les rôles partagés apportent le même contrôle au niveau du groupe aux rôles personnalisés. Les organisations membres attribuent un rôle partagé aux utilisateurs et aux équipes mais ne peuvent pas le modifier ni le supprimer. Les rôles partagés sont toujours **Group managed** : contrairement aux politiques de groupe d'organisations, ils ne comportent pas de niveau **Override allowed**. Pour plus de détails, y compris comment empêcher les organisations membres de créer leurs propres rôles personnalisés, consultez [Rôles partagés][1].

## Appliquer Organization Groups {#apply-organization-groups}

### Pour les nouveaux déploiements multi-organisation {#for-new-multi-organization-deployments}

Si votre cas d'utilisation nécessite plusieurs organisations, Organization Groups vous offre des contrôles centralisés pour les gérer depuis une seule organisation propriétaire.

### Pour les clients multi-organisation existants envisageant une consolidation {#for-existing-multi-organization-customers-considering-consolidation}

Organization Groups offre une solution intermédiaire. Si une consolidation complète n'est pas envisageable, Organization Groups apporte bon nombre des avantages d'une organisation unique sans nécessiter de migration. Ces avantages incluent une gestion centralisée des politiques, une réduction de la dérive de configuration et une gestion simplifiée des utilisateurs.

## Limitations {#limitations}

Organization Groups ne prend en charge que les groupes limités à une seule région. Les organisations situées dans des régions différentes doivent être gérées dans des groupes d'organisations distincts au sein de leur région.

Les groupes d'organisations appartiennent à l'organisation parente située à la racine de votre hiérarchie d'organisations. Un groupe n'est visible et ne peut être géré que depuis l'organisation à laquelle il appartient.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/organization_groups/shared_roles/
[2]: /fr/account_management/rbac/permissions/