---
description: Cargue los mapas del código fuente de JavaScript para mejorar Error Tracking
  con trazas de pila legibles y una mejor depuración para código minificado.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice sus datos de Error Tracking en el explorador
- link: https://learn.datadoghq.com/courses/tracking-errors-rum-javascript
  tag: Centro de aprendizaje
  text: Seguimiento de errores con RUM para aplicaciones web JavaScript
- link: https://www.datadoghq.com/blog/a-practical-guide-to-react-error-monitoring/
  tag: Blog
  text: Una guía práctica para el monitoreo de errores en React
- link: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
  tag: Código fuente
  text: Referencia del comando de mapas del código fuente
title: Cargue los mapas del código fuente de JavaScript
---
## Descripción general {#overview}

Si su código fuente de JavaScript de front-end está minificado, cargue sus mapas del código fuente en Datadog para desofuscar sus diferentes trazas de pila. Para cualquier error determinado, puede acceder a la ruta del archivo, el número de línea y el fragmento de código para cada marco de la traza de pila relacionada. Datadog también puede vincular marcos de la traza de pila a su código fuente en su repositorio.

<div class="alert alert-info"><ul><li>Solo los errores recopilados por <a href="/error_tracking/">Error Tracking</a>, <a href="/real_user_monitoring/">Real User Monitoring (RUM)</a> y los registros de <a href="/logs/log_collection/javascript/">Browser Logs Collection</a> pueden desminificarse.</li><li>Para automatizar las cargas de mapas del código fuente como parte de su proceso de compilación, consulte <a href="/real_user_monitoring/setup/additional_plugins/#source-maps">Additional Plugins: Source Maps</a>.</li></ul></div>

## Instrumente su código {#instrument-your-code}

Configure su empaquetador de JavaScript de tal manera que, al minificar su código fuente, genere mapas del código fuente que incluyan directamente el código fuente relacionado en el atributo `sourcesContent`.

<div class="alert alert-danger">
Asegúrese de que el tamaño de cada mapa del código fuente, combinado con el archivo minificado relacionado, no exceda el límite de <b>800 MB</b>. El mapa del código fuente y su archivo minificado se cargan juntos, por lo que cuentan juntos para el límite.
</div>

Consulte las siguientes configuraciones para los empaquetadores de JavaScript populares.

{{< tabs >}}
{{% tab "Webpack" %}}

Puede generar mapas del código fuente utilizando el complemento integrado de webpack llamado [SourceMapDevToolPlugin][1].

Consulte la configuración de ejemplo en su archivo `webpack.config.js`:

```javascript
// ...
const webpack = require('webpack');

module.exports = {
  mode: 'production',
  devtool: false,
  plugins: [
    new webpack.SourceMapDevToolPlugin({
      noSources: false,
      filename: '[file].map'
    }),
    // ...
  ],
  optimization: {
    minimize: true,
    // ...
  },
  // ...
};
```

**Nota**: Si está utilizando TypeScript, establezca `compilerOptions.sourceMap` en `true` en su archivo `tsconfig.json`.

[1]: https://webpack.js.org/plugins/source-map-dev-tool-plugin/
{{% /tab %}}
{{% tab "Vite" %}}

Puede generar mapas del código fuente configurando la opción `build.sourcemap` en su archivo `vite.config.js`.

Consulte el ejemplo de configuración:

```javascript
// vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    sourcemap: true, // generates .js.map files
    minify: 'terser', // or 'esbuild'
  }
})
```

**Nota**: Si está utilizando TypeScript, establezca `compilerOptions.sourceMap` en `true` en su archivo `tsconfig.json`.

{{% /tab %}}
{{% tab "esbuild" %}}

Puede generar mapas del código fuente configurando la opción [`sourcemap`][1] en `true` en su configuración de esbuild. Establezca `sourcesContent` en `true` para que los mapas del código fuente incluyan el código fuente relacionado.

Consulte el ejemplo de configuración:

