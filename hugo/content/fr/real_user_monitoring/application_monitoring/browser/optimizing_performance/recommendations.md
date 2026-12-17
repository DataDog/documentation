---
aliases:
- /fr/real_user_monitoring/browser/optimizing_performance/recommendations/
description: Obtenez des recommandations basées sur l'IA pour améliorer les performances,
  la disponibilité et la fiabilité du frontend de votre application grâce à l'analyse
  des données RUM et APM.
further_reading:
- link: https://www.datadoghq.com/blog/rum-optimization/
  tag: Blog
  text: 'Des données à l''action : Optimisez les Core Web Vitals et plus encore avec
    Datadog RUM'
private: true
title: Recommandations RUM
---
{{< callout url="https://www.datadoghq.com/product-preview/rum-recommendations/" header="Rejoignez la Preview !">}}
  Les recommandations RUM sont en Preview.
{{< /callout >}}

## Présentation {#overview}

Les recommandations RUM mettent en évidence les opportunités d'améliorer la disponibilité, les performances et la fiabilité du frontend de votre application. Chaque vue de votre application possède son propre ensemble de recommandations, disponible depuis la [{{< ui >}}Optimization{{< /ui >}} page][2].

{{< img src="real_user_monitoring/browser/optimizing_performance/rum-recommendations-overview.mp4" alt="Examen d'une recommandation RUM de Bits AI pour consulter une relecture de session et atténuer la frustration des utilisateurs." video="true">}}

Les recommandations vous permettent de :
- **Détecter** un problème, tel qu'une requête HTTP lente ou un temps de chargement initial de page lent
- **Évaluer la priorité** en fonction de la description du problème et du nombre d'événements et d'utilisateurs impactés 
- **Corriger** le problème grâce aux modifications de code suggérées

## Fonctionnement {#how-it-works}

Datadog analyse les données RUM et APM pour générer des recommandations visant à améliorer la disponibilité, les performances et la stabilité du frontend de votre application. Un indicateur de gravité est calculé pour chaque recommandation, mettant en évidence les domaines ayant le plus d'impact sur lesquels se concentrer. La gravité d'une recommandation est déterminée par le nombre d'événements et d'utilisateurs impactés.

Une fois la recommandation traitée, vous pouvez la marquer comme résolue. Les recommandations sont automatiquement résolues si elles ne sont plus détectées lors du déploiement d'une nouvelle version de l'application.

## Types de recommandation {#recommendation-types}

Le tableau ci-dessous présente les types de recommandation RUM disponibles. Seules les applications sur lesquelles le SDK Browser est installé et qui utilisent [RUM Without Limits][1] sont prises en charge. 

| Type de recommandation | Description |
|---------------------|-------------|
| Signal de frustration sur un élément de la page | Les utilisateurs cliquent sur un élément statique qui ne produit aucune action sur la page. |
| Améliorer le temps de chargement initial de la page en réduisant la taille du bundle | Un bundle JavaScript volumineux affecte le chargement et l'affichage initiaux de la page. |


[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/rum/optimization