---
aliases:
- /fr/continuous_integration/guides/track_reusable_workflows/
description: Apprenez à utiliser des tags personnalisés pour suivre les versions et
  les références des workflows réutilisables GitHub utilisés dans votre organisation.
further_reading:
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: Documentation
  text: Ajout de tags et de mesures personnalisés aux traces de pipeline
- link: /continuous_integration/pipelines/github/
  tag: Documentation
  text: Configurer CI Visibility pour GitHub Actions
- link: /continuous_integration/explorer/
  tag: Documentation
  text: CI Visibility Explorer
- link: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
  tag: Externe
  text: Documentation GitHub sur les workflows réutilisables
title: Suivre l'utilisation des workflows réutilisables GitHub avec des tags personnalisés
---
## Présentation {#overview}

Les [workflows réutilisables GitHub][1] permettent aux organisations de centraliser la logique CI/CD dans des fichiers de workflow partagés qui sont appelés depuis d'autres dépôts. À mesure que l'utilisation augmente, il devient difficile de suivre quels dépôts utilisent des versions spécifiques d'un workflow réutilisable, ou quand les appelants sont épinglés à des références obsolètes.

CI Visibility n'extrait pas automatiquement les métadonnées des workflows réutilisables (telles que la version, la référence ou le dépôt source). Cependant, vous pouvez utiliser des [tags personnalisés][2] pour associer ces informations à vos spans de pipeline et de job, ce qui vous permet de créer des dashboards, des moniteurs et des requêtes pour suivre l'utilisation des workflows réutilisables dans votre organisation.

## Prérequis {#prerequisites}

