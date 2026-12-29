---
aliases:
- /fr/opentelemetry/interoperability/environment_variable_support
- /fr/opentelemetry/config/environment_variable_support/
description: Configurez les SDK DDOT et les variables d'environnement OpenTelemetry
  lues par les SDK Datadog, avec l'équivalent Datadog et la prise en charge de chaque
  variable par langage.
further_reading:
- link: /tracing/trace_collection/library_config/dotnet-core
  tag: Documentation
  text: Configuration du SDK .NET Core
- link: /tracing/trace_collection/library_config/dotnet-framework
  tag: Documentation
  text: Configuration du SDK .NET Framework
- link: /tracing/trace_collection/library_config/go
  tag: Documentation
  text: Configuration du SDK Go
- link: /tracing/trace_collection/library_config/java
  tag: Documentation
  text: Configuration du SDK Java
- link: /tracing/trace_collection/library_config/nodejs
  tag: Documentation
  text: Configuration du SDK Node.js
- link: /tracing/trace_collection/library_config/php
  tag: Documentation
  text: Configuration du SDK PHP
- link: /tracing/trace_collection/library_config/python
  tag: Documentation
  text: Configuration du SDK Python
- link: /tracing/trace_collection/library_config/ruby
  tag: Documentation
  text: Configuration du SDK Ruby
title: Configuration du SDK OpenTelemetry
---
Les SDK DDOT implémentent les API OpenTelemetry pour les traces, les métriques et les logs, et lisent les variables d'environnement standard du SDK OpenTelemetry (`OTEL_*`). Vous pouvez conserver votre configuration OpenTelemetry existante lors de l'adoption des SDK DDOT, et n'utiliser que quelques paramètres Datadog (`DD_*`) pour les fonctionnalités spécifiques à Datadog.

Cette page décrit les variables d'environnement permettant de configurer les SDK DDOT, y compris les différences de prise en charge selon le langage. Elle couvre également les SDK Datadog pour Ruby et PHP, qui lisent ces variables d'environnement OpenTelemetry pour les API OpenTelemetry Metrics et Logs, mais ne sont pas des SDK DDOT.

Les règles de priorité sur cette page décrivent comment les *SDK DDOT* déterminent les attributs de ressource OpenTelemetry à partir de la configuration (par exemple, `service.name`, `deployment.environment.name`, `service.version`).

<div class="alert alert-danger">
  Pour éviter que des valeurs en double n'apparaissent dans Datadog pour la même clé de tag, ne définissez pas à la fois les variables d'environnement Datadog (<code>DD_*</code>) et OpenTelemetry (<code>OTEL_*</code>) pour le même concept. Choisissez une convention.
  <br>
  Consultez la <a href="/tracing/trace_collection/library_config/">page de configuration du SDK</a> correspondante pour connaître les valeurs par défaut et obtenir plus d'informations.
</div>

## Configuration des SDK DDOT {#ddot-sdk-configuration}

Configurez les SDK DDOT avec des variables d'environnement. Dans chaque langage, ces variables activent les SDK DDOT :

```shell
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
```

Les paramètres de logs dépendent du langage :

| Langage | `DD_LOGS_OTEL_ENABLED` | `DD_LOGS_INJECTION` | Pourquoi |
|---|---|---|---|
| Java | `true` | `true` | |
| .NET | `false` | `true` | Avec `true`, le SDK DDOT exporte également les `ILogger` logs via OTLP, ce qui duplique les logs collectés depuis la sortie standard |
| Node.js | `false` | `true` | Avec `true`, l'injection de logs est désactivée |
| Python | `false` | `true` | Avec `true`, le SDK DDOT exporte également les `logging` logs via OTLP, ce qui duplique les logs collectés depuis la sortie standard |
| Go | `true` | Non disponible | Corrélez les logs avec les traces dans le code, par exemple avec un hook logrus |

Chaque [page dédiée à un langage][22] fournit la configuration complète, notamment la configuration de base et celle du Datadog Agent pour les modules complémentaires des SDK DDOT.

### Échantillonnage et métriques de trace {#sampling-and-trace-metrics}

