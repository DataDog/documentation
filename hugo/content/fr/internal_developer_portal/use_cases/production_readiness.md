---
aliases:
- /fr/tracing/software_catalog/use_cases/production_readiness
- /fr/software_catalog/use_cases/production_readiness
description: Utilisez Catalog pour évaluer la couverture de surveillance, appliquer
  les meilleures pratiques de gouvernance et identifier les opportunités d'optimisation
  de la sécurité et des coûts avant que les services ne passent en production.
further_reading:
- link: /infrastructure/
  tag: Documentation
  text: Infrastructure Monitoring
- link: /internal_developer_portal/scorecards/
  tag: Documentation
  text: Scorecards
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
title: Évaluer la préparation à la production
---
Avec Catalog, vous pouvez vous assurer que vos entités sont prêtes pour la production en évaluant la couverture de surveillance, en appliquant les meilleures pratiques de gouvernance et en identifiant les opportunités d'optimisation de la sécurité et des coûts.

## Évaluer la couverture de surveillance {#evaluate-monitoring-coverage}

Avec Catalog, vous pouvez : 
- Identifier les entités qui manquent de données de surveillance ou d'observabilité.
- Détecter les lacunes telles que des SLO ou des moniteurs manquants, ou des entités sans propriétaire.
- Appliquer les meilleures pratiques de marquage et vérifier les configurations permettant de croiser les données de télémétrie.

Dans [Catalog][3], cliquez sur une entité pour ouvrir un panneau latéral détaillé et recherchez l'onglet Setup Guidance. Dans cette section, vous pouvez vérifier si votre service dispose de la configuration nécessaire pour tirer parti des fonctionnalités Datadog telles que Monitors, SLOs et Error Tracking. Vous pouvez également vérifier si votre service est correctement configuré pour collecter des données de télémétrie essentielles, comme les traces et les logs.

{{< img src="tracing/software_catalog/production-readiness-setup-guidance.png" alt="L'onglet Setup Guidance d'un service, qui affiche l'état de sa configuration et les étapes de configuration recommandées " style="width:100%;" >}}

**Remarque** : Ce tableau reflète l'activité du service, et non la facturation du produit. Par exemple, si un service n'a pas émis de métriques d'infrastructure pendant une période prolongée, Infrastructure Monitoring peut afficher Not Detected, même si des hôtes ou des conteneurs l'exécutent.

## Gouvernance et observation {#governance-and-observation}

### Utiliser Scorecards pour suivre la santé et les performances {#use-scorecards-to-track-health-and-performance}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards n'est pas pris en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Scorecards][1] offre une vue d'ensemble des meilleures pratiques des équipes et des services, vous aidant à communiquer efficacement et à prendre des mesures éclairées pour améliorer la santé et les performances des services. Les entités dont les métadonnées sont définies dans Catalog sont automatiquement évaluées selon des critères de réussite ou d'échec pour Production Readiness, Observability Best Practices et Ownership & Documentation.

{{< img src="tracing/software_catalog/production-readiness-governance-and-obs.png" alt="Scorecards par défaut pour Production Readiness, Observability Best Practices et Ownership and Documentation, avec un score en pourcentage pour chacune" style="width:100%;" >}}

### Utiliser l'onglet Security pour traiter les vulnérabilités {#use-the-security-tab-to-address-vulnerabilities}

Utilisez l'onglet Security dans Catalog pour identifier et corriger les vulnérabilités dans les dépendances des services. Cette vue révèle également quels services sont les plus ciblés par les attaques et exposés à des menaces graves.

{{< img src="tracing/software_catalog/security-tab.png" alt="La vue de l'onglet Security de Catalog, montrant le risque de vulnérabilité et l'exposition aux attaques pour chaque service" style="width:100%;" >}}

Pour explorer les détails de sécurité d'un service particulier, vous pouvez effectuer l'une des actions suivantes :

- Cliquez sur un service dans Catalog pour ouvrir son panneau latéral, puis recherchez l'onglet Security. 

  {{< img src="tracing/software_catalog/production-readiness-security.png" alt="L'onglet Security pour un service unique, montrant les détails sur le risque de vulnérabilité et l'exposition aux attaques" style="width:100%;" >}}

- Explorez l'onglet Security sur la page Service Page, accessible en survolant le nom d'un service et en sélectionnant **Service Page**, ou en utilisant le bouton **Service Page** dans le coin supérieur droit du panneau latéral.

### Utiliser l'onglet Costs pour optimiser les dépenses {#use-the-costs-tab-to-optimize-spending}

Dans l'onglet Costs, qui s'appuie sur [Cloud Cost Management][2], vous pouvez identifier les inefficacités, les opportunités d'économies et les tendances au fil du temps. Grâce aux données de coûts et aux métriques de service centralisées, vous pouvez comprendre comment les changements techniques impactent les dépenses cloud globales.

{{< img src="tracing/software_catalog/production-readiness-cost-changes.png" alt="La vue Costs de Catalog, affichant le coût total par service et son évolution dans le temps" style="width:100%;" >}}

Pour explorer les détails des coûts d'un service spécifique, vous pouvez effectuer l'une des actions suivantes :

- Cliquez sur un service dans Catalog pour ouvrir son panneau latéral, puis recherchez l'onglet Costs.
- Explorez l'onglet Costs sur la page Service Page, accessible en survolant le nom d'un service et en sélectionnant **Service Page**, ou en utilisant le bouton **Service Page** dans le coin supérieur droit du panneau latéral.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/internal_developer_portal/scorecards/
[2]: /fr/cloud_cost_management/
[3]: https://app.datadoghq.com/software