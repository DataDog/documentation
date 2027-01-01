Los complementos de compilación de Datadog se integran con su empaquetador de JavaScript para automatizar tareas comunes de RUM durante su proceso de compilación. Están disponibles para webpack, Vite, esbuild, Rollup y Rspack.

Los complementos de compilación son complementarios al RUM Browser SDK. Aún necesita configurar el SDK como se describe en [Configuración del lado del cliente del navegador RUM][1].

## Instalación {% #installation %}

Instale el paquete de complementos de compilación de Datadog para su empaquetador:

{% tabs %}

{% tab label="Webpack" %}

```bash
npm install --save-dev @datadog/webpack-plugin
```

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```bash
npm install --save-dev @datadog/vite-plugin
```

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```bash
npm install --save-dev @datadog/esbuild-plugin
```

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```bash
npm install --save-dev @datadog/rollup-plugin
```

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```bash
npm install --save-dev @datadog/rspack-plugin
```

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

## Configuración {% #configuration %}

Las siguientes opciones de configuración compartidas se aplican a todos los complementos:

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `auth.apiKey` | Cadena | Sí (solo mapas del código fuente) | Ninguno | Su clave de API de Datadog. También se puede establecer con la variable de entorno `DATADOG_API_KEY`. |
| `auth.site` | Cadena | No | `datadoghq.com` | Su sitio de Datadog. También se puede establecer con la variable de entorno `DATADOG_SITE` o `DD_SITE`. |
| `logLevel` | Cadena | No | `warn` | Nivel de verbosidad de registro. Uno de los siguientes: `debug`, `info`, `warn`, `error` o `none`. |

El siguiente ejemplo muestra la estructura de configuración completa:

```javascript
datadogWebpackPlugin({
  auth: {
    apiKey: process.env.DATADOG_API_KEY,
    site: 'datadoghq.com',
  },
  logLevel: 'warn',
  // Source map uploads by debug ID (see Source maps below)
  sourcemaps: { /* ... */ },
  // Source map uploads by service and version (see Source maps below)
  errorTracking: {
    sourcemaps: { /* ... */ },
  },
  // RUM build-time features (see individual plugin sections below)
  rum: {
    privacy: { /* ... */ },
    sourceCodeContext: { /* ... */ },
  },
})
```

