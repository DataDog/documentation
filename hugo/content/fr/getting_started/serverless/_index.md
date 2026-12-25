---
description: Surveillez les applications serverless avec des métriques, des traces
  et des logs Lambda améliorés pour résoudre les problèmes de performance et les erreurs.
further_reading:
- link: agent/
  tag: Documentation
  text: Le Datadog Agent
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Prenez part à une session interactive pour en savoir plus sur Serverless Monitoring
title: Prise en main de Serverless Monitoring pour AWS Lambda
---
## Présentation {#overview}

_Serverless_ est un modèle où les développeurs créent et exécutent des applications et des services en utilisant un fournisseur cloud, plutôt que de gérer eux-mêmes l'infrastructure. Datadog [Serverless Monitoring][1] collecte des métriques, des logs et des traces depuis votre infrastructure serverless, vous permettant de surveiller la santé et les performances de votre application.

Ce guide utilise une [application exemple][2] serverless que vous pouvez lancer en utilisant un langage de programmation et un outil d'infrastructure en tant que code (IaC) que vous connaissez. Cette application dispose de Serverless Monitoring préconfiguré. Suivez ce guide pour voir comment résoudre un problème dans votre application exemple et quel type de visibilité Serverless Monitoring peut vous offrir.

### Déployer l'application exemple {#deploy-the-sample-app}

