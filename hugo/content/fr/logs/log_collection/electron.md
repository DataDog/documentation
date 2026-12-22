---
description: Collectez les logs des processus de rendu de vos applications Electron.
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: Code source
  text: Code source pour electron-sdk
- link: /real_user_monitoring/application_monitoring/electron/
  tag: Documentation
  text: Surveillance Electron
- link: logs/explorer
  tag: Documentation
  text: Apprendre à explorer vos logs
title: Log Collection Electron
---
## Présentation {#overview}

Envoyez des logs à Datadog depuis les processus de rendu de vos applications Electron. Les processus de rendu utilisent le SDK Browser Logs, et le [SDK Electron][1] dans le processus principal téléverse leurs logs.

<div class="alert alert-info">La fonctionnalité Log Collection n'est disponible que dans les processus de rendu. Elle n'est pas prise en charge dans le processus principal.</div>

## Configuration {#setup}

1. Configurez le SDK Electron dans le processus principal en suivant les [instructions de configuration d'Electron][2]. Les logs ne transitent par le processus principal que pour les processus de rendu répertoriés dans [`allowedRendererHosts`][3].

2. Installez `@datadog/browser-logs` dans votre bundle de rendu :

   {{< tabs >}}
   {{% tab "npm" %}}

   ```shell
   npm install @datadog/browser-logs
   ```

   {{% /tab %}}
   {{% tab "Yarn" %}}

   ```shell
   yarn add @datadog/browser-logs
   ```

   {{% /tab %}}
   {{< /tabs >}}

3. Initialisez le SDK Browser Logs dans chaque page de rendu qui collecte des logs :

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   Le SDK Browser Logs détecte le SDK Electron et envoie ses logs au processus principal, qui les téléverse.

4. Envoyez des logs avec l'API de journalisation du SDK Browser Logs. Pour les journaliseurs, les niveaux, le contexte et d'autres options, consultez [Browser Log Collection][4].

## Échantillonnage {#sampling}

Définissez l'échantillonnage des logs des processus de rendu avec `logsSampleRate` dans l'appel `init` du processus principal. La valeur par défaut est `100`, et l'échantillonnage s'applique indépendamment à chaque log :

```typescript
await init({
  // ...
  logsSampleRate: 25, // forwards 25% of renderer logs
});
```

`logsSampleRate` est distinct du `sessionSampleRate` RUM. Pour les processus de rendu qui envoient des logs via le processus principal, le SDK Browser Logs ignore son propre `sessionSampleRate`. Seul `logsSampleRate` dans l'appel `init` du processus principal s'applique.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /fr/real_user_monitoring/setup/install/?platform=electron
[3]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /fr/logs/log_collection/javascript/