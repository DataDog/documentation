<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->


## Modifier les événements RUM {% #modify-rum-events %}

La fonction de rappel `beforeSend` vous donne accès à chaque événement collecté par le SDK RUM Browser avant qu'il ne soit envoyé à Datadog. À partir de la [version 2.13.0][2], `beforeSend` prend deux arguments : l'`event` généré par le SDK RUM Browser, et le `context` qui a déclenché la création de l'événement RUM.

```javascript
function beforeSend(event, context)
```

`context`Les valeurs potentielles sont :

| Type d'événement RUM | Contexte |
|------------------|---------------------------|
| Vue | [Location][3] |
| Action | [Event][4] et pile de gestion |
| Ressource (XHR) | [XMLHttpRequest][5], [PerformanceResourceTiming][6] et pile de gestion |
| Ressource (Fetch) | [Request][7], [Response][8], [PerformanceResourceTiming][6] et pile de gestion |
| Ressource (Autre) | [PerformanceResourceTiming][6] |
| Erreur | [Error][9] |
| Tâche longue | [PerformanceLongTaskTiming][10] |

Par exemple, pour masquer les adresses e-mail dans les URL de votre application Web :
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event) => {
         // remove email from view url
         event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
      },
      ...
   });
   ```
   {% /if %}

   <!-- CDN async -->
   {% if equals($lib_src, "cdn_async") %}
   ```javascript
   window.DD_RUM.onReady(function() {
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      })
   })
   ```
   {% /if %}

   <!-- CDN sync -->
   {% if equals($lib_src, "cdn_sync") %}
   ```javascript
   window.DD_RUM &&
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      });
   ```
   {% /if %}

**Remarque** : contrairement aux autres événements, les événements de vue sont envoyés plusieurs fois à Datadog pour refléter les mises à jour survenant au cours de leur cycle de vie. Une mise à jour d'un événement de vue précédent peut toujours être envoyée alors qu'une nouvelle vue est active. Datadog recommande de garder ce comportement à l'esprit lors de la modification du contenu d'un événement de vue.

```javascript
beforeSend: (event) => {
    // discouraged, as the current view name could be applied to both the active view and the previous views
    event.view.name = getCurrentViewName()

    // recommended
    event.view.name = getViewNameForUrl(event.view.url)
}
```

Pour plus d'exemples, consultez le [guide d'enrichissement et de contrôle des données RUM][11].

## Ignorer les événements RUM {% #drop-rum-events %}

Avec l'API `beforeSend`, ignorez un événement RUM en renvoyant `false` :
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   ...,
   beforeSend: (event) => {
      if (shouldDiscard(event)) {
         return false
      }
      ...
   },
   ...
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            },
            ...
        },
        ...
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            }
            ...
        },
        ...
    });
```
{% /if %}

**Remarque** : les événements de vue et les événements WebSocket (`vital.type:websocket`) ne peuvent pas être ignorés. Pour les événements WebSocket, le SDK envoie tout de même l'événement et consigne un avertissement dans la console du navigateur.

## Attributs modifiables {% #modifiable-attributes %}

Vous pouvez mettre à jour les propriétés d'événement suivantes :

| Attribut                      | Type   | Description                                                                                                                                                                               |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `view.url`                     | Chaîne | L'URL de la page web active.                                                                                                                                                           |
| `view.referrer`                | Chaîne | L'URL de la page web précédente à partir de laquelle un lien vers la page actuellement demandée a été suivi.                                                                                          |
| `view.name`                    | Chaîne | Le nom de la vue actuelle.                                                                                                                                                             |
| `view.performance.lcp.resource_url` | Chaîne |   L'URL de la ressource pour le Largest Contentful Paint.                                                                                                                                 |
| `service`                      | Chaîne | Le nom du service pour votre application.                                                                                                                                                    |
| `version`                      | Chaîne | La version de l'application. Par exemple : 1.2.3, 6c44da20 ou 2020.02.13.                                                                                                                  |
| `action.target.name`           | Chaîne | L'élément avec lequel l'utilisateur a interagi. Uniquement pour les actions collectées automatiquement.                                                                                                      |
| `error.message`                | Chaîne | Un message concis, compréhensible et tenant sur une seule ligne, qui explique l'erreur.                                                                                                                         |
| `error.stack`                 | Chaîne | La trace de pile ou des informations complémentaires sur l'erreur.                                                                                                                             |
| `error.resource.url`           | Chaîne | L'URL de la ressource qui a déclenché l'erreur.                                                                                                                                                |
| `resource.url`                 | Chaîne | L'URL de la ressource.                                                                                                                                                                         |
| `vital.websocket.url`          | Chaîne | L'URL d'une connexion WebSocket. Uniquement pour les événements avec `vital.type:websocket`. Voir [Masquer les données sensibles dans les URL WebSocket][12].                                                        |
| `vital.websocket.requested_protocols` | Tableau | Les sous-protocoles demandés lors de l'ouverture d'une connexion WebSocket. Uniquement pour les événements avec `vital.type:websocket`.                                                                              |
| `vital.websocket.selected_protocol` | Chaîne | Le sous-protocole sélectionné par le serveur pour une connexion WebSocket. Uniquement pour les événements avec `vital.type:websocket`.                                                                           |
| `vital.websocket.close_reason` | Chaîne | La raison pour laquelle une connexion WebSocket a été fermée. Uniquement pour les événements avec `vital.type:websocket`.                                                                                                |
| `long_task.scripts.source_url` | Chaîne | L'URL de la ressource de script                                                                                                                                    |
| `long_task.scripts.invoker`    | Chaîne | Un nom significatif indiquant comment le script a été appelé                                                                                                                                    |
| `context`                      | Objet | Attributs ajoutés avec l'[API de contexte global](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes), l'[API de contexte de vue](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes), ou lors de la génération manuelle d'événements (par exemple, `addError` et **`addAction`**). |

Les propriétés `vital.websocket.*` nécessitent le SDK pour navigateur v7.16.0 ou une version ultérieure.

Le SDK RUM pour navigateur ignore les modifications apportées aux propriétés d'événement non listées ci-dessus. Pour plus d'informations sur les propriétés d'événement, consultez le [dépôt GitHub du SDK RUM pour navigateur][1].

[1]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum-core/src/rumEvent.types.ts
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2130
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Location
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Event
[5]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Request
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Response
[9]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
[11]: /fr/real_user_monitoring/guide/enrich-and-control-rum-data
[12]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#redact-sensitive-data-in-websocket-urls
