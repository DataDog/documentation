---
aliases:
- /fr/internal_developer_portal/plugins/
description: Créez et déployez des applications personnalisées localement à l'aide
  d'un workflow de développement basé sur le code avec React, des fonctions backend
  et une CLI.
further_reading:
- link: https://www.datadoghq.com/blog/internal-applications-datadog-apps/
  tag: Blog
  text: Déployez des applications internes depuis votre Agent IA avec Datadog Apps
- link: https://www.youtube.com/watch?v=HEDjpMyqkSE
  tag: Vidéo
  text: Démo de Datadog Apps
- link: /actions/app_builder/
  tag: Documentation
  text: App Builder
- link: /actions/app_builder/embedded_apps/
  tag: Documentation
  text: Intégrez des applications App Builder
- link: /account_management/org_settings/custom_landing/#use-a-datadog-app-as-the-landing-page
  tag: Documentation
  text: Utiliser une application comme page de destination
- link: /actions/app_builder/access_and_auth/
  tag: Documentation
  text: Accès et authentification
- link: https://www.datadoghq.com/blog/internal-applications-datadog-apps/
  tag: Blog
  text: Déployez des applications internes depuis votre Agent IA avec Datadog Apps
- link: https://www.datadoghq.com/blog/datadog-apps/
  tag: Blog
  text: Créer l'expérience Datadog dont votre équipe a besoin avec Datadog Apps
title: Apps
---
## Présentation {#overview}

Avec les Apps, vous créez des applications localement sous forme de code avec React et TypeScript (ou JavaScript), en utilisant votre workflow de développement standard.

Les Apps utilisent le même [modèle d'autorisations][1] que les [applications App Builder][2]. Vous pouvez également les intégrer dans d'autres produits Datadog, tels que les [dashboards et l'Internal Developer Portal][3].

Choisissez les Apps lorsque vous avez besoin :

- **Collaboration d'équipe** : plusieurs ingénieurs contribuant à la même application, avec revue de code et historique des versions via votre système de contrôle de version existant.
- **Contrôle de version et CI/CD** : stockez votre application dans GitHub et déployez-la automatiquement lors de la fusion.
- **Développement assisté par IA** : utilisez vos outils locaux préférés (tels que Cursor, GitHub Copilot ou Claude) pour générer et affiner le code.
- **Fournisseurs cloud et API personnalisés** : intégrez des services au-delà du [Action Catalog][4] en utilisant votre propre code backend.
- **Interface utilisateur et logique complexes** : contrôle total via React et TypeScript sur les composants, l'état et le rendu.

Pour créer une application, consultez [Build and Develop Apps][5].

Pour les fonctions backend, les secrets, les composants d'interface utilisateur et les visualisations Datadog, consultez [App Development Reference][9].

## Publiez et gérez vos applications {#publish-and-manage-your-apps}

Après avoir téléversé une application, elle apparaît dans votre [App list][6]. Depuis la liste des applications, vous pouvez :

- [Publier votre application][7]
- [Modifier le nom et la description de l'application][7]
- Gérer les [autorisations][8]
- [Intégrer l'application][3] dans les dashboards, les notebooks et l'Internal Developer Portal

<div class="alert alert-danger">
Les fonctionnalités suivantes ne sont pas disponibles pour les applications créées localement :
<ul>
<li>Édition de l'interface utilisateur avec des composants glisser-déposer</li>
<li>Variables, événements et expressions gérés dans l'interface utilisateur d'App Builder</li>
</ul>
Pour modifier l'interface utilisateur ou la logique d'une application, mettez à jour le code dans votre projet local et téléversez-le à nouveau.
</div>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/app_builder/access_and_auth/
[2]: /fr/actions/app_builder/
[3]: /fr/actions/datadog_apps/embed_apps/
[4]: /fr/actions/actions_catalog/
[5]: /fr/actions/datadog_apps/build/
[6]: https://app.datadoghq.com/app-builder/apps/list
[7]: /fr/actions/app_builder/build/#customize-your-app
[8]: /fr/actions/app_builder/access_and_auth/#app-permissions
[9]: /fr/actions/datadog_apps/development_reference/