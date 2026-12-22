---
description: Simplifiez le dépannage avec Change Tracking en surveillant les déploiements,
  les indicateurs de fonctionnalité, les modifications de configuration et les autres
  changements apportés à vos services.
further_reading:
- link: https://www.datadoghq.com/blog/change-tracking/
  tag: Blog
  text: Unifiez la visibilité sur les changements apportés à vos services et dépendances
- link: https://www.datadoghq.com/blog/change-overlays/
  tag: Blog
  text: Repérez et annulez rapidement les déploiements défectueux avec les superpositions
    de changements
title: Change Tracking
---
## Présentation {#overview}

Change Tracking collecte les changements qui se produisent dans vos systèmes, tels que les déploiements de code, les changements d'indicateurs de fonctionnalité, ainsi que les modifications d'infrastructure et de configuration. Il affiche ces changements parallèlement à vos données de télémétrie, afin que vous puissiez identifier le changement à l'origine d'un problème et le corriger plus rapidement. La page de statut de moniteur suivante affiche les changements sur une chronologie au-dessus du graphique d'alerte.

{{< img src="/change_tracking/change-tracking-overview-monitor-status.png" alt="Une page de statut de moniteur avec des déploiements sur une chronologie de changement au-dessus du graphique d'alerte." style="width:100%;" >}}

Avec Change Tracking, vous pouvez :

- Voir les changements apportés à un service parallèlement aux graphiques que vous consultez déjà.
- Isoler une régression sur un déploiement, un indicateur de fonctionnalité ou une modification de configuration spécifique et, pour les déploiements, ouvrir le commit ou l'exécution CI correspondant.

Vous pouvez également demander ce qui a changé en langage naturel, dans Bits Chat ou depuis vos propres agents IA via le Datadog MCP Server.

Pour obtenir la liste complète des types de changements suivis, consultez [Tracked Change Types][1].

## Examiner les changements dans Datadog {#investigate-changes-in-datadog}

Change Tracking est disponible sur plusieurs pages de Datadog :

- **Dashboards** : une chronologie des changements au-dessus du dashboard, des superpositions de changements sur les widgets de séries temporelles et des changements dans la carte de triage qui s'ouvre à partir des anomalies du dashboard.
- **Pages de statut de moniteur** : une chronologie des changements alignée sur les graphiques d'événements de l'alerte.
- **Pages de service** : une chronologie des changements dans {{< ui >}}Service Summary{{< /ui >}}.
- **RUM Explorer** : des marqueurs de changement en haut du graphique dans la vue List de RUM Explorer, pour corréler les régressions frontend avec les déploiements frontend et les changements d'indicateurs de fonctionnalité frontend.

Pour en savoir plus, consultez [Investigate with Relevant Changes][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/change_tracking/change_types/
[2]: /fr/change_tracking/investigate/