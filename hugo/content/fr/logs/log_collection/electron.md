---
description: Collectez les logs des processus principal et de rendu de vos applications
  Electron.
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
title: Electron Log Collection
---
## Présentation {#overview}

Envoyez des logs à Datadog depuis les processus principal et de rendu de vos applications Electron. Le processus principal utilise l'enregistreur du [Electron SDK][1] et les processus de rendu utilisent le SDK Browser Logs. Le SDK Electron téléverse les logs du processus principal et relaie les logs des processus de rendu autorisés.

## Configuration {#setup}

Configurez le SDK Electron dans le processus principal en suivant les [instructions de configuration d'Electron][2].

### Envoyez les logs depuis le processus principal {#send-logs-from-the-main-process}

Utilisez l'enregistreur du SDK Electron après que `init()` renvoie `true`. Le SDK ignore les appels de journalisation avant la réussite de l'initialisation, notamment si `init()` renvoie `false` ou si la promesse est rejetée. Il affiche un seul avertissement dans la console du processus principal.

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

L'enregistreur fournit `ok`, `debug`, `info`, `notice`, `warn`, `error`, `critical`, `alert` et `emerg`. Passez une erreur comme troisième argument pour inclure sa trace de pile. Pour définir le niveau dynamiquement, utilisez `logger.log(message, context, status, error)`.

Les logs du processus principal apparaissent dans le Log Explorer avec `source:electron`, y compris les logs collectés en dehors d'une session RUM suivie.

### Envoyez les logs des processus de rendu {#send-logs-from-renderer-processes}

Les logs des processus de rendu passent par le processus principal uniquement pour les hôtes qui correspondent à [`allowedRendererHosts`][3]. Les processus de rendu qui ne figurent pas dans la liste envoient les logs directement à Datadog si vous configurez le SDK Browser Logs pour une utilisation autonome. Ces logs utilisent les paramètres du SDK Browser Logs, y compris l'échantillonnage et `beforeSend`.

1. Installez `@datadog/browser-logs` dans votre bundle de rendu :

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

2. Initialisez le SDK Browser Logs dans chaque page de rendu qui collecte des logs :

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   Dans les processus de rendu autorisés, le SDK Browser Logs détecte le SDK Electron et envoie ses logs au processus principal pour qu'ils soient téléversés. Ces logs apparaissent dans le Log Explorer avec `source:browser`.

3. Envoyez des logs avec l'API de l'enregistreur du SDK Browser Logs. Pour les enregistreurs, les niveaux, le contexte et d'autres options, consultez [Browser Log Collection][4].

## Échantillonnage {#sampling}

Définissez `logsSampleRate` dans l'appel `init` du processus principal pour échantillonner les logs du processus principal et les logs de rendu qui passent par le processus principal. Il est défini par défaut sur `100` et s'applique indépendamment à chaque log :

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate` est distinct du `sessionSampleRate` RUM. Pour les processus de rendu qui envoient des logs via le processus principal, le SDK Browser Logs ignore son propre `sessionSampleRate`. Seul `logsSampleRate` dans l'appel `init` du processus principal s'applique.

## Filtrer et nettoyer les logs {#filter-and-scrub-logs}

Utilisez `beforeSendLog` dans l'appel `init()` du processus principal pour modifier ou supprimer des logs avant que le SDK ne les envoie à Datadog. Le SDK exécute le rappel de manière synchrone dans le processus principal après avoir enrichi chaque log qui réussit les vérifications d'échantillonnage et de consentement. Il reçoit le log et un objet contenant le `source` du log, qui vaut `'main'` ou `'renderer'`. Retournez `false` pour supprimer le log. Sinon, le SDK le conserve.

L'exemple suivant supprime les logs internes des processus de rendu et occulte les jetons.

```typescript
await init({
  // ...
  beforeSendLog: (log, { source }) => {
    if (source === 'renderer' && log.internal === true) return false;
    delete log.access_token;
    if (typeof log.message === 'string') {
      log.message = log.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    return true;
  },
});
```

- Vous pouvez modifier `message`, `error.message`, `error.stack`, `error.causes[].message`, `error.causes[].stack`, `http.url`, `view.name`, `view.url`, `view.referrer` et `execution_context.name`. Utilisez une chaîne vide pour effacer un champ de chaîne pris en charge.
- Vous pouvez ajouter, modifier ou supprimer des attributs personnalisés de premier niveau. Utilisez `delete` pour supprimer les propriétés personnalisées imbriquées dans `account`, `error`, `execution_context`, `http`, `logger`, `session`, `user_action`, `usr` et `view`.
- Pour les tableaux figurant dans les champs du SDK, le SDK conserve leurs éléments et leur ordre. Vous pouvez supprimer des propriétés personnalisées d'éléments existants. Seuls les messages et les piles sont modifiables dans `error.causes`. Toutes les propriétés des éléments dans `error.wasm_modules` sont protégées.
- Le SDK ignore les modifications apportées aux horodatages, à la gravité, au service, à la version, à la source, aux balises, à l'identité de l'utilisateur et du compte, ainsi qu'aux ID de corrélation tels que les ID d'application, de session, de vue, de contexte d'exécution et de trace.

Si le rappel génère une erreur, le SDK affiche l'erreur dans la console du processus principal. Il conserve le log avec toutes les modifications prises en charge effectuées avant l'erreur.

Pour les logs de rendu qui passent par le processus principal, le [rappel Browser Logs `beforeSend`][5] s'exécute avant `beforeSendLog` lorsqu'il est configuré.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /fr/real_user_monitoring/setup/install/?platform=electron
[3]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /fr/logs/log_collection/javascript/
[5]: /fr/logs/log_collection/javascript/#scrub-sensitive-data-from-your-browser-logs