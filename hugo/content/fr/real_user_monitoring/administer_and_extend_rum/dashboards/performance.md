---
aliases:
- /fr/real_user_monitoring/dashboards/performance_overview_dashboard/
- /fr/real_user_monitoring/dashboards/resources_dashboard
- /fr/real_user_monitoring/dashboards/mobile_dashboard
- /fr/real_user_monitoring/platform/dashboards/performance_overview_dashboard/
- /fr/real_user_monitoring/platform/dashboards/resources_dashboard
- /fr/real_user_monitoring/platform/dashboards/mobile_dashboard
- /fr/real_user_monitoring/platform/dashboards/performance
description: Visualisez les performances des applications avec des dashboards couvrant
  les Core Web Vitals, les temps de chargement, les performances des ressources et
  les métriques mobiles.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: En savoir plus sur le RUM Explorer
title: Dashboards des performances
---
## Performances des applications Web {#web-app-performance}


Le dashboard des performances des applications Web offre une vue d'ensemble des applications Web RUM. Il indique :

- **Core Web Vitals** : 
  Pour toutes les vues, des KPI de navigateur supplémentaires sont mis en évidence : Largest Contentful Paint, First Input Delay et Cumulative Layout Shift. D'autres données de télémétrie de performance, telles que Load Time, sont également disponibles.
- **Requêtes XHR et Fetch et ressources** :
  Pour toutes les vues, identifiez les goulots d'étranglement lors du chargement de votre application.
- **Tâches longues** : Événements qui bloquent le thread principal du navigateur pendant plus de 50 ms.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -web-app.png" alt="Dashboard de présentation des performances des applications Web RUM prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [Données de navigateur RUM collectées][1].

## Performances des applications mobiles {#mobile-app-performance}


Le dashboard des performances des applications mobiles donne un aperçu des applications mobiles RUM. Il indique :

- **Indicateurs vitaux mobiles** :
  Pour tous les écrans, des KPI mobiles supplémentaires sont mis en évidence : rendus lents, ticks CPU par seconde, images figées et utilisation de la mémoire. D'autres données de télémétrie de performance, telles que les sessions sans plantage, sont également disponibles.
- **Analyse des ressources** :
  Pour tous les écrans, identifiez les goulots d'étranglement lorsque votre application demande du contenu.
- **Plantages et erreurs** :
  Identifiez où les plantages et les erreurs peuvent apparaître dans votre application.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -mobile-app.png" alt="Dashboard RUM de vue d'ensemble des performances des applications mobiles prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez la documentation pour chaque plateforme : [iOS RUM][2], [Android RUM][3], [React Native RUM][4] et [Flutter RUM][5].

## Ressources {#resources}


Le dashboard des ressources RUM vous aide à identifier quelles ressources ont l'impact le plus important sur votre application. Il indique :

- **Ressources les plus demandées** :
  Visualisez quelles ressources sont les plus chargées et mesurez leur taille et leur temps de chargement.
- **Requêtes XHR et Fetch** :
  Répartition des requêtes, méthode et codes d'état d'erreur.
- **Temps de chargement des ressources** :
  Surveillez l'évolution des temps de chargement des ressources (DNS Lookup, Initial Connection, Time To First Byte, Download) collectés par le SDK du navigateur.
- **Ressources tierces** :
  Comprenez quelles ressources tierces ont le plus d'impact sur votre application.

{{< img src="real_user_monitoring/dashboards/dashboard-performance-resources.png" alt="Dashboard RUM des ressources prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [Données de navigateur RUM collectées][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[4]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter