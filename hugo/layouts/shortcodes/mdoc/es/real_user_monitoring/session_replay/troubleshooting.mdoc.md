<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

<!-- Browser -->
{% if equals($platform, "browser") %}
## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con Datadog Session Replay, utilice esta página para ayudar a resolver problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda. Actualice regularmente a la última versión del [RUM Browser SDK][2], ya que cada versión contiene mejoras y correcciones.

## Grabador de Session Replay {% #session-replay-recorder %}

### Algunos elementos HTML no son visibles en la reproducción {% #some-html-elements-are-not-visible-at-replay %}

Session Replay no admite:

- Los siguientes elementos HTML: `iframe`, `video`, `audio` o `canvas`
  - Para renderizar iframes en Session Replay, puede instrumentar el código del iframe por separado. Para iframes que abarcan subdominios, utilice `trackSessionAcrossSubdomains: true`. Después de una instrumentación correcta, los iframes y sus ventanas principales aparecen como páginas separadas dentro de la misma sesión. No se admite la incrustación de reproducciones de iframe directamente en sus ventanas principales.
- La [Web Animations API][7]

Session Replay requiere que utilice una conexión HTTPS. Si no está utilizando una conexión segura, los recursos exceden el tiempo de espera y no puede ver imágenes ni algunos elementos de la página.

### Las fuentes o imágenes no se renderizan correctamente {% #fonts-or-images-do-not-render-properly %}

Session Replay no es un video, sino un iframe real reconstruido a partir de instantáneas del DOM. Por lo tanto, la reproducción depende de los diversos recursos de la página: fuentes e imágenes.

Es posible que los recursos no estén disponibles al momento de la reproducción por las siguientes razones:

- El recurso ya no existe. Por ejemplo, fue parte de una implementación anterior.
- El recurso es inaccesible. Por ejemplo, es posible que se requiera autenticación o que el recurso solo sea accesible desde una red interna.
- El recurso está bloqueado por el navegador debido a CORS (típicamente fuentes web).
   - La reproducción se renderizó en el dominio sandbox `session-replay-datadoghq.com` y las solicitudes de recursos están sujetas a comprobaciones de seguridad de origen cruzado por parte de su navegador. Si el recurso proporcionado no está autorizado para el dominio, su navegador bloquea la solicitud.
   - Permita `session-replay-datadoghq.com` a través del encabezado [`Access-Control-Allow-Origin`][3] para cualquier recurso de fuentes o imágenes del que dependa su sitio web para ayudar a garantizar que estos recursos sean accesibles para la reproducción. Para obtener más información, consulte [Cross Origin Resource Sharing][4].

### Reglas CSS no aplicadas correctamente/efecto de pasar el cursor por encima no reproducido {% #css-rules-not-properly-appliedmouse-hover-not-replayed %}

A diferencia de las fuentes y las imágenes, el grabador intenta agrupar las diversas reglas CSS aplicadas como parte de los datos de grabación, utilizando la interfaz [CSSStyleSheet][5]. Si esto no es posible, recurre a grabar los enlaces a los archivos CSS.

Para que el efecto al pasar el cursor del mouse funcione correctamente, las reglas CSS deben ser accesibles a través de la interfaz CSSStyleSheet.

Si las hojas de estilo están alojadas en un dominio diferente al de la página web, el acceso a las reglas CSS está sujeto a comprobaciones de seguridad de origen cruzado por parte del navegador, y se debe indicar al navegador que cargue la hoja de estilo usando CORS con el atributo [crossorigin][6].

Por ejemplo, si su aplicación está en el dominio `example.com` y depende de un archivo CSS en `assets.example.com` a través de un elemento de enlace, el atributo `crossorigin` debe establecerse en `anonymous`, a menos que se requieran credenciales:

```html
<link rel="stylesheet" crossorigin="anonymous"
      href="https://assets.example.com/style.css">
```

Además, autorice el dominio `example.com` en el `assets.example.com`. Esto permite que el archivo de activos cargue el recurso configurando el encabezado [`Access-Control-Allow-Origin`][3].
{% /if %}
<!-- end Browser -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## Descripción general {% #overview-1 %}

Si experimenta un comportamiento inesperado con Datadog Mobile Session Replay, utilice esta página para ayudar a resolver problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda. Actualice periódicamente a la versión más reciente del SDK de RUM Mobile, ya que cada versión contiene mejoras y correcciones.

<!-- Flutter -->
{% if equals($platform, "flutter") %}
{% alert level="info" %}
Datadog Session Replay para Flutter está en versión preliminar.
{% /alert %}
{% /if %}
<!-- end Flutter -->

