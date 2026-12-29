---
aliases:
- /fr/tracing/compatibility_requirements/php
- /fr/tracing/setup_overview/compatibility_requirements/php
code_lang: php
code_lang_weight: 50
description: Exigences de compatibilité pour le traceur PHP
further_reading:
- link: tracing/trace_collection/dd_libraries/php
  tag: Documentation
  text: Instrumenter votre application
title: Exigences de compatibilité PHP
type: multi-code-lang
---
<div class="alert alert-info">Cette documentation concerne le traceur PHP v1.x. Si vous recherchez la documentation du traceur PHP v0.x, consultez les anciennes <a href="/tracing/trace_collection/compatibility/php_v0/">Exigences de compatibilité PHP
</a> documentation.</div>

## Politique de prise en charge des environnements d'exécution pour PHP APM {#runtime-support-policy-for-php-apm}

La bibliothèque PHP Datadog Trace est open source : consultez le [référentiel GitHub][1] pour en savoir plus.

Datadog APM pour PHP repose sur des dépendances définies dans des versions spécifiques du système d'exploitation du host, du runtime PHP,
de certaines bibliothèques PHP et du Datadog Agent ou de l'API.
Lorsque ces versions ne sont plus prises en charge par leurs mainteneurs, Datadog APM pour PHP limite également sa prise en charge de ces versions.

#### Niveaux de prise en charge {#levels-of-support}

| **Niveau**                                              | **Prise en charge fournie**                                                                                                                         |
|--------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="support-unsupported">Non pris en charge</span>      | Aucune implémentation. [Contactez notre équipe de support client pour toute demande particulière.][2]                                                              |
| <span id="support-beta">Préversion</span>                 | Implémentation initiale. Peut ne pas encore contenir toutes les fonctionnalités. La prise en charge des nouvelles fonctionnalités ainsi que des correctifs de bugs et de sécurité est assurée dans la mesure du possible. |
| <span id="support-ga">Disponibilité générale (GA)</span> | Implémentation complète de toutes les fonctionnalités. Prise en charge complète des nouvelles fonctionnalités ainsi que des correctifs de bugs et de sécurité.                                                 |
| <span id="support-maintenance">Maintenance</span>      | Implémentation complète des fonctionnalités existantes. Ne reçoit pas de nouvelles fonctionnalités. Prise en charge des correctifs de bugs et de sécurité uniquement.                            |
| <span id="support-legacy">Hérité</span>                | Implémentation héritée. Peut avoir des fonctionnalités limitées, mais aucune maintenance n'est fournie. [Contactez l'équipe de support][2] pour les demandes spéciales.           |
| <span id="support-eol">Fin de vie (EOL)</span>        | Aucune prise en charge. La version peut toujours être utilisée, mais aucun correctif de bug n'est fourni.                                                                     |


PHP APM prend en charge les versions PHP suivantes (ZTS et NTS) :

<div class="alert alert-info">
<strong>Remarque :</strong>
PHP 5.x n'est pas pris en charge à partir de la version 1.0.0. Si vous utilisez PHP 5, vous pouvez toujours utiliser le traceur PHP jusqu'à la version <a href="https://github.com/DataDog/dd-trace-php/releases/tag/0.99.0">0.99</a>.
<br>
Si vous utilisez une version PHP 5.x dans votre application et que vous avez une demande de fonctionnalité critique pour vos besoins métier, contactez le <a href="https://www.datadoghq.com/support/">support Datadog</a>.
<br>
Il est recommandé d'utiliser les <a href="https://www.php.net/supported-versions">versions officiellement prises en charge</a> de PHP, en particulier les versions 8.0 et ultérieures.
</div>

| Version PHP    | Niveau de prise en charge        | Version du package |
|:---------------|:---------------------|:----------------|
| 8.6.x          | Disponibilité générale | > `1.27.0+`     |
| 8.5.x          | Disponibilité générale | > `1.14.0+`     |
| 8.4.x          | Disponibilité générale | > `1.5.0+`     |
| 8.3.x          | Disponibilité générale | > `0.93.0+`     |
| 8.2.x          | Disponibilité générale | > `0.82.0+`     |
| 8.1.x          | Disponibilité générale | > `0.66.0+`     |
| 8.0.x          | Disponibilité générale | > `0.52.0+`     |
| 7.4.x          | Disponibilité générale | Toutes             |
| 7.3.x          | Disponibilité générale | Toutes             |
| 7.2.x          | Disponibilité générale | Toutes             |
| 7.1.x          | Disponibilité générale | Toutes             |
| 7.0.x          | Disponibilité générale | Toutes             |
| 5.6.x          | Fin de vie                  | < `1.0.0`      |
| 5.5.x          | Fin de vie                  | < `1.0.0`      |
| 5.4.x          | Fin de vie                  | < `1.0.0`      |

