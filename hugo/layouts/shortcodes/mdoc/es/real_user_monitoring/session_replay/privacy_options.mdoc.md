<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

## Visión general {% #overview %}

Session Replay proporciona controles de privacidad para ayudar a garantizar que las organizaciones de cualquier tamaño no expongan datos sensibles o personales. Los datos se almacenan en instancias en la nube gestionadas por Datadog y se cifran en reposo.

Las opciones de privacidad por defecto para Session Replay protegen la privacidad del usuario final y evitan que se recopile información sensible de la organización.

{% if equals($platform, "browser") %}
Al habilitar Session Replay, puede enmascarar automáticamente los elementos sensibles para que no se graben a través del SDK de navegador RUM. Cuando los datos están enmascarados, dichos datos no son recopilados en su forma original por los SDK de Datadog y, por tanto, no se envían al backend.
{% /if %}
{% if equals($platform, "electron") %}
Al habilitar Session Replay para Electron, puede enmascarar automáticamente los elementos sensibles para que no se graben en los procesos de renderizado. Cuando los datos están enmascarados, dichos datos no son recopilados en su forma original por los SDK de Datadog y, por tanto, no se envían al backend.
{% /if %}
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
Al habilitar Mobile Session Replay, puede enmascarar automáticamente los elementos sensibles para que no se graben a través del SDK móvil RUM. Cuando los datos están enmascarados, dichos datos no son recopilados en su forma original por los SDK de Datadog y, por tanto, no se envían al backend.
{% /if %}

**Nota**: El enmascaramiento de Session Replay es permanente y no puede revertirse más tarde. Esto difiere del [enmascaramiento de Sensitive Data Scanner][5], que ofusca los valores coincidentes durante la ingesta pero permite a los usuarios con el permiso `Data Scanner Unmask` ver el valor original.

<!-- Browser -->
{% if equals($platform, "browser") %}
## Configuración {% #configuration %}

{% alert level="danger" %}
`defaultPrivacyLevel` y `mask-user-input` están disponibles en el SDK v3.6.0+.
{% /alert %}

Para habilitar sus ajustes de privacidad, establezca `defaultPrivacyLevel` en `mask`, `mask-user-input` o `allow` en su configuración de JavaScript.

**Nota**: Si no se especifica el ajuste de privacidad al habilitar Session Replay, `mask-user-input` se habilita por defecto.

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: '<DATADOG_SITE>',
    //  service: 'my-web-application',
    //  env: 'production',
    //  version: '1.0.0',
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    trackResources: true,
    trackLongTasks: true,
    trackUserInteractions: true,
    defaultPrivacyLevel: 'mask' | 'mask-user-input' | 'allow'
});
```

Tras actualizar su configuración, puede sobrescribir elementos de sus documentos HTML con las siguientes opciones de privacidad.

### Modo de enmascaramiento {% #mask-mode %}

Establecer `defaultPrivacyLevel` en modo `mask` enmascara todo el texto HTML, las entradas de usuario, las imágenes, los contenidos de canvas, los enlaces y los [atributos `data-*`][3]. El texto de su aplicación se sustituye por `X`, convirtiendo la página en un wireframe.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-all.png" alt="Modo de enmascaramiento" style="width:100%;" /%}

**Nota**: Los datos enmascarados no se almacenan en los servidores de Datadog.

### Modo de enmascaramiento de entradas de usuario {% #mask-user-input-mode %}

Enmascara la mayoría de los campos de formulario, como los campos de entrada, las áreas de texto y los valores de las casillas de verificación, mientras registra el resto del texto tal cual. Los campos de entrada se sustituyen por tres asteriscos (`***`) y las áreas de texto se ofuscan con caracteres `x` que preservan los espacios.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-input.png" alt="Modo de enmascaramiento de entradas de usuario" style="width:100%;" /%}

### Modo de autorización {% #allow-mode %}

Registra todo sin enmascarar.

{% img src="real_user_monitoring/session_replay/browser-privacy-allow-all.png" alt="Modo de autorización" style="width:100%;" /%}

## Opciones de privacidad {% #privacy-options %}

### Cambiar la configuración de un elemento HTML {% #override-an-html-element %}

Puede establecer un valor predeterminado para toda la aplicación y etiquetar el nivel de privacidad de un elemento HTML individual utilizando uno de estos dos métodos:

1. Un atributo HTML como `data-dd-privacy="allow" | "mask" | "hidden" | "mask-user-input"` o
2. Un nombre de clase HTML como `class="dd-privacy-allow" | "dd-privacy-mask-user-input" | "dd-privacy-mask" | "dd-privacy-hidden"`.

El siguiente ejemplo muestra cómo puede cambiar la configuración de determinados elementos de su HTML para personalizar la ofuscación:

```html
<div class="line-item" data-dd-privacy="allow">
    <div class="label">Order Value</div>
    <div class="value">
        $<span data-dd-privacy="mask">50.00</span>
    </div>