```javascript
// esbuild.config.js
require('esbuild').build({
  entryPoints: ['src/index.js'],
  bundle: true,
  minify: true,
  sourcemap: true, // generates .js.map files
  sourcesContent: true,
  outdir: 'dist',
});
```

**Nota**: Si está utilizando TypeScript, establezca `compilerOptions.sourceMap` en `true` en su archivo `tsconfig.json`.

[1]: https://esbuild.github.io/api/#sourcemap
{{% /tab %}}
{{% tab "Rollup" %}}

Puede generar mapas del código fuente configurando la opción [`output.sourcemap`][1] en `true` en su archivo `rollup.config.js`.

Consulte el ejemplo de configuración:

```javascript
// rollup.config.js
export default {
  input: 'src/index.js',
  output: {
    dir: 'dist',
    format: 'es',
    sourcemap: true, // generates .js.map files
    sourcemapExcludeSources: false,
  },
};
```

**Nota**: Si está utilizando TypeScript, establezca `compilerOptions.sourceMap` en `true` en su archivo `tsconfig.json`.

[1]: https://rollupjs.org/configuration-options/#output-sourcemap
{{% /tab %}}
{{% tab "Rspack" %}}

Puede generar mapas del código fuente configurando la opción [`devtool`][1] en `source-map` en su archivo `rspack.config.js`.

Consulte el ejemplo de configuración:

```javascript
// rspack.config.js
module.exports = {
  mode: 'production',
  devtool: 'source-map', // generates .js.map files
  optimization: {
    minimize: true,
  },
};
```

**Nota**: Si está utilizando TypeScript, establezca `compilerOptions.sourceMap` en `true` en su archivo `tsconfig.json`.

[1]: https://rspack.rs/config/devtool
{{% /tab %}}
{{% tab "Parcel" %}}

Parcel genera mapas del código fuente de forma predeterminada cuando ejecuta el comando de compilación: `parcel build <entry file>`.

{{% /tab %}}
{{< /tabs >}}

Después de compilar su aplicación, los empaquetadores generan un directorio (normalmente llamado `dist`) con archivos JavaScript minificados ubicados junto con sus mapas del código fuente correspondientes.

Consulte el siguiente ejemplo:

```bash
./dist
    javascript.364758.min.js
    javascript.364758.js.map
    ./subdirectory
        javascript.464388.min.js
        javascript.464388.js.map
```

<div class="alert alert-danger">
Si la suma del tamaño del archivo para <code>javascript.364758.min.js</code> y <code>javascript.364758.js.map</code> supera el límite de <b>800 MB</b>, reduzca su tamaño configurando su bundler para dividir el código fuente en varios chunks más pequeños. Para obtener más información, consulte <a href="https://webpack.js.org/guides/code-splitting/">División de código con WebpackJS</a>.
</div>

## Cargue sus mapas del código fuente {#upload-your-source-maps}

Para cargar sus mapas del código fuente, elija uno de los siguientes métodos de coincidencia: ID de depuración (recomendado) o servicio y versión. Los ID de depuración permiten la resolución de mapas del código fuente en micro frontends.

### ID de depuración (recomendado) {#debug-id-recommended}

Los ID de depuración asocian un paquete de JavaScript con su mapa del código fuente sin depender de la URL del paquete, el servicio o la versión de lanzamiento.

La coincidencia de debug IDs requiere [RUM Browser SDK versión 7.6.0][11] o posterior, o [Browser Logs SDK versión 7.10.0][12] o posterior. Las versiones anteriores del SDK no envían debug IDs, por lo que sus stack traces no se desminifican.

Inyecte debug IDs y cargue mapas del código fuente con un plugin de compilación de Datadog durante su compilación, o con la CLI de `datadog-ci` después de su compilación. Con un plugin de compilación, no necesita instalar ni ejecutar `datadog-ci` por separado. Elija uno de los siguientes métodos:

{{< tabs >}}
{{% tab "Webpack" %}}

Requiere [Datadog Build Plugins versión 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) o posterior.

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Vite" %}}

Requiere [Datadog Build Plugins versión 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) o posterior.

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{{% /tab %}}
{{% tab "esbuild" %}}

Requiere [Datadog Build Plugins versión 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) o posterior.

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{{% /tab %}}
{{% tab "Rollup" %}}

Requiere [Datadog Build Plugins versión 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) o posterior.

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Rspack" %}}

Requiere [Datadog Build Plugins versión 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) o posterior.

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Datadog CLI" %}}

Utilice la CLI de `datadog-ci` si su bundler no es compatible con los plugins de compilación de Datadog, o si inyecta debug IDs fuera de su compilación. Esto requiere [`@datadog/datadog-ci` versión 5.24.0][1] o posterior.

1. Agregue `@datadog/datadog-ci` a su archivo `package.json` (asegúrese de estar utilizando la versión más reciente).
2. [Cree una clave de API de Datadog dedicada][2] y expórtela como una variable de entorno llamada `DD_API_KEY`.
3. Para sitios distintos a US1, configure la CLI exportando `DD_SITE` con su [sitio de Datadog][3].
4. Inyecte los ID de depuración después de la compilación:

   ```bash
   datadog-ci sourcemaps inject /path/to/dist
   ```

5. Cargue los mapas del código fuente y los paquetes de JavaScript correspondientes:

   ```bash
   datadog-ci sourcemaps upload /path/to/dist --debug-id
   ```

No pase `--service`, `--release-version` o `--minified-path-prefix` con `--debug-id`.

El comando `inject` modifica los paquetes de JavaScript y los mapas del código fuente en el lugar. Ejecútelo después de la compilación y antes de generar artefactos dependientes de bytes, como hashes SRI, activos comprimidos, firmas o manifiestos de suma de comprobación. Implemente los mismos artefactos modificados que cargue.

[1]: https://github.com/DataDog/datadog-ci/releases/tag/v5.24.0
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /es/getting_started/site/
{{% /tab %}}
{{< /tabs >}}

Cada mapa del código fuente se carga con el debug ID inyectado en su bundle de JavaScript correspondiente. Para obtener la lista completa de opciones de los plugins de compilación, consulte [Build Plugins: Source Maps][8].

### Servicio y versión {#service-and-version}

Para cargar mapas del código fuente utilizando un servicio y una versión, agregue un paso adicional a su canalización de CI que ejecute el comando `datadog-ci sourcemaps upload`. Escanea el directorio `dist` y sus subdirectorios para cargar automáticamente los mapas del código fuente con los archivos minificados relevantes.

{{< site-region region="us" >}}
1. Agregue `@datadog/datadog-ci` a su archivo `package.json` (asegúrese de estar utilizando la versión más reciente).
2. [Cree una clave de API de Datadog dedicada][6] y expórtela como una variable de entorno llamada `DD_API_KEY`.
3. Ejecute el siguiente comando una vez por servicio en su aplicación:

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

{{< site-region region="eu,us3,us5,gov,gov2,ap1,ap2,uk1" >}}
1. Agregue `@datadog/datadog-ci` a su archivo `package.json` (asegúrese de estar utilizando la versión más reciente).
2. [Cree una clave de API de Datadog dedicada][6] y expórtela como una variable de entorno llamada `DD_API_KEY`.
3. Configure la CLI para cargar archivos al {{<region-param key="dd_site_name">}} sitio exportando dos variables de entorno: `export DATADOG_SITE=`{{<region-param key="dd_site" code="true">}} y `export DATADOG_API_HOST=api.`{{<region-param key="dd_site" code="true">}}.
4. Ejecute el siguiente comando una vez por servicio en su aplicación:

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

Para minimizar la sobrecarga en el rendimiento de su CI, la CLI está optimizada para cargar tantos mapas del código fuente como necesite en un corto período de tiempo (normalmente unos pocos segundos).

**Nota**: Volver a cargar un mapa del código fuente no sobrescribe el existente si la versión no ha cambiado.

Los parámetros `--service` y `--release-version` deben coincidir con las etiquetas `service` y `version` en sus eventos de Error Tracking, eventos de RUM y registros de navegador. Para obtener más información sobre cómo configurar estas etiquetas, consulte la [documentación de inicialización de Browser SDK][9] o la [documentación de Browser Logs Collection][10].

<div class="alert alert-info">Si ha definido varios servicios en su aplicación, ejecute el comando de CI tantas veces como servicios haya, incluso si tiene un conjunto de mapas del código fuente para toda la aplicación.</div>

Al ejecutar el comando en el directorio de ejemplo `dist`, Datadog espera que su servidor o CDN entregue los archivos JavaScript en `https://hostname.com/static/js/javascript.364758.min.js` y `https://hostname.com/static/js/subdirectory/javascript.464388.min.js`.

Solo los mapas del código fuente con la extensión `.js.map` funcionan para desminificar correctamente las trazas de pila. Los mapas del código fuente con otras extensiones como `.mjs.map` se aceptan, pero no desminifican las trazas de pila.

<div class="alert alert-info">Si está sirviendo los mismos archivos de código fuente JavaScript desde diferentes subdominios, cargue el mapa del código fuente relacionado una vez y haga que funcione para múltiples subdominios utilizando la ruta de prefijo absoluta en lugar de la URL completa. Por ejemplo, especifique <code>/static/js</code> en lugar de <code>https://hostname.com/static/js</code>.</div>

### Verifique los mapas del código fuente cargados {#verify-uploaded-source-maps}

Independientemente del método de coincidencia, vea todos los símbolos cargados y administre sus mapas del código fuente en la página [{{< ui >}}Explore RUM Debug Symbols{{< /ui >}}][5].

### Vincule los marcos de la traza de pila a su código fuente {#link-stack-frames-to-your-source-code}

Si ejecuta `datadog-ci sourcemaps upload` dentro de un directorio de trabajo de Git, Datadog recopila metadatos del repositorio. El comando `datadog-ci` recopila la URL del repositorio, el hash de confirmación actual y la lista de rutas de archivo en el repositorio que se relacionan con sus mapas del código fuente. Para obtener más detalles sobre la recopilación de metadatos de Git, consulte la [documentación de datadog-ci][4].

Datadog muestra enlaces a su código fuente en marcos de la traza de pila no minificados.

## Solución de problemas de cargas de ID de depuración {#troubleshooting-debug-id-uploads}

### Inspeccionar mapas del código fuente locales {#inspect-local-source-maps}

Para encontrar el mapa del código fuente local para un ID de depuración específico, ejecute:

```bash
datadog-ci sourcemaps find /path/to/dist --debug-id 12345678-1234-1234-1234-123456789abc
```

Para encontrar mapas del código fuente que no contienen un ID de depuración, ejecute:

```bash
datadog-ci sourcemaps find /path/to/dist --missing-debug-id
```

El comando `find` solo inspecciona archivos `*.js.map` locales. No confirma si Datadog recibió un artefacto.

## Solucione errores con facilidad {#troubleshoot-errors-with-ease}

Sin acceso a la ruta del archivo y al número de línea, una traza de pila minificada no es útil para solucionar problemas en su base de código. Además, el fragmento de código está minificado (lo que significa que hay una línea larga de código transformado), lo que dificulta el proceso de solución de problemas.

El siguiente ejemplo muestra una traza de pila minificada:

{{< img src="real_user_monitoring/error_tracking/minified_stacktrace.png" alt="Traza de pila minificada de Error Tracking" >}}

Por otro lado, una traza de pila no minificada le proporciona todo el contexto que necesita para una solución de problemas rápida y sin inconvenientes. Para los marcos de pila relacionados con su código fuente, Datadog también genera un enlace directo a su repositorio:

{{< img src="real_user_monitoring/error_tracking/unminified_stacktrace.png" alt="Traza de pila no minificada de Error Tracking" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: https://app.datadoghq.com/source-code/setup/rum
[6]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /es/real_user_monitoring/setup/additional_plugins/#source-maps
[9]: /es/real_user_monitoring/setup/install/?platform=browser
[10]: /es/logs/log_collection/javascript/#initialization-parameters
[11]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[12]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0