---
aliases:
- /fr/synthetics/cicd_integrations/gitlab
description: Configurez votre instance GitLab pour exécuter des tests de Continuous
  Testing dans vos pipelines CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: Exécuter des tests Synthetic Datadog dans vos pipelines GitLab
- link: /continuous_integration/pipelines/gitlab/
  tag: Documentation
  text: Configurer le traçage sur un pipeline GitLab
title: GitLab
---
## Présentation {#overview}

Exécutez des tests de Continuous Testing dans vos pipelines [GitLab][1], bloquez les déploiements et déclenchez des retours en arrière pour garantir que votre code est mis en production lorsque vos flux de travail métier essentiels fonctionnent comme prévu.

Pour intégrer des tests de Continuous Testing à un [pipeline GitLab][2], vous pouvez utiliser le [package npm datadog-ci][3].

## Configuration {#setup}

Pour commencer :

1. Créez un [Service Access Token][5] pour un compte de service et ajoutez-le en tant que variable `DD_ACCESS_TOKEN` masquée dans votre projet GitLab.
2. Assurez-vous que votre exécuteur GitLab dispose d'une version de Node.js >= 10.24.1 installée.

Les exemples sur cette page utilisent l'indicateur `--accessToken`, qui nécessite `datadog-ci` v5.29.0 ou une version ultérieure. Avec les versions antérieures, transmettez le jeton d'accès à la place de la clé d'application avec `--appKey`.

{{< partial name="synthetics/access-token-enforcement.html" >}}

Pour plus d'informations, consultez [CI/CD Integrations Configuration][4].

## Configuration simple {#simple-configuration}

### Exécuter des tests à l'aide d'identifiants de test {#run-tests-using-test-ids}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --public-id xtf-w5p-z5n --public-id eif-van-tu7
{{< /code-block >}}

### Exécuter des tests à l'aide de balises {#run-tests-using-tags}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests'
{{< /code-block >}}

### Exécuter des tests à l'aide de redéfinitions de variables {#run-tests-using-variable-overrides}

Si vous avez des utilisateurs de test différents ou des données spécifiques à votre environnement CI/CD, vous pouvez remplacer ces variables avec la commande `-v`. Pour plus d'informations, [consultez la commande Synthetics](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics) dans le package `datadog-ci` NPM.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests' -v PASSWORD="$PASSWORD"
{{< /code-block >}}

## Configuration avancée {#advanced-configuration}

### Exécuter des tests à l'aide d'un fichier de configuration personnalisé {#run-tests-using-a-custom-configuration-file}

Ajoutez un fichier `config.json` personnalisé à votre dépôt de pipeline et accédez-y dans votre configuration de pipeline.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --config synthetics_global.json -f synthetic_test.json
{{< /code-block >}}

### Sortie de test {#test-output}

Cet exemple démontre que le pipeline a identifié le fichier de configuration et exécute le test :

{{< img src="synthetics/cicd_integrations/gitlab/synthetic_test_run.png" alt="Un test Synthetic en cours d'exécution dans GitLab" style="width:100%;" >}}

La sortie d'un test réussi affiche les éléments suivants dans GitLab :

{{< img src="synthetics/cicd_integrations/gitlab/successful_test_run.png" alt="Résultat d'une exécution de test Synthetic réussie dans un pipeline GitLab" style="width:100%;" >}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/gitlab/
[2]: https://docs.gitlab.com/ee/ci/pipelines/
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: /fr/synthetics/cicd_integrations/configuration
[5]: /fr/account_management/service-access-tokens/