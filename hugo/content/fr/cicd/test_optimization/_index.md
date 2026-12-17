---
aliases:
- /fr/continuous_integration/explore_tests/
- /fr/continuous_integration/guides/test_configurations/
- /fr/continuous_integration/integrate_tests/
- /fr/continuous_integration/tests/
- /fr/tests/repositories/
- /fr/tests/search/
- /fr/tests/
cascade:
  algolia:
    rank: 70
    tags:
    - ci test
    - ci tests
    - test optimization
    - test visibility
    - failed test
    - flaky test
    - supported features
  site_support_id: test_optimization
further_reading:
- link: /monitors/types/ci/
  tag: Documentation
  text: En savoir plus sur CI Test Monitors
- link: /cicd/features/flaky_tests/
  tag: Documentation
  text: En savoir plus sur la Gestion des tests irréguliers
- link: /cicd/test_optimization/browser_tests/
  tag: Documentation
  text: Apprenez à instrumenter vos tests de navigateur avec RUM
- link: /cicd/troubleshooting/tests/
  tag: Documentation
  text: Apprenez à résoudre les problèmes liés à Test Optimization
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: Centre d'apprentissage
  text: Démarrage avec Test Optimization
- link: https://www.datadoghq.com/blog/best-practices-for-monitoring-software-testing/
  tag: Blog
  text: Bonnes pratiques pour surveiller les tests logiciels en CI/CD
title: Test Optimization dans Datadog
---
{{< callout url=# btn_hidden="true" header="Test Optimization fait partie de CI/CD Optimization">}}CI/CD Optimization combine CI Visibility et Test Optimization dans une interface unifiée. Cette page couvre Test Optimization ; pour les fonctionnalités partagées avec CI Visibility, consultez [CI/CD Optimization][1].

[1]: /fr/cicd/
{{< /callout >}}

{{< learning-center-callout header="Découvrez comment démarrer avec Test Optimization dans le Learning Center" btn_title="Inscrivez-vous maintenant" btn_url="https://learn.datadoghq.com/courses/getting-started-test-optimization">}}
  Apprenez à accélérer vos pipelines CI en configurant la surveillance des tests, en identifiant les tests instables et en utilisant Test Impact Analysis pour n'exécuter que les tests pertinents.
{{< /learning-center-callout >}}

## Présentation {#overview}

[Test Optimization][1] offre une vue centrée sur les tests pour évaluer la santé de votre CI en affichant des métriques importantes et les résultats de vos tests. Test Optimization peut vous aider à étudier les problèmes de performance et les échecs de tests les plus pertinents pour votre travail, en vous concentrant sur le code dont vous êtes responsable, plutôt que sur les pipelines qui exécutent vos tests.

## Configuration {#setup}

Sélectionnez une option pour configurer Test Optimization dans Datadog :

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="téléverser des tests JUnit vers Datadog" >}}
{{< /card-grid >}}

Si vous utilisez Bazel pour exécuter des tests Go, Java ou Python, utilisez les [règles Bazel pour Test Optimization][10] de Datadog.

En plus des tests, Test Optimization offre une visibilité sur l'ensemble de la phase de test de votre projet.

### Fonctionnalités prises en charge {#supported-features}

