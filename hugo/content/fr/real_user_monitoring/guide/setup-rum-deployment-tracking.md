---
aliases:
- /fr/real_user_monitoring/guide/getting-started-rum-deployment-tracking/
description: Découvrez comment configurer RUM pour capturer les nouvelles versions,
  suivre vos déploiements et analyser les performances dans Datadog
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Visualiser vos données RUM dans le RUM Explorer
- link: /tracing/version_tracking
  tag: Documentation
  text: Utilisez les tags de version dans Datadog APM pour surveiller les déploiements
- link: https://www.datadoghq.com/blog/datadog-rum-deployment-tracking
  tag: Blog
  text: Dépanner les problèmes de déploiement frontend avec le suivi des déploiements
    dans RUM
title: Prise en main du suivi de déploiement RUM
---
## Présentation {#overview}
À mesure que les équipes itèrent rapidement et déploient du code, il peut être difficile de trouver le changement exact à l'origine d'un pic d'erreurs ou d'un ralentissement du temps de chargement des pages. Le suivi des déploiements RUM vous permet de déterminer si un déploiement récent ou une nouvelle version cause des problèmes de performance dans votre application et de trouver la source du problème.

## Configuration {#setup}
Vous pouvez utiliser le tag `version` pour surveiller les déploiements et le comportement des services afin de soutenir votre stratégie de déploiement logiciel. Pour commencer à utiliser le suivi de déploiement RUM, vous devez ajouter des versions RUM à votre application.

