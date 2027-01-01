---
title: Tracing Node.js Applications
aliases:
    - /tracing/nodejs/
    - /tracing/languages/nodejs/
    - /tracing/languages/javascript/
    - /tracing/setup/javascript/
    - /agent/apm/nodejs/
    - /tracing/setup/nodejs
    - /tracing/setup_overview/nodejs
    - /tracing/setup_overview/setup/nodejs
    - /tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs
code_lang: nodejs
type: multi-code-lang
code_lang_weight: 30
further_reading:
    - link: 'https://datadog.github.io/dd-trace-js'
      tag: 'Documentation'
      text: 'API documentation'
    - link: 'tracing/glossary/'
      tag: 'Documentation'
      text: 'Explore your services, resources and traces'
    - link: 'tracing/'
      tag: 'Documentation'
      text: 'Advanced Usage'
    - link: "https://learn.datadoghq.com/courses/configure-manage-apm-sdk"
      tag: "Learning Center"
      text: "Configure and manage the APM SDK for your applications"
    - link: 'https://github.com/DataDog/dd-trace-js'
      tag: "Source Code"
      text: 'Source code'
---
## Compatibility requirements

The latest Node.js Tracer supports Node.js versions `>=18`. For a full list of Datadog's Node.js version and framework support (including legacy and maintenance versions), see the [Compatibility Requirements][1] page.

