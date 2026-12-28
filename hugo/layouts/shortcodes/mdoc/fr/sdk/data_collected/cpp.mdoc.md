<!--
This partial contains data collected information for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK RUM C++ génère des événements qui possèdent des attributs associés. Les attributs quantifiables peuvent être utilisés pour des mesures liées à l'événement, tandis que les attributs non quantifiables peuvent être utilisés pour segmenter la télémétrie dans les analyses (regroupement par).

Chaque événement RUM possède tous les [attributs par défaut](#default-attributes-cpp), par exemple, le type d'appareil (`device.type`) et les informations sur l'utilisateur, telles que son nom (`usr.name`) et son pays (`geo.country`). Il existe également des [attributs spécifiques à l'événement](#event-specific-attributes-cpp). Vous pouvez enrichir davantage vos données de session en [ajoutant des attributs personnalisés][1].

## Événements {% #events %}

| Type d'événement | Durée de conservation | Description |
|------------|-----------|-------------|
| Session    | 30 jours   | Une session représente une période d'utilisation continue dans votre application. Elle commence avec le premier appel à `StartView()` et reste active tant que l'application est utilisée. Tous les événements RUM générés pendant la session partagent le même `session.id`. **Remarque :** La session se réinitialise après 15 minutes d'inactivité et expire après 4 heures d'activité continue. |
| Vue       | 30 jours   | Une vue correspond à un écran ou une scène logique, suivie manuellement à l'aide de `StartView()` et `StopView()`. Tous les événements (erreurs, ressources et actions) générés pendant qu'une vue est active lui sont associés au moyen d'un `view.id` unique. |
| Ressource   | 15 jours   | Une ressource représente une requête réseau, suivie manuellement à l'aide de `StartResource()` et `StopResource()`. Les ressources sont associées à la vue active. |
| Erreur      | 30 jours   | Une erreur représente une exception ou un problème dans l'application ; elle est signalée à l'aide de `AddError()` ou capturée automatiquement sous forme de plantage. Les erreurs sont associées à la vue active. |
| Action     | 30 jours   | Une action représente un événement significatif de l'application ou de l'utilisateur, suivi à l'aide de `AddAction()` pour les événements instantanés ou de `StartAction()` et `StopAction()` pour les événements continus. Les actions sont associées à la vue active. |

Le diagramme suivant illustre la hiérarchie des événements RUM :

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Hiérarchie des événements RUM" style="width:50%;" /%}

## Attributs par défaut {% #default-attributes-cpp %}

Par défaut, RUM collecte des attributs communs pour tous les événements ainsi que les attributs spécifiques aux événements listés ci-dessous. Vous pouvez enrichir davantage vos données de session en [ajoutant des attributs personnalisés][1].

### Attributs de base communs {% #common-core-attributes %}

| Nom de l'attribut     | Type    | Description |
|--------------------|---------|-------------|
| `application.id`   | chaîne  | L'ID de l'application RUM. |
| `application.name` | chaîne | Le nom de l'application RUM. |
| `date`             | entier | Début de l'événement en millisecondes depuis l'époque. |
| `service`          | chaîne | Le [nom de service unifié][2] pour cette application. |
| `env`              | chaîne | Le tag d'environnement (par exemple, `production` ou `staging`). |
| `version`          | chaîne | La version de l'application définie avec `SetVersion()`. |
| `type`             | chaîne | Le type de l'événement (par exemple, `view` ou `error`). |

### Système d'exploitation {% #operating-system %}

Les attributs suivants liés au système d'exploitation sont automatiquement associés à tous les événements collectés par Datadog :

| Nom de l'attribut      | Type   | Description |
|---------------------|--------|-------------|
| `os.name`           | chaîne | Le nom du système d'exploitation tel qu'indiqué par le système (par exemple, `Windows`, `macOS` ou `Linux`). |
| `os.version`        | chaîne | La chaîne de version du système d'exploitation (par exemple, `10.0.22631`, `14.2.1`). |
| `os.version_major`  | chaîne | Le composant de version majeure (par exemple, `10`, `14`, `22`). |
| `os.build`          | chaîne | L'identifiant de build du système d'exploitation (par exemple, `22631.6491`, `23C71`). Omis si indisponible. |

### Appareil {% #device %}

Les attributs suivants liés à l'appareil sont automatiquement associés à tous les événements collectés par Datadog :

| Nom de l'attribut        | Type   | Description |
|-----------------------|--------|-------------|
| `device.type`         | chaîne | Le type d'appareil (par exemple, `desktop`). |
| `device.name`         | chaîne | Le nom de l'appareil (par exemple, `MacBookPro`, `Latitude 7420`). |
| `device.model`        | chaîne | L'identifiant du modèle de l'appareil (par exemple, `MacBookPro16,1`). |
| `device.brand`        | chaîne | La marque ou le fabricant de l'appareil (par exemple, `Apple`, `Dell Inc.`). |
| `device.architecture` | chaîne | L'architecture du processeur (par exemple, `x86_64`, `arm64`). |
| `device.locale`       | chaîne | Les paramètres régionaux du système sous forme de tag de langue (par exemple, `en-US`, `fr-FR`). |
| `device.time_zone`    | chaîne | L'identifiant de fuseau horaire IANA (par exemple, `America/New_York`, `Europe/Berlin`). |

### Géolocalisation {% #geolocation %}

Les attributs suivants sont liés à la géolocalisation des adresses IP. Datadog détermine ces attributs côté serveur à partir de l'adresse IP du client utilisée pour la connexion d'ingestion. Le SDK n'accède pas au GPS ou à la localisation du système d'exploitation de l'appareil.

**Remarque :** Si vous souhaitez arrêter la collecte des attributs de géolocalisation, modifiez le paramètre dans vos [détails de l'application][4].

| Nom de l'attribut             | Type   | Description |
|----------------------------|--------|-------------|
| `geo.country`              | chaîne | Nom du pays. |
| `geo.country_iso_code`     | chaîne | Code ISO du pays (par exemple, `US` pour les États-Unis ou `FR` pour la France). |
| `geo.country_subdivision`  | chaîne | Nom du premier niveau de subdivision du pays (par exemple, `California` aux États-Unis). |
| `geo.continent_code`       | chaîne | Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`). |
| `geo.continent`            | chaîne | Nom du continent (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`). |
| `geo.city`                 | chaîne | Le nom de la ville (par exemple, `San Francisco`, `Paris` ou `New York`). |

### Attributs utilisateur globaux {% #global-user-attributes %}

Vous pouvez activer le [suivi des informations utilisateur][5] globalement pour collecter et appliquer des attributs utilisateur à tous les événements RUM.

| Nom de l'attribut | Type   | Description |
|----------------|--------|-------------|
| `usr.id`       | chaîne | Identifiant de l'utilisateur. |
| `usr.name`     | chaîne | Nom de l'utilisateur. |
| `usr.email`    | chaîne | E-mail de l'utilisateur. |

### Attributs de compte {% #account-attributes %}

Vous pouvez activer le [suivi des informations de compte][5] globalement pour associer un compte (tel qu'une organisation, un espace de travail ou une entité cliente) à la session actuelle.

| Nom de l'attribut | Type   | Description |
|----------------|--------|-------------|
| `acc.id`       | chaîne | Identifiant du compte. |
| `acc.name`     | chaîne | Nom du compte. |

## Attributs spécifiques à l'événement {% #event-specific-attributes-cpp %}

### Session {% #session %}

| Attribut              | Type        | Description |
|------------------------|-------------|-------------|
| `session.id`           | chaîne      | ID unique de la session. |
| `session.type`         | chaîne      | Type de la session (`user`). |
| `session.is_active`    | Booléen     | Indique si la session est active. La session se termine après 15 minutes d'inactivité ou 4 heures d'activité continue. |
| `session.ip`           | chaîne      | Adresse IP de la session extraite de la connexion TCP de l'ingestion. Si vous souhaitez arrêter la collecte de cet attribut, modifiez le paramètre dans les [détails de votre application][6]. |
| `session.time_spent`   | nombre (ns) | Temps passé sur la session. |
| `session.view.count`   | nombre      | Nombre total de vues collectées pour cette session. |
| `session.action.count` | nombre      | Nombre total d'actions collectées pour cette session. |
| `session.error.count`  | nombre      | Nombre total d'erreurs collectées pour cette session. |
| `session.resource.count` | nombre    | Nombre total de ressources collectées pour cette session. |
| `session.initial_view.name` | chaîne | Nom de la vue initiale de la session. |
| `session.initial_view.url`  | chaîne | URL de la vue initiale de la session. |
| `session.last_view.name`    | chaîne | Nom de la dernière vue de la session. |
| `session.last_view.url`     | chaîne | URL de la dernière vue de la session. |

### Vue {% #view %}

| Nom de l'attribut          | Type        | Description |
|-------------------------|-------------|-------------|
| `view.id`               | chaîne      | Un identifiant unique pour la vue. |
| `view.name`             | chaîne      | Le nom fourni à `StartView()`. |
| `view.url`              | chaîne      | Identique à `view.name` pour les applications natives. |
| `view.time_spent`       | nombre (ns) | Temps passé sur la vue. |
| `view.is_active`        | Booléen     | Indique si la vue est active. |
| `view.error.count`      | nombre      | Nombre d'erreurs générées pendant cette vue. |
| `view.action.count`     | nombre      | Nombre d'actions générées pendant cette vue. |
| `view.resource.count`   | nombre      | Nombre de ressources suivies pendant cette vue. |

### Ressource {% #resource %}

| Nom de l'attribut           | Type        | Description |
|--------------------------|-------------|-------------|
| `resource.id`            | chaîne      | Un identifiant unique pour la ressource. |
| `resource.type`          | chaîne      | Le type de ressource collectée (par exemple, `native`, `image`, `fetch`, `xhr`, `css` ou `js`). |
| `resource.method`        | chaîne      | La méthode HTTP (par exemple, `GET`, `POST`, `PUT` ou `DELETE`). |
| `resource.url`           | chaîne      | L'URL de la ressource. |
| `resource.status_code`   | nombre      | Le code d'état de la réponse HTTP. |
| `resource.duration`      | nombre (ns) | Temps passé à charger la ressource. |
| `resource.size`          | nombre (bytes) | Taille du corps de la réponse en bytes. |

### Erreur {% #error %}

Les erreurs frontend sont collectées avec le Real User Monitoring (RUM). Le message d'erreur et la trace de pile sont inclus lorsqu'ils sont disponibles.

| Nom de l'attribut   | Type    | Description |
|------------------|---------|-------------|
| `error.source`   | chaîne  | L'origine de l'erreur (par exemple, `source`, `network` ou `custom`). |
| `error.type`     | chaîne  | Le type d'erreur ou la chaîne de type fournie à `AddError()`. |
| `error.message`  | chaîne  | Un message concis, sur une seule ligne et facile à comprendre, expliquant l'événement. |
| `error.stack`    | chaîne  | La trace de pile ou des informations complémentaires sur l'erreur. |
| `error.category` | chaîne  | Regroupement de haut niveau pour le type d'erreur. Valeurs possibles : `Exception`, `Network`. |
| `error.is_crash` | Booléen | `true` si l'erreur a provoqué le plantage de l'application. |

#### Erreurs réseau {% #network-errors %}

Les erreurs réseau incluent des informations sur les requêtes HTTP ayant échoué. Les facettes suivantes sont également collectées :

| Attribut                       | Type   | Description |
|---------------------------------|--------|-------------|
| `error.resource.status_code`    | nombre | Le code d'état de la réponse. |
| `error.resource.method`         | chaîne | La méthode HTTP (par exemple, `POST` ou `GET`). |
| `error.resource.url`            | chaîne | L'URL de la ressource. |

### Action {% #action %}

| Nom de l'attribut          | Type        | Description |
|-------------------------|-------------|-------------|
| `action.id`             | chaîne      | Un identifiant unique pour l'action. |
| `action.type`           | chaîne      | Le type d'action (par exemple, `tap`, `click`, `scroll`, `swipe` ou `custom`). |
| `action.target.name`    | chaîne      | Le nom fourni à `AddAction()` ou `StartAction()`. |
| `action.loading_time`   | nombre (ns) | Durée de l'action. |
| `action.error.count`    | nombre      | Nombre d'erreurs survenues pendant que cette action était active. |
| `action.resource.count` | nombre      | Nombre de ressources suivies pendant que cette action était active. |

## Stockage des données {% #data-storage %}

Le SDK stocke les événements sur le disque avant de les envoyer à Datadog. Les événements sont conservés lors des redémarrages de l'application, de sorte que les données collectées avant un arrêt inattendu sont envoyées au prochain lancement. Le SDK gère automatiquement l'utilisation du disque, en supprimant les événements les plus anciens lorsque les limites sont atteintes. Vous pouvez configurer l'emplacement de stockage en utilisant `SetApplicationStoragePath()` dans `CoreConfig`. Consultez [Emplacement de stockage des événements][3] pour plus de détails.

[1]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=cpp
[2]: /fr/getting_started/tagging/unified_service_tagging/
[3]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#application-storage-path
[4]: /fr/data_security/real_user_monitoring/#geolocation
[5]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=cpp
[6]: /fr/data_security/real_user_monitoring/#ip-address