## Grabador de Session Replay {% #session-replay-recorder-1 %}

### Algunas partes de la aplicación están en blanco o no son visibles en el reproductor {% #some-parts-of-the-application-are-blank-or-not-visible-in-the-player %}

<!-- Android -->
{% if equals($platform, "android") %}
Mobile Session Replay solo es compatible con marcos nativos. Dentro de estos marcos, puede haber ciertos componentes o pantallas faltantes, tales como:

- Ciertos elementos del sistema, como `actionBar`, barras de progreso y spinners
- Contenido enriquecido del sistema, como reproductores de video, reproductores de música y widgets de mapas
- Vistas que utilizan dibujo directo en lienzo
- Estilos de texto avanzados
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
Mobile Session Replay solo es compatible con marcos nativos. Dentro de estos marcos, puede haber ciertos componentes o pantallas faltantes, tales como:

- SwiftUI es compatible a través de una función **experimental**. Si esta compatibilidad experimental **no está habilitada**, las pantallas de SwiftUI pueden aparecer en blanco o incompletas.
- Ciertos elementos del sistema, como barras de progreso e indicadores de carga giratorios
- Contenido enriquecido del sistema, como reproductores de video, reproductores de música y widgets de mapas
- Vistas que utilizan dibujo directo en lienzo
- Estilos de texto avanzados
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Mobile Session Replay solo es compatible con marcos nativos. Dentro de estos marcos, puede haber ciertos componentes o pantallas faltantes, tales como:

- SwiftUI es compatible mediante una función **experimental**. Si esta compatibilidad experimental **no está habilitada**, las pantallas de SwiftUI pueden aparecer en blanco o incompletas.
- Ciertos elementos del sistema, como `actionBar` en Android, barras de progreso e indicadores de carga giratorios
- Contenido enriquecido del sistema, como reproductores de video, reproductores de música y widgets de mapas
- Vistas que utilizan dibujo directo en lienzo
- Estilos de texto avanzados
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
Mobile Session Replay registra la jerarquía de vistas nativa que renderiza React Native. Dentro de estos marcos, puede haber ciertos componentes o pantallas faltantes, tales como:

- Ciertos elementos del sistema, como `actionBar` en Android, barras de progreso e indicadores de carga giratorios
- Contenido enriquecido del sistema, como reproductores de video, reproductores de música y widgets de mapas
- Vistas que utilizan dibujo directo en lienzo
- Estilos de texto avanzados
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Session Replay para Flutter registra el árbol de widgets de su aplicación. Es posible que falte algo de contenido en la reproducción, como:

- Widgets que no están montados, o que tienen un ancho o alto de cero
- Vistas que utilizan dibujo directo en lienzo
- Estilos de texto avanzados

Session Replay para Flutter requiere un widget `SessionReplayCapture` en la raíz de su árbol de widgets. Si faltan partes de su aplicación en la reproducción, confirme que se rendericen debajo de `SessionReplayCapture`. Para obtener más información, consulte [Configuración y ajustes][8].
{% /if %}
<!-- end Flutter -->

### Las imágenes no se renderizan correctamente {% #images-do-not-render-properly %}

Dependiendo de la configuración del SDK de Mobile Session Replay, es posible que las imágenes no siempre se muestren.

<!-- Android -->
{% if equals($platform, "android") %}
La visibilidad de las imágenes depende de la configuración de privacidad de su SDK. Si se utiliza `mask_large_only`, solo se capturan imágenes de hasta 100x100dp. Todas las demás imágenes se reemplazan por un marcador de posición "Content Image" en la interfaz de usuario.

Obtenga más información sobre la [configuración de privacidad de imágenes][9].
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
La visibilidad de las imágenes depende de la configuración de privacidad de su SDK. Si `maskNonBundledOnly` está habilitado, solo se capturan las imágenes incluidas con UIKit y las imágenes de hasta 100x100 pts en SwiftUI. Todas las demás imágenes se reemplazan por un marcador de posición "Content Image" en la interfaz de usuario.

Obtenga más información sobre la [configuración de privacidad de imágenes][9].
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
La visibilidad de las imágenes depende de la configuración de privacidad de su SDK. Si se utiliza `MASK_LARGE_ONLY`, se capturan las siguientes imágenes:
- En Android, imágenes de hasta 100x100dp
- En iOS, imágenes incluidas con UIKit e imágenes de hasta 100x100 pts en SwiftUI

Todas las demás imágenes se reemplazan por un marcador de posición de "Content Image" en la interfaz de usuario.

