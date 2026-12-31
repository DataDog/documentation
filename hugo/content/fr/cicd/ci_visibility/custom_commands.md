---
aliases:
- /fr/continuous_integration/setup_pipelines/custom_commands
- /fr/continuous_integration/pipelines/custom_commands/
further_reading:
- link: /continuous_integration/pipelines/custom_commands/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Ajout de commandes personnalisées aux traces de pipeline
---
Les commandes personnalisées permettent de tracer des commandes individuelles dans vos pipelines CI et de mesurer leur durée d'exécution sans prendre en compte les étapes de préparation ou de nettoyage du job (par exemple, le téléchargement d'images Docker ou l'attente d'un nœud disponible dans une infrastructure basée sur Kubernetes). Ces spans apparaissent dans le cadre de la trace du pipeline :

{{< img src="ci/ci-custom-spans.png" alt="Détails d'un pipeline avec des commandes personnalisées" style="width:100%;">}}

## Compatibilité {#compatibility}

Les commandes personnalisées fonctionnent avec les fournisseurs CI suivants :

- GitHub.com (SaaS) avec la CLI datadog-ci >= 2.40.
- GitLab (SaaS ou auto-hébergé >= 14.1) avec la CLI datadog-ci >= 2.40.
- Jenkins avec le plugin Datadog >= v3.2.0
- CircleCI
- Azure DevOps Pipelines avec la CLI datadog-ci >= 2.40.
- AWS Codepipeline avec la CLI datadog-ci >= 2.40. Suivez les instructions de la section [Ajout de commandes personnalisées][6] pour configurer des commandes personnalisées dans AWS Codepipeline.
- Buildkite avec la CLI datadog-ci >= 2.40.

## Installez la CLI Datadog CI {#install-the-datadog-ci-cli}

Installez la CLI [`datadog-ci`][1] (>=v0.17.0) à l'échelle du système à l'aide de `npm` :

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}

<div class="alert alert-info">Consultez <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">More ways to install the CLI</a> dans le dépôt datadog-ci pour d'autres options d'installation.</div>

## Tracer une ligne de commande {#trace-a-command-line}

Pour tracer une ligne de commande, exécutez :

{{< code-block lang="shell" >}}
datadog-ci trace [--name <name>] -- <command>
{{< /code-block >}}

