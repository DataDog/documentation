## Realice un seguimiento automático de las vistas {% #automatically-track-views %}

De forma predeterminada, el SDK de navegador realiza un seguimiento de una nueva vista cada vez que cambia la ruta de la URL de la página. Para la mayoría de los sitios, esto significa que cada carga de página se rastrea automáticamente, sin necesidad de configuración.

El SDK de navegador de RUM genera un [evento de vista][1] para cada página nueva visitada por sus usuarios, o cuando cambia la URL de la página (para aplicaciones de una sola página). El nombre de una vista se calcula a partir de la URL de la página actual, donde los ID de variable se eliminan automáticamente. Un segmento de ruta que contiene al menos un número se considera un ID de variable. Por ejemplo, `/dashboard/1234` y `/dashboard/9a` se convierten en `/dashboard/?`.

## Realice un seguimiento manual de las vistas {% #manually-track-views %}

Para aplicaciones de una sola página donde la URL no siempre cambia entre pantallas, o donde desea usar sus propios nombres de vista, realice el seguimiento de las vistas manualmente. A partir de la [versión 2.17.0][2], puede anular los nombres de vista de RUM predeterminados y asignar vistas a un servicio dedicado propiedad de un equipo.

1. Establezca `trackViewsManually` en `true` al inicializar el SDK de navegador de RUM.

   {% tabs %}
   {% tab label="NPM" %}

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
         ...,
         trackViewsManually: true,
         ...
   });
   ```

   {% /tab %}
   {% tab label="CDN async" %}

   ```javascript
   window.DD_RUM.onReady(function() {
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         })
   })
   ```

   {% /tab %}
   {% tab label="CDN sync" %}

   ```javascript
   window.DD_RUM &&
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         });
   ```

   {% /tab %}
   {% /tabs %}

2. Inicie una vista para cada página nueva o cambio de ruta con `startView()`. Los datos de RUM se recopilan cuando se inicia la vista.

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.startView('checkout')
   ```

Si utiliza React, Angular, Vue u otro framework de frontend, Datadog recomienda llamar a `startView()` desde el router del framework para que las vistas se alineen con los cambios de ruta.

### Defina el servicio, la versión y el contexto de la vista {% #define-the-view-service-version-and-context %}

A partir de la [versión 4.13.0][3], puede pasar un objeto a `startView()` para definir el nombre de la vista y, opcionalmente, el servicio y la versión asociados:

- **Nombre de la vista**: De forma predeterminada, es la ruta de la URL de la página.
- **Servicio**: De forma predeterminada, es el servicio predeterminado especificado al crear su aplicación RUM.
- **Versión**: De forma predeterminada, usa la versión predeterminada especificada al crear su aplicación RUM.

```javascript
datadogRum.startView({
  name: 'checkout',
  service: 'purchase',
  version: '1.2.3'
})
```

A partir de la [versión 5.28.0][4], también puede pasar un objeto `context` a `startView()`. El contexto se agrega a la vista y a sus eventos secundarios (como acciones, errores y tiempos). Para agregar o reemplazar el contexto de la vista después de que se inicie, consulte [Agregar atributos de vista][5].

Para conocer los atributos recopilados, consulte [Datos recopilados](/real_user_monitoring/setup/data_collected/?platform=browser#view-timing-attributes).

[1]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2170
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4130
[4]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[5]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes
