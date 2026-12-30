---
description: Utilisez les superpositions Cloudcraft pour visualiser votre infrastructure
  sous différents angles, notamment l'observabilité, la sécurité, la gestion des coûts
  et l'infrastructure.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: Blog
  text: Planifiez de nouvelles architectures et suivez votre empreinte cloud avec
    Cloudcraft (Standalone)
- link: https://www.datadoghq.com/blog/cloudcraft-observability-overlay/
  tag: Blog
  text: Identifiez visuellement les lacunes en matière d'observabilité avec Cloudcraft
    dans Datadog
title: Superpositions
---
## Présentation {#overview}

Cloudcraft prend en charge des superpositions qui intègrent des données provenant de sources multiples, enrichissant vos diagrammes avec des informations en temps réel. Ces vues vous permettent de regrouper et de filtrer les ressources selon des attributs clés, afin de vous concentrer sur différentes parties de votre architecture lors du dépannage, de l'optimisation des coûts ou de l'analyse de sécurité. Chaque superposition est conçue pour répondre à un objectif opérationnel spécifique, afin que vous puissiez adapter le diagramme à vos besoins.

## Superpositions disponibles {#available-overlays}

Cloudcraft propose les superpositions intégrées suivantes : 

- [Infrastructure][1] : affichez les ressources regroupées par Account, Region et VPC pour les diagrammes d'architecture et le dépannage.
- [Observability][2] : repérez où le Datadog Agent est installé et quelles fonctionnalités sont activées sur chaque host.
- [Security][3] : identifiez les expositions de sécurité, les erreurs de configuration et les vulnérabilités de votre architecture.
- [Cloud Cost Management (CCM)][4] : découvrez des opportunités d'économies grâce aux recommandations de coûts affichées directement sur les ressources.
- [Monitors][5] (Preview) : consultez les états des moniteurs de vos ressources et services, et examinez les moniteurs en alerte avec Bits Investigation.
- [APM][6] : visualisez les traces APM distribuées entre les ressources cloud sur votre diagramme (AWS uniquement, Preview).
- [Logs][7] : affichez et recherchez les logs des ressources cloud sur votre diagramme.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/datadog_cloudcraft/overlays/infrastructure/
[2]: /fr/datadog_cloudcraft/overlays/observability/
[3]: /fr/datadog_cloudcraft/overlays/security/
[4]: /fr/datadog_cloudcraft/overlays/ccm/
[5]: /fr/datadog_cloudcraft/overlays/monitors/
[6]: /fr/datadog_cloudcraft/overlays/apm/
[7]: /fr/datadog_cloudcraft/overlays/logs/