Spécifiez une [clé d'API Datadog][2] valide dans la variable d'environnement `DATADOG_API_KEY`. Par exemple :

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace \
--name "Greet" \
-- \
echo "Hello World"
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility n'est pas disponible sur le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Paramètres de configuration {#configuration-settings}

Ces options sont disponibles pour la commande `datadog-ci trace` :

`--name`
: Nom d'affichage de la commande personnalisée.<br/>
**Par défaut**: même valeur que `<command>`<br/>
**Exemple**: `Wait for DB to be reachable`

`--tags`
: Paires clé-valeur sous la forme `key:value` à associer à la commande personnalisée (le paramètre `--tags` peut être spécifié plusieurs fois). Lors de la spécification de tags à l'aide de `DD_TAGS`, séparez-les par des virgules (par exemple, `team:backend,priority:high`).<br/>
**Variable d'environnement**: `DD_TAGS`<br/>
**Par défaut**: (aucun)<br/>
**Exemple**: `team:backend`<br/>
**Remarque** : les tags spécifiés à l'aide de `--tags` et avec la variable d'environnement `DD_TAGS` sont fusionnés. Si la même clé apparaît à la fois dans `--tags` et `DD_TAGS`, la valeur de la variable d'environnement `DD_TAGS` est prioritaire.

`--measures`
: Paires clé-valeur sous la forme `key:value` à associer à la commande personnalisée en tant que valeurs numériques (le paramètre `--measures` peut être spécifié plusieurs fois).<br/>
_(Nécessite datadog-ci >=v2.35.0)_ <br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `size:1024`<br/>

`--no-fail`
: Empêche datadog-ci d'échouer même s'il est exécuté avec un fournisseur CI non pris en charge. Dans ce cas, la commande est exécutée et rien n'est signalé à Datadog.<br/>
**Par défaut** : `false`

`--dry-run`
: Empêche datadog-ci d'envoyer le span personnalisé à Datadog. Toutes les autres vérifications sont effectuées.<br/>
**Par défaut** : `false`

Arguments positionnels
: La commande qui est lancée et tracée.

Les variables d'environnement suivantes sont prises en charge :

`DATADOG_API_KEY` (Obligatoire)
: [Clé d'API Datadog][2] utilisée pour authentifier les requêtes.<br/>
**Par défaut** : (aucun)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
Configurez également le site Datadog pour utiliser le site sélectionné ({{< region-param key="dd_site_name" >}}) :

`DATADOG_SITE`
: Le site Datadog vers lequel envoyer les résultats.<br/>
**Par défaut** : `datadoghq.com`<br/>
**Site sélectionné** : {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## Tracer un bloc de commande {#trace-a-command-block}

Il est possible de tracer plusieurs lignes de commande à la fois en spécifiant manuellement les horodatages de début et de fin (ou la durée).

{{< code-block lang="shell" >}}
datadog-ci trace span [--name <name>] [--start-time <timestamp-ms>] [--end-time <timestamp-ms>] # [--duration <duration-ms>] can be used instead of start / end time
{{< /code-block >}}

Spécifiez une [clé d'API Datadog][2] valide dans la variable d'environnement `DATADOG_API_KEY`. Par exemple :

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace span \
--name "Build Step" \
--duration 10000
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility n'est pas disponible sur le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Paramètres de configuration {#configuration-settings-1}

Ces options sont disponibles pour la commande `datadog-ci trace span` :

`--name`
: Nom d'affichage du span personnalisé.<br/>
**Exemple**: `Build Step`

`--start-time`
: Horodatage en millisecondes depuis l'époque UNIX représentant l'heure de début du span.<br/>
**Remarque**: Vous pouvez spécifier les heures de début et de fin de deux façons : avec `--start-time` et `--end-time`, ou avec `--duration`.

`--end-time`
: Horodatage en millisecondes depuis l'époque UNIX représentant l'heure de fin du span.<br/>
**Remarque**: Vous pouvez spécifier les heures de début et de fin de deux façons : avec `--start-time` et `--end-time`, ou avec `--duration`.

`--duration`
: Durée en millisecondes. Avec cette option, l'heure de fin correspond à l'heure à laquelle cette commande est exécutée.<br/>
**Remarque**: Vous pouvez spécifier les heures de début et de fin de deux façons : avec `--start-time` et `--end-time`, ou avec `--duration`.

`--tags`
: Paires clé-valeur sous la forme `key:value` à associer au span personnalisé (le paramètre `--tags` peut être spécifié plusieurs fois). Lorsque vous spécifiez des tags à l'aide de `DD_TAGS`, séparez-les par des virgules (par exemple, `team:backend,priority:high`).<br/>
**Variable d'environnement** : `DD_TAGS`<br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `team:backend`<br/>
**Remarque** : les tags spécifiés à l'aide de `--tags` et avec la variable d'environnement `DD_TAGS` sont fusionnés. Si la même clé apparaît à la fois dans `--tags` et `DD_TAGS`, la valeur de la variable d'environnement `DD_TAGS` prévaut.

`--measures`
: Paires clé-valeur sous la forme `key:value` à associer au span personnalisé en tant que valeurs numériques (le paramètre `--measures` peut être spécifié plusieurs fois).<br/>
_(Nécessite datadog-ci >=v2.35.0)_ <br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `size:1024`<br/>

`--dry-run`
: Empêche datadog-ci d'envoyer le span personnalisé à Datadog. Toutes les autres vérifications sont effectuées.<br/>
**Par défaut** : `false`

Les variables d'environnement suivantes sont prises en charge :

`DATADOG_API_KEY` (Obligatoire)
: [Clé d'API Datadog][2] utilisée pour authentifier les requêtes.<br/>
**Par défaut** : (aucune)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
Configurez également le site Datadog pour utiliser celui sélectionné ({{< region-param key="dd_site_name" >}}) :

`DATADOG_SITE`
: Le site Datadog vers lequel envoyer les résultats.<br/>
**Par défaut** : `datadoghq.com`<br/>
**Site sélectionné** : {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## Dépannage {#troubleshooting}

### Charge utile trop volumineuse {#payload-too-large}
La limite de taille est d'environ `4MB`. La cause la plus fréquente de cette erreur est la présence de tags extrêmement volumineux.
Utilisez l'option `--dry-run` pour voir le contenu de la commande tracée avant de l'envoyer à Datadog.

### Les commandes personnalisées GitHub Actions n'apparaissent pas dans Datadog {#github-actions-custom-commands-not-appearing-in-datadog}

Les anciennes versions de la CLI datadog-ci peuvent nécessiter une configuration supplémentaire :

{{% collapse-content title="Pour les versions de datadog-ci antérieures à 4.1.1" level="h4" expanded=false %}}

Si vous utilisez `datadog-ci` dans une version comprise entre `2.29.0` et `4.1.0` et que le nom du job ne correspond pas à l'entrée définie dans le fichier de configuration du workflow (l'[ID du job][3] GitHub), la variable d'environnement `DD_GITHUB_JOB_NAME` doit être exposée et pointer vers le nom du job. Par exemple :

1. Si le nom du job est modifié à l'aide de la [propriété name][4] :
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci trace ...
    ```
2. Si la [stratégie de matrice][5] est utilisée, plusieurs noms de job sont générés par GitHub en ajoutant les valeurs de la matrice à la fin du nom du job, entre parenthèses. La variable d'environnement `DD_GITHUB_JOB_NAME` doit alors être conditionnelle aux valeurs de la matrice :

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
        - run: datadog-ci trace ...
    ```

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[4]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[5]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[6]: /fr/continuous_integration/pipelines/awscodepipeline/#add-the-pipeline-execution-id-as-an-environment-variable