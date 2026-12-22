<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

## Descripción general {% #overview %}

Session Replay proporciona controles de privacidad para ayudar a garantizar que las organizaciones de cualquier escala no expongan datos confidenciales o personales. Los datos se almacenan en instancias de nube administradas por Datadog y se cifran en reposo.

Las opciones de privacidad predeterminadas para Session Replay protegen la privacidad del usuario final y evitan que se recopile información confidencial de la organización.

{% if equals($platform, "browser") %}
Al habilitar Session Replay, puede enmascarar automáticamente elementos confidenciales para que no se graben a través del SDK de RUM para navegadores. Cuando los datos están enmascarados, esos datos no se recopilan en su forma original mediante los SDK de Datadog y, por lo tanto, no se envían al backend.
{% /if %}
{% if equals($platform, "electron") %}
Al habilitar Session Replay para Electron, puede enmascarar automáticamente elementos confidenciales para que no se graben en los procesos de renderizado. Cuando los datos están enmascarados, esos datos no se recopilan en su forma original mediante los SDK de Datadog y, por lo tanto, no se envían al backend.
{% /if %}
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
Al habilitar Mobile Session Replay, puede enmascarar automáticamente elementos confidenciales para que no se graben a través del SDK de RUM para dispositivos móviles. Cuando los datos están enmascarados, esos datos no se recopilan en su forma original mediante los SDK de Datadog y, por lo tanto, no se envían al backend.
{% /if %}

**Nota**: El enmascaramiento de Session Replay es permanente y no se puede revertir más tarde. Esto difiere del [enmascaramiento de Sensitive Data Scanner][5], que ofusca los valores coincidentes en la ingesta pero permite a los usuarios con el permiso `Data Scanner Unmask` ver el valor original.

<!-- Browser -->
{% if equals($platform, "browser") %}
## Configuración {% #configuration %}

{% alert level="danger" %}
`defaultPrivacyLevel` y `mask-user-input` están disponibles en el SDK v3.6.0+.
{% /alert %}

Para habilitar sus ajustes de privacidad, establezca `defaultPrivacyLevel` en `mask`, `mask-user-input` o `allow` en su configuración de JavaScript.

**Nota**: Si no se especifica el ajuste de privacidad al habilitar Session Replay, `mask` se habilita de forma predeterminada.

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

Después de actualizar su configuración, puede modificar la configuración de los elementos de sus documentos HTML con las siguientes opciones de privacidad.

### Modo de enmascaramiento {% #mask-mode %}

Establecer `defaultPrivacyLevel` en el modo `mask` enmascara todo el texto HTML, la entrada del usuario, las imágenes, el contenido de canvas, los enlaces y los [atributos `data-*`][3]. El texto de su aplicación se reemplaza con `X`, lo que convierte la página en un esquema visual.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-all.png" alt="Modo de enmascaramiento" style="width:100%;" /%}

**Nota**: Los datos enmascarados no se almacenan en los servidores de Datadog.

### Modo de enmascaramiento de entradas del usuario {% #mask-user-input-mode %}

Enmascara la mayoría de los campos de formulario, como los campos de entrada, las áreas de texto y los valores de las casillas de verificación, mientras registra el resto del texto tal cual. Los campos de entrada se reemplazan con tres asteriscos (`***`) y las áreas de texto se ofuscan con caracteres `x` que preservan los espacios.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-input.png" alt="Modo de enmascaramiento de entradas del usuario" style="width:100%;" /%}

### Modo sin enmascaramiento {% #allow-mode %}

Registra todo sin enmascarar.

{% img src="real_user_monitoring/session_replay/browser-privacy-allow-all.png" alt="Modo sin enmascaramiento" style="width:100%;" /%}

## Opciones de privacidad {% #privacy-options %}

### Modificar la configuración de un elemento HTML {% #override-an-html-element %}

Puede establecer un valor predeterminado para toda la aplicación y etiquetar el nivel de privacidad de un elemento HTML individual mediante uno de dos métodos:

1. Un atributo HTML como `data-dd-privacy="allow" | "mask" | "hidden" | "mask-user-input"` o
2. Un nombre de clase HTML como `class="dd-privacy-allow" | "dd-privacy-mask-user-input" | "dd-privacy-mask" | "dd-privacy-hidden"`.

El siguiente ejemplo muestra cómo puede modificar la configuración de determinados elementos en su HTML para personalizar la ofuscación:

```html
<div class="line-item" data-dd-privacy="allow">
    <div class="label">Order Value</div>
    <div class="value">
        $<span data-dd-privacy="mask">50.00</span>
    </div>
</div>
```

El monto en dólares en el carrito se reemplaza con asteriscos.

{% img src="real_user_monitoring/session_replay/example-mask.png" alt="Ejemplo de cómo el modo de enmascaramiento ofusca el monto en dólares" style="width:70%;" /%}

## Restricciones de privacidad {% #privacy-restrictions %}

Para proteger la privacidad del usuario final, independientemente de su configuración de privacidad, los siguientes elementos HTML **siempre se enmascaran**:
- Campos de entrada de tipo `password`, `email` y `tel`
- Elementos con atributos `autocomplete`, como los que contienen números de tarjetas de crédito, fechas de vencimiento y códigos de seguridad

## Opciones de privacidad avanzadas {% #advanced-privacy-options %}

### Ocultar completamente un elemento {% #completely-hide-an-element %}

`hidden` es una configuración de privacidad avanzada que oculta completamente elementos específicos en lugar de ofuscar el texto.

Si le preocupa la cantidad de elementos visibles en los campos confidenciales, habilite `hidden` para esos elementos específicos. Estos elementos HTML se reemplazan con un bloque gris al momento de la grabación.

En este ejemplo de una sesión reproducida, el nombre de usuario en la barra de navegación de Datadog está ofuscado.

{% img src="real_user_monitoring/session_replay/hidden.png" alt="Ejemplo de cómo el modo oculto ofusca un nombre de usuario" style="width:60%;" /%}

### Anular el nombre de la acción {% #override-the-action-name %}

Para ofuscar el nombre de acción predeterminado y actualizar la convención de nomenclatura para acciones individuales, establezca la anulación para los nombres de sus acciones individuales.

Puede cambiar el nombre de la acción predeterminada anulando el nombre de un elemento HTML específico con un nombre más general. De forma predeterminada, Datadog muestra el nombre de anulación personalizado.

Por ejemplo, anule el siguiente nombre con `<div data-dd-action-name="Address" > → Action: "Click on Address"`.

Casos de uso adicionales para anular el nombre de acción predeterminado incluyen enmascarar datos confidenciales en el RUM Explorer y optimizar sus análisis y búsquedas con convenciones de nomenclatura personalizadas.