Les SDK DDOT appliquent l'échantillonnage avant l'exportation OTLP et enregistrent la probabilité d'échantillonnage dans le `tracestate` des spans. Utilisez les versions ci-dessous et un [récepteur compatible][24] pour extrapoler les métriques de trace à partir de cette probabilité.

| SDK DDOT | Version minimale pour la probabilité d'échantillonnage dans les spans OTLP |
| --- | --- |
| Java | [1.67.0][25] |
| Python | [4.15.0][26] |
| Node.js | [6.20.0][27] ou [5.131.0][28] |
| Go | [2.11.0][29] |
| .NET | [3.55.0][30] |

## Exigences réseau {#network-requirements}

{{% otel-network-requirements %}}

## Configurer les signaux {#configure-signals}

Configurez les traces, les métriques et les logs dans les SDK DDOT avec les variables d'environnement suivantes. Définissez explicitement les valeurs pour les signaux que vous collectez. Consultez [Instrumentation basée sur le code avec l'API OpenTelemetry][14] pour obtenir des instructions de configuration.

Pour les valeurs par défaut spécifiques au langage et les paramètres supplémentaires, consultez :

| Langage du SDK | Référence de configuration |
|---|---|
| .NET | [.NET Core][1] ou [.NET Framework][2] |
| Go | [Configuration du SDK Go][3] |
| Java | [Configuration du SDK Java][4] |
| Node.js | [Configuration du SDK Node.js][5] |
| PHP | [Configuration du SDK PHP][6] |
| Python | [Configuration du SDK Python][7] |
| Ruby | [Configuration du SDK Ruby][8] |

`DD_TRACE_OTEL_ENABLED`
: **Description**: Active la prise en charge de l'API OpenTelemetry Traces. <br>
**Configuration**: Définissez `DD_TRACE_OTEL_ENABLED=true` pour activer la prise en charge de l'API. Pour exporter des traces via OTLP, définissez également `OTEL_TRACES_EXPORTER=otlp`. L'activation de la prise en charge de l'API seule ne modifie pas l'exportateur de traces. Consultez [DDOT SDK OTLP trace export][17] pour obtenir les instructions de configuration.

`DD_TRACE_OTEL_SEMANTICS_ENABLED`
: **Description**: Active les conventions sémantiques OpenTelemetry pour les traces. <br>
**Valeur par défaut**: `false`<br>
**Notes**: Pour obtenir des conseils sur l'instrumentation HTTP et la version du SDK, consultez [Sémantique des traces OpenTelemetry][21].

`DD_METRICS_OTEL_ENABLED`
: **Description**: Active la collecte et l'exportation OTLP des métriques générées par l'API Metrics d'OpenTelemetry. <br>
**Configuration**: Définissez `DD_METRICS_OTEL_ENABLED=true` pour activer la prise en charge des métriques et `OTEL_METRICS_EXPORTER=otlp` pour sélectionner l'exportation OTLP.

`DD_LOGS_OTEL_ENABLED`
: **Description** : Permet au SDK de collecter des logs à partir des API et bibliothèques de journalisation prises en charge et de les exporter au format OTLP. <br>
**Configuration** : Définissez `DD_LOGS_OTEL_ENABLED=true` pour activer la collecte des logs. Définissez `DD_LOGS_OTEL_ENABLED=false` pour désactiver la collecte automatique des logs. La valeur recommandée dépend du langage. Consultez [Configuration des SDK DDOT](#ddot-sdk-configuration).

### Exporter les métriques d'exécution via OTLP {#export-runtime-metrics-over-otlp}

Pour collecter les métriques d'exécution et les exporter via OTLP, utilisez un SDK qui répond aux [prérequis des métriques d'exécution][20] et définissez :

```text
DD_RUNTIME_METRICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
OTEL_METRICS_EXPORTER=otlp
```

Le SDK envoie les métriques d'exécution à l'endpoint de métriques OTLP configuré. Pour les paramètres de l'endpoint, consultez [configuration OTLP spécifique aux métriques][18].

## Configuration générale du SDK {#general-sdk-configuration}
Les SDK Datadog prennent en charge les options générales suivantes du SDK OpenTelemetry. Pour plus d'informations, consultez la [documentation OpenTelemetry][9] associée.