|                                                                                                                                                                                                                                   |   .NET    | Java/JVM&#8209;based |       Javascript       |  Python   |         Ruby          |   Swift   |     Go    |       JUnit Xml        |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:---------:|:--------------------:|:----------------------:|:---------:|:---------------------:|:---------:|:---------:|:----------------------:|
| {{< ci-details title="Horodatages et durées précis" >}}Résolution en microsecondes pour l'heure de début et la durée des tests.{{< /ci-details >}}                                                                                             | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Traces distribuées sur les tests d'intégration" >}}Les tests qui effectuent des appels vers des services externes instrumentés avec Datadog affichent la trace distribuée complète dans leurs détails de test.{{< /ci-details >}}                  | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Rapports basés sur l'Agent" >}}Possibilité de transmettre les informations sur les tests via le Datadog Agent.{{< /ci-details >}}                                                                                                  | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Rapports Agentless" >}}Possibilité de transmettre des informations sur les tests sans le Datadog Agent.{{< /ci-details >}}                                                                                                    | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="Visibilité au niveau de la collection de tests" >}}Visibilité sur l'ensemble du processus de test, y compris les sessions, les modules, les collections de tests et les tests.{{< /ci-details >}}                                                                 | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="API manuelle" >}}Possibilité de créer par programmation des événements CI Visibility pour les frameworks de test qui ne sont pas pris en charge par l'instrumentation automatique de Datadog.{{< /ci-details >}}                                | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             |            |           |                        |
| {{< ci-details title="Propriétaire du code par test" >}}Détection automatique du propriétaire d'un fichier de test basée sur le fichier CODEOWNERS.{{< /ci-details >}}                                                                                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} | {{< X >}} (partiellement)  |
| {{< ci-details title="Début/fin du code source" >}}Rapport automatique des lignes de début et de fin d'un test.{{< /ci-details >}}                                                                                                         | {{< X >}} |       {{< X >}}      | {{< X >}} (début uniquement) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} (début uniquement) |
| {{< ci-details title="Informations CI et git" >}}Collecte automatique des métadonnées de l'environnement CI et git, telles que le fournisseur CI, le SHA du commit git ou l'URL du pipeline.{{< /ci-details >}}                                                        | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="Téléversement des métadonnées Git" >}}Téléversement automatique des informations de l'arborescence git utilisées pour <a href="/tests/test_impact_analysis">Test Impact Analysis</a>.{{< /ci-details >}}                                                | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="Test Impact Analysis *" >}}Capacité à activer <a href="/tests/test_impact_analysis">Test Impact Analysis</a>, qui ignore intelligemment les tests en fonction de la couverture de code et des métadonnées git.{{< /ci-details >}} | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Prise en charge de la couverture de code" >}}Capacité à rapporter des métriques de <a href="/tests/code_coverage">couverture de code totale</a>.{{< /ci-details >}}                                                                              | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |   {{< X >}} (manuel)   |
| {{< ci-details title="Prise en charge des tests de benchmark" >}}Détection automatique des statistiques de performance des tests de benchmark.{{< /ci-details >}}                                                                                           | {{< X >}} |                      |                        | {{< X >}} |                       | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Tests paramétrés" >}}Détection automatique des tests paramétrés.{{< /ci-details >}}                                                                                                                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} |           |                        |
| {{< ci-details title="Détection précoce des tests instables *" >}}<a href="/tests/flaky_test_management/early_flake_detection">Relancer automatiquement les nouveaux tests</a> pour détecter leur instabilité.{{< /ci-details >}}                                          | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Nouvelles tentatives automatiques des tests *" >}}<a href="/tests/flaky_test_management/auto_test_retries">Relancer automatiquement les tests ayant échoué</a> jusqu'à N fois pour éviter l'échec de la compilation dû à l'instabilité des tests.{{< /ci-details >}}    | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="Rejeu des tests échoués *" >}}<a href="/tests/flaky_test_management/auto_test_retries#failed-test-replay">Accéder aux informations sur les variables locales</a> des tests échoués relancés.{{< /ci-details >}}                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        |           |                       |           |           |                        |
| {{< ci-details title="Intégration Selenium avec Real User Monitoring" >}}<a href="/tests/browser_tests">Lier automatiquement les sessions de navigateur aux cas de test</a> lors des tests d'applications instrumentées avec Real User Monitoring.{{< /ci-details >}}                            | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             |           |           |                        |

\* Cette fonctionnalité nécessite une activation explicite dans [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][2].

## Configurations par défaut {#default-configurations}

