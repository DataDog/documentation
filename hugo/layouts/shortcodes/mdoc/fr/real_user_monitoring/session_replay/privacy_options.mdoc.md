<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

## Présentation {% #overview %}

Session Replay fournit des contrôles de confidentialité pour aider les organisations de toute taille à ne pas exposer de données sensibles ou personnelles. Les données sont stockées sur des instances cloud gérées par Datadog et chiffrées au repos.

Les options de confidentialité par défaut de Session Replay protègent la vie privée des utilisateurs finaux et empêchent la collecte d'informations organisationnelles sensibles.

{% if equals($platform, "browser") %}
En activant Session Replay, vous pouvez masquer automatiquement les éléments sensibles pour qu'ils ne soient pas enregistrés via le SDK navigateur RUM. Lorsque les données sont masquées, elles ne sont pas collectées sous leur forme originale par les SDK de Datadog et ne sont donc pas envoyées au backend.
{% /if %}
{% if equals($platform, "electron") %}
En activant Session Replay pour Electron, vous pouvez masquer automatiquement les éléments sensibles pour qu'ils ne soient pas enregistrés dans les processus de rendu. Lorsque les données sont masquées, elles ne sont pas collectées sous leur forme originale par les SDK de Datadog et ne sont donc pas envoyées au backend.
{% /if %}
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
En activant Mobile Session Replay, vous pouvez masquer automatiquement les éléments sensibles pour qu'ils ne soient pas enregistrés via le SDK mobile RUM. Lorsque les données sont masquées, elles ne sont pas collectées sous leur forme originale par les SDK de Datadog et ne sont donc pas envoyées au backend.
{% /if %}

**Remarque** : le masquage de Session Replay est permanent et ne peut pas être annulé ultérieurement. Cela diffère du [masquage par Sensitive Data Scanner][5], qui masque les valeurs correspondantes lors de l'ingestion, mais permet aux utilisateurs disposant de l'autorisation `Data Scanner Unmask` de voir la valeur d'origine.

<!-- Browser -->
{% if equals($platform, "browser") %}
## Configuration {% #configuration %}

{% alert level="danger" %}
`defaultPrivacyLevel` et `mask-user-input` sont disponibles dans le SDK v3.6.0+.
{% /alert %}

Pour activer vos paramètres de confidentialité, définissez `defaultPrivacyLevel` sur `mask`, `mask-user-input` ou `allow` dans votre configuration JavaScript.

**Remarque** : si le paramètre de confidentialité n'est pas spécifié lors de l'activation de Session Replay, `mask` est activé par défaut.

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

Après avoir mis à jour votre configuration, vous pouvez appliquer des exceptions aux éléments de vos documents HTML à l'aide des options de confidentialité ci-dessous.

### Mode de masquage {% #mask-mode %}

Définir `defaultPrivacyLevel` sur le mode `mask` masque tout le texte HTML, les saisies des utilisateurs, les images, le contenu des canevas, les liens et les [attributs `data-*`][3]. Le texte de votre application est remplacé par `X`, transformant la page en maquette filaire.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-all.png" alt="Mode de masquage" style="width:100%;" /%}

**Remarque** : les données masquées ne sont pas stockées sur les serveurs Datadog.

### Mode de masquage des saisies utilisateur {% #mask-user-input-mode %}

Masque la plupart des champs de formulaire tels que les entrées, les zones de texte et les valeurs des cases à cocher, tout en enregistrant tout le reste du texte tel quel. Les entrées sont remplacées par trois astérisques (`***`) et les zones de texte sont masquées par des caractères `x` qui préservent les espaces.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-input.png" alt="Mode de masquage des saisies utilisateur" style="width:100%;" /%}

### Mode d'autorisation{% #allow-mode %}

Enregistre tout sans masquage.

{% img src="real_user_monitoring/session_replay/browser-privacy-allow-all.png" alt="Mode d'autorisation" style="width:100%;" /%}

## Options de confidentialité {% #privacy-options %}

### Définir une exception pour un élément HTML {% #override-an-html-element %}

Vous pouvez définir une valeur par défaut pour toute l'application et taguer le niveau de confidentialité d'un élément HTML individuel en utilisant l'une des deux méthodes suivantes :

