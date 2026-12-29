<!--
This partial contains data collected information for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK RUM iOS génère des événements auxquels sont associées de la télémétrie et des attributs. La télémétrie correspond à des valeurs quantifiables qui peuvent être utilisées pour des mesures liées à l'événement. Les attributs sont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regrouper par) dans les analyses.

Chaque événement RUM possède tous les [attributs par défaut](#default-attributes-ios), par exemple, le type d'appareil (`device.type`) et les informations sur l'utilisateur, telles que son nom (`usr.name`) et son pays (`geo.country`).

Il existe des [attributs supplémentaires spécifiques à un type d'événement donné](#event-specific-attributes-ios). Par exemple, la télémétrie `view.loading_time` est associée aux événements de vue, et l'attribut `resource.method` est associé aux événements de ressource.

| Type d'événement | Rétention | Description                         |
|------------|-----------|-------------------------------------|
| Session    | 30 jours   | Une session représente l'activité d'un utilisateur réel sur votre application mobile. Elle commence lorsque l'utilisateur lance l'application, et la session reste active tant que l'utilisateur reste actif. Au cours du parcours utilisateur, tous les événements RUM générés dans le cadre de la session partagent le même attribut `session.id`. **Remarque :** La session se réinitialise après 15 minutes d'inactivité. Si le système d'exploitation force la fermeture de l'application, vous pouvez réinitialiser la session pendant que l'application est en arrière-plan.|
| Vue       | 30 jours   | Une vue représente un écran unique (ou un segment d'écran) sur votre application mobile. Une vue démarre et s'arrête lorsque les rappels `viewDidAppear(animated:)` et `viewDidDisappear(animated:)` de la classe `UIViewController` sont notifiés. Les `UIViewControllers` individuels sont classés comme des vues distinctes. Pendant qu'un utilisateur reste sur une vue, les attributs d'événement RUM (Errors, Resources, Actions) sont attachés à la vue avec un `view.id` unique.                           |
| Ressource   | 15 jours   | Une ressource représente les requêtes réseau vers des hôtes propriétaires, des API et des fournisseurs tiers dans votre application mobile. Toutes les requêtes générées au cours d'une session utilisateur sont attachées à la vue avec un `resource.id` unique.                                                                       |
| Erreur      | 30 jours   | Une erreur représente une exception ou un plantage émis par l'application mobile et est rattachée à la vue dans laquelle elle se produit.                                                                                                                                                                                        |
| Action     | 30 jours   | Une action représente l'activité de l'utilisateur dans votre application mobile (par exemple, le lancement de l'application, un appui, un balayage ou un retour). Chaque action est associée à un `action.id` unique lié à la vue dans laquelle elle est générée. Lorsqu'une action est suivie, les autres actions dans les `100 ms` suivants ne sont pas envoyées, sauf s'il s'agit d'[actions personnalisées][1].                                                                                                                                                 |
| Tâche longue | 15 jours | Un événement de tâche longue est généré pour toute tâche dans l'application qui bloque le thread principal pendant une durée supérieure au seuil spécifié. |

Le diagramme suivant illustre la hiérarchie des événements RUM :

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Hiérarchie des événements RUM" style="width:50%;" /%}

## Attributs par défaut {% #default-attributes-ios %}

Par défaut, RUM collecte des attributs communs pour tous les événements et des attributs spécifiques aux événements listés ci-dessous. Vous pouvez également choisir d'enrichir vos données de session utilisateur avec des [événements supplémentaires][2] en plus des événements par défaut, selon les besoins de votre surveillance d'application et de vos analyses métier.

### Attributs principaux communs {% #common-core-attributes %}

| Nom de l'attribut   | Type    | Description                                                                        |
|------------------|---------|------------------------------------------------------------------------------------|
| `date`           | entier | Début de l'événement en millisecondes depuis l'époque.                                               |
| `type`           | chaîne  | Le type de l'événement (par exemple, `view` ou `resource`).                         |
| `service`        | chaîne  | Le [nom de service unifié][7] pour cette application utilisé pour corréler les sessions utilisateur. |
| `application.id` | chaîne  | L'ID d'application Datadog.                                                        |
| `application.name` | chaîne  | Le nom de l'application Datadog.                                                        |

### Appareil {% #device %}

Les attributs liés à l'appareil suivants sont automatiquement joints à tous les événements collectés par Datadog :

| Nom de l'attribut                       | Type   | Description                                                                                              |
|--------------------------------------|--------|----------------------------------------------------------------------------------------------------------|
| `device.architecture`                | chaîne | Architecture CPU de l'appareil qui signale l'erreur.                                          |
| `device.battery_level`                | nombre | Niveau de batterie actuel de l'appareil (0,0 à 1,0).                                                    |
| `device.brand`                       | chaîne | Marque de l'appareil telle que rapportée par l'appareil (System User-Agent).                                          |
| `device.brightness_level`             | nombre | Niveau de luminosité actuel de l'écran (0,0 à 1,0).                                                        |
| `device.locale`                      | chaîne | Paramètres régionaux de l'utilisateur sous forme de tag de langue combinant langue et région (par exemple, 'en-US').                        |
| `device.locales`                     | tableau (chaîne) | Liste ordonnée des langues système préférées de l'utilisateur sous forme de tags de langue IETF.                     |
| `device.model`                       | chaîne | Modèle de l'appareil tel que rapporté par l'appareil (System User-Agent).                                          |
| `device.name`                        | chaîne | Nom de l'appareil tel que rapporté par l'appareil (System User-Agent).                                           |
| `device.power_saving_mode`             | Booléen | Indique si l'appareil est en mode économie d'énergie.                                                             |
| `device.time_zone`                    | chaîne | Identifiant du fuseau horaire actuel de l'appareil.                                                               |
| `device.type`                        | chaîne | Type d'appareil tel que rapporté par l'appareil (System User-Agent).                                           |

**Remarque** : sur macOS, `device.type` est `desktop`, `device.brand` est `Apple` et `device.model` est l'identifiant du modèle Mac (par exemple, `MacBookPro18,3`). `device.battery_level` et `device.brightness_level` ne sont pas collectés sur macOS et `device.power_saving_mode` est toujours `false`.

### Connectivité {% #connectivity %}

Les attributs liés au réseau suivants sont automatiquement joints aux événements Resource et Error collectés par Datadog :

| Nom de l'attribut                           | Type   | Description                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.status`                | chaîne | État de la connectivité réseau de l'appareil (`connected`, `not_connected`, `maybe`).                           |
| `connectivity.interfaces`            | chaîne | Liste des interfaces réseau disponibles (par exemple, `bluetooth`, `cellular`, `ethernet` ou `wifi`). |
| `connectivity.cellular.technology`   | chaîne | Type de technologie radio utilisée pour la connexion cellulaire.                                              |
| `connectivity.cellular.carrier_name` | chaîne | Le nom de l'opérateur de la carte SIM.                                                                              |

**Remarque** : les attributs `connectivity.cellular` ne sont pas collectés sur macOS.

### Système d'exploitation {% #operating-system %}

Les attributs suivants liés au système d'exploitation sont automatiquement joints à tous les événements collectés par Datadog :

| Nom de l'attribut     | Type   | Description                                                               |
|--------------------|--------|---------------------------------------------------------------------------|
| `os.build`         | chaîne | Le numéro de build du système d'exploitation.                                                      |
| `os.name`          | chaîne | Le nom du système d'exploitation tel que rapporté par l'appareil (System User-Agent).                |
| `os.version`       | chaîne | La version du système d'exploitation telle que rapportée par l'appareil (System User-Agent).             |
| `os.version_major` | chaîne | La version majeure du système d'exploitation telle que rapportée par l'appareil (System User-Agent).       |

**Note** : sur macOS, `os.name` est `macOS`.

### Géolocalisation {% #geolocation %}

Les attributs suivants sont liés à la géolocalisation des adresses IP. Datadog résout ces attributs côté serveur à partir de l'adresse IP du client sur la connexion d'ingestion. Le SDK n'accède pas au GPS ou à la localisation du système d'exploitation de l'appareil.

**Note** : Sur les réseaux mobiles, l'adresse IP correspond à la passerelle de l'opérateur plutôt qu'à la localisation physique de l'appareil.

**Note :** Si vous souhaitez arrêter la collecte des attributs de géolocalisation, modifiez le paramètre dans les [détails de votre application][4].

| Nom de l'attribut                     | Type   | Description                                                                                                                               |
|------------------------------------|--------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`                      | chaîne | Nom du pays                                                                                                                       |
| `geo.country_iso_code`             | chaîne | Code ISO du pays (par exemple, `US` pour les États-Unis ou `FR` pour la France).                                                  |
| `geo.country_subdivision`          | chaîne | Nom du premier niveau de subdivision du pays (par exemple, `California` aux États-Unis ou le département `Sarthe` en France). |
| `geo.continent_code`               | chaîne | Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`).                                                                     |
| `geo.continent`                    | chaîne | Nom du continent (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`).                        |
| `geo.city`                         | chaîne | Le nom de la ville (par exemple, `San Francisco`, `Paris` ou `New York`).                                                                                       |

### Attributs utilisateur globaux {% #global-user-attributes %}

Vous pouvez activer le [suivi des informations utilisateur][3] globalement pour collecter et appliquer des attributs utilisateur à tous les événements RUM.

| Nom de l'attribut | Type   | Description             |
|----------------|--------|-------------------------|
| `usr.id`      | chaîne | Identifiant de l'utilisateur. |
| `usr.name`     | chaîne | Nom de l'utilisateur.       |
| `usr.email`    | chaîne | E-mail de l'utilisateur.      |

### Attributs de compte {% #account-attributes %}

Vous pouvez activer le [suivi des informations de compte][3] globalement pour associer un compte, tel qu'une organisation, un espace de travail ou un locataire, à tous les événements RUM.

| Nom de l'attribut | Type   | Description                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | chaîne | Identifiant du compte.                                  |
| `account.name` | chaîne | Nom du compte, affiché par défaut dans l'interface utilisateur RUM.    |

## Attributs spécifiques à l'événement {% #event-specific-attributes-ios %}

### Attributs de session {% #session-attributes %}

| Attribut                    | Type        | Description                                         |
|---------------------------|-------------|-----------------------------------------------------|
| `session.action.count`    | nombre      | Nombre total d'actions collectées pour cette session.    |
| `session.error.count`     | nombre      | Nombre total d'erreurs collectées pour cette session.     |
| `session.long_task.count` | nombre      | Nombre total de tâches longues collectées pour cette session. |
| `session.has_replay` | Booléen | Indique si la session possède un enregistrement Session Replay associé pour reproduire visuellement l'expérience utilisateur. |
| `session.id`                 | chaîne | ID unique de la session.                                                  |
| `session.initial_view.url`   | chaîne | URL de la vue initiale de la session.                                     |
| `session.initial_view.name` | chaîne | Nom de la vue initiale de la session.                                    |
| `session.ip`                 | chaîne | Adresse IP de la session extraite de la connexion TCP au point de collecte. Si vous souhaitez arrêter la collecte de cet attribut, modifiez le paramètre dans les [détails de votre application][5]. |
| `session.is_active`          | Booléen | Indique si la session est actuellement active. La session se termine si un utilisateur quitte l'application ou ferme la fenêtre du navigateur, et expire après 4 heures d'activité ou 15 minutes d'inactivité.                               |
| `session.last_view.url`      | chaîne | URL de la dernière vue de la session.                                        |
| `session.last_view.name`     | chaîne | Nom de la dernière vue de la session.                                       |
| `session.resource.count`  | nombre      | Nombre total de ressources collectées pour cette session.  |
| `session.time_spent`      | nombre (ns) | Temps passé sur une session.                            |
| `session.type`               | chaîne | Type de la session (`user`).                                              |
| `session.useragent`          | chaîne | Informations système de l'agent utilisateur pour interpréter les informations sur l'appareil.                            |
| `session.view.count`      | nombre      | Nombre total de vues collectées pour cette session.      |

### Attributs de vue {% #view-attributes %}

Les événements d'action, d'erreur, de ressource et de tâche longue RUM contiennent des informations sur l'événement de vue RUM actif au moment de la collecte.

| Attribut                | Type        | Description                                                                  |
|-----------------------|-------------|------------------------------------------------------------------------------|
| `view.action.count`   | nombre      | Nombre total d'actions collectées pour cette vue.                                |
| `view.error.count`    | nombre      | Nombre total d'erreurs collectées pour cette vue.                                 |
| `view.is_active`      | Booléen     | Indique si la vue correspondant à cet événement est considérée comme active. |
| `view.id`      | chaîne | ID unique de la vue initiale correspondant à l'événement.  |
| `view.loading_time` | nombre (ns) | Temps nécessaire au chargement de la vue, défini par l'appel addViewLoadingTime(overwrite:). |
| `view.long_task.count`        | nombre      | Nombre total de tâches longues collectées pour cette vue.                     |
| `view.interaction_to_next_view_time` | nombre (ns) | Temps entre la dernière interaction utilisateur dans la vue précédente et le début de cette vue (actuelle). |
| `view.memory_average` | nombre (octets) | Moyenne arithmétique exacte des échantillons valides de mémoire de l'ensemble du processus collectés pendant que cette vue est affichée à l'écran. |
| `view.memory_max` | nombre (octets) | Plus grand échantillon valide de mémoire de l'ensemble du processus collecté pendant que cette vue est affichée à l'écran. |
| `view.name`    | chaîne | Nom personnalisable de la vue correspondant à l'événement.       |
| `view.network_settled_time` | nombre (ns) | Temps nécessaire pour qu'une vue soit entièrement initialisée au début de la vue. |
| `view.resource.count` | nombre      | Nombre total de ressources collectées pour cette vue.                              |
| `view.time_spent`     | nombre (ns) | Temps passé sur cette vue.                                                     |
| `view.url`     | chaîne | URL de la classe `UIViewController` correspondant à l'événement. |

#### Collecte de la mémoire de la vue {% #view-memory-collection %}

Le SDK iOS lit la valeur `phys_footprint` à partir de la structure `task_vm_info` du processus. Cette valeur mesure l'empreinte mémoire physique de l'application.

Chaque vue suit la moyenne cumulée exacte et le maximum des échantillons réussis. Les calculs sont réinitialisés au démarrage de la vue, ils ne reflètent donc que les échantillons collectés pendant cette vue, et non une moyenne mobile reportée des vues précédentes.

Par défaut, le SDK échantillonne la mémoire toutes les 500 ms (`.average`). Utilisez [`vitalsUpdateFrequency`][8] pour modifier la fréquence (`.frequent` pour un échantillonnage toutes les 100 ms ou `.rare` pour un échantillonnage à intervalles de 1 s) ou désactiver la collecte des données vitales en réglant ce paramètre sur `nil`. Si le SDK ne peut pas lire `task_vm_info`, il ignore cet échantillon sans signaler d'erreur.

### Attributs d'accessibilité de la vue {% #view-accessibility-attributes %}

La collecte des attributs d'accessibilité est désactivée par défaut. Pour l'activer, réglez `collectAccessibility` sur `true` dans votre `RUMConfiguration` :

```swift
var config = RUM.Configuration(applicationID: "<APPLICATION_ID>")
config.collectAccessibility = true
RUM.enable(with: config)
```

Les attributs suivants sont collectés pour chaque vue une fois la collecte activée. Les attributs non pris en charge sur la plateforme sont omis de l'événement.

| Attribut | Type | Description |
|---|---|---|
| `view.accessibility.text_size` | chaîne | La catégorie de taille de texte préférée de l'utilisateur (par exemple, `UICTContentSizeCategoryM`). |
| `view.accessibility.screen_reader_enabled` | Booléen | Indique si VoiceOver est actif. |
| `view.accessibility.bold_text_enabled` | Booléen | Indique si le paramètre système de texte en gras est activé. |
| `view.accessibility.reduce_transparency_enabled` | Booléen | Indique si le paramètre système de réduction de la transparence est activé. |
| `view.accessibility.reduce_motion_enabled` | Booléen | Indique si le paramètre système de réduction des animations est activé. |
| `view.accessibility.button_shapes_enabled` | Booléen | Indique si les formes de bouton sont activées. |
| `view.accessibility.invert_colors_enabled` | Booléen | Indique si l'inversion des couleurs est activée. |
| `view.accessibility.increase_contrast_enabled` | Booléen | Indique si le paramètre système d'augmentation du contraste est activé. |
| `view.accessibility.assistive_switch_enabled` | Booléen | Indique si Switch Control est actif. |
| `view.accessibility.assistive_touch_enabled` | Booléen | Indique si AssistiveTouch est actif. |
| `view.accessibility.video_autoplay_enabled` | Booléen | Indique si la lecture automatique des vidéos est activée. |
| `view.accessibility.closed_captioning_enabled` | Booléen | Indique si les sous-titres codés sont activés pour la lecture multimédia. |
| `view.accessibility.mono_audio_enabled` | Booléen | Indique si l'audio mono est activé. |
| `view.accessibility.shake_to_undo_enabled` | Booléen | Indique si le geste Shake to Undo est activé. |
| `view.accessibility.reduced_animations_enabled` | Booléen | Indique si l'utilisateur préfère les animations réduites ou les transitions par fondu enchaîné. |
| `view.accessibility.should_differentiate_without_color` | Booléen | Indique si le système différencie les éléments d'interface sans se fier uniquement à la couleur. |
| `view.accessibility.grayscale_enabled` | Booléen | Indique si le mode d'affichage en niveaux de gris est activé. |
| `view.accessibility.single_app_mode_enabled` | Booléen | Indique si l'appareil est verrouillé sur une seule application grâce à Guided Access. |
| `view.accessibility.on_off_switch_labels_enabled` | Booléen | Indique si les étiquettes des commutateurs marche/arrêt sont activées. |
| `view.accessibility.speak_screen_enabled` | Booléen | Indique si la fonctionnalité Speak Screen est activée. |
| `view.accessibility.speak_selection_enabled` | Booléen | Indique si la fonctionnalité Speak Selection est activée. |
| `view.accessibility.rtl_enabled` | Booléen | Indique si la disposition de droite à gauche est active. |

**Remarque** : sur macOS, seuls `increase_contrast_enabled`, `should_differentiate_without_color`, `reduce_transparency_enabled`, `reduce_motion_enabled`, `invert_colors_enabled`, `screen_reader_enabled`, `assistive_switch_enabled` et `rtl_enabled` sont collectés. Les autres attributs d'accessibilité ne sont pas envoyés.

### Attributs de ressource {% #resource-attributes %}

| Attribut                         | Type           | Description                                                                                     |
|--------------------------------|----------------|-------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | nombre (ns)    | Temps passé à établir une connexion au serveur (connectEnd - connectStart).                  |
| `resource.dns.duration`        | nombre (ns)    | Temps passé à résoudre le nom DNS de la dernière requête (domainLookupEnd - domainLookupStart).     |
| `resource.download.duration`   | nombre (ns)    | Temps passé à télécharger la réponse (responseEnd - responseStart).                               |
| `resource.duration`            | nombre         | Temps total passé à charger la ressource.                                                         |
| `resource.first_byte.duration` | nombre (ns)    | Temps passé à attendre la réception du premier octet de la réponse (responseStart - requestStart). |
| `resource.id`              | chaîne | Identifiant unique de la ressource.                                                       |
| `resource.method`          | chaîne | La méthode HTTP (par exemple, `POST`, `GET`, `PATCH` ou `DELETE`).                       |
| `resource.provider.name`   | chaîne | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                                        |
| `resource.provider.domain` | chaîne | Le domaine du fournisseur de ressources.                                                            |
| `resource.provider.type`   | chaîne | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`).        |
| `resource.redirect.duration`   | nombre (ns)    | Temps passé sur les requêtes HTTP ultérieures (redirectEnd - redirectStart).                            |
| `resource.size`                | nombre (octets) | Taille de la ressource.                                                                        |
| `resource.ssl.duration`        | nombre (ns)    | Temps consacré à la négociation TLS.                                                               |
| `resource.status_code`     | nombre | Le code d'état de la réponse.                                                                |
| `resource.type`            | chaîne | Le type de ressource collectée (par exemple, `xhr`, `image`, `font`, `css` ou `js`). |
| `resource.url`             | chaîne | L'URL de la ressource.                                                                        |

### Attributs d'erreur {% #error-attributes %}

Les erreurs frontend sont collectées avec le Real User Monitoring (RUM). Le message d'erreur et la trace de pile sont inclus lorsqu'ils sont disponibles.

| Attribut        | Type   | Description                                                                      |
|------------------|--------|----------------------------------------------------------------------------------|
| `error.source`   | chaîne | L'origine de l'erreur (par exemple, `webview`, `logger` ou `network`). |
| `error.type`     | chaîne | Le type d'erreur (ou code d'erreur dans certains cas).                                    |
| `error.message`  | chaîne | Un message concis et compréhensible, sur une seule ligne, qui explique l'événement.                |
| `error.stack`    | chaîne | La trace de pile ou des informations complémentaires sur l'erreur.                    |
| `error.issue_id` | chaîne | La trace de pile ou des informations complémentaires sur l'erreur. |
| `error.category` | chaîne | Le regroupement de haut niveau pour le type d'erreur. Les valeurs possibles sont `App Hang`, `Exception`, `Watchdog Termination`, `Memory Warning` ou `Network`. |
| `error.file` | chaîne | Fichier dans lequel le problème détecté par Error Tracking s'est produit. |
| `error.is_crash` | Booléen | Indique si l'erreur a provoqué le plantage de l'application. |
| `freeze.duration` | int64 | Durée du gel du thread principal (en nanosecondes). Cela n'est pris en charge que pour App Hangs. |

### Erreurs réseau {% #network-errors %}

Les erreurs réseau incluent des informations sur les requêtes HTTP ayant échoué. Les facettes suivantes sont également collectées :

| Attribut                        | Type   | Description                                                                       |
|----------------------------------|--------|-----------------------------------------------------------------------------------|
| `error.resource.status_code`     | nombre | Le code d'état de la réponse.                                                         |
| `error.resource.method`          | chaîne | La méthode HTTP (par exemple, `POST` ou `GET`).                                      |
| `error.resource.url`             | chaîne | L'URL de la ressource.                                                                 |
| `error.resource.provider.name`   | chaîne | Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.                                 |
| `error.resource.provider.domain` | chaîne | Le domaine du fournisseur de ressources.                                                     |
| `error.resource.provider.type`   | chaîne | Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`, `ad` ou `analytics`). |

### Attributs d'action {% #action-attributes %}

| Attribut                  | Type        | Description                                   |
|-------------------------|-------------|-----------------------------------------------|
| `action.error.count`    | nombre      | Nombre total d'erreurs générées par cette action.    |
| `action.id`          | chaîne | UUID de l'action utilisateur.                                                        |
| `action.loading_time`   | nombre (ns) | Temps de chargement de l'action.               |
| `action.long_task.count`        | nombre      | Nombre de toutes les tâches longues collectées pour cette action. |
| `action.name`        | chaîne | Nom de l'action utilisateur.                                                        |
| `action.resource.count` | nombre      | Nombre total de ressources générées par cette action. |
| `action.target.name` | chaîne | Élément avec lequel l'utilisateur a interagi. Uniquement pour les actions collectées automatiquement. |
| `action.type`        | chaîne | Type de l'action utilisateur (par exemple, `tap` ou `application_start`).                           |

## Stockage des données {% #data-storage %}

Avant que les données ne soient envoyées à Datadog, elles sont stockées en texte clair dans le répertoire de cache (`Library/Caches`) du [bac à sable de votre application][6], auquel aucune autre application installée sur l'appareil ne peut accéder.

[1]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#manually-track-actions-and-send-custom-events
[2]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=ios
[3]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[4]: /fr/data_security/real_user_monitoring/#geolocation
[5]: /fr/data_security/real_user_monitoring/#ip-address
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[7]: /fr/getting_started/tagging/unified_service_tagging/
[8]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#rum-configuration
