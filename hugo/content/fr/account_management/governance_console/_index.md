---
description: Fournit une vue centralisée en libre-service de l'utilisation et de l'adoption
  de Datadog.
further_reading:
- link: https://docs.datadoghq.com/account_management/audit_trail/
  tag: Documentation
  text: Datadog Audit Trail
- link: https://docs.datadoghq.com/cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/governance-console/
  tag: Blog
  text: Centraliser la gestion de l'observabilité avec Datadog Governance Console
- link: https://www.datadoghq.com/blog/datadog-governance/
  tag: Blog
  text: 'Gouvernance Datadog 101 : du chaos à la cohérence'
- link: https://www.datadoghq.com/blog/volkswagen-organizations/
  tag: Blog
  text: Bonnes pratiques pour gérer les organisations Datadog à grande échelle
title: Governance Console
---
## Présentation {#overview}

La Governance Console fournit une configuration et une gouvernance centralisées pour les comptes Datadog multi-équipes. Elle offre une vue unifiée de l'utilisation, de l'adoption et de la configuration sur l'ensemble de votre déploiement Datadog. La Governance Console applique des politiques, met en œuvre des configurations par défaut et transforme l'activité de votre organisation en insights pour l'optimisation. 

### Autorisations requises {#required-permissions}

L'autorisation `governance_console_read` contrôle l'accès à la Governance Console. Les utilisateurs dont le rôle comprend l'autorisation `governance_console_read` peuvent consulter l'interface utilisateur de la Governance Console ainsi que les rapports et insights associés.

Les autorisations spécifiques aux produits limitent la capacité des utilisateurs à modifier les paramètres spécifiques aux produits. Par exemple, la modification ou l'automatisation de la configuration des métriques nécessite l'autorisation `metric_tags_write`.

## Utilisation de la Governance Console {#using-governance-console}

{{< img src="account_management/governance_console/governance-console-overview-3.png" alt="Page Summary de la Governance Console. Affiche une section Org Usage Summary avec des visualisations des métriques clés." style="width:100%;" >}}

### Summary {#summary}

La [page Summary][1] affiche un aperçu de l'utilisation des produits Datadog par votre organisation.

### Products {#products}

La [page Products][2] affiche les produits Datadog utilisés par votre organisation, avec les métriques pertinentes pour chaque produit. Sélectionnez {{< ui >}}View Details{{< /ui >}} pour voir plus d'informations sur l'utilisation d'un produit particulier par votre organisation, y compris les limites et les quotas.

### Insights {#insights}

Les pages Summary et Products affichent des insights : des métriques sur la façon dont votre organisation utilise et configure Datadog, comme les clés d'API inactives ou les moniteurs sans destinataires. Consultez [Governance Console Insights][5] pour obtenir la liste complète des insights disponibles.

### Controls {#controls}

Les Contrôles de gouvernance Datadog vous aident à mettre en œuvre automatiquement des politiques au sein de votre organisation Datadog en identifiant les dérives de configuration et en notifiant les utilisateurs responsables. Chaque contrôle aide à établir et à maintenir votre conformité aux meilleures pratiques.

La [page Controls][3] affiche une liste de contrôles pour lesquels vous pouvez configurer la détection, la notification et l'application automatique. Consultez [Governance Console Controls][4] pour plus d'informations.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: https://app.datadoghq.com/governance/controls
[4]: /fr/account_management/governance_console/controls
[5]: /fr/account_management/governance_console/insights