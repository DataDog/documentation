<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->

## Ajouter des attributs globaux {% #add-global-attributes %}

Les attributs globaux (contexte global) sont ajoutés à tous les événements RUM collectés depuis votre application.

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des identifiants, des indicateurs ou des étiquettes courtes. Évitez de joindre des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et nuire aux performances.
{% /alert %}

### Ajouter ou mettre à jour un attribut global {% #add-or-update-a-global-attribute %}

Une fois RUM initialisé, ajoutez un contexte supplémentaire à tous les événements RUM collectés depuis votre application avec l'API `setGlobalContextProperty(key: string, value: any)` :
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setGlobalContextProperty('<CONTEXT_KEY>', <CONTEXT_VALUE>);

// Code example
datadogRum.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```

{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### Supprimer un attribut global {% #remove-a-global-attribute %}

Vous pouvez supprimer une propriété de contexte global précédemment définie.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
datadogRum.removeGlobalContextProperty('codeVersion');
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
```
{% /if %}

### Remplacer tous les attributs globaux {% #replace-all-global-attributes %}

Remplacez le contexte par défaut de tous vos événements RUM à l'aide de l'API `setGlobalContext(context: Context)`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setGlobalContext({
    codeVersion: 34,
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    });
```
{% /if %}

### Effacer tous les attributs globaux {% #clear-all-global-attributes %}

Vous pouvez effacer le contexte global en utilisant `clearGlobalContext`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.clearGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  window.DD_RUM.clearGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.clearGlobalContext();
```
{% /if %}

### Lire les attributs globaux {% #read-global-attributes %}

Une fois RUM initialisé, lisez le contexte global avec l'API `getGlobalContext()`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const context = datadogRum.getGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  const context = window.DD_RUM.getGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const context = window.DD_RUM && window.DD_RUM.getGlobalContext();
```
{% /if %}

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms de clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées en tant que facettes dans l'interface utilisateur Datadog.

### Cycle de vie des contextes {% #contexts-life-cycle %}

Par défaut, le contexte global et le contexte utilisateur sont stockés dans la mémoire de la page actuelle, ce qui signifie qu'ils ne sont pas :

- conservés après un rechargement complet de la page
- partagés entre différents onglets ou fenêtres de la même session

Pour les ajouter à tous les événements de la session, ils doivent être joints à chaque page.

À partir de la [version 4.49.0][3], définissez l'option de configuration `storeContextsAcrossPages` pour stocker ces contextes dans [`localStorage`][4], ce qui permet les comportements suivants :

- Les contextes sont conservés après un rechargement complet
- Les contextes sont synchronisés entre les onglets ouverts sur la même origine

Cependant, cette fonctionnalité s'accompagne de certaines **limitations** :

- Il n'est pas recommandé de définir des informations personnellement identifiables (PII) dans ces contextes, car les données stockées dans `localStorage` survivent à la session utilisateur
- La fonctionnalité est incompatible avec les options `trackSessionAcrossSubdomains` car les données `localStorage` ne sont partagées qu'au sein de la même origine (login.site.com ≠ app.site.com)
- `localStorage` est limité à 5 MiB par origine, donc les données spécifiques à l'application, les contextes Datadog et les autres données tierces stockées dans le stockage local doivent respecter cette limite pour éviter tout problème

## Ajouter des attributs de vue {% #add-view-attributes %}

À partir de la [version 5.28.0][5], le contexte des événements de vue est modifiable. Le contexte ne peut être ajouté qu'à la vue actuelle et se propage à ses événements enfants (tels que `action`, `error` et `timing`) à l'aide des fonctions `startView`, `setViewContext` et `setViewContextProperty`.

### Démarrer une vue avec un contexte {% #start-a-view-with-context %}

Vous pouvez, si vous le souhaitez, définir le contexte lors du démarrage d'une vue avec les [options `startView`][6].

### Ajouter ou mettre à jour un attribut de vue {% #add-or-update-a-view-attribute %}

Enrichissez ou modifiez le contexte des événements de vue RUM et des événements enfants correspondants avec l'API `setViewContextProperty(key: string, value: any)`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
datadogRum.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### Remplacer les attributs de vue {% #replace-view-attributes %}

Remplacez le contexte de vos événements de vue RUM et des événements enfants correspondants avec l'API `setViewContext(context: Context)`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setViewContext({
    originalUrl: 'shopist.io/department/chairs',
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({
      originalUrl: 'shopist.io/department/chairs',
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setViewContext({
        originalUrl: 'shopist.io/department/chairs',
    });
```
{% /if %}

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Les attributs pour les événements individuels sont traités sur chaque page de suivi : [vues][7], [actions][8], [erreurs][9] et [ressources][10].

En plus des attributs globaux et de vue, ou des [données d'indicateur de fonctionnalité][2], vous pouvez ajouter des attributs de contexte à des événements individuels avec le rappel `beforeSend`. Par exemple, taguez vos événements de ressource RUM lorsque des requêtes sont abandonnées :
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event, context) => {
         if (event.type === 'resource' && context.isAborted) {
               event.context.aborted = true
         }
         return true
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
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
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
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
         },
         ...
      });
   ```   
   {% /if %}

Le SDK RUM Browser ignore les attributs ajoutés en dehors de `event.context`.

[2]: /fr/real_user_monitoring/enrich_rum_data/track_feature_flags/
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4490
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
[5]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[6]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#define-the-view-service-version-and-context
[7]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[8]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[9]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[10]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
