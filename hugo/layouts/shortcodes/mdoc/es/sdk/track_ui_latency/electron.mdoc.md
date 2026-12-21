El SDK del navegador recopila Core Web Vitals y los tiempos de carga de las vistas en los procesos de renderizado. Consulte [Cómo hacer un seguimiento de la latencia de la interfaz de usuario con el SDK del navegador][1].

## Métricas de duración personalizadas {% #custom-duration-vitals %}

En el proceso principal, registre una duración que ya conozca, o mida una entre una llamada de inicio y una de detención.

```typescript
import { addDurationVital, startDurationVital, stopDurationVital } from '@datadog/electron-sdk';

addDurationVital('database.migration', {
  startTime: Date.now() - 1_500,
  duration: 1_500,
  context: { database: 'documents' },
});

startDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { source: 'recent-files' },
});
await openDocument();
stopDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { result: 'success' },
});
```

- Los tiempos están en milisegundos.
- Utilice `vitalKey` para medir duraciones superpuestas que comparten un nombre. Identifica la medición y no se incluye en el evento.
- Iniciar una métrica con el mismo `name` y `vitalKey` que una pendiente reemplaza la medición pendiente.
- El SDK combina las opciones de las llamadas de inicio y detención, y los valores de detención tienen prioridad. Detener una métrica desconocida no tiene efecto.
- Inicie y detenga una medición en el mismo proceso. Para medir duraciones en un renderizador, utilice las API `@datadog/browser-rum` equivalentes.

[1]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
