---
aliases:
- /fr/tracing/software_catalog/guides/cloud_cost_management
- /fr/software_catalog/guides/cloud_cost_management
- /fr/tracing/service_catalog/guides/cloud_cost_management
- /fr/service_catalog/guides/cloud_cost_management
- /fr/service_catalog/use_cases/cloud_cost_management
- /fr/software_catalog/use_cases/cloud_cost_management
description: Surveillez les anomalies de coûts et assurez la conformité du taguage
  au niveau de l'équipe en combinant Catalog, Scorecards et Cloud Cost Management.
further_reading:
- link: /internal_developer_portal/catalog/
  tag: Documentation
  text: Catalogue d'API Datadog
- link: /internal_developer_portal/scorecards/
  tag: Documentation
  text: Datadog Scorecards
- link: /cloud_cost_management/
  tag: Documentation
  text: Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/monitor-cloud-costs-with-scorecards/
  tag: Blog
  text: Bonnes pratiques pour surveiller les coûts cloud avec Scorecards
title: Gérer et optimiser les coûts cloud
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards ne sont pas pris en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Catalog][4], [Scorecards][2] et [Workflow Automation][5] de Datadog permettent aux organisations de surveiller et d'optimiser les coûts cloud avec une granularité au niveau de l'équipe, garantissant une allocation appropriée des coûts et la conformité aux protocoles.

## Surveillez de manière proactive les pics de coûts {#proactively-monitor-cost-spikes}

[Datadog Cloud Cost Management][1] s'intègre au Catalog pour détecter et alerter sur les anomalies de coûts en temps réel. Les équipes peuvent rapidement enquêter sur les pics en les corrélant avec des changements au niveau du service, tels que des fluctuations de trafic, des déploiements ou des fusions de PR. 

{{< img src="tracing/software_catalog/ccm-use-cases-cost-spikes.png" alt="L'onglet Costs d'un service dans le Catalog, affichant les métriques de coûts pour différents composants de l'infrastructure." >}}

## Assurez la conformité et la transparence des coûts {#ensure-cost-compliance-and-transparency}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards ne sont pas pris en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Les équipes peuvent surveiller et optimiser l'allocation des coûts en taguant les ressources cloud et en suivant la conformité avec [Scorecards][2]. 

Par exemple, vous pouvez activer le suivi des coûts au niveau de l'équipe en appliquant le tag « team » aux composants de l'infrastructure et en définissant une règle de Scorecard personnalisée pour faire respecter cette pratique. 

Datadog propose des [Workflow blueprints][3] préconfigurés pour vous aider à créer des processus de gestion des coûts. Vous pouvez utiliser les blueprints tels quels ou modifier la logique d'évaluation pour l'adapter à votre cas d'utilisation. 

{{< img src="tracing/software_catalog/ccm-use-cases-finops.png" alt="Une règle de Scorecard qui exige que 80 % des coûts d'un service soient tagués par équipe." >}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloud_cost_management/
[2]: /fr/internal_developer_portal/scorecards/
[3]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[4]: /fr/internal_developer_portal/catalog/
[5]: /fr/actions/workflows/