<!--
PHP profiler setup — self-contained.
PHP installs through a setup script rather than a tracer library, so the library
intro from other language partials is omitted.
No Configuration section: all configuration is shown inline in Installation.
-->

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas del entorno de ejecución y del rastreador en todos los lenguajes, lea [Versiones compatibles de lenguaje y rastreador][1].

El Datadog Profiler requiere al menos PHP 7.1 en Linux de 64 bits.

Las compilaciones de PHP ZTS son compatibles desde la `dd-trace-php`versión  0.99+, mientras que las compilaciones de depuración de PHP **no** son compatibles.

{% tabs %}

{% tab label="GNU C Linux" %}
Se requiere un sistema operativo con glibc 2.17 o posterior. Las siguientes versiones o posteriores cumplen con este requisito:
  - CentOS 7
  - Debian 8
  - Ubuntu 14.04

{% alert %}
Las versiones del sistema operativo anteriores han llegado al final de su vida útil (EOL); Datadog recomienda ejecutar versiones más recientes.
{% /alert %}
{% /tab %}

{% tab label="Alpine Linux" %}
Se requiere la versión 3.13 o posterior de Alpine Linux porque el profiler está compilado para musl v1.2.

Además, debe instalar `libgcc_s` con:

```shell
apk add libgcc
```
{% /tab %}

{% /tabs %}

Las siguientes funciones de perfilado están disponibles en las siguientes versiones mínimas de la biblioteca `dd-trace-php`:

| Función                              | Versión `dd-trace-php` requerida |
|--------------------------------------|---------------------------------|
| [Integración de seguimiento a perfilado][3] | 0.89.0+                           |
| [Perfilado de puntos de conexión][4]             | 0.79.0+                         |
| [Timeline][5]                       | 0.98.0+                         |
| [Source Code Integration][6]        | 1.13.0+                         |

Continuous Profiler no es compatible con plataformas serverless, como AWS Lambda.

## Instalación {% #installation %}

Para comenzar a perfilar aplicaciones:

1. Asegúrese de que el Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][2].

2. Descargue y ejecute el instalador de `datadog-setup.php`:

    ```shell
    curl --proto '=https' --tlsv1.2 -sSfLO \
      https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php
    ```

    ```shell
    php datadog-setup.php --enable-profiling --php-bin=all
    ```

    This script is interactive and asks which of the detected PHP locations it should install to. At the end of the script, it outputs the non-interactive version of the command arguments for future use.

3. Configure el profiler:

    ```shell
    php datadog-setup.php config set \
      -d datadog.service=app-name \
      -d datadog.env=prod \
      -d datadog.version=1.3.2
    ```

    Apache, PHP-FPM, FrankenPHP, and other servers require a restart after changing the INI settings. See the [configuration docs][7] for more INI settings.

4. Valide que la extensión del profiler esté cargada ejecutando `php -v` y buscando `datadog-profiling` en la salida:

    ```text
    PHP 8.4.13 (cli) (built: Sep  5 2025 11:52:54) (ZTS)
    Copyright (c) The PHP Group
    Zend Engine v4.4.13, Copyright (c) Zend Technologies
        with Zend OPcache v8.4.13, Copyright (c), by Zend Technologies
        with datadog-profiling v1.13.0, Copyright Datadog, by Datadog
    ```

5. Opcional: Configure [Source Code Integration][6] para conectar sus datos de perfilado con sus repositorios de Git.

6. Después de un par de minutos, sus perfiles aparecerán en la [página de Datadog APM > Profiler][8]. Si no lo hacen, consulte la guía de [Solución de problemas][9].

[1]: /es/profiler/enabling/supported_versions/
[2]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[3]: /es/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[4]: /es/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[5]: /es/profiler/profile_visualizations/#timeline-view
[6]: /es/integrations/guide/source-code-integration/?tab=php
[7]: /es/tracing/trace_collection/library_config/php/#environment-variable-configuration
[8]: https://app.datadoghq.com/profiling
[9]: /es/profiler/profiler_troubleshooting/php/