Obtenga más información sobre la [configuración de privacidad de imágenes][9].
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
La visibilidad de las imágenes depende de la configuración de privacidad de su SDK:
- En Android, si se utiliza `MASK_LARGE_ONLY`, solo se capturan imágenes de hasta 100x100dp.
- En iOS, si se habilita `MASK_NON_BUNDLED_ONLY`, solo se capturan las imágenes incluidas con UIKit y las imágenes de hasta 100x100 pts en SwiftUI.

Todas las demás imágenes se reemplazan por un marcador de posición de "Content Image" en la interfaz de usuario.

Obtenga más información sobre la [configuración de privacidad de imágenes][9].
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
La visibilidad de las imágenes depende de la configuración de privacidad de su SDK. Si se utiliza `maskNonAssetsOnly`, solo se capturan las imágenes que utilizan `AssetImage` como su proveedor de imágenes. Todas las demás imágenes se reemplazan por un marcador de posición de "Content Image" en la interfaz de usuario.

Por motivos de rendimiento, las imágenes grandes (las que superan los 1000x1000 píxeles en total) se enmascaran y muestran "Large Image" en el reproductor de Session Replay.

Obtenga más información sobre la [configuración de privacidad de imágenes][9].
{% /if %}
<!-- end Flutter -->

Las imágenes siguen una canalización de procesamiento independiente, lo que puede introducir un pequeño retraso entre la carga de una reproducción y la disponibilidad de la imagen para su renderizado en el reproductor web.
En este caso, espere unos minutos y luego vuelva a cargar la reproducción.

<!-- iOS, Kotlin Multiplatform, or React Native -->
{% if includes($platform, ["ios", "kotlin_multiplatform", "react_native"]) %}
En iOS, las imágenes vectoriales no son compatibles con Session Replay y aparecen como marcadores de posición de "Unsupported image type" en la reproducción. Para solucionar esto, deshabilite la opción "Preserve Vector Data" en su catálogo de activos para que Xcode rasterice las imágenes, permitiendo que se capturen correctamente. Los SF Symbols tampoco son compatibles.
{% /if %}
<!-- end iOS, Kotlin Multiplatform, or React Native -->

### La renderización de la reproducción de la sesión no refleja exactamente mi aplicación {% #the-session-replay-rendering-does-not-exactly-mirror-my-application %}

El enfoque de Mobile Session Replay combina rendimiento con usabilidad. Para lograr esto, no es una recreación perfecta a nivel de píxel de su aplicación, sino que adopta un enfoque híbrido para lo visual: muestra un andamiaje de la pantalla que luego puede enriquecerse con estilos e imágenes contextuales.

### Para sesiones que son muy cortas, veo una reproducción adjunta, pero no puedo ver la reproducción {% #for-sessions-that-are-very-short-i-see-a-replay-attached-but-im-unable-to-view-the-replay %}

Cuando las sesiones tienen una duración de 1 nanosegundo, Datadog no puede procesar el registro, por lo que no hay ninguna reproducción adjunta.

## Seguridad de los datos {% #data-security %}

### Debo tener en cuenta el consentimiento de la aplicación móvil al recopilar reproducciones de sesiones móviles {% #i-need-to-account-for-mobile-app-consent-when-collecting-mobile-session-replays %}

Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el directorio de caché de su aplicación. Al iniciar el SDK, se debe establecer un valor de consentimiento de seguimiento en uno de los siguientes:

- Si el valor es **no otorgado**, entonces nunca se escriben datos en el disco.
- Si el valor es **pendiente**, los datos se escriben en una carpeta temporal desde la que no pueden cargarse en Datadog.
- Si el valor es **otorgado**, los datos se escriben en una carpeta llamada "upload", que se procesa en segundo plano, y finalmente se cargan en Datadog.

En cualquier momento durante el ciclo de vida de la aplicación que aloja el SDK, es posible cambiar el consentimiento de seguimiento. Cuando el consentimiento cambia de pendiente a otorgado, los datos de la carpeta temporal se mueven a la carpeta "upload".
{% /if %}
<!-- end Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## Descripción general {% #overview-2 %}

Los renderizadores de Electron son grabados por Browser SDK, por lo que la [solución de problemas de Session Replay en el navegador][10] se aplica a ellos. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda.

Para problemas de configuración de Electron, como la falta de un servidor de renderizador en `allowedRendererHosts` o ventanas abiertas antes de `init`, consulte la [solución de problemas de Electron][11].
{% /if %}
<!-- end Electron -->

[1]: /es/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
[4]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[5]: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet
[6]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API
[8]: /es/session_replay/setup_and_configuration/
[9]: /es/session_replay/privacy_options/#image-masking
[10]: /es/session_replay/troubleshooting/?platform=browser
[11]: /es/real_user_monitoring/reference/troubleshooting/?platform=electron
