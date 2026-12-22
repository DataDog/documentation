---
description: Utilisez Datadog Software Composition Analysis avec GitHub Actions pour
  détecter les vulnérabilités dans les bibliothèques open source.
title: Configurer SCA avec GitHub Actions
---
Exécutez un job Datadog Software Composition Analysis (SCA) dans vos workflows GitHub Actions. L'action invoque l'outil SBOM recommandé par Datadog, [Datadog SBOM Generator][1], sur votre base de code et téléverse les résultats vers Datadog.

<div class="alert alert-danger">
Les jobs CI de Datadog Software Composition Analysis ne sont pris en charge que sur les <code>push</code> déclencheurs d'événements. D'autres déclencheurs d'événements (par exemple, <code>pull_request</code>) ne sont pas pris en charge et peuvent causer des problèmes avec le produit.
</div>

## Entrées {#inputs}

Vous pouvez définir les paramètres suivants pour Software Composition Analysis.

| Nom         | Description                                                                                                                                        | Requis | Par défaut         |
|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Votre clé d'API Datadog. Cette clé est créée par votre [organisation Datadog][5] et doit être stockée en tant que [secret][6].                                 | Oui      |                 |
| `dd_app_key` | Votre clé d'application Datadog. Cette clé est créée par votre [organisation Datadog][5], doit inclure le périmètre `code_analysis_read` et être stockée en tant que [secret][6]. | Oui      |                 |
| `dd_site`    | Le [site Datadog][2] vers lequel envoyer les informations.                                                                                                      | Non       | `datadoghq.com` |

## Configurer le workflow {#set-up-the-workflow}

Créez un fichier à l'emplacement `.github/workflows/datadog-sca.yml` avec le contenu suivant. Remplacez l'attribut `dd_site` par le [site Datadog][2] que vous utilisez.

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


## GitHub Actions associées {#related-github-actions}

Pour analyser le code développé en interne, utilisez [Datadog Static Code Analysis (SAST)][3] avec [`datadog-static-analyzer-github-action`][4].

[1]: https://github.com/DataDog/datadog-sbom-generator
[2]: /fr/getting_started/site/
[3]: /fr/getting_started/code_security/?tab=datadoghosted#linking-services-to-code-violations-and-libraries
[4]: https://github.com/DataDog/datadog-static-analyzer-github-action
[5]: /fr/account_management/api-app-keys/
[6]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository