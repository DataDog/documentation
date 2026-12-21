---
description: Configuration, contrôles d'accès et comportement spécifiques à l'intégration
  pour les actions qui fonctionnent avec des services tiers.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: Documentation
  text: Connexions
- link: /actions/actions_catalog/
  tag: Documentation
  text: Action Catalog
- link: /actions/private_actions/
  tag: Documentation
  text: Private Actions
title: Actions d'intégration
---
## Présentation {#overview}

De nombreuses actions dans Workflow Automation et App Builder interagissent avec des services tiers, par exemple pour envoyer un message sur Slack. Chaque intégration gère l'authentification et l'accès différemment.

## Authentification et autorisation {#authentication-and-authorization}

Chaque action d'intégration dépend de deux éléments :

Authentification
: Les identifiants qu'une action utilise pour se connecter au service. Les identifiants proviennent de la tuile d'intégration, d'une [connexion][1] ou d'une [connexion d'intégration][2], qui associe les identifiants de la tuile d'intégration aux contrôles d'accès d'une connexion.

Autorisation
: Quels utilisateurs Datadog peuvent exécuter quelles actions, sur quelles cibles. Lorsqu'une action utilise les identifiants d'une tuile d'intégration, toute personne pouvant utiliser les actions de cette intégration dans Workflows ou App Builder peut l'exécuter. Certaines intégrations prennent également en charge les [Execution Policies][3] pour un contrôle plus précis, par exemple pour limiter les actions à certains canaux Slack privés.

## Intégrations disponibles {#available-integrations}

| Intégration | Authentification | Contrôles d'accès |
|---|---|---|
| [Slack][4] | Tuile d'intégration Slack | Politiques d'exécution Slack pour les canaux privés |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/connections/
[2]: /fr/actions/connections/integration/
[3]: /fr/actions/execution_policies/
[4]: /fr/actions/integrations/slack/