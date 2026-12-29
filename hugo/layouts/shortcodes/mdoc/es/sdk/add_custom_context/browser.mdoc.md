<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->

## Agregar atributos globales {% #add-global-attributes %}

Los atributos globales (contexto global) se agregan a todos los eventos RUM recopilados de su aplicación.

{% alert level="info" %}
Los atributos personalizados sirven para incluir datos breves y específicos, como ID, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, lo que puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

### Agregar o actualizar un atributo global {% #add-or-update-a-global-attribute %}

Después de inicializar RUM, agregue contexto adicional a todos los eventos RUM recopilados de su aplicación con la API `setGlobalContextProperty(key: string, value: any)`:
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

### Eliminar un atributo global {% #remove-a-global-attribute %}

Puede eliminar una propiedad de contexto global definida previamente.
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

### Reemplazar todos los atributos globales {% #replace-all-global-attributes %}

Reemplace el contexto predeterminado para todos sus eventos RUM con la API `setGlobalContext(context: Context)`.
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

### Borrar todos los atributos globales {% #clear-all-global-attributes %}

Puede borrar el contexto global utilizando `clearGlobalContext`.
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

### Leer atributos globales {% #read-global-attributes %}

Después de inicializar RUM, lea el contexto global con la API `getGlobalContext()`.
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

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no se pueden utilizar como facetas en la interfaz de usuario de Datadog.

### Ciclo de vida de los contextos {% #contexts-life-cycle %}

De forma predeterminada, el contexto global y el contexto de usuario se almacenan en la memoria de la página actual, lo que significa que no se conservan:

- se mantienen después de una recarga completa de la página
- compartidos entre diferentes pestañas o ventanas de la misma sesión

Para agregarlos a todos los eventos de la sesión, deben adjuntarse a cada página.

A partir de la [versión 4.49.0][3], establezca la opción `storeContextsAcrossPages` para almacenar esos contextos en [`localStorage`][4], lo que permite los siguientes comportamientos:

- Los contextos se conservan después de una recarga completa
- Los contextos se sincronizan entre pestañas abiertas en el mismo origen

Sin embargo, esta función conlleva algunas **limitaciones**:

- No se recomienda establecer información de identificación personal (PII) en esos contextos, ya que los datos almacenados en `localStorage` sobreviven a la sesión del usuario
- La función es incompatible con las opciones `trackSessionAcrossSubdomains` porque los datos `localStorage` solo se comparten entre el mismo origen (login.site.com ≠ app.site.com)
- `localStorage` está limitado a 5 MiB por origen, por lo que los datos específicos de la aplicación, los contextos de Datadog y otros datos de terceros almacenados en el almacenamiento local deben estar dentro de este límite para evitar problemas

## Agregar atributos de vista {% #add-view-attributes %}

A partir de la [versión 5.28.0][5], se puede modificar el contexto de los eventos de vista. El contexto se puede agregar solo a la vista actual y completa sus eventos secundarios (como `action`, `error` y `timing`) con las funciones `startView`, `setViewContext` y `setViewContextProperty`.

### Iniciar una vista con contexto {% #start-a-view-with-context %}

Opcionalmente, defina el contexto al iniciar una vista con [`startView` opciones][6].

### Agregar o actualizar un atributo de vista {% #add-or-update-a-view-attribute %}

Enriquezca o modifique el contexto de los eventos de vista de RUM y los eventos secundarios correspondientes con la API `setViewContextProperty(key: string, value: any)`.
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

### Reemplazar atributos de vista {% #replace-view-attributes %}

Reemplace el contexto de sus eventos de vista de RUM y los eventos secundarios correspondientes con la API `setViewContext(context: Context)`.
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

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Los atributos para eventos individuales se tratan en cada página de seguimiento: [vistas][7], [acciones][8], [errores][9] y [recursos][10].

Junto con los atributos globales y de vista, o [datos de marcadores][2], puede agregar atributos de contexto a eventos individuales con la devolución de llamada `beforeSend`. Por ejemplo, etiquete sus eventos de recursos de RUM cuando se cancelen las solicitudes:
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

El SDK de RUM para navegador ignora los atributos agregados fuera de `event.context`.

[2]: /es/real_user_monitoring/enrich_rum_data/track_feature_flags/
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4490
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
[5]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[6]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#define-the-view-service-version-and-context
[7]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[8]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[9]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[10]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