</div>
```

El importe en dólares del carrito se sustituye por asteriscos.

{% img src="real_user_monitoring/session_replay/example-mask.png" alt="Ejemplo de ofuscación de un importe en dólares mediante el modo de enmascaramiento" style="width:70%;" /%}

## Restricciones de privacidad {% #privacy-restrictions %}

Para proteger la privacidad del usuario final, independientemente de su configuración de privacidad, los siguientes elementos HTML están **siempre enmascarados**:
- Elementos de entrada de tipo `password`, `email` y `tel`
- Elementos con atributos `autocomplete` como números de tarjeta de crédito, fechas de caducidad y códigos de seguridad

## Opciones de privacidad avanzadas {% #advanced-privacy-options %}

### Ocultar completamente un elemento {% #completely-hide-an-element %}

`hidden` es una opción de privacidad avanzada que oculta por completo elementos específicos en lugar de ofuscar el texto.

Si le preocupa el número de elementos visibles en campos sensibles, active `hidden` para esos elementos. Estos elementos HTML se sustituyen por un bloque gris en el momento de la grabación.

En esta sesión de reproducción de ejemplo, el nombre de usuario en la navegación de Datadog está ofuscado.

{% img src="real_user_monitoring/session_replay/hidden.png" alt="Ejemplo de ofuscación de un nombre de usuario mediante el modo de ocultación" style="width:60%;" /%}

### Anular el nombre de la acción {% #override-the-action-name %}

Para ofuscar el nombre de acción predeterminado y cambiar la convención de nomenclatura de acciones concretas, asigne un nombre alternativo a cada una de ellas.

Puede cambiar el nombre de acción predeterminado sustituyendo el nombre de un elemento HTML concreto por otro más general. De forma predeterminada, Datadog muestra el nombre alternativo personalizado.

Por ejemplo, sustituya el siguiente nombre por `<div data-dd-action-name="Address" > → Action: "Click on Address"`.

Otros casos de uso para anular el nombre de acción predeterminado incluyen enmascarar datos confidenciales en el RUM Explorer y optimizar sus análisis y búsquedas con convenciones de nomenclatura personalizadas.

### Enmascarar nombres de acción {% #mask-action-names %}
Por defecto, si desea enmascarar todos los nombres de acción, puede utilizar la opción `enablePrivacyForActionName` junto con el ajuste de privacidad `mask`. Esta operación sustituye automáticamente todos los nombres de acción no anulados por el marcador de posición `Masked Element`. Este ajuste también está diseñado para ser compatible con los [atributos de anulación HTML](#override-an-html-element) existentes.

Para mantener visibles los nombres de acción útiles y el texto de Session Replay mientras enmascara datos confidenciales, utilice el [complemento de privacidad][6]. El plugin genera una lista de permitidos de cadenas estáticas seguras en el momento de la compilación. Con el nivel de privacidad `mask-unless-allowlisted`, el SDK muestra solo el texto que coincide con la lista de permitidos.

{% alert level="info" %}
Datadog está trabajando para añadir más funciones de privacidad a RUM y Session Replay. ¿Hay algo que le gustaría ver? [Contacte con el soporte de Datadog][4].
{% /alert %}
{% /if %}
<!-- end Browser -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## Configuración {% #configuration-1 %}

Para habilitar sus ajustes de privacidad, establezca `defaultPrivacyLevel` en `mask`, `mask-user-input` o `allow` en la llamada a `init` del proceso principal. Si no se especifica el ajuste de privacidad, `mask` se habilita de forma predeterminada.

```typescript
await init({
  // ...
  sessionReplaySampleRate: 100,
  defaultPrivacyLevel: 'mask', // 'mask' | 'allow' | 'mask-user-input'
});
```

El SDK aplica el `defaultPrivacyLevel` del proceso principal al grabador en cada renderizador, por lo que el enmascaramiento se aplica de extremo a extremo. Se ignora un `defaultPrivacyLevel` establecido en la llamada a `datadogRum.init` del renderizador.

Los renderizadores son grabados por el SDK de navegador. Para saber qué enmascara cada nivel de privacidad, cómo se sobrescriben los elementos HTML y qué elementos están siempre enmascarados, consulte las [opciones de privacidad del navegador][1].
{% /if %}
<!-- end Electron -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## Enmascaramiento detallado {% #fine-grained-masking %}

Con los modos de enmascaramiento que aparecen a continuación, puede cambiar la configuración predeterminada de cada aplicación. El enmascaramiento es detallado, por lo que puede cambiarlo para el texto y las entradas, las imágenes y los toques por separado y crear una configuración personalizada que se adapte a sus necesidades.

### Enmascaramiento de texto y entradas {% #text-and-input-masking %}

De forma predeterminada, el ajuste `mask_all` está habilitado para todos los datos. Con este ajuste habilitado, todo el contenido de texto y de entrada en pantalla se enmascara, como se muestra a continuación.

{% img src="real_user_monitoring/session_replay/mobile/masking-mode-mask-all-2.png" alt="Aspecto que podría tener la pantalla de su aplicación cuando `mask` está habilitado." style="width:50%;" /%}

#### Enmascarar entradas sensibles {% #mask-sensitive-inputs %}

Con el ajuste `mask_sensitive_inputs` habilitado, se muestran todos los textos y entradas excepto los que se consideran sensibles (contraseñas, correos electrónicos y números de teléfono).

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_SENSITIVE_INPUTS)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: .maskSensitiveInputs,
  imagePrivacyLevel: imagePrivacyLevel,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)
```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  TextAndInputPrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: TextAndInputPrivacyLevel.MASK_SENSITIVE_INPUTS,
}

SessionReplay.enable(config)

```
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        textAndInputPrivacyLevel: TextAndInputPrivacyLevel.maskSensitiveInputs,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_SENSITIVE_INPUTS)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

#### Mask all inputs
With the `mask_all_inputs` setting enabled, all inputs fields are masked in the replay.

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
.setTextAndInputPrivacy(TextAndInputPrivacy.MASK_ALL_INPUTS)
.build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: .maskAllInputs,
  imagePrivacyLevel: imagePrivacyLevel,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)

```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  TextAndInputPrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: TextAndInputPrivacyLevel.MASK_ALL_INPUTS,
}

SessionReplay.enable(config)
```
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        textAndInputPrivacyLevel: TextAndInputPrivacyLevel.maskAllInputs,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_ALL_INPUTS)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

#### Mask all {% #mask-all %}
With the `mask_all` setting enabled, all text and input fields are masked in the replay.

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_ALL)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: .maskAll,
  imagePrivacyLevel: imagePrivacyLevel,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)
```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  TextAndInputPrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: TextAndInputPrivacyLevel.MASK_ALL,
}

SessionReplay.enable(config)

```
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        textAndInputPrivacyLevel: TextAndInputPrivacyLevel.maskAll,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_ALL)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

### Image masking

By default, the `mask_all` setting is enabled for all images. With this setting enabled, all images on screen are masked.

{% if equals($platform, "flutter") %}
For performance reasons, large images (those exceeding 1000x1000 total pixels) are masked in Flutter, and will display "Large Image" in the Session Replay player.
{% /if %}

#### Mask all images
With the `mask_all` setting enabled, all images are replaced by placeholders labeled 'Image' in the replay.

{% img src="real_user_monitoring/session_replay/mobile/masking-image-mask-all.png" alt="What your application screen may resemble when `mask-all` is enabled." style="width:50%;" /%}

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_ALL)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: textAndInputPrivacyLevel,
  imagePrivacyLevel: .maskAll,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)

```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  ImagePrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  imagePrivacyLevel: ImagePrivacyLevel.MASK_ALL,
}

