---
description: Utilisez Datadog et GitHub Actions pour exécuter des analyses IaC Security
  dans un pipeline CI.
further_reading:
- link: /security/code_security/iac_security/
  tag: Documentation
  text: IaC Security
- link: /security/code_security/iac_security/setup
  tag: Documentation
  text: Configurez IaC Security
- link: /security/code_security/iac_security/iac_rules/
  tag: Documentation
  text: Règles de IaC Security
- link: https://www.datadoghq.com/blog/github-actions-iac-security/
  tag: Blog
  text: 'Repérez les erreurs de configuration CI/CD avant que les bots ne le fassent
    : sécurisez GitHub Actions avec Datadog IaC Security.'
title: IaC Security et GitHub Actions
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">IaC Security avec GitHub Actions n'est pas pris en charge pour le {{< region-param key=dd_site code="true" >}} site.</div>
{{% /site-region %}}

Le [`datadog-iac-scanner-github-action`][2] exécute le [Datadog IaC Scanner][7] dans vos workflows GitHub Action à chaque push. Il détecte les erreurs de configuration dans les fichiers Infrastructure as Code, puis envoie les résultats vers [IaC Security][1].

## Plateformes prises en charge {#supported-platforms}

| OS      | Architecture    |
|---------|-----------------|
| Linux   | x86_64, arm64   |
| macOS   | x86_64, arm64   |
| Windows | x86_64          |

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Une [clé d'API Datadog et une clé d'application][5], stockées en tant que [secrets dans votre dépôt GitHub][4] (`DD_API_KEY` et `DD_APP_KEY`).
- Votre [site Datadog][6] (par exemple, `datadoghq.com` ou `datadoghq.eu`).

## Configuration {#setup}

Pour ajouter l'analyse IaC à votre workflow GitHub Actions, créez un fichier `.github/workflows/datadog-iac-scanning.yml` dans votre dépôt avec le contenu suivant :

```yaml
name: Datadog Infrastructure as Code Security
on: [push]

permissions:
  contents: read

jobs:
  iac-scanning:
    runs-on: ubuntu-latest
    name: Datadog IaC Scanner
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check infrastructure code for security misconfigurations
      id: datadog-iac-scanning
      uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: datadoghq.com
```

### Entrées facultatives {#optional-inputs}

En plus des entrées requises `dd_api_key`, `dd_app_key` et `dd_site`, vous pouvez définir les paramètres facultatifs suivants dans votre fichier de workflow :

| Nom         | Description                                                                                                  | Valeur par défaut         |
|--------------|--------------------------------------------------------------------------------------------------------------|-----------------|
| `paths`      | Liste de répertoires et de fichiers à analyser, séparés par des virgules.                                                       | `.`             |
| `extra_args` | Arguments supplémentaires transmis au scanner IaC.                                                              |                 |
| `datadog_ci_extra_args` | Arguments supplémentaires transmis à la commande `datadog-ci` upload.                                     |                 |

## Exemples {#examples}

### Analyser des répertoires et des fichiers spécifiques {#scan-specific-directories-and-files}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    paths: prepare,deploy,configs/config1.yaml
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

### Envoyer les résultats vers un site Datadog différent {#upload-results-to-a-different-datadog-site}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    dd_site: datadoghq.eu
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/code_security/iac_security/
[2]: https://github.com/DataDog/datadog-iac-scanner-github-action
[3]: https://github.com/DataDog/datadog-ci
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: /fr/account_management/api-app-keys/
[6]: /fr/getting_started/site/
[7]: https://github.com/DataDog/datadog-iac-scanner