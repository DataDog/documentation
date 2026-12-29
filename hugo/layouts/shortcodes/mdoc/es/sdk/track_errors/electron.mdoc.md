El SDK de Electron recopila errores y fallos del proceso principal. El SDK del navegador recopila errores de los procesos de renderizado. Consulte [Seguimiento de errores para el SDK del navegador][1].

## Notificación automática de errores {% #automated-error-reporting %}

Después de inicializar el SDK en el proceso principal, este recopila:

- Errores no detectados en el proceso principal.
- Fallos nativos. El SDK almacena un informe de fallos localmente y lo envía la próxima vez que se inicie la aplicación.

Los símbolos de Electron se resuelven automáticamente. No necesita cargar símbolos de depuración para los fallos nativos.

## Notificación manual de errores {% #manual-error-reporting %}

Use `addError` para informar un error que su código maneja:

```typescript
import { addError } from '@datadog/electron-sdk';

try {
  riskyOperation();
} catch (error) {
  addError(error, { context: { component: 'sync' } });
}
```

## Cargue mapas del código fuente {% #upload-source-maps %}

Cargue los mapas del código fuente en el momento de la compilación para que Error Tracking pueda mostrar el código fuente original en los seguimientos de pila.

Los seguimientos de pila recopilados en una aplicación de Electron contienen la ruta de instalación de la aplicación, la cual difiere en cada máquina. El SDK reescribe la ruta de la aplicación, tal como la devuelve `app.getAppPath()`, a `/` antes de enviar los eventos. Por ejemplo, `/Users/alice/Applications/MyApp.app/Contents/Resources/app.asar/dist/main/index.js` se convierte en `/dist/main/index.js`. Otras rutas locales se envían sin cambios. Las URL de los renderizadores cargados desde un protocolo personalizado o `http(s)://` no contienen ninguna ruta de instalación y no se modifican.

### Prepare sus mapas del código fuente {% #prepare-your-source-maps %}

1. Configure su empaquetador para generar mapas del código fuente que incluyan el código original (`sourcesContent`). Consulte [Cargue los mapas del código fuente de JavaScript][2]. Si compila el proceso principal con `tsc` y sin un empaquetador, establezca tanto `sourceMap: true` como `inlineSources: true`. De lo contrario, los seguimientos de pila se resuelven pero no muestran fragmentos de código.
2. Utilice un `service` diferente para el proceso principal y para los renderizadores. Datadog busca mapas del código fuente por servicio, versión y ruta, y el proceso principal y un renderizador pueden informar la misma ruta (por ejemplo, `/dist/index.js`). El proceso principal informa el `service` pasado al SDK de Electron `init()`. Los renderizadores informan el `service` pasado al SDK del navegador `init()`.
3. Establezca un `version` en el `init()` de ambos SDK. No está configurado de forma predeterminada, y el `--release-version` de la carga debe coincidir con él. Consulte [Parámetros de inicialización][3].

### Cargue con `datadog-ci` {% #upload-with-datadog-ci %}

Utilice [`datadog-ci`][4] para cargar los mapas del código fuente. Los valores de `--service` y `--release-version` deben coincidir con la configuración de su SDK. El valor de `--minified-path-prefix` debe ser la ruta en la que aparecen los archivos cargados en los seguimientos de pila. Ejecute `datadog-ci` desde su árbol de trabajo de Git. Envía la URL del repositorio y el commit de las fuentes cargadas para que Error Tracking pueda vincular los marcos de pila con su código.

Los ejemplos asumen una aplicación empaquetada con su carpeta `dist/`.

{% tabs %}
{% tab label="Proceso principal" %}

Proceso principal compilado en `dist/main/`:

```sh
datadog-ci sourcemaps upload ./dist/main \
  --service my-electron-app-main \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/main/
```

{% /tab %}
{% tab label="Renderizador (file://)" %}

Renderizador cargado desde `file://` y compilado en `dist/renderer/`:

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/renderer/
```

{% /tab %}
{% tab label="Renderizador (protocolo personalizado)" %}

Renderizador cargado desde un protocolo personalizado, por ejemplo, `app://app/` que sirve los archivos de `dist/renderer/`. Esto requiere el SDK del navegador 7.9.0 o posterior.

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix app://app/
```

{% /tab %}
{% tab label="Renderizador (http o https)" %}

Renderizador cargado desde `http(s)://`, por ejemplo, un servidor local que sirve los archivos de `dist/renderer/` en su raíz:

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /
```

{% /tab %}
{% /tabs %}

## Limitaciones {% #limitations %}

Los símbolos de las extensiones nativas (módulos y complementos nativos de Node.js) no son compatibles, por lo que los marcos de estos módulos no se simbolizan en los informes de fallos nativos.

[1]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[2]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
[3]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[4]: https://github.com/DataDog/datadog-ci
