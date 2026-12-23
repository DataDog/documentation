Utilice `beforeSendRum` para modificar o descartar eventos de RUM del proceso principal y de los renderizadores antes de que el SDK los envíe a Datadog. La función de devolución de llamada recibe el evento y un objeto con el `source` del evento, ya sea `'main'` o `'renderer'`.

```typescript
await init({
  // ...
  beforeSendRum: (event, { source }) => {
    if (event.type === 'error') {
      event.error.message = event.error.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
      event.error.stack = event.error.stack?.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    if (source === 'main' && event.context?.internal === true) {
      return false;
    }
    return true;
  },
});
```

## Descartar eventos de RUM {% #drop-rum-events %}

Devuelva `false` para descartar un evento. Cualquier otro valor de retorno mantiene el evento. Los eventos de vista, contexto de ejecución y fallo nativo no se pueden descartar.

## Atributos modificables {% #modifiable-attributes %}

Puede modificar los siguientes campos:

- Todos los eventos: `context`, `service`, `version` y `execution_context.name`
- Eventos de renderizador: `view.name`, `view.url` y `view.referrer`
- Eventos de vista de renderizador: `view.performance.lcp.resource_url`
- Errores: `error.message`, `error.stack`, `error.handling_stack`, `error.resource.url`, `error.fingerprint` y `_dd.debug_ids`
- Recursos: `resource.url`, variables de GraphQL, encabezados de solicitud y respuesta, y motivos de cierre y protocolos de WebSocket
- Acciones: `action.target.name`
- Tareas largas: URL del código fuente de los scripts, invocadores y `_dd.debug_ids`

Todos los demás campos, como identificadores, sesión y aplicación, permanecen sin cambios.

Cuando escriba la función de devolución de llamada `beforeSendRum`, considere lo siguiente:

- La función de devolución de llamada es sincrónica. Procure que sea rápida.
- Los campos de cadena editables deben seguir siendo cadenas. Para borrar un campo, establézcalo como una cadena vacía. Eliminar un campo o establecerlo como `null` o `undefined` se ignora.
- Si la función de devolución de llamada arroja un error, el SDK registra el error y envía el evento sin cambios.
- El SDK no detecta información de identificación personal (PII) automáticamente.

## Eventos de renderizador {% #renderer-events %}

Los eventos de los renderizadores pasan primero por la función de devolución de llamada `beforeSend` del [Browser SDK][1] y, luego, por `beforeSendRum` después de que el proceso principal añade su contexto. Descartar un evento del renderizador en `beforeSendRum` evita su carga, pero no deshace lo que el Browser SDK ya contó ni la actividad que el Electron SDK ya registró en la sesión.

[1]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
