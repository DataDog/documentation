---
aliases:
- /fr/real_user_monitoring/platform/dashboards/errors_dashboard
- /fr/real_user_monitoring/platform/dashboards/errors
description: Surveillez et analysez les erreurs RUM grâce à des dashboards complets
  affichant les tendances des erreurs, les utilisateurs affectés et les informations
  sur les traces de pile.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: En savoir plus sur le RUM Explorer
title: Dashboards des erreurs
---
## Erreurs d'application Web {#web-app-errors}


Le dashboard RUM des erreurs d'application Web fournit des informations sur les erreurs de vos applications. Il vous aide à vous concentrer sur les vues ou les versions qui génèrent le plus d'erreurs. Il indique :

- {{< ui >}}Code errors{{< /ui >}} :
  Obtenez une vue d'ensemble des parties de votre application qui génèrent le plus d'erreurs. Pour approfondir vos recherches, consultez [Error Tracking][1] afin d'analyser les erreurs frontend critiques et de savoir quand de nouvelles erreurs apparaissent.
- {{< ui >}}Network errors{{< /ui >}} :
  Surveillez les ressources qui génèrent le plus d'erreurs.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-web.png" alt="Dashboard RUM des erreurs d'application Web prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [Données RUM collectées dans le navigateur][2].

## Erreurs et plantages d'applications mobiles {#mobile-app-crashes-and-errors}


Le dashboard RUM des erreurs et plantages d'applications mobiles fournit des informations sur les erreurs de vos applications mobiles. Il vous aide à vous concentrer sur les vues ou les versions qui génèrent le plus d'erreurs. Il indique :

- {{< ui >}}Code errors{{< /ui >}} :
  Obtenez une vue d'ensemble des parties de votre application qui génèrent le plus d'erreurs. Pour approfondir vos recherches, consultez [Error Tracking][1] afin d'analyser les erreurs frontend critiques et de savoir quand de nouvelles erreurs apparaissent.
- {{< ui >}}Network errors{{< /ui >}} :
  Surveillez les ressources qui génèrent le plus d'erreurs.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-mobile.png" alt="Dashboard RUM des erreurs d'application mobile prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez la documentation de chaque plateforme : [RUM iOS][3], [RUM Android][4], [RUM React Native][5] et [RUM Flutter][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[5]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter