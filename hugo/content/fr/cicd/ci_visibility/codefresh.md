---
aliases:
- /fr/continuous_integration/setup_pipelines/codefresh
- /fr/continuous_integration/pipelines/codefresh/
further_reading:
- link: /continuous_integration/pipelines
  tag: Documentation
  text: Explorer les résultats et les performances de l'exécution du pipeline
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Configuration de Codefresh pour CI Visibility
---
## Présentation {#overview}

[Codefresh][1] est une plateforme d'intégration et de livraison continues conçue pour Kubernetes. Elle offre des fonctionnalités d'automatisation qui simplifient la compilation, les tests et le déploiement de vos applications.

Configurez CI Visibility pour Codefresh afin de collecter des données sur chaque étape de vos pipelines, d'analyser les goulots d'étranglement qui nuisent aux performances, de résoudre les problèmes opérationnels et de surveiller vos flux de travail de déploiement.

### Compatibilité {#compatibility}

| Pipeline Visibility | Plateforme | Définition |
|---|---|---|
| [Relances partielles][7] | Pipelines partiels | Affichez les exécutions de pipeline ayant fait l'objet d'une relance partielle. |
| [Étapes manuelles][8] | Étapes manuelles | Affichez les pipelines déclenchés manuellement. |
| [Paramètres][9] | Paramètres | Définissez des paramètres personnalisés (par exemple, des [variables Codefresh][6]) lorsqu'un pipeline est déclenché. |
| [Motifs d'échec de pipeline][10] | Motifs d'échec de pipeline | Identifiez les motifs d'échec de pipeline à partir des messages d'erreur. |
| [Filtrer les jobs CI sur le chemin critique][12] | Filtrer les jobs CI sur le chemin critique | Filtrez les résultats selon les jobs du chemin critique. |
| [Temps d'exécution][13] | Temps d'exécution  | Consultez le temps pendant lequel les pipelines ont exécuté des jobs. |

## Configurer l'intégration Datadog {#configure-the-datadog-integration}

Pour configurer l'intégration Datadog pour [Codefresh][1] :

1. Accédez à **[Account Settings > Configuration > Integrations][2]** dans Codefresh, puis cliquez sur {{< ui >}}Configure{{< /ui >}} dans la ligne Datadog.
2. Cliquez sur {{< ui >}}Add Integration{{< /ui >}}.
3. Remplissez le formulaire avec les informations suivantes :
   * {{< ui >}}Datadog site{{< /ui >}} : Sélectionnez `{{< region-param key="dd_site" code="true" >}}` dans le menu déroulant.
   * {{< ui >}}Token{{< /ui >}} : Ajoutez votre [clé d'API Datadog][3].
4. Cliquez sur {{< ui >}}Save{{< /ui >}} pour enregistrer l'intégration.

## Visualisez les données de pipeline dans Datadog {#visualize-pipeline-data-in-datadog}

Les pages [**CI Pipeline List**][4] et [**Executions**][5] sont alimentées en données une fois les pipelines terminés.

La page {{< ui >}}CI Pipeline List{{< /ui >}} affiche uniquement les données de la branche par défaut de chaque dépôt. Pour plus d'informations, consultez [Rechercher et gérer les pipelines CI][11].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://codefresh.io/
[2]: https://g.codefresh.io/account-admin/account-conf/integration/datadog
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://codefresh.io/docs/docs/codefresh-yaml/variables/#user-provided-variables
[7]: /fr/glossary/#partial-retry
[8]: /fr/glossary/#manual-step
[9]: /fr/glossary/#parameter
[10]: /fr/glossary/#pipeline-failure
[11]: /fr/continuous_integration/search/#search-for-pipelines
[12]: /fr/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[13]: /fr/glossary/#pipeline-execution-time