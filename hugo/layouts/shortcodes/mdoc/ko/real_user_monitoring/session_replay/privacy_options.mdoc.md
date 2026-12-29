<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

##  개요 {% #overview %}

Session Replay는 모든 규모의 조직이 민감한 데이터나 개인정보를 노출하지 않도록 돕는 개인정보 보호 제어 기능을 제공합니다. 데이터는 Datadog이 관리하는 클라우드 인스턴스에 저장되며 저장 시 암호화됩니다.

Session Replay의 기본 개인정보 보호 옵션은 최종 사용자의 개인정보를 보호하고 조직의 민감한 정보가 수집되지 않도록 합니다.

{% if equals($platform, "browser") %}
Session Replay를 활성화하면 RUM Browser SDK를 통해 기록되는 민감한 요소를 자동으로 마스킹할 수 있습니다. 데이터가 마스킹되면 해당 데이터는 Datadog SDK에 의해 원래 형태로 수집되지 않으므로 백엔드로 전송되지 않습니다.
{% /if %}
{% if equals($platform, "electron") %}
Electron용 Session Replay를 활성화하면 렌더러 프로세스에서 기록되는 민감한 요소를 자동으로 마스킹할 수 있습니다. 데이터가 마스킹되면 해당 데이터는 Datadog SDK에 의해 원래 형태로 수집되지 않으므로 백엔드로 전송되지 않습니다.
{% /if %}
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
Mobile Session Replay를 활성화하면 RUM Mobile SDK를 통해 기록되는 민감한 요소를 자동으로 마스킹할 수 있습니다. 데이터가 마스킹되면 해당 데이터는 Datadog SDK에 의해 원래 형태로 수집되지 않으므로 백엔드로 전송되지 않습니다.
{% /if %}

**참고**: Session Replay 마스킹은 영구적이며 나중에 되돌릴 수 없습니다. 이는 수집 시 일치하는 값을 난독화하지만 `Data Scanner Unmask` 권한이 있는 사용자가 원래 값을 조회할 수 있는 [Sensitive Data Scanner masking][5]와는 다릅니다.

<!-- Browser -->
{% if equals($platform, "browser") %}
## 구성 {% #configuration %}

{% alert level="danger" %}
SDK v3.6.0 이상에서 `defaultPrivacyLevel` 및 `mask-user-input`을 사용할 수 있습니다.
{% /alert %}

개인정보 보호 설정을 활성화하려면 JavaScript 구성에서 `defaultPrivacyLevel` 값을 `mask`, `mask-user-input` 또는 `allow` 중 하나로 설정합니다.

**참고**: Session Replay를 활성화할 때 개인정보 보호 설정을 지정하지 않으면 `mask-user-input` 설정이 기본적으로 활성화됩니다.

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

구성을 업데이트한 후 아래 개인정보 보호 옵션을 사용하여 HTML 문서의 요소를 재정의할 수 있습니다.

### 마스크 모드 {% #mask-mode %}

`defaultPrivacyLevel` 값을 `mask` 모드로 설정하면 모든 HTML 텍스트, 사용자 입력, 이미지, 캔버스 콘텐츠, 링크 및 [`data-*` 속성][3]이 마스킹됩니다. 애플리케이션의 텍스트는 `X`로 대체되어 페이지가 와이어프레임으로 렌더링됩니다.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-all.png" alt="마스크 모드" style="width:100%;" /%}

**참고**: 마스킹된 데이터는 Datadog 서버에 저장되지 않습니다.

### 사용자 입력 마스크 모드 {% #mask-user-input-mode %}

입력, 텍스트 영역, 체크박스 값과 같은 대부분의 양식 필드를 마스킹하는 동시에 다른 모든 텍스트는 그대로 기록합니다. 입력값은 별표 세 개(`***`)로 대체되며 텍스트 영역은 공백을 유지하는 `x` 문자로 난독화됩니다.

{% img src="real_user_monitoring/session_replay/browser-privacy-mask-input.png" alt="사용자 입력 마스크 모드" style="width:100%;" /%}

