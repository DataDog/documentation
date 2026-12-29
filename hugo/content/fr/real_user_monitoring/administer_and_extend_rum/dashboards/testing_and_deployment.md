---
aliases:
- /fr/real_user_monitoring/dashboards/testing_coverage
- /fr/real_user_monitoring/platform/dashboards/testing_coverage
- /fr/real_user_monitoring/platform/dashboards/testing_and_deployment
description: Découvrez les dashboards de test et de déploiement RUM prêts à l'emploi.
further_reading:
- link: /real_user_monitoring/
  tag: Documentation
  text: En savoir plus sur RUM et Session Replay
- link: /synthetics/browser_tests
  tag: Documentation
  text: En savoir plus sur les tests de navigateurs Synthetic
- link: https://www.datadoghq.com/blog/test-coverage-monitoring-datadog/
  tag: Blog
  text: Suivez la couverture des tests avec RUM et Synthetic Monitoring
title: Dashboards de test et de déploiement
---
## Couverture des tests {#testing-coverage}


Le [dashboard de couverture des tests d'application Synthetics & RUM][1] utilise les données collectées à partir de [RUM][2] et les résultats des [tests de navigateur][3] Synthetic pour fournir des informations sur la couverture globale des tests de votre application. 

Vous pouvez utiliser ce dashboard pour répondre aux questions suivantes :

- Qu'est-ce qui est testé et qu'est-ce qui ne l'est pas dans votre application ?
- Comment identifier les sections les plus populaires de votre application à surveiller en continu ?
- Comment trouver les actions utilisateur les plus populaires dans votre application pour ajouter une couverture par des tests de navigateur ? 

Il indique :

- {{< ui >}}Percentage of tested actions{{< /ui >}} : Analysez la couverture globale des tests de votre application.
- {{< ui >}}Untested actions{{< /ui >}} : Explorez les actions utilisateur non testées les plus populaires avec le nombre d'interactions réelles des utilisateurs et le nombre d'actions couvertes par les tests de navigateur.

{{< img src="synthetics/dashboards/testing_coverage-2.png" alt="Dashboard de couverture des tests Synthetics prêt à l'emploi" style="width:100%" >}}

{{< img src="synthetics/dashboards/testing_coverage_actions_tests-1.png" alt="Sections Untested RUM actions et top Synthetic browser tests covering RUM actions du dashboard de couverture des tests Synthetics" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [RUM Browser Data Collected][2].

## Suivi du déploiement web {#web-deployment-tracking}

Le dashboard RUM Web App Deployment Tracking vous aide à déterminer si un déploiement récent provoque des problèmes de performance ou de nouvelles erreurs dans votre application. Pour utiliser cette fonctionnalité, [ajoutez des versions RUM à votre application][4]. Ce dashboard affiche :

- {{< ui >}}Core web vitals{{< /ui >}} :
  Pour toutes les vues, trois KPI de navigateur sont mis en évidence : Largest Contentful Paint, First Input Delay et Cumulative Layout Shift. D'autres données de télémétrie de performance, telles que Load Time, sont également disponibles.
- {{< ui >}}Errors{{< /ui >}} : 
  Consultez le nombre d'erreurs et le pourcentage de vues comportant des erreurs, et explorez les problèmes en cours.
- {{< ui >}}Browser performance telemetry{{< /ui >}} :
Comparez la télémétrie de performance comme le temps de chargement, les sessions, les erreurs et les temps de chargement entre différents services et versions.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-web.png" alt="Dashboard de déploiement web prêt à l'emploi" style="width:100%" >}}

## Suivi du déploiement mobile {#mobile-deployment-tracking}

Le dashboard RUM Mobile App Deployment Tracking vous aide à déterminer si un déploiement ou une version récente provoque des problèmes de performance ou de nouvelles erreurs dans votre application mobile. Si vous devez comparer directement des versions, utilisez la section de suivi de déploiement de la page de résumé RUM.

Pour utiliser le suivi de déploiement, spécifiez une version d'application lorsque vous [initialisez le SDK Datadog][9].

Ce dashboard affiche :

- {{< ui >}}Crashes{{< /ui >}} : 
  Examinez le nombre de plantages par version, le taux de plantages par version et explorez les plantages en cours.
- {{< ui >}}Errors{{< /ui >}} :
  Examinez le nombre d'erreurs par version, le taux d'erreurs par version et explorez les erreurs en cours.
- {{< ui >}}Mobile vitals by version{{< /ui >}} :
  Pour toutes les versions, des KPI mobiles supplémentaires sont mis en évidence : rendus lents, images figées, temps de démarrage de l'application et utilisation de la mémoire.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-mobile.png" alt="Dashboard de déploiement mobile prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez la documentation de chaque plateforme : [iOS RUM][5], [Android RUM][6], [React Native RUM][7] et [Flutter RUM][8].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30697/synthetics---browser-test-performance
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /fr/synthetics/browser_tests/
[4]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters
[5]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[7]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
[8]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
[9]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters