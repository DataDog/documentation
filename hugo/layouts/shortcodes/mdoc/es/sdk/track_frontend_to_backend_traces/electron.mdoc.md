## Trazas del proceso principal {% #main-process-traces %}

El Electron SDK utiliza y configura `dd-trace-js`, por lo que el rastreo no requiere configuración adicional. El SDK genera trazas para la siguiente actividad del proceso principal:

- Solicitudes de red
- Ejecución de comandos

Las solicitudes que realiza el proceso principal llevan encabezados de traza cuando el consentimiento para el seguimiento es `'granted'` o `'pending'`. No llevan ninguno cuando se rechaza el consentimiento. Consulte [Administrar la recopilación de datos][1].

### Tasa de muestreo de trazas {% #trace-sampling-rate %}

Establezca `traceSampleRate` en la llamada `init` del proceso principal al porcentaje de trazas del proceso principal que se conservarán cuando no coincida ninguna regla de `traceSamplingRules`, de `0` a `100`. El valor predeterminado es `100`.

### Reglas de muestreo de trazas {% #trace-sampling-rules %}

Utilice `traceSamplingRules` para controlar qué trazas del proceso principal conserva el SDK. El SDK evalúa las reglas en orden cuando se inicia una traza raíz. La primera regla que coincide establece el porcentaje de trazas que se conservarán, y las trazas que no coinciden con ninguna regla utilizan `traceSampleRate`.

| Campo | Requerido | Descripción |
|-------|----------|-------------|
| `sampleRate` | Sí | Porcentaje de trazas coincidentes que se conservarán, de `0` a `100`. |
| `name` | No | Coincide con el nombre de la operación del tramo raíz, como `http.request`. |
| `resource` | No | Coincide con el recurso del tramo raíz, como el método HTTP `GET`. |
| `tags` | No | Coincide con las etiquetas del tramo raíz por nombre y valor. Cada etiqueta configurada debe coincidir. |

Los patrones son globs que no distinguen entre mayúsculas y minúsculas. Los tramos secundarios heredan la decisión de su tramo raíz.

```typescript
await init({
  // ...
  traceSamplingRules: [{ tags: { 'http.url': '*/health' }, sampleRate: 0 }],
});
```

## Trazas del proceso de renderizado {% #renderer-process-traces %}

Para conectar las solicitudes realizadas por los procesos de renderizado con las trazas del backend, configure `allowedTracingUrls` en el Browser SDK. Consulte [Seguimiento de trazas del frontend al backend para Browser SDK][2].

[1]: /es/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[2]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
