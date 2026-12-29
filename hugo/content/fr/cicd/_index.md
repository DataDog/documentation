---
aliases:
- /fr/continuous_integration/cicd_optimization/
cascade:
  site_support_id: cicd_optimization
description: Surveillez, dépannez et optimisez vos pipelines CI/CD et vos collections
  de tests dans Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: Blog
  text: Livrez plus rapidement, améliorez la fiabilité et contrôlez les coûts de la
    CI avec Datadog CI/CD Optimization
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: Notes de version
  text: Découvrez les dernières versions de Software Delivery ! (Connexion à l'application
    requise)
title: Optimisation CI/CD
---
CI/CD Optimization combine les expériences CI Visibility et Test Optimization de Datadog dans une interface unifiée. Elle offre un emplacement unique pour comprendre, surveiller et améliorer l'ensemble de votre écosystème CI/CD, des exécutions de pipelines aux exécutions de tests individuelles.

<div class="alert alert-info">Vous pouvez revenir à l'interface précédente en cliquant sur {{< ui >}}Switch Back{{< /ui >}} en haut de n'importe quelle page de CI/CD Optimization. Pour réactiver la nouvelle expérience, cliquez sur {{< ui >}}Try It Now{{< /ui >}}.</div>

## Expérience CI/CD unifiée {#unified-cicd-experience}

Cette section présente les principales fonctionnalités de CI/CD Optimization, qui conservent les fonctions essentielles de CI Visibility et de Test Optimization.

### CI/CD Overview {#cicd-overview}

Explorez les métriques clés de fiabilité et de performance CI sur la page CI/CD {{< ui >}}Overview{{< /ui >}}. Le dashboard inclut des widgets pour suivre leur évolution dans le temps, des suggestions pour les améliorer et une vue d'ensemble du statut de vos monitors.

{{< img src="cicd_optimization/cicd_overview.png" alt="Dashboard CI/CD Overview" style="width:100%;" >}}

### Unified explorer {#unified-explorer}

Parcourez les exécutions de pipelines et de tests dans une vue unique, dans [CI/CD {{< ui >}}Explorer{{< /ui >}}][1]. Basculez entre les pipelines et les tests, et recherchez, filtrez et analysez chaque type de données. Affinez les résultats par niveaux d'agrégation spécifiques :

- **Pipelines** : Pipeline, Phase, Job, Étape ou Commande
- **Tests** : Session, Module, Collection ou Test

{{< img src="cicd_optimization/explorer-2.png" alt="Explorer unifié avec bascule pour les données de pipeline et de test" style="width:100%;" >}}

### Flaky Management {#flaky-management}

Obtenez une vue d'ensemble de l'instabilité dans vos dépôts dans [{{< ui >}}Flaky Management Overview{{< /ui >}}][2]. Cette page fournit des graphiques de tendance, des suggestions de priorisation et des outils pour valider votre configuration.

{{< img src="cicd_optimization/flaky_overview-2.png" alt="Vue d'ensemble de la gestion des tests instables avec graphiques de tendance et suggestions de priorisation" style="width:100%;" >}}

Suivez et corrigez les tests instables directement depuis {{< ui >}}Flaky Management Explorer{{< /ui >}}. Vous pouvez visualiser les tendances des tests instables, identifier les tests problématiques et prendre des mesures pour améliorer la fiabilité des tests.

{{< img src="cicd_optimization/flaky_management-2.png" alt="Interface de gestion des tests instables montrant les tendances et les actions liées aux tests instables" style="width:100%;" >}}

### Flux de configuration continue {#continuous-setup-flow}

Configurez CI/CD Optimization pour un dépôt en un seul processus continu et guidé. Après avoir [connecté votre fournisseur CI][3] à Datadog, passez directement à l'étape suivante pour [configurer la collection de tests][4] que vous souhaitez surveiller.

{{< img src="cicd_optimization/setup_flow.png" alt="Flux de configuration continue pour le fournisseur CI et la collection de tests" style="width:90%;" >}}

## Démarrer avec CI/CD Optimization {#get-started-with-cicd-optimization}

{{< whatsnext desc="Démarrez avec CI/CD Optimization :" >}}
    {{< nextlink href="/continuous_integration/" >}}CI Visibility{{< /nextlink >}}
    {{< nextlink href="/tests/" >}}Test Optimization{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/explorer/" >}}Explorer{{< /nextlink >}}
    {{< nextlink href="/cicd/features/" >}}Fonctionnalités{{< /nextlink >}}
    {{< nextlink href="/monitors/types/ci/?tab=pipelines" >}}Monitors{{< /nextlink >}}
    {{< nextlink href="/cicd/guides/" >}}Guides{{< /nextlink >}}
    {{< nextlink href="/cicd/troubleshooting/" >}}Dépannage{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/explorer/
[2]: /fr/tests/flaky_management/
[3]: /fr/continuous_integration/#set-up-ci-visibility
[4]: /fr/tests/setup/