If you run your application on Bun, see the [Bun tracing](#bun-tracing) section.

## Getting started

<div class="alert alert-tip">Datadog recommends <a href="/tracing/trace_collection/single-step-apm/">Single Step Instrumentation</a> (SSI), which installs the Node.js SDK and manages its version from your Datadog Agent configuration, without changes to your application code. Use the manual setup on this page if <a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI doesn't support your environment</a> or you need to manage the SDK in your application code.</div>

Before you begin, make sure you've already [installed and configured the Agent][13]. Then, complete the following steps to add the Datadog SDK to your Node.js application to instrument it.

### Install the Datadog SDK

To install the Datadog SDK using npm for Node.js 18+, run:

  ```shell
  npm install dd-trace
  ```
To install the Datadog SDK (version 4.x of `dd-trace`) for end-of-life Node.js version 16, run:
  ```shell
  npm install dd-trace@latest-node16
  ```
For more information on Datadog's distribution tags and Node.js runtime version support, see the [Compatibility Requirements][1] page.
If you are upgrading from a previous major version of the library (0.x, 1.x, 2.x, 3.x or 4.x) to another major version, read the [Migration Guide][5] to assess any breaking changes.

<div class="alert alert-info">In Serverless environments or when using Single-Step Instrumentation, the library is already pre-installed, so you don't need to add it as a dependency. Instead, add it as a dev dependency to get tracing locally:
  <div class="highlight code-snippet js-appended-copy-btn">
    <pre tabindex="0" class="chroma">
      <code class="language-shell" data-lang="shell"><span class="line"><span class="cl">npm install dd-trace -D <span class="c1"># instead of `npm install dd-trace`</span></span></span></code>
    </pre>
    <div class="code-button-wrapper position-absolute">
      <button class="btn text-primary js-copy-button">Copy</button>
    </div>
  </div>
</div>

### Install the Datadog public API (optional)

This step is only required when doing custom instrumentation in Serverless or with Single-Step Instrumentation. For other custom instrumentation use cases, it's optional. For information on when to use the Datadog public API, see [Custom Instrumentation using the Datadog API][14].

  ```shell
  npm install dd-trace-api
  ```

You can then import `dd-trace-api` instead of `dd-trace` in any code doing custom instrumentation.

### Import and initialize the tracer

Import and initialize the tracer either in code or with command line arguments. The Node.js SDK needs to be imported and initialized **before** any other module.

<div class="alert alert-info">With frameworks like <strong>Next.js</strong> and <strong>Nest.js</strong> you must either provide an environment variable or add an additional Node.js flag. See <a href="/tracing/trace_collection/compatibility/nodejs/#complex-framework-usage">Complex framework usage</a> for more information.</div>

After you have completed setup, if you are not receiving complete traces, including missing URL routes for web requests, or disconnected or missing spans, **confirm the SDK has been imported and initialized correctly**. The SDK being initialized first is necessary for the SDK to properly patch all of the required libraries for automatic instrumentation.

When using a transpiler such as TypeScript, Webpack, Babel, or others, import and initialize the SDK in an external file and then import that file as a whole when building your application.

#### Add the SDK with command line arguments

Use the `--require` option to Node.js to load and initialize the SDK in one step.

```sh
node --require dd-trace/init app.js
```

The above approach requires using environment variables for all configuration of the SDK. If you need to use a programmatic configuration, initialize `dd-trace` in a dedicated file and require that instead:

```sh
node --require ./dd-trace.js app.js
```

The file should contain this:

```js
// ./dd-trace.js
require('dd-trace').init({
  // programmatic config
})
```

For cases where it's not possible to control the CLI arguments, you can use an environment variable instead:

<div class="alert alert-info"><code>DD_TRACE_ENABLED</code> is <code>true</code> by default, which means some instrumentation occurs at import time, before initialization. To fully disable instrumentation, you can do one of the following:
  <ul>
    <li>Import the module conditionally</li>
    <li>Set <code>DD_TRACE_ENABLED=false</code> (if, for example, static or top-level ESM imports prevent conditional loading)</li>
  <ul>
</div>

#### ESM applications only: Import the loader

ECMAScript Modules (ESM) applications require an _additional_ command line argument. Add this argument regardless of how the SDK is otherwise imported and initialized:

- **Node.js < v20.6:** `--loader dd-trace/loader-hook.mjs`
- **Node.js >= v20.6:** `--import dd-trace/register.js`

For example, in Node.js 22, if initializing the SDK using option one from above, you would start it like this:

```sh
node --import dd-trace/register.js app.js
```

This can also be combined with the `--require dd-trace/init` command line argument:

```sh
node --import dd-trace/register.js --require dd-trace/init app.js
```

A shorthand exists to combine both command line arguments in Node.js v20.6 and above:

```sh
node --import dd-trace/initialize.mjs app.js
```

### Bundling

`dd-trace` works by intercepting `require()` calls that a Node.js application makes when loading modules. This includes modules that are built-in to Node.js, like the `fs` module for accessing the filesystem, as well as modules installed from the NPM registry, like the `pg` database module.

Bundlers crawl all of the `require()` calls that an application makes to files on disk. It replaces the `require()` calls with custom code and combines all of the resulting JavaScript into one "bundled" file. When a built-in module is loaded, such as `require('fs')`, that call can then remain the same in the resulting bundle.

APM tools like `dd-trace` stop working at this point. They can continue to intercept the calls for built-in modules but don't intercept calls to third party libraries. This means that when you bundle a `dd-trace` app with a bundler it is likely to capture information about disk access (through `fs`) and outbound HTTP requests (through `http`), but omit calls to third party libraries. For example:
- Extracting incoming request route information for the `express` framework.
- Showing which query is run for the `mysql` database client.

A common workaround is to treat all third party modules that the APM needs to instrument as being "external" to the bundler. With this setting the instrumented modules remain on disk and continue to be loaded with `require()` while the non-instrumented modules are bundled. However, this results in a build with many extraneous files and starts to defeat the purpose of bundling.

Datadog recommends you have custom-built bundler plugins. These plugins are able to instruct the bundler on how to behave, inject intermediary code and intercept the "translated" `require()` calls. As a result, more packages are included in the bundled JavaScript file.

**Note**: Some applications can have 100% of modules bundled, however native modules still need to remain external to the bundle.

#### Bundling with esbuild

This library provides esbuild support in the form of an esbuild plugin, and requires at least Node.js v16.17 or v18.7. To use the plugin, make sure you have `dd-trace@3+` installed, and then require the `dd-trace/esbuild` module when building your bundle.

Here's an example of how one might use `dd-trace` with esbuild:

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

#### Bundling with Webpack

This library provides experimental Webpack support in the form of a Webpack plugin. To use the plugin, make sure you have `dd-trace@5.94.0+` installed, and then require the `dd-trace/webpack` module when building your bundle.

The following example shows how to use `dd-trace` with Webpack:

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

#### Bundling with Next.js

##### Webpack

If you are using Next.js to bundle your application, add a declaration
similar to the one for Webpack inside your `next.config.js` configuration file:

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

##### Turbopack

For Next.js 15.5 or later applications that use Turbopack, wrap your existing configuration:

```javascript
const { withDatadogTurbopack } = require('dd-trace/next')

const nextConfig = { reactStrictMode: true }

module.exports = withDatadogTurbopack(nextConfig)
```

Preload `dd-trace/init` before the application loads. The wrapper instruments CommonJS dependencies and supported
source-rewrite targets in Node.js bundles.

The wrapper does not instrument client or edge bundles. It also excludes generic ESM export replacement, linked
workspaces, Prisma clients outside `node_modules`, and Yarn Plug'n'Play packages.

#### Unsupported Datadog features

The following feature is turned off by default in the Node.js tracer and can't be used if `dd-trace` is bundled into your application:

- APM: [Live Debugger][15]

#### General bundling remarks

**Note**: Due to the usage of native modules in the SDK, which are compiled C++ code, (usually ending with a `.node` file extension), you need to add entries to your `external` list. Currently native modules used in the Node.js tracer live inside of `@datadog` prefixed packages. This will also require that you ship a `node_modules/` directory alongside your bundled application. You don't need to ship your entire `node_modules/` directory as it would contain many superfluous packages that should be contained in your bundle.

To generate a smaller `node_modules/` directory with only the required native modules, (and their dependencies) you can first determine the versions of packages that you need, then create a temporary directory to install them into, and copy the resulting `node_modules/` directory from it. For example:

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

**Note**: In case of Next.js the `path/to/bundle` is usually the `.next/standalone` directory of your app.

At this stage you should be able to deploy your bundle, (which is your application code and most of your dependencies), with the `node_modules/` directory, which contains the native modules and their dependencies.

## Bun tracing

<div class="alert alert-danger"><strong>Experimental:</strong> Automatic tracing on Bun is opt-in. Setup instructions and dependency coverage might change between releases. Test tracing with your application's dependencies before deploying to production.</div>

`dd-trace` provides Bun preloads that instrument supported dependencies loaded with `import` (ES modules) or `require()` (CommonJS). Automatic tracing requires Bun 1.5.0 or later and one of the following `dd-trace` versions:

- **5.x**: 5.143.0 or later
- **6.x**: 6.32.0 or later

After you [install and configure the Datadog Agent][13], install `dd-trace`:

```shell
bun add dd-trace
```

Choose **one** preload. Replace `app.js` with your application's entry point in the following commands.

Use `dd-trace/bun` to initialize the tracer before your application runs. Choose this preload if your entry point uses static imports. If your application also calls `require('dd-trace').init()`, move its settings to [environment variables][4] and remove the call:

```shell
bun --preload dd-trace/bun app.js
```

Use `dd-trace/bun/register` only if your application initializes the tracer before loading any dependencies you want to trace. This preload registers instrumentation and leaves the `require('dd-trace').init()` call to your application:

```shell
bun --preload dd-trace/bun/register app.js
```

Instead of passing `--preload` on each start, add your chosen preload to `bunfig.toml` in your project root. List it before any other preloads. For example:

```toml
preload = ["dd-trace/bun"]
```

### Bun instrumentation limitations

- The Bun preloads instrument supported packages in `node_modules`. They don't automatically instrument application files, such as AWS Lambda handlers.
- If another Bun plugin needs to transform the same dependency, exclude that dependency from Datadog instrumentation. For example, set `DD_TRACE_DISABLED_INSTRUMENTATIONS=pino` for Pino. Setting `DD_TRACE_ENABLED=false` alone doesn't prevent the preload from transforming the dependency.
- For instrumented ES modules, `import.meta.url` might include `?dd-trace-bun-original`. If you import an instrumented file as text, its contents might differ from the original source.

## Configuration

If needed, configure the SDK to send application performance telemetry data as you require, including setting up Unified Service Tagging. Read [Library Configuration][4] for details.

Read [tracer settings][3] for a list of initialization options.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/compatibility_requirements/nodejs
[2]: https://app.datadoghq.com/apm/service-setup
[3]: https://datadog.github.io/dd-trace-js/#tracer-settings
[4]: /tracing/trace_collection/library_config/nodejs/
[5]: https://github.com/DataDog/dd-trace-js/blob/master/MIGRATING.md
[6]: /tracing/trace_collection/compatibility/nodejs/#complex-framework-usage
[11]: /tracing/trace_collection/library_injection_local/
[13]: /tracing/trace_collection/dd_libraries/#install-and-configure-the-agent
[14]: /tracing/trace_collection/custom_instrumentation/server-side/?api_type=dd_api&prog_lang=node_js
[15]: /tracing/live_debugger/?prog_lang=node_js