`OTEL_SERVICE_NAME`
: **Convention Datadog**: `DD_SERVICE`<br>
Définit l'attribut de ressource `service.name` <br>
**Notes** : Le SDK utilise cette variable comme l'une des entrées de l'attribut de ressource `service.name` final. Consultez les `service.name` notes figurant sous `OTEL_RESOURCE_ATTRIBUTES` pour connaître l'ordre de priorité complet.<br>

`OTEL_LOG_LEVEL`
: **Convention Datadog**: `DD_LOG_LEVEL`<br>
Niveau de log utilisé par l'enregistreur du SDK<br>
**Notes** : Un niveau de log debug correspond également à `DD_TRACE_DEBUG=true`<br>
Dans les SDK Node.js et PHP, cela correspond à `DD_TRACE_LOG_LEVEL` <br>
Dans le SDK Go, seules les valeurs mappées entre `OTEL_LOG_LEVEL` et `DD_TRACE_DEBUG` sont prises en charge : <br>
  - `info`|`false`
  - `debug`|`true`<br>
**Non pris en charge par** : les SDK Python, .NET, Ruby et Go<br>

`OTEL_PROPAGATORS`
: **Convention Datadog**: `DD_TRACE_PROPAGATION_STYLE`<br>
Propagateurs à utiliser sous forme de liste séparée par des virgules<br>
**Notes** : Les seules valeurs prises en charge pour la plupart des SDK Datadog sont `tracecontext`, `b3`, `b3multi`, `none`, `datadog`. `xray` est également pris en charge pour le SDK Java<br>
Les valeurs doivent être dédupliquées pour enregistrer un `Propagator` une seule fois<br>

`OTEL_TRACES_SAMPLER & OTEL_TRACES_SAMPLER_ARG`
: **Convention Datadog** : `DD_TRACE_SAMPLE_RATE`<br>
`OTEL_TRACES_SAMPLER` : échantillonneur à utiliser pour les traces et `OTEL_TRACES_SAMPLER_ARG` : chaîne de caractères à utiliser comme argument de l'échantillonneur<br>
**Notes** : La valeur spécifiée n'est utilisée que si `OTEL_TRACES_SAMPLER` est défini. Chaque type d'échantillonneur définit sa propre entrée attendue, le cas échéant. Toute entrée invalide ou non reconnue DOIT être consignée et DOIT être ignorée par ailleurs. Dans de tels cas, l'implémentation DOIT se comporter comme si `OTEL_TRACES_SAMPLER_ARG` n'était pas défini<br>
Valeurs mappées entre `OTEL_TRACES_SAMPLER` et `DD_TRACE_SAMPLE_RATE` : <br>
  - `parentbased_always_on`|`1.0`
  - `parentbased_always_off`|`0.0`
  - `parentbased_traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`
  - `always_on`|`1.0`
  - `always_off`|`0.0`
  - `traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`

`OTEL_TRACES_EXPORTER`
: **Description** : Sélectionne l'exportateur de traces. <br>
**Configuration** : Définissez `otlp` pour exporter les traces via OTLP. Pour désactiver le traçage Datadog, définissez `DD_TRACE_ENABLED=false`. Suivez les instructions de [l'exportation des traces OTLP avec le SDK DDOT][17] pour configurer l'exportation des traces OTLP.

`OTEL_METRICS_EXPORTER`
: **Description** : Spécifie l'exportateur de métriques à utiliser. <br>
**Notes** : Les seules valeurs acceptées sont `otlp` et `none`. Une valeur de `none` désactive l'émission de métriques OTel, ainsi que les métriques d'exécution APM (équivalent à `DD_RUNTIME_METRICS_ENABLED=false`) <br>
**Par défaut** : `otlp`

`OTEL_RESOURCE_ATTRIBUTES`
: **Convention Datadog** : `DD_TAGS` <br>
**Description** : Paires clé-valeur à utiliser comme attributs de ressource OpenTelemetry. <br>
**Notes** : Le SDK résout les paramètres qui se chevauchent en utilisant d'abord la configuration Datadog (`DD_*`).
    - `service.name` (correspond à `DD_SERVICE`) : Le SDK résout la valeur avec la priorité suivante : <br>
        1. Valeur de `DD_SERVICE` <br>
        2. Valeur de `OTEL_SERVICE_NAME` <br>
        3. Valeur de la clé `service` dans `DD_TAGS` <br>
        4. Valeur de la clé `service.name` dans `OTEL_RESOURCE_ATTRIBUTES`
    - `deployment.environment.name` (correspond à `DD_ENV`) : Le SDK résout la valeur avec la priorité suivante : <br>
        1. Valeur de `DD_ENV` <br>
        2. Valeur de la clé `env` dans `DD_TAGS` <br>
        3. Valeur de la clé `deployment.environment.name` dans `OTEL_RESOURCE_ATTRIBUTES` <br>
        4. Valeur de `deployment.environment` dans `OTEL_RESOURCE_ATTRIBUTES`
    - `service.version` (correspond à `DD_VERSION`) : Le SDK résout la valeur avec la priorité suivante : <br>
        1. Valeur de `DD_VERSION` <br>
        2. Valeur de la clé `version` dans `DD_TAGS` <br>
        3. Valeur de la clé `service.version` dans `OTEL_RESOURCE_ATTRIBUTES`
    - **Attributs supplémentaires** : Peuvent être ajoutés via la configuration `DD_TAGS`, ou `OTEL_RESOURCE_ATTRIBUTES` si `DD_TAGS` n'est pas défini.

  <div class="alert alert-danger">
    Bien que le SDK résolve ces paramètres en interne pour la télémétrie émise, le Datadog Agent collecte les tags de toutes les sources configurées sans les remplacer. La configuration du service/de l'environnement/de la version à l'aide de plusieurs entrées (par exemple, à la fois <code>DD_ENV</code> et <code>OTEL_RESOURCE_ATTRIBUTES</code>) peut entraîner l'apparition de plusieurs valeurs dans Datadog (par exemple, <code>env:prod</code> et <code>env:dev</code>).
    Pour éviter les doublons, configurez chaque concept en utilisant une seule convention.
  </div>

`OTEL_SDK_DISABLED`
: **Description**: Désactive la prise en charge d'OpenTelemetry pour les traces, les métriques et les logs. <br>
**Remarques**: Lorsque ce paramètre est défini sur `true`, il définit en pratique `DD_TRACE_OTEL_ENABLED=false`, `DD_LOGS_OTEL_ENABLED=false` et `DD_METRICS_OTEL_ENABLED=false`.<br>
**SDK Ruby et Go**: Le SDK OpenTelemetry s'active automatiquement lors de l'importation et de la configuration, ce paramètre n'est donc pas applicable.

## Configuration de l'exportateur OTLP {#otlp-exporter-configuration}
Les SDK DDOT prennent en charge les options suivantes de l'[exportateur OTLP OpenTelemetry][13].

Les variables spécifiques aux signaux (comme `OTEL_EXPORTER_OTLP_METRICS_PROTOCOL`) sont toujours prioritaires sur leurs homologues généraux (comme `OTEL_EXPORTER_OTLP_PROTOCOL`).

### Configuration OTLP générale {#general-otlp-configuration}

`OTEL_EXPORTER_OTLP_PROTOCOL`
: **Description**: Spécifie le protocole de transport à utiliser pour tous les signaux, sauf si un autre protocole est défini. <br>
**Valeurs acceptées**: `grpc`, `http/protobuf`, `http/json`. <br>
**Par défaut**: Dépend du SDK. Le SDK Datadog vise à correspondre au protocole par défaut du SDK OpenTelemetry amont correspondant pour ce langage.

`OTEL_EXPORTER_OTLP_ENDPOINT`
: **Description**: Spécifie l'URL de base pour envoyer les données OTLP de tous les signaux, sauf si une autre URL est définie. <br>
**Par défaut (gRPC)**: `http://localhost:4317`. <br>
**Par défaut (HTTP)**: `http://localhost:4318`.

`OTEL_EXPORTER_OTLP_HEADERS`
: **Description**: Spécifie une liste de paires clé-valeur séparées par des virgules à utiliser comme en-têtes sur toutes les requêtes OTLP sortantes (par exemple, `api-key=key,other-config=value`).

`OTEL_EXPORTER_OTLP_TIMEOUT`
: **Description**: Spécifie le délai d'attente (en millisecondes) pour toutes les requêtes OTLP sortantes, sauf indication contraire. <br>
**Par défaut**: `10000` (10 s).

### Configuration OTLP spécifique aux métriques {#metrics-specific-otlp-configuration}

Pour la spécification de ces variables, consultez la [documentation de l'exportateur de métriques OTLP OpenTelemetry][15].

`OTEL_EXPORTER_OTLP_METRICS_PROTOCOL`
: **Description**: Spécifie le protocole de transport OTLP à utiliser pour les données de métriques. Prend le pas sur le `OTEL_EXPORTER_OTLP_PROTOCOL` général. <br>
**Valeurs acceptées**: `grpc`, `http/protobuf`, `http/json`. <br>
**Par défaut**: Dépend du SDK. Le SDK Datadog vise à correspondre au protocole par défaut du SDK OpenTelemetry amont correspondant pour ce langage.

`OTEL_EXPORTER_OTLP_METRICS_ENDPOINT`
: **Description**: Spécifie l'URL pour l'envoi des données de métriques OTLP. Prend le pas sur le `OTEL_EXPORTER_OTLP_ENDPOINT` général. <br>
**Par défaut (gRPC)**: `http://localhost:4317`. <br>
**Par défaut (HTTP)**: `http://localhost:4318/v1/metrics`. <br>
**Notes**: Pour les protocoles HTTP, le SDK ajoute automatiquement `/v1/metrics` lorsqu'il revient au `OTEL_EXPORTER_OTLP_ENDPOINT` général.

`OTEL_EXPORTER_OTLP_METRICS_HEADERS`
: **Description**: Spécifie une liste de paires clé-valeur séparées par des virgules à utiliser comme en-têtes sur les requêtes de métriques OTLP sortantes (par exemple, `api-key=key,other-config=value`). Prend le pas sur le `OTEL_EXPORTER_OTLP_HEADERS` général.

`OTEL_EXPORTER_OTLP_METRICS_TIMEOUT`
: **Description**: Spécifie le délai d'attente (en millisecondes) pour une seule requête de métriques OTLP sortante. Prend le pas sur le `OTEL_EXPORTER_OTLP_TIMEOUT` général. <br>
**Par défaut**: `10000` (10 s).

### Configuration OTLP spécifique aux logs {#logs-specific-otlp-configuration}

`OTEL_EXPORTER_OTLP_LOGS_PROTOCOL`
: **Description**: Spécifie le protocole de transport OTLP pour les logs. Prend le pas sur `OTEL_EXPORTER_OTLP_PROTOCOL`.
: **Valeurs acceptées** : `grpc`, `http/protobuf`, `http/json` <br>
: **Par défaut** : dépend du SDK. Le SDK Datadog vise à correspondre au protocole par défaut du SDK OpenTelemetry amont correspondant pour ce langage.

`OTEL_EXPORTER_OTLP_LOGS_ENDPOINT`
: **Description** : Spécifie l'URL pour l'envoi des logs OTLP. Prend le pas sur `OTEL_EXPORTER_OTLP_ENDPOINT`.
: **Par défaut (gRPC)** : `http://localhost:4317`
: **Par défaut (HTTP)** : `http://localhost:4318/v1/logs`

`OTEL_EXPORTER_OTLP_LOGS_HEADERS`
: **Description** : Spécifie une liste de paires clé-valeur séparées par des virgules à utiliser comme en-têtes sur les requêtes de logs OTLP sortantes. Prend le pas sur le `OTEL_EXPORTER_OTLP_HEADERS` général.

`OTEL_EXPORTER_OTLP_LOGS_TIMEOUT`
: **Description** : Spécifie le délai d'attente (en millisecondes) pour une requête de logs OTLP sortante unique. Prend le pas sur le `OTEL_EXPORTER_OTLP_TIMEOUT` général. <br>
**Par défaut** : `10000` (10 s).

## Configuration du SDK de métriques OpenTelemetry {#opentelemetry-metrics-sdk-configuration}

Les SDK Datadog prennent en charge les options suivantes du SDK de métriques OpenTelemetry.

`OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`
: **Description** : Spécifie l'agrégation `temporality` à utiliser pour chaque type d'instrument. <br>
**Valeurs acceptées** : `Cumulative`, `Delta`, `LowMemory`. Pour plus de détails, consultez la [spécification OpenTelemetry][15]. <br>
**Par défaut** : `delta` <br>
**Notes** : Cette valeur par défaut `delta` est la [configuration recommandée par Datadog][16] et diffère de la valeur par défaut de la spécification OpenTelemetry.

`OTEL_METRIC_EXPORT_INTERVAL`
: **Description** : Spécifie l'intervalle de temps (en millisecondes) entre les tentatives d'exportation de métriques. <br>
**Par défaut** : `10000` (10 s) <br>
**Notes** : Cette valeur par défaut est la configuration recommandée par Datadog et diffère de la valeur par défaut de 60 000 ms de la spécification OpenTelemetry.

`OTEL_METRIC_EXPORT_TIMEOUT`
: **Description** : Spécifie le temps maximal autorisé (en millisecondes) pour collecter et exporter les métriques. <br>
**Par défaut** : `7500` (7,5 s) <br>
**Notes** : Cette valeur par défaut est la configuration recommandée par Datadog et diffère de la valeur par défaut de 30 000 ms de la spécification OpenTelemetry.

## Configuration du SDK OpenTelemetry Logs {#opentelemetry-logs-sdk-configuration}

Les SDK Datadog prennent en charge les options suivantes du SDK OpenTelemetry Logs.

`OTEL_LOGS_EXPORTER`
: **Description** : Configure l'exportateur de logs OpenTelemetry. <br>
**Configuration** : Suivez [OpenTelemetry Logs API][23] pour configurer l'exportation des logs. Pour désactiver la collecte automatique des logs, définissez `DD_LOGS_OTEL_ENABLED=false`.

`OTEL_BLRP_MAX_QUEUE_SIZE`
: **Description** : Le nombre maximal d'enregistrements de logs à conserver en mémoire. Les nouveaux enregistrements sont écartés lorsque la limite est atteinte. <br>
**Par défaut** : `2048`

`OTEL_BLRP_SCHEDULE_DELAY`
: **Description** : L'intervalle de temps (en millisecondes) entre deux opérations d'exportation consécutives. <br>
**Par défaut** : `1000` (1 s)

`OTEL_BLRP_EXPORT_TIMEOUT`
: **Description** : La durée maximale (en millisecondes) autorisée pour une seule exportation avant annulation. <br>
**Par défaut** : `30000` (30 s)

`OTEL_BLRP_MAX_EXPORT_BATCH_SIZE`
: **Description** : Le nombre maximal d'enregistrements de logs dans une seule charge utile OTLP. <br>
**Par défaut** : `512`

## Configuration spécifique à Java {#java-specific-configuration}
Les SDK Datadog prennent en charge les options de configuration OpenTelemetry spécifiques à Java suivantes. Pour plus d'informations, consultez la [documentation OpenTelemetry sur la configuration de l'agent Java][10].

`OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED`
: **Convention Datadog** : `!DD_INTEGRATIONS_ENABLED` <br>
Définissez la valeur sur `false` pour désactiver toute instrumentation dans l'Agent<br>
**Remarques** : Valeurs mappées entre `OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED` et `DD_INTEGRATIONS_ENABLED` :<br>
  - `true`|`false`
  - `false`|`true`

`OTEL_INSTRUMENTATION_[NAME]_ENABLED`
: **Description** : Active ou désactive l'instrumentation OTel de remplacement nommée<br>

`OTEL_JAVAAGENT_CONFIGURATION_FILE`
: **Convention Datadog** : `DD_TRACE_CONFIG` <br>
Chemin d'accès au fichier de propriétés Java valide contenant la configuration de l'Agent<br>
**Remarques** : Lorsque `OTEL_JAVAAGENT_CONFIGURATION_FILE` et `DD_TRACE_CONFIG` sont tous deux définis, le SDK applique la configuration des deux fichiers. Il s'agit d'une exception à la règle habituelle, où le paramètre Datadog remplace celui d'OTel<br>

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_REQUEST_HEADERS`
: **Convention Datadog** : `DD_TRACE_REQUEST_HEADER_TAGS` <br>
Une liste de noms d'en-tête HTTP séparés par des virgules. Les instrumentations de client HTTP capturent les valeurs d'en-tête de requête HTTP pour tous les noms d'en-tête configurés<br>
**Remarques** : Le fait de taguer les en-têtes, configuré à l'aide des variables d'environnement OTel, suit la convention de nommage des tags OTel `http.request.header.<header-name>` plutôt que la convention Datadog `http.request.headers.<header-name>`<br>

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_RESPONSE_HEADERS`
: **Convention Datadog** : `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
Une liste de noms d'en-tête HTTP séparés par des virgules. Les instrumentations de client HTTP capturent les valeurs d'en-tête de réponse HTTP pour tous les noms d'en-tête configurés<br>
**Remarques** : Le fait de taguer les en-têtes, configuré à l'aide des variables d'environnement OTel, suit la convention de nommage des tags OTel `http.response.header.<header-name>` plutôt que la convention Datadog `http.response.headers.<header-name>`<br>

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_REQUEST_HEADERS`
: **Convention Datadog** : `DD_TRACE_REQUEST_HEADER_TAGS` <br>
Une liste de noms d'en-tête HTTP séparés par des virgules. Les instrumentations de serveur HTTP capturent les valeurs d'en-tête de requête HTTP pour tous les noms d'en-tête configurés<br>
**Remarques** : Le fait de taguer les en-têtes, configuré à l'aide des variables d'environnement OTel, suit la convention de nommage des tags OTel `http.request.header.<header-name>` plutôt que la convention Datadog `http.request.headers.<header-name>`<br>

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_RESPONSE_HEADERS`
: **Convention Datadog** : `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
Une liste de noms d'en-tête HTTP séparés par des virgules. Les instrumentations de serveur HTTP capturent les valeurs des en-têtes de réponse HTTP pour tous les noms d'en-tête configurés<br>
**Remarques** : Le fait de taguer les en-têtes, configuré à l'aide des variables d'environnement OTel, suit la convention de nommage des tags OTel `http.response.header.<header-name>` plutôt que la convention Datadog `http.response.headers.<header-name>`<br>

`OTEL_JAVAAGENT_EXTENSIONS`
: **Convention Datadog** : `DD_TRACE_EXTENSIONS_PATH` <br>
Une liste de chemins séparés par des virgules vers des fichiers jar d'extension ou des dossiers contenant des fichiers jar. Si vous pointez vers un dossier, chaque fichier jar dans ce dossier est traité comme une extension séparée et indépendante. <br>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/library_config/dotnet-core
[2]: /fr/tracing/trace_collection/library_config/dotnet-framework
[3]: /fr/tracing/trace_collection/library_config/go
[4]: /fr/tracing/trace_collection/library_config/java
[5]: /fr/tracing/trace_collection/library_config/nodejs
[6]: /fr/tracing/trace_collection/library_config/php
[7]: /fr/tracing/trace_collection/library_config/python
[8]: /fr/tracing/trace_collection/library_config/ruby
[9]: https://opentelemetry.io/docs/specs/otel/configuration/SDK-environment-variables/#general-SDK-configuration
[10]: https://opentelemetry.io/docs/zero-code/java/agent/configuration/#configuring-the-agent
[11]: https://opentelemetry.io/docs/specs/semconv/resource/#semantic-attributes-with-dedicated-environment-variable
[12]: /fr/tracing/trace_collection/library_config/_index
[13]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[14]: /fr/opentelemetry/instrument/code_based_instrumentation/
[15]: https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/otlp/#additional-environment-variable-configuration
[16]: /fr/opentelemetry/guide/otlp_delta_temporality/
[17]: #ddot-sdk-configuration
[18]: #metrics-specific-otlp-configuration
[20]: /fr/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
[21]: #ddot-sdk-configuration
[22]: /fr/opentelemetry/instrument/manually_managed_sdks/
[23]: /fr/opentelemetry/instrument/code_based_instrumentation/logs/
[24]: /fr/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[25]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[26]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[27]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[28]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[29]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[30]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0