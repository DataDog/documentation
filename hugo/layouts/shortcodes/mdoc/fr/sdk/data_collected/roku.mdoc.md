<!--
This partial contains data collected information for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK RUM Roku génère des événements auxquels sont associés de la télémétrie et des attributs. La télémétrie correspond à des valeurs quantifiables qui peuvent être utilisées pour des mesures liées à l'événement. Les attributs sont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regrouper par) dans les analyses.

Chaque événement RUM possède tous les [attributs par défaut](#default-attributes-roku), par exemple le type d'appareil (`device.type`) et les informations sur l'utilisateur, telles que son nom (`usr.name`) et son pays (`geo.country`).

Il existe des [attributs supplémentaires spécifiques à un type d'événement donné](#event-specific-attributes-roku). Par exemple, la télémétrie `view.loading_time` est associée aux événements de vue, et l'attribut `resource.method` est associé aux événements de ressource.

| Type d'événement | Durée de conservation | Description                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session    | 30 jours   | Une session représente l'activité d'un utilisateur réel sur votre chaîne Roku. Elle commence lorsque l'utilisateur lance la chaîne, et la session reste active tant que l'utilisateur reste actif. Au cours du parcours utilisateur, tous les événements RUM générés dans le cadre de la session partagent le même attribut `session.id`. **Remarque :** La session se réinitialise après 15 minutes d'inactivité. Si la chaîne plante ou est arrêtée par le système d'exploitation Roku, la session est réinitialisée. |
| Vue       | 30 jours   | Une vue représente un écran unique (ou un segment d'écran) sur votre chaîne Roku. Une vue commence lorsque vous appelez la fonction `startView` et s'arrête lorsqu'une nouvelle vue est démarrée. Chaque occurrence est classée comme une vue distincte. Pendant qu'un utilisateur reste sur une vue, les attributs d'événement RUM (Erreurs, Ressources et Actions) sont attachés à la vue avec un `view.id` unique.                                                                               |
| Ressource   | 15 jours   | Une ressource représente les requêtes réseau vers des hôtes propriétaires, des API et des fournisseurs tiers dans votre chaîne Roku. Toutes les requêtes générées au cours d'une session utilisateur sont attachées à la vue avec un `resource.id` unique.                                                                                                                                                                                                                        |
| Erreur      | 30 jours   | Une erreur représente une exception ou un plantage émis par la chaîne Roku et associé à la vue dans laquelle il se produit.                                                                                                                                                                                                                                                                                                                               |
| Action     | 30 jours   | Une action représente l'activité de l'utilisateur dans votre chaîne Roku (comme un clic sur la télécommande). Chaque action est rattachée à un `action.id` unique associé à la vue dans laquelle elle est générée.                                                                                                                                                                                                                                                               |
| Tâche longue  | 15 jours   | Un événement de tâche longue est généré pour toute tâche dans l'application qui bloque le thread principal pendant une durée supérieure au seuil spécifié.                                                                                                                                                                                                                                                                                                   |

Le diagramme suivant illustre la hiérarchie des événements RUM :

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Hiérarchie des événements RUM" style="width:50%;" /%}

## Attributs par défaut {% #default-attributes-roku %}

RUM collecte automatiquement des attributs communs pour tous les événements ainsi que des attributs spécifiques à chaque événement listé ci-dessous. Vous pouvez également choisir d'enrichir vos données de session utilisateur en suivant des [événements supplémentaires][2] ou en [ajoutant des attributs personnalisés][2] aux événements par défaut en fonction des besoins de suivi de votre application et d'analyse métier.

### Attributs principaux communs {% #common-core-attributes %}

| Nom de l'attribut   | Type    | Description                                                                         |
| ---------------- | ------- | ----------------------------------------------------------------------------------- |
| `date`           | entier | Début de l'événement en millisecondes depuis l'origine des temps Unix.                                      |
| `type`           | chaîne  | Le type de l'événement (par exemple, `view` ou `resource`).                          |
| `service`        | chaîne  | Le [nom de service unifié][4] pour cette application utilisé pour corréler les sessions utilisateur. |
| `application.id` | chaîne  | L'ID d'application Datadog.                                                         |

### Appareil {% #device %}

Les attributs suivants liés à l'appareil sont automatiquement rattachés à tous les événements collectés par Datadog :

| Nom de l'attribut                       | Type   | Description                                                                                             |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------- |
| `device.type`                        | chaîne | Le type d'appareil tel que rapporté par l'appareil (User-Agent système).                                          |
| `device.brand`                       | chaîne | Marque de l'appareil telle que rapportée par l'appareil (User-Agent système).                                         |
| `device.model`                       | chaîne | Modèle de l'appareil tel que rapporté par l'appareil (User-Agent système).                                         |
| `device.name`                        | chaîne | Nom de l'appareil tel que rapporté par l'appareil (User-Agent système).                                          |

### Système d'exploitation {% #operating-system %}

Les attributs liés au système d'exploitation suivants sont automatiquement joints à tous les événements collectés par Datadog :

| Nom de l'attribut     | Type   | Description                                                         |
| ------------------ | ------ | ------------------------------------------------------------------- |
| `os.name`          | chaîne | Nom du système d'exploitation tel que rapporté par l'appareil (User-Agent système).          |
| `os.version`       | chaîne | Version du système d'exploitation telle que rapportée par l'appareil (User-Agent système).       |
| `os.version_major` | chaîne | Version majeure du système d'exploitation telle que rapportée par l'appareil (User-Agent système). |

### Géolocalisation {% #geolocation %}

Les attributs suivants sont liés à la géolocalisation des adresses IP.

**Remarque :** Si vous souhaitez arrêter la collecte des attributs de géolocalisation, modifiez le paramètre dans les [détails de votre application][9].

| Nom de l'attribut            | Type   | Description                                                                                                                               |
| :------------------------ | :----- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `geo.country`             | chaîne | Nom du pays.                                                                                                                      |
| `geo.country_iso_code`    | chaîne | Code ISO du pays (par exemple, `US` pour les États-Unis ou `FR` pour la France).                                                     |
| `geo.country_subdivision` | chaîne | Nom du premier niveau de subdivision du pays (par exemple, `California` aux États-Unis ou le département `Sarthe` en France). |
| `geo.continent_code`      | chaîne | Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA` ou `OC`).                                                                  |
| `geo.continent`           | chaîne | Nom du continent (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` ou `Oceania`).                    |
| `geo.city`                | chaîne | Le nom de la ville (par exemple, `San Francisco`, `Paris` ou `New York`).                                                              |

### Attributs utilisateur globaux {% #global-user-attributes %}

Vous pouvez activer globalement le [suivi des informations utilisateur][5] pour collecter et appliquer des attributs utilisateur à tous les événements RUM.

| Nom de l'attribut | Type   | Description             |
| -------------- | ------ | ----------------------- |
| `user.id`      | chaîne | Identifiant de l'utilisateur. |
| `usr.name`     | chaîne | Nom de l'utilisateur.       |
| `usr.email`    | chaîne | E-mail de l'utilisateur.      |

## Attributs spécifiques à l'événement {% #event-specific-attributes-roku %}

La télémétrie correspond à des valeurs quantifiables qui peuvent être utilisées pour des mesures liées à l'événement. Les attributs sont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regrouper par) dans les analyses.

### Attributs de session {% #session-attributes %}

| Nom de l'attribut            | Type        | Description                                                                       |
| ------------------------- | ----------- | --------------------------------------------------- |
| `session.action.count`    | number      | Nombre total d'actions collectées pour cette session.    |
| `session.error.count`     | number      | Nombre total d'erreurs collectées pour cette session.     |
| `session.id`                | string  | ID unique de la session.                                                                                                                                                                                     |
| `session.initial_view.name` | string  | Nom de la vue initiale de la session.                                                                                                                                                                      |
| `session.initial_view.url`  | string  | URL de la vue initiale de la session.                                                                                                                                                                       |
| `session.ip`                | string  | Adresse IP de la session extraite de la connexion TCP de l'ingestion. Si vous souhaitez arrêter la collecte de cet attribut, modifiez le paramètre dans les [détails de votre application][8].                                |
| `session.is_active`         | Boolean | Indique si la session est actuellement active. La session se termine si un utilisateur quitte l'application ou ferme la fenêtre du navigateur et expire après 4 heures d'activité ou 15 minutes d'inactivité. |
| `session.last_view.name`    | string  | Nom de la dernière vue de la session.                                                                                                                                                                         |
| `session.last_view.url`     | string  | URL de la dernière vue de la session.                                                                                                                                                                          |
| `session.long_task.count` | number      | Nombre total de tâches longues collectées pour cette session. |
| `session.resource.count`  | number      | Nombre total de ressources collectées pour cette session.  |
| `session.time_spent`      | number (ns) | Temps passé sur une session.                            |
| `session.type`              | string  | Type de la session (`user`).                                                                                                                                                                                 |
| `session.useragent`         | string  | Informations sur l'agent utilisateur système pour interpréter les informations sur l'appareil.                                                                                                                                                              |
| `session.view.count`      | number      | Nombre total de vues collectées pour cette session.      |

### Attributs des vues {% #view-attributes %}

Les événements d'action, d'erreur, de ressource et de tâche longue RUM contiennent des informations sur l'événement de vue RUM actif au moment de la collecte.

| Attribut                 | Type        | Description                                                                  |
| ---------------------- | ----------- | ---------------------------------------------------------------------------- |
| `view.action.count`    | number      | Nombre total d'actions collectées pour cette vue.                                |
| `view.error.count`     | number      | Nombre total d'erreurs collectées pour cette vue.                                 |
| `view.id`      | string | ID unique de la vue initiale correspondant à l'événement. |
| `view.is_active`       | boolean     | Indique si la vue correspondant à cet événement est considérée comme active. |
| `view.long_task.count` | number      | Nombre total de tâches longues collectées pour cette vue.                             |
| `view.name`    | string | Nom personnalisable de la vue correspondant à l'événement. |
| `view.resource.count`  | number      | Nombre total de ressources collectées pour cette vue.                              |
| `view.time_spent`      | number (ns) | Temps passé sur cette vue.                                                     |
| `view.url`     | string | Nom canonique de la classe correspondant à l'événement.   |

### Attributs des ressources {% #resource-attributes %}

| Nom de l'attribut                   | Type           | Description                                                                                                                                |
| ------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `resource.connect.duration`    | number (ns)    | Temps passé à établir une connexion au serveur (connectEnd - connectStart).                                                            |
| `resource.dns.duration`        | number (ns)    | Temps passé à résoudre le nom DNS de la dernière requête (domainLookupEnd - domainLookupStart).                                               |
| `resource.download.duration`   | number (ns)    | Temps passé à télécharger la réponse (responseEnd - responseStart).                                                                         |
| `resource.duration`            | number (ns)    | Temps total passé à charger la ressource.                                                                                                    |
| `resource.first_byte.duration` | number (ns)    | Temps passé à attendre la réception du premier octet de la réponse (responseStart - RequestStart).                                           |
| `resource.id`              | string | Identifiant unique de la ressource.                                                          |
| `resource.method`          | string | La méthode HTTP (par exemple, `POST`, `GET`, `PATCH` ou `DELETE`).                         |
| `resource.provider.domain` | string | Le domaine du fournisseur de ressources.                                                               |
| `resource.provider.name`   | string | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                                           |
| `resource.provider.type`   | string | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`).       |
| `resource.redirect.duration`   | number (ns)    | Temps passé sur les requêtes HTTP ultérieures (redirectEnd - redirectStart).                                                                      |
| `resource.size`                | number (bytes) | Taille de la ressource.                                                                                                                             |
| `resource.ssl.duration`        | number (ns)    | Temps passé pour la négociation TLS. Si la dernière requête n'est pas en HTTPS, cet attribut n'apparaît pas (connectEnd - secureConnectionStart). |
| `resource.status_code`     | number | Le code d'état de la réponse.                                                                   |
| `resource.type`            | string | Le type de ressource collectée (par exemple, `xhr`, `image`, `font`, `css` ou `js`). |
| `resource.url`             | string | L'URL de la ressource.                                                                           |

### Attributs d'erreur {% #error-attributes %}

Les erreurs côté frontend sont collectées avec le Real User Monitoring (RUM). Le message d'erreur et la trace de pile sont inclus lorsqu'ils sont disponibles.

| Attribut        | Type   | Description                                                                       |
| ---------------- | ------ | --------------------------------------------------------------------------------- |
| `error.source`   | string | L'origine de l'erreur (par exemple, `webview`, `logger` ou `network`). |
| `error.type`     | string | Le type d'erreur (ou code d'erreur dans certains cas).                                     |
| `error.message`  | string | Message concis et compréhensible, sur une seule ligne, expliquant l'événement.                  |
| `error.stack`    | string | La trace de pile ou des informations complémentaires sur l'erreur.                     |
| `error.issue_id` | string | L'identifiant unique du problème lié à l'erreur.                                        |

### Erreurs réseau {% #network-errors %}

Les erreurs réseau incluent des informations sur les requêtes HTTP ayant échoué. Les facettes suivantes sont également collectées :

| Attribut                        | Type   | Description                                                                           |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `error.resource.status_code`     | number | Le code d'état de la réponse.                                                             |
| `error.resource.method`          | string | La méthode HTTP (par exemple, `POST` ou `GET`).                                       |
| `error.resource.url`             | string | L'URL de la ressource.                                                                     |
| `error.resource.provider.name`   | string | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                                     |
| `error.resource.provider.domain` | string | Le domaine du fournisseur de ressources.                                                         |
| `error.resource.provider.type`   | string | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`). |

### Attributs de durée de l'action {% #action-timing-attributes %}

| Nom de l'attribut             | Type        | Description                                        |
| ------------------------ | ----------- | -------------------------------------------------- |
| `action.error.count`     | number      | Nombre total d'erreurs collectées pour cette action.     |
| `action.id`          | string | UUID de l'action utilisateur.                                                         |
| `action.loading_time`    | number (ns) | Temps de chargement de l'action.                    |
| `action.long_task.count` | number      | Nombre total de tâches longues collectées pour cette action. |
| `action.name`        | string | Nom de l'action utilisateur.                                                         |
| `action.resource.count`  | number      | Nombre total de ressources collectées pour cette action.  |
| `action.target.name` | chaîne | Élément avec lequel l'utilisateur a interagi. Uniquement pour les actions collectées automatiquement. |
| `action.type`        | string | Type de l'action utilisateur (par exemple, `tap` ou `application_start`).             |

## Stockage des données {% #data-storage %}

Avant que les données ne soient envoyées à Datadog, elles sont stockées en texte clair dans le [répertoire de cache][6] de votre canal, ce qui signifie que ces données ne peuvent pas être lues par d'autres applications.

**Remarque** : le système d'exploitation peut évincer les données à tout moment, ce qui peut entraîner une perte de données dans de rares cas.

[2]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=roku
[4]: /fr/getting_started/tagging/unified_service_tagging/
[5]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=roku
[6]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs
[8]: /fr/data_security/real_user_monitoring/#ip-address
[9]: /fr/data_security/real_user_monitoring/#geolocation