SessionReplay.enable(config)
```
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        imagePrivacyLevel: ImagePrivacyLevel.maskAll,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_ALL)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

#### Mask content images {% #mask-content-images %}
You can manage content masking while still allowing system or bundled images to be visible.

<!-- iOS and React Native -->
{% if includes($platform, ["ios", "react_native"]) %}
Use the `maskNonBundledOnly` setting to replace non-bundled images with a "Content Image" placeholder in the replay.

- In UIKit, the SDK can determine whether an image is bundled and can mask it accordingly.
- In SwiftUI, this determination isn't possible. Instead, the SDK uses a heuristic: if an image exceeds 100×100 points, it is assumed to be non-bundled and is masked.

{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
Select the `mask_large_only` setting, which replaces images with dimensions that exceed 100x100dp with a "Content Image" placeholder.

**Note**: These dimensions refer to the drawable resource, not the view's size.
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Select the `MASK_LARGE_ONLY` setting, which replaces images considered to be content images with a "Content Image" placeholder:

- On Android, images with dimensions that exceed 100x100dp. These dimensions refer to the drawable resource, not the view's size.
- On iOS, non-bundled images. In SwiftUI, the SDK uses a heuristic instead: if an image exceeds 100×100 pts, it is assumed to be non-bundled and is masked.

```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_LARGE_ONLY)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Android -->
{% if equals($platform, "android") %}
{% img src="real_user_monitoring/session_replay/mobile/masking-image-mask-large-only.png" alt="What your application screen may resemble when `mask_large_only` is enabled on Android." style="width:50%;" /%}

```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_LARGE_ONLY)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
{% img src="real_user_monitoring/session_replay/mobile/masking-image-mask-non-bundled-only.png" alt="What your application screen may resemble when `mask_non_bundled_only` is enabled on iOS." style="width:50%;" /%}

```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: textAndInputPrivacyLevel,
  imagePrivacyLevel: .maskNonBundledOnly,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)

```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  ImagePrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  imagePrivacyLevel: ImagePrivacyLevel.MASK_NON_BUNDLED_ONLY,
}

SessionReplay.enable(config)
```
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Bundled images are those that use `AssetImage` as their image provider.


```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        imagePrivacyLevel: ImagePrivacyLevel.maskNonAssetsOnly,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

#### Show all images
With the `mask_none` setting enabled, all images are shown in the replay.

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_NONE)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: textAndInputPrivacyLevel,
  imagePrivacyLevel: .maskNone,
  touchPrivacyLevel: touchPrivacyLevel
)
SessionReplay.enable(with: sessionReplayConfig)

```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  ImagePrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  imagePrivacyLevel: ImagePrivacyLevel.MASK_NONE,
}

SessionReplay.enable(config)
```
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setImagePrivacy(ImagePrivacy.MASK_NONE)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        imagePrivacyLevel: ImagePrivacyLevel.maskNone,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

### Touch masking {% #touch-masking %}
By default, the `hide` setting is enabled for all touches. With this setting enabled, all touches on screen are hidden.

#### Hide all touches {% #hide-all-touches %}
With the `hide` setting enabled, all touches that occur during the replay are hidden. This is the default setting.

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTouchPrivacy(TouchPrivacy.HIDE)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: textAndInputPrivacyLevel,
  imagePrivacyLevel: imagePrivacyLevel,
  touchPrivacyLevel: .hide
)
SessionReplay.enable(with: sessionReplayConfig)
```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  TouchPrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  touchPrivacyLevel: TouchPrivacyLevel.HIDE,
}

SessionReplay.enable(config)

```
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTouchPrivacy(TouchPrivacy.HIDE)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        touchPrivacyLevel: TouchPrivacyLevel.hide,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

#### Show all touches
With the `show` setting enabled, all touches that occur during the replay are shown.

<!-- Android -->
{% if equals($platform, "android") %}
```kotlin {% filename="application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTouchPrivacy(TouchPrivacy.SHOW)
  .build()
SessionReplay.enable(sessionReplayConfig)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
```swift {% filename="AppDelegate.swift" collapsible=true %}
let sessionReplayConfig = SessionReplay.Configuration(
  replaySampleRate: sampleRate,
  textAndInputPrivacyLevel: textAndInputPrivacyLevel,
  imagePrivacyLevel: imagePrivacyLevel,
  touchPrivacyLevel: .show
)
SessionReplay.enable(with: sessionReplayConfig)

```
{% /if %}
<!-- end iOS -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
```typescript {% filename="App.tsx" collapsible=true %}
import {
  SessionReplay,
  SessionReplayConfiguration,
  TouchPrivacyLevel,
} from "@datadog/mobile-react-native-session-replay";

const config: SessionReplayConfiguration = {
  replaySampleRate: sampleRate,
  touchPrivacyLevel: TouchPrivacyLevel.SHOW,
}

SessionReplay.enable(config)
```
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
```kotlin {% filename="Application.kt" collapsible=true %}
val sessionReplayConfig = SessionReplayConfiguration.Builder([sampleRate])
  .setTouchPrivacy(TouchPrivacy.SHOW)
  .build()
SessionReplay.enable(sessionReplayConfig)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
```dart {% collapsible=true %}
final configuration = DatadogConfiguration(
    // ...
)..enableSessionReplay(
    DatadogSessionReplayConfiguration(
        touchPrivacyLevel: TouchPrivacyLevel.show,
        replaySampleRate: replay,
    ),
);

```
{% /if %}
<!-- end Flutter -->

## Privacy overrides {% #privacy-overrides %}

<!-- .NET MAUI -->
{% if equals($platform, "maui") %}
View-level privacy overrides are not supported in the .NET MAUI SDK. Use the global privacy settings in the previous sections.
{% /if %}
<!-- end .NET MAUI -->

<!-- Privacy overrides (not supported in .NET MAUI) -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter"]) %}

The sections above describe the global masking levels that apply to the entire application. However, it is also possible to override these settings at the view level. The same privacy levels as above are available for text and inputs, images, touches, and an additional setting to completely hide a specific view.

To ensure overrides are recognized properly, they should be applied as early as possible in the view lifecycle. This prevents scenarios where Session Replay might process a view before applying the overrides.

Privacy overrides affect views and their descendants. This means that even if an override is applied to a view where it might have no immediate effect (for example, applying an image override to a text input), the override still applies to all child views.

Overrides operate using a "nearest parent" principle: if a view has an override, it uses that setting. Otherwise, it inherits the privacy level from the closest parent in the hierarchy with an override. If no parent has an override, the view defaults to the application's general masking level.


<!-- Android, iOS, Kotlin Multiplatform, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "flutter"]) %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
The Kotlin Multiplatform SDK exposes view-level overrides for iOS targets. To apply view-level overrides on Android targets, call the [Android SDK override APIs][5] from your Android source set.
{% /if %}
<!-- end Kotlin Multiplatform -->

### Text and input override {% #text-and-input-override %}

<!-- Android -->
{% if equals($platform, "android") %}
To override text and input privacy in Android classic view, use `setSessionReplayTextAndInputPrivacy` on a view instance and pass a value from the `TextAndInputPrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="application.kt" collapsible=true %}
// Set a text and input override on your view
myView.setSessionReplayTextAndInputPrivacy(TextAndInputPrivacy.MASK_SENSITIVE_INPUTS)
// Remove a text and input override from your view
myView.setSessionReplayTextAndInputPrivacy(null)

