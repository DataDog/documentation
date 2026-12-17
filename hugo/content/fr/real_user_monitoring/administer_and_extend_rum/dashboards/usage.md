---
aliases:
- /fr/real_user_monitoring/dashboards/frustration_signals_dashboard
- /fr/real_user_monitoring/dashboards/user_sessions_dashboard
- /fr/real_user_monitoring/platform/dashboards/frustration_signals_dashboard
- /fr/real_user_monitoring/platform/dashboards/user_sessions_dashboard
- /fr/real_user_monitoring/platform/dashboards/usage
description: Suivez l'engagement et le comportement des utilisateurs grâce à des dashboards
  affichant les sessions utilisateur, les signaux de frustration et les modèles d'utilisation
  des applications.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: En savoir plus sur le RUM Explorer
title: Dashboards d'utilisation
---
## Utilisation Web {#web-usage}


Le dashboard RUM Web App Usage fournit des informations sur la façon dont vos clients utilisent votre application. Il indique :

- **Utilisation de l'application** :
  Consultez des graphiques sur la durée moyenne des sessions, le nombre de pages vues par session, le nombre d'actions par session et le nombre d'erreurs par session. Les tableaux ci-dessous répertorient les métriques d'utilisation basées sur la première et la dernière page visitée.
- **Parcours utilisateur** :
  Découvrez sur quelles pages vos utilisateurs passent le plus de temps et voyez où leurs sessions commencent et se terminent dans votre application.
- **Matrice d'engagement** :
  Découvrez quelle part de vos utilisateurs effectue quelles actions.
- **Données démographiques des utilisateurs** :
  Observez le nombre de sessions par pays ainsi que les principaux pays, appareils et systèmes d'exploitation pour votre application. Vous pouvez également afficher un graphique des parts d'utilisation des principaux navigateurs.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-web-app.png" alt="Dashboard d'utilisation des applications Web RUM prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [RUM Browser Data Collected][1].

## Utilisation mobile {#mobile-usage}


Le dashboard RUM Mobile App Usage fournit des informations sur la façon dont vos clients utilisent votre application.

- **Utilisation de l'application** :
  Faites-vous une idée plus précise de vos utilisateurs en déterminant quelle version de l'application, quelle version du SDK Datadog et quel appareil ils utilisent. Comparez les sessions de cette semaine et de la semaine dernière. Consultez le taux de rebond global.
- **Parcours utilisateur** :
  Découvrez sur quels écrans vos utilisateurs passent le plus de temps, et voyez où leurs sessions commencent et se terminent dans votre application.
- **Matrice d'engagement** :
  Découvrez quelle part de vos utilisateurs effectue quelles actions.
- **Données démographiques des utilisateurs** :
  Observez le nombre de sessions par pays ainsi que les principaux pays, appareils et systèmes d'exploitation pour votre application. Vous pouvez également afficher un graphique des parts d'utilisation des principaux appareils.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-mobile-app.png" alt="Dashboard RUM d'utilisation des applications mobiles prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez la documentation pour chaque plateforme : [iOS RUM][2], [Android RUM][3], [React Native RUM][4] et [Flutter RUM][5].

## Données démographiques des utilisateurs {#user-demographics}


Le dashboard RUM User Demographics vous donne un aperçu de l'adoption géographique de votre application.

- **Global Data** : 
  Obtenez une vue globale de vos utilisateurs et voyez quels pays, régions et villes utilisent le plus votre application.
- **Compare Continents and Compare Countries** :
  Découvrez en quoi l'expérience de vos utilisateurs sur votre application varie selon leur continent et leur pays.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-user-demographics.png" alt="Dashboard RUM de données démographiques des utilisateurs prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [RUM Browser Data Collected][1].

## Signaux de frustration {#frustration-signals}


Le dashboard RUM Frustration Signals vous indique où vos utilisateurs rencontrent des difficultés, sont agacés ou sont bloqués dans leur workflow. Les signaux de frustration se répartissent en trois types :

- **Rage Click** :
  Lorsqu'un utilisateur clique sur le même bouton plus de 3 fois dans une fenêtre glissante de 1 seconde.
- **Error Click** :
  Lorsqu'un utilisateur clique sur un élément et rencontre une erreur JavaScript.
- **Dead Click** :
  Lorsqu'un utilisateur clique sur un élément statique qui ne produit aucune action sur la page.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-frustration-signals.png" alt="Dashboard RUM des signaux de frustration prêt à l'emploi" style="width:100%" >}}

Pour plus d'informations sur les données affichées, consultez [RUM Browser Data Collected][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[4]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter