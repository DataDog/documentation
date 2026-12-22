<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

## 概要 {% #overview %}

Session Replay は、あらゆる規模の組織が機密データや個人データを漏えいさせないようにするためのプライバシー管理機能を提供します。データは Datadog が管理するクラウドインスタンスに保存され、保存時に暗号化されます。

Session Replay のデフォルトのプライバシーオプションは、エンドユーザーのプライバシーを保護し、機密性の高い組織情報が収集されるのを防ぎます。

{% if equals($platform, "browser") %}
Session Replay を有効にすると、RUM Browser SDK を通じて記録される機密要素を自動的にマスクできます。データがマスクされると、そのデータは Datadog の SDK によって元の形式で収集されず、バックエンドにも送信されません。
{% /if %}
{% if equals($platform, "electron") %}
Electron で Session Replay を有効にすると、レンダラープロセスで記録される機密要素を自動的にマスクできます。データがマスクされると、そのデータは Datadog の SDK によって元の形式で収集されず、バックエンドにも送信されません。
{% /if %}
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
Mobile Session Replay を有効にすると、RUM Mobile SDK を通じて記録される機密要素を自動的にマスクできます。データがマスクされると、そのデータは Datadog の SDK によって元の形式で収集されず、バックエンドにも送信されません。
{% /if %}

**注**: Session Replay のマスキングは永続的で、後から元に戻すことはできません。これは、取り込み時に一致する値を難読化する一方、`Data Scanner Unmask` 権限を持つユーザーは元の値を表示できる [Sensitive Data Scanner のマスキング][5]とは異なります。

<!-- Browser -->
{% if equals($platform, "browser") %}
## 設定 {% #configuration %}

{% alert level="danger" %}
`defaultPrivacyLevel` および `mask-user-input` は、SDK v3.6.0 以降で利用できます。
{% /alert %}

プライバシー設定を有効にするには、JavaScript の設定で `defaultPrivacyLevel` を `mask`、`mask-user-input`、または `allow` に設定します。

**注**: Session Replay を有効にする際にプライバシー設定を指定しない場合、デフォルトで `mask` が有効になります。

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

設定を更新した後、以下のプライバシーオプションを使用して HTML ドキュメント内の要素に適用されるプライバシー設定を上書きできます。

### マスクモード {% #mask-mode %}

`defaultPrivacyLevel` を `mask` モードに設定すると、すべての HTML テキスト、ユーザー入力、画像、キャンバスの内容、リンク、および [`data-*` 属性][3]がマスクされます。アプリケーション上のテキストは `X` に置き換えられ、ページはワイヤーフレームとしてレンダリングされます。

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-all.png" alt="マスクモード" style="width:100%;" /%}

**注**: マスクされたデータは Datadog のサーバーには保存されません。

### ユーザー入力マスクモード {% #mask-user-input-mode %}

入力フィールド、テキストエリア、チェックボックスの値など、ほとんどのフォームフィールドをマスクし、他のすべてのテキストはそのまま記録します。入力は 3 つのアスタリスク (`***`) に置き換えられ、テキストエリアはスペースを保持する `x` 文字で難読化されます。

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-input.png" alt="ユーザー入力マスクモード" style="width:100%;" /%}

### 許可モード {% #allow-mode %}

すべてをマスクせずに記録します。

{% img src="real_user_monitoring/session_replay/browser-privacy-allow-all.png" alt="許可モード" style="width:100%;" /%}

## プライバシーオプション {% #privacy-options %}

### HTML 要素の上書き {% #override-an-html-element %}

アプリケーション全体のデフォルト設定を指定し、以下の 2 つの方法のいずれかで個々の HTML 要素のプライバシーレベルを指定できます。

1. `data-dd-privacy="allow" | "mask" | "hidden" | "mask-user-input"` のような HTML 属性、または
2. `class="dd-privacy-allow" | "dd-privacy-mask-user-input" | "dd-privacy-mask" | "dd-privacy-hidden"` のような HTML クラス名。

以下の例は、HTML 内の特定の要素を上書きして難読化をカスタマイズする方法を示しています。

```html
<div class="line-item" data-dd-privacy="allow">
    <div class="label">Order Value</div>
    <div class="value">
        $<span data-dd-privacy="mask">50.00</span>
    </div>
</div>
```

カート内のドル建ての金額はアスタリスクに置き換えられます。

{% img src="real_user_monitoring/session_replay/example-mask.png" alt="ドル建ての金額を難読化するマスクモードの例" style="width:70%;" /%}

## プライバシー制限 {% #privacy-restrictions %}

エンドユーザーのプライバシーを保護するため、プライバシー設定に関係なく、以下の HTML 要素は **常にマスクされます**: 
- 型が `password`、`email`、`tel` の入力要素
- クレジットカード番号、有効期限、セキュリティコードなどの `autocomplete` 属性を持つ要素

## 高度なプライバシーオプション {% #advanced-privacy-options %}

### 要素の完全な非表示{% #completely-hide-an-element %}

`hidden` は、テキストを隠蔽する代わりに特定の要素を完全に非表示にする高度なプライバシー設定です。

機密性の高いフィールドで表示される要素の数が気になる場合は、該当する要素に対して `hidden` を有効にします。これらの HTML 要素は、記録時にグレーのブロックに置き換えられます。

このリプレイセッションの例では、Datadog のナビゲーション内のユーザー名が難読化されています。

{% img src="real_user_monitoring/session_replay/hidden.png" alt="ユーザー名を難読化する非表示モードの例" style="width:60%;" /%}

### アクション名の上書き {% #override-the-action-name %}

デフォルトのアクション名を隠蔽し、個々のアクションの命名規則を更新するには、個々のアクション名に対してオーバーライドを設定します。

特定の HTML 要素の名前をより一般的な名前で上書きすることで、デフォルトのアクション名を変更できます。デフォルトでは、Datadog はカスタムの上書き名を表示します。

例えば、以下の名前を `<div data-dd-action-name="Address" > → Action: "Click on Address"` で上書きします。

デフォルトのアクション名を上書きするその他のユースケースには、RUM Explorer での機密データのマスキングや、カスタムの命名規則による分析と検索の効率化などがあります。

