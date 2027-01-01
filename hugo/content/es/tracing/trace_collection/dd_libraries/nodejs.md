---
aliases:
- /es/tracing/nodejs/
- /es/tracing/languages/nodejs/
- /es/tracing/languages/javascript/
- /es/tracing/setup/javascript/
- /es/agent/apm/nodejs/
- /es/tracing/setup/nodejs
- /es/tracing/setup_overview/nodejs
- /es/tracing/setup_overview/setup/nodejs
- /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs
code_lang: nodejs
code_lang_weight: 30
further_reading:
- link: https://datadog.github.io/dd-trace-js
  tag: Documentación
  text: Documentación de la API
- link: tracing/glossary/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
- link: tracing/
  tag: Documentación
  text: Uso avanzado
- link: https://learn.datadoghq.com/courses/configure-manage-apm-sdk
  tag: Centro de aprendizaje
  text: Configure y administre el SDK de APM para sus aplicaciones
- link: https://github.com/DataDog/dd-trace-js
  tag: Código fuente
  text: Código fuente
title: Seguimiento de aplicaciones Node.js
type: multi-code-lang
---
## Requisitos de compatibilidad {#compatibility-requirements}

El Tracer de Node.js más reciente es compatible con las versiones de Node.js `>=18`. Para obtener una lista completa de la compatibilidad de versiones y frameworks de Node.js de Datadog (incluidas las versiones heredadas y de mantenimiento), consulte la página [Requisitos de compatibilidad][1].

Si ejecuta su aplicación en Bun, consulte la sección [Tracing en Bun](#bun-tracing).

## Primeros pasos {#getting-started}

<div class="alert alert-tip">Datadog recomienda <a href="/tracing/trace_collection/single-step-apm/">Single Step Instrumentation</a> (SSI), que instala el SDK de Node.js y gestiona su versión desde la configuración de su Datadog Agent, sin realizar cambios en el código de su aplicación. Utilice la configuración manual en esta página si <a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI no es compatible con su entorno</a> o si necesita gestionar el SDK en el código de su aplicación.</div>

Antes de comenzar, asegúrese de haber [instalado y configurado el Agent][13]. Luego, complete los siguientes pasos para agregar el SDK de Datadog a su aplicación Node.js para instrumentarla.

### Instale el SDK de Datadog {#install-the-datadog-sdk}

Para instalar el SDK de Datadog mediante npm para Node.js 18+, ejecute:

  ```shell
  npm install dd-trace
  ```
Para instalar el SDK de Datadog (versión 4.x de `dd-trace`) para la versión 16 de Node.js que ha llegado al final de su vida útil, ejecute:
  ```shell
  npm install dd-trace@latest-node16
  ```
Para obtener más información sobre las etiquetas de distribución de Datadog y la compatibilidad con versiones del entorno de ejecución de Node.js, consulte la página [Requisitos de compatibilidad][1].
Si está actualizando desde una versión principal anterior de la biblioteca (0.x, 1.x, 2.x, 3.x o 4.x) a otra versión principal, lea la [Guía de migración][5] para evaluar los posibles cambios incompatibles.

<div class="alert alert-info">En entornos Serverless o cuando utiliza Single-Step Instrumentation, la biblioteca ya está preinstalada, por lo que no necesita agregarla como dependencia. En su lugar, agréguela como dependencia de desarrollo para obtener tracing localmente:
  <div class="highlight code-snippet js-appended-copy-btn">
    <pre tabindex="0" class="chroma">
      <code class="language-shell" data-lang="shell"><span class="line"><span class="cl">npm install dd-trace -D <span class="c1"># instead of `npm install dd-trace`</span></span></span></code>
    </pre>
    <div class="code-button-wrapper position-absolute">
      <button class="btn text-primary js-copy-button">Copy</button>
    </div>
  </div>
</div>

### Instale la API pública de Datadog (opcional) {#install-the-datadog-public-api-optional}

Este paso solo es necesario cuando se realiza instrumentación personalizada en Serverless o con Single-Step Instrumentation. Para otros casos de uso de instrumentación personalizada, es opcional. Para obtener información sobre cuándo utilizar la API pública de Datadog, consulte [Instrumentación personalizada mediante la Datadog API][14].

  ```shell
  npm install dd-trace-api
  ```

Luego puede importar `dd-trace-api` en lugar de `dd-trace` en cualquier código que realice instrumentación personalizada.

### Importe e inicialice el tracer {#import-and-initialize-the-tracer}

Importe e inicialice el tracer en el código o mediante argumentos de línea de comandos. El SDK de Node.js debe importarse e inicializarse **antes** que cualquier otro módulo.

<div class="alert alert-info">Con frameworks como <strong>Next.js</strong> y <strong>Nest.js</strong> debe proporcionar una variable de entorno o agregar una opción adicional de Node.js. Consulte <a href="/tracing/trace_collection/compatibility/nodejs/#complex-framework-usage">Uso de frameworks complejos</a> para obtener más información.</div>

Después de completar la configuración, si no recibe traces completas, incluidas rutas de URL faltantes para solicitudes web o spans desconectados o faltantes, **confirme que el SDK se haya importado e inicializado correctamente**. Es necesario que el SDK se inicialice primero para que pueda aplicar parches correctamente a todas las bibliotecas requeridas para la instrumentación automática.

Cuando utilice un transpiler como TypeScript, Webpack, Babel u otros, importe e inicialice el SDK en un archivo externo y luego importe ese archivo completo al compilar su aplicación.

#### Agregue el SDK con argumentos de línea de comandos {#add-the-sdk-with-command-line-arguments}

Utilice la opción `--require` de Node.js para cargar e inicializar el SDK en un solo paso.

```sh
node --require dd-trace/init app.js
```

El enfoque anterior requiere el uso de variables de entorno para toda la configuración del SDK. Si necesita utilizar una configuración programática, inicialice `dd-trace` en un archivo dedicado y cargue ese archivo en su lugar:

```sh
node --require ./dd-trace.js app.js
```

El archivo debe contener esto:

```js
// ./dd-trace.js
require('dd-trace').init({
  // programmatic config
})
```

Para los casos en los que no sea posible controlar los argumentos de la CLI, puede usar una variable de entorno en su lugar:

<div class="alert alert-info"><code>DD_TRACE_ENABLED</code> es <code>true</code> de forma predeterminada, lo que significa que parte de la instrumentación ocurre en el momento de la importación, antes de la inicialización. Para deshabilitar completamente la instrumentación, puede hacer una de las siguientes cosas:
  <ul>
    <li>Importe el módulo de forma condicional</li>
    <li>Establezca <code>DD_TRACE_ENABLED=false</code> (si, por ejemplo, las importaciones ESM estáticas o de nivel superior impiden la carga condicional)</li>
  <ul>
</div>

#### Solo para aplicaciones ESM: Importe el loader {#esm-applications-only-import-the-loader}

Las aplicaciones ECMAScript Modules (ESM) requieren un argumento de línea de comandos _adicional_. Agregue este argumento independientemente de cómo se importe e inicialice el SDK:

- **Node.js < v20.6:** `--loader dd-trace/loader-hook.mjs`
- **Node.js >= v20.6:** `--import dd-trace/register.js`

Por ejemplo, en Node.js 22, si inicializa el SDK con la primera opción mencionada arriba, lo iniciaría así:

```sh
node --import dd-trace/register.js app.js
```

Esto también se puede combinar con el argumento de línea de comandos `--require dd-trace/init`:

```sh
node --import dd-trace/register.js --require dd-trace/init app.js
```

Existe una forma abreviada para combinar ambos argumentos de línea de comandos en Node.js v20.6 y versiones posteriores:

```sh
node --import dd-trace/initialize.mjs app.js
```

### Bundling {#bundling}

`dd-trace` funciona interceptando las llamadas `require()` que realiza una aplicación de Node.js al cargar módulos. Esto incluye módulos integrados en Node.js, como el módulo `fs` para acceder al filesystem, así como módulos instalados desde el registro de NPM, como el módulo de base de datos `pg`.

Los bundlers rastrean todas las llamadas `require()` que realiza una aplicación a archivos en el disco. Reemplaza las llamadas `require()` con código personalizado y combina todo el JavaScript resultante en un solo archivo "bundled". Cuando se carga un módulo integrado, como `require('fs')`, esa llamada puede permanecer igual en el bundle resultante.

Las herramientas de APM como `dd-trace` dejan de funcionar en este punto. Pueden seguir interceptando las llamadas a módulos integrados, pero no interceptan las llamadas a bibliotecas de terceros. Esto significa que, cuando crea un bundle de una app `dd-trace` con un bundler, es probable que capture información sobre el acceso al disco (a través de `fs`) y las solicitudes HTTP salientes (a través de `http`), pero omita las llamadas a bibliotecas de terceros. Por ejemplo:
- Extracción de información de rutas de solicitudes entrantes para el framework `express`.
- Mostrando qué consulta se ejecuta para el cliente de base de datos `mysql`.

Una solución común es tratar todos los módulos de terceros que el APM necesita instrumentar como "externos" al bundler. Con esta configuración, los módulos instrumentados permanecen en el disco y continúan cargándose con `require()` mientras que los módulos no instrumentados se incluyen en el bundle. Sin embargo, esto da como resultado un build con muchos archivos innecesarios y empieza a desvirtuar el propósito del bundling.

Datadog recomienda utilizar plugins de bundler desarrollados a medida. Estos plugins pueden indicar al bundler cómo comportarse, insertar código intermedio e interceptar las llamadas "traducidas" `require()`. Como resultado, se incluyen más paquetes en el archivo JavaScript bundled.

**Nota**: Algunas aplicaciones pueden tener el 100% de los módulos incluidos en el bundle; sin embargo, los módulos nativos aún deben permanecer externos al bundle.

#### Bundling con esbuild {#bundling-with-esbuild}

Esta biblioteca ofrece compatibilidad con esbuild mediante un plugin de esbuild y requiere al menos Node.js v16.17 o v18.7. Para utilizar el plugin, asegúrese de tener instalado `dd-trace@3+` y luego cargue el módulo `dd-trace/esbuild` al crear el bundle.

Aquí hay un ejemplo de cómo se podría usar `dd-trace` con esbuild:

```javascript
const ddPlugin = require('dd-trace/esbuild')
const esbuild = require('esbuild')

esbuild.build({
  entryPoints: ['app.js'],
  bundle: true,
  outfile: 'out.js',
  plugins: [ddPlugin],
  platform: 'node', // allows built-in modules to be required
  target: ['node16'],
  external: [
    // required if you use native metrics
    '@datadog/native-metrics',

    // required if you use profiling
    '@datadog/pprof',

    // required if you use Datadog security features
    '@datadog/native-appsec',
    '@datadog/native-iast-taint-tracking',
    '@datadog/wasm-js-rewriter',
  ]
}).catch((err) => {
  console.error(err)
  process.exit(1)
})
```

#### Empaquetado con Webpack {#bundling-with-webpack}

Esta biblioteca proporciona soporte experimental para Webpack en forma de complemento de Webpack. Para usar el complemento, asegúrese de tener instalado `dd-trace@5.94.0+` y luego cargue el módulo `dd-trace/webpack` al crear su paquete.

El siguiente ejemplo muestra cómo usar `dd-trace` con Webpack:

```javascript
const path = require('path')
const webpack = require('webpack')
const DatadogWebpackPlugin = require('dd-trace/webpack')

const compiler = webpack({
  entry: 'main.js',
  target: 'node',
  externalsType: 'commonjs',
  output: {
    filename: 'out.js',
    path: __dirname,
    hashFunction: 'sha256',
  },
  externals: [
    // Node.js built-in not in Webpack's default list for target: 'node'
    'diagnostics_channel',

    // dead code paths introduced by knex
    'pg',
    'mysql2',
    'better-sqlite3',
    'sqlite3',
    'mysql',
    'oracledb',
    'pg-query-stream',
    'tedious',
    '@yaacovcr/transform',

    // optional native dd-trace modules
    '@datadog/native-appsec',
    '@datadog/native-iast-taint-tracking',
    '@datadog/native-metrics',
    '@datadog/pprof',
    '@datadog/libdatadog',
  ],
  plugins: [
    new DatadogWebpackPlugin(),
  ],
})
```

#### Empaquetado con Next.js {#bundling-with-nextjs}

Si está utilizando Next.js para empaquetar su aplicación, agregue una declaración
similar a la de Webpack dentro de su archivo de configuración `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... non-relevant parts omitted, substitute your own config ...

  // this custom webpack config is required for Datadog tracing to work
  webpack: (
    config,
    { buildId, dev, isServer, defaultLoaders, nextRuntime, webpack }
  ) => {
    const externals = [
      // required if you use native metrics
      '@datadog/native-metrics',

      // required if you use profiling
      '@datadog/pprof',

      // required if you use Datadog security features
      '@datadog/native-appsec',
      '@datadog/native-iast-taint-tracking',
      '@datadog/wasm-js-rewriter',
    ];
    config.externals.push(...externals);
    return config;
  },
};

export default nextConfig;
```

#### Funciones de Datadog no compatibles {#unsupported-datadog-features}

La siguiente función está desactivada de forma predeterminada en el rastreador de Node.js y no se puede utilizar si `dd-trace` está empaquetado en su aplicación:

- APM: [Live Debugger][15]

#### Observaciones generales sobre el empaquetado {#general-bundling-remarks}

**Nota**: Debido al uso de módulos nativos en el SDK, que contienen código compilado en C++ (y cuyos archivos generalmente tienen la extensión `.node`), debe agregar entradas a su lista `external`. Actualmente, los módulos nativos utilizados en el rastreador de Node.js residen dentro de paquetes con el prefijo `@datadog`. Esto también requerirá que incluya un directorio `node_modules/` junto a su aplicación empaquetada. No necesita incluir todo su directorio `node_modules/`, ya que contendría muchos paquetes superfluos que deberían estar contenidos en su paquete.

Para generar un directorio `node_modules/` más pequeño con solo los módulos nativos requeridos (y sus dependencias), primero puede determinar las versiones de los paquetes que necesita, luego crear un directorio temporal para instalarlos y copiar el directorio `node_modules/` resultante desde allí. Por ejemplo:

```sh
cd path/to/project
npm ls @datadog/native-metrics
# dd-trace@5.4.3-pre ./dd-trace-js
# └── @datadog/native-metrics@2.0.0
$ npm ls @datadog/pprof
# dd-trace@5.4.3-pre ./dd-trace-js
# └── @datadog/pprof@5.0.0
mkdir temp && cd temp
npm init -y
npm install @datadog/native-metrics@2.0.0 @datadog/pprof@5.0.0
cp -R ./node_modules path/to/bundle
```

**Nota**: En el caso de Next.js, el `path/to/bundle` suele ser el directorio `.next/standalone` de su aplicación.

En esta etapa, debería poder implementar su paquete (que es el código de su aplicación y la mayoría de sus dependencias) con el directorio `node_modules/`, que contiene los módulos nativos y sus dependencias.

## Seguimiento de Bun {#bun-tracing}

<div class="alert alert-danger"><strong>Experimental:</strong> El seguimiento automático en Bun es opcional. Las instrucciones de configuración y la cobertura de dependencias podrían cambiar entre versiones. Pruebe el seguimiento con las dependencias de su aplicación antes de implementar en producción.</div>

`dd-trace` proporciona precargas de Bun que instrumentan las dependencias compatibles cargadas con `import` (módulos ES) o `require()` (CommonJS). El seguimiento automático requiere Bun 1.5.0 o posterior y una de las siguientes versiones de `dd-trace`:

- **5.x**: 5.143.0 o posterior
- **6.x**: 6.32.0 o posterior

Después de [instalar y configurar el Datadog Agent][13], instale `dd-trace`:

```shell
bun add dd-trace
```

Elija **una** precarga. Reemplace `app.js` con el punto de entrada de su aplicación en los siguientes comandos.

Utilice `dd-trace/bun` para inicializar el rastreador antes de que se ejecute su aplicación. Elija esta precarga si su punto de entrada utiliza importaciones estáticas. Si su aplicación también llama a `require('dd-trace').init()`, mueva sus configuraciones a [variables de entorno][4] y elimine la llamada:

```shell
bun --preload dd-trace/bun app.js
```

Utilice `dd-trace/bun/register` solo si su aplicación inicializa el rastreador antes de cargar cualquier dependencia que desee rastrear. Esta precarga registra la instrumentación y deja la llamada `require('dd-trace').init()` a su aplicación:

```shell
bun --preload dd-trace/bun/register app.js
```

En lugar de pasar `--preload` en cada inicio, agregue la precarga elegida a `bunfig.toml` en la raíz de su proyecto. Inclúyala antes que cualquier otra precarga. Por ejemplo:

```toml
preload = ["dd-trace/bun"]
```

### Limitaciones de la instrumentación de Bun {#bun-instrumentation-limitations}

- Las precargas de Bun instrumentan los paquetes compatibles en `node_modules`. No instrumentan automáticamente los archivos de la aplicación, como los controladores de AWS Lambda.
- Si otro complemento de Bun necesita transformar la misma dependencia, excluya esa dependencia de la instrumentación de Datadog. Por ejemplo, establezca `DD_TRACE_DISABLED_INSTRUMENTATIONS=pino` para Pino. Establecer `DD_TRACE_ENABLED=false` por sí solo no evita que la precarga transforme la dependencia.
- Para los módulos ES instrumentados, `import.meta.url` podría incluir `?dd-trace-bun-original`. Si importa un archivo instrumentado como texto, su contenido podría diferir del código fuente original.

## Configuración {#configuration}

Si es necesario, configure el SDK para enviar datos de telemetría de rendimiento de la aplicación según lo requiera, incluyendo la configuración de Unified Service Tagging. Lea [Configuración de la biblioteca][4] para obtener detalles.

Lea [configuración del rastreador][3] para obtener una lista de opciones de inicialización.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/compatibility_requirements/nodejs
[2]: https://app.datadoghq.com/apm/service-setup
[3]: https://datadog.github.io/dd-trace-js/#tracer-settings
[4]: /es/tracing/trace_collection/library_config/nodejs/
[5]: https://github.com/DataDog/dd-trace-js/blob/master/MIGRATING.md
[6]: /es/tracing/trace_collection/compatibility/nodejs/#complex-framework-usage
[11]: /es/tracing/trace_collection/library_injection_local/
[13]: /es/tracing/trace_collection/dd_libraries/#install-and-configure-the-agent
[14]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=dd_api&prog_lang=node_js
[15]: /es/tracing/live_debugger/?prog_lang=node_js