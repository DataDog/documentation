<!--
This partial contains setup instructions for the Electron SDK.
-->

Instrumente sus aplicaciones Electron para [Real User Monitoring (RUM)][setup-overview-1] con el SDK de Electron.

- El SDK de Electron monitorea el proceso principal. Utiliza `dd-trace-js` para recopilar trazas y envía los datos desde el proceso principal a Datadog.
- El Browser SDK monitorea los procesos de renderizado. Reenvía sus eventos al proceso principal, el cual los carga a Datadog.

[setup-overview-1]: /real_user_monitoring/

## Requisitos previos {% #prerequisites %}

Antes de comenzar, necesita:

- Una cuenta de Datadog con RUM habilitado
- Electron 39 o posterior, en Linux, macOS o Windows

## Instale el SDK {% #install-the-sdk %}

Agregue `@datadog/electron-sdk` a su aplicación:

{% tabs %}
{% tab label="npm" %}

```shell
npm install @datadog/electron-sdk
```

{% /tab %}
{% tab label="Yarn" %}

```shell
yarn add @datadog/electron-sdk
```

{% /tab %}
{% /tabs %}

## Inicialice el SDK en el proceso principal {% #initialize-the-sdk-in-the-main-process %}

1. Importe `@datadog/electron-sdk/instrument` antes de importar `electron`. Esta importación instrumenta las API de Electron que el SDK necesita.
2. Llame a `init` una vez por inicio con su configuración, y espere a que termine antes de crear cualquier ventana del navegador.

El ejemplo asume un proceso principal de módulo ES, el cual admite `await` de nivel superior. De lo contrario, envuelva el código en una función asíncrona.

```typescript
// src/main.ts
import '@datadog/electron-sdk/instrument';
import { app, BrowserWindow } from 'electron';
import { init } from '@datadog/electron-sdk';

await init({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: '{% region-param key="dd_site" /%}',
  service: '<SERVICE_NAME>',
  env: '<ENV_NAME>', // optional
  version: '1.0.0', // optional
  allowedRendererHosts: ['*'], // restrict to specific hostnames in production
});

await app.whenReady();

const mainWindow = new BrowserWindow({ width: 1200, height: 800 });
```

Reemplace los marcadores de posición con los valores de su aplicación y establezca `allowedRendererHosts` en los nombres de servidor de las páginas de renderizado que tienen permitido informar a través del proceso principal. Para conocer los valores admitidos, consulte [Servidores de renderizado permitidos][setup-init-1].

{% alert level="info" %}
Las ventanas abiertas antes de que `init` se complete no se rastrean hasta que las recargue. Estas ventanas no envían datos, incluidas las interacciones que mantienen la sesión activa. Si los usuarios finales interactúan solo con dichas ventanas, la sesión caduca después de 15 minutos de inactividad y no se inicia ninguna sesión nueva.
{% /alert %}

Para esperar el consentimiento del usuario final, no difiera `init`. Llámelo al inicio con `trackingConsent: 'pending'` en su lugar. Consulte [Configurar consentimiento de seguimiento][setup-init-2].

[setup-init-1]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[setup-init-2]: #set-tracking-consent

## Configure los procesos de renderizado {% #set-up-renderer-processes %}

El Browser SDK monitorea los procesos de renderizado.

1. Siga las instrucciones de [configuración del Browser SDK][setup-renderer-1] en las páginas cargadas por sus procesos de renderizado.
2. En la llamada `init` del proceso principal, enumere los servidores de renderizado que informan a través del proceso principal en `allowedRendererHosts`. Los renderizadores cuyo servidor no figure en la lista no informan a través del proceso principal.

{% alert level="info" %}
Las opciones de muestreo, Session Replay y generación de perfiles se establecen en la llamada `init` del proceso principal, y el proceso principal administra las sesiones. Los valores establecidos en el renderizador para estas opciones, incluido `sessionPersistence`, se ignoran.
{% /alert %}

Para obtener detalles sobre `allowedRendererHosts`, consulte [Servidores de renderizado permitidos][setup-renderer-2].

[setup-renderer-1]: /real_user_monitoring/setup/install/?platform=browser
[setup-renderer-2]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts

## Configure su empaquetador {% #configure-your-bundler %}

El SDK debe cargarse antes que Electron. Agregue el complemento de Datadog para su empaquetador a la configuración del empaquetador del proceso principal para que se respete este orden.

De forma predeterminada, los complementos no copian el SDK ni `dd-trace-js` en la salida de compilación. Su empaquetador de aplicaciones debe incluir `@datadog/electron-sdk` y sus dependencias de tiempo de ejecución, así que mantenga `@datadog/electron-sdk` en las `dependencies` de producción de su aplicación.

### Electron Forge {% #electron-forge %}

Los complementos de Forge para Vite y Webpack solo empaquetan el directorio `.vite` o `.webpack`. Agregue una función `ignore` a `packagerConfig` en `forge.config.ts` que también conserve el directorio raíz `node_modules`, para que Forge empaquete sus dependencias de producción.

{% tabs %}
{% tab label="Forge con Vite" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.vite|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

Luego, agregue el complemento de Datadog para Vite a la configuración de Vite del proceso principal:

```typescript
// vite.main.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Forge con Webpack" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.webpack|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

Luego, agregue el complemento de Datadog para Webpack a la configuración de Webpack del proceso principal:

```typescript
// webpack.main.config.ts
import { DatadogWebpackPlugin } from '@datadog/electron-sdk/webpack-plugin';

export const mainConfig = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% /tabs %}

Utilice un diseño de administrador de paquetes que Forge admita. Por ejemplo, utilice pnpm con un directorio `node_modules` con dependencias elevadas, o Yarn 2 y versiones posteriores con el enlazador `node-modules`. Consulte la [documentación de Electron Forge][setup-bundler-1].

### Otros agrupadores y herramientas de empaquetado {% #other-bundlers-and-packagers %}

De forma predeterminada, electron-builder y Electron Forge sin complementos empaquetan las dependencias de producción. Agregue el complemento para su empaquetador a la configuración del empaquetador del proceso principal:

{% tabs %}
{% tab label="Vite" %}

Utilice el complemento de Vite, incluso con electron-vite y Vite independiente:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { DatadogWebpackPlugin } = require('@datadog/electron-sdk/webpack-plugin');

module.exports = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% tab label="esbuild" %}

```typescript
// esbuild.config.ts
import { datadogEsbuildPlugin } from '@datadog/electron-sdk/esbuild-plugin';

await esbuild.build({
  plugins: [datadogEsbuildPlugin()],
});
```

{% /tab %}
{% /tabs %}

Si su herramienta de empaquetado no puede incluir dependencias externas, pase `{ copyRuntimeDependencies: true }` al complemento como alternativa. El complemento luego copia el SDK, `dd-trace-js` y sus dependencias de tiempo de ejecución en la salida de la compilación de la mejor manera posible.

[setup-bundler-1]: https://www.electronforge.io/cli#usage

## Establezca el consentimiento de seguimiento {% #set-tracking-consent %}

Para recopilar datos solo después de que el usuario final otorgue su consentimiento, por ejemplo, para cumplir con el GDPR o la CCPA, inicialice el SDK con el consentimiento conocido al inicio y luego actualícelo cuando el usuario final responda:

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

El SDK no restaura el consentimiento en el siguiente inicio, así que páselo en cada inicio. Establezca el consentimiento en el proceso principal. Para conocer los valores posibles y sus efectos, consulte [Consentimiento de seguimiento][setup-consent-1].

[setup-consent-1]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
