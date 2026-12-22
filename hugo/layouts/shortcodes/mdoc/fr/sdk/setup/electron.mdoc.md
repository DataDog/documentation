<!--
This partial contains setup instructions for the Electron SDK.
-->

Instrumentez vos applications Electron pour le [Real User Monitoring (RUM)][setup-overview-1] avec le SDK Electron.

- Le SDK Electron surveille le processus principal. Il utilise `dd-trace-js` pour collecter les traces et envoie les données du processus principal vers Datadog.
- Le SDK Browser surveille les processus de rendu. Il transmet ses événements au processus principal, qui les téléverse vers Datadog.

[setup-overview-1]: /real_user_monitoring/

## Prérequis {% #prerequisites %}

Avant de commencer, vous avez besoin de :

- Un compte Datadog avec RUM activé
- Electron 39 ou version ultérieure, sur Linux, macOS ou Windows

## Installer le SDK {% #install-the-sdk %}

Ajoutez `@datadog/electron-sdk` à votre application :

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

## Initialiser le SDK dans le processus principal {% #initialize-the-sdk-in-the-main-process %}

1. Importez `@datadog/electron-sdk/instrument` avant d'importer `electron`. Cet import instrumente les API Electron dont le SDK a besoin.
2. Appelez `init` une fois par lancement avec votre configuration, et attendez la fin de l'opération avant de créer une fenêtre de navigateur.

L'exemple suppose que le processus principal utilise des modules ES, qui prennent en charge `await` au niveau supérieur. Sinon, enveloppez le code dans une fonction asynchrone.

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

Remplacez les espaces réservés par les valeurs de votre application et définissez `allowedRendererHosts` sur les noms de host des pages de rendu autorisées à envoyer des données via le processus principal. Pour les valeurs prises en charge, consultez [Hosts de rendu autorisés][setup-init-1].

{% alert level="info" %}
Les fenêtres ouvertes avant que `init` ne soit terminé ne sont pas suivies tant que vous ne les rechargez pas. Ces fenêtres n'envoient aucune donnée, y compris les interactions qui maintiennent la session active. Si les utilisateurs finaux interagissent uniquement avec ces fenêtres, la session expire après 15 minutes d'inactivité et aucune nouvelle session ne démarre.
{% /alert %}

Pour attendre le consentement de l'utilisateur final, ne retardez pas l'appel à `init`. Appelez-le au démarrage avec `trackingConsent: 'pending'` à la place. Voir [Définir le consentement au suivi][setup-init-2].

[setup-init-1]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[setup-init-2]: #set-tracking-consent

## Configurer les processus de rendu {% #set-up-renderer-processes %}

Les processus de rendu sont surveillés par le SDK Browser.

1. Suivez la [configuration du SDK Browser][setup-renderer-1] dans les pages chargées par vos processus de rendu.
2. Dans l'appel `init` du processus principal, listez les hosts de rendu qui communiquent via le processus principal dans `allowedRendererHosts`. Les processus de rendu dont le host n'est pas listé ne communiquent pas via le processus principal.

{% alert level="info" %}
Les options d'échantillonnage, de Session Replay et de profilage sont définies dans l'appel `init` du processus principal, et le processus principal gère les sessions. Les valeurs définies dans le processus de rendu pour ces options, y compris `sessionPersistence`, sont ignorées.
{% /alert %}

Pour plus de détails sur `allowedRendererHosts`, consultez [Hosts de rendu autorisés][setup-renderer-2].

[setup-renderer-1]: /real_user_monitoring/setup/install/?platform=browser
[setup-renderer-2]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts

## Configurer votre bundler {% #configure-your-bundler %}

Le SDK doit se charger avant Electron. Ajoutez le plugin Datadog pour votre bundler à la configuration du bundler du processus principal afin que cet ordre soit respecté.

Par défaut, les plugins ne copient pas le SDK ou `dd-trace-js` dans la sortie de build. Votre packager d'application doit inclure `@datadog/electron-sdk` et ses dépendances d'exécution, donc conservez `@datadog/electron-sdk` dans le `dependencies` de production de votre application.

### Electron Forge {% #electron-forge %}

Les plugins Forge Vite et Webpack n'incluent dans le paquet que le répertoire `.vite` ou `.webpack`. Ajoutez une fonction `ignore` à `packagerConfig` dans `forge.config.ts` qui conserve également le répertoire racine `node_modules`, afin que Forge inclue vos dépendances de production dans le paquet.

{% tabs %}
{% tab label="Forge avec Vite" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.vite|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

Ajoutez ensuite le plugin Datadog Vite à la configuration Vite du processus principal :

```typescript
// vite.main.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Forge avec Webpack" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.webpack|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

Ajoutez ensuite le plugin Datadog Webpack à la configuration Webpack du processus principal :

```typescript
// webpack.main.config.ts
import { DatadogWebpackPlugin } from '@datadog/electron-sdk/webpack-plugin';

export const mainConfig = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% /tabs %}

Utilisez une structure de gestionnaire de paquets prise en charge par Forge. Par exemple, utilisez pnpm avec un répertoire `node_modules` dont les dépendances sont remontées à la racine, ou Yarn 2 et versions ultérieures avec le mécanisme de liaison `node-modules`. Consultez la [documentation d'Electron Forge][setup-bundler-1].

### Autres bundlers et outils de packaging {% #other-bundlers-and-packagers %}

Par défaut, electron-builder et Electron Forge standard empaquettent les dépendances de production. Ajoutez le plugin de votre bundler à la configuration du bundler du processus principal :

{% tabs %}
{% tab label="Vite" %}

Utilisez le plugin Vite, y compris avec electron-vite et Vite autonome :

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

Si votre outil de packaging ne peut pas inclure les dépendances externes, transmettez `{ copyRuntimeDependencies: true }` au plugin comme solution de secours. Le plugin copie ensuite le SDK, `dd-trace-js` et leurs dépendances d'exécution dans la sortie de build, dans la mesure du possible.

[setup-bundler-1]: https://www.electronforge.io/cli#usage

## Définir le consentement au suivi {% #set-tracking-consent %}

Pour collecter des données uniquement après le consentement de l'utilisateur final, par exemple pour se conformer au RGPD ou au CCPA, initialisez le SDK avec le consentement connu au démarrage, puis mettez-le à jour lorsque l'utilisateur final répond :

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

Le SDK ne restaure pas le consentement au lancement suivant, vous devez donc le transmettre à chaque lancement. Définissez le consentement dans le processus principal. Pour les valeurs possibles et leurs effets, consultez [Consentement au suivi][setup-consent-1].

[setup-consent-1]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
