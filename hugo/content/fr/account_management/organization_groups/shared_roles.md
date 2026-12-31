---
description: Définissez un rôle personnalisé une fois dans l'organisation propriétaire
  d'un groupe d'organisations, provisionnez-le dans chaque organisation membre et
  contrôlez si les organisations membres peuvent créer leurs propres rôles personnalisés.
further_reading:
- link: /account_management/organization_groups/
  tag: Documentation
  text: Groupes d'organisation
- link: /account_management/rbac/
  tag: Documentation
  text: Role Based Access Control (RBAC)
- link: /account_management/saml/mapping/
  tag: Documentation
  text: Mappage de groupes SAML
title: Rôles partagés
---
## Présentation {#overview}

Avec les rôles partagés, les administrateurs de l'organisation propriétaire d'un [groupe d'organisations][1] définissent un rôle personnalisé une seule fois. Datadog le provisionne dans chaque organisation membre du groupe. Utilisez les rôles partagés pour maintenir la cohérence des définitions de rôles entre les organisations, au lieu de maintenir le même rôle dans chacune d'elles.

Dans chaque organisation membre, un rôle partagé se comporte comme un [rôle géré par Datadog][2], à la différence qu'il est géré par le groupe d'organisations au lieu de Datadog. Les administrateurs des organisations membres attribuent le rôle aux utilisateurs et aux équipes, mais ne peuvent pas le modifier ni le supprimer. Les modifications apportées au niveau du groupe se propagent à chaque organisation membre, et les organisations qui rejoignent le groupe ultérieurement reçoivent les rôles partagés du groupe.

Pour empêcher également les organisations membres de créer leurs propres rôles personnalisés, définissez le paramètre [Exclusivité des rôles](#role-exclusivity) du groupe sur {{< ui >}}Strict{{< /ui >}}.

## Fonctionnement des rôles partagés {#how-shared-roles-work}

Dans une organisation membre, les rôles partagés apparaissent sur la page {{< ui >}}Roles{{< /ui >}} avec le type {{< ui >}}Group Managed{{< /ui >}}. Les autres rôles affichent le type {{< ui >}}Custom{{< /ui >}} ou {{< ui >}}Datadog Managed{{< /ui >}}.

{{< img src="account_management/org-groups-shared-roles-member-org.png" alt="La page Roles dans une organisation membre, avec les rôles Datadog Managed, Group Managed et Custom dans la colonne Type." style="width:100%;" >}}

Les rôles partagés sont toujours {{< ui >}}Group Managed{{< /ui >}}. Contrairement aux [politiques de groupe d'organisations][3], ils n'ont pas de niveau {{< ui >}}Override Allowed{{< /ui >}}, donc une organisation membre ne peut pas modifier les autorisations d'un rôle partagé pour elle-même. Pour donner à une organisation membre une variante d'un rôle partagé, créez un rôle partagé distinct. Si l'exclusivité des rôles est {{< ui >}}Flexible{{< /ui >}}, l'organisation membre peut également cloner le rôle partagé en un rôle personnalisé et modifier le clone.

L'attribution des rôles reste du ressort des administrateurs de chaque organisation membre. Les administrateurs de l'organisation propriétaire ne peuvent pas attribuer de rôles aux utilisateurs des organisations membres, ni voir quels utilisateurs des organisations membres possèdent un rôle partagé.

Si une organisation quitte le groupe, ses rôles partagés deviennent des rôles personnalisés classiques.

## Exclusivité des rôles {#role-exclusivity}

L'exclusivité des rôles contrôle si les organisations membres peuvent créer leurs propres rôles personnalisés en plus d'utiliser les rôles partagés du groupe. Définissez-le dans la section {{< ui >}}Role Exclusivity{{< /ui >}} de l'onglet {{< ui >}}Roles{{< /ui >}} du groupe.

| Paramètre | Comportement dans les organisations membres |
| --- | --- |
| {{< ui >}}Flexible{{< /ui >}} | Les organisations membres peuvent créer, cloner et modifier leurs propres rôles personnalisés, et utiliser des rôles partagés. |
| {{< ui >}}Strict{{< /ui >}} | Les organisations membres peuvent utiliser uniquement les rôles partagés et les rôles gérés par Datadog. La création, le clonage et la modification de rôles personnalisés sont bloqués. |

{{< img src="account_management/org-groups-shared-roles-exclusivity.png" alt="L'onglet Roles d'un groupe d'organisations, avec Strict sélectionné dans la section Role Exclusivity." style="width:100%;" >}}

Lorsque l'exclusivité des rôles est {{< ui >}}Strict{{< /ui >}} :

- **Les rôles personnalisés existants sont gelés, et non supprimés.** Ils deviennent en lecture seule, et les utilisateurs et équipes qui les possèdent conservent leur accès. Les administrateurs des organisations membres peuvent toujours les attribuer.
- **La suppression des rôles personnalisés reste disponible**, car la suppression d'un rôle ne fait que supprimer l'accès.
- **Les restrictions s'appliquent également à l'API et à Terraform.** Les exécutions de Terraform qui créent ou modifient des rôles personnalisés dans les organisations membres échouent.
- **L'organisation propriétaire est incluse** si elle est membre de son propre groupe.

{{< img src="account_management/org-groups-shared-roles-strict-member.png" alt="La page Roles dans une organisation membre d'un groupe en mode Strict, avec le bouton New Role désactivé et une info-bulle Group Managed." style="width:100%;" >}}

Le fait de repasser un groupe en mode {{< ui >}}Flexible{{< /ui >}} permet aux organisations membres de créer et de modifier à nouveau des rôles personnalisés, y compris ceux qui étaient gelés.

<div class="alert alert-info">Avant de faire passer un groupe en mode <strong>Strict</strong>, créez des rôles partagés qui couvrent les accès dont les organisations membres ont besoin, et attribuez-les aux utilisateurs et aux équipes.</div>

## Gérer les rôles partagés {#manage-shared-roles}

Gérez les rôles partagés depuis l'onglet {{< ui >}}Roles{{< /ui >}} d'un groupe d'organisations dans l'organisation propriétaire.

{{< img src="account_management/org-groups-shared-roles-tab.png" alt="La liste Shared Roles dans l'onglet Roles d'un groupe d'organisations, avec un rôle Group Managed et le bouton Add Role." style="width:100%;" >}}

### Créer un rôle partagé {#create-a-shared-role}

1. Dans l'organisation propriétaire, accédez à {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Organization Groups{{< /ui >}}.
2. Sélectionnez le groupe d'organisations.
3. Ouvrez l'onglet {{< ui >}}Roles{{< /ui >}}.
4. Cliquez sur {{< ui >}}Add Role{{< /ui >}}.
5. Saisissez un nom pour le rôle.
6. Sélectionnez les autorisations pour le rôle. Consultez [Autorisations de rôle Datadog][4].
7. Enregistrez le rôle.

Si une organisation membre possède déjà un rôle portant le même nom, Datadog bloque l'opération. Consultez [Résoudre un conflit de nom de rôle](#resolve-a-role-name-conflict).

Pour partir d'un rôle partagé existant, cliquez sur {{< ui >}}Clone{{< /ui >}} sur ce rôle dans la liste {{< ui >}}Shared Roles{{< /ui >}}.

### Modifier ou renommer un rôle partagé {#edit-or-rename-a-shared-role}

1. Dans l'onglet {{< ui >}}Roles{{< /ui >}} du groupe, recherchez le rôle dans la liste {{< ui >}}Shared Roles{{< /ui >}}.
2. Cliquez sur {{< ui >}}Edit{{< /ui >}}.
3. Modifiez le nom ou les autorisations.
4. Enregistrez vos modifications.

### Désactiver un rôle partagé {#disable-a-shared-role}

Les rôles partagés ne peuvent pas être supprimés, car la suppression d'un rôle partagé pourrait entraîner une perte d'accès inattendue pour les utilisateurs des organisations membres. Pour arrêter de gérer un rôle depuis le groupe, désactivez-le.

<div class="alert alert-warning">La désactivation d'un rôle partagé est permanente. Vous ne pouvez pas réactiver un rôle partagé désactivé.</div>

1. Dans l'onglet {{< ui >}}Roles{{< /ui >}} du groupe, recherchez le rôle dans la liste {{< ui >}}Shared Roles{{< /ui >}}.
2. Cliquez sur {{< ui >}}Disable{{< /ui >}}.
3. Confirmez votre décision.

Lorsque vous désactivez un rôle partagé, Datadog ne le supprime pas des organisations membres. Dans chaque organisation membre, il devient un rôle personnalisé classique, et les utilisateurs et équipes qui le possèdent conservent leur accès. Comme tout autre rôle personnalisé, il est modifiable lorsque l'exclusivité des rôles est {{< ui >}}Flexible{{< /ui >}} et gelé lorsqu'elle est {{< ui >}}Strict{{< /ui >}}. Le rôle n'apparaît plus dans la liste {{< ui >}}Shared Roles{{< /ui >}} du groupe.

## Déplacer des utilisateurs vers un rôle partagé {#move-users-to-a-shared-role}

Datadog ne déplace pas les utilisateurs des rôles existants vers des rôles partagés. Attribuez un rôle partagé dans chaque organisation membre de la même manière que n'importe quel autre rôle :

- [Modifier les rôles d'un utilisateur][5] dans Datadog.
- Provisionnez des rôles depuis votre fournisseur d'identité avec [SCIM][6].
- Mappez les attributs du fournisseur d'identité aux rôles avec le [mappage de groupes SAML][7].

## Résoudre un conflit de nom de rôle {#resolve-a-role-name-conflict}

Vous ne pouvez pas convertir un rôle personnalisé existant en rôle partagé. Datadog ne reprend pas non plus la gestion d'un rôle existant qui porte le même nom qu'un nouveau rôle partagé. Pour remplacer un rôle personnalisé existant par un rôle partagé :

1. Dans une organisation membre qui possède le rôle en conflit, ouvrez le rôle sur la page {{< ui >}}Roles{{< /ui >}} et notez ses autorisations. Si le rôle existe dans plusieurs organisations membres avec des autorisations différentes, décidez quelles autorisations le rôle partagé accorde.
2. Dans l'organisation propriétaire, [créez un rôle partagé](#create-a-shared-role) avec ces autorisations et un nom différent, tel que `<ROLE_NAME> (Shared)`.
3. Dans chaque organisation membre, [attribuez le rôle partagé](#move-users-to-a-shared-role) aux utilisateurs et aux équipes qui possèdent le rôle d'origine.
4. Dans chaque organisation membre, supprimez le rôle personnalisé d'origine.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/organization_groups/
[2]: /fr/account_management/rbac/#datadog-default-roles
[3]: /fr/account_management/organization_groups/#organization-group-policies
[4]: /fr/account_management/rbac/permissions/
[5]: /fr/account_management/users/#edit-a-users-roles
[6]: /fr/account_management/scim/#role-provisioning-behavior
[7]: /fr/account_management/saml/mapping/#map-saml-attributes-to-datadog-roles