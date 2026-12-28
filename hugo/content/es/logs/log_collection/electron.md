---
description: Recopile registros de los procesos principal y de renderizado de sus
  aplicaciones Electron.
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

Envíe registros a Datadog desde los procesos principal y de renderizado de sus aplicaciones Electron. El proceso principal utiliza el registrador de [Electron SDK][1], y los procesos de renderizado utilizan Browser Logs SDK. El Electron SDK carga los registros del proceso principal y retransmite los registros de los renderizadores permitidos.

## Configuración {#setup}

Configure el Electron SDK en el proceso principal siguiendo las [instrucciones de configuración de Electron][2].

### Envíe registros desde el proceso principal {#send-logs-from-the-main-process}

Utilice el registrador de Electron SDK después de que `init()` devuelva `true`. El SDK descarta las llamadas de registro antes de que la inicialización se complete correctamente, incluso si `init()` devuelve `false` o se rechaza. Imprime una advertencia una vez en la consola del proceso principal.

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

El registrador proporciona `ok`, `debug`, `info`, `notice`, `warn`, `error`, `critical`, `alert` y `emerg`. Pase un error como tercer argumento para incluir su traza de pila. Para establecer el nivel de forma dinámica, utilice `logger.log(message, context, status, error)`.

Los registros del proceso principal aparecen en Log Explorer con `source:electron`, incluidos los registros recopilados fuera de una sesión RUM rastreada.

### Envíe registros desde los procesos de renderizado {#send-logs-from-renderer-processes}

Los registros de renderizado pasan por el proceso principal solo para los hosts que coinciden con [`allowedRendererHosts`][3]. Los renderizadores fuera de la lista envían registros directamente a Datadog si configura Browser Logs SDK para uso independiente. Esos registros utilizan la configuración de Browser Logs SDK, incluidos el muestreo y `beforeSend`.

1. Instale `@datadog/browser-logs` en su paquete de renderizado:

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

2. Inicialice Browser Logs SDK en cada página de renderizado que recopile registros:

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   En los renderizadores permitidos, Browser Logs SDK detecta Electron SDK y envía sus registros al proceso principal para su carga. Estos registros aparecen en Log Explorer con `source:browser`.

3. Envíe registros con la API del registrador de Browser Logs SDK. Para obtener información sobre registradores, niveles, contexto y otras opciones, consulte [Browser Log Collection][4].

## Muestreo {#sampling}

Configure `logsSampleRate` en la llamada `init` del proceso principal para muestrear los registros del proceso principal y los registros del renderizador que pasan por el proceso principal. Su valor predeterminado es `100` y se aplica de forma independiente a cada registro:

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate` es independiente del `sessionSampleRate` de RUM. Para los renderizadores que envían registros a través del proceso principal, Browser Logs SDK ignora su propio `sessionSampleRate`. Solo se aplica `logsSampleRate` en la llamada `init` del proceso principal.

## Filtrar registros y eliminar datos sensibles {#filter-and-scrub-logs}

Utilice `beforeSendLog` en la llamada `init()` del proceso principal para modificar o descartar registros antes de que el SDK los envíe a Datadog. El SDK ejecuta la devolución de llamada de forma sincrónica en el proceso principal después de enriquecer cada registro que supera las comprobaciones de muestreo y consentimiento. Recibe el registro y un objeto con el `source` del registro, ya sea `'main'` o `'renderer'`. Devuelva `false` para descartar el registro. De lo contrario, el SDK lo conserva.

El siguiente ejemplo descarta los registros internos del renderizador y oculta los tokens.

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

- Puede editar `message`, `error.message`, `error.stack`, `error.causes[].message`, `error.causes[].stack`, `http.url`, `view.name`, `view.url`, `view.referrer` y `execution_context.name`. Use una cadena vacía para borrar un campo de cadena admitido.
- Puede agregar, editar o eliminar atributos personalizados de nivel superior. Use `delete` para eliminar propiedades personalizadas anidadas en `account`, `error`, `execution_context`, `http`, `logger`, `session`, `user_action`, `usr` y `view`.
- En las matrices de los campos del SDK, el SDK conserva los elementos y su orden. Puede eliminar propiedades personalizadas de los elementos existentes. Solo los mensajes y las pilas son editables en `error.causes`. Todas las propiedades de los elementos en `error.wasm_modules` están protegidas.
- El SDK ignora las ediciones en marcas de tiempo, gravedad, servicio, versión, fuente, etiquetas, identidad de usuario y cuenta, y los ID de correlación como los ID de aplicación, sesión, vista, contexto de ejecución y seguimiento.

Si la devolución de llamada lanza una excepción, el SDK imprime el error en la consola del proceso principal. Conserva el registro con cualquier edición admitida realizada antes del error.

Para los registros del renderizador que pasan por el proceso principal, la [devolución de llamada de registros del navegador `beforeSend`][5] se ejecuta antes de `beforeSendLog` cuando está configurada.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /es/real_user_monitoring/setup/install/?platform=electron
[3]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /es/logs/log_collection/javascript/
[5]: /es/logs/log_collection/javascript/#scrub-sensitive-data-from-your-browser-logs