`sourcemaps` y `errorTracking.sourcemaps` son mutuamente excluyentes: configure uno, según el método de coincidencia que elija. Consulte [los mapas del código fuente](#source-maps) para obtener más detalles.

## Plugins disponibles {% #available-plugins %}

### Mapas del código fuente {% #source-maps %}

El complemento de compilación de mapas del código fuente carga automáticamente los mapas del código fuente de JavaScript a Datadog durante su compilación, lo que permite desofuscar los seguimientos de pila en [Error Tracking][2] y [RUM][3]. Esto reemplaza la necesidad de ejecutar manualmente `datadog-ci sourcemaps upload` o configurar tuberías de CI/CD para las cargas de mapas del código fuente.

El complemento se conecta al proceso de compilación, descubre todos los archivos `.js` con los archivos de mapa del código fuente `.map` correspondientes de la salida de compilación y los carga a Datadog con metadatos de git. Puede asociar mapas del código fuente con eventos por ID de depuración o por servicio y versión.

#### Requisitos previos de los mapas del código fuente {% #source-maps-prerequisites %}

- Una clave de API de Datadog, configurada con `auth.apiKey` o la variable de entorno `DATADOG_API_KEY`.
- Mapas del código fuente habilitados en la configuración de su empaquetador. El complemento carga los mapas del código fuente pero no los genera. Consulte [Cargar mapas del código fuente de JavaScript][4] para la configuración de generación de mapas del código fuente específica del empaquetador.
- Para cargas de ID de depuración, habilite la inyección de ID de depuración en el complemento de compilación y utilice [la versión 7.6.0 del SDK de RUM para navegador][7] o posterior, o [la versión 7.10.0 del SDK de registros del navegador][8] o posterior. Las versiones anteriores del SDK no envían ID de depuración.
- Para cargas por servicio y versión, inicialice el SDK de RUM con los parámetros `service` y `version` que coincidan con la configuración del complemento.
- El complemento de compilación de Datadog instalado y registrado en su empaquetador. Consulte [Instalación](#installation).

#### Configuración de mapas del código fuente {% #source-maps-configuration %}

Las siguientes variables de entorno anulan los valores de configuración:

- `DATADOG_SITE` o `DD_SITE`: Anula `auth.site` para la URL de ingesta.
- `DATADOG_SOURCEMAP_INTAKE_URL`: Anula directamente la URL de ingesta completa.

Elija un método de coincidencia para la carga de mapas del código fuente: ID de depuración o servicio y versión. Estos métodos de carga son mutuamente excluyentes.

##### ID de depuración (recomendado) {% #debug-id-recommended %}

Los ID de depuración asocian cada paquete de JavaScript con su mapa del código fuente sin depender de la URL del paquete, el servicio o la versión. Utilice este método para nuevas configuraciones.

La compatibilidad con ID de depuración requiere [Datadog Build Plugins versión 3.3.0][6] o posterior.

Configure las siguientes opciones en `sourcemaps`:

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `sourcemaps.debugId` | Booleano | Sí | Ninguno | Establezca en `true` para inyectar un ID de depuración en cada paquete de JavaScript. |
| `sourcemaps.upload` | Booleano | Sí, para cargar | `false` | Establezca en `true` para cargar mapas del código fuente durante la compilación. Si se omite, el complemento solo inyecta ID de depuración. |
| `sourcemaps.bailOnError` | Booleano | No | `false` | Si `true`, la compilación falla cuando ocurre un error de carga de mapa del código fuente. |
| `sourcemaps.dryRun` | Booleano | No | `false` | Si `true`, el complemento ejecuta el proceso de carga sin enviar datos a Datadog. Utilice esto para verificar su configuración. |
| `sourcemaps.maxConcurrency` | Número | No | `20` | Número máximo de cargas simultáneas de mapas del código fuente. |

Establezca `debugId` y `upload` en `true` para inyectar ID de depuración y cargar mapas del código fuente durante la compilación:

{% tabs %}

{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

##### Servicio y versión {% #service-and-version %}

Configure el objeto `errorTracking.sourcemaps` para cargar mapas del código fuente utilizando la coincidencia de servicio y versión:

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `errorTracking.sourcemaps.service` | Cadena | Sí | Ninguno | Nombre del servicio. Debe coincidir con el parámetro de inicialización `service` del SDK de RUM. |
| `errorTracking.sourcemaps.releaseVersion` | Cadena | Sí, a menos que `metadata.version` esté configurado | Ninguno | Versión de lanzamiento. Debe coincidir con el parámetro de inicialización `version` del SDK de RUM. |
| `errorTracking.sourcemaps.minifiedPathPrefix` | Cadena | Sí | Ninguno | URL o prefijo de ruta relativo a la raíz donde se sirven sus archivos JavaScript minificados. Por ejemplo, `https://example.com/static/` o `/static/`. |
| `errorTracking.sourcemaps.bailOnError` | Booleano | No | `false` | Si `true`, la compilación falla cuando ocurre un error de carga de mapa del código fuente. |
| `errorTracking.sourcemaps.dryRun` | Booleano | No | `false` | Si `true`, el complemento ejecuta el proceso de carga sin enviar datos a Datadog. Utilice esto para verificar su configuración. |
| `errorTracking.sourcemaps.maxConcurrency` | Número | No | `20` | Número máximo de cargas simultáneas de mapas del código fuente. |

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
    }),
  ],
};
```

{% alert %}
Este ejemplo utiliza webpack. El objeto de configuración es idéntico en todos los empaquetadores compatibles. Solo difieren la importación y el nombre de la función del complemento. Consulte [Instalación](#installation) para obtener instrucciones de instalación para su empaquetador.
{% /alert %}

Para mostrar también el código fuente en línea en los seguimientos de pila de Error Tracking, combine las cargas de mapas del código fuente de servicio y versión con el complemento [Source code context](#source-code-context).

### Complemento de privacidad {% #privacy-plugin %}

El complemento de privacidad genera una lista de permitidos de cadenas estáticas y seguras en el momento de la compilación. Cuando el nivel de privacidad `mask-unless-allowlisted` está habilitado, el SDK de RUM para navegador utiliza esta lista de permitidos para desenmascarar automáticamente estas cadenas estáticas. El texto dinámico, como la entrada del usuario o los datos del cliente obtenidos de una API, permanece enmascarado de forma predeterminada. La lista de permitidos ofrece `mask-unless-allowlisted` beneficios de privacidad similares al nivel de privacidad `mask`, al tiempo que conserva el texto de la interfaz de usuario que hace que los nombres de las acciones y Session Replay sean más útiles.

#### Cómo funciona el complemento de privacidad {% #how-the-privacy-plugin-works %}

1. Durante la compilación, el complemento extrae cadenas estáticas de los artefactos de la aplicación compilada, incluidos los paquetes y los mapas del código fuente, para generar una lista de permitidos. Solo los literales de cadena aparecen en la lista de permitidos; los valores en tiempo de ejecución nunca se incluyen.
2. En tiempo de ejecución, el SDK de RUM para navegador verifica el texto candidato contra la lista de permitidos antes de usarlo en los nombres de las acciones o en Session Replay. Mantiene el texto coincidente legible y reemplaza el texto desconocido con un marcador de posición de enmascaramiento fijo.

Por ejemplo, una etiqueta estática `Order value` puede permanecer legible en un nombre de acción como `Click on Order value`. Un valor específico del cliente calculado en tiempo de ejecución, como `$142.75`, permanece enmascarado a menos que esté en la lista de permitidos.

{% alert %}
Las anulaciones de privacidad a nivel de elemento (por ejemplo, `data-dd-privacy="mask"`) siguen teniendo prioridad sobre la lista de permitidos en tiempo de compilación.
{% /alert %}

#### Requisitos previos del complemento de privacidad {% #privacy-plugin-prerequisites %}

- SDK de RUM para navegador v7 o posterior.
- El complemento de compilación de Datadog instalado y registrado en su empaquetador. Consulte [Instalación](#installation).

El seguimiento de acciones no tiene en cuenta los niveles de privacidad cuando se establece la opción de configuración del SDK `enablePrivacyForActionName: false`. Elimine esta opción para permitir que el complemento de privacidad afecte los nombres de las acciones. Consulte [Seguimiento de acciones del usuario][5].

#### Configurar el SDK para navegador {% #configure-the-browser-sdk %}

Establezca `defaultPrivacyLevel` en `mask-unless-allowlisted` para aplicar la lista de permitidos en tiempo de compilación en toda la aplicación. El nivel de privacidad `mask-unless-allowlisted` requiere el SDK de RUM para navegador v7 o posterior.

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: '<DATADOG_APPLICATION_ID>',
  clientToken: '<DATADOG_CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  defaultPrivacyLevel: 'mask-unless-allowlisted',
});
```