Les tests évaluent le comportement du code pour un ensemble de conditions données. Certaines de ces conditions sont liées à l'environnement dans lequel les tests sont exécutés, comme le système d'exploitation ou l'environnement d'exécution utilisé. Le même code exécuté dans des conditions différentes peut se comporter différemment ; les développeurs configurent donc généralement leurs tests pour qu'ils s'exécutent dans différents ensembles de conditions et valident que le comportement est celui attendu pour chacun d'eux. Cet ensemble spécifique de conditions est appelé une *configuration*.

Dans Test Optimization, un test avec plusieurs configurations est traité comme plusieurs tests, avec un test distinct pour chaque configuration. Dans le cas où l'une des configurations échoue mais que les autres réussissent, seule cette combinaison spécifique de test et de configuration est marquée comme échouée.

Par exemple, supposons que vous testiez un seul commit et que vous ayez un test Python qui s'exécute avec trois versions de Python différentes. Si le test échoue pour l'une de ces versions, ce test spécifique est marqué comme échoué, tandis que les autres versions sont marquées comme réussies. Si vous relancez les tests sur le même commit et que le test réussit désormais pour les trois versions de Python, le test avec la version qui avait échoué précédemment est maintenant marqué à la fois comme réussi et instable, tandis que les deux autres versions restent réussies, sans instabilité détectée.

### Attributs de configuration de test {#test-configuration-attributes}

Lorsque vous exécutez vos tests avec Test Optimization, la bibliothèque détecte et signale des informations sur l'environnement où les tests sont exécutés sous forme de tags de test. Par exemple, le nom du système d'exploitation, tel que `Windows` ou `Linux`, et l'architecture de la plateforme, telle que `arm64` ou `x86_64`, sont ajoutés en tant que tags sur chaque test. Ces valeurs sont affichées sur les pages de présentation des commits et des branches lorsqu'un test échoue ou est instable pour une configuration spécifique mais pas pour les autres.

Les tags suivants sont automatiquement collectés pour identifier les configurations de test, et certains peuvent ne s'appliquer qu'à des plateformes spécifiques :

| Nom du tag               | Description                                                     |
|------------------------|-----------------------------------------------------------------|
| `os.platform`          | Nom du système d'exploitation sur lequel les tests sont exécutés.           |
| `os.family`            | Famille du système d'exploitation sur lequel les tests sont exécutés.         |
| `os.version`           | Version du système d'exploitation sur lequel les tests sont exécutés.        |
| `os.architecture`      | Architecture du système d'exploitation sur lequel les tests sont exécutés.   |
| `runtime.name`         | Nom de l'environnement d'exécution des tests.                       |
| `runtime.version`      | Version de l'environnement d'exécution.                                  |
| `runtime.vendor`       | Fournisseur de l'environnement d'exécution dans lequel les tests sont exécutés. |
| `runtime.architecture` | Architecture de l'environnement d'exécution des tests.               |
| `device.model`         | Le modèle d'appareil exécutant les tests.                             |
| `device.name`          | Nom de l'appareil.                                             |
| `ui.appearance`        | Style de l'interface utilisateur.                                           |
| `ui.orientation`       | Orientation dans laquelle l'interface utilisateur est exécutée.                                   |
| `ui.localization`      | Langue de l'application.                                    |

### Configurations de test paramétrées {#parameterized-test-configurations}

Lorsque vous exécutez des tests paramétrés, la bibliothèque détecte et signale des informations sur les paramètres utilisés. Les paramètres font partie de la configuration des tests, de sorte que le même cas de test exécuté avec des paramètres différents est considéré comme deux tests distincts dans Test Optimization.

Si un paramètre de test est non déterministe et possède une valeur différente à chaque exécution d'un test, chaque exécution de test est considérée comme un nouveau test dans Test Optimization. Par conséquent, certaines fonctionnalités du produit peuvent ne pas fonctionner correctement pour de tels tests : historique des exécutions, détection de l'instabilité, Test Impact Analysis et autres.