### 허용 모드 {% #allow-mode %}

모든 내용을 마스크 처리하지 않고 기록합니다.

{% img src="real_user_monitoring/session_replay/browser-privacy-allow-all.png" alt="허용 모드" style="width:100%;" /%}

## 개인정보 보호 옵션 {% #privacy-options %}

### HTML 요소 재정의 {% #override-an-html-element %}

애플리케이션 전체의 기본값을 설정하고 다음 두 가지 방법 중 하나로 개별 HTML 요소에 개인정보 보호 수준의 태그를 지정할 수 있습니다.

1. `data-dd-privacy="allow" | "mask" | "hidden" | "mask-user-input"`와 같은 HTML 속성 또는
2. `class="dd-privacy-allow" | "dd-privacy-mask-user-input" | "dd-privacy-mask" | "dd-privacy-hidden"`와 같은 HTML 클래스 이름.

아래 예시는 HTML의 특정 요소를 재정의하여 난독화를 사용자 지정하는 방법을 보여줍니다.

```html
<div class="line-item" data-dd-privacy="allow">
    <div class="label">Order Value</div>
    <div class="value">
        $<span data-dd-privacy="mask">50.00</span>
    </div>
</div>
```

장바구니의 금액은 별표로 대체됩니다.

{% img src="real_user_monitoring/session_replay/example-mask.png" alt="금액을 난독화하는 마스크 모드 예시" style="width:70%;" /%}

## 개인정보 보호 제한 사항{% #privacy-restrictions %}

최종 사용자의 개인정보를 보호하기 위해 개인정보 보호 설정과 관계없이 다음 HTML 요소는 **항상 마스크 처리됩니다**.
- 유형이 `password`, `email` 및 `tel`인 입력 요소
- 신용카드 번호, 만료일 및 보안 코드와 같은 `autocomplete` 속성이 있는 요소

## 고급 개인정보 보호 옵션 {% #advanced-privacy-options %}

### 요소 완전히 숨기기 {% #completely-hide-an-element %}

`hidden` 설정은 텍스트를 난독화하는 대신 특정 요소를 완전히 숨기는 고급 개인정보 보호 설정입니다.

민감한 필드에 표시되는 요소의 수가 우려되는 경우, 특정 요소에 대해 `hidden` 설정을 활성화하세요. 이러한 HTML 요소는 기록 시점에 회색 블록으로 대체됩니다.

이 예시 리플레이 세션에서는 Datadog 탐색의 사용자 이름이 난독화되어 있습니다.

{% img src="real_user_monitoring/session_replay/hidden.png" alt="사용자 이름을 난독화하는 숨김 모드 예시" style="width:60%;" /%}

### 액션 이름 재정의 {% #override-the-action-name %}

기본 액션 이름을 가리고 개별 액션의 명명 규칙을 업데이트하려면 개별 액션 이름에 대한 재정의를 설정합니다.

특정 HTML 요소의 이름을 더 일반적인 이름으로 재정의하여 기본 액션 이름을 바꿀 수 있습니다. 기본적으로 Datadog은 사용자 지정 재정의 이름을 표시합니다.

예를 들어 다음 이름을 `<div data-dd-action-name="Address" > → Action: "Click on Address"` 값으로 재정의합니다.

기본 액션 이름을 재정의하는 추가 사용 사례로는 RUM Explorer에서 민감한 데이터를 마스킹하고 사용자 지정 명명 규칙으로 분석 및 검색을 간소화하는 것이 있습니다.