Para aplicar `mask-unless-allowlisted` a una parte de la aplicación, establezca `data-dd-privacy="mask-unless-allowlisted"` en el elemento HTML correspondiente. Consulte [Opciones de privacidad de Session Replay][9] para obtener más información sobre las anulaciones de privacidad a nivel de elemento.

#### Configurar el complemento de compilación {% #configure-the-build-plugin %}

Habilite el complemento de privacidad agregando un objeto `rum.privacy` a las opciones de su complemento de compilación. Utilice `include` y `exclude` para controlar qué archivos fuente procesa el complemento al generar la lista de permitidos:

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `rum.privacy.include` | Matriz de RegExp o String | No | Archivos JS/TS (.js, .ts, .jsx, .tsx, .mjs, .cjs y variantes) | Patrones de archivos para procesar al generar la lista de permitidos. |
| `rum.privacy.exclude` | Array de RegExp o String | No | `node_modules`, `.preval.` archivos | Patrones de archivos para omitir. |

#### Ejemplos {% #examples %}

Habilite el complemento de privacidad con la configuración predeterminada (procesa archivos JS/TS y excluye archivos `node_modules` y `.preval.`):

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {},
      },
    }),
  ],
};
```

Para personalizar qué archivos procesa el complemento, establezca los patrones `include` y `exclude`:

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {
          include: [/\.jsx?$/, /\.tsx?$/],
          exclude: [/\/node_modules\//, /\/test\//],
        },
      },
    }),
  ],
};
```