Voici quelques exemples de paramètres de test non déterministes :

- date actuelle
- une valeur aléatoire
- une valeur qui dépend de l'environnement d'exécution du test (comme un chemin de fichier absolu ou le nom d'utilisateur actuel)
- une valeur qui n'a pas de représentation sous forme de chaîne déterministe (par exemple, une instance d'une classe Java dont la méthode `toString()` n'est pas redéfinie)

Évitez d'utiliser des paramètres de test non déterministes. Si cela n'est pas possible, certains frameworks de test offrent un moyen de spécifier une représentation sous forme de chaîne déterministe pour un paramètre non déterministe (comme la redéfinition du nom d'affichage du paramètre).

## Configurations personnalisées {#custom-configurations}

Il existe certaines configurations qui ne peuvent pas être directement identifiées et signalées automatiquement car elles peuvent dépendre de variables d'environnement, d'arguments d'exécution de test ou d'autres approches utilisées par les développeurs. Dans ces cas, vous devez fournir les détails de configuration à la bibliothèque afin que Test Optimization puisse les identifier correctement.

Définissez ces balises dans la variable d'environnement `DD_TAGS` en utilisant le préfixe `test.configuration`.

Par exemple, les balises de configuration de test suivantes identifient une configuration de test où le temps de réponse du disque est long et la mémoire disponible est faible :

{{< code-block lang="bash" >}}
DD_TAGS=test.configuration.disk:slow,test.configuration.memory:low
{{< /code-block >}}

Toutes les balises avec le préfixe `test.configuration` sont utilisées comme balises de configuration, en plus de celles collectées automatiquement.

Remarque : les balises `test.configuration` imbriquées, telles que `test.configuration.cpu.memory`, ne sont pas prises en charge.

Afin de filtrer en utilisant ces balises de configuration, [vous devez créer des facettes pour ces balises][3].

## Améliorer votre workflow de développement {#enhance-your-developer-workflow}

{{< whatsnext desc="Intégrez Test Optimization à des outils pour générer des rapports sur les données de Code Coverage, enrichissez les tests de navigateur avec RUM et accédez à des informations sur toutes les plateformes en simplifiant l'identification et la résolution des problèmes dans votre cycle de développement." >}}
{{< nextlink href="/tests/developer_workflows/" >}}Améliorer vos workflows de développement avec Datadog{{< /nextlink >}}
{{< nextlink href="/tests/code_coverage" >}}En savoir plus sur Code Coverage{{< /nextlink >}}
{{< nextlink href="/tests/browser_tests" >}}Instrumenter les tests de navigateur Cypress avec Browser RUM{{< /nextlink >}}
{{< nextlink href="/tests/swift_tests" >}}Tests Swift d'instruments avec RUM{{< /nextlink >}}
{{< /whatsnext >}}

## Utiliser les données des tests CI {#use-ci-tests-data}

{{% ci-information-collected %}}

Lors de la création d'un [dashboard][4] ou d'un [notebook][5], vous pouvez utiliser les données de test CI dans votre requête de recherche, ce qui met à jour les options du widget de visualisation. Pour plus d'informations, consultez les [Dashboards][6] et la [documentation sur les Notebooks][7].

## Alerter sur les données de test {#alert-on-test-data}

Lorsque vous évaluez des tests ayant échoué ou instables, ou les performances d'un test CI, vous pouvez exporter votre requête de recherche dans le [Test Optimization Explorer][8] vers un [CI Test monitor][9] en cliquant sur le bouton {{< ui >}}Export{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test/health
[2]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[3]: /fr/continuous_integration/explorer/facets/
[4]: https://app.datadoghq.com/dashboard/lists
[5]: https://app.datadoghq.com/notebook/list
[6]: /fr/dashboards
[7]: /fr/notebooks
[8]: https://app.datadoghq.com/ci/test-runs
[9]: /fr/monitors/types/ci/
[10]: /fr/tests/setup/bazel/