PHP APM prend en charge les SAPI suivants :

| SAPI           | Type de prise en charge               |
|:---------------|:---------------------------|
| apache2handler | Toutes les versions de PHP prises en charge |
| cli            | Toutes les versions de PHP prises en charge |
| fpm-fcgi       | Toutes les versions de PHP prises en charge |
| cgi-fcgi       | Toutes les versions de PHP prises en charge |
| FrankenPHP     | Toutes les versions de PHP prises en charge |


## Architectures de processeur prises en charge {#supported-processor-architectures}

PHP APM prend en charge les architectures suivantes :

| Architectures de processeur                 | Niveau de prise en charge     | Version du package | Type de prise en charge               |
|-----------------------------------------|-------------------|---------------|----------------------------|
| Linux GNU amd64 (`x86-64-linux-gnu`)    | [GA](#support-ga) | Toutes           | Toutes les versions de PHP prises en charge |
| Linux MUSL amd64 (`x86-64-linux-musl`)  | [GA](#support-ga) | Toutes           | Toutes les versions de PHP prises en charge |
| Linux GNU arm64 (`aarch64-linux-gnu`)   | [GA](#support-ga) | > `0.78.0`    | Toutes les versions de PHP prises en charge |
| Linux MUSL arm64 (`aarch64-linux-musl`) | [GA](#support-ga) | > `0.78.0`    | Toutes les versions de PHP prises en charge |
| Windows amd64 (`x86_64-windows`)        | [GA](#support-ga) | > `0.98.0`    | PHP 7.2+                   |

### Integrations {#integrations}

#### Compatibilité avec les frameworks web {#web-framework-compatibility}

Par défaut, Datadog **prend en charge tous les frameworks web PHP** immédiatement, soit par une instrumentation au niveau du framework, soit par un traçage web générique.

L'instrumentation au niveau du framework inclut le traçage des méthodes internes et le marquage spécifique au framework.

Le traçage web générique inclut un `web.request` span permettant de suivre la latence et les erreurs liées à l'appel, ainsi que des spans pour les bibliothèques prises en charge, par exemple les clients de bases de données et les clients HTTP.

Le tableau suivant énumère certains des frameworks et versions que Datadog trace avec succès.

**Frameworks web** :

| Module         | Versions                                | Type de prise en charge                | Niveau d'instrumentation           |
|:---------------|:----------------------------------------|:----------------------------|:--------------------------------|
| CakePHP        | 2.x, 3.x, 4.x, 5.x                      | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| CodeIgniter    | 2.x                                     | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| CodeIgniter    | 3.x                                     | Toutes les versions de PHP prises en charge  | Traçage web générique             |
| Drupal         |                                         | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| FuelPHP        | 1.1                                     | Toutes les versions de PHP prises en charge  | Traçage web générique             |
| Laminas        |                                         | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Laravel        | 4.2, 5.x, 6.x                           | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Laravel 8+     | 8.x, 9.x, 10.x, 11.x (traceur `0.52.0+`) | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Lumen          | 5.2+                                    | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Magento        | 1                                       | Toutes les versions de PHP prises en charge  | Traçage web générique             |
| Magento        | 2                                       | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Neos Flow      | 1.1                                     | Toutes les versions de PHP prises en charge  | Traçage web générique             |
| Phalcon        | 1.3, 3.4                                | Toutes les versions de PHP prises en charge  | Traçage web générique             |
| RoadRunner     | {{< tooltip text="SDK" tooltip="RoadRunner utilise deux systèmes de versionnage : le versionnage sémantique (3.x) pour le composant SDK, et le versionnage calendaire (2024.x) pour le serveur. Pour des raisons de compatibilité, référez-vous à la version du SDK." >}} 2.x, 3.x                           | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Slim           | 2.x, 3.x, 4.x                           | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Symfony        | 2.x, 3.3, 3.4, 4.x, 5.x, 6.x, 7.x       | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| WordPress      | 4.x, 5.x, 6.x                           | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Yii            | 2.0                                     | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Zend Framework | 1.12, 1.21                              | Toutes les versions de PHP prises en charge  | Instrumentation au niveau du framework |
| Zend Framework | 2.x                                     | Toutes les versions de PHP prises en charge  | Traçage web générique             |

Notez que même si vous ne voyez pas votre framework web dans cette liste, il est pris en charge nativement avec la dernière version du SDK.


Datadog étend continuellement la prise en charge du traçage approfondi des frameworks web PHP. Pour demander la prise en charge de métadonnées de span supplémentaires et des composants internes des frameworks, contactez notre formidable [équipe de support][3].

#### Compatibilité des bibliothèques CLI {#cli-library-compatibility}

Le traçage depuis le SAPI CLI est activé par défaut. Pour désactiver sélectivement le traçage des scripts PHP CLI, définissez `DD_TRACE_CLI_ENABLED=false`.

| Module          | Versions            | Type de prise en charge               |
|:----------------|:--------------------|:---------------------------|
| CakePHP Console | 2.x, 3.x            | Toutes les versions de PHP prises en charge |
| Laravel Artisan | 5.x, 8.x, 9.x, 10.x | Toutes les versions de PHP prises en charge |
| Symfony CLI     | 4.x, 5.x, 6.x, 7.x  | Toutes les versions de PHP prises en charge |

Pour demander la prise en charge de bibliothèques CLI supplémentaires, contactez notre formidable [équipe de support][3].

#### Compatibilité des Datastores {#datastore-compatibility}

| Module                                                                  | Versions                   | Type de prise en charge    |
|-------------------------------------------------------------------------|----------------------------|----------------------------|
| Amazon RDS (utilisant PDO ou MySQLi)                                        | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| Elasticsearch                                                           | 1+                         | Toutes les versions de PHP prises en charge |
| Eloquent                                                                | Versions prises en charge par Laravel | Toutes les versions de PHP prises en charge |
| Laravel Queues                                                          | Versions prises en charge par Laravel | Toutes les versions de PHP prises en charge |
| Memcache                                                                | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| Memcached                                                               | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| MongoDB - via l'extension [mongo][4]                                      | 1.4.x                      | Toutes les versions de PHP prises en charge |
| MySQLi                                                                  | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| PDO                                                                     | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| PhpRedis                                                                | 3, 4, 5                    | Toutes les versions de PHP prises en charge |
| Predis                                                                  | 1.1                        | Toutes les versions de PHP prises en charge |
| SQLSRV                                                                  | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |

**Remarque** : Redis 6.0+ prend en charge l'authentification intégrée aux commandes telles que `HELLO`, `MIGRATE` et `ACL SETUSER`.

  - **Datadog Trace Agent** : La version minimale requise et recommandée est `7.76.1` pour garantir que les paramètres d'authentification sont automatiquement masqués dans les métadonnées de trace.
  - **Datadog Lambda Extension** (environnements Serverless) : La version minimale requise est `v28.0.0`.

Pour demander la prise en charge de Datastores supplémentaires, contactez notre formidable [équipe de support][3].

#### Compatibilité des bibliothèques {#library-compatibility}

| Module            | Versions                   | Type de prise en charge               |
|:------------------|:---------------------------|:---------------------------|
| [php-amqplib][10] | 2.x, 3.x                   | PHP 7.1+                   |
| Curl              | *(Toute version de PHP prise en charge)*      | Toutes les versions de PHP prises en charge |
| Guzzle            | 5.x, 6.x, 7.x              | Toutes les versions de PHP prises en charge |
| Laravel Queue     | Versions prises en charge par Laravel | Toutes les versions de PHP prises en charge |
| [OpenAI][11]      | Versions OpenAI prises en charge  | Toutes les versions de PHP prises en charge |
| Symfony Messenger | 4.4, 5.x, 6.x, 7.x         | Toutes les versions de PHP prises en charge |


Pour demander la prise en charge de bibliothèques supplémentaires, contactez notre formidable [équipe de support][3].

### PCNTL {#pcntl}

Datadog prend en charge le traçage des processus forqués à l'aide de [pcntl][7]. Lorsqu'un appel à `pcntl_fork` est détecté, un span dédié est créé et le processus forqué est instrumenté. Ceci peut être désactivé avec `DD_TRACE_FORKED_PROCESS`. Consultez la [page de configuration de la bibliothèque][9] pour plus de détails.

Si l'application appelle `pcntl_unshare(CLONE_NEWUSER);` et que le traceur est installé, elle subit un plantage fatal. Cela se produit parce que `unshare` avec `CLONE_NEWUSER` exige que le processus [ne soit pas multithreadé][8], tandis que le traceur PHP utilise un fil d'exécution distinct pour envoyer les traces au Datadog Agent sans bloquer le processus principal.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-php
[2]: https://www.datadoghq.com/support/
[3]: /fr/help
[4]: https://pecl.php.net/package/mongo
[7]: https://www.php.net/manual/en/book.pcntl.php
[8]: https://man7.org/linux/man-pages/man2/unshare.2.html
[9]: /fr/tracing/trace_collection/library_config/php/#environment-variable-configuration
[10]: https://github.com/php-amqplib/php-amqplib
[11]: https://github.com/openai-php/client