```

To override text and input privacy in Jetpack Compose, use `Modifier.sessionReplayTextAndInputPrivacy` on the modifier of a composable and pass a value from the `TextAndInputPrivacy` enum.

```kotlin {% filename="application.kt" collapsible=true %}
// Set a text and input override on your view
Text(modifier = Modifier
    .padding(16.dp)
    .sessionReplayTextAndInputPrivacy(textAndInputPrivacy = TextAndInputPrivacy.MASK_SENSITIVE_INPUTS),
  text = "Datadog"
)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
To override text and input privacy in UIKit views, use `dd.sessionReplayOverrides.textAndInputPrivacy` on a view instance and set a value from the `TextAndInputPrivacyLevel` enum. Setting it to `nil` removes the override.

```swift {% filename="AppDelegate.swift" collapsible=true %}
// Set a text and input override on your view
myView.dd.sessionReplayOverrides.textAndInputPrivacy = .maskSensitiveInputs
// Remove a text and input override from your view
myView.dd.sessionReplayOverrides.textAndInputPrivacy = nil

```

To override text and input privacy in SwiftUI, wrap your content with `SessionReplayPrivacyView` and configure the `textAndInputPrivacy` parameter. You can combine this with other privacy settings in the same view for better performance.

```swift {% filename="ContentView.swift" collapsible=true %}
struct ContentView: View {
    @State private var username = ""
    @State private var password = ""

    var body: some View {
        // Set a text and input override on your SwiftUI content
        SessionReplayPrivacyView(textAndInputPrivacy: .maskAllInputs) {
            VStack {
                Text("User Profile")
                TextField("Enter name", text: $username)
                SecureField("Password", text: $password)
            }
        }
    }
}
```
{% /if %}
<!-- end iOS -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
To override text and input privacy in Flutter, use the `SessionReplayPrivacy` widget to override the privacy settings for an entire widget tree. Setting
any value to `null` keeps the privacy values unchanged from values provided higher up the widget tree.

```dart {% collapsible=true %}
class MyWidget: StatelessWidget {
  Widget build() {
    return SessionReplayPrivacy(
      textAndInputPrivacyLevel: TextAndInputPrivacyLevel.maskAllInputs,
      child: TextField(
        decoration: InputDecoration(
          labelText: 'Simple Text Field',
        ),
      ),
    );
  }
}

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
To override text and input privacy on iOS, use `setSessionReplayTextAndInputPrivacy` on a `UIView` instance and pass a value from the `TextAndInputPrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="MainViewController.kt" collapsible=true %}
// Set a text and input override on your view
myView.setSessionReplayTextAndInputPrivacy(TextAndInputPrivacy.MASK_SENSITIVE_INPUTS)
// Remove a text and input override from your view
myView.setSessionReplayTextAndInputPrivacy(null)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

### Image override {% #image-override %}

<!-- Android -->
{% if equals($platform, "android") %}
To override image privacy in Android classic view, use `setSessionReplayImagePrivacy` on a view instance and pass a value from the `ImagePrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="application.kt" collapsible=true %}
// Set an image override on your view
myView.setSessionReplayImagePrivacy(ImagePrivacy.MASK_ALL)
// Remove an image override from your view
myView.setSessionReplayImagePrivacy(null)

```

To override image privacy in Jetpack Compose, use `Modifier.sessionReplayImagePrivacy` on the modifier of a composable and pass a value from the `ImagePrivacy` enum.

```kotlin {% filename="application.kt" collapsible=true %}
// Set a image privacy override on your image
Image(modifier = Modifier
  .padding(16.dp)
  .sessionReplayImagePrivacy(imagePrivacy = ImagePrivacy.MASK_ALL),
  painter = painterResource(id = R.drawable.ic_datadog),
  contentDescription = null
)
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
To override image privacy in UIKit views, use `dd.sessionReplayOverrides.imagePrivacy` on a view instance and set a value from the `ImagePrivacyLevel` enum. Setting it to `nil` removes the override.

```swift {% filename="AppDelegate.swift" collapsible=true %}
// Set an image override on your view
myView.dd.sessionReplayOverrides.imagePrivacy = .maskAll
// Remove an image override from your view
myView.dd.sessionReplayOverrides.imagePrivacy = nil

```

To override image privacy in SwiftUI, wrap your content with `SessionReplayPrivacyView` and configure the `imagePrivacy` parameter.

```swift {% filename="ContentView.swift" collapsible=true %}
struct ProfileView: View {
    let profileImageURL = URL(string: "https://example.com/profile.jpg")

    var body: some View {
        // Set an image privacy override on your SwiftUI content
        SessionReplayPrivacyView(imagePrivacy: .maskAll) {
            VStack {
                Image("userAvatar")
                    .resizable()
                    .frame(width: 60, height: 60)
                    .clipShape(Circle())

                AsyncImage(url: profileImageURL) { image in
                    image.resizable()
                } placeholder: {
                    ProgressView()
                }
                .frame(width: 100, height: 100)
            }
        }
    }
}
```
{% /if %}
<!-- end iOS -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
To override image privacy in Flutter, use the `SessionReplayPrivacy` widget to override the privacy settings for an entire widget tree. Setting
any value to `null` keeps the privacy values unchanged from values provided higher up the widget tree.

```dart {% collapsible=true %}
class MyWidget: StatelessWidget {
  Widget build() {
    return SessionReplayPrivacy(
      imagePrivacyLevel: ImagePrivacyLevel.maskAll,
      child: Image.asset('assets/my_image.png'),
    );
  }
}

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
To override image privacy on iOS, use `setSessionReplayImagePrivacy` on a `UIView` instance and pass a value from the `ImagePrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="MainViewController.kt" collapsible=true %}
// Set an image override on your view
myView.setSessionReplayImagePrivacy(ImagePrivacy.MASK_ALL)
// Remove an image override from your view
myView.setSessionReplayImagePrivacy(null)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

### Touch override {% #touch-override %}

<!-- Android -->
{% if equals($platform, "android") %}
To override touch privacy in Android classic view, use `setSessionReplayTouchPrivacy` on a view instance and pass a value from the `TouchPrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="application.kt" collapsible=true %}
// Set a touch override on your view
view.setSessionReplayTouchPrivacy(TouchPrivacy.HIDE)
// Remove a touch override from your view
view.setSessionReplayTouchPrivacy(null)