### Enmascarar nombres de acciones {% #mask-action-names %}
De forma predeterminada, si desea enmascarar todos los nombres de acciones, puede usar la opción `enablePrivacyForActionName` junto con la configuración de privacidad `mask`. Esta operación sustituye automáticamente todos los nombres de acciones no anulados por el marcador de posición `Masked Element`. Esta configuración también está diseñada para ser compatible con los [atributos de anulación HTML](#override-an-html-element) existentes.

Para mantener visibles los nombres de acciones útiles y el texto de Session Replay mientras se enmascaran los datos confidenciales, utilice el [complemento de privacidad][6]. El complemento genera una lista de permitidos de cadenas estáticas y seguras en el momento de la compilación. Con el nivel de privacidad `mask-unless-allowlisted`, el SDK muestra solo el texto que coincide con la lista de permitidos.

{% alert level="info" %}
Datadog está trabajando para agregar más funciones de privacidad a RUM y Session Replay. ¿Tiene algo en mente que le gustaría ver? [Comuníquese con el soporte de Datadog][4].
{% /alert %}
{% /if %}
<!-- end Browser -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## Configuración {% #configuration-1 %}

Para habilitar su configuración de privacidad, establezca `defaultPrivacyLevel` en `mask`, `mask-user-input` o `allow` en la llamada a `init` del proceso principal. Si no se especifica la configuración de privacidad, `mask` se habilita de forma predeterminada.

```typescript
await init({
  // ...
  sessionReplaySampleRate: 100,
  defaultPrivacyLevel: 'mask', // 'mask' | 'allow' | 'mask-user-input'
});
```

El SDK aplica el `defaultPrivacyLevel` del proceso principal al grabador de cada renderizador, por lo que el enmascaramiento se aplica de extremo a extremo. Se ignora un `defaultPrivacyLevel` establecido en la llamada a `datadogRum.init` del renderizador.

Los renderizadores se graban mediante el SDK del navegador. Para saber qué enmascara cada nivel de privacidad, las anulaciones de elementos HTML y los elementos que siempre están enmascarados, consulte las [opciones de privacidad del navegador][1].
{% /if %}
<!-- end Electron -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## Enmascaramiento detallado {% #fine-grained-masking %}

Al utilizar los modos de enmascaramiento a continuación, puede anular la configuración predeterminada por aplicación. El enmascaramiento es granular, lo que significa que puede anular el enmascaramiento de texto y entradas, imágenes y toques de forma individual para crear una configuración personalizada que se adapte a sus necesidades.

### Enmascaramiento de texto y entradas {% #text-and-input-masking %}

De forma predeterminada, la configuración `mask_all` está habilitada para todos los datos. Con esta configuración habilitada, todo el texto y el contenido de entrada en la pantalla se enmascaran, como se muestra a continuación.

{% img src="real_user_monitoring/session_replay/mobile/masking-mode-mask-all-2.png" alt="Cómo podría verse la pantalla de su aplicación cuando `mask` está habilitado." style="width:50%;" /%}

#### Enmascarar entradas confidenciales {% #mask-sensitive-inputs %}

Con la configuración `mask_sensitive_inputs` habilitada, se muestran todo el texto y todas las entradas, excepto las entradas consideradas confidenciales (contraseñas, correos electrónicos y números de teléfono).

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

- Las anulaciones de privacidad, aparte de las opciones `hidden` y `touch`, no son compatibles con WebViews. Principalmente puede administrar su privacidad utilizando la [configuración de privacidad del SDK del navegador][1].
- Cuando un WebView se marca como `hidden`, se reemplaza por un marcador de posición en la reproducción. Sin embargo, el WebView en sí continúa recopilando y enviando datos. Para evitar esto, se recomienda utilizar la [configuración de privacidad del SDK del navegador][1] para administrar la privacidad de WebView, ya que proporciona un control más específico.
{% /if %}
<!-- end Privacy overrides (not supported in .NET MAUI) -->

## Cómo y qué datos se enmascaran {% #how-and-what-data-is-masked %}

Esta sección describe cómo el grabador de Datadog maneja el enmascaramiento según el tipo de datos y cómo se definen esos datos.

### Estrategias de enmascaramiento de texto {% #text-masking-strategies %}

Dependiendo de cómo haya configurado sus ajustes de privacidad, el tipo de texto y la sensibilidad de los datos, las reglas de enmascaramiento de Datadog aplican diferentes estrategias a diferentes tipos de campos de texto.

| Estrategia de enmascaramiento de texto | Descripción | Ejemplo |
|-----------------------|-------------|---------|
| Sin enmascaramiento | El texto se revela en la reproducción de la sesión | `"Hello world"` → `"Hello world"` |
| Máscara que preserva espacios | Cada carácter visible se reemplaza con una "x" minúscula | `"Hello world"` → `"xxxxx xxxxx"` |
| Máscara de longitud fija | Todo el campo de texto se reemplaza con una constante de tres asteriscos (***) | `"Hello world"` → `"***"`

Con las estrategias de enmascaramiento de texto anteriores en mente, tiene algunas opciones si desea anular la regla de privacidad predeterminada de `mask` en su configuración.

El siguiente gráfico muestra cómo Datadog aplica diferentes estrategias de enmascaramiento de texto a los tipos de texto indicados a continuación, según las reglas que configuró.

| Tipo | Permitir todo | Enmascarar todo | Enmascarar entrada del usuario |
|------|-------------|------------|-------------------|
| [Texto sensible](#sensitive-text) | Máscara de longitud fija | Máscara de longitud fija | Máscara de longitud fija |
| [Texto de entrada y opción](#input-and-option-text) | Sin enmascaramiento | Máscara de longitud fija | Máscara de longitud fija |
| [Texto estático](#static-text) | Sin enmascaramiento | Máscara que preserva espacios | Sin enmascaramiento |
| [Texto de sugerencia](#hint-text) | Sin enmascaramiento | Máscara de longitud fija | Sin enmascaramiento |

### Definiciones de enmascaramiento de texto {% #text-masking-definitions %}

A continuación encontrará una descripción de cómo el grabador de Datadog trata cada tipo de texto.

#### Texto sensible {% #sensitive-text %}
El texto sensible incluye contraseñas, correos electrónicos y números de teléfono marcados de una manera específica para cada plataforma,
y otras formas de texto sensible disponibles en cada plataforma.

<!-- Android -->
{% if equals($platform, "android") %}
El texto sensible puede detectarse en:

- Campo de edición de texto
- Información de dirección
{% /if %}

<!-- iOS -->
{% if equals($platform, "ios") %}
El texto sensible puede detectarse en:

- Campo de texto
- Vista de texto
- Información de dirección
- Números de tarjeta de crédito
- Códigos de un solo uso
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
El texto sensible puede detectarse en:

- Campo de texto (iOS)
- Vista de texto (iOS)
- Campo de edición de texto (Android)
- Información de dirección (iOS, Android)
- Números de tarjeta de crédito (iOS)
- Códigos de un solo uso (iOS)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
El texto sensible puede detectarse en:

- Campo de texto (iOS)
- Vista de texto (iOS)
- Campo de edición de texto (Android)
- Información de dirección (iOS, Android)
- Números de tarjeta de crédito (iOS)
- Códigos de un solo uso (iOS)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
El texto sensible se detecta verificando los miembros `obscureText` y `keyboardType` del widget `EditableText`,
que son proporcionados por la mayoría de los widgets tipo `TextField`.

Los siguientes `TextInputType` se consideran sensibles:

- `TextInputType.name`
- `TextInputType.phone`
- `TextInputType.emailAddress`
- `TextInputType.streetAddress`
- `TextInputType.twitter`
- `TextInputType.visiblePassword`
{% /if %}
<!-- end Flutter -->

#### Texto de entrada y opción {% #input-and-option-text %}

El texto de entrada y opción es el texto ingresado por el usuario con un teclado u otro dispositivo de entrada de texto, o un valor personalizado (no genérico) en elementos de selección.

Esto incluye lo siguiente:

<!-- iOS -->
{% if equals($platform, "ios") %}
- Texto ingresado por el usuario en:
  - Campo de texto
  - Vista de texto
- Opciones seleccionadas por el usuario en:
  - Selector de valores
  - Segmento
- Exclusiones notables:
  - Textos de marcador de posición (sugerencia) en el campo de texto y la vista de texto (no ingresados por el usuario)
  - Textos no editables en la vista de texto
  - Etiquetas de mes, día y año en el selector de fecha (valores genéricos)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Texto ingresado por el usuario en:
  - Campo de edición de texto
- Opciones seleccionadas por el usuario en:
  - Selector de valores
  - Lista desplegable
- Exclusiones notables:
  - Textos de marcador de posición (sugerencia) en el campo de edición de texto (no ingresados por el usuario)
  - Etiquetas de mes, día y año en el selector de fecha (valores genéricos)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Texto ingresado por el usuario en:
  - Campo de texto (iOS)
  - Vista de texto (iOS)
  - Campo de edición de texto (Android)
- Opciones seleccionadas por el usuario en:
  - Selector de valores (iOS + Android)
  - Segmento (iOS)
  - Lista desplegable (Android)
- Exclusiones notables:
  - Textos de marcador de posición (sugerencia) en el campo de texto, la vista de texto y el campo de edición de texto (no ingresados por el usuario)
  - Textos no editables en la vista de texto (iOS).
  - Etiquetas de mes, día y año en el selector de fecha (valores genéricos)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Texto ingresado por el usuario en:
  - Campo de texto (iOS)
  - Vista de texto (iOS)
  - Campo de edición de texto (Android)
- Opciones seleccionadas por el usuario en:
  - Selector de valores (iOS, Android)
  - Segmento (iOS)
  - Lista desplegable (Android)

Exclusiones notables:
- Textos de marcador de posición (sugerencia) en el campo de texto, la vista de texto y el campo de edición de texto (no ingresados por el usuario)
- Textos no editables en la vista de texto (iOS)
- Etiquetas de mes, día y año en el selector de fecha (valores genéricos)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Texto ingresado por el usuario en EditableText, el cual se utiliza en:
  - TextField
  - CupertinoTextField
  - muchas implementaciones personalizadas de TextField
- Exclusiones notables:
  - Textos de marcador de posición (sugerencia) en el campo de texto y la vista de texto (no ingresados por el usuario)
  - Texto en Text Decorations (no ingresado por el usuario)
  - Etiquetas de mes, día y año en Date Picker (valores genéricos)
{% /if %}

#### Texto estático {% #static-text %}
El texto estático es cualquier texto que no sea ingresado directamente por el usuario. Esto incluye lo siguiente.

Todos los textos en:

<!-- iOS -->
{% if equals($platform, "ios") %}
- Textos en Text View no editable
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Títulos de Checkbox y Radio Button
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Tabs
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Títulos de Checkbox y Radio Button (Android)
- Textos en Text View no editable (iOS)
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar (iOS), o Tabs (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Títulos de Checkbox y Radio Button (Android)
- Textos en Text View no editable (iOS)
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
- Otros controles que no se consideran "elementos de entrada del usuario", como Labels, Tab Bar y Navigation Bar (iOS), o Tabs (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Títulos de Checkbox y Radio Button
- Etiquetas de mes, día y año en el selector de fecha y hora
- Valores actualizados en respuesta a la interacción gestual con elementos de entrada, como el valor actual de Slider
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
- Sugerencias en Edit Text
- Indicaciones en listas de Drop Down
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Marcadores de posición en Text Field (iOS) y Text View (iOS)
- Sugerencias en Edit Text (Android)
- Indicaciones en listas de Drop Down (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Marcadores de posición en Text Field (iOS), Text View (iOS)
- Sugerencias en Edit Text (Android)
- Indicaciones en listas de Drop Down (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Elementos InputDecoration en TextView
- Texto de marcador de posición en CupertinoTextField
{% /if %}

### Enmascaramiento de apariencia {% #appearance-masking %}

El siguiente gráfico muestra cómo aplicamos diferentes estrategias de enmascaramiento de apariencia, utilizando las reglas que estableció en su configuración, a los siguientes tipos de texto.

| Tipo | Permitir todo | Enmascarar todo | Enmascarar entrada de usuario |
|------|-------------|------------|-------------------|
| [Atributos reveladores](#revealing-attributes) |  | {% x/ %}  | {% x/ %}  |
| [Otros atributos](#other-attributes) |  |  |  |

#### Atributos reveladores {% #revealing-attributes %}
Los atributos reveladores son atributos que pueden revelar o sugerir el valor de los elementos de entrada y pueden utilizarse para inferir la entrada o selección de un usuario.

Esto incluye:

<!-- iOS -->
{% if equals($platform, "ios") %}
**Formas**
- Fondo de la opción seleccionada en Segment
- Círculo que rodea la fecha seleccionada en un selector de fecha
- Control móvil de Slider

**Atributos de texto**
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker
- La posición de la primera y la última opción en Value Picker
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
**Formas**
- Marca de selección en Checkbox
- Control móvil de Slider

**Atributos de texto**
- La posición de la primera y la última opción en Value Picker
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
**Formas**
- Fondo de la opción seleccionada en Segment (iOS)
- Círculo que rodea la fecha seleccionada en Date Picker (iOS)
- Marca de selección en Checkbox (Android)
- Control móvil de Slider (iOS, Android)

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
- Control móvil de Slider (iOS, Android)

##### Atributos de texto {% #text-attributes %}
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker (iOS)
- La posición de la primera y la última opción en Value Picker (iOS, Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
**Formas**
- Fondo de la opción seleccionada en Segment
- Círculo que rodea la fecha seleccionada en un selector de fecha
- Control móvil de Slider

**Atributos de texto**
- El color de una etiqueta que muestra la fecha seleccionada en Date Picker
- La posición de la primera y la última opción en Value Picker
{% /if %}

### Interacciones táctiles {% #touch-interactions %}

El siguiente gráfico muestra cómo aplicamos diferentes estrategias de interacción táctil, utilizando las reglas que configuró, a los tipos de texto a continuación. Si bien cualquier interacción que ocurra en un teclado en pantalla está enmascarada, las interacciones con otros elementos no lo están.

| Tipo | Permitir todo | Enmascarar todo | Enmascarar entrada de usuario |
|------|-------------|------------|-------------------|
| [Otros atributos](#other-attributes) |  |  |  |
| [Teclado en pantalla](#on-screen-keyboard) | {% x/ %}  | {% x/ %}  | {% x/ %}  |

### Enmascaramiento de imagen {% #image-masking-definition %}

El siguiente gráfico muestra cómo Datadog aplica diferentes estrategias de enmascaramiento de imágenes:

{% table %}
- Tipo
- No enmascarar
- 
  {% if equals($platform, "android") %}Enmascarar solo las imágenes grandes{% /if %}
  {% if equals($platform, "ios") %}Enmascarar solo las imágenes no incluidas en el paquete{% /if %}
  {% if equals($platform, "kotlin_multiplatform") %}Enmascarar solo las grandes{% /if %}
  {% if equals($platform, "react_native") %}Enmascarar solo las grandes (Android) / Enmascarar solo las no incluidas en el paquete (iOS){% /if %}
  {% if equals($platform, "flutter") %}Enmascarar solo los elementos que no son recursos{% /if %}
- Enmascarar todo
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
