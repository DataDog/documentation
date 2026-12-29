---
aliases:
- /fr/tests/early_flake_detection
- /fr/tests/flaky_test_management/early_flake_detection
- /fr/tests/flaky_tests/early_flake_detection/
description: Détectez l'instabilité avant qu'elle n'affecte votre branche par défaut
  grâce à Early Flake Detection.
further_reading:
- link: /tests
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: /tests/flaky_test_management
  tag: Documentation
  text: En savoir plus sur la Gestion des tests irréguliers
- link: /pr_gates
  tag: Documentation
  text: Découvrez les PR Gates
title: Détections des premières irrégularités
---
## Présentation {#overview}

Early Flake Detection est la solution de Datadog pour l'instabilité des tests qui améliore la qualité du code en identifiant les [tests instables][1] dès le début du cycle de développement. Pour plus d'informations sur les tests instables, consultez [Flaky Test Management][2].

En exécutant plusieurs fois les tests nouvellement ajoutés, Datadog peut détecter l'instabilité avant que ces tests ne soient fusionnés dans la branche par défaut. Une étude montre que jusqu'à [75 % des tests instables][3] peuvent être identifiés avec cette approche.

Tests connus
: Le backend de Datadog stocke les tests uniques pour un service de test donné. Avant l'exécution d'une session de test, la bibliothèque Datadog récupère la liste de ces tests connus.

Détection de nouveaux tests
: Si un test ne figure pas dans la liste des tests connus, il est considéré comme **nouveau** et est automatiquement relancé jusqu'à dix fois.

Identification de l'instabilité
: L'exécution répétée d'un test permet de découvrir des problèmes tels que les conditions de concurrence, qui peuvent faire que le test réussisse ou échoue de manière intermittente. Si l'une des tentatives de test échoue, le test est automatiquement tagué comme instable.

L'exécution répétée d'un test augmente la probabilité d'exposer des conditions aléatoires provoquant l'instabilité. Early Flake Detection permet de garantir que seuls des tests stables et fiables sont intégrés à la branche par défaut :

{{< img src="continuous_integration/early_flake_detection_commit_new_test_explanation_new.png" alt="Fonctionnement d'Early Flake Detection dans vos commits" style="width:100%">}}

Vous pouvez choisir de bloquer la fusion de la branche de fonctionnalité avec un [PR Gate][4]. Pour plus d'informations, consultez la documentation [PR Gates][5].

Les nouvelles tentatives ajoutées par Early Flake Detection ne sont pas facturées en tant que spans de test. Pour plus de détails, consultez [CI/CD Optimization Billing][10].

## Exclure des tests individuels des nouvelles tentatives {#exclude-individual-tests-from-retries}

Utilisez une annotation de code pour exclure des tests individuels des nouvelles tentatives d'Early Flake Detection, d'Auto Test Retries et d'Attempt to Fix. Les tentatives explicites configurées dans le framework de test restent disponibles. Consultez [Control Test Automation with Code Annotations][11] pour obtenir des exemples et connaître les versions requises.

## Configuration {#setup}

Avant de mettre en œuvre Early Flake Detection, vous devez configurer [Test Optimization][6] pour votre environnement de développement. Si vous transmettez des données via le Datadog Agent, utilisez la version 6.40 ou 7.40, ou une version ultérieure.

### Configuration {#configuration}

Après avoir configuré votre bibliothèque Datadog pour Test Optimization, configurez Early Flake Detection dans [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7]. Vous pouvez appliquer le paramètre au niveau de l'organisation, du dépôt ou du service de test.

{{< img src="continuous_integration/early_flake_detection_test_settings-1.png" alt="Bouton d'activation d'Early Flake Detection dans CI/CD Settings." style="width:100%" >}}

1. Ouvrez [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][7].
1. Choisissez où appliquer le paramètre :
   - Sélectionnez l'onglet {{< ui >}}Organization{{< /ui >}} pour mettre à jour la valeur par défaut de l'organisation.
   - Sélectionnez l'onglet {{< ui >}}Repository-specific{{< /ui >}} pour remplacer la valeur par défaut pour un seul dépôt, ou pour appliquer une valeur différente à l'un de ses services de test.
1. Sous {{< ui >}}Prevention{{< /ui >}}, activez {{< ui >}}Early Flake Detection{{< /ui >}}.

