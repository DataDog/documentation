---
description: Partagez des données et des vues entre plusieurs organisations Datadog
  à l'aide de Cross-Org Visibility, Shared Dashboards et Organization Groups.
further_reading:
- link: /account_management/multi_organization/
  tag: Documentation
  text: Gestion de compte multi-organisation
- link: /dashboards/sharing/
  tag: Documentation
  text: Partage de dashboards
- link: /dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
  tag: Documentation
  text: Intégration de dashboards
title: Partage entre organisations
---
## Présentation {#overview}

Si votre entreprise utilise [plusieurs organisations Datadog][1], vous devez partager des données ou des vues entre elles. Une équipe d'observabilité centrale peut avoir besoin d'une vue unifiée de l'état de santé sur toutes les organisations. Un cadre peut souhaiter un dashboard unique affichant les métriques commerciales de plusieurs divisions. Une acquisition peut devoir être intégrée progressivement sans fusionner immédiatement les organisations.

Cette section couvre les mécanismes disponibles pour le partage inter-organisationnel et quand utiliser chacun d'eux.

## Cross-Org Visibility {#cross-org-visibility}

[Cross-Org Visibility][2] vous permet d'interroger et d'afficher dans les dashboards d'une organisation connectée (généralement l'organisation parente) les données de plusieurs organisations enfants. Ceci est utile pour le reporting centralisé sans obliger les utilisateurs à basculer entre les organisations.

### Cas d'utilisation {#use-cases}

- **Dashboards d'observabilité centrale ou SRE** qui affichent l'état de santé du système dans toutes les organisations dans une vue unique
- **Rapports destinés aux dirigeants** avec des métriques agrégées provenant de plusieurs divisions ou filiales
- **Intégration post-acquisition** où les données de l'organisation acquise doivent être visibles parallèlement aux données existantes avant une migration complète

### Fonctionnement {#how-it-works}

Cross-Org Visibility vous permet de créer des widgets de dashboard qui extraient des données des organisations connectées. Les données restent dans leur organisation source, ce qui signifie qu'elles sont interrogées au moment du rendu, et non copiées. Les utilisateurs qui consultent le dashboard doivent avoir accès à l'organisation où se trouve le dashboard, mais n'ont pas besoin de comptes dans les organisations sources.

### Limitations {#limitations}

- Cross-Org Visibility est disponible pour les dashboards. Tous les produits Datadog ne prennent pas en charge les requêtes inter-organisationnelles.
- Les performances des requêtes peuvent différer de celles des requêtes sur une seule organisation, en particulier pour les agrégations importantes sur de nombreuses organisations.
- Les contrôles d'accès aux données au sein de l'organisation source s'appliquent toujours : les utilisateurs ne peuvent pas partager des données auxquelles ils n'ont pas accès. Si un jeu de données est soumis à des restrictions dans l'organisation source, ces restrictions restent en vigueur lorsqu'il fait l'objet d'une requête inter-organisationnelle.
- Cross-Org Visibility nécessite une configuration par l'équipe Datadog chargée de votre compte. Contactez votre Customer Success Manager pour l'activer.

## Shared Dashboards {#shared-dashboards}

[Shared Dashboards][3] vous permet de rendre des dashboards individuels accessibles à des utilisateurs extérieurs à votre organisation Datadog, y compris à ceux qui n'ont pas de compte Datadog.

### Partage public {#public-sharing}

Vous pouvez générer une URL publique pour n'importe quel dashboard afin que toute personne disposant du lien puisse le consulter. Ceci est utile pour :

- Pages de statut ou affichages opérationnels visibles par des parties prenantes externes
- Intégration de dashboards dans des wikis ou des portails internes ne nécessitant pas d'authentification Datadog
- Partage d'une vue spécifique avec un client ou un partenaire

Les URL publiques peuvent être révoquées à tout moment. Elles offrent un accès en lecture seule au dashboard tel qu'il a été configuré. Les personnes qui consultent le dashboard ne peuvent pas accéder aux autres pages Datadog ni les modifier.

### Partage sur invitation uniquement {#invite-only-sharing}

Si vous souhaitez partager un dashboard sans le rendre accessible sur l'Internet ouvert, vous pouvez restreindre l'accès à des adresses e-mail ou à des domaines de messagerie spécifiques. Les personnes invitées accèdent au dashboard via un lien envoyé à leur adresse e-mail, sans avoir besoin d'un compte Datadog.

### Dashboards intégrés {#embedded-dashboards}

Les dashboards peuvent être [intégrés][4] dans des applications ou des portails externes, ou même dans les dashboards Datadog d'une autre organisation, à l'aide d'iframes. Ceci est utile pour intégrer des vues Datadog dans des outils internes, des portails clients ou des plateformes ITSM. Les dashboards intégrés héritent des mêmes contrôles d'accès que les dashboards partagés.

## Organization Groups {#organization-groups}

Pour les entreprises qui possèdent de nombreuses organisations Datadog, [Organization Groups][5] fournit une couche de gouvernance pour leur déploiement multi-organisation. Organization Groups vous permet de gérer de manière centralisée les politiques, les configurations et les contrôles d'accès, puis de les appliquer aux organisations enfants, ce qui évite de configurer chaque organisation séparément.

Si votre entreprise gère de nombreuses organisations et peine à maintenir une configuration cohérente, contactez l'équipe Datadog chargée de votre compte pour en savoir plus sur Organization Groups.

## Recommandations {#recommendations}

- **Utilisez Cross-Org Visibility pour créer des dashboards centralisés.** Si votre direction ou votre équipe opérationnelle a besoin d'une vue unifiée de plusieurs organisations, Cross-Org Visibility est la solution adaptée. Ne donnez pas aux utilisateurs des comptes dans des organisations auxquelles ils n'ont pas besoin d'accéder directement.
- **Réfléchissez bien avant de partager publiquement.** Les dashboards partagés avec des URL publiques sont puissants, mais comportent des risques. Vérifiez régulièrement quels dashboards sont partagés publiquement et révoquez les URL qui ne sont plus nécessaires.
- **Utilisez le partage sur invitation pour les dashboards sensibles.** Si le dashboard contient des données qui ne doivent pas être accessibles au public, restreignez l'accès à des adresses e-mail ou à des domaines spécifiques au lieu d'utiliser une URL publique.
- **Planifiez la gouvernance interorganisationnelle.** Si vous gérez de nombreuses organisations, utilisez Organization Groups pour limiter les écarts de configuration et centraliser la gestion des politiques.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/multi_organization/
[2]: /fr/account_management/org_settings/cross_org_visibility/
[3]: /fr/dashboards/sharing/
[4]: /fr/dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
[5]: /fr/account_management/organization_groups/