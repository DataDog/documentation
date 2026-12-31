---
aliases:
- /fr/continuous_integration/static_analysis/github_actions
- /fr/static_analysis/github_actions
- /fr/security/code_security/static_analysis/github_actions
description: Utilisez Datadog et GitHub pour exécuter des jobs Static Code Analysis
  dans un pipeline CI.
title: Static Code Analysis et GitHub Actions
---
## Présentation {#overview}

Exécutez un job de [Datadog Static Code Analysis][1] en tant qu'action dans vos workflows GitHub Action. Cette action encapsule le [Datadog Static Analyzer][8],
l'exécute sur votre base de code et téléverse les résultats vers Datadog.

## Workflow {#workflow}

Créez un fichier dans `.github/workflows` pour exécuter un job de Datadog Static Code Analysis.

Vous trouverez ci-dessous un exemple de fichier de workflow.

```yaml
name: Datadog Static Code Analysis
on: [push]

permissions:
  contents: read

jobs:
  static-analysis:
    runs-on: ubuntu-latest
    name: Datadog Static Analyzer
    steps:
      - name: Checkout
        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
      - name: Check code meets quality and security standards
        id: datadog-static-analysis
        uses: DataDog/datadog-static-analyzer-github-action@8340f18875fcefca86844b5f947ce2431387e552 # v3.0.0
        with:
          dd_app_key: ${{ secrets.DD_APP_KEY }}
          dd_api_key: ${{ secrets.DD_API_KEY }}
          dd_site: "datadoghq.com"
          cpu_count: 2
          enable_performance_statistics: false
```

Vous **devez** définir votre clé d'API Datadog et votre clé d'application Datadog comme des [secrets dans votre dépôt GitHub][4], au niveau de l'organisation ou du dépôt. Assurez-vous d'ajouter le périmètre `code_analysis_read` à votre clé d'application Datadog. Pour plus d'informations, consultez [Clés d'API et d'application][2].

Assurez-vous de remplacer `dd_site` par le [site Datadog que vous utilisez][3].

<div id="unsupported-trigger" class="alert alert-danger">
L'exécution d'un job de Datadog Static Code Analysis en tant qu'action ne prend en charge que le <code>push</code> déclencheur d'événement. D'autres déclencheurs d'événements (<code>pull_request</code>, etc.) ne sont pas pris en charge.
</div>

## Entrées {#inputs}

Vous pouvez définir les paramètres suivants pour Static Code Analysis.

| Nom         | Description                                                                                                                                                 | Requis | Par défaut         |
|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Votre clé d'API Datadog. Cette clé est créée par votre [organisation Datadog][2] et doit être stockée en tant que [secret][2].                                      | Oui     |                 |
| `dd_app_key` | Votre clé d'application Datadog. Cette clé est créée par votre [organisation Datadog][2] et doit être stockée en tant que [secret][4].                              | Oui     |                 |
| `dd_site`    | Le [site Datadog][3] vers lequel envoyer les informations.                                                                                                           | Non      | `datadoghq.com` |
| `cpu_count`  | Définit le nombre de processeurs utilisés par l'analyseur.                                                                                                         | Non      | `2`             |
| `enable_performance_statistics` | Obtient les statistiques de temps d'exécution pour les fichiers analysés.                                                                                                   | Non      | `false`         |
| `debug`      | Permet à l'analyseur d'afficher des logs supplémentaires utiles pour le débogage. Pour activer, définissez sur `yes`.                                                                  | Non      | `no`            |
| `subdirectory` | Un modèle ou un glob de sous-répertoire (ou des modèles de sous-répertoire délimités par des espaces) auquel l'analyse doit être limitée. Par exemple : « src » ou « src packages ». | `false` |                 |
| `diff_aware` | Activer le [mode d'analyse sensible aux différences][5].                                                                                                                   | Non      | `true`          |

### Remarques {#notes}

1. L'analyse sensible aux différences n'analyse que les fichiers modifiés par un commit lors de l'analyse des branches de fonctionnalités. L'analyse sensible aux différences est activée par défaut. Pour désactiver l'analyse sensible aux différences, définissez le paramètre `diff_aware` de l'action GitHub sur `false`.

## Personnalisation des règles {#customizing-rules}

Par défaut, [Datadog Static Analyzer][8] détecte les langages de votre base de code et utilise les ensembles de règles par défaut pour analyser
votre base de code.

Ajoutez un fichier `code-security.datadog.yaml` à la racine de votre dépôt pour définir les ensembles de règles à utiliser. Par exemple :

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - <ruleset-name>
    - <ruleset-name>
```

Consultez la [documentation Datadog][6] pour obtenir une liste complète des ensembles de règles.

La configuration du dépôt est également utilisée par les analyses hébergées par Datadog. Définir `use-default-rulesets: false` désactive les ensembles de règles SAST natifs de l'IA par défaut ainsi que les ensembles de règles SAST traditionnels. Pour conserver le SAST natif de l'IA activé, conservez les ensembles de règles par défaut ou incluez les ensembles de règles `<language>-ai_sast` applicables sous `use-rulesets`. Consultez [Configurer le SAST natif de l'IA][9] pour plus d'informations.

### Exemple pour Python {#example-for-python}

Voici un exemple pour les dépôts basés sur Python :

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-code-style
    - python-best-practices
    - python-inclusive
```


## Autres GitHub Actions utiles {#other-useful-github-actions}

Datadog Software Composition Analysis (SCA) offre également la possibilité d'analyser vos dépendances
et de détecter les vulnérabilités et les licences. Vous pouvez utiliser ce produit avec le [`datadog-sca-github-action`][7].


<!-- ## Further Reading

Additional helpful documentation, links, and articles:

- [Learn about Code Security][1] -->

[1]: /fr/security/code_security/
[2]: https://docs.datadoghq.com/fr/account_management/api-app-keys/
[3]: https://docs.datadoghq.com/fr/getting_started/site/
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: https://github.com/DataDog/datadog-static-analyzer/blob/main/README.md#diff-aware-scanning
[6]: /fr/security/code_security/static_analysis/static_analysis_rules/
[7]: https://github.com/DataDog/datadog-sca-github-action
[8]: https://github.com/DataDog/datadog-static-analyzer
[9]: /fr/security/code_security/static_analysis/configuration/#configure-ai-native-sast