- [CI Visibility for GitHub Actions][3] est configuré et envoie des données de pipeline à Datadog.
- La [`datadog-ci` CLI][4] (>=v1.15.0) est disponible dans vos workflows. Vous pouvez l'installer en tant qu'étape ou utiliser `npx`.
- Une [clé d'API Datadog][5] valide est stockée en tant que secret GitHub Actions (par exemple, `DD_API_KEY`).

## Ajouter des tags de workflow réutilisable depuis le workflow appelé {#add-reusable-workflow-tags-from-the-called-workflow}

Le moyen le plus fiable de taguer les métadonnées d'un workflow réutilisable consiste à ajouter une étape de taguage _à l'intérieur du workflow réutilisable lui-même_, afin que chaque appelant reçoive automatiquement les tags.

Le [`job` contexte][6] GitHub Actions expose l'identité du fichier de workflow qui définit le job actuel. Lorsque l'étape s'exécute dans un workflow réutilisable, ces propriétés correspondent au workflow _appelé_. (Le contexte `github.workflow_ref`, en revanche, correspond à la référence du workflow _appelant_.) Vous pouvez les lire directement depuis le contexte :

**Workflow réutilisable :**

```yaml
# my-org/shared-workflows/.github/workflows/build.yml
name: Shared Build Workflow

on:
  workflow_call:
    inputs:
      build-target:
        required: true
        type: string
    secrets:
      DD_API_KEY:
        required: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Tag reusable workflow metadata in CI Visibility
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.ref:${{ job.workflow_ref }}" \
            --tags "reusable_workflow.sha:${{ job.workflow_sha }}" \
            --tags "reusable_workflow.repo:${{ job.workflow_repository }}" \
            --tags "reusable_workflow.file_path:${{ job.workflow_file_path }}" \
            --tags "reusable_workflow.caller_repo:${{ github.repository }}"

      - name: Build
        run: echo "Building ${{ inputs.build-target }}"
```

**Workflow appelant :**

```yaml
# In a caller repository's workflow
name: CI

on: [push]

jobs:
  call-shared-build:
    uses: my-org/shared-workflows/.github/workflows/build.yml@v2.1.0
    with:
      build-target: production
    secrets:
      DD_API_KEY: ${{ secrets.DD_API_KEY }}
```

Cela génère les tags suivants sur le span du job :

| Tag | Exemple de valeur | Description |
|-----|--------------|-------------|
| `reusable_workflow.ref` | `my-org/shared-workflows/.github/workflows/build.yml@refs/tags/v2.1.0` | La référence complète du fichier de workflow appelé, incluant le dépôt, le chemin et la référence Git. |
| `reusable_workflow.sha` | `a1b2c3d4e5f67890abcdef1234567890abcdef12` | Le SHA de commit du fichier de workflow appelé. |
| `reusable_workflow.repo` | `my-org/shared-workflows` | Le `owner/repo` du dépôt contenant le workflow appelé. |
| `reusable_workflow.file_path` | `.github/workflows/build.yml` | Le chemin vers le fichier de workflow appelé, relatif à la racine de son dépôt. |
| `reusable_workflow.caller_repo` | `my-org/frontend-app` | Le dépôt qui a appelé le workflow réutilisable. |

{{< img src="ci/guides/track_reusable_workflows/reusable_workflow_tags.jpg" alt="Tags personnalisés de workflow réutilisable sur un span de job dans CI Visibility" style="width:80%;" >}}

**Remarque** : les propriétés de contexte `job.workflow_*` nécessitent le runner GitHub Actions v2.334.0 ou une version ultérieure. Pour les runners auto-hébergés sur des versions antérieures, consultez [Utiliser l'API REST comme solution de secours](#use-the-rest-api-as-a-fallback).

### Utiliser l'API REST comme solution de secours {#use-the-rest-api-as-a-fallback}

Si vos runners auto-hébergés utilisent une version antérieure à la v2.334.0, interrogez l'[API REST GitHub Actions][8] depuis le workflow pour rechercher le `referenced_workflows` de l'exécution actuelle :

```yaml
      - name: Tag reusable workflow metadata in CI Visibility
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
          GH_TOKEN: ${{ github.token }}
        run: |
          # Look up the reusable workflow ref from the GitHub API
          WORKFLOW_REF=$(gh api repos/${{ github.repository }}/actions/runs/${{ github.run_id }} \
            --jq '.referenced_workflows[0] | "\(.path)@\(.ref)"')

          # Extract the version or branch ref (the part after '@')
          WORKFLOW_VERSION="${WORKFLOW_REF##*@}"

          # Extract the workflow path (the part before '@')
          WORKFLOW_PATH="${WORKFLOW_REF%%@*}"

          # Extract the source repository
          WORKFLOW_REPO="${WORKFLOW_PATH%%/.github/*}"

          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.ref:${WORKFLOW_VERSION}" \
            --tags "reusable_workflow.path:${WORKFLOW_PATH}" \
            --tags "reusable_workflow.repo:${WORKFLOW_REPO}" \
            --tags "reusable_workflow.caller_repo:${{ github.repository }}"
```

## Ajouter des tags de workflow réutilisable depuis le workflow appelant {#add-reusable-workflow-tags-from-the-caller-workflow}

Si vous ne pouvez pas modifier le workflow partagé, vous pouvez taguer les métadonnées à partir d'un job distinct dans le workflow _appelant_. Dans ce cas, les propriétés de contexte `job.workflow_*` renvoient au fichier de workflow de l'appelant lui-même ; utilisez donc l'[API REST GitHub Actions][8] pour rechercher la référence du workflow appelé :

```yaml
# In a caller repository's workflow
name: CI

on: [push]

jobs:
  call-shared-build:
    uses: my-org/shared-workflows/.github/workflows/build.yml@v2.1.0
    with:
      build-target: production
    secrets: inherit

  tag-workflow-metadata:
    runs-on: ubuntu-latest
    needs: call-shared-build
    steps:
      - name: Tag reusable workflow version
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
          GH_TOKEN: ${{ github.token }}
        run: |
          WORKFLOW_REF=$(gh api repos/${{ github.repository }}/actions/runs/${{ github.run_id }} \
            --jq '.referenced_workflows[0] | "\(.path)@\(.ref)"')

          WORKFLOW_VERSION="${WORKFLOW_REF##*@}"
          WORKFLOW_PATH="${WORKFLOW_REF%%@*}"
          WORKFLOW_REPO="${WORKFLOW_PATH%%/.github/*}"

          npx @datadog/datadog-ci tag --level pipeline \
            --tags "reusable_workflow.ref:${WORKFLOW_VERSION}" \
            --tags "reusable_workflow.path:${WORKFLOW_PATH}" \
            --tags "reusable_workflow.repo:${WORKFLOW_REPO}"
```

## Suivre les entrées de workflow réutilisable {#track-reusable-workflow-inputs}

Si votre workflow réutilisable accepte des [entrées][7] qui affectent le comportement de build (par exemple, l'environnement cible, les indicateurs de fonctionnalité ou la version d'exécution), vous pouvez également les taguer pour comprendre comment le workflow est appelé :

```yaml
      - name: Tag workflow inputs
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.input.build_target:${{ inputs.build-target }}"
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
[2]: /fr/continuous_integration/pipelines/custom_tags_and_measures/
[3]: /fr/continuous_integration/pipelines/github/
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context
[7]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows#using-inputs-and-secrets-in-a-reusable-workflow
[8]: https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run