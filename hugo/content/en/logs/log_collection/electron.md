---
title: Electron Log Collection
description: Collect logs from the main and renderer processes of your Electron applications.
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: "Source Code"
  text: Source code for electron-sdk
- link: /real_user_monitoring/application_monitoring/electron/
  tag: Documentation
  text: Electron Monitoring
- link: logs/explorer
  tag: Documentation
  text: Learn how to explore your logs
---

## Overview

Send logs to Datadog from the main and renderer processes of your Electron applications. The main process uses the [Electron SDK][1] logger, and renderer processes use the Browser Logs SDK. The Electron SDK uploads main-process logs and relays logs from allowed renderers.

## Setup

Set up the Electron SDK in the main process by following the [Electron setup instructions][2].

### Send logs from the main process

Use the Electron SDK logger after `init()` returns `true`. The SDK drops log calls before initialization succeeds, including if `init()` returns `false` or rejects. It prints a warning once in the main process console.

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

The logger provides `ok`, `debug`, `info`, `notice`, `warn`, `error`, `critical`, `alert`, and `emerg`. Pass an error as the third argument to include its stack trace. To set the level dynamically, use `logger.log(message, context, status, error)`.

Main-process logs appear in the Log Explorer with `source:electron`, including logs collected outside a tracked RUM session.

### Send logs from renderer processes

Renderer logs go through the main process only for hosts that match [`allowedRendererHosts`][3]. Renderers outside the list send logs directly to Datadog if you configure the Browser Logs SDK for standalone use. Those logs use the Browser Logs SDK's settings, including sampling and `beforeSend`.

1. Install `@datadog/browser-logs` in your renderer bundle:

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

2. Initialize the Browser Logs SDK in each renderer page that collects logs:

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   In allowed renderers, the Browser Logs SDK detects the Electron SDK and sends its logs to the main process for upload. These logs appear in the Log Explorer with `source:browser`.

3. Send logs with the Browser Logs SDK logger API. For loggers, levels, context, and other options, see [Browser Log Collection][4].

## Sampling

Set `logsSampleRate` in the main process `init` call to sample main-process logs and renderer logs that go through the main process. It defaults to `100` and applies independently to each log:

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate` is separate from the RUM `sessionSampleRate`. For renderers that send logs through the main process, the Browser Logs SDK ignores its own `sessionSampleRate`. Only `logsSampleRate` in the main process `init` call applies.

## Filter and scrub logs

Use `beforeSendLog` in the main process `init()` call to modify or drop logs before the SDK sends them to Datadog. The SDK runs the callback synchronously in the main process after enriching each log that passes sampling and consent checks. It receives the log and an object with the `source` of the log, either `'main'` or `'renderer'`. Return `false` to drop the log. Otherwise, the SDK keeps it.

The following example drops internal renderer logs and redacts tokens.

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

- You can edit `message`, `error.message`, `error.stack`, `error.causes[].message`, `error.causes[].stack`, `http.url`, `view.name`, `view.url`, `view.referrer`, and `execution_context.name`. Use an empty string to clear a supported string field.
- You can add, edit, or remove top-level custom attributes. Use `delete` to remove custom properties nested in `account`, `error`, `execution_context`, `http`, `logger`, `session`, `user_action`, `usr`, and `view`.
- For arrays in SDK fields, the SDK preserves array membership and order. You can delete custom properties from existing items. Only messages and stacks are editable in `error.causes`. All item properties in `error.wasm_modules` are protected.
- The SDK ignores edits to timestamps, severity, service, version, source, tags, user and account identity, and correlation IDs such as application, session, view, execution context, and trace IDs.

If the callback throws, the SDK prints the error to the main process console. It keeps the log with any supported edits made before the error.

For renderer logs that go through the main process, the [Browser Logs `beforeSend` callback][5] runs before `beforeSendLog` when configured.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /real_user_monitoring/setup/install/?platform=electron
[3]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /logs/log_collection/javascript/
[5]: /logs/log_collection/javascript/#scrub-sensitive-data-from-your-browser-logs