### RUM pour navigateur {#browser-rum}
{{< tabs >}}
{{% tab "npm" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Initialize Datadog Browser SDK
datadogRum.init({
  ...
  version: '1.0.0',
  ...
});
```

{{% /tab %}}
{{% tab "CDN asynchrone" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
})
```

{{% /tab %}}
{{% tab "CDN synchrone" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
```
{{% /tab %}}
{{< /tabs >}}

### RUM Mobile {#mobile-rum}

#### RUM Android {#android-rum}

Le tag de version est récupéré automatiquement à partir du manifeste de l'application.

#### RUM iOS {#ios-rum}

Le tag de version est récupéré automatiquement à partir du `info.plist` de l'application.

## Analyser les performances de vos déploiements dans RUM {#analyze-your-deployment-performance-in-rum}

{{< tabs >}}
{{% tab "RUM pour navigateur" %}}

### Utilisation des tags de version sur la page Application Overview {#using-version-tags-on-the-application-overview-page}

Une application configurée avec des tags de version comporte une section {{< ui >}}Deployment Tracking{{< /ui >}} sur la page Application Overview. La section {{< ui >}}Deployment Tracking{{< /ui >}} affiche toutes les versions de l'application et des services qui étaient actifs pendant l'intervalle de temps sélectionné.

Cela vous permet de revenir sur le déploiement d'une version candidate dès que vous remarquez un problème, afin d'éviter une mauvaise expérience utilisateur. Ces graphiques prêts à l'emploi présentent des données agrégées toutes versions confondues, ce qui facilite l'identification des problèmes dans votre application avant qu'ils ne deviennent critiques.

Vous verrez :
- P75 Loading Time by Version
- Total User Sessions by Version
- Error Rate by Version

Dans le tableau situé sous ces widgets, vous verrez :
- Les noms de version déployés pour l'application et ses services sur la période donnée.
- Number of user session for that version
- Average errors per view
- P75 Loading Time
- P75 for Core Web Vitals

Ces widgets peuvent être exportés vers des dashboards et des moniteurs.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-rum-app-overview-deployment-tracking.png" alt="Suivi des déploiements Browser dans RUM Application Overview" style="width:100%;">}}


### Comparaison de déploiement {#deployment-comparison}

Cliquez sur n'importe quelle ligne de version dans le tableau {{< ui >}}List of Versions{{< /ui >}}* pour ouvrir une page de comparaison de versions, vous permettant de comparer deux versions du même service. Par défaut, la version sélectionnée est comparée à toutes les versions précédentes. Vous pouvez modifier la sélection pour comparer deux versions quelconques au cours des 30 derniers jours.

Similaires aux graphiques de la page {{< ui >}}Application Overview{{< /ui >}}, les graphiques {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Core Web Vitals{{< /ui >}} et {{< ui >}}Errors{{< /ui >}} présentent une vue d'ensemble du déploiement ou des pics de taux d'erreur. Sur cette page, les graphiques mettent en évidence les versions sélectionnées pour la comparaison et affichent toutes les autres versions en gris pour un contexte supplémentaire.

Pendant que vous surveillez votre version, cela vous aide à comparer les performances des déploiements de code par rapport au code existant en production pour vérifier que le nouveau code fonctionne correctement et qu'aucune nouvelle erreur n'est apparue entre les versions.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison.png" alt="Comparaison du suivi du déploiement du navigateur" style="width:75%;">}}

L'onglet {{< ui >}}Issues{{< /ui >}} répertorie les différences dans les erreurs détectées pour chacune des deux versions, en mettant en évidence :
- Error Count by Version
- % of Views with Errors by Version
- Problèmes de Error Tracking

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison-error.png" alt="Erreurs de comparaison du suivi du déploiement du navigateur" style="width:75%;">}}

### Explorer les powerpacks de suivi des déploiements RUM {#explore-the-rum-deployment-tracking-powerpacks}
Vous pouvez ajouter le suivi de déploiement de vos services RUM à des dashboards en utilisant le menu des powerpacks d'un dashboard et en recherchant le powerpack {{< ui >}}Deployment Version Tracking{{< /ui >}}. Vous pouvez ensuite itérer et ajouter tout autre widget à vos dashboards pour aider vos équipes à publier de nouvelles fonctionnalités en toute sécurité.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-powerpack.png" alt="Powerpack de suivi du déploiement du navigateur" style="width:75%;">}}

{{% /tab %}}
{{% tab "RUM Mobile" %}}

### Utilisation des tags de version sur la page Application Overview {#using-version-tags-on-the-application-overview-page-1}

Une application configurée avec des tags de version comporte une section {{< ui >}}Deployment Tracking{{< /ui >}} sur la page Application Overview. La section {{< ui >}}Deployment Tracking{{< /ui >}} affiche toutes les versions de l'application et des services qui étaient actifs pendant l'intervalle de temps sélectionné.

Cela vous permet de revenir rapidement sur le déploiement d'une version candidate dès que vous détectez un problème, afin d'éviter une mauvaise expérience utilisateur. Ces graphiques prêts à l'emploi regroupent les données de toutes les versions, ce qui facilite l'identification des problèmes dans votre application avant qu'ils ne deviennent critiques.

Vous verrez :
- Average Application Start Time by Version
- Total User Sessions by Version
- Error Rate by Version

Dans le tableau situé sous ces widgets, vous verrez :
- Les noms des versions déployées pour l'application et ses services sur la période donnée.
- Number of app launches for that version
- Error Rate
- Crash Rate
- P90 Application Start Time

Ces widgets peuvent être exportés vers des dashboards et des moniteurs.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-rum-app-overview-deployment-tracking.png" alt="Suivi des déploiements mobiles dans RUM Application Overview" style="width:100%;">}}

### Comparaison de déploiement {#deployment-comparison-1}

Cliquez sur n'importe quelle ligne de version dans le tableau {{< ui >}}List of Versions{{< /ui >}} pour ouvrir une page de comparaison de versions, vous permettant de comparer deux versions du même service. Par défaut, la version sélectionnée est comparée à toutes les versions précédentes. Vous pouvez modifier la sélection pour comparer deux versions quelconques au cours des 30 derniers jours.

Similaires aux graphiques de la page {{< ui >}}Application Overview{{< /ui >}}, les graphiques {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Mobile Vitals{{< /ui >}} et {{< ui >}}Errors{{< /ui >}} présentent une vue d'ensemble du déploiement ou des pics de taux d'erreur. Sur cette page, les graphiques mettent en évidence les versions sélectionnées pour la comparaison et affichent toutes les autres versions en gris pour un contexte supplémentaire.

Lorsque vous surveillez votre mise en production, vous pouvez ainsi comparer facilement les performances des déploiements de code à celles du code déjà en production, afin de vérifier que le nouveau code fonctionne correctement et qu'aucune nouvelle erreur n'est apparue entre les versions.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison.png" alt="Comparaison du suivi du déploiement mobile" style="width:75%;">}}

L'onglet {{< ui >}}Issues{{< /ui >}} répertorie les différences dans les erreurs détectées pour chacune des deux versions, en mettant en évidence :
- Error Count by Version
- % of Views with Errors by Version
- Problèmes de Error Tracking

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison-error.png" alt="Erreurs de comparaison du suivi du déploiement mobile" style="width:75%;">}}

### Explorer les powerpacks de suivi des déploiements RUM {#explore-the-rum-deployment-tracking-powerpacks-1}
Vous pouvez ajouter le suivi du déploiement de vos services RUM à des dashboards en utilisant le menu des powerpacks d'un dashboard et en recherchant le powerpack {{< ui >}}Deployment Version Tracking{{< /ui >}}. Vous pouvez ensuite affiner vos dashboards en y ajoutant d'autres widgets pour aider vos équipes à déployer de nouvelles fonctionnalités en toute sécurité.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-powerpack.png" alt="Powerpack de suivi des déploiements Browser" style="width:75%;">}}


{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}