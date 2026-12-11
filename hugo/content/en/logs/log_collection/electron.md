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

Use the [Electron SDK][1] logger in the main process and the Browser Logs SDK in renderer processes. The Electron SDK uploads its own logs and relays logs from allowed renderers.

## Setup

Set up the Electron SDK in the main process by following the [Electron setup instructions][2].

### Main process

After `init()` resolves successfully, use the Electron SDK logger:

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

Pass an error as the third argument to include its stack. Main-process logs appear in Log Explorer with `source:electron`, including logs collected outside a tracked RUM session.

### Renderer processes

Logs go through the main process for renderers listed in [`allowedRendererHosts`][3].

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

   The Browser Logs SDK detects the Electron SDK and sends its logs to the main process for upload. These logs appear in Log Explorer with `source:browser`.

3. Send logs with the Browser Logs SDK logger API. For loggers, levels, context, and other options, see [Browser Log Collection][4].

## Sampling

Set `logsSampleRate` in the main process `init` call to sample main-process and bridged renderer logs. It defaults to `100` and applies independently to each log:

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate` is separate from the RUM `sessionSampleRate`. For renderers that send logs through the main process, the Browser Logs SDK ignores its own `sessionSampleRate`. Only `logsSampleRate` in the main process `init` call applies.

## Filter and scrub logs

Configure `beforeSendLog` in the Electron SDK's `init()` call. The synchronous callback runs in the main process after Electron enriches each log that passes sampling and consent checks. The callback receives the log and an object with its originating `source`, either `'main'` or `'renderer'`. Return `false` to drop the log.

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

Editable fields include the log message, HTTP URL, execution context name, and custom attributes. You can also edit the view name, URL, and referrer. For errors and their causes, you can edit the message and stack. Use an empty string to clear a supported string field or `delete` to remove a custom attribute.

The SDK preserves correlation fields and identity fields for users and accounts. It also preserves service, version, SDK tags, and severity. If the callback throws, the SDK reports the error and keeps the log with supported edits already made.

A renderer can apply the [Browser Logs `beforeSend` callback][5] before its logs reach Electron's `beforeSendLog`.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /real_user_monitoring/setup/install/?platform=electron
[3]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /logs/log_collection/javascript/
[5]: /logs/log_collection/javascript/#advanced-usage
