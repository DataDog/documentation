## Configure la frecuencia de muestreo de la sesión {% #configure-the-session-sample-rate %}

Establezca `sessionSampleRate` en la llamada a `init` del proceso principal para controlar el porcentaje de sesiones a recopilar, de `0` a `100`. `0` no recopila sesiones, y `100` (predeterminado) recopila todas las sesiones.

```typescript
await init({
  // ...
  sessionSampleRate: 80,
});
```

El proceso principal gestiona las sesiones para sí mismo y para los procesos de renderizado que informan a través de él. Las opciones de muestreo establecidas en la llamada a `datadogRum.init` del proceso de renderizado, incluido `sessionPersistence`, se ignoran.

`sessionReplaySampleRate` y `profilingSampleRate` se aplican solo a las sesiones muestreadas. Con `sessionSampleRate: 0`, ninguna sesión registra datos de Session Replay ni se perfila.

## Detenga una sesión {% #stop-a-session %}

Llame a `stopSession` en el proceso principal para finalizar la sesión actual, por ejemplo, cuando un usuario final cierra sesión en un dispositivo compartido o de quiosco. La siguiente interacción del usuario final en cualquier ventana inicia una nueva sesión.

```typescript
import { stopSession } from '@datadog/electron-sdk';

stopSession();
```

## Expiración de la sesión {% #session-expiration %}

Todos los eventos RUM generados durante una sesión, desde el proceso principal y los procesos de renderizado, comparten el mismo `session.id`. Las ventanas abiertas antes de que `init` se complete no envían datos, incluidas las interacciones que mantienen viva la sesión. Si los usuarios finales interactúan solo con dichas ventanas, la sesión expira después de 15 minutos de inactividad y no se inicia ninguna sesión nueva. Para obtener más detalles, consulte [Solución de problemas][1].

[1]: /es/real_user_monitoring/reference/troubleshooting/?platform=electron#browser-windows-opened-before-init-completes-are-not-tracked
