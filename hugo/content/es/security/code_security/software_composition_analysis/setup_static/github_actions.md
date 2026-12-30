---
description: Utilice Datadog Software Composition Analysis con GitHub Actions para
  detectar vulnerabilidades en bibliotecas de código abierto.
title: Configure SCA con GitHub Actions
---
Ejecute un trabajo de Datadog Software Composition Analysis (SCA) en sus flujos de trabajo de GitHub Actions. La acción invoca la herramienta SBOM recomendada por Datadog, [Datadog SBOM Generator][1], en su base de código y carga los resultados en Datadog.

<div class="alert alert-danger">
Los trabajos de CI de Datadog Software Composition Analysis solo son compatibles con <code>push</code> activadores de eventos. Otros activadores de eventos (por ejemplo, <code>pull_request</code>) no son compatibles y pueden causar problemas con el producto.
</div>

## Entradas {#inputs}

Puede establecer los siguientes parámetros para Software Composition Analysis.

| Nombre         | Descripción                                                                                                                                        | Requerido | Predeterminado         |
|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Su clave de API de Datadog. Su [organización de Datadog][5] crea esta clave, que debe almacenarse como un [secreto][6].                                 | Sí      |                 |
| `dd_app_key` | Su clave de aplicación de Datadog. Su [organización de Datadog][5] crea esta clave, que debe incluir el contexto `code_analysis_read` y almacenarse como un [secreto][6]. | Sí      |                 |
| `dd_site`    | El [sitio de Datadog][2] al que se enviará la información.                                                                                                      | No       | `datadoghq.com` |

## Configure el flujo de trabajo {#set-up-the-workflow}

Cree un archivo en `.github/workflows/datadog-sca.yml` con el siguiente contenido. Reemplace el atributo `dd_site` con el [sitio de Datadog][2] que está utilizando.

{{< code-block lang="yaml" filename="datadog-sca.yml" collapsible="true" >}}
name: Datadog Software Composition Analysis
on: [push]

permissions:
  contents: read

jobs:
  software-composition-analysis:
    runs-on: ubuntu-latest
    name: Datadog SBOM Generation and Upload
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check imported libraries are secure and compliant
      id: datadog-software-composition-analysis
      uses: DataDog/datadog-sca-github-action@37d973e751cff3de3d5dd4fc46160262688e1fa7 # v4.5.0
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: "datadoghq.com"
{{< /code-block >}}


## GitHub Actions relacionadas {#related-github-actions}

Para analizar código de primera parte, utilice [Datadog Static Code Analysis (SAST)][3] con [`datadog-static-analyzer-github-action`][4].

[1]: https://github.com/DataDog/datadog-sbom-generator
[2]: /es/getting_started/site/
[3]: /es/getting_started/code_security/?tab=datadoghosted#linking-services-to-code-violations-and-libraries
[4]: https://github.com/DataDog/datadog-static-analyzer-github-action
[5]: /es/account_management/api-app-keys/
[6]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository