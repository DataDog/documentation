---
attributes:
- description: Le nom du host d'origine tel que défini dans les métriques. Datadog
    récupère automatiquement les tags de host correspondants depuis le host associé
    dans Datadog et les applique à votre télémétrie. L'Agent définit cette valeur
    automatiquement.
  domain: Reserved
  name: host
  product_source:
  - icon-log
  - icon-apm
  type: string
- description: Le type d'appareil d'origine.
  domain: Reserved
  name: device
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: Cela correspond au nom de l'intégration, c'est-à-dire à la technologie
    dont proviennent les données. Lorsqu'il correspond à un nom d'intégration, Datadog
    installe automatiquement les analyseurs et facettes correspondants. Par exemple,
    `nginx`, `postgresql`, et ainsi de suite.
  domain: Reserved
  name: source
  product_source:
  - icon-log
  type: string
- description: Cela correspond au niveau ou à la sévérité des données. Pour les logs,
    il est utilisé pour définir des [modèles de log](/logs/explorer/patterns/) et
    dispose d'une présentation dédiée dans l'interface de Log Management. Par défaut,
    pour les logs JSON, Datadog lit le statut à partir de l'attribut `status`, `severity`,
    `level` ou `syslog.severity`. Pour les valeurs qui définissent chaque statut,
    telles que les entiers de sévérité Syslog de `0` à `7` ou les chaînes comme `error`
    et `warn`, consultez le [Log Status Remapper](/logs/log_configuration/processors/log_status_remapper/).
  domain: Reserved
  name: status
  product_source:
  - icon-log
  - icon-apm
  type: string
- description: Le [nom de service unifié](/getting_started/tagging/unified_service_tagging/)
    pour l'application ou le service qui génère les données, utilisé pour corréler
    les sessions utilisateur. Il est utilisé pour passer de l'APM à d'autres produits,
    assurez-vous donc de définir la même valeur lorsque vous utilisez les deux produits.
    Dans le RUM Browser SDK, un service désigne un ensemble de pages créées par une
    équipe qui offre une fonctionnalité spécifique dans votre application de navigateur.
    Vous pouvez assigner des pages web à un service avec le [suivi manuel des vues](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views).
  domain: Reserved
  name: service
  product_source:
  - icon-log
  - icon-rum
  - icon-apm
  - android
  - ios
  - browser
  - roku
  type: string
- description: L'ID de trace utilisé pour les traces. Il est utilisé pour corréler
    vos traces avec d'autres données, y compris les logs.
  domain: Reserved
  name: trace_id
  product_source:
  - icon-log
  - icon-apm
  type: number
- description: Le corps d'une entrée de log, mis en évidence et affiché dans Logs
    Live Tail, où il est indexé pour la recherche en texte intégral.
  domain: Reserved
  name: message
  product_source:
  - icon-log
  type: string
- description: Nombre total d'octets transmis du client au serveur lorsque le log
    est émis.
  domain: Network communications
  name: network.bytes_read
  product_source:
  - icon-log
  type: number
- description: Nombre total d'octets transmis du serveur au client lorsque le log
    est émis.
  domain: Network communications
  name: network.bytes_written
  product_source:
  - icon-log
  type: number
- description: Nom du pays.
  domain: Geolocation
  name: network.client.geoip.country.name
  product_source:
  - icon-log
  type: string
- description: '[Code ISO](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)
    du pays (par exemple, `US` pour les États-Unis, `FR` pour la France).'
  domain: Geolocation
  name: network.client.geoip.country.iso_code
  product_source:
  - icon-log
  type: string
- description: Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`).
  domain: Geolocation
  name: network.client.geoip.continent.code
  product_source:
  - icon-log
  type: string
- description: Nom du continent (`Europe`, `Australia`, `North America`, `Africa`,
    `Antartica`, `South America`, `Oceania`).
  domain: Geolocation
  name: network.client.geoip.continent.name
  product_source:
  - icon-log
  type: string
- description: Nom du premier niveau de subdivision du pays (par exemple, `California`
    aux États-Unis ou le département de la `Sarthe` en France).
  domain: Geolocation
  name: network.client.geoip.subdivision.name
  product_source:
  - icon-log
  type: string
- description: '[Code ISO](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)
    du premier niveau de subdivision du pays (par exemple, `CA` aux États-Unis ou
    le département `SA` en France).'
  domain: Geolocation
  name: network.client.geoip.subdivision.iso_code
  product_source:
  - icon-log
  type: string
- description: Le nom de la ville (par exemple, `Paris`, `New York`).
  domain: Geolocation
  name: network.client.geoip.city.name
  product_source:
  - icon-log
  type: string
- description: Champ d'en-tête HTTP qui identifie l'adresse de la page web qui a renvoyé
    vers la ressource demandée.
  domain: HTTP
  name: http.referer
  product_source:
  - icon-log
  type: string
- description: L'ID de la requête HTTP.
  domain: HTTP
  name: http.request_id
  product_source:
  - icon-log
  type: string
- description: La partie host HTTP de l'URL.
  domain: HTTP, URL Details
  name: http.url_details.host
  product_source:
  - icon-log
  - icon-apm
  type: string
- description: La partie port HTTP de l'URL.
  domain: HTTP, URL Details
  name: http.url_details.port
  product_source:
  - icon-log
  - icon-apm
  type: number
- description: La partie chemin HTTP de l'URL.
  domain: HTTP, URL Details
  name: http.url_details.path
  product_source:
  - icon-log
  - icon-apm
  type: string
- description: Les parties de la chaîne de requête HTTP de l'URL décomposées en attributs
    clé/valeur des paramètres de requête.
  domain: HTTP, URL Details
  name: http.url_details.queryString
  product_source:
  - icon-log
  - icon-apm
  type: object
- description: Le nom du protocole de l'URL (HTTP ou HTTPS).
  domain: HTTP, URL Details
  name: http.url_details.scheme
  product_source:
  - icon-log
  - icon-apm
  type: string
- description: La famille de système d'exploitation indiquée par le User-Agent.
  domain: User-Agent
  name: http.useragent_details.os.family
  product_source:
  - icon-log
  type: string
- description: La famille de navigateur indiquée par le User-Agent.
  domain: User-Agent
  name: http.useragent_details.browser.family
  product_source:
  - icon-log
  type: string
- description: La famille d'appareils indiquée par le User-Agent.
  domain: User-Agent
  name: http.useragent_details.device.family
  product_source:
  - icon-log
  type: string
- description: Le nom du logger.
  domain: Source code
  name: logger.name
  product_source:
  - icon-log
  type: string
- description: Le nom du thread actif lorsque le log est émis.
  domain: Source code
  name: logger.thread_name
  product_source:
  - icon-log
  type: string
- description: Le nom de la méthode de classe.
  domain: Source code
  name: logger.method_name
  product_source:
  - icon-log
  type: string
- description: La version du logger.
  domain: Source code
  name: logger.version
  product_source:
  - icon-log
  type: string
- description: Le type ou la nature de l'erreur (ou le code dans certains cas).
  domain: Source code
  name: error.kind
  product_source:
  - icon-log
  type: string
- description: Le nom de la base de données à laquelle la connexion est établie. Par
    exemple, en Java, si `jdbc.url="jdbc:mysql://127.0.0.1:3306/customers"`, le nom
    de l'instance est `customers`.
  domain: Database
  name: db.instance
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: 'Une instruction de base de données pour le type de base de données
    donné. Par exemple, pour mySQL : `''SELECT * FROM wuser_table'';` et pour Redis
    : `''SET mykey ''WuValue''''`.'
  domain: Database
  name: db.statement
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: Utilisateur qui effectue l'opération.
  domain: Database
  name: db.user
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: 'Une durée de toute nature en **nanosecondes** : temps de réponse HTTP,
    temps de requête de base de données, latence, etc. [Remappez](/logs/log_configuration/processors/remapper/)
    toutes les durées dans les logs vers cet attribut car Datadog l''affiche et l''utilise
    comme mesure par défaut pour la recherche de traces.'
  domain: Performance
  name: duration
  product_source:
  - icon-log
  type: number
- description: L'identifiant de l'utilisateur.
  domain: User
  name: usr.id
  product_source:
  - icon-log
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: Le nom lisible par l'utilisateur.
  domain: User
  name: usr.name
  product_source:
  - icon-log
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: L'adresse e-mail de l'utilisateur.
  domain: User
  name: usr.email
  product_source:
  - icon-log
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: Le nom de host.
  domain: Syslog and log shippers
  name: syslog.hostname
  product_source:
  - icon-log
  type: string
- description: Le nom de l'application. Généralement remappé vers l'attribut réservé
    `service`.
  domain: Syslog and log shippers
  name: syslog.appname
  product_source:
  - icon-log
  type: string
- description: La sévérité du log. Généralement remappé vers l'attribut réservé `status`.
  domain: Syslog and log shippers
  name: syslog.severity
  product_source:
  - icon-log
  type: number
- description: L'horodatage du log. Généralement remappé vers l'attribut réservé `date`.
  domain: Syslog and log shippers
  name: syslog.timestamp
  product_source:
  - icon-log
  type: string
- description: Le nom de l'environnement d'où provient la source des logs.
  domain: Syslog and log shippers
  name: syslog.env
  product_source:
  - icon-log
  type: string
- description: L'identifiant de requête DNS.
  domain: DNS
  name: dns.id
  product_source:
  - icon-log
  type: string
- description: Le nom de domaine interrogé.
  domain: DNS
  name: dns.question.name
  product_source:
  - icon-log
  type: string
- description: Un [code à deux octets](https://en.wikipedia.org/wiki/List_of_DNS_record_types)
    qui spécifie le type de question DNS.
  domain: DNS
  name: dns.question.type
  product_source:
  - icon-log
  type: string
- description: La classe recherchée par la question DNS (telle que IP lors de l'utilisation
    d'Internet).
  domain: DNS
  name: dns.question.class
  product_source:
  - icon-log
  type: string
- description: La taille de la question DNS en octets.
  domain: DNS
  name: dns.question.size
  product_source:
  - icon-log
  type: number
- description: L'adresse IP renvoyée par le DNS.
  domain: DNS
  name: dns.answer.name
  product_source:
  - icon-log
  type: string
- description: Un [code à deux octets](https://en.wikipedia.org/wiki/List_of_DNS_record_types)
    qui spécifie le type de réponse DNS.
  domain: DNS
  name: dns.answer.type
  product_source:
  - icon-log
  type: string
- description: La classe renvoyée par le DNS.
  domain: DNS
  name: dns.answer.class
  product_source:
  - icon-log
  type: string
- description: La taille de la réponse DNS en octets.
  domain: DNS
  name: dns.answer.size
  product_source:
  - icon-log
  type: number
- description: Le code de réponse DNS.
  domain: DNS
  name: dns.flags.rcode
  product_source:
  - icon-log
  type: string
- description: Le nom partagé entre les événements générés par la même activité (par
    exemple, l'authentification).
  domain: Events
  name: evt.name
  product_source:
  - icon-log
  type: string
- description: Le résultat de l'événement (par exemple, `success`, `failure`).
  domain: Events
  name: evt.outcome
  product_source:
  - icon-log
  type: string
- description: Début de l'événement en millisecondes depuis l'époque Unix.
  domain: RUM core attributes
  name: date
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: integer
- description: Le type de l'événement (par exemple, `view` ou `resource`).
  domain: RUM core attributes
  name: type
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: L'ID d'application Datadog généré lors de la création d'une application
    RUM.
  domain: RUM core attributes
  name: application.id
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Le nom de l'application Datadog.
  domain: RUM core attributes
  name: application.name
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  type: string
- description: Le type d'appareil tel que rapporté par l'appareil (User-Agent système).
  domain: Device (Android, iOS, Roku)
  name: device.type
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: La marque de l'appareil telle que rapportée par l'appareil (User-Agent
    système).
  domain: Device (Android, iOS, Roku)
  name: device.brand
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le modèle d'appareil tel que rapporté par l'appareil (User-Agent système).
  domain: Device (Android, iOS, Roku)
  name: device.model
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le nom de l'appareil tel que rapporté par l'appareil (User-Agent système).
  domain: Device (Android, iOS, Roku)
  name: device.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: L'architecture CPU de l'appareil.
  domain: Device (Android, iOS, Roku)
  name: device.architecture
  product_source:
  - icon-rum
  - android
  - ios
  type: string
- description: La locale de l'utilisateur sous forme de tag de langue combinant langue
    et région (par exemple, `en-US`).
  domain: Device (Android, iOS, Roku)
  name: device.locale
  product_source:
  - icon-rum
  - ios
  type: string
- description: Liste ordonnée des langues système préférées de l'utilisateur sous
    forme de tags de langue IETF.
  domain: Device (Android, iOS, Roku)
  name: device.locales
  product_source:
  - icon-rum
  - ios
  type: array (string)
- description: L'identifiant du fuseau horaire actuel de l'appareil.
  domain: Device (Android, iOS, Roku)
  name: device.time_zone
  product_source:
  - icon-rum
  - ios
  type: string
- description: Le niveau actuel de la batterie de l'appareil (de 0,0 à 1,0). Non collecté
    sur macOS.
  domain: Device (Android, iOS, Roku)
  name: device.battery_level
  product_source:
  - icon-rum
  - ios
  type: number
- description: Le niveau actuel de luminosité de l'écran (de 0,0 à 1,0). Non collecté
    sur macOS.
  domain: Device (Android, iOS, Roku)
  name: device.brightness_level
  product_source:
  - icon-rum
  - ios
  type: number
- description: Indique si l'appareil est en mode économie d'énergie. Toujours `false`
    sur macOS.
  domain: Device (Android, iOS, Roku)
  name: device.power_saving_mode
  product_source:
  - icon-rum
  - ios
  type: Boolean
- description: État de la connectivité réseau de l'appareil (`connected`, `not connected`
    ou `maybe`).
  domain: Connectivity (Android, iOS)
  name: connectivity.status
  product_source:
  - icon-rum
  - android
  - ios
  type: string
- description: La liste des interfaces réseau disponibles (par exemple, `bluetooth`,
    `cellular`, `ethernet` ou `wifi`).
  domain: Connectivity (Android, iOS)
  name: connectivity.interfaces
  product_source:
  - icon-rum
  - android
  - ios
  type: string
- description: Le type de technologie radio utilisé pour la connexion cellulaire.
  domain: Connectivity (Android, iOS)
  name: connectivity.cellular.technology
  product_source:
  - icon-rum
  - android
  - ios
  type: string
- description: Le nom de l'opérateur SIM.
  domain: Connectivity (Android, iOS)
  name: connectivity.cellular.carrier_name
  product_source:
  - icon-rum
  - android
  - ios
  type: string
- description: Le nom du système d'exploitation tel que rapporté par l'appareil (User-Agent
    système).
  domain: Operating System (Android, iOS, Roku)
  name: os.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: La version du système d'exploitation telle que rapportée par l'appareil
    (User-Agent système).
  domain: Operating System (Android, iOS, Roku)
  name: os.version
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: La version majeure du système d'exploitation telle que rapportée par
    l'appareil (User-Agent système).
  domain: Operating System (Android, iOS, Roku)
  name: os.version_major
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le numéro de build du système d'exploitation.
  domain: Operating System (Android, iOS, Roku)
  name: os.build
  product_source:
  - icon-rum
  - ios
  type: string
- description: Nom du pays.
  domain: Geolocation
  name: geo.country
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Le [code ISO](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)
    du pays (par exemple, `US` pour les États-Unis ou `FR` pour la France).
  domain: Geolocation
  name: geo.country_iso_code
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Nom du premier niveau de subdivision du pays (par exemple, `California`
    aux États-Unis ou le département de la `Sarthe` en France).
  domain: Geolocation
  name: geo.country_subdivision
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA` ou `OC`).
  domain: Geolocation
  name: geo.continent_code
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Nom du continent (`Europe`, `Australia`, `North America`, `Africa`,
    `Antarctica`, `South America` ou `Oceania`).
  domain: Geolocation
  name: geo.continent
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Le nom de la ville (par exemple, `San Francisco`, `Paris` ou `New York`).
  domain: Geolocation
  name: geo.city
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Identifiant de l'utilisateur.
  domain: RUM user attributes
  name: usr.id
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: Nom de l'utilisateur.
  domain: Global user attributes (Android, iOS, Browser, Roku)
  name: usr.name
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: E-mail de l'utilisateur.
  domain: Global user attributes (Android, iOS, Browser, Roku)
  name: usr.email
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  - roku
  type: string
- description: Identifiant du compte, tel qu'une organisation, un espace de travail
    ou un locataire, associé à la session. Définissez-le avec l'API de compte du SDK.
    Consultez [Suivre les utilisateurs et les comptes](/real_user_monitoring/enrich_rum_data/track_user_ids/).
  domain: Account attributes (Android, iOS, Browser)
  name: account.id
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  type: string
- description: Nom descriptif du compte, affiché par défaut dans l'interface utilisateur
    RUM.
  domain: Account attributes (Android, iOS, Browser)
  name: account.name
  product_source:
  - icon-rum
  - android
  - ios
  - browser
  type: string
- description: ID unique de la session.
  domain: Session (Android events, iOS events, Roku events)
  name: session.id
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Type de la session (`user`).
  domain: Session (Android events, iOS events, Roku events)
  name: session.type
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Indique si la session est actuellement active. La session se termine
    si un utilisateur quitte l'application ou ferme la fenêtre du navigateur, et expire
    après 4 heures d'activité ou 15 minutes d'inactivité.
  domain: Session (Android events, iOS events, Roku events)
  name: session.is_active
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: boolean
- description: URL de la vue initiale de la session.
  domain: Session (Android events, iOS events, Roku events)
  name: session.initial_view.url
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Nom de la vue initiale de la session.
  domain: Session (Android events, iOS events, Roku events)
  name: session.initial_view.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: URL de la dernière vue de la session.
  domain: Session (Android events, iOS events, Roku events)
  name: session.last_view.url
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Nom de la dernière vue de la session.
  domain: Session (Android events, iOS events, Roku events)
  name: session.last_view.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Adresse IP de la session extraite de la connexion TCP de l'ingestion.
    Si vous souhaitez arrêter la collecte de cet attribut, modifiez le paramètre dans
    les [détails de votre application](/data_security/real_user_monitoring/#ip-address).
  domain: Session (Android events, iOS events, Roku events)
  name: session.ip
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Informations `User-Agent` du système pour interpréter les informations
    sur l'appareil.
  domain: Session (Android events, iOS events, Roku events)
  name: session.useragent
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: ID unique de la vue initiale correspondant à l'événement.
  domain: View (Android events, iOS events, Roku events)
  name: view.id
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Nom canonique de la classe correspondant à l'événement. Pour iOS, l'URL
    de la classe `UIViewController` correspondant à l'événement.
  domain: View (Android events, iOS events, Roku events)
  name: view.url
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Nom personnalisable de la vue correspondant à l'événement.
  domain: View (Android events, iOS events, Roku events)
  name: view.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Identifiant unique de la ressource.
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.id
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le type de ressource collectée (par exemple, `xhr`, `image`, `font`,
    `css` ou `js`).
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.type
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: La méthode HTTP (par exemple, `POST`, `GET`, `PATCH` ou `DELETE`).
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.method
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le code d'état de la réponse.
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.status_code
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: number
- description: L'URL de la ressource.
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.url
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.provider.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le domaine du fournisseur de ressources.
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.provider.domain
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`,
    `ad` ou `analytics`).
  domain: Resource (Android events, iOS events, Roku events)
  name: resource.provider.type
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: L'origine de l'erreur (par exemple, `webview`, `logger` ou `network`).
  domain: Error (Browser events, Android events, iOS events, Roku events)
  name: error.source
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Le type d'erreur (ou code d'erreur dans certains cas).
  domain: Error (Browser events, Android events, iOS events, Roku events)
  name: error.type
  product_source:
  - icon-apm
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Un message concis, compréhensible par tous et sur une seule ligne expliquant
    l'événement.
  domain: Error (Browser events, Android events, iOS events, Roku events)
  name: error.message
  product_source:
  - icon-apm
  - icon-log
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: La trace de pile ou des informations complémentaires sur l'erreur.
  domain: Error (Browser events, Android events, iOS events, Roku events)
  name: error.stack
  product_source:
  - icon-apm
  - icon-log
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: UUID de l'erreur.
  domain: Error (Android events, iOS events, Roku events)
  name: error.id
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le code d'état de la réponse.
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.status_code
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: number
- description: La méthode HTTP (par exemple, `POST` ou `GET`).
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.method
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: L'URL de la ressource.
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.url
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.provider.name
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le domaine du fournisseur de ressources.
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.provider.domain
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`,
    `ad` ou `analytics`).
  domain: Network error (Android events, iOS events, Roku events)
  name: error.resource.provider.type
  product_source:
  - icon-rum
  - android
  - ios
  - roku
  type: string
- description: UUID de l'action utilisateur.
  domain: Action (Browser events, Android events, iOS events, Roku events)
  name: action.id
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Type de l'action utilisateur (par exemple, `tap` ou `application_start`).
    Pour les [actions utilisateur personnalisées du navigateur](/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser#manually-track-actions-and-send-custom-events),
    il est défini sur `custom`.
  domain: Action (Browser events, Android events, iOS events, Roku events)
  name: action.type
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: Pour les actions collectées automatiquement, le nom de l'élément avec
    lequel l'utilisateur a interagi. Pour les actions personnalisées, le nom fourni
    dans l'appel API (par exemple, `Click on checkout`).
  domain: Action (Browser events, Android events, iOS events, Roku events)
  name: action.target.name
  product_source:
  - icon-rum
  - android
  - browser
  - ios
  - roku
  type: string
- description: ID généré aléatoirement pour chaque vue de page.
  domain: View (Browser)
  name: view.id
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le type de chargement de page, `initial_load` ou `route_change`. Pour
    plus d'informations, consultez la [documentation sur la prise en charge des applications
    monopages](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time).
  domain: View (Browser)
  name: view.loading_type
  product_source:
  - icon-rum
  - browser
  type: string
- description: L'URL de la page web précédente à partir de laquelle un lien vers la
    page actuellement demandée a été suivi.
  domain: View (Browser)
  name: view.referrer
  product_source:
  - icon-rum
  - browser
  type: string
- description: L'URL de la vue.
  domain: View (Browser)
  name: view.url
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le fragment de l'URL.
  domain: View (Browser)
  name: view.url_hash
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie host de l'URL.
  domain: View (Browser)
  name: view.url_host
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie chemin de l'URL.
  domain: View (Browser)
  name: view.url_path
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le groupe d'URL automatique généré pour des URL similaires (par exemple,
    `/dashboard/?` pour `/dashboard/123` et `/dashboard/456`).
  domain: View (Browser)
  name: view.url_path_group
  product_source:
  - icon-rum
  - browser
  type: string
- description: Les parties de la chaîne de requête de l'URL décomposées en attributs
    clé/valeur des paramètres de requête.
  domain: View (Browser)
  name: view.url_query
  product_source:
  - icon-rum
  - browser
  type: object
- description: La partie schéma de l'URL.
  domain: View (Browser)
  name: view.url_scheme
  product_source:
  - icon-rum
  - browser
  type: object
- description: Le type d'appareil tel que rapporté par l'appareil (en-tête HTTP User-Agent).
  domain: Device (Browser)
  name: device.type
  product_source:
  - icon-rum
  - browser
  type: string
- description: La marque de l'appareil telle que rapportée par l'appareil (en-tête
    HTTP User-Agent).
  domain: Device (Browser)
  name: device.brand
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le modèle de l'appareil tel que rapporté par l'appareil (en-tête HTTP
    User-Agent).
  domain: Device (Browser)
  name: device.model
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le nom de l'appareil tel que rapporté par l'appareil (en-tête HTTP
    User-Agent).
  domain: Device (Browser)
  name: device.name
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le nom du système d'exploitation tel que rapporté par l'appareil (en-tête
    HTTP User-Agent).
  domain: Operating system (Browser)
  name: os.name
  product_source:
  - icon-rum
  - browser
  type: string
- description: La version du système d'exploitation telle que rapportée par l'appareil
    (en-tête HTTP User-Agent).
  domain: Operating system (Browser)
  name: os.version
  product_source:
  - icon-rum
  - browser
  type: string
- description: Version majeure du système d'exploitation telle que rapportée par l'appareil
    (en-tête HTTP User-Agent).
  domain: Operating system (Browser)
  name: os.version_major
  product_source:
  - icon-rum
  - browser
  type: string
- description: ID généré aléatoirement pour chaque session.
  domain: Session (Browser events)
  name: session.id
  product_source:
  - icon-rum
  - browser
  type: string
- description: Adresse IP du client. Si vous souhaitez arrêter la collecte de cet
    attribut, modifiez le paramètre dans les [détails de votre application](/data_security/real_user_monitoring/#ip-address).
  domain: Session (Browser events)
  name: session.ip
  product_source:
  - icon-rum
  - browser
  type: string
- description: Indique si la session est actuellement active. La session se termine
    après 4 heures d'activité ou 15 minutes d'inactivité.
  domain: Session (Browser events)
  name: session.is_active
  product_source:
  - icon-rum
  - browser
  type: boolean
- description: Type de session, `user` ou `synthetics`. Les sessions issues des [Synthetic
    Browser Tests](/synthetics/browser_tests/) sont exclues de la facturation.
  domain: Session (Browser events)
  name: session.type
  product_source:
  - icon-rum
  - browser
  type: string
- description: L'URL de la page web précédente à partir de laquelle un lien vers la
    page actuellement demandée a été suivi.
  domain: Session (Browser events)
  name: session.referrer
  product_source:
  - icon-rum
  - browser
  type: string
- description: ID de la première vue RUM générée par l'utilisateur.
  domain: Session (Browser events)
  name: session.initial_view.id
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie host de l'URL.
  domain: Session (Browser events)
  name: session.initial_view.url_host
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie chemin de l'URL.
  domain: Session (Browser events)
  name: session.initial_view.url_path
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le groupe d'URL automatique généré pour des URL similaires (par exemple,
    `/dashboard/?` pour `/dashboard/123` et `/dashboard/456`).
  domain: Session (Browser events)
  name: session.initial_view.url_path_group
  product_source:
  - icon-rum
  - browser
  type: string
- description: Les parties de la chaîne de requête de l'URL décomposées en attributs
    clé/valeur des paramètres de requête.
  domain: Session (Browser events)
  name: session.initial_view.url_query
  product_source:
  - icon-rum
  - browser
  type: object
- description: La partie schéma de l'URL.
  domain: Session (Browser events)
  name: session.initial_view.url_scheme
  product_source:
  - icon-rum
  - browser
  type: object
- description: ID de la dernière vue RUM générée par l'utilisateur.
  domain: Session (Browser events)
  name: session.last_view.id
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie host de l'URL.
  domain: Session (Browser events)
  name: session.last_view.url_host
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie chemin de l'URL.
  domain: Session (Browser events)
  name: session.last_view.url_path
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le groupe d'URL automatique généré pour des URL similaires (par exemple,
    `/dashboard/?` pour `/dashboard/123` et `/dashboard/456`).
  domain: Session (Browser events)
  name: session.last_view.url_path_group
  product_source:
  - icon-rum
  - browser
  type: string
- description: Les parties de la chaîne de requête de l'URL décomposées en attributs
    clé/valeur des paramètres de requête.
  domain: Session (Browser events)
  name: session.last_view.url_query
  product_source:
  - icon-rum
  - browser
  type: object
- description: La partie schéma de l'URL.
  domain: Session (Browser events)
  name: session.last_view.url_scheme
  product_source:
  - icon-rum
  - browser
  type: object
- description: Type de ressource collectée (par exemple, `css`, `javascript`, `media`,
    `XHR` ou `image`).
  domain: Resource (Browser events)
  name: resource.type
  product_source:
  - icon-rum
  - browser
  type: string
- description: Méthode HTTP (par exemple `POST` ou `GET`).
  domain: Resource (Browser events)
  name: resource.method
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le code d'état de la réponse.
  domain: Resource (Browser events)
  name: resource.status_code
  product_source:
  - icon-rum
  - browser
  type: number
- description: L'URL de la ressource.
  domain: Resource (Browser events)
  name: resource.url
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie host de l'URL.
  domain: Resource (Browser events)
  name: resource.url_host
  product_source:
  - icon-rum
  - browser
  type: string
- description: La partie chemin de l'URL.
  domain: Resource (Browser events)
  name: resource.url_path
  product_source:
  - icon-rum
  - browser
  type: string
- description: Les parties de la chaîne de requête de l'URL décomposées en attributs
    clé/valeur des paramètres de requête.
  domain: Resource (Browser events)
  name: resource.url_query
  product_source:
  - icon-rum
  - browser
  type: object
- description: Le nom du protocole de l'URL (HTTP ou HTTPS).
  domain: Resource (Browser events)
  name: resource.url_scheme
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le nom du fournisseur de ressources. La valeur par défaut est `unknown`.
  domain: Resource (Browser events)
  name: resource.provider.name
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le domaine du fournisseur de ressources.
  domain: Resource (Browser events)
  name: resource.provider.domain
  product_source:
  - icon-rum
  - browser
  type: string
- description: Le type de fournisseur de ressources (par exemple, `first-party`, `cdn`,
    `ad` ou `analytics`).
  domain: Resource (Browser events)
  name: resource.provider.type
  product_source:
  - icon-rum
  - browser
  type: string
- description: Type de signal de frustration détecté par le RUM Browser SDK (`rage_click`,
    `dead_click` ou `error_click`).
  domain: Frustration signals (Browser events)
  name: action.frustration.type
  product_source:
  - icon-rum
  - browser
  type: string
- description: Paramètre dans l'URL permettant de suivre la source du trafic.
  domain: UTM (Browser events)
  name: view.url_query.utm_source
  product_source:
  - icon-rum
  - browser
  type: string
- description: Paramètre dans l'URL permettant de suivre le canal d'où provient le
    trafic.
  domain: UTM (Browser events)
  name: view.url_query.utm_medium
  product_source:
  - icon-rum
  - browser
  type: string
- description: Paramètre dans l'URL identifiant la campagne marketing spécifique liée
    à cette vue.
  domain: UTM (Browser events)
  name: view.url_query.utm_campaign
  product_source:
  - icon-rum
  - browser
  type: string
- description: Paramètre dans l'URL identifiant l'élément spécifique sur lequel un
    utilisateur a cliqué au sein d'une campagne marketing.
  domain: UTM (Browser events)
  name: view.url_query.utm_content
  product_source:
  - icon-rum
  - browser
  type: string
- description: Paramètre dans l'URL permettant de suivre le mot-clé recherché par
    un utilisateur pour déclencher une campagne donnée.
  domain: UTM (Browser events)
  name: view.url_query.utm_term
  product_source:
  - icon-rum
  - browser
  type: string
- description: Langage du SDK client utilisé pour générer le span. Il peut s'agir
    de `cpp`, `dotnet`, `go`, `jvm`, `javascript`, `php`, `python`, `ruby`.
  domain: APM core
  name: language
  product_source:
  - icon-apm
  type: string
- description: Valeur de la variable d'environnement `DD_ENV` ou `env` définie par
    l'utilisateur pour le processus en cours d'exécution.
  domain: APM core (Reserved)
  name: env
  product_source:
  - icon-apm
  type: string
- description: Valeur de la variable d'environnement `DD_VERSION` ou `version` définie
    par l'utilisateur pour le processus en cours d'exécution.
  domain: APM core (Reserved)
  name: version
  product_source:
  - icon-apm
  type: string
- description: Chaîne représentant le type d'unité de travail gérée par le span. Il
    peut s'agir de server, client, producer, consumer ou internal. Pour plus d'informations,
    consultez la [documentation OpenTelemetry SpanKind](https://opentelemetry.io/docs/specs/otel/trace/api/#spankind).
  domain: APM core
  name: span.kind
  product_source:
  - icon-apm
  type: string
- description: Le nom de la bibliothèque ou de l'intégration qui a créé le span.
  domain: APM core
  name: component
  product_source:
  - icon-apm
  type: string
- description: L'adresse IP du client qui a initié la connexion entrante.
  domain: Network communications
  name: network.client.ip
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: L'adresse IP vers laquelle la connexion sortante est établie.
  domain: Network communications
  name: network.destination.ip
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: L'adresse IP du host local.
  domain: Network communications
  name: network.host.ip
  product_source:
  - icon-apm
  type: string
- description: Le port du client qui a initié la connexion.
  domain: Network communications
  name: network.client.port
  product_source:
  - icon-apm
  - icon-log
  type: number
- description: Le numéro de port distant de la connexion sortante.
  domain: Network communications
  name: network.destination.port
  product_source:
  - icon-apm
  - icon-log
  type: number
- description: Le nom de host du client qui a initié la connexion entrante.
  domain: Network communications
  name: network.client.name
  product_source:
  - icon-apm
  type: string
- description: Le nom de host local.
  domain: Network communications
  name: network.host.name
  product_source:
  - icon-apm
  type: string
- description: Le protocole de transport utilisé pour établir la connexion entrante.
  domain: Network communications
  name: network.client.transport
  product_source:
  - icon-apm
  type: string
- description: Le protocole de transport utilisé pour établir la connexion sortante.
  domain: Network communications
  name: network.destination.transport
  product_source:
  - icon-apm
  type: string
- description: Le code d'état de la réponse HTTP.
  domain: HTTP requests
  name: http.status_code
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: L'URL de la requête HTTP, incluant la chaîne de requête obfusquée.
    Pour plus d'informations sur l'obfuscation, consultez [Configurer la sécurité
    des données](https://docs.datadoghq.com/tracing/configure_data_security/).
  domain: HTTP requests
  name: http.url
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: La version HTTP utilisée pour la requête.
  domain: HTTP requests
  name: http.version
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: Le port du client qui a initié la connexion.
  domain: HTTP requests
  name: http.method
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: La route correspondante (modèle de chemin). Par exemple, `/users/:userID`.
  domain: HTTP requests
  name: http.route
  product_source:
  - icon-apm
  type: string
- description: L'adresse IP du client d'origine derrière tous les proxys, si elle
    est connue. Découverte à partir d'en-têtes tels que `X-Forwarded-For`.
  domain: HTTP requests
  name: http.client_ip
  product_source:
  - icon-apm
  type: string
- description: Le type d'adresse IP, tel que `public`, `private` ou `reserved`.
  domain: HTTP client IP details
  name: http.client_ip_details.type
  product_source:
  - icon-apm
  type: string
- description: Le nom du pays auquel l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.country.name
  product_source:
  - icon-apm
  type: string
- description: '[Code ISO](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)
    du pays (par exemple, `US` pour les États-Unis, `FR` pour la France).'
  domain: HTTP client IP details
  name: http.client_ip_details.country.iso_code
  product_source:
  - icon-apm
  type: string
- description: Le code ISO du continent (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`).
  domain: HTTP client IP details
  name: http.client_ip_details.continent.code
  product_source:
  - icon-apm
  type: string
- description: Le nom du continent auquel l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.continent.name
  product_source:
  - icon-apm
  type: string
- description: Le nom de la subdivision de premier niveau (telle qu'un État ou une
    région) à laquelle l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.subdivision.name
  product_source:
  - icon-apm
  type: string
- description: Le [code ISO](https://en.wikipedia.org/wiki/ISO_3166-2) de la subdivision
    de premier niveau (par exemple, `CA-ON` pour l'Ontario, au Canada).
  domain: HTTP client IP details
  name: http.client_ip_details.subdivision.iso_code
  product_source:
  - icon-apm
  type: string
- description: Nom de la ville à laquelle l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.city.name
  product_source:
  - icon-apm
  type: string
- description: La latitude de l'emplacement auquel l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.location.latitude
  product_source:
  - icon-apm
  type: number
- description: La longitude de l'emplacement auquel l'adresse IP du client correspond.
  domain: HTTP client IP details
  name: http.client_ip_details.location.longitude
  product_source:
  - icon-apm
  type: number
- description: L'identifiant de fuseau horaire IANA (par exemple, `America/Toronto`)
    associé à l'adresse IP du client.
  domain: HTTP client IP details
  name: http.client_ip_details.timezone
  product_source:
  - icon-apm
  type: string
- description: Le numéro de système autonome (ASN) auquel appartient l'adresse IP
    du client (par exemple, `AS577`).
  domain: HTTP client IP details
  name: http.client_ip_details.as.number
  product_source:
  - icon-apm
  type: string
- description: Le nom de l'organisation qui exploite le système autonome (par exemple,
    `Bell Canada`).
  domain: HTTP client IP details
  name: http.client_ip_details.as.name
  product_source:
  - icon-apm
  type: string
- description: Le domaine principal associé au système autonome (par exemple, `bell.ca`).
  domain: HTTP client IP details
  name: http.client_ip_details.as.domain
  product_source:
  - icon-apm
  type: string
- description: Le préfixe IP annoncé par le système autonome (par exemple, `65.95.0.0/16`).
  domain: HTTP client IP details
  name: http.client_ip_details.as.route
  product_source:
  - icon-apm
  type: string
- description: La classification du système autonome (par exemple, `isp`, `hosting`,
    `business`, `education`).
  domain: HTTP client IP details
  name: http.client_ip_details.as.type
  product_source:
  - icon-apm
  type: string
- description: L'en-tête `User-Agent` reçu avec la requête.
  domain: HTTP requests
  name: http.useragent
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: La taille du corps de la charge utile de la requête en octets.
  domain: HTTP requests
  name: http.request.content_length
  product_source:
  - icon-apm
  type: number
- description: La taille du corps de la charge utile de la réponse en octets.
  domain: HTTP requests
  name: http.response.content_length
  product_source:
  - icon-apm
  type: number
- description: La taille du corps non compressé de la charge utile de la requête après
    décodage du transport.
  domain: HTTP requests
  name: http.request.content_length_uncompressed
  product_source:
  - icon-apm
  type: number
- description: La taille du corps non compressé de la charge utile de la réponse après
    décodage du transport.
  domain: HTTP requests
  name: http.response.content_length_uncompressed
  product_source:
  - icon-apm
  type: number
- description: Les en-têtes HTTP de la requête. Aucun en-tête n'est collecté par défaut,
    mais vous pouvez configurer leur collecte avec `DD_TRACE_HEADER_TAGS` si vous
    le souhaitez.
  domain: HTTP requests
  name: http.request.headers.*
  product_source:
  - icon-apm
  type: string
- description: Identifiant du système de gestion de base de données (SGBD) utilisé.
  domain: Database spans
  name: db.system
  product_source:
  - icon-apm
  type: string
- description: Les en-têtes HTTP de la réponse. Aucun en-tête n'est collecté par défaut,
    mais vous pouvez configurer leur collecte avec `DD_TRACE_HEADER_TAGS` si vous
    le souhaitez.
  domain: HTTP requests
  name: http.response.headers.*
  product_source:
  - icon-apm
  type: string
- description: La chaîne de connexion utilisée pour se connecter à la base de données.
  domain: Database spans
  name: db.connection_string
  product_source:
  - icon-apm
  type: string
- description: Le nom de l'opération en cours d'exécution. Par exemple, `SELECT`,
    `findAndModify`, `HMSET`.
  domain: Database spans
  name: db.operation
  product_source:
  - icon-apm
  - icon-log
  type: string
- description: Le nom du tableau principal sur lequel porte l'opération, y compris
    le nom de la base de données (le cas échéant).
  domain: Database spans
  name: db.sql.table
  product_source:
  - icon-apm
  type: string
- description: Le nombre de lignes/résultats de la requête ou de l'opération.
  domain: Database spans
  name: db.row_count
  product_source:
  - icon-apm
  type: number
- description: L'identifiant du système de messagerie.
  domain: Message queue spans
  name: messaging.system
  product_source:
  - icon-apm
  type: string
- description: Le nom de la destination du message.
  domain: Message queue spans
  name: messaging.destination
  product_source:
  - icon-apm
  type: string
- description: Le type de destination du message.
  domain: Message queue spans
  name: messaging.destination_kind
  product_source:
  - icon-apm
  type: string
- description: Le nom du protocole de transport.
  domain: Message queue spans
  name: messaging.protocol
  product_source:
  - icon-apm
  type: string
- description: La version du protocole de transport.
  domain: Message queue spans
  name: messaging.protocol_version
  product_source:
  - icon-apm
  type: string
- description: La chaîne de connexion au système de messagerie.
  domain: Message queue spans
  name: messaging.url
  product_source:
  - icon-apm
  type: string
- description: Une valeur utilisée par le système de messagerie comme identifiant
    pour le message, représentée sous forme de chaîne.
  domain: Message queue spans
  name: messaging.message_id
  product_source:
  - icon-apm
  type: string
- description: L'ID de conversation identifiant la conversation à laquelle appartient
    le message, représenté sous forme de chaîne.
  domain: Message queue spans
  name: messaging.conversation_id
  product_source:
  - icon-apm
  type: string
- description: La taille de la charge utile du message non compressée en octets.
  domain: Message queue spans
  name: messaging.message_payload_size
  product_source:
  - icon-apm
  type: number
- description: Une chaîne identifiant le type de consommation de message. Par exemple,
    `send` (un message envoyé à un producteur), `receive` (un message est reçu par
    un consommateur), ou `process` (un message précédemment reçu est traité par un
    consommateur).
  domain: Message queue spans
  name: messaging.operation
  product_source:
  - icon-apm
  type: string
- description: L'identifiant du consommateur recevant un message.
  domain: Message queue spans
  name: messaging.consumer_id
  product_source:
  - icon-apm
  type: string
- description: L'identifiant du système distant.
  domain: Remote procedure calls
  name: rpc.system
  product_source:
  - icon-apm
  type: string
- description: Le nom du service appelé.
  domain: Remote procedure calls
  name: rpc.service
  product_source:
  - icon-apm
  type: string
- description: Le nom de la méthode appelée.
  domain: Remote procedure calls
  name: rpc.method
  product_source:
  - icon-apm
  type: string
- description: Le type d'activité de sécurité détectée sur la requête, exprimé sous
    la forme `<category>.<type>` (par exemple, `attack_attempt.sql_injection`, `business_logic.users.login.failure`).
    Un span peut avoir plusieurs valeurs lorsque plusieurs règles correspondent.
  domain: Application & API Protection (AAP)
  name: appsec.security_activity
  product_source:
  - icon-apm
  type: string
- description: La classification de haut niveau de l'activité de sécurité détectée
    (par exemple, `attack_attempt`, `business_logic`).
  domain: Application & API Protection (AAP)
  name: appsec.category
  product_source:
  - icon-apm
  type: string
- description: La menace spécifique ou le type d'événement au sein de la catégorie
    (par exemple, `sql_injection`, `xss`, `users.login.failure`).
  domain: Application & API Protection (AAP)
  name: appsec.type
  product_source:
  - icon-apm
  type: string
- description: L'identifiant de la règle AAP qui a détecté une correspondance avec
    la requête (par exemple, `crs-942-100`). Un span peut avoir plusieurs valeurs
    lorsque plusieurs règles se déclenchent.
  domain: Application & API Protection (AAP)
  name: appsec.rule_id
  product_source:
  - icon-apm
  type: string
- description: Indique si la requête a été bloquée par AAP. `true` si la requête a
    été bloquée, `false` sinon.
  domain: Application & API Protection (AAP)
  name: appsec.blocked
  product_source:
  - icon-apm
  type: string
content: Le tableau suivant répertorie les attributs automatiquement appliqués aux
  données envoyées à Datadog par l'Agent pour chacun des produits RUM, Logs et APM,
  selon le domaine de données concerné. Vous pouvez filtrer la liste par produit ou
  effectuer une recherche par mot-clé ou par texte de description pour trouver les
  attributs qui vous intéressent.
description: Un tableau des attributs automatiquement appliqués aux données envoyées
  à Datadog par l'Agent pour chacun des produits RUM, Logs et APM, selon le domaine
  de données concerné.
disable_sidebar: true
filter_all: All
further_reading:
- link: /data_security/
  tag: Documentation
  text: Assurer la sécurité des données envoyées à Datadog
- link: /tracing/trace_collection/tracing_naming_convention/
  tag: Documentation
  text: Sémantique des tags de span
- link: /real_user_monitoring/setup/data_collected/
  tag: Documentation
  text: Données RUM collectées
rum_content: Pour obtenir la liste complète des attributs collectés par chaque SDK
  RUM, y compris les attributs spécifiques aux événements, consultez <a href="/real_user_monitoring/setup/data_collected/">Données
  RUM collectées</a>.
title: Attributs standard par défaut
---
## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}