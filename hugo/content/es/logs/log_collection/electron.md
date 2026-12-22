---
description: Recopile registros de los procesos de renderizado de sus aplicaciones
  Electron.
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: Código fuente
  text: Código fuente para electron-sdk
- link: /real_user_monitoring/application_monitoring/electron/
  tag: Documentación
  text: Monitoreo de Electron
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Log Collection de Electron
---
## Descripción general {#overview}

Envíe registros a Datadog desde los procesos de renderizado de sus aplicaciones Electron. Los renderizadores utilizan el Browser Logs SDK, y el [SDK de Electron][1] en el proceso principal carga sus registros.

<div class="alert alert-info">Log Collection solo está disponible en los procesos de renderizado. No se admite en el proceso principal.</div>

## Configuración {#setup}

1. Configure el SDK de Electron en el proceso principal siguiendo las [instrucciones de configuración de Electron][2]. Los registros pasan por el proceso principal solo para los renderizadores enumerados en [`allowedRendererHosts`][3].

2. Instale `@datadog/browser-logs` en su paquete de renderizado:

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

3. Inicialice el Browser Logs SDK en cada página de renderizado que recopile registros:

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   El Browser Logs SDK detecta el Electron SDK y envía sus registros al proceso principal, que los carga.

4. Envíe registros con la API del registrador del Browser Logs SDK. Para registradores, niveles, contexto y otras opciones, consulte [Browser Log Collection][4].

## Muestreo {#sampling}

Configure el muestreo de registros de renderizado con `logsSampleRate` en la llamada `init` del proceso principal. Su valor predeterminado es `100` y se aplica de forma independiente a cada registro:

```typescript
await init({
  // ...
  logsSampleRate: 25, // forwards 25% of renderer logs
});
```

`logsSampleRate` es independiente del `sessionSampleRate` de RUM. Para los renderizadores que envían registros a través del proceso principal, el Browser Logs SDK ignora su propio `sessionSampleRate`. Solo se aplica `logsSampleRate` en la llamada `init` del proceso principal.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /es/real_user_monitoring/setup/install/?platform=electron
[3]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /es/logs/log_collection/javascript/