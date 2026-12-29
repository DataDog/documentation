El perfilado de Electron recopila datos de rendimiento a nivel de código de las páginas del renderizador con la [JS Self-Profiling API][1] y los correlaciona con sus datos de RUM.

{% alert level="info" %}
El perfilado solo está disponible en los procesos del renderizador. No es compatible con el proceso principal.
{% /alert %}

### Configuración {% #setup %}

#### Paso 1 - Configure RUM {% #step-1-set-up-rum %}

Para comenzar a recopilar datos, configure [RUM para Electron][2], incluyendo el SDK de navegador en sus procesos del renderizador.

#### Paso 2 - Configure la tasa de muestreo de perfilado {% #step-2-configure-the-profiling-sampling-rate %}

En la llamada a `init` del proceso principal, establezca `profilingSampleRate`, que determina el porcentaje de sesiones muestreadas que se perfilan. Su valor predeterminado es `0`, lo que deshabilita el perfilado.

```typescript
await init({
  // ...
  profilingSampleRate: 100, // percentage of sampled sessions that are profiled
});
```

El proceso principal decide qué sesiones se perfilan. `profilingSampleRate` establecido en la llamada a `datadogRum.init` del renderizador no tiene efecto.

#### Paso 3 - Sirva las páginas del renderizador con el encabezado Document-Policy {% #step-3-serve-renderer-pages-with-the-document-policy-header %}

La JS Self-Profiling API solo está disponible en páginas servidas con el encabezado de respuesta HTTP `Document-Policy: js-profiling`.

Las páginas cargadas desde `file://` no se sirven con este encabezado de forma predeterminada, por lo que el perfilado no está disponible para ellas.

1. Sirva las páginas del renderizador mediante un protocolo cuyos encabezados de respuesta pueda controlar: un protocolo personalizado registrado con [`protocol.handle`][3] o un servidor HTTP local.
2. Si utiliza un protocolo personalizado, regístrelo como privilegiado, con `standard` y `secure`, antes de que la aplicación esté lista:

    ```typescript
    import { protocol } from 'electron';

    protocol.registerSchemesAsPrivileged([
      { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
    ]);
    ```

    If you skip this step, the JS Self-Profiling API stays unavailable even with the header, because Chromium does not treat the scheme as a secure context.

3. Agregue el encabezado de respuesta `Document-Policy: js-profiling` a las respuestas que sirven sus páginas del renderizador.

#### Paso 4 - Cargue sus mapas del código fuente {% #step-4-upload-your-source-maps %}

Los perfiles del renderizador contienen nombres de funciones minificados y ubicaciones. Datadog utiliza mapas del código fuente de JavaScript para asociarlos con su código fuente original en gráficos de llama, jerarquías de llamadas y listas de funciones. Cargue los mapas del código fuente de su código del renderizador con [`datadog-ci`][6], como se describe en [Cargar mapas del código fuente][5]. La coincidencia de ID de depuración no es compatible con Electron, así que cargue sus mapas del código fuente por servicio y versión. Los valores `--service` y `--release-version` deben coincidir con la configuración de su SDK de navegador.

### Explorar el perfilado {% #explore-profiling %}

Los datos de perfilado del renderizador aparecen en los mismos lugares que los datos de perfilado del navegador. Consulte [Explorar el perfilado][4] para el SDK de navegador.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[2]: /es/real_user_monitoring/setup/install/?platform=electron
[3]: https://www.electronjs.org/docs/latest/api/protocol#protocolhandlescheme-handler
[4]: /es/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser#explore-profiling
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps
[6]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
