---
aliases:
- /es/tracing/compatibility_requirements/php
- /es/tracing/setup_overview/compatibility_requirements/php
code_lang: php
code_lang_weight: 50
description: Requisitos de compatibilidad para el trazador de PHP
further_reading:
- link: tracing/trace_collection/dd_libraries/php
  tag: Documentación
  text: Instrumente su aplicación
title: Requisitos de compatibilidad de PHP
type: multi-code-lang
---
<div class="alert alert-info">Esta documentación es para el trazador de PHP v1.x. Si busca la documentación del trazador de PHP v0.x, consulte los <a href="/tracing/trace_collection/compatibility/php_v0/">Requisitos de compatibilidad de PHP heredados
</a> documentación.</div>

## Política de soporte de tiempo de ejecución para PHP APM {#runtime-support-policy-for-php-apm}

La biblioteca PHP Datadog Trace es de código abierto; consulte el [repositorio de GitHub][1] para obtener más información.

Datadog APM para PHP se basa en dependencias definidas en versiones específicas del sistema operativo del servidor, el tiempo de ejecución de PHP,
ciertas bibliotecas de PHP y el Datadog Agent o la API.
Cuando estas versiones ya no cuentan con el soporte de sus mantenedores, Datadog APM para PHP también limita su soporte para ellas.

#### Niveles de soporte {#levels-of-support}

| **Nivel**                                              | **Soporte proporcionado**                                                                                                                         |
|--------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="support-unsupported">Sin soporte</span>      | Sin implementación. [Comuníquese con nuestro equipo de soporte al cliente para solicitudes especiales.][2]                                                              |
| <span id="support-beta">Vista previa</span>                 | Implementación inicial. Es posible que aún no contenga todas las funciones. El soporte para nuevas funciones y correcciones de errores y seguridad se proporciona en la medida de lo posible. |
| <span id="support-ga">Disponibilidad general (GA)</span> | Implementación completa de todas las funciones. Soporte completo para nuevas funciones y correcciones de errores y seguridad.                                                 |
| <span id="support-maintenance">Mantenimiento</span>      | Implementación completa de las funciones existentes. No recibe nuevas funciones. Soporte solo para correcciones de errores y seguridad.                            |
| <span id="support-legacy">Legado</span>                | Implementación heredada. Puede tener una funcionalidad limitada, pero no se proporciona mantenimiento. [Comuníquese con el equipo de soporte][2] para solicitudes especiales.           |
| <span id="support-eol">Fin de vida útil (EOL)</span>        | Sin soporte. La versión aún se puede utilizar, pero no se proporcionan correcciones de errores.                                                                     |


PHP APM es compatible con las siguientes versiones de PHP (tanto ZTS como NTS):

<div class="alert alert-info">
<strong>Nota:</strong>
PHP 5.x no es compatible a partir de la versión 1.0.0. Si utiliza PHP 5, aún puede usar el trazador de PHP hasta la versión <a href="https://github.com/DataDog/dd-trace-php/releases/tag/0.99.0">0.99</a>.
<br>
Si utiliza una versión de PHP 5.x en su aplicación y tiene una solicitud de función que es crítica para sus necesidades comerciales, comuníquese con <a href="https://www.datadoghq.com/support/">Datadog Support</a>.
<br>
Se recomienda utilizar <a href="https://www.php.net/supported-versions">versiones con soporte oficial</a> de PHP, especialmente 8.0+.
</div>

| Versión de PHP    | Nivel de soporte        | Versión del paquete |
|:---------------|:---------------------|:----------------|
| 8.6.x          | Disponibilidad general | > `1.27.0+`     |
| 8.5.x          | Disponibilidad general | > `1.14.0+`     |
| 8.4.x          | Disponibilidad general | > `1.5.0+`     |
| 8.3.x          | Disponibilidad general | > `0.93.0+`     |
| 8.2.x          | Disponibilidad general | > `0.82.0+`     |
| 8.1.x          | Disponibilidad general | > `0.66.0+`     |
| 8.0.x          | Disponibilidad general | > `0.52.0+`     |
| 7.4.x          | Disponibilidad general | Todas             |
| 7.3.x          | Disponibilidad general | Todas             |
| 7.2.x          | Disponibilidad general | Todas             |
| 7.1.x          | Disponibilidad general | Todas             |
| 7.0.x          | Disponibilidad general | Todas             |
| 5.6.x          | EOL                  | < `1.0.0`      |
| 5.5.x          | EOL                  | < `1.0.0`      |
| 5.4.x          | EOL                  | < `1.0.0`      |

PHP APM es compatible con los siguientes SAPI:

