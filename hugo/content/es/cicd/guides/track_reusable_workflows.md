---
aliases:
- /es/continuous_integration/guides/track_reusable_workflows/
description: Aprenda a usar etiquetas personalizadas para rastrear qué versiones y
  referencias de los flujos de trabajo reutilizables de GitHub se utilizan en toda
  su organización.
further_reading:
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: Documentación
  text: Adición de etiquetas y medidas personalizadas a las trazas de canalización
- link: /continuous_integration/pipelines/github/
  tag: Documentación
  text: Configure CI Visibility para GitHub Actions
- link: /continuous_integration/explorer/
  tag: Documentación
  text: CI Visibility Explorer
- link: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
  tag: Externo
  text: Documentación de GitHub sobre flujos de trabajo reutilizables
title: Rastree el uso de flujos de trabajo reutilizables de GitHub con etiquetas personalizadas
---
## Descripción general {#overview}

Los [flujos de trabajo reutilizables de GitHub][1] permiten a las organizaciones centralizar la lógica de CI/CD en archivos de flujo de trabajo compartidos que se llaman desde otros repositorios. A medida que crece el uso, se vuelve difícil rastrear qué repositorios usan versiones específicas de un flujo de trabajo reutilizable o cuándo los flujos de trabajo que lo llaman están vinculados a referencias obsoletas.

CI Visibility no extrae automáticamente los metadatos del flujo de trabajo reutilizable (como la versión, la referencia o el repositorio de origen). Sin embargo, puede usar [etiquetas personalizadas][2] para adjuntar esta información a los tramos de sus canalizaciones y trabajos, lo que le permite crear paneles, monitores y consultas para rastrear el uso de flujos de trabajo reutilizables en toda su organización.

## Requisitos previos {#prerequisites}

- [CI Visibility for GitHub Actions][3] está configurado y envía datos de canalización a Datadog.
- La [`datadog-ci` CLI][4] (>=v1.15.0) está disponible en sus flujos de trabajo. Puede instalarla como un paso o usar `npx`.
- Una [clave de API de Datadog][5] válida está almacenada como un secreto de GitHub Actions (por ejemplo, `DD_API_KEY`).

## Agregue etiquetas del flujo de trabajo reutilizable desde el flujo de trabajo llamado {#add-reusable-workflow-tags-from-the-called-workflow}

La forma más confiable de etiquetar los metadatos de un flujo de trabajo reutilizable es agregar un paso de etiquetado _dentro del propio flujo de trabajo reutilizable_, para que todos los flujos de trabajo que lo llamen obtengan las etiquetas automáticamente.

El [`job` contexto][6] de GitHub Actions expone la identidad del archivo de flujo de trabajo que define el trabajo actual. Cuando el paso se ejecuta dentro de un flujo de trabajo reutilizable, estas propiedades se resuelven en el flujo de trabajo _llamado_. (El contexto `github.workflow_ref`, por el contrario, se resuelve en la referencia del flujo de trabajo _que lo llama_.) Puede leerlos directamente desde el contexto:

**Flujo de trabajo reutilizable:**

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

**Flujo de trabajo que lo llama:**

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

Esto genera las siguientes etiquetas en el tramo del trabajo:

| Etiqueta | Valor de ejemplo | Descripción |
|-----|--------------|-------------|
| `reusable_workflow.ref` | `my-org/shared-workflows/.github/workflows/build.yml@refs/tags/v2.1.0` | La referencia completa del archivo del flujo de trabajo llamado, incluyendo el repositorio, la ruta y la referencia de Git. |
| `reusable_workflow.sha` | `a1b2c3d4e5f67890abcdef1234567890abcdef12` | El SHA del commit del archivo del flujo de trabajo llamado. |
| `reusable_workflow.repo` | `my-org/shared-workflows` | El `owner/repo` del repositorio que contiene el flujo de trabajo llamado. |
| `reusable_workflow.file_path` | `.github/workflows/build.yml` | La ruta al archivo del flujo de trabajo llamado, relativa a la raíz de su repositorio. |
| `reusable_workflow.caller_repo` | `my-org/frontend-app` | El repositorio que llamó al flujo de trabajo reutilizable. |

{{< img src="ci/guides/track_reusable_workflows/reusable_workflow_tags.jpg" alt="Etiquetas personalizadas de flujo de trabajo reutilizable en un tramo de trabajo en CI Visibility" style="width:80%;" >}}

**Nota**: Las propiedades de contexto `job.workflow_*` requieren el ejecutor de GitHub Actions v2.334.0 o posterior. Para ejecutores autohospedados en versiones anteriores, consulte [Usar la API REST como alternativa](#use-the-rest-api-as-a-fallback).

### Usar la API REST como alternativa {#use-the-rest-api-as-a-fallback}

Si sus ejecutores autohospedados tienen una versión anterior a la v2.334.0, consulte la [API REST de GitHub Actions][8] desde el flujo de trabajo para buscar el `referenced_workflows` de la ejecución actual:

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

## Agregar etiquetas del flujo de trabajo reutilizable desde el flujo de trabajo que lo llama {#add-reusable-workflow-tags-from-the-caller-workflow}

Si no puede modificar el flujo de trabajo compartido, puede etiquetar los metadatos desde un trabajo separado en el flujo de trabajo _que lo llama_. En este caso, las propiedades de contexto `job.workflow_*` se resuelven en el archivo del flujo de trabajo que lo llama; por lo tanto, use la [API REST de GitHub Actions][8] para buscar la referencia del flujo de trabajo llamado:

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

## Realizar seguimiento de las entradas del flujo de trabajo reutilizable {#track-reusable-workflow-inputs}

Si su flujo de trabajo reutilizable acepta [entradas][7] que afectan el comportamiento de la compilación (por ejemplo, entorno de destino, marcadores o versión de tiempo de ejecución), también puede etiquetarlas para comprender cómo se está invocando el flujo de trabajo:

```yaml
      - name: Tag workflow inputs
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.input.build_target:${{ inputs.build-target }}"
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
[2]: /es/continuous_integration/pipelines/custom_tags_and_measures/
[3]: /es/continuous_integration/pipelines/github/
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context
[7]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows#using-inputs-and-secrets-in-a-reusable-workflow
[8]: https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run