```

To override touch privacy in Jetpack Compose, use `Modifier.sessionReplayTouchPrivacy` on the modifier of a composable and pass a value from the `TouchPrivacy` enum.

```kotlin {% filename="application.kt" collapsible=true %}
// Set a touch privacy override on your view
Column(modifier = Modifier
  .padding(16.dp)
  .sessionReplayTouchPrivacy(touchPrivacy = TouchPrivacy.HIDE)){
  // Content
}
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
To override touch privacy in UIKit views, use `dd.sessionReplayOverrides.touchPrivacy` on a view instance and set a value from the `TouchPrivacyLevel` enum. Setting it to `nil` removes the override.

```swift {% filename="AppDelegate.swift" collapsible=true %}
// Set a touch override on your view
myView.dd.sessionReplayOverrides.touchPrivacy = .hide
// Remove a touch override from your view
myView.dd.sessionReplayOverrides.touchPrivacy = nil

```

To override touch privacy in SwiftUI, wrap your content with `SessionReplayPrivacyView` and configure the `touchPrivacy` parameter.

```swift {% filename="ContentView.swift" collapsible=true %}
struct SettingsView: View {
    @State private var sliderValue = 0.5

    var body: some View {
        // Set a touch privacy override on your SwiftUI content
        SessionReplayPrivacyView(touchPrivacy: .hide) {
            VStack(spacing: 20) {
                Button("Some Action") {
                    // Handle action
                }
                .padding()
                .background(Color.blue)
                .foregroundColor(.white)
                .cornerRadius(8)

                Slider(value: $sliderValue, in: 0...1) {
                    Text("Some Value")
                }
            }
            .padding()
        }
    }
}
```
{% /if %}
<!-- end iOS -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
To override touch privacy in Flutter, use the `SessionReplayPrivacy` widget to override the privacy settings for an entire widget tree. Setting
any value to `null` keeps the privacy values unchanged from values provided higher up the widget tree.

Enabling touch privacy affects the entire widget tree, and cannot be toggled back to "show" in children.

```dart {% collapsible=true %}
class MyWidget: StatelessWidget {
  Widget build() {
    return SessionReplayPrivacy(
      touchPrivacyLevel: TouchPrivacyLevel.hide,
      child: PinPadWidget(),
    );
  }
}

```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
To override touch privacy on iOS, use `setSessionReplayTouchPrivacy` on a `UIView` instance and pass a value from the `TouchPrivacy` enum. Passing `null` removes the override.

```kotlin {% filename="MainViewController.kt" collapsible=true %}
// Set a touch override on your view
myView.setSessionReplayTouchPrivacy(TouchPrivacy.HIDE)
// Remove a touch override from your view
myView.setSessionReplayTouchPrivacy(null)
```
{% /if %}
<!-- end Kotlin Multiplatform -->

### Hidden elements override {% #hidden-elements-override %}

For sensitive elements that need to be completely hidden, use the `hidden` setting.

When an element is `hidden`, it is replaced by a placeholder labeled as "Hidden" in the replay, and its subviews are not recorded.

