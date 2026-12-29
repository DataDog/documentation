---
aliases:
- /fr/tests/test_health/
description: Mesurez l'impact des tests instables et la façon dont Test Optimization
  améliore l'utilisation de la CI.
further_reading:
- link: tests/flaky_test_management
  tag: Documentation
  text: En savoir plus sur la gestion des tests instables
- link: tests/flaky_test_management/auto_test_retries
  tag: Documentation
  text: En savoir plus sur Auto Test Retries.
- link: tests/test_impact_analysis
  tag: Documentation
  text: En savoir plus sur Test Impact Analysis
- link: tests/flaky_test_management/early_flake_detection
  tag: Documentation
  text: En savoir plus sur Early Flake Detection.
- link: pr_gates
  tag: Documentation
  text: Découvrez les PR Gates
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: Centre d'apprentissage
  text: Démarrage avec Test Optimization
title: Santé des tests
---
## Présentation {#overview}

Le dashboard [Test Health][5] fournit des analyses pour aider les équipes à gérer et à optimiser leurs tests en CI. Cela inclut des sections montrant l'impact actuel de l'instabilité des tests et la façon dont Test Optimization atténue ces problèmes. 

Le dashboard fournit également des [recommandations Test Health](#test-health-recommendations) pour suggérer des fonctionnalités et des stratégies Datadog spécifiques que vous pouvez activer afin de réduire les échecs dus aux tests instables et de récupérer du temps de CI.

Si vous avez activé [CI Visibility][7] dans vos dépôts, les données affichées dans le dashboard Test Health sont corrélées avec vos données CI Visibility. Cela permet d'obtenir des informations approfondies sur la relation entre les performances des tests et la santé globale de la CI.

{{< img src="tests/test-health-2.png" alt="Dashboard Test Health" style="width:100%;" >}}

## Métriques récapitulatives {#summary-metrics}

En fonction de la période et des filtres appliqués, le dashboard met en évidence les métriques clés suivantes :

- [{{< ui >}}Pipelines Failed{{< /ui >}}](#pipelines-failed) : Somme totale des pipelines ayant échoué en raison de tests instables
- [{{< ui >}}Time Wasted in CI{{< /ui >}}](#time-wasted-in-ci) : Temps total passé en CI en raison de tests instables
- [{{< ui >}}Pipelines Saved{{< /ui >}}](#pipelines-saved) : Nombre de pipelines dont l'échec a été évité grâce à Auto Test Retries
- [{{< ui >}}Time Saved in CI{{< /ui >}}](#time-saved-in-ci) : Temps économisé grâce à Test Impact Analysis et Auto Test Retries

### Pipelines ayant échoué {#pipelines-failed}

Ce tableau fournit des détails sur les exécutions de pipelines, les échecs et leur impact sur l'expérience des développeurs. 

| Métrique | Description |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}}    | Nombre d'exécutions de pipelines avec une ou plusieurs sessions de test. |
| {{< ui >}}Failures Due to Flaky Tests{{< /ui >}}       | Nombre d'exécutions de pipelines ayant échoué uniquement en raison de tests instables. Tous les tests ayant échoué possèdent une ou plusieurs des balises suivantes : `@test.is_known_flaky` ou `@test.is_new_flaky`. |
| {{< ui >}}Failures Due to Non-Flaky Tests{{< /ui >}}   | Nombre d'exécutions de pipeline ayant échoué en raison de tests sans aucune instabilité. Aucun des tests ayant échoué ne possède l'une des balises suivantes : `@test.is_known_flaky`, `@test.is_new_flaky` et `@test.is_flaky`. |
| {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} | Ratio des échecs de tests instables par rapport aux échecs de tests stables. Lorsque les pipelines échouent en raison de tests, à quelle fréquence s'agit-il d'un test instable ? Un ratio plus élevé d'échecs de tests instables érode la confiance dans les résultats des tests. Les développeurs peuvent cesser de prêter attention aux tests qui échouent, supposer qu'il s'agit de tests instables et réessayer manuellement. |

**Note** : Si [CI Visibility][7] est activé, un test ayant échoué n'est comptabilisé dans ces métriques que si le job où le test a été exécuté a échoué (et non l'ensemble du pipeline).

### Temps perdu en CI {#time-wasted-in-ci}

Ce tableau fournit des détails sur le temps de test, le temps perdu en raison d'échecs et l'impact sur l'expérience des développeurs.

| Métrique | Description |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}               | Somme de la durée de toutes les sessions de test. |
| {{< ui >}}Time Lost Due to Flaky Tests{{< /ui >}}     | Durée totale des sessions de test ayant échoué uniquement en raison de tests instables. Tous les tests ayant échoué possèdent une ou plusieurs des balises suivantes : `@test.is_known_flaky`, `@test.is_new_flaky` ou `@test.is_flaky`. |
| {{< ui >}}Time Lost Due to Non-Flaky Tests{{< /ui >}} | Durée totale des sessions de test ayant échoué en raison de tests sans aucune instabilité. Tous les tests ayant échoué ne possèdent aucune des balises suivantes : `@test.is_known_flaky`, `@test.is_new_flaky` et `@test.is_flaky`. |
| {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} | Ratio du temps perdu dû aux échecs de tests instables par rapport aux échecs de tests stables. Lorsque vous perdez du temps en raison de tests, quelle part est due à des tests instables ? Un ratio plus élevé de temps perdu dû à des échecs de tests instables entraîne la frustration des développeurs. |

**Note** : Si [CI Visibility][7] est activé, la durée est basée sur la durée du job, et non sur celle de la session de test. De plus, seuls les jobs avec des sessions de test sont pris en compte pour les métriques.

### Pipelines sauvés {#pipelines-saved}

Ce tableau indique combien de pipelines ont échappé à un échec grâce à [Auto Test Retries][1]. 

<div class="alert alert-info">Ces métriques incluent les sessions de test dans lesquelles un test instable a échoué, puis a été automatiquement relancé et a réussi. Les versions plus récentes des bibliothèques de test fournissent des résultats plus précis, car elles incluent une télémétrie plus précise concernant les relances de test.</div>

| Métrique | Description |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}} | Nombre d'exécutions de pipeline avec une ou plusieurs sessions de test. |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}     | Nombre de pipelines CI avec des sessions de test réussies contenant des tests avec `@test.is_retry:true` et `@test.is_new:false`. |

