---
aliases:
- /fr/tests/setup/bazel/
description: Configurez Test Optimization pour les cibles de test Bazel avec les règles
  Bazel officielles de Datadog.
further_reading:
- link: /tests/setup/
  tag: Documentation
  text: Configurer Test Optimization
- link: /tests/explorer/
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Configurer Test Optimization avec Bazel
---
Datadog fournit des règles Bazel officielles pour Test Optimization. Utilisez ces règles pour configurer les cibles de test Bazel. Les règles lisent les métadonnées de Test Optimization, écrivent des fichiers de charge utile locaux pendant l'exécution des tests et envoient les résultats des tests à Datadog une fois les tests Bazel terminés. Consultez toutes les règles dans le [`DataDog/rules_test_optimization`dépôt](https://github.com/DataDog/rules_test_optimization).

L'intégration Bazel récupère les métadonnées Datadog en dehors de l'exécution des tests. Pendant la résolution du module ou du dépôt, Bazel récupère les métadonnées de Test Optimization depuis Datadog et les expose via un dépôt généré. Pendant l'exécution des tests, des macros spécifiques au langage transmettent l'emplacement des métadonnées au processus de test et configurent les charges utiles pour qu'elles soient écrites sous `TEST_UNDECLARED_OUTPUTS_DIR`. Une fois les tests terminés, exécutez les cibles doctor et uploader avec `bazel run`.

[Test Impact Analysis][1] et la [configuration automatique de la couverture][5] ne sont pas pris en charge pour Bazel.

## Pages de configuration du langage {#language-setup-pages}

Utilisez la page de configuration spécifique au langage pour vos cibles de test Bazel :

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/bazel/go/" src="integrations_logos/golang-avatar.png" alt="Go" >}}
  {{< image-card href="/tests/setup/bazel/java/" src="integrations_logos/java_avatar.svg" alt="Java" >}}
  {{< image-card href="/tests/setup/bazel/python/" src="integrations_logos/python_avatar.svg" alt="Python" >}}
{{< /card-grid >}}

## Compatibilité {#compatibility}

Cette section comprend des pages de configuration pour les cibles de test des langages suivants :

| Langage | Macro Bazel | Remarques |
|---|---|---|
| Java | `dd_topt_java_test` | Nécessite une étiquette JAR `dd-java-agent`. Consultez la [compatibilité Java][2]. |
| Python | `dd_topt_py_test` | Prend en charge le lanceur `pytest` géré et les wrappers pytest appartenant au dépôt. Consultez la [compatibilité Python][3]. |
| Go | `dd_topt_go_test` | Construit chaque test avec un SDK Go qui `ddtest instrument` prépare. Consultez la [compatibilité Go][4]. |

Utilisez la version `datadog-rules-test-optimization` et la référence figée indiquées sur chaque page de configuration de langage.

## Comment fonctionne le flux de configuration Bazel {#how-the-bazel-setup-flow-works}

Pour des guides de configuration détaillés, consultez les [pages de configuration spécifiques au langage](#language-setup-pages). Dans les grandes lignes, la configuration Bazel comporte quatre parties :

1. Ajoutez le module `datadog-rules-test-optimization` et le module compagnon pour votre langage à `MODULE.bazel`.
1. Configurez un dépôt de synchronisation avec le nom de votre service Datadog, ainsi que le nom et la version de votre environnement d'exécution.
1. Remplacez la règle de test du langage par la macro Bazel Datadog pour chaque cible de test instrumentée.
1. Exécutez les tests, validez les charges utiles locales avec la cible doctor, validez l'enrichissement avec l'exécution à sec de l'uploader, puis envoyez les charges utiles.

Pour l'exécution à distance, configurez Bazel pour télécharger les sorties de test localement :

```text
test:test-optimization --remote_download_outputs=all
```

Sans répertoires `test.outputs` locaux, le doctor et l'uploader ne peuvent pas inspecter les fichiers de charge utile après `bazel test`.

## Envoyer les charges utiles {#upload-payloads}

Exécutez le flux d'envoi une fois vos tests Bazel terminés. Remplacez `//tools/test_optimization` par le package où vous avez déclaré les cibles doctor et uploader :

```bash
bazel test --config=test-optimization //...
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

Ne transmettez pas `DD_API_KEY`, `DD_SITE`, `DD_GIT_*` ou les variables de l'endpoint d'envoi via `--test_env`. Transférez les métadonnées de synchronisation avec `--repo_env` et ne transmettez les identifiants d'envoi qu'à l'environnement d'exécution de l'uploader.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/test_impact_analysis/
[2]: /fr/tests/setup/bazel/java/#compatibility
[3]: /fr/tests/setup/bazel/python/#compatibility
[4]: /fr/tests/setup/bazel/go/#compatibility
[5]: /fr/code_coverage/configuration/