{% alert %}
Estos ejemplos utilizan webpack. El objeto de configuración es idéntico en todos los empaquetadores compatibles. Consulte [Instalación](#installation) para obtener instrucciones de instalación.
{% /alert %}

### Contexto del código fuente {% #source-code-context %}

Al ver errores en [Error Tracking][2], Datadog puede mostrar las líneas de código fuente que rodean cada frame de la traza de pila. El complemento de compilación de contexto del código fuente habilita esta función al inyectar un pequeño fragmento en tiempo de ejecución en su paquete que asocia las trazas de pila con sus metadatos de `service` y `version`.

En tiempo de compilación, el complemento inyecta un fragmento que escribe metadatos en `window.DD_SOURCE_CODE_CONTEXT`. En tiempo de ejecución, el SDK de RUM lee `window.DD_SOURCE_CODE_CONTEXT` para etiquetar errores con el servicio y la versión correctos para la resolución del código fuente. Esto funciona con [mapas de código fuente cargados][4]: los mapas de código fuente proporcionan el mapeo de archivos, y `window.DD_SOURCE_CODE_CONTEXT` proporciona la asociación de servicio y versión.

#### Requisitos previos del contexto del código fuente {% #source-code-context-prerequisites %}

- Mapas de código fuente cargados en Datadog, ya sea a través del complemento de compilación [Source Maps](#source-maps) o [manualmente][4].
- El SDK de RUM inicializado con los parámetros `service` y `version` coincidentes.
- El complemento de compilación de Datadog instalado y registrado en su empaquetador. Consulte [Instalación](#installation).

#### Configuración del contexto del código fuente {% #source-code-context-configuration %}

Configure el objeto `rum.sourceCodeContext` en las opciones de su complemento de compilación:

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `rum.sourceCodeContext.service` | Cadena | Sí | Ninguno | Nombre del servicio. Debe coincidir con el parámetro de inicialización `service` del SDK de RUM. |
| `rum.sourceCodeContext.version` | Cadena | No | Ninguno | Versión de lanzamiento. Si se omite, el contexto del código fuente no se asocia con una versión específica. Si se establece, debe coincidir con el parámetro de inicialización `version` del SDK de RUM. |

#### Ejemplo de contexto del código fuente {% #source-code-context-example %}

El siguiente ejemplo muestra el contexto del código fuente combinado con mapas de código fuente, una combinación común:

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
      rum: {
        sourceCodeContext: {
          service: 'my-application',
          version: '1.0.0',
        },
      },
    }),
  ],
};
```

{% alert %}
Este ejemplo utiliza webpack. El objeto de configuración es idéntico en todos los empaquetadores compatibles. Consulte [Instalación](#installation) para obtener instrucciones de instalación para su empaquetador.
{% /alert %}

## Integraciones de marco de trabajo y plataforma {% #framework-and-platform-integrations %}

Datadog también proporciona integraciones para marcos de trabajo y plataformas frontend. Cada página de integración explica cómo configurarla con el SDK de RUM para navegador:

- [React](/integrations/rum-react/)
- [Next.js](/integrations/rum-next-plugin/)
- [Angular](/integrations/rum-angular/)
- [Vue](/integrations/rum-vue/)
- [Nuxt](/integrations/rum-nuxt-plugin/)
- [Salesforce Lightning Web Components](/integrations/rum-salesforce-lwc/)
- [Shopify](/real_user_monitoring/guide/enable-rum-shopify-store/)

[1]: /es/real_user_monitoring/setup/install/?platform=browser
[2]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[3]: /es/real_user_monitoring/
[4]: /es/real_user_monitoring/guide/upload-javascript-source-maps
[5]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[6]: https://github.com/DataDog/build-plugins/releases/tag/v3.3.0
[7]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[8]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0
[9]: /es/session_replay/privacy_options/#override-an-html-element
