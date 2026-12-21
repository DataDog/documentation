<!--
PHP profiler setup — self-contained.
PHP installs through a setup script rather than a tracer library, so the library
intro from other language partials is omitted.
No Configuration section: all configuration is shown inline in Installation.
-->

## Prérequis {% #requirements %}

Pour un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, lisez [Supported Language and Tracer Versions][1].

Le profileur Datadog nécessite au moins PHP 7.1 sur Linux 64 bits.

Les compilations PHP ZTS sont prises en charge à partir de la version 0.99+ de `dd-trace-php`, tandis que les compilations de débogage PHP **ne sont pas** prises en charge.

{% tabs %}

{% tab label="GNU C Linux" %}
Un système d'exploitation avec glibc 2.17 ou plus récent est requis. Les versions suivantes ou plus récentes répondent à cette exigence :
  - CentOS 7
  - Debian 8
  - Ubuntu 14.04

{% alert %}
Toutes les versions de système d'exploitation ci-dessus sont en fin de vie (EOL) ; Datadog recommande d'utiliser des versions plus récentes.
{% /alert %}
{% /tab %}

{% tab label="Alpine Linux" %}
La version 3.13 ou ultérieure d'Alpine Linux est requise car le profileur est compilé avec musl v1.2.

De plus, vous devez installer `libgcc_s` avec :

```shell
apk add libgcc
```
{% /tab %}

{% /tabs %}

Les fonctionnalités de profilage suivantes sont disponibles dans les versions minimales suivantes de la bibliothèque `dd-trace-php` :

| Fonctionnalité                              | Version requise de `dd-trace-php` |
|--------------------------------------|---------------------------------|
| [Intégration du traçage au profilage][3] | 0.89.0+                           |
| [Profilage des endpoints][4]             | 0.79.0+                         |
| [Timeline][5]                       | 0.98.0+                         |
| [Source Code Integration][6]        | 1.13.0+                         |

Continuous Profiler n'est pas pris en charge sur les plateformes serverless, telles qu'AWS Lambda.

## Installation {% #installation %}

Pour commencer le profilage des applications :

1. Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][2].

2. Téléchargez et exécutez le programme d'installation `datadog-setup.php` :

    ```shell
    curl --proto '=https' --tlsv1.2 -sSfLO \
      https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php
    ```

    ```shell
    php datadog-setup.php --enable-profiling --php-bin=all
    ```

    This script is interactive and asks which of the detected PHP locations it should install to. At the end of the script, it outputs the non-interactive version of the command arguments for future use.

3. Configurez le profileur :

    ```shell
    php datadog-setup.php config set \
      -d datadog.service=app-name \
      -d datadog.env=prod \
      -d datadog.version=1.3.2
    ```

    Apache, PHP-FPM, FrankenPHP, and other servers require a restart after changing the INI settings. See the [configuration docs][7] for more INI settings.

4. Vérifiez que l'extension de profilage est chargée en exécutant `php -v` et en recherchant `datadog-profiling` dans la sortie :

    ```text
    PHP 8.4.13 (cli) (built: Sep  5 2025 11:52:54) (ZTS)
    Copyright (c) The PHP Group
    Zend Engine v4.4.13, Copyright (c) Zend Technologies
        with Zend OPcache v8.4.13, Copyright (c), by Zend Technologies
        with datadog-profiling v1.13.0, Copyright Datadog, by Datadog
    ```

5. Facultatif : configurez [Source Code Integration][6] pour connecter vos données de profilage à vos dépôts Git.

6. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][8]. Si ce n'est pas le cas, consultez le guide de [dépannage][9].

[1]: /fr/profiler/enabling/supported_versions/
[2]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[3]: /fr/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[4]: /fr/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[5]: /fr/profiler/profile_visualizations/#timeline-view
[6]: /fr/integrations/guide/source-code-integration/?tab=php
[7]: /fr/tracing/trace_collection/library_config/php/#environment-variable-configuration
[8]: https://app.datadoghq.com/profiling
[9]: /fr/profiler/profiler_troubleshooting/php/
