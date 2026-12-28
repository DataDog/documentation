<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
  - trait_id: rum_browser_sdk_version
    option_group_id: rum_browser_sdk_version_for_advanced_config_options
-->

## Parámetros de inicialización {% #initialization-parameters %}

Para obtener la lista completa de parámetros de inicialización del SDK de navegador, consulte la [referencia de la API del SDK de navegador](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html).

## Micro frontend {% #micro-frontend %}

El SDK de RUM para navegador admite arquitecturas de micro frontend al atribuir eventos a micro frontends específicos mediante los atributos `service` y `version`. Una única instancia del SDK de RUM se ejecuta a nivel de shell. Los eventos se segmentan por `service` y `version` para que los equipos puedan filtrar paneles, establecer alertas y realizar un seguimiento del rendimiento por micro frontend.

Datadog ofrece dos enfoques para atribuir eventos de RUM a micro frontends:

1. **Atribución automática**: Utiliza un complemento de compilación que inyecta el contexto del código fuente, eliminando el parseo manual de trazas de pila
2. **Atribución manual**: Utiliza la devolución de llamada `beforeSend` para realizar el parseo de trazas de pila y extraer información del servicio

### Atribución automática de servicio y versión {% #automatic-service-and-version-attribution %}

Este enfoque utiliza un complemento de compilación para inyectar el contexto del código fuente en sus bundles, que el SDK de RUM lee automáticamente para enriquecer los eventos con el `service` y la `version` correctos.

#### Requisitos previos y configuraciones compatibles {% #prerequisites-and-supported-setups %}

-   **Bundles separados**: Cada micro frontend tiene su propio bundle con rutas de archivo distintas, por ejemplo, usando [module federation][21].
-   **Empaquetador compatible**: Utilice un empaquetador [compatible con los complementos de compilación de Datadog][22].
-   **SDK de navegador**: SDK de navegador versión v6.30.1 o superior.

#### Guía de configuración {% #setup-guide %}

**Paso 1 - Configure el [complemento de compilación][23] para cada micro frontend**

En la configuración de compilación de cada micro frontend, habilite la inyección de contexto del código fuente:

{% tabs %}
{% tab label="Webpack" %}

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
    plugins: [
        new datadogWebpackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Vite" %}

```javascript
import { datadogVitePlugin } from '@datadog/vite-plugin';

export default {
    plugins: [
        datadogVitePlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="esbuild" %}

```javascript
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
    plugins: [
        datadogEsbuildPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
});
```
{% /tab %}

{% tab label="Rollup" %}

```javascript
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
    plugins: [
        datadogRollupPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Rspack" %}

```javascript
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
    plugins: [
        new datadogRspackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}
{% /tabs %}

**Paso 2 - Configure el SDK de navegador a nivel de shell**

[Configure el monitoreo de navegador][4] en su aplicación shell (punto de entrada principal). El SDK de navegador enriquece automáticamente los eventos de RUM (errores, acciones personalizadas, recursos XHR/Fetch, tareas largas, métricas vitales) con `service` y `version` del mapa de contexto.

{% alert level="warning" %}
Los eventos que no coinciden con ningún micro frontend usan el servicio y la versión del nivel de shell de forma predeterminada.
{% /alert %}

**Paso 3 - [Explore los datos de micro frontend en Datadog](#explore-micro-frontend-data-in-datadog)**

<!-- Version must meet 5.22 -->
{% if semverIsAtLeast($rum_browser_sdk_version, "5.22") %}

### Atribución manual de servicio y versión {% #manual-service-and-version-attribution %}

En la propiedad `beforeSend`, puede anular las propiedades de servicio y versión. Para ayudarle a identificar dónde se originó el evento, utilice la propiedad `context.handlingStack`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event, context) => {
            const stack = context?.handlingStack || event?.error?.stack;
            const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

            if (service && version) {
                event.service = service;
                event.version = version;
            }

            return true;
        },
    });
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM && window.DD_RUM.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

La expresión regular debe coincidir con la estructura de la ruta de archivo de su aplicación. Ajuste el patrón para extraer el servicio y la versión de las URL de su bundle. Cualquier consulta en el RUM Explorer puede utilizar el atributo de servicio para filtrar eventos.
<!-- ends  5.22 -->

{% /if %}

### Limitaciones {% #limitations %}

#### Eventos sin un origen atribuido {% #events-without-an-attributed-origin %}

Algunos eventos no pueden atribuirse a un origen porque no tienen una pila de ejecución asociada:

-   Eventos de acción recopilados automáticamente
-   Eventos de recursos distintos de XHR y Fetch
-   Eventos de vista recopilados automáticamente
-   Violaciones de CORS y CSP

#### Resolución de mapas del código fuente en micro frontends {% #source-map-resolution-across-micro-frontends %}

Cuando una traza de pila contiene frames de varios micro frontends, el evento recibe un único `service` y `version` del frame superior (donde se produjo el error). Los mapas del código fuente se resuelven para el evento bajo ese único servicio, por lo que los frames de otros micro frontends permanecen minificados, incluso cuando sus mapas del código fuente se cargaron correctamente bajo su propio `service`.

Para controlar qué mapas del código fuente de un micro frontend se utilizan, use el enfoque de [atribución manual](#manual-service-and-version-attribution) con `beforeSend` para establecer `event.service` y `event.version`. Solo los frames que pertenecen al micro frontend elegido se desminifican.

### Explorar datos de micro frontend en Datadog {% #explore-micro-frontend-data-in-datadog %}

Después de la configuración, `service` y `version` en los eventos RUM identifican qué micro frontend generó cada evento. Use estos atributos en varios lugares de Datadog:

-   {% ui %}Paneles laterales{% /ui %}: Los atributos `service` y `version` aparecen en los paneles laterales de sesión, vista, error, recurso, acción y tarea larga en RUM Explorer.
-   {% ui %}RUM Summary dashboard{% /ui %}: Use `service` y `version` para filtrar en RUM Summary dashboard y limitar las métricas de rendimiento a un micro frontend específico.
-   {% ui %}Paneles personalizados{% /ui %}: Cree paneles usando `service` y `version` para monitorear cada micro frontend de forma independiente.

Las etiquetas `service` y `version` que representan a cada micro frontend también se pueden encontrar en las siguientes métricas de [RUM without Limits][24]:

- `rum.measure.error`
- `rum.measure.operation`
- `rum.measure.operation.duration`

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar contexto, realizar un seguimiento de usuarios y cuentas, y modificar o descartar eventos de RUM, consulte [Enriquecer datos de RUM](/real_user_monitoring/enrich_rum_data/).

[4]: /es/real_user_monitoring/setup/install/?platform=browser
[21]: https://module-federation.io/
[22]: https://github.com/DataDog/build-plugins?tab=readme-ov-file#usage
[23]: https://github.com/DataDog/build-plugins
[24]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
