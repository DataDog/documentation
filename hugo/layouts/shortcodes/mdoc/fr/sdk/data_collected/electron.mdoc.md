<!--
This partial contains data collected information for the Electron SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK Electron collecte des données à partir de deux sources :

- **Les processus de rendu** sont surveillés par le SDK Browser. Les vues, actions, ressources, erreurs et autres événements de rendu suivent la référence [Données collectées par le navigateur][1].
- **Le processus principal** est surveillé par le SDK Electron, qui génère des événements RUM, et par `dd-trace-js`, qui génère des traces.

Chaque événement possède des attributs. Consultez la section [Attributs partagés](#shared-attributes). Les attributs quantifiables peuvent être utilisés pour des mesures liées à l'événement, tandis que les attributs non quantifiables peuvent être utilisés pour filtrer et regrouper la télémétrie dans les analyses (group by). Vous pouvez enrichir davantage vos données en [ajoutant un contexte global][2].

## Événements RUM du processus principal {% #main-process-rum-events %}

| Type d'événement | Conservation | Description |
|------------|-----------|-------------|
| Session    | 30 jours   | Une session représente une période d'utilisation continue dans votre application. Tous les événements RUM générés pendant la session, depuis le processus principal et les processus de rendu, partagent le même `session.id`. |
| Erreur      | 30 jours   | Une erreur représente une exception ou un problème dans le processus principal, tel qu'une erreur Node.js non interceptée ou un plantage natif. |
| Ressource   | 15 jours   | Une ressource représente une requête réseau effectuée par le processus principal. |
| Vital      | 15 jours   | Un vital représente un [vital de durée personnalisée][dc-events-1] ou une étape d'[opération][dc-events-2] enregistrée dans le processus principal. |

Les événements du processus principal ne sont pas rattachés à une vue.

[dc-events-1]: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[dc-events-2]: /real_user_monitoring/track_critical_operations/

## Contexte d'exécution {% #execution-context %}

Un contexte d'exécution est une unité d'exécution de code, telle qu'un processus du système d'exploitation de votre application. Les événements comportent les attributs suivants pour identifier le processus qui les a générés :

| Nom de l'attribut             | Type   | Description |
|----------------------------|--------|-------------|
| `execution_context.id`     | string | Identifiant unique (UUID) du contexte d'exécution. |
| `execution_context.type`   | string | Type du contexte d'exécution : `main-process` ou `renderer-process`. |
| `execution_context.name`   | string | Nom du contexte d'exécution. Consultez le tableau suivant. |

Le nom du processus principal est `Main Process`. Le nom d'un processus de rendu est dérivé de l'URL de sa fenêtre, une fois la page chargée :

| URL de la fenêtre                                         | Nom |
|----------------------------------------------------|------|
| Host externe (par exemple, `https://example.com`) | Origine et chemin. La requête, le fragment et les identifiants sont supprimés. |
| `localhost` ou un protocole personnalisé tel que `app://`  | Chemin, requête et fragment. |
| `file://`                                          | Nom de fichier, suivi de toute requête et de tout fragment. |

Les noms sont tronqués à 200 caractères. Vous pouvez modifier `execution_context.name` dans [`beforeSendRum`][3].

Pour filtrer les événements par processus dans RUM Explorer, utilisez la facette `execution_context.type`. Par exemple, `@execution_context.type:main-process` affiche uniquement les événements générés par le processus principal.

## Traces du processus principal {% #main-process-traces %}

Le SDK Electron utilise et configure `dd-trace-js`, donc le traçage ne nécessite aucune configuration supplémentaire. Le SDK génère des traces pour l'activité suivante du processus principal :

- Requêtes réseau
- Exécution de commande

Pour contrôler le nombre de traces conservées, consultez les [règles d'échantillonnage des traces][4].

## Attributs partagés {% #shared-attributes %}

Les attributs suivants sont attachés aux événements provenant du processus principal et des processus de rendu.

### Attributs principaux communs {% #common-core-attributes %}

| Nom de l'attribut     | Type    | Description |
|--------------------|---------|-------------|
| `application.id`   | string  | L'ID de l'application RUM. |
| `date`             | integer | Début de l'événement en millisecondes depuis l'origine du temps Unix. |
| `service`          | string  | Le [nom de service unifié][5] pour cette application. Les événements du processus principal rapportent le `service` défini dans le SDK Electron `init`. Les événements du processus de rendu rapportent le `service` défini dans le Browser SDK `init`. |
| `env`              | string  | Le tag d'environnement (par exemple, `production` ou `staging`), défini avec le paramètre d'initialisation `env`. |
| `version`          | string  | La version de l'application. Les événements du processus principal rapportent le `version` défini dans le SDK Electron `init`. Les événements du processus de rendu rapportent le `version` défini dans le Browser SDK `init`. |
| `type`             | string  | Le type de l'événement (par exemple, `session`, `error` ou `resource`). |

Pour les paramètres d'initialisation, consultez [Paramètres d'initialisation][6]. Pour choisir des valeurs `service` et `version` qui correspondent aux source maps que vous avez importées, consultez [Préparer vos source maps][9].

### Système d'exploitation {% #operating-system %}

Datadog déduit les attributs suivants de l'agent utilisateur que le SDK transmet avec ses envois. Le SDK construit cet agent utilisateur à partir du système d'exploitation, de sa version et de l'architecture CPU.

| Nom de l'attribut     | Type   | Description |
|--------------------|--------|-------------|
| `os.name`          | string | Le nom du système d'exploitation, tel qu'indiqué dans l'agent utilisateur. |
| `os.version`       | string | La version du système d'exploitation, telle qu'indiquée dans l'agent utilisateur. Les agents utilisateur Linux n'incluent pas la version du système d'exploitation. |
| `os.version_major` | string | La version majeure du système d'exploitation, telle qu'indiquée dans l'agent utilisateur. |

### Appareil {% #device %}

Datadog déduit l'attribut suivant du même agent utilisateur.

| Nom de l'attribut | Type   | Description |
|----------------|--------|-------------|
| `device.type`  | string | Le type d'appareil, tel qu'indiqué dans l'agent utilisateur. |

### Géolocalisation {% #geolocation %}

Datadog détermine les attributs de géolocalisation (`geo.country`, `geo.city` et autres) à partir de l'adresse IP du client. Pour arrêter de les collecter, modifiez le paramètre dans les [détails de votre application][7].

### Attributs de l’utilisateur et du compte {% #user-and-account-attributes %}

Les événements provenant du processus principal et des processus de rendu incluent les informations utilisateur (`usr.id`, `usr.name`, `usr.email`) et compte (`account.id`, `account.name`) que vous avez définies. Consultez [Informations utilisateur et compte][8].

### Contexte global {% #global-context %}

Les attributs définis avec le contexte global sont envoyés dans le champ `context` des événements. Les processus de rendu conservent leur propre contexte global, défini avec le Browser SDK. Les deux sont fusionnés dans les événements des processus de rendu, et la valeur du processus de rendu prévaut lorsqu'une clé est présente dans les deux. Consultez [Contexte global][2].

## Stockage des données {% #data-storage %}

Le SDK stocke les événements sur le disque avant de les envoyer à Datadog. Les événements sont conservés lors des redémarrages de l'application, de sorte que les données collectées avant un arrêt inattendu sont envoyées au lancement suivant.

Le [consentement au suivi][10] détermine ce que le SDK conserve et envoie. Tant que le consentement est `'pending'`, le SDK conserve les données sur le disque jusqu'à ce que l'utilisateur final prenne une décision. Il supprime les données conservées pendant que le consentement est en attente si aucune décision n'est prise avant le lancement suivant. Lorsque le consentement est `'not-granted'`, le SDK ne stocke pas de nouvelles données.

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=electron
[3]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[4]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[5]: /fr/getting_started/tagging/unified_service_tagging/
[6]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[7]: /fr/data_security/real_user_monitoring/#geolocation
[8]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=electron
[9]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#prepare-your-source-maps
[10]: /fr/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