| SAPI           | Tipo de soporte               |
|:---------------|:---------------------------|
| apache2handler | Todas las versiones de PHP compatibles |
| cli            | Todas las versiones de PHP compatibles |
| fpm-fcgi       | Todas las versiones de PHP compatibles |
| cgi-fcgi       | Todas las versiones de PHP compatibles |
| FrankenPHP     | Todas las versiones de PHP compatibles |


## Arquitecturas de procesador compatibles {#supported-processor-architectures}

PHP APM es compatible con las siguientes arquitecturas:

| Arquitecturas de procesador                 | Nivel de soporte     | Versión del paquete | Tipo de soporte               |
|-----------------------------------------|-------------------|---------------|----------------------------|
| Linux GNU amd64 (`x86-64-linux-gnu`)    | [GA](#support-ga) | Todas           | Todas las versiones de PHP compatibles |
| Linux MUSL amd64 (`x86-64-linux-musl`)  | [GA](#support-ga) | Todas           | Todas las versiones de PHP compatibles |
| Linux GNU arm64 (`aarch64-linux-gnu`)   | [GA](#support-ga) | > `0.78.0`    | Todas las versiones de PHP compatibles |
| Linux MUSL arm64 (`aarch64-linux-musl`) | [GA](#support-ga) | > `0.78.0`    | Todas las versiones de PHP compatibles |
| Windows amd64 (`x86_64-windows`)        | [GA](#support-ga) | > `0.98.0`    | PHP 7.2+                   |

### Integrations {#integrations}

#### Compatibilidad con marcos web {#web-framework-compatibility}

De forma predeterminada, Datadog **es compatible con todos los marcos web de PHP** de manera inmediata, ya sea con instrumentación a nivel de marco o con rastreo web genérico.

La instrumentación a nivel de marco incluye el rastreo de métodos internos y el etiquetado específico del marco.

El rastreo web genérico incluye un `web.request` tramo para realizar un seguimiento de la latencia y los errores que se originaron en la llamada, además de tramos para las bibliotecas compatibles, por ejemplo, clientes de bases de datos y HTTP.

La siguiente tabla enumera algunos de los marcos de trabajo y versiones que Datadog rastrea correctamente.

**Marcos web**:

| Módulo         | Versiones                                | Tipo de soporte                | Nivel de instrumentación           |
|:---------------|:----------------------------------------|:----------------------------|:--------------------------------|
| CakePHP        | 2.x, 3.x, 4.x, 5.x                      | Todas las versiones de PHP compatibles  | Instrumentación a nivel de marco |
| CodeIgniter    | 2.x                                     | Todas las versiones de PHP compatibles  | Instrumentación a nivel de marco |
| CodeIgniter    | 3.x                                     | Todas las versiones de PHP compatibles  | Rastreo web genérico             |
| Drupal         |                                         | Todas las versiones de PHP compatibles  | Instrumentación a nivel de marco |
| FuelPHP        | 1.1                                     | Todas las versiones de PHP compatibles  | Tracing web genérico             |
| Laminas        |                                         | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Laravel        | 4.2, 5.x, 6.x                           | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Laravel 8+     | 8.x, 9.x, 10.x, 11.x (tracer `0.52.0+`) | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Lumen          | 5.2+                                    | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Magento        | 1                                       | Todas las versiones de PHP compatibles  | Tracing web genérico             |
| Magento        | 2                                       | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Neos Flow      | 1.1                                     | Todas las versiones de PHP compatibles  | Tracing web genérico             |
| Phalcon        | 1.3, 3.4                                | Todas las versiones de PHP compatibles  | Tracing web genérico             |
| RoadRunner     | {{< tooltip text="SDK" tooltip="RoadRunner utiliza dos esquemas de versionado: versionado semántico (3.x) para el componente SDK y versionado basado en el calendario (2024.x) para el servidor. Para fines de compatibilidad, consulte la versión del SDK." >}} 2.x, 3.x                           | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Slim           | 2.x, 3.x, 4.x                           | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Symfony        | 2.x, 3.3, 3.4, 4.x, 5.x, 6.x, 7.x       | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| WordPress      | 4.x, 5.x, 6.x                           | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Yii            | 2.0                                     | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Zend Framework | 1.12, 1.21                              | Todas las versiones de PHP compatibles  | Instrumentación a nivel de framework |
| Zend Framework | 2.x                                     | Todas las versiones de PHP compatibles  | Tracing web genérico             |

Tenga en cuenta que, incluso si no ve su framework web en esta lista, es compatible de forma predeterminada con la versión más reciente del SDK.


Datadog amplía continuamente la compatibilidad con el tracing detallado de frameworks web PHP. Para solicitar soporte para metadatos adicionales de los tramos y componentes internos del framework, comuníquese con nuestro increíble [equipo de soporte][3].

#### Compatibilidad de bibliotecas CLI {#cli-library-compatibility}

El tracing desde el SAPI de CLI está habilitado de forma predeterminada. Para deshabilitar de forma selectiva el tracing de scripts PHP CLI, configure `DD_TRACE_CLI_ENABLED=false`.

| Módulo          | Versiones            | Tipo de soporte               |
|:----------------|:--------------------|:---------------------------|
| CakePHP Console | 2.x, 3.x            | Todas las versiones de PHP compatibles |
| Laravel Artisan | 5.x, 8.x, 9.x, 10.x | Todas las versiones de PHP compatibles |
| Symfony CLI     | 4.x, 5.x, 6.x, 7.x  | Todas las versiones de PHP compatibles |

Para solicitar soporte para bibliotecas CLI adicionales, comuníquese con nuestro increíble [equipo de soporte][3].

#### Compatibilidad con Datastore {#datastore-compatibility}

| Módulo                                                                  | Versiones                   | Tipo de soporte               |
|-------------------------------------------------------------------------|----------------------------|----------------------------|
| Amazon RDS (usando PDO o MySQLi)                                        | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| Elasticsearch                                                           | 1+                         | Todas las versiones de PHP compatibles |
| Eloquent                                                                | Versiones compatibles de Laravel | Todas las versiones de PHP compatibles |
| Laravel Queues                                                          | Versiones compatibles de Laravel | Todas las versiones de PHP compatibles |
| Memcache                                                                | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| Memcached                                                               | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| MongoDB - mediante la extensión [mongo][4]                                      | 1.4.x                      | Todas las versiones de PHP compatibles |
| MySQLi                                                                  | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| PDO                                                                     | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| PhpRedis                                                                | 3, 4, 5                    | Todas las versiones de PHP compatibles |
| Predis                                                                  | 1.1                        | Todas las versiones de PHP compatibles |
| SQLSRV                                                                  | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |

**Nota**: Redis 6.0+ admite autenticación en línea en comandos como `HELLO`, `MIGRATE` y `ACL SETUSER`.

  - **Datadog Trace Agent**: La versión mínima requerida y recomendada es `7.76.1` para garantizar que los parámetros de autenticación se ofusquen automáticamente en los metadatos de la traza.
  - **Datadog Lambda Extension** (entornos Serverless): La versión mínima requerida es `v28.0.0`.

Para solicitar soporte para Datastores adicionales, comuníquese con nuestro increíble [equipo de soporte][3].

#### Compatibilidad de bibliotecas {#library-compatibility}

| Módulo            | Versiones                   | Tipo de soporte               |
|:------------------|:---------------------------|:---------------------------|
| [php-amqplib][10] | 2.x, 3.x                   | PHP 7.1+                   |
| Curl              | *(Cualquier versión compatible de PHP)*      | Todas las versiones de PHP compatibles |
| Guzzle            | 5.x, 6.x, 7.x              | Todas las versiones de PHP compatibles |
| Laravel Queue     | Versiones compatibles de Laravel | Todas las versiones de PHP compatibles |
| [OpenAI][11]      | Versiones compatibles de OpenAI  | Todas las versiones de PHP compatibles |
| Symfony Messenger | 4.4, 5.x, 6.x, 7.x         | Todas las versiones de PHP compatibles |


Para solicitar soporte para bibliotecas adicionales, comuníquese con nuestro increíble [equipo de soporte][3].

### PCNTL {#pcntl}

Datadog admite el tracing de procesos bifurcados mediante [pcntl][7]. Cuando se detecta una llamada a `pcntl_fork`, se crea un tramo dedicado y se instrumenta el proceso bifurcado. Esto se puede deshabilitar con `DD_TRACE_FORKED_PROCESS`. Consulte la [página de configuración de la biblioteca][9] para obtener más detalles.

Si la aplicación invoca `pcntl_unshare(CLONE_NEWUSER);` y el tracer está instalado, la aplicación se bloquea con un error fatal. Esto sucede porque `unshare` con `CLONE_NEWUSER` requiere que el proceso [no tenga subprocesos][8], mientras que el tracer de PHP utiliza un subproceso independiente para enviar traces al Datadog Agent sin bloquear el proceso principal.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-php
[2]: https://www.datadoghq.com/support/
[3]: /es/help
[4]: https://pecl.php.net/package/mongo
[7]: https://www.php.net/manual/en/book.pcntl.php
[8]: https://man7.org/linux/man-pages/man2/unshare.2.html
[9]: /es/tracing/trace_collection/library_config/php/#environment-variable-configuration
[10]: https://github.com/php-amqplib/php-amqplib
[11]: https://github.com/openai-php/client