### アクション名のマスキング {% #mask-action-names %}
デフォルトでは、すべてのアクション名をマスクする場合、`mask` プライバシー設定と組み合わせて `enablePrivacyForActionName` オプションを使用できます。この操作により、上書きされていないすべてのアクション名が自動的にプレースホルダー `Masked Element` に置き換えられます。この設定は、既存の [HTML 上書き属性](#override-an-html-element) と互換性を持つようにも設計されています。

有用なアクション名と Session Replay のテキストを表示したまま機密データをマスクするには、[privacy plugin][6]を使用します。このプラグインは、ビルド時に安全な静的文字列の許可リストを生成します。`mask-unless-allowlisted` プライバシーレベルでは、SDK は許可リストに一致するテキストのみを表示します。

{% alert level="info" %}
Datadog は、RUM と Session Replay にさらに多くのプライバシー機能を追加するために取り組んでいます。追加してほしい機能はありますか？[Datadog サポートにお問い合わせください][4]。
{% /alert %}
{% /if %}
<!-- end Browser -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## 設定 {% #configuration-1 %}

プライバシー設定を有効にするには、メインプロセスの `init` 呼び出しで `defaultPrivacyLevel` を `mask`、`mask-user-input`、または `allow` に設定します。プライバシー設定が指定されていない場合、デフォルトで `mask` が有効になります。

```typescript
await init({
  // ...
  sessionReplaySampleRate: 100,
  defaultPrivacyLevel: 'mask', // 'mask' | 'allow' | 'mask-user-input'
});
```

SDK はメインプロセスから `defaultPrivacyLevel` を各レンダラーのレコーダーに適用するため、マスキングはエンドツーエンドで強制されます。レンダラーの `datadogRum.init` 呼び出しで設定された `defaultPrivacyLevel` は無視されます。

レンダラーは Browser SDK によって記録されます。各プライバシーレベルでマスクされる内容、HTML 要素のオーバーライド、および常にマスクされる要素については、[ブラウザのプライバシーオプション][1]を参照します。
{% /if %}
<!-- end Electron -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## きめ細かなマスキング{% #fine-grained-masking %}

以下のマスキングモードを使用すると、アプリケーションごとにデフォルト設定を上書きできます。マスキングはきめ細かく設定できるため、テキストや入力、画像、タッチのマスキングを個別に上書きして、ニーズに合わせたカスタム構成を作成できます。

### テキストと入力のマスキング{% #text-and-input-masking %}

デフォルトでは、すべてのデータに対して `mask_all` 設定が有効になっています。この設定を有効にすると、以下に示すように、画面上のすべてのテキストと入力コンテンツがマスクされます。

{% img src="real_user_monitoring/session_replay/mobile/masking-mode-mask-all-2.png" alt="`mask`が有効な場合のアプリケーション画面の例。" style="width:50%;" /%}

#### 機密情報の入力をマスクする{% #mask-sensitive-inputs %}

`mask_sensitive_inputs`設定を有効にすると、機密情報 (パスワード、メールアドレス、電話番号) と見なされるものを除き、すべてのテキストと入力が表示されます。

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

### WebView に関する注意事項{% #notes-on-webviews %}

- WebView では、`hidden`および`touch`オプション以外のプライバシーオーバーライドはサポートされていません。WebView のプライバシーは、主に[ブラウザ SDK のプライバシー設定][1]を使用して管理できます。
- WebView が`hidden`としてマークされると、リプレイではプレースホルダーに置き換えられます。ただし、WebView 自体はデータの収集と送信を継続します。これを回避するには、より的を絞った制御ができる[ブラウザ SDK のプライバシー設定][1]を使用して WebView のプライバシーを管理することをお勧めします。
{% /if %}
<!-- end Privacy overrides (not supported in .NET MAUI) -->

## どのデータがどのようにマスクされるか{% #how-and-what-data-is-masked %}

このセクションでは、Datadog レコーダーがデータ型に基づいてどのようにマスキングを処理するか、およびそのデータがどのように定義されるかについて説明します。

### テキストマスキング戦略{% #text-masking-strategies %}

プライバシー設定の構成方法、テキストの種類、データの機密性に応じて、Datadog のマスキングルールは、さまざまな種類のテキストフィールドに異なる戦略を適用します。

| テキストマスキング戦略 | 説明 | 例 |
|-----------------------|-------------|---------|
| マスクなし | テキストはセッションリプレイで表示されます | `"Hello world"` → `"Hello world"` |
| スペースを保持するマスク | 表示されている各文字が小文字の「x」に置き換えられます | `"Hello world"` → `"xxxxx xxxxx"` |
| 固定長マスク | テキストフィールド全体が固定の 3 つのアスタリスク (***) に置き換えられます | `"Hello world"` → `"***"`

上記のテキスト戦略を念頭に置いて、設定で`mask`のデフォルトのプライバシー規則を上書きしたい場合は、いくつかの異なるオプションがあります。

次の表は、Datadog が設定内のルールに従って、以下のテキストタイプに異なるテキストマスキング戦略をどのように適用するかを示しています。

| タイプ | すべて許可 | すべてマスク | ユーザー入力をマスク |
|------|-------------|------------|-------------------|
| [機密テキスト](#sensitive-text) | 固定長マスク | 固定長マスク | 固定長マスク |
| [入力およびオプションテキスト](#input-and-option-text) | マスクなし | 固定長マスク | 固定長マスク |
| [静的テキスト](#static-text) | マスクなし | スペースを保持するマスク | マスクなし |
| [ヒントテキスト](#hint-text) | マスクなし | 固定長マスク | マスクなし |

### テキストマスキングの定義{% #text-masking-definitions %}

Datadog のレコーダーが各テキストタイプをどのように処理するかの説明を以下に示します。

#### 機密テキスト{% #sensitive-text %}
機密テキストには、プラットフォーム固有の方法で識別されるパスワード、メールアドレス、電話番号、
および各プラットフォームで識別できるその他の機密性の高いテキストが含まれます。

<!-- Android -->
{% if equals($platform, "android") %}
機密テキストは以下で検出できます: 

- エディットテキスト
- 住所情報
{% /if %}

<!-- iOS -->
{% if equals($platform, "ios") %}
機密テキストは以下で検出できます: 

- テキストフィールド
- テキストビュー
- 住所情報
- クレジットカード番号
- ワンタイムコード
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
機密テキストは以下で検出できます：

- テキストフィールド (iOS)
- テキストビュー (iOS)
- エディットテキスト (Android)
- 住所情報 (iOS、Android)
- クレジットカード番号 (iOS)
- ワンタイムコード (iOS)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
機密テキストは以下で検出できます: 

- テキストフィールド (iOS)
- テキストビュー (iOS)
- エディットテキスト (Android)
- 住所情報 (iOS、Android)
- クレジットカード番号 (iOS)
- ワンタイムコード (iOS)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
機密テキストは、`EditableText`ウィジェットの`obscureText`メンバーと`keyboardType`メンバーを確認することで検出され、
これらのメンバーは、ほとんどの`TextField`に類するウィジェットで提供されます。

以下の`TextInputType`は機密と見なされます: 

- `TextInputType.name`
- `TextInputType.phone`
- `TextInputType.emailAddress`
- `TextInputType.streetAddress`
- `TextInputType.twitter`
- `TextInputType.visiblePassword`
{% /if %}
<!-- end Flutter -->

#### 入力およびオプションのテキスト{% #input-and-option-text %}

入力およびオプションのテキストとは、キーボードやその他のテキスト入力デバイスを使用してユーザーが入力したテキスト、または選択要素内のカスタム (非汎用) 値を指します。

これには以下が含まれます。

<!-- iOS -->
{% if equals($platform, "ios") %}
- 以下にユーザーが入力したテキスト: 
  - テキストフィールド
  - テキストビュー
- 以下でユーザーが選択したオプション: 
  - 値ピッカー
  - セグメント
- 主な除外対象: 
  - テキストフィールドおよびテキストビュー内のプレースホルダー (ヒント) テキスト (ユーザーが入力したものではないもの)
  - テキストビュー内の編集不可テキスト
  - 日付ピッカー内の月、日、年のラベル (汎用的な値)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- 以下にユーザーが入力したテキスト: 
  - エディットテキスト
- 以下でユーザーが選択したオプション: 
  - 値ピッカー
  - ドロップダウンリスト
- 主な除外対象: 
  - エディットテキスト内のプレースホルダー (ヒント) テキスト (ユーザーが入力したものではないもの)
  - 日付ピッカー内の月、日、年のラベル (汎用的な値)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- 以下にユーザーが入力したテキスト: 
  - テキストフィールド (iOS)
  - テキストビュー (iOS)
  - エディットテキスト (Android)
- 以下でユーザーが選択したオプション: 
  - 値ピッカー (iOS + Android)
  - セグメント (iOS)
  - ドロップダウンリスト (Android)
- 主な除外対象: 
  - テキストフィールド、テキストビュー、およびエディットテキスト内のプレースホルダー (ヒント) テキスト (ユーザーが入力したものではない)
  - テキストビュー (iOS) 内の編集不可のテキスト。
  - 日付ピッカーの月、日、年のラベル (汎用値)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- 以下でユーザーが入力したテキスト: 
  - テキストフィールド (iOS)
  - テキストビュー (iOS)
  - エディットテキスト (Android)
- 以下でユーザーが選択したオプション: 
  - 値ピッカー (iOS、Android)
  - セグメント (iOS)
  - ドロップダウンリスト (Android)

主な除外対象: 
- テキストフィールド、テキストビュー、およびエディットテキスト内のプレースホルダー (ヒント) テキスト (ユーザーが入力したものではない)
- テキストビュー (iOS) 内の編集不可のテキスト
- 日付ピッカーの月、日、年のラベル (汎用値)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- 以下で使用される EditableText 内のユーザー入力テキスト: 
  - TextField
  - CupertinoTextField
  - 多くのカスタム TextField 実装
- 主な除外項目: 
  - テキストフィールドおよびテキストビュー内のプレースホルダー (ヒント) テキスト (ユーザーが入力したものではない)
  - テキスト装飾内のテキスト (ユーザーが入力したものではない)
  - 日付ピッカーの月、日、年のラベル (汎用値)
{% /if %}

#### 静的テキスト {% #static-text %}
静的テキストとは、ユーザーが直接入力したものではないすべてのテキストを指します。これには以下が含まれます。

以下に含まれるすべてのテキスト: 

<!-- iOS -->
{% if equals($platform, "ios") %}
- 編集不可のテキストビュー内のテキスト
- 日付および時刻ピッカーの月、日、年のラベル
- スライダーの現在値など、入力要素に対するジェスチャー操作に応じて更新される値
- 「ユーザー入力要素」とはみなされないその他のコントロール (ラベル、タブバー、ナビゲーションバーなど)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- チェックボックスおよびラジオボタンのタイトル
- 日付および時刻ピッカーの月、日、年のラベル
- スライダーの現在値など、入力要素に対するジェスチャー操作に応じて更新される値
- 「ユーザー入力要素」とはみなされないその他のコントロール (タブなど)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- チェックボックスおよびラジオボタンのタイトル (Android)
- 編集不可のテキストビュー内のテキスト (iOS)
- 日付および時刻ピッカーの月、日、年のラベル
- スライダーの現在値など、入力要素に対するジェスチャー操作に応じて更新される値
- 「ユーザー入力要素」とはみなされないその他のコントロール (iOS のラベル、タブバー、ナビゲーションバー、または Android のタブなど)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- チェックボックスおよびラジオボタンのタイトル (Android)
- 編集不可のテキストビュー内のテキスト (iOS)
- 日付および時刻ピッカーの月、日、年のラベル
- スライダーの現在値など、入力要素に対するジェスチャー操作に応じて更新される値
- 「ユーザー入力要素」とはみなされないその他のコントロール (iOS のラベル、タブバー、ナビゲーションバー、または Android のタブなど)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- チェックボックスおよびラジオボタンのタイトル
- 日付および時刻ピッカーの月、日、年のラベル
- スライダーの現在値など、入力要素に対するジェスチャー操作に応じて更新される値
- 「ユーザー入力要素」とはみなされないその他のコントロール (テキスト、タブバー、ボトムナビゲーションバーなど)
{% /if %}

#### ヒントテキスト {% #hint-text %}
ヒントテキストとは、編集可能なテキスト要素やオプションセレクターにおいて、値が指定されていないときに表示される静的なテキストのことです。これには以下が含まれます。

<!-- iOS -->
{% if equals($platform, "ios") %}
- テキストフィールド内のプレースホルダー
- テキストビュー内のプレースホルダー
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- エディットテキスト内のヒント
- ドロップダウンリスト内のプロンプト
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- テキストフィールド (iOS) とテキストビュー (iOS) 内のプレースホルダー
- エディットテキスト (Android) 内のヒント
- ドロップダウンリスト (Android) 内のプロンプト
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- テキストフィールド (iOS) とテキストビュー (iOS) 内のプレースホルダー
- エディットテキスト (Android) 内のヒント
- ドロップダウンリスト (Android) 内のプロンプト
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- TextView 内の InputDecoration 要素
- CupertinoTextField 内のプレースホルダーテキスト
{% /if %}

### 外観マスキング {% #appearance-masking %}

以下の表は、設定で定義したルールを使用して、さまざまな外観マスキング戦略を以下のテキストタイプにどのように適用するかを示しています。

| タイプ | すべて許可 | すべてマスク | ユーザー入力をマスク |
|------|-------------|------------|-------------------|
| [入力・選択内容を示す属性](#revealing-attributes) |  | {% x/ %}  | {% x/ %}  |
| [その他の属性](#other-attributes) |  |  |  |

#### 入力・選択内容を示す属性 {% #revealing-attributes %}
入力・選択内容を示す属性とは、入力要素の値を明らかにしたり示唆したりし、ユーザーの入力や選択を推測するために使用できる属性です。

これには以下が含まれます。

<!-- iOS -->
{% if equals($platform, "ios") %}
**形状**
- セグメント内で選択されたオプションの背景
- 日付ピッカーで選択された日付を囲む円
- スライダーのつまみ

**テキスト属性**
- 日付ピッカーで選択された日付を表示するラベルの色
- 値ピッカーにおける最初と最後のオプションの位置
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
**形状**
- チェックボックスの選択マーク
- スライダーのつまみ

**テキスト属性**
- 値ピッカーにおける最初と最後のオプションの位置
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
**形状**
- セグメント (iOS) で選択されたオプションの背景
- 日付ピッカー (iOS) で選択された日付を囲む円
- チェックボックス (Android) の選択マーク
- スライダーのつまみ (iOS、Android)

**テキスト属性**
- 日付ピッカー (iOS) で選択された日付を表示するラベルの色
- 値ピッカー (iOS、Android) における最初と最後のオプションの位置
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
##### 形状 {% #shapes %}
- セグメント (iOS) で選択されたオプションの背景
- 日付ピッカー (iOS) で選択された日付を囲む円
- チェックボックス (Android) の選択マーク
- スライダーのつまみ (iOS、Android)

##### テキスト属性 {% #text-attributes %}
- 日付ピッカー (iOS) で選択された日付を表示するラベルの色
- 値ピッカー (iOS、Android) における最初と最後のオプションの位置
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
**形状**
- セグメント内で選択されたオプションの背景
- 日付ピッカーで選択された日付を囲む円
- スライダーのつまみ

**テキスト属性**
- 日付ピッカーで選択された日付を表示するラベルの色
- 値ピッカーにおける最初と最後のオプションの位置
{% /if %}

### タッチ操作 {% #touch-interactions %}

以下の表は、設定で定義したルールを使用して、さまざまなタッチ操作戦略を以下のテキストタイプにどのように適用するかを示しています。オンスクリーンキーボード上で行われる操作はすべてマスクされますが、他の要素とのやり取りはマスクされません。

| タイプ | すべて許可 | すべてマスク | ユーザー入力をマスク |
|------|-------------|------------|-------------------|
| [その他の属性](#other-attributes) |  |  |  |
| [オンスクリーンキーボード](#on-screen-keyboard) | {% x/ %}  | {% x/ %}  | {% x/ %}  |

### 画像マスキング {% #image-masking-definition %}

次の表は、Datadog がどのように異なる画像マスキング戦略を適用するかを示しています。

{% table %}
- タイプ
- マスクなし
- 
  {% if equals($platform, "android") %}大きい画像のみマスク{% /if %}
  {% if equals($platform, "ios") %}バンドルされていない画像のみマスク{% /if %}
  {% if equals($platform, "kotlin_multiplatform") %}大きい画像のみマスク{% /if %}
  {% if equals($platform, "react_native") %}大きい画像のみマスク (Android) / バンドルされていない画像のみマスク (iOS){% /if %}
  {% if equals($platform, "flutter") %}アセット以外のみマスク{% /if %}
- すべてマスク
---
- コンテンツ画像
- 表示
- マスク済み
- マスク済み
---
- システム画像
- 表示
- 表示
- マスク済み
{% /table %}
{% /if %}
<!-- end Android, iOS, React Native, or Flutter -->

[1]: /ja/session_replay/privacy_options/?platform=browser
[2]: https://github.com/DataDog/dd-sdk-reactnative
[3]: https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_data_attributes
[4]: /ja/help
[5]: /ja/security/sensitive_data_scanner/setup/telemetry_data/?tab=logs#mask-action
[6]: /ja/real_user_monitoring/setup/additional_plugins/?platform=browser