1. Un attribut HTML tel que `data-dd-privacy="allow" | "mask" | "hidden" | "mask-user-input"` ou
2. Un nom de classe HTML tel que `class="dd-privacy-allow" | "dd-privacy-mask-user-input" | "dd-privacy-mask" | "dd-privacy-hidden"`.

L'exemple ci-dessous montre comment vous pouvez définir des exceptions pour certains éléments de votre HTML afin de personnaliser leur masquage :

```html
<div class="line-item" data-dd-privacy="allow">
    <div class="label">Order Value</div>
    <div class="value">
        $<span data-dd-privacy="mask">50.00</span>
    </div>
</div>
```

Le montant en dollars dans le panier est remplacé par des astérisques.

{% img src="real_user_monitoring/session_replay/example-mask.png" alt="Exemple de masquage d'un montant en dollars en mode de masquage" style="width:70%;" /%}

## Restrictions de confidentialité {% #privacy-restrictions %}

Pour protéger la confidentialité des utilisateurs finaux, quelle que soit votre configuration de confidentialité, les éléments HTML suivants sont **toujours masqués** :
- Éléments de saisie de type `password`, `email` et `tel`
- Éléments avec des attributs `autocomplete` tels que les numéros de carte de crédit, les dates d'expiration et les codes de sécurité

## Options de confidentialité avancées {% #advanced-privacy-options %}

### Masquer complètement un élément {% #completely-hide-an-element %}

`hidden` est un paramètre de confidentialité avancé qui masque complètement des éléments spécifiques au lieu d'obscurcir le texte.

Si le nombre d'éléments visibles dans les champs sensibles vous préoccupe, activez `hidden` pour les éléments concernés. Ces éléments HTML sont remplacés par un bloc gris au moment de l'enregistrement.

Dans cet exemple de session de relecture, le nom d'utilisateur dans la navigation Datadog est masqué.

{% img src="real_user_monitoring/session_replay/hidden.png" alt="Exemple de masquage d'un nom d'utilisateur en mode de masquage complet" style="width:60%;" /%}

### Remplacer le nom de l'action {% #override-the-action-name %}

Pour masquer le nom d'action par défaut et modifier la convention de nommage des actions individuelles, définissez un nom de remplacement pour chacune de ces actions.

Vous pouvez remplacer le nom d'action par défaut d'un élément HTML spécifique par un nom plus général. Par défaut, Datadog affiche le nom de remplacement personnalisé.

Par exemple, remplacez le nom suivant par `<div data-dd-action-name="Address" > → Action: "Click on Address"`.

Vous pouvez également remplacer le nom d'action par défaut pour masquer les données sensibles dans RUM Explorer et faciliter vos analyses et vos recherches grâce à des conventions de nommage personnalisées.