**Note** : Si [CI Visibility][7] est activé, un test réussi n'est comptabilisé dans ces métriques que si le job où le test a été exécuté a réussi (et non l'ensemble du pipeline).

### Temps gagné en CI {#time-saved-in-ci}

Ce tableau indique le temps d'utilisation CI économisé par [Test Impact Analysis][4] et [Auto Test Retries][1].

| Métrique | Description |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}            | Somme de la durée de toutes les sessions de test. |
| {{< ui >}}Total Time Saved{{< /ui >}}              | Somme du temps gagné par Test Impact Analysis et Auto Test Retries. {{< ui >}}% of Testing Time{{< /ui >}} est le pourcentage de temps gagné par rapport au temps total de test. Le temps total gagné peut dépasser le temps total de test si vous évitez un grand nombre de relances inutiles de pipelines et de jobs. |
| {{< ui >}}Saved by Test Impact Analysis{{< /ui >}} | Durée totale indiquée par `@test_session.itr.time_saved`. |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}    | Durée totale des sessions de test réussies dans lesquelles certains tests ont initialement échoué mais ont ensuite réussi grâce à Auto Test Retries. Ces tests sont marqués avec `@test.is_retry:true` et `@test.is_new:false`. |

**Note** : Si [CI Visibility][7] est activé, la durée est basée sur la durée du job, et non sur celle de la session de test. De plus, seuls les jobs réussis avec des sessions de test sont pris en compte pour les métriques.

## Cas d'utilisation {#use-cases}

### Améliorer l'expérience des développeurs {#enhance-developer-experience}
Utilisez {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} et {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} pour identifier la fréquence à laquelle les tests instables provoquent des échecs et gaspillent du temps de CI. 

Ces fonctionnalités de Test Optimization améliorent l'expérience des développeurs en réduisant les échecs de test et le temps perdu :
- **[Auto Test Retries][1]** réduit la probabilité qu'un test instable fasse échouer un pipeline. Cela inclut vos tests instables connus et les tests instables qui n'ont pas encore été identifiés. Cela donne également aux développeurs confiance dans les résultats des tests lorsqu'un test est réellement défectueux, car il aura échoué à toutes les tentatives.
- **[Early Flake Detection][2]**, combiné avec **[Quality Gates][3]**, empêche les nouveaux tests instables d'entrer dans votre branche par défaut.
- **[Test Impact Analysis][4]** minimise l'exécution des tests instables, en ne lançant que les tests pertinents basés sur la couverture de code. Ignorer les tests non pertinents raccourcit également la boucle de rétroaction pour les développeurs. 

### Optimiser l'efficacité du pipeline et réduire les coûts {#maximize-pipeline-efficiency-and-reduce-costs}
Les suites de tests longues ralentissent les boucles de rétroaction pour les développeurs, et l'exécution de tests non pertinents entraîne des coûts inutiles. 

Ces fonctionnalités de Test Optimization vous aident à économiser du temps et à réduire les coûts de CI :
- **[Auto Test Retries][1]** : Si un seul test instable échoue pendant votre session, toute la durée du job CI est perdue. Auto Test Retries permettent de réexécuter les tests instables, augmentant ainsi leurs chances de réussir.
- **[Test Impact Analysis][4]** : En exécutant uniquement les tests pertinents pour vos modifications de code, vous réduisez la durée globale de la session de test. Cela empêche également les pipelines d'échouer en raison de tests instables non liés si vous les ignorez.

## Recommandations Test Health {#test-health-recommendations}

Le dashboard Test Health fournit des suggestions fondées sur des données et propres au dépôt pour améliorer la fiabilité et l'efficacité de vos tests. Sélectionnez un dépôt accompagné d'une icône d'ampoule pour voir les fonctionnalités recommandées, et utilisez les commutateurs pour activer les fonctionnalités directement depuis le dashboard.

{{< img src="tests/test-health-recommendations.png" alt="Panneau latéral des recommandations ouvert sur le dashboard Test Health" style="width:100%;" >}}

Chaque recommandation estime dans quelle mesure vous pouvez réduire les échecs de tests et le temps de CI en activant une fonctionnalité spécifique de Test Optimization. Les recommandations peuvent inclure les éléments suivants :

- **[Auto Test Retries][1]** : relancez les tests en échec pour éviter que votre build n'échoue en raison de tests instables.
- **[Test Impact Analysis][4]** : sélectionnez et exécutez automatiquement uniquement les tests pertinents pour un commit donné en fonction du code modifié.

Le dashboard ne recommande que les fonctionnalités disponibles dans un dépôt donné, en fonction des langages de programmation et des frameworks de test [pris en charge][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/flaky_test_management/auto_test_retries/
[2]: /fr/tests/flaky_test_management/early_flake_detection/
[3]: /fr/pr_gates/
[4]: /fr/tests/test_impact_analysis/
[5]: https://app.datadoghq.com/ci/test/health
[6]: /fr/tests/#supported-features
[7]: /fr/continuous_integration/