1. Clonez le dépôt de l'[application exemple][3] sur votre machine locale.
2. Choisissez un runtime et un outil IaC de votre choix et suivez le lien vers les instructions de déploiement spécifiques
3. Trouvez votre [clé d'API Datadog][4] et votre [site Datadog][5] ({{< region-param key="dd_site" code="true" >}}). Vous en aurez besoin pour l'étape suivante.
4. Suivez les instructions spécifiques au runtime et à l'outil IaC pour déployer l'application exemple.
5. Une fois le déploiement terminé, vous pouvez soit utiliser la collection Postman à la racine du dépôt, soit exécuter le [test de charge][6].

Vous pouvez [voir les fonctions de votre application exemple dans Serverless View][7].

{{< img src="getting_started/serverless/serverless_view_2024_2.png" alt="Serverless Monitoring : Serverless View, une page d'exploration" style="width:80%;">}}

## Serverless View {#serverless-view}

La page Serverless View affiche la télémétrie de toutes les ressources serverless dans votre environnement AWS. Vous pouvez utiliser cette page comme point de départ pour surveiller, déboguer et optimiser vos applications.

La page Serverless View regroupe vos ressources par `SERVICE_NAME`. Si vous avez appelé vos fonctions au moins une fois, vous verrez un groupe de services distinct pour chacun des services backend individuels.

{{< img src="getting_started/serverless/functions_view_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

### Serverless Insights {#serverless-insights}
Dans Serverless View, la colonne la plus à droite est intitulée {{< ui >}}Insights{{< /ui >}}. Datadog met automatiquement en évidence les problèmes potentiels dans vos applications serverless, tels qu'un [taux d'erreur élevé][8] et une [durée élevée][9] ; ces problèmes apparaissent dans la colonne {{< ui >}}Insights{{< /ui >}}.

Pour votre exemple d'application serverless, Datadog a probablement détecté un [démarrage à froid][10]. Les démarrages à froid se produisent lorsque votre application serverless reçoit une augmentation soudaine du trafic. Cela peut se produire si la fonction recevait auparavant un nombre relativement constant de requêtes et a soudainement commencé à en recevoir davantage — ou, comme dans ce cas, lorsque la fonction était précédemment inactive et a été appelée pour la première fois.

## Examiner les erreurs {#investigate-errors}

L'exemple d'application génère périodiquement des erreurs et présente un temps de réponse lent. Cela provoque des délais d'attente Lambda dans le service de tarification des produits.

{{< img src="getting_started/serverless/dd_serverless_view_error_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

Remarquez que les deux services sous `product-pricing-service` présentent des erreurs. La section {{< ui >}}Issues & Insights{{< /ui >}} en haut identifie également que l'un de vos services rencontre des problèmes de délais d'attente.

{{< img src="getting_started/serverless/insights_and_issues.png" alt="Vue des insights et des problèmes dans Serverless View" style="width:80%;">}}

## Détails de la fonction {#function-details}
Cliquez sur votre fonction pour voir plus de détails concernant les invocations et les déploiements récents.

{{< img src="getting_started/serverless/details_error_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

La vue détaillée, comme illustré ci-dessus, contient trois graphiques. Vous pouvez les configurer pour afficher n'importe quelle métrique disponible ; par défaut, ils affichent trois [métriques Lambda améliorées][11] : invocations, erreurs et durée. 

Datadog génère des métriques Lambda améliorées prêtes à l'emploi avec une faible latence, une granularité de quelques secondes et des métadonnées détaillées pour les démarrages à froid et les tags personnalisés. Vous pouvez également consulter le [dashboard des métriques Lambda améliorées][12] par défaut.


### Invocations {#invocations}
L'onglet {{< ui >}}Invocations{{< /ui >}} affiche les dernières invocations de votre fonction. 

Chaque invocation est associée à une trace. Cliquez sur {{< ui >}}Open Trace{{< /ui >}} pour voir la trace de chaque invocation :

{{< img src="getting_started/serverless/dd_flame_graph_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

L'onglet {{< ui >}}Flame Chart{{< /ui >}} montre exactement ce qui s'est passé au cours de cette invocation, notamment les services qui ont représenté la plus grande part du temps d'exécution total. Le graphique en flammes affiche la requête au fur et à mesure qu'elle transite d'APIGateway vers votre `create-product-function`. 

Si vous effectuez un zoom arrière, vous verrez également la trace complète de bout en bout à travers tous les services en aval.

{{< img src="getting_started/serverless/trace_map_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

L'onglet {{< ui >}}Trace Map{{< /ui >}} visualise le flux de vos services et la manière dont ils se connectent les uns aux autres.

Si vous consultez une trace avec une erreur, la moitié inférieure de la vue détaillée de la trace affiche les détails :

```
Error: Failure generating prices
  at PricingService.calculate (/var/task/index.js:94382:13)
  at ProductUpdatedEventHandler.handle (/var/task/index.js:95826:51)
  at handler (/var/task/index.js:95854:34)
```

En dessous, vous pouvez également examiner les charges utiles de requête et de réponse de votre Lambda. Datadog collecte les charges utiles d'événement pour chaque invocation Lambda.

### Logs {#logs}

Les logs de l'application exemple serverless sont activés par défaut. Vous pouvez voir les logs de chaque fonction sous son onglet {{< ui >}}Logs{{< /ui >}}. 

{{< img src="getting_started/serverless/dd_logs_view_2.png" alt="Gros plan sur deux fonctions" style="width:80%;">}}

Vous pouvez filtrer ces logs pour ne voir que les erreurs, ou les afficher dans le [Log Explorer][13].


[1]: /fr/serverless
[2]: https://github.com/DataDog/serverless-sample-app
[3]: https://github.com/DataDog/serverless-sample-app?tab=readme-ov-file#implementations
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://docs.datadoghq.com/fr/getting_started/site
[6]: https://github.com/DataDog/serverless-sample-app/tree/main?tab=readme-ov-file#load-tests
[7]: https://app.datadoghq.com/functions?cloud=aws&text_search=product
[8]: https://docs.datadoghq.com/fr/serverless/guide/insights/#high-errors
[9]: https://docs.datadoghq.com/fr/serverless/guide/insights/#high-duration
[10]: https://docs.datadoghq.com/fr/serverless/guide/insights/#cold-starts
[11]: https://docs.datadoghq.com/fr/serverless/enhanced_lambda_metrics
[12]: https://app.datadoghq.com/screen/integration/30306?_gl=1*19700i3*_ga*OTk0Mjg4Njg4LjE2NDIwOTM2OTY.*_ga_KN80RDFSQK*MTY0OTI3NzAyMC4xNTAuMS4xNjQ5MjgzMjI1LjA.
[13]: https://docs.datadoghq.com/fr/logs/explorer/