<!--
This partial contains data collected information for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK RUM Android génère des événements qui possèdent des attributs associés. Ces attributs peuvent avoir des valeurs quantifiables et servir à effectuer des mesures liées à l'événement, tandis que d'autres ont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regrouper par) dans les analyses.

Chaque événement RUM possède tous les [attributs par défaut](#default-attributes-android), par exemple, le type d'appareil (`device.type`) et les informations sur l'utilisateur telles que son nom (`usr.name`) et son pays (`geo.country`).

Il existe des [attributs supplémentaires spécifiques à un type d'événement donné](#event-specific-attributes-android). Par exemple, l'attribut `view.time_spent` est associé aux événements « view » et l'attribut `resource.method` est associé aux événements « resource ».

| Type d'événement | Rétention | Description |
|----------------|-----------|-------------------|
| Session | 30 jours | Une session représente l'activité d'un utilisateur réel sur votre application mobile. Elle commence lorsque l'utilisateur lance l'application, et la session reste active tant que l'utilisateur reste actif. Au cours du parcours utilisateur, tous les événements RUM générés dans le cadre de la session partagent le même attribut `session.id`. **Remarque :** La session se réinitialise après 15 minutes d'inactivité. Si l'application est arrêtée par le système d'exploitation, vous pouvez réinitialiser la session pendant que l'application est en arrière-plan. |
| Vue | 30 jours | Une vue représente un écran unique (ou un segment d'écran) sur votre application mobile. Une vue démarre et s'arrête lorsque les rappels `onActivityResumed` et `onActivityPaused` sont appelés via l'interface `ActivityLifecycleCallbacks`. Chaque occurrence est classée comme une vue distincte. Pendant qu'un utilisateur reste sur une vue, les attributs d'événement RUM (Errors, Resources et Actions) sont attachés à la vue avec un `view.id` unique.                     |
| Ressource | 15 jours | Une ressource représente les requêtes réseau vers des hôtes propriétaires, des API et des fournisseurs tiers dans votre application mobile. Toutes les requêtes générées au cours d'une session utilisateur sont attachées à la vue avec un `resource.id` unique.                                                                                           |
| Erreur | 30 jours | Une erreur représente une exception ou un plantage de l'application mobile et est rattachée à la vue dans laquelle elle se produit. |
| Action | 30 jours | Une action représente l'activité de l'utilisateur dans votre application mobile (telle qu'un lancement d'application, un appui, un balayage ou un retour). Chaque action est associée à un `action.id` unique qui est également associé à la vue dans laquelle elle est générée. Lorsqu'une action est suivie, les autres actions survenant dans les `100 ms` suivants ne sont pas envoyées, sauf s'il s'agit d'[actions personnalisées][1].                                                                                                                                             |
| Tâche longue | 15 jours | Un événement de tâche longue est généré pour toute tâche dans l'application qui bloque le thread principal pendant une durée supérieure au seuil spécifié. |

Le diagramme suivant illustre la hiérarchie des événements RUM :

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Hiérarchie des événements RUM" style="width:50%;" /%}

## Attributs par défaut {% #default-attributes-android %}

RUM collecte [automatiquement][2] des attributs communs pour tous les événements ainsi que des attributs spécifiques à chaque événement listé ci-dessous. Vous pouvez également choisir d'enrichir vos données de session utilisateur en suivant des [événements supplémentaires][3] ou en [ajoutant des attributs personnalisés][4] aux événements par défaut, selon les besoins de votre surveillance d'application et de vos analyses métier.

### Attributs principaux communs {% #common-core-attributes %}

| Nom de l'attribut   | Type   | Description                 |
|------------------|--------|-----------------------------|
| `application.id` | chaîne | L'ID d'application Datadog. |
| `application.name` | chaîne | Le nom de l'application Datadog. |
| `date` | entier  | Début de l'événement en millisecondes depuis l'époque Unix. |
| `service` | chaîne | Le [nom de service unifié][5] pour cette application utilisé pour corréler les sessions utilisateur. |
| `type`     | chaîne | Le type de l'événement (par exemple, `view` ou `resource`).             |

### Appareil {% #device %}

Les attributs liés à l'appareil suivants sont automatiquement associés à tous les événements collectés par Datadog :

| Nom de l'attribut                           | Type   | Description                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `device.architecture` | chaîne | L'architecture CPU de l'appareil qui signale l'erreur. |
| `device.brand`  | chaîne | La marque de l'appareil telle que rapportée par l'appareil (User-Agent système).  |
| `device.model`   | chaîne | Le modèle de l'appareil tel que rapporté par l'appareil (User-Agent système).    |
| `device.name` | chaîne | Le nom de l'appareil tel qu'il est indiqué par l'appareil (User-Agent système).  |
| `device.type`       | chaîne | Le type d'appareil tel qu'il est indiqué par l'appareil (User-Agent système).      |

### Connectivité {% #connectivity %}

Les attributs suivants liés au réseau sont automatiquement joints aux événements Resource et Error collectés par Datadog :

| Nom de l'attribut                           | Type   | Description                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.cellular.carrier_name` | chaîne | Le nom de l'opérateur SIM. |
| `connectivity.cellular.technology` | chaîne | Le type de technologie radio utilisée pour la connexion cellulaire. |
| `connectivity.interfaces` | chaîne | La liste des interfaces réseau disponibles (par exemple, `bluetooth`, `cellular`, `ethernet` ou `wifi`). |
| `connectivity.status` | chaîne | État de la connectivité réseau de l'appareil (`connected`, `not connected` ou `maybe`). |

### Système d'exploitation {% #operating-system %}

Les attributs suivants liés au système d'exploitation sont automatiquement joints à tous les événements collectés par Datadog :

| Nom de l'attribut                           | Type   | Description                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `os.name`       | chaîne | Le nom du système d'exploitation tel qu'il est indiqué par l'appareil (User-Agent système).       |
| `os.version`  | chaîne | La version du système d'exploitation telle qu'elle est indiquée par l'appareil (User-Agent système).  |
| `os.version_major`   | chaîne | La version majeure du système d'exploitation telle qu'elle est indiquée par l'appareil (User-Agent système).   |

### Géolocalisation {% #geolocation %}

Les attributs suivants sont liés à la géolocalisation des adresses IP. Datadog résout ces attributs côté serveur à partir de l'adresse IP du client sur la connexion d'ingestion. Le SDK n'accède ni au GPS de l'appareil ni aux données de localisation du système d'exploitation.

**Remarque** : Sur les réseaux mobiles, l'adresse IP correspond à la passerelle de l'opérateur plutôt qu'à la localisation physique de l'appareil.

**Remarque :** Si vous souhaitez arrêter la collecte des attributs de géolocalisation, modifiez le paramètre dans les [détails de votre application][6].

| Nom de l'attribut                              | Type   | Description                                                                                                                          |
|:--------------------------------------------|:-------|:-------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`         | chaîne | Nom du pays.                                                                                                                 |
| `geo.country_iso_code`     | chaîne | Code ISO du pays (par exemple, `US` pour les États-Unis ou `FR` pour la France).                                                  |
| `geo.country_subdivision`     | chaîne | Nom du premier niveau de subdivision du pays (par exemple, `California` aux États-Unis ou le département `Sarthe` en France). |
| `geo.continent_code`       | chaîne | Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA` ou `OC`).                                                                 |
| `geo.continent`       | chaîne | Nom du continent (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` ou `Oceania`).                    |
| `geo.city`            | chaîne | Le nom de la ville (par exemple, `San Francisco`, `Paris` ou `New York`).                                                                                   |

### Attributs utilisateur globaux {% #global-user-attributes %}

Vous pouvez activer le [suivi des informations utilisateur][7] globalement pour collecter et appliquer des attributs utilisateur à tous les événements RUM.

| Nom de l'attribut   | Type   | Description                 |
|------------------|--------|-----------------------------|
| `usr.email` | chaîne | E-mail de l'utilisateur. |
| `usr.id`     | chaîne | Identifiant de l'utilisateur. |
| `usr.name` | chaîne | Nom de l'utilisateur. |

### Attributs de compte {% #account-attributes %}

Vous pouvez activer le [suivi des informations de compte][7] globalement pour associer un compte, tel qu'une organisation, un espace de travail ou un tenant, à tous les événements RUM.

| Nom de l'attribut | Type   | Description                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | chaîne | Identifiant du compte.                                  |
| `account.name` | chaîne | Nom du compte, affiché par défaut dans l'interface utilisateur RUM.    |

## Attributs spécifiques à l'événement {% #event-specific-attributes-android %}

La télémétrie correspond à des valeurs quantifiables pouvant être utilisées pour des mesures liées à l'événement. Les attributs sont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regroupement) dans les analyses.

### Attributs de session {% #session-attributes %}

| Attribut  | Type   | Description                |
|------------|--------|----------------------------|
| `session.action.count`      | nombre      | Nombre total d'actions collectées pour cette session. |
| `session.error.count`      | nombre      | Nombre total d'erreurs collectées pour cette session.  |
| `session.has_replay` | Booléen | Indique si un enregistrement Session Replay capturé est associé à la session pour revoir visuellement l'expérience utilisateur. |
| `session.id` | chaîne | ID unique de la session. |
| `session.ip` | chaîne | Adresse IP de la session extraite de la connexion TCP au point de collecte. Si vous souhaitez arrêter la collecte de cet attribut, modifiez le paramètre dans les [détails de votre application][8]. |
| `session.is_active` | Booléen | Indique si la session est actuellement active. La session se termine si un utilisateur quitte l'application ou la ferme, et expire après 4 heures d'activité ou 15 minutes d'inactivité. |
| `session.initial_view.name` | chaîne | Nom de la vue initiale de la session. |
| `session.initial_view.url` | chaîne | URL de la vue initiale de la session. |
| `session.last_view.url` | chaîne | URL de la dernière vue de la session. |
| `session.last_view.name` | chaîne | Nom de la dernière vue de la session. |
| `session.long_task.count`      | nombre      | Nombre total de tâches longues collectées pour cette session.  |
| `session.resource.count`         | nombre      | Nombre total de ressources collectées pour cette session. |
| `session.type` | chaîne | Type de la session (`user`). |
| `session.time_spent` | nombre (ns) | Temps passé sur une session. |
| `session.view.count`        | nombre      | Nombre total de vues collectées pour cette session. |
| `session.useragent` | chaîne | Informations sur l'agent utilisateur du système pour interpréter les informations sur l'appareil. |

### Attributs de vue {% #view-attributes %}

Les événements d'action, d'erreur, de ressource et de tâche longue RUM contiennent des informations sur l'événement de vue RUM actif au moment de la collecte.

| Attribut                              | Type        | Description                                                                                          |
|----------------------------------------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `view.action.count`      | nombre      | Nombre total d'actions collectées pour cette vue.                                        |
| `view.error.count`            | nombre      | Nombre total d'erreurs collectées pour cette vue.                                    |
| `view.id`                      | chaîne | ID unique de la vue initiale correspondant à l'événement.                                                                      |
| `view.interaction_to_next_view_time` | nombre (ns) | Temps écoulé entre la dernière interaction utilisateur dans la vue précédente et le début de cette vue (actuelle). |
| `view.is_active`      |    Booléen   | Indique si la vue correspondant à cet événement est considérée comme active.            |
| `view.loading_time` | nombre (ns) | Temps nécessaire au chargement de la vue, défini par l'appel `addViewLoadingTime(override:)`. |
| `view.long_task.count`        | nombre      | Nombre total de tâches longues collectées pour cette vue.                                |
| `view.memory_average` | nombre (octets) | Moyenne arithmétique exacte des mesures réussies de la mémoire résidente de l'ensemble du processus, recueillies lorsque cette vue est au premier plan. |
| `view.memory_max` | nombre (octets) | Valeur la plus élevée parmi les mesures réussies de la mémoire résidente de l'ensemble du processus, recueillies lorsque cette vue est au premier plan. |
| `view.name` | chaîne | Nom personnalisable de la vue correspondant à l'événement. |
| `view.network_settled_time` | nombre (ns) | Temps nécessaire pour qu'une vue soit entièrement chargée avec tous les appels réseau pertinents initiés au début de la vue. |
| `view.resource.count`         | nombre      | Nombre total de ressources collectées pour cette vue.                                 |
| `view.time_spent`                             | nombre (ns) | Temps passé sur cette vue.                                    |
| `view.url`                     | chaîne | Nom canonique de la classe correspondant à l'événement.                                                           |

#### Collecte de données sur la mémoire pendant l'affichage de la vue {% #view-memory-collection %}

Le SDK Android lit la valeur `VmRSS` à partir de `/proc/self/status`. Cette valeur mesure la mémoire résidente pour l'ensemble du processus de l'application. Elle inclut la mémoire native, le tas de la machine virtuelle Java (JVM) ou d'Android Runtime (ART), ainsi que les pages partagées résidentes.

Chaque vue suit la moyenne cumulative exacte et la valeur maximale des échantillons réussis. Les calculs sont réinitialisés au démarrage de la vue, de sorte qu'ils ne reflètent que les échantillons collectés pendant cette vue, et non une moyenne mobile reportée des vues précédentes.

Par défaut, le SDK échantillonne la mémoire toutes les 500 ms (`VitalsUpdateFrequency.AVERAGE`) lorsque la vue est au premier plan. Utilisez [`RumConfiguration.setVitalsUpdateFrequency`][11] pour modifier la fréquence ou désactiver la collecte avec `VitalsUpdateFrequency.NEVER`. Si le SDK ne peut pas lire `/proc/self/status`, il ignore cet échantillon sans signaler d'erreur.

### Attributs d'accessibilité de la vue {% #view-accessibility-attributes %}

La collecte des attributs d'accessibilité est désactivée par défaut. Pour l'activer, appelez `collectAccessibility(true)` sur votre `RumConfiguration.Builder` :

```kotlin
val rumConfig = RumConfiguration.Builder("<APPLICATION_ID>")
    .collectAccessibility(true)
    .build()
```

Les attributs suivants sont collectés pour chaque vue une fois la collecte activée. Les attributs non pris en charge sur la plateforme sont omis de l'événement.

| Attribut | Type | Description |
|---|---|---|
| `view.accessibility.text_size` | nombre | La taille de texte préférée de l'utilisateur sous forme de facteur d'échelle par rapport à la valeur par défaut (`1.0`). Les valeurs supérieures à `1.0` augmentent la taille du texte ; les valeurs inférieures à `1.0` la diminuent. |
| `view.accessibility.screen_reader_enabled` | Booléen | Indique si TalkBack est actif. |
| `view.accessibility.invert_colors_enabled` | Booléen | Indique si l'inversion des couleurs est activée. |
| `view.accessibility.assistive_switch_enabled` | Booléen | Indique si Switch Access est actif. |
| `view.accessibility.closed_captioning_enabled` | Booléen | Indique si le sous-titrage est activé pour la lecture multimédia. |
| `view.accessibility.mono_audio_enabled` | Booléen | Indique si l'audio mono est activé. |
| `view.accessibility.reduced_animations_enabled` | Booléen | Indique si l'utilisateur préfère les animations réduites (l'échelle de durée de l'animateur système est `0`). |
| `view.accessibility.single_app_mode_enabled` | Booléen | Indique si l'appareil est verrouillé sur une seule application au moyen de Screen Pinning. |
| `view.accessibility.speak_selection_enabled` | Booléen | Indique si la fonctionnalité Select to Speak est activée. |
| `view.accessibility.rtl_enabled` | Booléen | Indique si la disposition de droite à gauche est active. |

### Attributs de ressource {% #resource-attributes %}

| Attribut                              | Type           | Description                                                                                                                               |
|----------------------------------------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | nombre (ns)    | Temps passé à établir une connexion au serveur (connectEnd - connectStart).                                                            |
| `resource.dns.duration`        | nombre (ns)    | Temps passé à résoudre le nom DNS de la dernière requête (domainLookupEnd - domainLookupStart).                                               |
| `resource.download.duration`   | nombre (ns)    | Temps passé à télécharger la réponse (responseEnd - responseStart).                                                                         |
| `resource.duration`            | nombre (ns)        | Temps total passé à charger la ressource.                                                                                                   |
| `resource.first_byte.duration` | nombre (ns)    | Temps passé à attendre la réception du premier octet de la réponse (responseStart - requestStart).                                           |
| `resource.id`                | chaîne |  Identifiant unique de la ressource.      |
| `resource.method`                | chaîne | La méthode HTTP (par exemple, `POST`, `GET`, `PATCH` ou `DELETE`).           |
| `resource.provider.domain`      | chaîne | Le domaine du fournisseur de ressources.                                            |
| `resource.provider.name`      | chaîne | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                     |
| `resource.provider.type`  | chaîne | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`).              |
| `resource.redirect.duration`   | nombre (ns)    | Temps consacré aux requêtes HTTP suivantes (redirectEnd - redirectStart).                                                                      |
| `resource.size`                | nombre (octets) | Taille de la ressource.                                                                                                                            |
| `resource.ssl.duration`        | nombre (ns)    | Temps passé pour la négociation TLS. Si la dernière requête n'est pas en HTTPS, cet attribut n'apparaît pas (connectEnd - secureConnectionStart). |
| `resource.status_code`             | nombre | Le code d'état de la réponse.                                                               |
| `resource.type`                | chaîne | Le type de ressource collectée (par exemple, `xhr`, `image`, `font`, `css` ou `js`).          |
| `resource.url`              | chaîne | L'URL de la ressource.                                             |

### Attributs d'erreur {% #error-attributes %}

Les erreurs frontend sont collectées avec le Real User Monitoring (RUM). Le message d'erreur et la trace de pile sont inclus lorsqu'ils sont disponibles.

| Attribut       | Type   | Description                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.source`  | chaîne | L'origine de l'erreur (par exemple, `webview`, `logger` ou `network`).     |
| `error.type`    | chaîne | Le type d'erreur (ou code d'erreur dans certains cas).                   |
| `error.message` | chaîne | Message concis et lisible sur une seule ligne expliquant l'événement. |
| `error.stack`   | chaîne | La trace de pile ou des informations complémentaires sur l'erreur.     |
| `error.issue_id`   | chaîne | Identifiant unique du problème lié à l'erreur.     |
| `error.category` | chaîne | Regroupement général des types d'erreurs. Les valeurs possibles sont `ANR` ou `Exception` |
| `error.file` | chaîne | Fichier dans lequel l'erreur s'est produite pour le problème Error Tracking. |
| `error.is_crash` | Booléen | Indique si l'erreur a provoqué le plantage de l'application. |

### Erreurs réseau {% #network-errors %}

Les erreurs réseau incluent des informations sur les requêtes HTTP en échec. Les facettes suivantes sont également collectées :

| Attribut                      | Type   | Description                                                                             |
|--------------------------------|--------|-----------------------------------------------------------------------------------------|
| `error.resource.status_code`             | nombre | Le code d'état de la réponse.                                                               |
| `error.resource.method`                | chaîne | La méthode HTTP (par exemple, `POST` ou `GET`).           |
| `error.resource.url`                     | chaîne | L'URL de la ressource.                                                                       |
| `error.resource.provider.name`      | chaîne | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                                            |
| `error.resource.provider.domain`      | chaîne | Le domaine du fournisseur de ressources.                                            |
| `error.resource.provider.type`      | chaîne | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`).                                            |

### Attributs de durée de l'action {% #action-timing-attributes %}

| Attribut    | Type   | Description              |
|--------------|--------|--------------------------|
| `action.loading_time` | nombre (ns) | Temps de chargement de l'action. |
| `action.long_task.count`        | nombre      | Nombre total de tâches longues collectées pour cette action. |
| `action.resource.count`         | nombre      | Nombre total de ressources collectées pour cette action. |
| `action.error.count`      | nombre      | Nombre total d'erreurs collectées pour cette action. |

### Attributs d'action {% #action-attributes %}

| Attribut    | Type   | Description              |
|--------------|--------|--------------------------|
| `action.id` | chaîne | UUID de l'action utilisateur. |
| `action.type` | chaîne | Type de l'action utilisateur (par exemple, `tap` ou `application_start`). |
| `action.name` | chaîne | Nom de l'action utilisateur. |
| `action.target.name` | chaîne | Élément avec lequel l'utilisateur a interagi. Uniquement pour les actions collectées automatiquement. |

## Stockage des données {% #data-storage %}

Avant que les données ne soient téléversées vers Datadog, elles sont stockées en texte clair dans le répertoire de cache de votre application. Ce dossier de cache est protégé par le [bac à sable d'application Android][9], ce qui signifie que sur la plupart des appareils, ces données ne peuvent pas être lues par d'autres applications. Cependant, si l'appareil mobile est rooté ou si quelqu'un altère le noyau Linux, les données stockées pourraient devenir lisibles.

## Téléversement des données {% #data-upload %}

Le SDK RUM Android vous permet d'envoyer les données dont vous avez besoin vers Datadog tout en tenant compte de l'impact sur la bande passante de l'utilisateur. Le SDK Datadog regroupe et téléverse les événements comme suit :

- Lors de la *collecte d'un événement*, le SDK Datadog ajoute les événements non compressés à un fichier de lot (au format d'encodage tag-length-value, ou TLV)
- Lors du *téléversement* (lorsque le lot est considéré comme « fermé »), le SDK Datadog :
  - Lit le lot et extrait les événements
  - Supprime les événements View redondants dans RUM (aucune optimisation dans les autres flux)
  - Génère des charges utiles spécifiques à chaque flux
  - Compresse la charge utile et l'envoie

## Prise en charge du mode Direct Boot {% #direct-boot-mode-support %}

**Remarque :** Si votre application prend en charge le [mode Direct Boot][10], les données antérieures au déverrouillage de l'appareil ne sont pas capturées, car le stockage chiffré par les identifiants n'est pas disponible avant ce moment.

[1]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#manually-track-actions-and-send-custom-events
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android
[4]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[5]: /fr/getting_started/tagging/unified_service_tagging/
[6]: /fr/data_security/real_user_monitoring/#geolocation
[7]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android
[8]: /fr/data_security/real_user_monitoring/#ip-address
[9]: https://source.android.com/security/app-sandbox
[10]: https://developer.android.com/training/articles/direct-boot
[11]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