### 액션 이름 마스킹 {% #mask-action-names %}
기본적으로 모든 액션 이름을 마스킹하려면 `enablePrivacyForActionName` 옵션과 함께 `mask` 개인정보 보호 설정을 사용할 수 있습니다. 이 작업은 재정의되지 않은 모든 액션 이름을 자동으로 `Masked Element` 플레이스홀더로 대체합니다. 이 설정은 기존 [HTML 재정의 속성](#override-an-html-element)과도 호환되도록 설계되었습니다.

유용한 액션 이름과 Session Replay 텍스트를 계속 표시하면서 민감한 데이터만 마스킹하려면 [개인정보 보호 플러그인][6]을 사용하세요. 이 플러그인은 빌드 시점에 안전한 정적 문자열의 허용 목록을 생성합니다. `mask-unless-allowlisted` 개인정보 보호 수준을 사용하면 SDK는 허용 목록과 일치하는 텍스트만 표시합니다.

{% alert level="info" %}
Datadog은 RUM 및 Session Replay에 더 많은 개인정보 보호 기능을 추가하기 위해 노력하고 있습니다. 추가되었으면 하는 기능이 있으신가요? [Datadog 지원팀][4]에 문의하세요.
{% /alert %}
{% /if %}
<!-- end Browser -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## 구성 {% #configuration-1 %}

개인정보 보호 설정을 활성화하려면 메인 프로세스의 `init` 호출에서 `defaultPrivacyLevel` 값을 `mask`, `mask-user-input` 또는 `allow` 중 하나로 설정합니다. 개인정보 보호 설정을 지정하지 않으면 `mask` 설정이 기본적으로 활성화됩니다.

```typescript
await init({
  // ...
  sessionReplaySampleRate: 100,
  defaultPrivacyLevel: 'mask', // 'mask' | 'allow' | 'mask-user-input'
});
```

SDK는 메인 프로세스에 설정된 `defaultPrivacyLevel` 값을 각 렌더러의 레코더에 적용합니다. 렌더러 `datadogRum.init` 호출에서 설정한 `defaultPrivacyLevel` 값이 메인 프로세스 값보다 우선합니다.

렌더러는 브라우저 SDK에 의해 기록됩니다. 각 개인정보 보호 수준이 무엇을 마스킹하는지, HTML 요소 재정의, 그리고 항상 마스킹되는 요소에 대해서는 [브라우저 개인정보 보호 옵션][1]을 참조하세요.
{% /if %}
<!-- end Electron -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## 세밀한 마스킹 {% #fine-grained-masking %}

아래의 마스킹 모드를 사용하여 애플리케이션별로 기본 설정을 재정의할 수 있습니다. 마스킹은 세밀하게 조정할 수 있으므로 텍스트와 입력, 이미지, 터치에 대한 마스킹을 개별적으로 재정의하여 필요에 맞는 사용자 지정 구성을 만들 수 있습니다.

### 텍스트 및 입력 마스킹{% #text-and-input-masking %}

기본적으로 `mask_all` 설정은 모든 데이터에 대해 활성화되어 있습니다. 이 설정이 활성화되면 아래와 같이 화면의 모든 텍스트 및 입력 콘텐츠가 마스킹됩니다.

{% img src="real_user_monitoring/session_replay/mobile/masking-mode-mask-all-2.png" alt="`mask` 설정을 활성화했을 때 애플리케이션 화면의 예시" style="width:50%;" /%}

#### 민감한 입력 마스킹{% #mask-sensitive-inputs %}

`mask_sensitive_inputs` 설정이 활성화되면 민감한 정보(비밀번호, 이메일, 전화번호)로 간주되는 항목을 제외한 모든 텍스트와 입력 내용이 표시됩니다.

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

### WebView 관련 참고 사항{% #notes-on-webviews %}

- `hidden` 및 `touch` 옵션을 제외한 개인정보 보호 재정의는 WebView에서 지원되지 않습니다. 주로 [브라우저 SDK 개인정보 보호 설정][1]을 사용하여 개인정보를 관리할 수 있습니다.
- WebView가 `hidden`로 표시되면 리플레이에서 플레이스홀더로 대체됩니다. 하지만 WebView 자체는 계속해서 데이터를 수집하고 전송합니다. 이를 방지하려면 더 세밀한 제어가 가능한 [브라우저 SDK 개인정보 보호 설정][1]을 사용하여 WebView 개인정보를 관리하세요.
{% /if %}
<!-- end Privacy overrides (not supported in .NET MAUI) -->

## 어떤 데이터가 어떻게 마스킹되는가 {% #how-and-what-data-is-masked %}

이 섹션에서는 Datadog 레코더가 데이터 유형에 따라 마스킹을 처리하는 방법과 해당 데이터가 정의되는 방식을 설명합니다.

### 텍스트 마스킹 전략 {% #text-masking-strategies %}

개인정보 보호 설정 구성 방식, 텍스트 유형, 데이터 민감도에 따라 Datadog의 마스킹 규칙은 서로 다른 유형의 텍스트 필드에 서로 다른 전략을 적용합니다.

| 텍스트 마스킹 전략 | 설명 | 예시 |
|-----------------------|-------------|---------|
| 마스킹 없음 | 세션 리플레이에서 텍스트가 그대로 표시됨 | `"Hello world"` → `"Hello world"` |
| 공백 유지 마스킹 | 표시되는 각 문자가 소문자 'x'로 대체됨 | `"Hello world"` → `"xxxxx xxxxx"` |
| 고정 길이 마스킹 | 전체 텍스트 필드가 별표 세 개(***)로 대체됨 | `"Hello world"` → `"***"`

위의 텍스트 전략을 고려할 때, 구성에서 `mask`의 기본 개인정보 보호 규칙을 재정의하려는 경우 몇 가지 다른 옵션을 사용할 수 있습니다.

다음 차트는 구성에서 설정한 규칙에 따라 Datadog이 아래 텍스트 유형에 서로 다른 텍스트 마스킹 전략을 적용하는 방식을 보여줍니다.

| 유형 | 모두 허용 | 모두 마스킹 | 사용자 입력 마스킹 |
|------|-------------|------------|-------------------|
| [민감한 텍스트](#sensitive-text) | 고정 길이 마스킹 | 고정 길이 마스킹 | 고정 길이 마스킹 |
| [입력 및 옵션 텍스트](#input-and-option-text) | 마스킹 없음 | 고정 길이 마스킹 | 고정 길이 마스킹 |
| [정적 텍스트](#static-text) | 마스킹 없음 | 공백 유지 마스킹 | 마스킹 없음 |
| [힌트 텍스트](#hint-text) | 마스킹 없음 | 고정 길이 마스킹 | 마스킹 없음 |

### 텍스트 마스킹 정의 {% #text-masking-definitions %}

Datadog 레코더가 각 텍스트 유형을 처리하는 방법은 아래 설명을 참조하세요.

#### 민감한 텍스트 {% #sensitive-text %}
민감한 텍스트에는 플랫폼별 방식으로 표시된 비밀번호, 이메일, 전화번호가 포함되며,
각 플랫폼에서 사용할 수 있는 다른 형태의 민감한 텍스트도 포함됩니다.

<!-- Android -->
{% if equals($platform, "android") %}
민감한 텍스트는 다음에서 감지될 수 있습니다:

- 텍스트 편집
- 주소 정보
{% /if %}

<!-- iOS -->
{% if equals($platform, "ios") %}
민감한 텍스트는 다음에서 감지될 수 있습니다:

- 텍스트 필드
- 텍스트 뷰
- 주소 정보
- 신용카드 번호
- 일회용 코드
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
민감한 텍스트는 다음에서 감지될 수 있습니다:

- 텍스트 필드 (iOS)
- 텍스트 뷰 (iOS)
- 텍스트 편집 (Android)
- 주소 정보 (iOS, Android)
- 신용카드 번호 (iOS)
- 일회용 코드 (iOS)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
민감한 텍스트는 다음에서 감지될 수 있습니다:

- 텍스트 필드 (iOS)
- 텍스트 뷰 (iOS)
- 텍스트 편집 (Android)
- 주소 정보 (iOS, Android)
- 신용카드 번호 (iOS)
- 일회용 코드 (iOS)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
민감한 텍스트는 `EditableText` 위젯의 `obscureText` 및 `keyboardType` 멤버를 확인하여 감지되며,
이는 대부분의 `TextField` 유사 위젯에서 제공됩니다.

다음 `TextInputType` 항목은 민감한 것으로 간주됩니다:

- `TextInputType.name`
- `TextInputType.phone`
- `TextInputType.emailAddress`
- `TextInputType.streetAddress`
- `TextInputType.twitter`
- `TextInputType.visiblePassword`
{% /if %}
<!-- end Flutter -->

#### 입력 및 옵션 텍스트 {% #input-and-option-text %}

입력 및 옵션 텍스트는 사용자가 키보드나 기타 텍스트 입력 장치를 사용하여 입력한 텍스트 또는 선택 요소의 사용자 지정(비일반) 값입니다.

여기에는 다음이 포함됩니다:

<!-- iOS -->
{% if equals($platform, "ios") %}
- 사용자가 입력한 텍스트:
  - 텍스트 필드
  - 텍스트 뷰
- 사용자가 선택한 옵션:
  - 값 선택기
  - 세그먼트
- 주요 제외 항목:
  - 텍스트 필드 및 텍스트 뷰의 플레이스홀더(힌트) 텍스트(사용자가 입력하지 않음)
  - 텍스트 뷰의 편집 불가능한 텍스트
  - 날짜 선택기의 월, 일, 연도 레이블(일반 값)
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- 사용자가 입력한 텍스트:
  - 텍스트 편집
- 사용자가 선택한 옵션:
  - 값 선택기
  - 드롭다운 목록
- 주요 제외 항목:
  - 텍스트 편집의 플레이스홀더(힌트) 텍스트(사용자가 입력하지 않음)
  - 날짜 선택기의 월, 일, 연도 레이블(일반 값)
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- 사용자가 입력한 텍스트:
  - 텍스트 필드(iOS)
  - 텍스트 뷰(iOS)
  - 텍스트 편집(Android)
- 사용자가 선택한 옵션:
  - 값 선택기(iOS + Android)
  - 세그먼트(iOS)
  - 드롭다운 목록(Android)
- 주요 제외 항목:
  - 텍스트 필드, 텍스트 뷰 및 텍스트 편집의 플레이스홀더(힌트) 텍스트(사용자가 입력하지 않음)
  - 텍스트 뷰(iOS)의 편집 불가능한 텍스트.
  - 날짜 선택기의 월, 일, 연도 레이블(일반 값)
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- 사용자가 입력한 텍스트:
  - 텍스트 필드(iOS)
  - 텍스트 뷰(iOS)
  - 텍스트 편집(Android)
- 다음 항목에서 사용자가 선택한 옵션:
  - 값 선택기(iOS, Android)
  - 세그먼트(iOS)
  - 드롭다운 목록(Android)

주요 제외 항목:
- 텍스트 필드, 텍스트 뷰 및 텍스트 편집의 플레이스홀더(힌트) 텍스트(사용자가 입력하지 않음)
- 텍스트 뷰의 편집 불가능한 텍스트(iOS)
- 날짜 선택기의 월, 일, 연도 레이블(일반 값)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- EditableText에 사용자가 입력한 텍스트(다음 항목에 사용됨):
  - TextField
  - CupertinoTextField
  - 다수의 사용자 지정 TextField 구현
- 주요 제외 항목:
  - 텍스트 필드 및 텍스트 뷰의 플레이스홀더(힌트) 텍스트(사용자가 입력하지 않음)
  - 텍스트 장식의 텍스트(사용자가 입력하지 않음)
  - 날짜 선택기의 월, 일, 연도 레이블(일반 값)
{% /if %}

#### 정적 텍스트 {% #static-text %}
정적 텍스트는 사용자가 직접 입력하지 않는 모든 텍스트입니다. 여기에는 다음이 포함됩니다.

다음의 모든 텍스트:

<!-- iOS -->
{% if equals($platform, "ios") %}
- 편집 불가능한 텍스트 뷰의 텍스트
- 날짜 및 시간 선택기의 월, 일, 연도 레이블
- 슬라이더의 현재 값과 같이 입력 요소와의 제스처 상호작용에 따라 업데이트되는 값
- 레이블, 탭 바, 내비게이션 바와 같이 '사용자 입력 요소'로 간주되지 않는 기타 컨트롤
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- 체크박스 및 라디오 버튼 제목
- 날짜 및 시간 선택기의 월, 일, 연도 레이블
- 슬라이더의 현재 값과 같이 입력 요소와의 제스처 상호작용에 따라 업데이트되는 값
- 탭과 같이 '사용자 입력 요소'로 간주되지 않는 기타 컨트롤
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- 체크박스 및 라디오 버튼 제목(Android)
- 편집 불가능한 텍스트 뷰의 텍스트(iOS)
- 날짜 및 시간 선택기의 월, 일, 연도 레이블
- 슬라이더의 현재 값과 같이 입력 요소와의 제스처 상호작용에 따라 업데이트되는 값
- 레이블, 탭 바, 내비게이션 바(iOS) 또는 탭(Android)과 같이 '사용자 입력 요소'로 간주되지 않는 기타 컨트롤
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- 체크박스 및 라디오 버튼 제목(Android)
- 편집 불가능한 텍스트 뷰의 텍스트(iOS)
- 날짜 및 시간 선택기의 월, 일, 연도 레이블
- 슬라이더의 현재 값과 같이 입력 요소와의 제스처 상호작용에 따라 업데이트되는 값
- 레이블, 탭 바, 내비게이션 바(iOS) 또는 탭(Android)과 같이 '사용자 입력 요소'로 간주되지 않는 기타 컨트롤
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- 체크박스 및 라디오 버튼 제목
- 날짜 및 시간 선택기의 월, 일, 연도 레이블
- 슬라이더의 현재 값과 같이 입력 요소와의 제스처 상호작용에 따라 업데이트되는 값
- 텍스트, 탭 바, 하단 내비게이션 바와 같이 '사용자 입력 요소'로 간주되지 않는 기타 컨트롤
{% /if %}

#### 힌트 텍스트 {% #hint-text %}
힌트 텍스트는 값이 입력되지 않았을 때 표시되는 편집 가능한 텍스트 요소나 옵션 선택기의 정적 텍스트입니다. 변수에는 다음이 포함됩니다.

<!-- iOS -->
{% if equals($platform, "ios") %}
- 텍스트 필드의 플레이스홀더
- 텍스트 뷰의 플레이스홀더
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
- 편집 텍스트의 힌트
- 드롭다운 목록의 프롬프트
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
- 텍스트 필드(iOS), 텍스트 뷰(iOS)의 플레이스홀더
- 편집 텍스트(Android)의 힌트
- 드롭다운 목록(Android)의 프롬프트
{% /if %}

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
- 텍스트 필드(iOS), 텍스트 뷰(iOS)의 플레이스홀더
- 편집 텍스트(Android)의 힌트
- 드롭다운 목록(Android)의 프롬프트
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
- TextView의 InputDecoration 요소
- CupertinoTextField의 플레이스홀더 텍스트
{% /if %}

### 모양 마스킹 {% #appearance-masking %}

다음 차트는 구성에서 설정한 규칙을 사용하여 아래 텍스트 유형에 다양한 모양 마스킹 전략을 적용하는 방법을 보여줍니다.

| 유형 | 모두 허용 | 모두 마스킹 | 사용자 입력 마스킹 |
|------|-------------|------------|-------------------|
| [노출 속성](#revealing-attributes) |  | {% x/ %}  | {% x/ %}  |
| [기타 속성](#other-attributes) |  |  |  |

#### 노출 속성 {% #revealing-attributes %}
노출 속성은 입력 요소의 값을 드러내거나 암시할 수 있으며 사용자의 입력이나 선택을 추론하는 데 사용될 수 있는 속성입니다.

변수에는 다음이 포함됩니다.

<!-- iOS -->
{% if equals($platform, "ios") %}
**모양**
- 세그먼트에서 선택된 옵션의 배경
- 날짜 선택기에서 선택된 날짜를 둘러싼 원
- 슬라이더의 핸들

**텍스트 속성**
- 날짜 선택기에서 선택된 날짜를 렌더링하는 레이블의 색상
- 값 선택기에서 첫 번째 및 마지막 옵션의 위치
{% /if %}

<!-- Android -->
{% if equals($platform, "android") %}
**모양**
- 체크박스의 선택 표시
- 슬라이더의 핸들

**텍스트 속성**
- 값 선택기에서 첫 번째 및 마지막 옵션의 위치
{% /if %}

<!-- React Native -->
{% if equals($platform, "react_native") %}
**모양**
- 세그먼트에서 선택된 옵션의 배경(iOS)
- 날짜 선택기에서 선택된 날짜를 둘러싼 원(iOS)
- 체크박스의 선택 표시(Android)
- 슬라이더의 핸들(iOS, Android)

**텍스트 속성**
- 날짜 선택기에서 선택된 날짜를 렌더링하는 레이블의 색상(iOS)
- 값 선택기에서 첫 번째 및 마지막 옵션의 위치(iOS, Android)
{% /if %}
<!-- end React Native -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
##### 모양 {% #shapes %}
- 세그먼트에서 선택된 옵션의 배경(iOS)
- 날짜 선택기에서 선택된 날짜를 둘러싼 원(iOS)
- 체크박스의 선택 표시(Android)
- 슬라이더의 핸들(iOS, Android)

##### 텍스트 속성 {% #text-attributes %}
- 날짜 선택기에서 선택된 날짜를 렌더링하는 레이블의 색상(iOS)
- 값 선택기에서 첫 번째 및 마지막 옵션의 위치(iOS, Android)
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
**모양**
- 세그먼트에서 선택된 옵션의 배경
- 날짜 선택기에서 선택된 날짜를 둘러싼 원
- 슬라이더의 핸들

**텍스트 속성**
- 날짜 선택기에서 선택된 날짜를 렌더링하는 레이블의 색상
- 값 선택기에서 첫 번째 및 마지막 옵션의 위치
{% /if %}

### 터치 상호작용 {% #touch-interactions %}

다음 차트는 구성에서 설정한 규칙을 사용하여 아래 텍스트 유형에 다양한 터치 상호작용 전략을 적용하는 방법을 보여줍니다. 화면 키보드에서 발생하는 모든 상호작용은 마스킹되지만, 다른 요소와의 상호작용은 마스킹되지 않습니다.

| 유형 | 모두 허용 | 모두 마스킹 | 사용자 입력 마스킹 |
|------|-------------|------------|-------------------|
| [기타 속성](#other-attributes) |  |  |  |
| [화면 키보드](#on-screen-keyboard) | {% x/ %}  | {% x/ %}  | {% x/ %}  |

### 이미지 마스킹 {% #image-masking-definition %}

다음 차트는 Datadog이 다양한 이미지 마스킹 전략을 적용하는 방법을 보여줍니다.

{% table %}
- 유형
- 마스킹 안 함
- 
  {% if equals($platform, "android") %}대형만 마스킹{% /if %}
  {% if equals($platform, "ios") %}번들되지 않은 항목만 마스킹{% /if %}
  {% if equals($platform, "kotlin_multiplatform") %}대형만 마스킹{% /if %}
  {% if equals($platform, "react_native") %}대형만 마스킹(Android) / 번들되지 않은 항목만 마스킹(iOS){% /if %}
  {% if equals($platform, "flutter") %}에셋이 아닌 항목만 마스킹{% /if %}
- 모두 마스킹
---
- 콘텐츠 이미지
- 표시됨
- 마스킹됨
- 마스킹됨
---
- 시스템 이미지
- 표시됨
- 표시됨
- 마스킹됨
{% /table %}
{% /if %}
<!-- end Android, iOS, React Native, or Flutter -->

[1]: /ko/session_replay/privacy_options/?platform=browser
[2]: https://github.com/DataDog/dd-sdk-reactnative
[3]: https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_data_attributes
[4]: /ko/help
[5]: /ko/security/sensitive_data_scanner/setup/telemetry_data/?tab=logs#mask-action
[6]: /ko/real_user_monitoring/setup/additional_plugins/?platform=browser