**Note**: Marking a view as `hidden` does not prevent touch interactions from being recorded on that element. To hide touch interactions as well, use the [touch override](#touch-override) in addition to marking the element as hidden.

<!-- Android -->
{% if equals($platform, "android") %}
Use `setSessionReplayHidden(hide = true)` to hide the element. Setting `hide` to `false` removes the override.

```kotlin {% filename="application.kt" collapsible=true %}
// Mark a view as hidden
myView.setSessionReplayHidden(hide = true)
// Remove the override from the view
myView.setSessionReplayHidden(hide = false)

```

Use `Modifier.sessionReplayHide` to hide the element in Jetpack Compose.
```kotlin {% filename="application.kt" collapsible=true %}
// Mark a Column as hidden
Column(modifier = Modifier
  .padding(16.dp)
  .sessionReplayHide(hide = true)){
  // Content
}
```
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
In UIKit views, use `dd.sessionReplayOverrides.hide` to hide the element:

```swift {% filename="AppDelegate.swift" collapsible=true %}
// Mark a view as hidden
myView.dd.sessionReplayOverrides.hide = true
// Remove the override from the view
myView.dd.sessionReplayOverrides.hide = false

```

In SwiftUI, wrap your content with `SessionReplayPrivacyView` and set the `hide` parameter to `true`:

```swift {% filename="ContentView.swift" collapsible=true %}
struct PaymentView: View {
    @State private var cardNumber = ""
    @State private var cvv = ""

    var body: some View {
        // Mark SwiftUI content as hidden
        SessionReplayPrivacyView(hide: true) {
            VStack(spacing: 16) {
                Text("Payment Information")
                    .font(.headline)

                TextField("Card Number", text: $cardNumber)
                    .textFieldStyle(RoundedBorderTextFieldStyle())

                SecureField("CVV", text: $cvv)
                    .textFieldStyle(RoundedBorderTextFieldStyle())

                Text("Card ending in 1234")
                    .foregroundColor(.secondary)
            }
            .padding()
        }
    }
}
```

**Note**: Setting the `hidden` override to `nil` or `false` has the same effect—it disables the override.

### Combining privacy settings in SwiftUI {% #combining-privacy-settings-in-swiftui %}

Combine multiple privacy settings in one `SessionReplayPrivacyView` for different configurations. Datadog recommends **combining options in a single view rather than nesting multiple instances** to avoid adding unnecessary view layers.

```swift {% filename="ContentView.swift" collapsible=true %}
struct UserProfileView: View {
    @State private var userBio = ""
    @State private var cardNumber = ""

    var body: some View {
        VStack(spacing: 30) {
            // Preferred: Combine multiple privacy settings in one view
            SessionReplayPrivacyView(
                textAndInputPrivacy: .maskSensitiveInputs,
                imagePrivacy: .maskNonBundledOnly,
                touchPrivacy: .show
            ) {
                VStack(spacing: 20) {
                    // User profile section
                    HStack {
                        AsyncImage(url: URL(string: "https://example.com/profile.jpg")) { image in
                            image.resizable()
                        } placeholder: {
                            Circle().fill(Color.gray.opacity(0.3))
                        }
                        .frame(width: 60, height: 60)
                        .clipShape(Circle())

                        VStack(alignment: .leading) {
                            Text("John Doe")
                                .font(.headline)
                            TextField("Enter bio", text: $userBio)
                                .textFieldStyle(RoundedBorderTextFieldStyle())
                        }
                    }

                    Button("Save Profile") {
                        // Save action
                        print("Profile saved")
                    }
                    .padding()
                    .background(Color.blue)
                    .foregroundColor(.white)
                    .cornerRadius(8)
                }
                .padding()
            }

            // For completely different privacy requirements, use separate `SessionReplayPrivacyView` instances
            SessionReplayPrivacyView(hide: true) {
                VStack(spacing: 16) {
                    Text("Credit Card Information")
                        .font(.headline)
                    TextField("Card Number", text: $cardNumber)
                        .textFieldStyle(RoundedBorderTextFieldStyle())
                }
                .padding()
                .background(Color.gray.opacity(0.1))
                .cornerRadius(8)
            }
        }
        .padding()
    }
}

```

**Note**: Each `SessionReplayPrivacyView` introduces an additional native view layer. For optimal performance, prefer combining privacy settings instead of nesting multiple privacy views when possible.
{% /if %}
<!-- end iOS -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
To hide a widget tree in Flutter, use the `SessionReplayPrivacy` widget to override the privacy settings for an entire widget tree.

Hiding a widget tree affects the entire widget tree, and cannot be toggled back to `false` in children, as Session Replay stops processing widget trees that are marked with `hide`.

```dart {% collapsible=true %}
class MyWidget: StatelessWidget {
  Widget build() {
    return SessionReplayPrivacy(
      hide: true,
      child: PinPadWidget(),
    );
  }
}
```
{% /if %}
<!-- end Flutter -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
On iOS, use `setSessionReplayHidden` on a `UIView` instance to hide the element. Setting it to `false` removes the override.

```kotlin {% filename="MainViewController.kt" collapsible=true %}
// Mark a view as hidden
myView.setSessionReplayHidden(true)
// Remove the override from the view
myView.setSessionReplayHidden(false)

```
{% /if %}
<!-- end Kotlin Multiplatform -->

{% /if %}
<!-- end Android, iOS, Kotlin Multiplatform, or Flutter -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
Privacy overrides are fully supported in React Native starting from version `2.8.0` of the Datadog [React Native SDK][2]. Although the underlying functionality is shared with native Android and iOS platforms, the integration in React Native is designed to align with common React patterns.

### Behavior consistency

React Native's implementation is built on the same foundation as the native Android and iOS SDKs. As a result, you can rely on the privacy features behaving the same way across all three platforms.

### Usage with `SessionReplayView`

The SDK provides a set of React components under the `SessionReplayView` namespace, which are used to configure privacy settings within your React Native application.

To use them, import `SessionReplayView` as follows:

```typescript {% filename="App.tsx" %}
import { SessionReplayView } from "@datadog/mobile-react-native-session-replay";
```

This import provides access to four privacy-focused components.

Each of these components behaves like a regular React Native View, meaning they can be used anywhere you would typically use a View, with the addition of privacy-related behavior.

{% table %}
- Component
- Description
- Properties
---
- `SessionReplayView.Privacy`
- Adds support for customizing text, image, and touch privacy settings for its children.
- 
    - `textAndInputPrivacy?`: [TextAndInputPrivacyLevel](https://github.com/DataDog/dd-sdk-reactnative/blob/develop/packages/react-native-session-replay/src/SessionReplay.ts#L43)
    - `imagePrivacy?`: [ImagePrivacyLevel](https://github.com/DataDog/dd-sdk-reactnative/blob/develop/packages/react-native-session-replay/src/SessionReplay.ts#L15)
    - `touchPrivacy?`: [TouchPrivacyLevel](https://github.com/DataDog/dd-sdk-reactnative/blob/develop/packages/react-native-session-replay/src/SessionReplay.ts#L32)
    - `hide?`: `boolean`
---
- `SessionReplayView.MaskAll`
- Applies the most restrictive privacy settings (`MaskAll` or platform equivalent) to all children.
- 
    - `showTouch?`: `boolean`
---
- `SessionReplayView.MaskNone`
- Applies the least restrictive settings (`MaskNone` or platform equivalent). All child components are visible.
- _(No additional properties)_
---
- `SessionReplayView.Hide`
- Completely hides all child components from session replay.
- _(No additional properties)_
{% /table %}

### Integration approaches {% #integration-approaches %}

There are two ways to apply privacy overrides in React Native:
- Wrap specific components with a privacy-focused `SessionReplayView` to target only certain elements, or
- Replace an entire `<View>` with a `SessionReplayView` to apply privacy settings to a whole section of your UI.

This flexibility lets you control which parts of your app are masked or visible in session replays.

{% tabs %}

{% tab label="As wrappers" %}
Use `SessionReplayView` components to wrap specific parts of your UI where you want to override privacy settings.

For example, going from:

```typescript {% filename="App.tsx" %}
const App = () => {
  return (
    <View>
      {/* content */}
      <TextInput placeholder="First Name" value="Data" />
      <TextInput placeholder="Last Name" value="Dog" />
      {/* content */}
    </View>
  );
}

```

To:

```typescript {% filename="App.tsx" %}
const App = () => {
  return (
    <View>
      {/* content */}
      <SessionReplayView.MaskAll showTouch={true}>
      <TextInput placeholder="First Name" value="Data" />
      <TextInput placeholder="Last Name" value="Dog" />
      </SessionReplayView.MaskAll>
      {/* content */}
    </View>
  );
}
```
{% /tab %}

{% tab label="As replacements" %}
Replace an existing `<View>` with a `SessionReplayView` component directly. This is ideal when a view already encapsulates the section of the UI that needs modified privacy behavior.

For example, instead of:

```typescript {% filename="App.tsx" %}
const App = () => {
  return (
    <View>
      {/* content */}
    </View>
  );
}

```

You can use:

```typescript {% filename="App.tsx" %}
const App = () => {
  return (
    <SessionReplayView.MaskNone>
      {/* content */}
    </SessionReplayView.MaskNone>
  );
}
```
{% /tab %}
{% /tabs %}

### Combining privacy components {% #combining-privacy-components %}

You can freely combine the `SessionReplayView` components to apply different privacy settings to distinct sections of your UI. This is especially useful when you need a mix of hidden elements, masked input fields, and visible content within the same screen.

For example:

```typescript {% filename="App.tsx" %}
import { ImagePrivacyLevel, SessionReplayView, TextAndInputPrivacyLevel, TouchPrivacyLevel } from "@datadog/mobile-react-native-session-replay";

const App = () => {
  return (
    <SessionReplayView.Privacy
      textAndInputPrivacy={TextAndInputPrivacyLevel.MASK_SENSITIVE_INPUTS}
      imagePrivacy={ImagePrivacyLevel.MASK_NONE}
      touchPrivacy={TouchPrivacyLevel.SHOW}>
      {/* content */}
      <SessionReplayView.MaskAll showTouch={true}>
        {/* content */}
        <SessionReplayView.MaskNone>
          {/* content */}
        </SessionReplayView.MaskNone>
        {/* content */}
      </SessionReplayView.MaskAll>
        {/* content */}
      <SessionReplayView.Hide>
        {/* content */}
      </SessionReplayView.Hide>
    </SessionReplayView.Privacy>
  );
}
```
{% /if %}
<!-- end React Native -->

### Notas sobre WebViews {% #notes-on-webviews %}

- Las anulaciones de privacidad, aparte de las opciones `hidden` y `touch`, no son compatibles con WebViews. Puede gestionar la privacidad de los WebViews principalmente mediante los [ajustes de privacidad del SDK de navegador][1].
- Cuando un WebView se marca como `hidden`, se sustituye por un marcador de posición en la reproducción. Sin embargo, el propio WebView sigue recopilando y enviando datos. Para evitarlo, se recomienda utilizar los [ajustes de privacidad del SDK de navegador][1] para gestionar la privacidad de los WebViews, ya que proporcionan un control más específico.
{% /if %}
<!-- end Privacy overrides (not supported in .NET MAUI) -->

## Cómo y qué datos se enmascaran {% #how-and-what-data-is-masked %}

Esta sección describe cómo gestiona el grabador de Datadog el enmascaramiento según el tipo de datos y cómo se definen dichos datos.

### Estrategias de enmascaramiento de texto {% #text-masking-strategies %}

Según cómo haya configurado los ajustes de privacidad, el tipo de texto y la sensibilidad de los datos, las reglas de enmascaramiento de Datadog aplican diferentes estrategias a los distintos tipos de campos de texto.

| Estrategia de enmascaramiento de texto | Descripción | Ejemplo |
|-----------------------|-------------|---------|
| Sin enmascarar | El texto se muestra en la reproducción de la sesión | `"Hello world"` → `"Hello world"` |
| Máscara que preserva espacios | Cada carácter visible se sustituye por una "x" minúscula | `"Hello world"` → `"xxxxx xxxxx"` |
| Máscara de longitud fija | Todo el campo de texto se sustituye por una constante de tres asteriscos (***) | `"Hello world"` → `"***"`

Teniendo en cuenta las estrategias de texto anteriores, tiene varias opciones si desea anular la regla de privacidad predeterminada de `mask` en su configuración.

El siguiente gráfico muestra cómo Datadog aplica diferentes estrategias de enmascaramiento de texto a los siguientes tipos de texto mediante las reglas que ha establecido en su configuración.

| Tipo | Allow all | Mask all | Mask user input |
|------|-------------|------------|-------------------|
| [Texto sensible](#sensitive-text) | Máscara de longitud fija | Máscara de longitud fija | Máscara de longitud fija |
| [Texto de entrada y de opción](#input-and-option-text) | Sin enmascarar | Máscara de longitud fija | Máscara de longitud fija |
| [Texto estático](#static-text) | Sin enmascarar | Máscara que preserva espacios | Sin enmascarar |
| [Texto de sugerencia](#hint-text) | Sin enmascarar | Máscara de longitud fija | Sin enmascarar |

### Definiciones de enmascaramiento de texto {% #text-masking-definitions %}

A continuación se describe cómo trata el grabador de Datadog cada tipo de texto.

#### Texto sensible {% #sensitive-text %}
El texto sensible incluye contraseñas, correos electrónicos y números de teléfono marcados de una forma específica de la plataforma,
y otras formas de sensibilidad en el texto disponibles para cada plataforma.

<!-- Android -->
{% if equals($platform, "android") %}
El texto sensible puede detectarse en:

- Edit Text
- Información de dirección
{% /if %}

<!-- iOS -->
{% if equals($platform, "ios") %}
El texto sensible puede detectarse en:

- Text Field
- Text View
- Información de dirección
- Números de tarjeta de crédito
- Códigos de un solo uso
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
El texto sensible puede detectarse en:

- Text Field (iOS)
- Text View (iOS)
- Edit Text (Android)
- Información de dirección (iOS, Android)
- Números de tarjeta de crédito (iOS)
- Códigos de un solo uso (iOS)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
El texto sensible puede detectarse en:

- Text Field (iOS)
- Text View (iOS)
- Edit Text (Android)
- Información de dirección (iOS, Android)
- Números de tarjeta de crédito (iOS)
- Códigos de un solo uso (iOS)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
El texto sensible se detecta comprobando los miembros `obscureText` y `keyboardType` del widget `EditableText`,
que son proporcionados por la mayoría de los widgets de tipo `TextField`.

Los siguientes `TextInputType` se consideran sensibles:

- `TextInputType.name`
- `TextInputType.phone`
- `TextInputType.emailAddress`
- `TextInputType.streetAddress`
- `TextInputType.twitter`
- `TextInputType.visiblePassword`
{% /if %}
<!-- end Flutter -->

#### Texto de entrada y de opción {% #input-and-option-text %}

El texto de entrada y de opción es el texto introducido por el usuario con un teclado u otro dispositivo de entrada de texto, o un valor personalizado (no genérico) en los elementos de selección.

Esto incluye lo siguiente:

<!-- iOS -->
{% if equals($platform, "ios") %}
- Texto introducido por el usuario en:
  - Text Field
  - Text View
- Opciones seleccionadas por el usuario en:
  - Value Picker
  - Segment
- Exclusiones notables:
  - Textos de marcador de posición (sugerencias) en Text Field y Text View (no introducidos por el usuario)
  - Textos no editables en Text View
  - Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Texto introducido por el usuario en:
  - Edit Text
- Opciones seleccionadas por el usuario en:
  - Value Picker
  - Drop Down List
- Exclusiones notables:
  - Textos de marcador de posición (sugerencias) en Edit Text (no introducidos por el usuario)
  - Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Texto introducido por el usuario en:
  - Text Field (iOS)
  - Text View (iOS)
  - Edit Text (Android)
- Opciones seleccionadas por el usuario en:
  - Value Picker (iOS + Android)
  - Segment (iOS)
  - Drop Down List (Android)
- Exclusiones notables:
  - Textos de marcador de posición (sugerencias) en Text Field, Text View y Edit Text (no introducidos por el usuario)
  - Textos no editables en Text View (iOS).
  - Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Texto introducido por el usuario en:
  - Text Field (iOS)
  - Text View (iOS)
  - Edit Text (Android)
- Opciones seleccionadas por el usuario en:
  - Value Picker (iOS, Android)
  - Segment (iOS)
  - Drop Down List (Android)

Exclusiones notables:
- Textos de marcador de posición (sugerencias) en Text Field, Text View y Edit Text (no introducidos por el usuario)
- Textos no editables en Text View (iOS)
- Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Texto introducido por el usuario en EditableText, que se utiliza en:
  - TextField
  - CupertinoTextField
  - muchas implementaciones personalizadas de TextField
- Exclusiones notables:
  - Textos de marcador de posición (sugerencias) en Text Field y Text View (no introducidos por el usuario)
  - Texto en Text Decorations (no introducido por el usuario)
  - Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}

#### Texto estático {% #static-text %}
El texto estático es cualquier texto que no sea introducido directamente por el usuario. Esto incluye lo siguiente.

Todos los textos en:

<!-- iOS -->
{% if equals($platform, "ios") %}
- Textos en Text View no editables
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles, no considerados "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Títulos de Checkbox y Radio Button
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles, no considerados "elementos de entrada del usuario", como Tabs
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Títulos de Checkbox y Radio Button (Android)
- Textos en Text View no editables (iOS)
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles, no considerados "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar (iOS), o Tabs (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Títulos de Checkbox y Radio Button (Android)
- Textos en Text View no editables (iOS)
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual del Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar (iOS), o Tabs (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Títulos de Checkbox y Radio Button
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual del Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Text, Tab Bar y Bottom Navigation Bar
{% /if %}

#### Texto de sugerencia {% #hint-text %}
El texto de sugerencia es texto estático en elementos de texto editables o selectores de opciones que se muestra cuando no se proporciona ningún valor. Esto incluye:

<!-- iOS -->
{% if equals($platform, "ios") %}
- Marcadores de posición en Text Field
- Marcadores de posición en Text View
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Textos de sugerencia en Edit Text
- Indicaciones en listas Drop Down
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Marcadores de posición en Text Field (iOS), Text View (iOS)
- Textos de sugerencia en Edit Text (Android)
- Indicaciones en listas Drop Down (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Marcadores de posición en Text Field (iOS), Text View (iOS)
- Textos de sugerencia en Edit Text (Android)
- Indicaciones en listas Drop Down (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Elementos InputDecoration en TextView
- Placeholder text in CupertinoTextField
{% /if %}

### Enmascaramiento de apariencia {% #appearance-masking %}

El siguiente gráfico muestra cómo se aplican distintas estrategias de enmascaramiento de apariencia a los tipos de texto que se indican a continuación, según las reglas establecidas en la configuración.

| Type | Allow all | Mask all | Mask user input |
|------|-------------|------------|-------------------|
| [Atributos reveladores](#revealing-attributes) |  | {% x/ %}  | {% x/ %}  |
| [Otros atributos](#other-attributes) |  |  |  |

#### Atributos reveladores {% #revealing-attributes %}
Los atributos reveladores son aquellos que pueden revelar o sugerir el valor de los elementos de entrada y pueden utilizarse para deducir lo que ha introducido o seleccionado un usuario.

Esto incluye:

<!-- iOS -->
{% if equals($platform, "ios") %}
**Formas**
- Fondo de la opción seleccionada en Segment
- Círculo que rodea la fecha seleccionada en un Date Picker
- Indicador de un Slider

**Atributos de texto**
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker
- La posición de la primera y la última opción en Value Picker
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
**Formas**
- Marca de selección en Checkbox
- Indicador de un Slider

**Atributos de texto**
- La posición de la primera y la última opción en Value Picker
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
**Formas**
- Fondo de la opción seleccionada en Segment (iOS)
- Círculo que rodea la fecha seleccionada en Date Picker (iOS)
- Marca de selección en Checkbox (Android)
- Indicador de un Slider (iOS, Android)

**Atributos de texto**
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker (iOS)
- La posición de la primera y la última opción en Value Picker (iOS, Android)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
##### Formas {% #shapes %}
- Fondo de la opción seleccionada en Segment (iOS)
- Círculo que rodea la fecha seleccionada en Date Picker (iOS)
- Marca de selección en Checkbox (Android)
- Indicador de un Slider (iOS, Android)

##### Atributos de texto {% #text-attributes %}
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker (iOS)
- La posición de la primera y la última opción en Value Picker (iOS, Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
**Formas**
- Fondo de la opción seleccionada en Segment
- Círculo que rodea la fecha seleccionada en un Date Picker
- Indicador de un Slider

**Atributos de texto**
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker
- La posición de la primera y la última opción en Value Picker
{% /if %}

### Interacciones táctiles {% #touch-interactions %}

El siguiente gráfico muestra cómo aplicamos diferentes estrategias de interacción táctil a los siguientes tipos de texto, utilizando las reglas definidas en la configuración. Aunque cualquier interacción que ocurra en un teclado en pantalla está enmascarada, las interacciones con otros elementos no lo están.

| Type | Allow all | Mask all | Mask user input |
|------|-------------|------------|-------------------|
| [Otros atributos](#other-attributes) |  |  |  |
| [Teclado en pantalla](#on-screen-keyboard) | {% x/ %}  | {% x/ %}  | {% x/ %}  |

### Enmascaramiento de imagen {% #image-masking-definition %}

El siguiente gráfico muestra cómo Datadog aplica diferentes estrategias de enmascaramiento de imagen:

{% table %}
- Tipo
- Mask None
- 
  {% if equals($platform, "android") %}Mask Large Only{% /if %}
  {% if equals($platform, "ios") %}Mask Non Bundled Only{% /if %}
  {% if equals($platform, "kotlin_multiplatform") %}Mask Large Only{% /if %}
  {% if equals($platform, "react_native") %}Mask Large Only (Android) / Mask Non Bundled Only (iOS){% /if %}
  {% if equals($platform, "flutter") %}Mask Non Assets Only{% /if %}
- Mask All
---
- Imagen de contenido
- Mostrada
- Enmascarada
- Enmascarada
---
- Imagen del sistema
- Mostrada
- Mostrada
- Enmascarada
{% /table %}
{% /if %}
<!-- end Android, iOS, React Native, or Flutter -->

[1]: /es/session_replay/privacy_options/?platform=browser
[2]: https://github.com/DataDog/dd-sdk-reactnative
[3]: https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_data_attributes
[4]: /es/help
[5]: /es/security/sensitive_data_scanner/setup/telemetry_data/?tab=logs#mask-action
[6]: /es/real_user_monitoring/setup/additional_plugins/?platform=browser