## Compatibilité {#compatibility}
{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

`dd-trace-js>=5.23.0`

La compatibilité du framework de test est la même que celle de [Test Optimization Compatibility][1], à l'exception de `playwright`, qui n'est pris en charge qu'à partir de `>=1.38.0`.

[1]: /fr/tests/setup/javascript/?tab=cloudciprovideragentless#compatibility
{{% /tab %}}

{{% tab "Java" %}}

`dd-trace-java>=1.34.0`

La compatibilité du framework de test est la même que celle de [Test Optimization Compatibility][2], à l'exception de `Scala Weaver`.

[2]: /fr/tests/setup/java/#compatibility
{{% /tab %}}

{{% tab ".NET" %}}

`dd-trace-dotnet>=2.51.0`

{{% /tab %}}

{{% tab "Python" %}}

`dd-trace-py >= 3.0.0` (`pytest >= 7.2.0`)

{{% /tab %}}

{{% tab "Ruby" %}}

`datadog-ci-rb>=1.5.0`

{{% /tab %}}

{{% tab "Go" %}}

`ddtest >= 1.14.0`

{{% /tab %}}

{{% tab "Swift" %}}

`dd-sdk-swift-testing>=2.5.2`

{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-warning">
Les services de test comptant plus de 100 000 tests connus nécessitent une version de la bibliothèque Datadog qui prend en charge la pagination sur l'endpoint des tests connus. Les versions minimales ci-dessus couvrent la version initiale de l'EFD ; la prise en charge de la pagination est arrivée plus tard. Sans cela, la bibliothèque ne peut pas récupérer la base de référence des tests connus et Early Flake Detection ne s'exécute pas pour cette session.
</div>

Les versions suivantes de la bibliothèque Datadog ajoutent la prise en charge de la pagination sur l'endpoint des tests connus :

| Bibliothèque                | Version minimale |
| ---------------------- | --------------- |
| `dd-trace-js`          | 5.94.0          |
| `dd-trace-java`        | 1.60.0          |
| `dd-trace-dotnet`      | 3.42.0          |
| `ddtrace` (Python)     | 4.6.0           |
| `datadog-ci` (Ruby)    | 1.27.0          |
| `ddtest` (Go)          | 1.14.0          |
| `dd-sdk-swift-testing` | 2.6.7           |

## Explorer les résultats dans le Test Optimization Explorer {#explore-results-in-the-test-optimization-explorer}

Vous pouvez utiliser les facettes suivantes pour effectuer des requêtes sur les sessions qui exécutent Early Flake Detection et sur les nouveaux tests dans le [Test Optimization Explorer][8].

* **Test Session** : les sessions de test exécutant Early Flake Detection ont le tag `@test.early_flake.enabled` défini sur `true`.
* **New Tests** : les nouveaux tests ont le tag `@test.is_new` défini sur `true`, et les réexécutions de ce test ont le tag `@test.is_retry` défini sur `true`.

## Dépannage {#troubleshooting}

Si vous pensez qu'il y a des problèmes avec Early Flake Detection, ouvrez [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7], recherchez votre dépôt ou service de test, et désactivez Early Flake Detection.

### Un nouveau test n'est pas relancé {#a-new-test-is-not-being-retried}

Cela peut être dû à plusieurs raisons :

* Ce test a déjà été exécuté.
* Ce test dure plus de cinq minutes. Early Flake Detection ne s'exécute pas sur les tests trop lents, car leur réexécution pourrait entraîner des retards importants dans les pipelines CI.

Enfin, si votre service de test compte plus de 100 000 tests connus et que votre version de la bibliothèque Datadog ne prend pas en charge la pagination sur l'endpoint des tests connus, la bibliothèque ne peut pas récupérer la base de référence des tests connus et aucun test n'est identifié comme nouveau. Pour éviter cela, mettez à jour vers la dernière version du traceur.

### Un test qui n'est pas nouveau a été réexécuté {#a-test-was-retried-that-is-not-new}

Si un test n'a pas été actif pendant plus de 14 jours, il pourrait être réidentifié comme nouveau.

Si la bibliothèque Datadog ne peut pas récupérer la liste complète des tests connus, elle peut réexécuter des tests qui ne sont pas nouveaux. Il existe un mécanisme pour empêcher cette erreur de ralentir le pipeline CI, mais si cela se produit, contactez le [support Datadog][9].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/glossary/#flaky-test
[2]: /fr/tests/flaky_test_management
[3]: https://2020.splashcon.org/details/splash-2020-oopsla/78/A-Large-Scale-Longitudinal-Study-of-Flaky-Tests
[4]: /fr/pr_gates/
[5]: /fr/pr_gates/setup
[6]: /fr/tests
[7]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[8]: /fr/tests/explorer/
[9]: /fr/help/
[10]: /fr/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[11]: /fr/tests/flaky_management/code_annotations/