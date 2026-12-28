---
description: Définissez un dashboard, une Datadog App ou une autre page comme page
  d'accueil de votre organisation pour contrôler la première impression et les informations
  que les utilisateurs voient lorsqu'ils se connectent à Datadog.
title: Page d'accueil personnalisée pour une organisation
---
## Présentation {#overview}

La page d'accueil de l'organisation Datadog est la première page que vos utilisateurs voient lorsqu'ils se connectent à Datadog ou accèdent à la page racine de Datadog. Datadog définit une page d'accueil par défaut pour votre organisation. Si vous utilisez APM, Datadog définit la racine APM comme page d'accueil. Si vous n'utilisez pas APM, la liste des dashboards est la page d'accueil par défaut.

En guise d'alternative à la page par défaut, Datadog permet aux administrateurs de définir un dashboard, une Datadog App ou une autre page éligible comme page d'accueil pour l'organisation.

Seuls les utilisateurs disposant du Datadog Admin Role ou de l'autorisation Org Management (`org_management`) peuvent définir la page d'accueil personnalisée d'une organisation. Les pages d'accueil personnalisées ne sont pas disponibles pendant les périodes d'essai gratuit.

Les utilisateurs individuels peuvent également définir une page d'accueil personnelle qui s'applique uniquement à leur propre compte. Une page d'accueil personnelle prévaut sur la page d'accueil de l'organisation.

## Définir une page d'accueil personnalisée à l'échelle de l'organisation {#set-an-org-wide-custom-landing-page}

Pour définir une page d'accueil personnalisée, suivez les étapes ci-dessous :

1. Accédez à [Organization settings][1].
2. Dans les onglets à gauche, sélectionnez [**Preferences**][2].
3. Dans la section Datadog Homepage, sélectionnez l'une des options disponibles ou une page de produit spécifique à partir de la carte Product Page.
4. Cliquez sur le bouton {{< ui >}}Save{{< /ui >}}.

Pour restaurer la page d'accueil par défaut, sélectionnez {{< ui >}}Datadog Default{{< /ui >}} et cliquez sur {{< ui >}}Save{{< /ui >}}.

## Définir une page d'accueil personnelle {#set-a-personal-landing-page}

Tout utilisateur peut définir une page d'accueil personnelle qui s'applique uniquement à son propre compte. Une page d'accueil personnelle remplace la page d'accueil de l'organisation pour cet utilisateur.

Pour définir une page d'accueil personnelle :

1. Accédez à [**Personal Settings > Home Page**][3].
2. Sélectionnez l'une des options disponibles ou une page produit spécifique à partir de la carte Product Page.
3. Cliquez sur le bouton {{< ui >}}Save{{< /ui >}}.

Pour restaurer la page d'accueil de l'organisation, sélectionnez {{< ui >}}Org Default{{< /ui >}} et cliquez sur {{< ui >}}Save{{< /ui >}}.

### Utiliser une Datadog App comme page d'accueil {#use-a-datadog-app-as-the-landing-page}

Pour utiliser une [Datadog App][4] comme page d'accueil pour toute l'organisation ou comme page d'accueil personnelle, sélectionnez {{< ui >}}App{{< /ui >}}, puis recherchez et sélectionnez l'application. L'option {{< ui >}}App{{< /ui >}} nécessite l'autorisation Apps View (`apps_run`), et la liste inclut uniquement les applications publiées auxquelles vous avez accès.

Définir une application comme page d'accueil ne donne pas accès à l'application ou à ses [connexions][5]. Les utilisateurs qui ne peuvent pas accéder à l'application, ou dont l'application utilisée comme page d'accueil a été supprimée ou dépubliée, ne peuvent pas l'utiliser comme page d'accueil. Si l'application que vous avez sélectionnée devient indisponible, la page des paramètres affiche un message. Sélectionnez une autre application ou une option de page d'accueil différente.

[1]: https://app.datadoghq.com/organization-settings/
[2]: https://app.datadoghq.com/organization-settings/preferences
[3]: https://app.datadoghq.com/personal-settings/home-page
[4]: /fr/actions/datadog_apps/
[5]: /fr/actions/connections/