### Masquer les noms d'action {% #mask-action-names %}
Par défaut, si vous souhaitez masquer tous les noms d'action, vous pouvez utiliser l'option `enablePrivacyForActionName` conjointement avec le paramètre de confidentialité `mask`. Cette opération remplace automatiquement tous les noms d'action non remplacés par l'espace réservé `Masked Element`. Ce paramètre est également conçu pour être compatible avec les [attributs HTML de remplacement](#override-an-html-element) existants.

Pour conserver des noms d'action utiles et le texte de Session Replay visibles tout en masquant les données sensibles, utilisez le [plugin de confidentialité][6]. Le plugin génère une liste d'autorisation de chaînes statiques sécurisées au moment de la compilation. Avec le niveau de confidentialité `mask-unless-allowlisted`, le SDK affiche uniquement le texte qui correspond à la liste d'autorisation.

{% alert level="info" %}
Datadog travaille à l'ajout de fonctionnalités de confidentialité supplémentaires à RUM & Session Replay. Vous avez une idée que vous aimeriez voir mise en œuvre ? [Contactez le support Datadog][4].
{% /alert %}
{% /if %}
<!-- end Browser -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## Configuration {% #configuration-1 %}

Pour activer vos paramètres de confidentialité, définissez `defaultPrivacyLevel` sur `mask`, `mask-user-input` ou `allow` dans l'appel `init` du processus principal. Si le paramètre de confidentialité n'est pas spécifié, `mask` est activé par défaut.

```typescript
await init({
  // ...
  sessionReplaySampleRate: 100,
  defaultPrivacyLevel: 'mask', // 'mask' | 'allow' | 'mask-user-input'
});
```

Le SDK applique le `defaultPrivacyLevel` du processus principal à l'enregistreur dans chaque processus de rendu, de sorte que le masquage est appliqué de bout en bout. Un `defaultPrivacyLevel` défini dans l'appel `datadogRum.init` du processus de rendu est ignoré.

Les processus de rendu sont enregistrés par le Browser SDK. Pour savoir ce que chaque niveau de confidentialité masque, connaître les remplacements d'éléments HTML et les éléments qui sont toujours masqués, consultez les [options de confidentialité du navigateur][1].
{% /if %}
<!-- end Electron -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## Masquage précis {% #fine-grained-masking %}

En utilisant les modes de masquage ci-dessous, vous pouvez remplacer la configuration par défaut par application. Le masquage est précis, ce qui signifie que vous pouvez modifier séparément le masquage du texte et des entrées, des images et des interactions tactiles afin de créer une configuration personnalisée adaptée à vos besoins.

### Masquage du texte et des entrées {% #text-and-input-masking %}

Par défaut, le paramètre `mask_all` est activé pour toutes les données. Lorsque ce paramètre est activé, tout le texte et le contenu saisi à l'écran sont masqués, comme illustré ci-dessous.

{% img src="real_user_monitoring/session_replay/mobile/masking-mode-mask-all-2.png" alt="À quoi peut ressembler votre écran d'application lorsque `mask` est activé." style="width:50%;" /%}

#### Masquer les entrées sensibles {% #mask-sensitive-inputs %}

Avec le paramètre `mask_sensitive_inputs` activé, tout le texte et toutes les entrées sont affichés, à l'exception de ceux considérés comme sensibles (mots de passe, e-mails et numéros de téléphone).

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

### Remarques sur les WebView {% #notes-on-webviews %}

- Les remplacements de confidentialité, en dehors des options `hidden` et `touch`, ne sont pas pris en charge pour les WebView. Vous pouvez principalement gérer leur confidentialité à l'aide des [paramètres de confidentialité du SDK navigateur][1].
- Lorsqu'une WebView est marquée comme `hidden`, elle est remplacée par un espace réservé dans la relecture. Cependant, la WebView elle-même continue de collecter et d'envoyer des données. Pour éviter cela, il est recommandé d'utiliser les [paramètres de confidentialité du SDK navigateur][1] pour gérer la confidentialité des WebView, car ils offrent un contrôle plus ciblé.
{% /if %}
<!-- end Privacy overrides (not supported in .NET MAUI) -->

## Comment les données sont masquées et quelles données sont concernées {% #how-and-what-data-is-masked %}

Cette section décrit comment l'enregistreur Datadog gère le masquage en fonction du type de données et comment ces données sont définies.

### Stratégies de masquage de texte {% #text-masking-strategies %}

Selon la configuration de vos paramètres de confidentialité, le type de texte et la sensibilité des données, les règles de masquage de Datadog appliquent différentes stratégies aux différents types de champs de texte.

| Stratégie de masquage de texte | Description | Exemple |
|-----------------------|-------------|---------|
| Aucun masquage | Le texte est révélé dans la relecture de session | `"Hello world"` → `"Hello world"` |
| Masquage préservant les espaces | Chaque caractère visible est remplacé par un « x » minuscule | `"Hello world"` → `"xxxxx xxxxx"` |
| Masque de longueur fixe | L'intégralité du champ de texte est remplacée par une chaîne constante de trois astérisques (***) | `"Hello world"` → `"***"`

En gardant à l'esprit les stratégies de texte ci-dessus, vous disposez de plusieurs options si vous souhaitez remplacer la règle de confidentialité par défaut de `mask` dans votre configuration.

Le tableau suivant montre comment Datadog applique différentes stratégies de masquage de texte, en utilisant les règles que vous avez définies dans votre configuration, aux types de texte ci-dessous.

| Type | Tout autoriser | Tout masquer | Masquer la saisie utilisateur |
|------|-------------|------------|-------------------|
| [Texte sensible](#sensitive-text) | Masque de longueur fixe | Masque de longueur fixe | Masque de longueur fixe |
| [Texte de saisie et d'option](#input-and-option-text) | Aucun masquage | Masque de longueur fixe | Masque de longueur fixe |
| [Texte statique](#static-text) | Aucun masquage | Masquage préservant les espaces | Aucun masquage |
| [Texte d'indication](#hint-text) | Aucun masquage | Masque de longueur fixe | Aucun masquage |

### Définitions du masquage de texte {% #text-masking-definitions %}

Vous trouverez ci-dessous une description de la façon dont l'enregistreur Datadog traite chaque type de texte.

#### Texte sensible {% #sensitive-text %}
Le texte sensible inclut les mots de passe, les e-mails et les numéros de téléphone marqués d'une manière spécifique à la plateforme,
ainsi que d'autres types de texte sensible propres à chaque plateforme.

<!-- Android -->
{% if equals($platform, "android") %}
Le texte sensible peut être détecté dans :

- Champ de texte modifiable
- Informations sur l'adresse
{% /if %}

<!-- iOS -->
{% if equals($platform, "ios") %}
Le texte sensible peut être détecté dans :

- Champ de texte
- Vue texte
- Informations sur l'adresse
- Numéros de carte de crédit
- Codes à usage unique
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
Le texte sensible peut être détecté dans :

- Champ de texte (iOS)
- Vue texte (iOS)
- Champ de texte modifiable (Android)
- Informations sur l'adresse (iOS, Android)
- Numéros de carte de crédit (iOS)
- Codes à usage unique (iOS)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Le texte sensible peut être détecté dans :

- Champ de texte (iOS)
- Vue texte (iOS)
- Champ de texte modifiable (Android)
- Informations sur l'adresse (iOS, Android)
- Numéros de carte de crédit (iOS)
- Codes à usage unique (iOS)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Le texte sensible est détecté en vérifiant les membres `obscureText` et `keyboardType` du widget `EditableText`,
qui sont fournis par la plupart des widgets de type `TextField`.

Les `TextInputType` suivants sont considérés comme sensibles :

- `TextInputType.name`
- `TextInputType.phone`
- `TextInputType.emailAddress`
- `TextInputType.streetAddress`
- `TextInputType.twitter`
- `TextInputType.visiblePassword`
{% /if %}
<!-- end Flutter -->

#### Texte de saisie et d'option {% #input-and-option-text %}

Le texte de saisie et d'option est le texte saisi par l'utilisateur à l'aide d'un clavier ou d'un autre appareil de saisie de texte, ou une valeur personnalisée (non générique) dans les éléments de sélection.

Cela inclut les éléments ci-dessous :

<!-- iOS -->
{% if equals($platform, "ios") %}
- Texte saisi par l'utilisateur dans :
  - Champ de texte
  - Vue texte
- Options sélectionnées par l'utilisateur dans :
  - Sélecteur de valeur
  - Segment
- Exclusions notables :
  - Textes d'espace réservé (indication) dans le champ de texte et la vue texte (non saisis par l'utilisateur)
  - Textes non modifiables dans la vue texte
  - Étiquettes de mois, jour et année dans le sélecteur de date (valeurs génériques)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Texte saisi par l'utilisateur dans :
  - Champ de texte modifiable
- Options sélectionnées par l'utilisateur dans :
  - Sélecteur de valeur
  - Liste déroulante
- Exclusions notables :
  - Textes d'espace réservé (indication) dans le champ de texte modifiable (non saisis par l'utilisateur)
  - Étiquettes de mois, jour et année dans le sélecteur de date (valeurs génériques)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Texte saisi par l'utilisateur dans :
  - Champ de texte (iOS)
  - Vue texte (iOS)
  - Champ de texte modifiable (Android)
- Options sélectionnées par l'utilisateur dans :
  - Sélecteur de valeur (iOS + Android)
  - Segment (iOS)
  - Liste déroulante (Android)
- Exclusions notables :
  - Textes d'espace réservé (indication) dans le champ de texte, la vue texte et le champ de texte modifiable (non saisis par l'utilisateur)
  - Textes non modifiables dans la vue texte (iOS).
  - Étiquettes de mois, jour et année dans le sélecteur de date (valeurs génériques)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Texte saisi par l'utilisateur dans :
  - Champ de texte (iOS)
  - Vue texte (iOS)
  - Champ de texte modifiable (Android)
- Options sélectionnées par l'utilisateur dans :
  - Sélecteur de valeur (iOS, Android)
  - Segment (iOS)
  - Liste déroulante (Android)

Exclusions notables :
- Textes d'espace réservé (indication) dans le champ de texte, la vue texte et le champ de texte modifiable (non saisis par l'utilisateur)
- Textes non modifiables dans la vue texte (iOS)
- Étiquettes de mois, jour et année dans le sélecteur de date (valeurs génériques)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Texte saisi par l'utilisateur dans EditableText, utilisé dans :
  - TextField
  - CupertinoTextField
  - de nombreuses implémentations personnalisées de TextField
- Exclusions notables :
  - Textes d'espace réservé (indications) dans le champ de texte et la vue texte (non saisis par l'utilisateur)
  - Texte dans les décorations de texte (non saisi par l'utilisateur)
  - Libellés de mois, jour et année dans le sélecteur de date (valeurs génériques)
{% /if %}

#### Texte statique {% #static-text %}
Le texte statique est tout texte qui n'est pas directement saisi par l'utilisateur. Cela inclut ce qui suit.

Tous les textes dans :

<!-- iOS -->
{% if equals($platform, "ios") %}
- Textes dans une vue texte non modifiable
- Libellés de mois, jour et année dans le sélecteur de date et d'heure
- Valeurs mises à jour en réponse à une interaction gestuelle avec des éléments de saisie, comme la valeur actuelle du curseur
- Autres contrôles, non considérés comme des « éléments de saisie utilisateur », tels que les étiquettes, la barre d'onglets et la barre de navigation
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Titres des cases à cocher et des boutons radio
- Libellés de mois, jour et année dans le sélecteur de date et d'heure
- Valeurs mises à jour en réponse à une interaction gestuelle avec des éléments de saisie, comme la valeur actuelle du curseur
- Autres contrôles, non considérés comme des « éléments de saisie utilisateur », tels que les onglets
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Titres des cases à cocher et des boutons radio (Android)
- Textes dans une vue texte non modifiable (iOS)
- Libellés de mois, jour et année dans le sélecteur de date et d'heure
- Valeurs mises à jour en réponse à une interaction gestuelle avec des éléments de saisie, comme la valeur actuelle du curseur
- Autres contrôles, non considérés comme des « éléments de saisie utilisateur », tels que les étiquettes, la barre d'onglets et la barre de navigation (iOS), ou les onglets (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Titres des cases à cocher et des boutons radio (Android)
- Textes dans une vue texte non modifiable (iOS)
- Libellés de mois, jour et année dans le sélecteur de date et d'heure
- Valeurs mises à jour en réponse à une interaction gestuelle avec des éléments de saisie, comme la valeur actuelle du curseur
- Autres contrôles, non considérés comme des « éléments de saisie utilisateur », tels que les étiquettes, la barre d'onglets et la barre de navigation (iOS), ou les onglets (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Titres des cases à cocher et des boutons radio
- Libellés de mois, jour et année dans le sélecteur de date et d'heure
- Valeurs mises à jour en réponse à une interaction gestuelle avec des éléments de saisie, comme la valeur actuelle du curseur
- Autres contrôles, non considérés comme des « éléments de saisie utilisateur », tels que le texte, la barre d'onglets et la barre de navigation inférieure
{% /if %}

#### Texte d'indication {% #hint-text %}
Le texte d'indication est un texte statique dans des éléments de texte modifiables ou des sélecteurs d'options qui s'affiche lorsqu'aucune valeur n'est fournie. Ceci inclut :

<!-- iOS -->
{% if equals($platform, "ios") %}
- Espaces réservés dans le champ de texte
- Espaces réservés dans la vue texte
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- Indications dans le texte modifiable
- Invites dans les listes déroulantes
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- Espaces réservés dans le champ de texte (iOS) et dans la vue texte (iOS)
- Indications dans le texte modifiable (Android)
- Invites dans les listes déroulantes (Android)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- Espaces réservés dans le champ de texte (iOS) et dans la vue texte (iOS)
- Indications dans le texte modifiable (Android)
- Invites dans les listes déroulantes (Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- Éléments InputDecoration dans TextView
- Texte d'espace réservé dans CupertinoTextField
{% /if %}

### Masquage de l'apparence {% #appearance-masking %}

Le tableau suivant montre comment nous appliquons différentes stratégies de masquage de l'apparence, en utilisant les règles que vous avez définies dans votre configuration, aux types de texte ci-dessous.

| Type | Tout autoriser | Tout masquer | Masquer la saisie utilisateur |
|------|-------------|------------|-------------------|
| [Attributs révélateurs](#revealing-attributes) |  | {% x/ %}  | {% x/ %}  |
| [Autres attributs](#other-attributes) |  |  |  |

#### Attributs révélateurs {% #revealing-attributes %}
Les attributs révélateurs sont des attributs qui peuvent révéler ou suggérer la valeur des éléments de saisie et peuvent être utilisés pour déduire la saisie ou la sélection d'un utilisateur.

Ceci inclut :

<!-- iOS -->
{% if equals($platform, "ios") %}
**Formes**
- Arrière-plan de l'option sélectionnée dans le segment
- Cercle entourant la date sélectionnée dans un sélecteur de date
- Poignée d'un curseur

**Attributs de texte**
- La couleur d'une étiquette affichant la date sélectionnée dans le sélecteur de date
- La position de la première et de la dernière option dans le sélecteur de valeur
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
**Formes**
- Marque de sélection dans la case à cocher
- Poignée d'un curseur

**Attributs de texte**
- La position de la première et de la dernière option dans le sélecteur de valeur
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
**Formes**
- Arrière-plan de l'option sélectionnée dans le segment (iOS)
- Cercle entourant la date sélectionnée dans le sélecteur de date (iOS)
- Marque de sélection dans la case à cocher (Android)
- Poignée d'un curseur (iOS, Android)

**Attributs de texte**
- La couleur d'une étiquette affichant la date sélectionnée dans le sélecteur de date (iOS)
- La position de la première et de la dernière option dans le sélecteur de valeur (iOS, Android)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
##### Formes {% #shapes %}
- Arrière-plan de l'option sélectionnée dans le segment (iOS)
- Cercle entourant la date sélectionnée dans le sélecteur de date (iOS)
- Marque de sélection dans la case à cocher (Android)
- Poignée d'un curseur (iOS, Android)

##### Attributs de texte {% #text-attributes %}
- La couleur d'une étiquette affichant la date sélectionnée dans le sélecteur de date (iOS)
- La position de la première et de la dernière option dans le sélecteur de valeur (iOS, Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
**Formes**
- Arrière-plan de l'option sélectionnée dans le segment
- Cercle entourant la date sélectionnée dans un sélecteur de date
- Poignée d'un curseur

**Attributs de texte**
- La couleur d'une étiquette affichant la date sélectionnée dans le sélecteur de date
- La position de la première et de la dernière option dans le sélecteur de valeur
{% /if %}

### Interactions tactiles {% #touch-interactions %}

Le tableau suivant montre comment nous appliquons différentes stratégies d'interaction tactile, à l'aide des règles que vous avez définies dans votre configuration, aux types de texte ci-dessous. Bien que toute interaction se produisant sur un clavier à l'écran soit masquée, les interactions avec d'autres éléments ne le sont pas.

| Type | Tout autoriser | Tout masquer | Masquer la saisie utilisateur |
|------|-------------|------------|-------------------|
| [Autres attributs](#other-attributes) |  |  |  |
| [Clavier à l'écran](#on-screen-keyboard) | {% x/ %}  | {% x/ %}  | {% x/ %}  |

### Masquage d'image {% #image-masking-definition %}

Le schéma suivant montre comment Datadog applique différentes stratégies de masquage d'image :

{% table %}
- Type
- Mask None
- 
  {% if equals($platform, "android") %}Mask Large Only{% /if %}
  {% if equals($platform, "ios") %}Mask Non Bundled Only{% /if %}
  {% if equals($platform, "kotlin_multiplatform") %}Mask Large Only{% /if %}
  {% if equals($platform, "react_native") %}Mask Large Only (Android) / Mask Non Bundled Only (iOS){% /if %}
  {% if equals($platform, "flutter") %}Mask Non Assets Only{% /if %}
- Mask All
---
- Image de contenu
- Shown
- Masked
- Masked
---
- Image système
- Shown
- Shown
- Masked
{% /table %}
{% /if %}
<!-- end Android, iOS, React Native, or Flutter -->

[1]: /fr/session_replay/privacy_options/?platform=browser
[2]: https://github.com/DataDog/dd-sdk-reactnative
[3]: https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_data_attributes
[4]: /fr/help
[5]: /fr/security/sensitive_data_scanner/setup/telemetry_data/?tab=logs#mask-action
[6]: /fr/real_user_monitoring/setup/additional_plugins/?platform=browser
