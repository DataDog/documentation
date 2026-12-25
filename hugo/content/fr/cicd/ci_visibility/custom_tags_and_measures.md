---
aliases:
- /fr/continuous_integration/pipelines/custom_tags_and_metrics
- /fr/continuous_integration/setup_pipelines/custom_tags_and_metrics
- /fr/continuous_integration/pipelines/custom_tags_and_measures/
further_reading:
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: Blog
  text: Configurer les alertes de pipeline avec les moniteurs Datadog CI
title: Ajout de tags et de mesures personnalisés aux traces de pipeline
---
## Présentation {#overview}

Utilisez les commandes de tags et de mesures personnalisés pour ajouter des tags textuels et numériques définis par l'utilisateur à vos traces de pipeline dans [CI Pipeline Visibility][11]. Vous pouvez utiliser le [`datadog-ci` package NPM][1] pour ajouter des tags ou des mesures personnalisés à un span de pipeline, de job, de phase ou d'étape. À partir de ces tags et mesures personnalisés, vous pouvez créer des facettes (tags à valeur textuelle) ou des mesures (tags à valeur numérique).

Vous pouvez utiliser des facettes et des mesures pour filtrer, créer des visualisations ou créer des moniteurs pour vos pipelines dans [CI Visibility Explorer][10].

### Compatibilité {#compatibility}

Les tags et mesures personnalisés fonctionnent avec les fournisseurs CI suivants :

- Buildkite
- CircleCI
- GitLab (SaaS ou auto-hébergé >= 14.1)
- GitHub (SaaS ou GitHub Enterprise Server (GHES) >= 3.5.0)
- Jenkins : pour Jenkins, suivez [ces instructions][5] pour configurer des tags personnalisés dans vos pipelines.
- Azure DevOps Pipelines

## Installer l'interface de ligne de commande Datadog CI {#install-the-datadog-ci-cli}

Installez la CLI [`datadog-ci`][1] (>=v1.15.0) globalement en utilisant `npm` :

```shell
npm install -g @datadog/datadog-ci
```

<div class="alert alert-info">Consultez <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">Plus de méthodes pour installer la CLI</a> dans le dépôt datadog-ci pour d'autres options d'installation.</div>

## Ajouter des tags aux traces de pipeline {#add-tags-to-pipeline-traces}

Des tags peuvent être ajoutés à un span de pipeline, de job, de phase ou d'étape.

Pour ce faire, exécutez la commande `tag` :

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag [--level <pipeline|job|stage|step>] [--tags <tag1>] [--tags <tag2>] ...
```

Vous devez spécifier une [clé d'API Datadog][3] valide à l'aide de la variable d'environnement `DATADOG_API_KEY` et le [site Datadog][12] à l'aide de la variable d'environnement `DATADOG_SITE`.

L'exemple suivant ajoute les tags `team` et `service` au span de pipeline.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level pipeline --tags team:backend --tags service:processor
```

L'exemple suivant ajoute le tag `go.version` au span du job actuel :

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level job --tags "go.version:`go version`"
```

Pour créer une facette à partir d'un tag, cliquez sur l'icône en forme d'engrenage à côté d'un nom de tag sur la [page Pipeline Executions][4], puis cliquez sur **Create Facet**.

{{< img src="ci/custom-tags-create-facet.mp4" alt="Création de facette pour un tag personnalisé" style="width:100%;" video="true">}}

## Ajouter des mesures aux traces de pipeline {#add-measures-to-pipeline-traces}

Pour ajouter des tags numériques à un span de pipeline, de job, de phase ou d'étape, exécutez la commande `measure` :

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure [--level <pipeline|job|stage|step>] [--measures <measure1>] [--measures <measure2>]...
```

Vous devez spécifier une [clé d'API Datadog][3] valide à l'aide de la variable d'environnement `DATADOG_API_KEY` et le [site Datadog][12] à l'aide de la variable d'environnement `DATADOG_SITE`.

L'exemple suivant ajoute les mesures `error_rate` et `size` au span de pipeline :

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level pipeline --measures "error_rate:0.56" --measures "size:2327"
```

L'exemple suivant ajoute une mesure `binary.size` au span du job en cours d'exécution :

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level job --measures "binary.size:`ls -l dst/binary | awk '{print \$5}' | tr -d '\n'`"
```

Pour créer une mesure, cliquez sur l'icône en forme d'engrenage à côté du nom d'une mesure sur la [page Pipeline Executions][4], puis cliquez sur **Create Measure**.

## Dépannage {#troubleshooting}

### Limitations {#limitations}

- Le nombre maximal de tags pouvant être ajoutés à un pipeline ou à un job est de 100.
- Le nombre maximal de mesures pouvant être ajoutées à un pipeline ou à un job est de 100.
- La longueur maximale d'un tag ou d'une mesure est de 300 caractères (clé + valeur).

### Commandes personnalisées GitHub Actions non visibles dans Datadog {#github-actions-custom-commands-not-appearing-in-datadog}

Les anciennes versions de la CLI datadog-ci peuvent nécessiter une configuration supplémentaire :

{{% collapse-content title="Pour les versions de datadog-ci antérieures à 4.1.1 dans GitHub Actions" level="h4" expanded=false %}}

Si vous utilisez `datadog-ci` dans une version comprise entre `2.29.0` et `4.1.0` et que le nom du job ne correspond pas à l'entrée définie dans le fichier de configuration du workflow (l'[ID du job][7] GitHub), la variable d'environnement `DD_GITHUB_JOB_NAME` doit être exposée et pointer vers le nom du job. Par exemple :

1. Si le nom du job est modifié à l'aide de la [propriété name][8] :
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci tag ...
    ```
2. Si la [stratégie de matrice][9] est utilisée, plusieurs noms de job sont générés par GitHub en ajoutant les valeurs de la matrice à la fin du nom du job, entre parenthèses. La variable d'environnement `DD_GITHUB_JOB_NAME` doit alors être conditionnelle aux valeurs de la matrice :

    ```yaml
    jobs:
      build:
        strategy:
          matrix:
            version: [1, 2]
            os: [linux, macos]
        env:
          DD_GITHUB_JOB_NAME: build (${{ matrix.version }}, ${{ matrix.os }})
        steps:
        - run: datadog-ci tag ...
    ```

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://github.com/datadog/datadog-ci#standalone-binary-beta
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: /fr/continuous_integration/pipelines/jenkins?tab=usingui#setting-custom-tags-for-your-pipelines
[6]: /fr/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux#add-tags-and-measures-to-github-jobs
[7]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[8]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[9]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[10]: /fr/continuous_integration/explorer
[11]: /fr/continuous_integration/pipelines/
[12]: /fr/getting_started/site/