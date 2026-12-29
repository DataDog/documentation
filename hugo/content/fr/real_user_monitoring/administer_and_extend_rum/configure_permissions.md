---
description: Utilisez des contrôles d'accès granulaires pour limiter les rôles pouvant
  modifier la configuration d'une application RUM.
further_reading:
- link: /account_management/rbac/
  tag: Documentation
  text: Access Control basé sur les rôles
- link: /account_management/rbac/granular_access/
  tag: Documentation
  text: Contrôle d'accès granulaire
title: Configurer les autorisations
---
## Présentation {#overview}

Par défaut, tous les utilisateurs disposant de l'autorisation {{< ui >}}RUM Apps Write{{< /ui >}} peuvent modifier la configuration RUM d'une application. Utilisez des contrôles d'accès granulaires pour limiter les rôles, équipes ou utilisateurs pouvant modifier une application spécifique. Les restrictions s'appliquent également à la [configuration à distance][3] de l'application. Pour les autorisations RUM à l'échelle de l'organisation, consultez [Autorisations RUM][2].

## Restreindre l'accès à une application {#restrict-access-to-an-application}

Pour limiter les [rôles][1] pouvant modifier la configuration RUM d'une application particulière :

1. Tout en consultant la configuration RUM d'une application, cliquez sur le bouton {{< ui >}}Edit application{{< /ui >}} en haut de l'écran. Une liste déroulante apparaît.
1. Sélectionnez {{< ui >}}Manage Permissions{{< /ui >}}.
1. Cliquez sur {{< ui >}}Restrict Access{{< /ui >}}.
1. La boîte de dialogue se met à jour pour indiquer que les membres de votre organisation ont un accès {{< ui >}}Viewer{{< /ui >}} par défaut.
1. Utilisez le menu déroulant pour sélectionner un ou plusieurs rôles, équipes ou utilisateurs pouvant modifier l'application. Les équipes ouvertes ne restreignent pas l'accès, car n'importe quel utilisateur peut rejoindre une équipe ouverte.
1. Cliquez sur {{< ui >}}Add{{< /ui >}}.
1. La boîte de dialogue se met à jour pour indiquer que le rôle que vous avez sélectionné dispose de l'autorisation {{< ui >}}Editor{{< /ui >}}.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

**Remarque :** Pour conserver votre accès en modification à l'application, le système exige que vous incluiez au moins un rôle dont vous êtes membre avant d'enregistrer.

## Restaurer l'accès complet {#restore-full-access}

Vous devez disposer d'un accès en modification pour rétablir l'accès général à une application restreinte. Effectuez les étapes suivantes :

1. Tout en consultant la configuration RUM d'une application, cliquez sur le bouton {{< ui >}}Edit application{{< /ui >}} en haut de l'écran. Une liste déroulante apparaît.
1. Sélectionnez {{< ui >}}Manage Permissions{{< /ui >}}.
1. Cliquez sur {{< ui >}}Restore Full Access{{< /ui >}}.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/
[2]: /fr/account_management/rbac/permissions/#real-user-monitoring
[3]: /fr/real_user_monitoring/remote_configuration/