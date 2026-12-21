<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

<!-- Browser -->
{% if equals($platform, "browser") %}
## 개요 {% #overview %}

Datadog Session Replay에서 예상치 못한 동작이 발생하면 이 페이지를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요. 각 릴리스에는 개선 사항과 수정 사항이 포함되어 있으므로 [RUM Browser SDK][2]를 최신 버전으로 정기적으로 업데이트하세요.

## Session Replay 레코더 {% #session-replay-recorder %}

### 일부 HTML 요소가 리플레이 시 보이지 않음 {% #some-html-elements-are-not-visible-at-replay %}

Session Replay는 다음을 지원하지 않습니다.

- 다음 HTML 요소: `iframe`, `video`, `audio` 또는 `canvas`
  - Session Replay에서 iframe을 렌더링하려면 iframe 코드를 별도로 계측할 수 있습니다. 하위 도메인에 걸쳐 있는 iframe의 경우 `trackSessionAcrossSubdomains: true`를 사용하세요. 올바르게 계측한 후에는 iframe과 해당 부모 창이 동일한 세션 내에서 별도의 페이지로 나타납니다. iframe 리플레이를 부모 창에 직접 삽입하는 기능은 지원되지 않습니다.
- [Web Animations API][7]

Session Replay를 사용하려면 HTTPS 연결이 필요합니다. 보안 연결을 사용하지 않으면 리소스 요청 시간이 초과되어 이미지와 일부 페이지 요소를 볼 수 없습니다.

### 글꼴이나 이미지가 제대로 렌더링되지 않음 {% #fonts-or-images-do-not-render-properly %}

Session Replay는 동영상이 아니라 DOM 스냅샷을 기반으로 재구성된 실제 iframe입니다. 따라서 리플레이는 페이지의 다양한 에셋(글꼴 및 이미지)에 의존합니다.

다음과 같은 이유로 리플레이 시점에 에셋을 사용할 수 없을 수 있습니다.

- 리소스가 더 이상 존재하지 않습니다. 예를 들어, 이전 배포의 일부였던 경우입니다.
- 리소스에 액세스할 수 없습니다. 예를 들어, 인증이 필요하거나 리소스가 내부 네트워크에서만 액세스 가능할 수 있습니다.
- 브라우저가 CORS로 인해 리소스(일반적으로 웹 글꼴)를 차단합니다.
   - 리플레이는 `session-replay-datadoghq.com` 샌드박스 도메인에서 렌더링되며 에셋 요청은 브라우저의 교차 출처 보안 검사 대상입니다. 지정된 에셋이 해당 도메인에 대해 승인되지 않은 경우, 브라우저가 요청을 차단합니다.
   - 웹사이트에 필요한 모든 글꼴 또는 이미지 에셋에 대해 [`Access-Control-Allow-Origin`][3] 헤더를 통해 `session-replay-datadoghq.com`를 허용하여 리플레이에서 이러한 리소스에 액세스할 수 있도록 하세요. 자세한 내용은 [Cross Origin Resource Sharing][4]을 참조하세요.

### CSS 규칙이 제대로 적용되지 않음/마우스 호버가 리플레이되지 않음 {% #css-rules-not-properly-appliedmouse-hover-not-replayed %}

글꼴 및 이미지와 달리, 레코더는 [CSSStyleSheet][5] 인터페이스를 사용하여 기록 데이터의 일부로 적용된 다양한 CSS 규칙을 번들로 묶으려고 시도합니다. 이것이 불가능한 경우, CSS 파일에 대한 링크를 기록하는 방식으로 대체됩니다.

적절한 마우스 호버 지원을 위해서는 CSS 규칙이 CSSStyleSheet 인터페이스를 통해 액세스 가능해야 합니다.

스타일시트가 웹 페이지와 다른 도메인에 호스팅되어 있는 경우, CSS 규칙에 대한 액세스는 브라우저의 교차 출처 보안 검사 대상이 되며, 브라우저가 [crossorigin][6] 속성을 사용하여 CORS로 스타일시트를 로드하도록 지시해야 합니다.

예를 들어, 애플리케이션이 `example.com` 도메인에 있고 링크 요소를 통해 `assets.example.com`의 CSS 파일에 의존하는 경우, 자격 증명이 필요하지 않다면 `crossorigin` 속성을 `anonymous`로 설정해야 합니다.

```html
<link rel="stylesheet" crossorigin="anonymous"
      href="https://assets.example.com/style.css">
```

또한 `assets.example.com`에서 `example.com` 도메인을 승인하세요. 이렇게 하면 [`Access-Control-Allow-Origin`][3] 헤더를 설정하여 에셋 파일이 리소스를 로드할 수 있게 됩니다.
{% /if %}
<!-- end Browser -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## 개요 {% #overview-1 %}

Datadog Mobile Session Replay에서 예상치 못한 동작이 발생하면 이 페이지를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요. 각 릴리스에는 개선 사항과 수정 사항이 포함되어 있으므로 RUM Mobile SDK를 최신 버전으로 정기적으로 업데이트하세요.

<!-- Flutter -->
{% if equals($platform, "flutter") %}
{% alert level="info" %}
Flutter용 Datadog Session Replay는 현재 미리 보기(Preview) 상태입니다.
{% /alert %}
{% /if %}
<!-- end Flutter -->

## Session Replay 레코더 {% #session-replay-recorder-1 %}

### 애플리케이션의 일부가 비어 있거나 플레이어에서 보이지 않음 {% #some-parts-of-the-application-are-blank-or-not-visible-in-the-player %}

<!-- Android -->
{% if equals($platform, "android") %}
Mobile Session Replay는 네이티브 프레임워크만 지원합니다. 이러한 프레임워크에서도 다음과 같은 특정 구성 요소나 화면이 표시되지 않을 수 있습니다.

- `actionBar`, 진행률 표시줄 및 스피너와 같은 특정 시스템 요소
- 비디오 플레이어, 음악 플레이어, 지도 위젯과 같은 풍부한 시스템 콘텐츠
- 직접 캔버스 그리기를 사용하는 뷰
- 고급 텍스트 스타일링
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
Mobile Session Replay는 네이티브 프레임워크만 지원합니다. 이러한 프레임워크에서도 다음과 같은 특정 구성 요소나 화면이 표시되지 않을 수 있습니다.

- SwiftUI는 **실험적** 기능을 통해 지원됩니다. 이 실험적 지원이 **활성화되지 않은** 경우, SwiftUI 화면이 비어 있거나 불완전하게 나타날 수 있습니다.
- 진행률 표시줄 및 스피너와 같은 특정 시스템 요소
- 비디오 플레이어, 음악 플레이어, 지도 위젯과 같은 풍부한 시스템 콘텐츠
- 직접 캔버스 그리기를 사용하는 뷰
- 고급 텍스트 스타일링
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Mobile Session Replay는 네이티브 프레임워크만 지원합니다. 이러한 프레임워크에서도 다음과 같은 특정 구성 요소나 화면이 표시되지 않을 수 있습니다.

- SwiftUI는 **실험적** 기능을 통해 지원됩니다. 이 실험적 지원이 **활성화되지 않은** 경우, SwiftUI 화면이 비어 있거나 불완전하게 나타날 수 있습니다.
- Android의 `actionBar`, 진행률 표시줄 및 스피너와 같은 특정 시스템 요소
- 비디오 플레이어, 음악 플레이어, 지도 위젯과 같은 풍부한 시스템 콘텐츠
- 직접 캔버스 그리기를 사용하는 뷰
- 고급 텍스트 스타일링
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
Mobile Session Replay는 React Native가 렌더링하는 네이티브 뷰 계층 구조를 기록합니다. 이러한 프레임워크에서도 다음과 같은 특정 구성 요소나 화면이 표시되지 않을 수 있습니다.

- Android의 `actionBar`, 진행률 표시줄 및 스피너와 같은 특정 시스템 요소
- 비디오 플레이어, 음악 플레이어, 지도 위젯과 같은 풍부한 시스템 콘텐츠
- 직접 캔버스 그리기를 사용하는 뷰
- 고급 텍스트 스타일링
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Flutter용 Session Replay는 애플리케이션의 위젯 트리를 기록합니다. 다음과 같은 콘텐츠가 리플레이에서 누락될 수 있습니다.

- 마운트되지 않았거나 너비 또는 높이가 0인 위젯
- 직접 캔버스 그리기를 사용하는 뷰
- 고급 텍스트 스타일링

Flutter용 Session Replay를 사용하려면 위젯 트리 루트에 `SessionReplayCapture` 위젯이 필요합니다. 애플리케이션의 일부가 리플레이에서 누락된 경우 해당 부분이 `SessionReplayCapture` 아래에 렌더링되는지 확인하세요. 자세한 내용은 [설정 및 구성][8]을 참조하세요.
{% /if %}
<!-- end Flutter -->

### 이미지가 제대로 렌더링되지 않음 {% #images-do-not-render-properly %}

Mobile Session Replay의 SDK 구성에 따라 이미지가 항상 표시되지는 않을 수 있습니다.

<!-- Android -->
{% if equals($platform, "android") %}
이미지 표시 여부는 SDK 개인정보 보호 설정에 따라 다릅니다. `mask_large_only` 사용 시 100x100dp 이하의 이미지만 캡처됩니다. 나머지 모든 이미지는 UI에서 Content Image 플레이스홀더로 대체됩니다.

[이미지 개인정보 보호 설정][9]에 대해 자세히 알아보세요.
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
이미지 표시 여부는 SDK 개인정보 보호 설정에 따라 다릅니다. `maskNonBundledOnly` 활성화 시 UIKit의 번들 이미지와 SwiftUI에서 100x100 pts 이하의 이미지만 캡처됩니다. 나머지 모든 이미지는 UI에서 Content Image 플레이스홀더로 대체됩니다.

[이미지 개인정보 보호 설정][9]에 대해 자세히 알아보세요.
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
이미지 표시 여부는 SDK 개인정보 보호 설정에 따라 다릅니다. `MASK_LARGE_ONLY` 사용 시 다음 이미지가 캡처됩니다.
- Android의 경우 100x100dp 이하의 이미지
- iOS의 경우 UIKit의 번들 이미지와 SwiftUI에서 100x100 pts 이하의 이미지

기타 모든 이미지는 UI에서 Content Image 플레이스홀더로 대체됩니다.

[이미지 개인정보 보호 설정][9]에 대해 자세히 알아보세요.
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
이미지 표시 여부는 SDK 개인정보 보호 설정에 따라 다릅니다.
- Android의 경우 `MASK_LARGE_ONLY` 사용 시 100x100dp 이하의 이미지만 캡처됩니다.
- iOS의 경우 `MASK_NON_BUNDLED_ONLY` 활성화 시 UIKit의 번들 이미지와 SwiftUI에서 100x100 pts 이하의 이미지만 캡처됩니다.

기타 모든 이미지는 UI에서 Content Image 플레이스홀더로 대체됩니다.

[이미지 개인정보 보호 설정][9]에 대해 자세히 알아보세요.
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
이미지 표시 여부는 SDK 개인정보 보호 설정에 따라 다릅니다. `maskNonAssetsOnly` 사용 시 `AssetImage`을 이미지 제공자로 사용하는 이미지만 캡처됩니다. 기타 모든 이미지는 UI에서 Content Image 플레이스홀더로 대체됩니다.

성능상의 이유로 대형 이미지(총 1000x1000 픽셀을 초과하는 이미지)는 마스킹 처리되며 Session Replay 플레이어에 Large Image로 표시됩니다.

[이미지 개인정보 보호 설정][9]에 대해 자세히 알아보세요.
{% /if %}
<!-- end Flutter -->

이미지는 별도의 처리 파이프라인을 거치므로 리플레이를 업로드한 시점부터 웹 플레이어에서 이미지를 렌더링할 수 있게 되는 시점까지 약간의 지연이 발생할 수 있습니다.
이 경우 몇 분 정도 기다린 후 리플레이를 다시 로드하세요.

<!-- iOS, Kotlin Multiplatform, or React Native -->
{% if includes($platform, ["ios", "kotlin_multiplatform", "react_native"]) %}
iOS에서 벡터 이미지는 Session Replay에서 지원되지 않으며 리플레이에 Unsupported image type 플레이스홀더로 나타납니다. 이 문제를 해결하려면 에셋 카탈로그에서 Preserve Vector Data 옵션을 비활성화하여 Xcode가 이미지를 래스터화하도록 하면 이미지가 올바르게 캡처됩니다. SF Symbols 또한 지원되지 않습니다.
{% /if %}
<!-- end iOS, Kotlin Multiplatform, or React Native -->

### 애플리케이션과 정확히 일치하지 않는 Session Replay 렌더링 {% #the-session-replay-rendering-does-not-exactly-mirror-my-application %}

모바일 Session Replay의 접근 방식은 성능과 사용성을 결합한 것입니다. 이를 위해 앱을 픽셀 단위로 완벽하게 재현하는 대신 나중에 스타일과 맥락에 맞는 이미지로 보강할 수 있는 화면의 기본 구조를 표시하는 하이브리드 시각화 방식을 사용합니다.

### 매우 짧은 세션에 첨부된 리플레이를 볼 수 없는 문제 {% #for-sessions-that-are-very-short-i-see-a-replay-attached-but-im-unable-to-view-the-replay %}

세션 길이가 1 나노초인 경우, Datadog은 레코드를 처리할 수 없으므로 리플레이가 첨부되지 않습니다.

## 데이터 보안 {% #data-security %}

### 모바일 Session Replay 수집 시 모바일 앱 동의 고려 {% #i-need-to-account-for-mobile-app-consent-when-collecting-mobile-session-replays %}

데이터가 Datadog에 업로드되기 전에 애플리케이션의 캐시 디렉토리에 일반 텍스트로 저장됩니다. SDK를 시작할 때 추적 동의 값을 다음 중 하나로 설정해야 합니다.

- 값이 **not granted**인 경우, 데이터가 디스크에 기록되지 않습니다.
- 값이 **pending**인 경우, 데이터는 Datadog으로 업로드할 수 없는 임시 폴더에 기록됩니다.
- 값이 **granted**인 경우, 데이터는 "upload" 폴더에 기록되고 백그라운드에서 처리된 후 최종적으로 Datadog에 업로드됩니다.

호스트 앱의 수명 주기 동안 언제든지 추적 동의를 변경할 수 있습니다. 동의 상태가 pending에서 granted로 변경되면 임시 폴더에 있던 데이터가 "upload" 폴더로 이동합니다.
{% /if %}
<!-- end Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## 개요 {% #overview-2 %}

Electron 렌더러는 Browser SDK에 의해 기록되므로 [브라우저 Session Replay 문제 해결][10]이 동일하게 적용됩니다. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요.

`allowedRendererHosts`에서 렌더러 호스트가 누락되거나 `init` 이전에 창이 열리는 등의 Electron 설정 문제에 대해서는 [Electron 문제 해결][11]을 참조하세요.
{% /if %}
<!-- end Electron -->

[1]: /ko/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
[4]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[5]: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet
[6]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API
[8]: /ko/session_replay/setup_and_configuration/
[9]: /ko/session_replay/privacy_options/#image-masking
[10]: /ko/session_replay/troubleshooting/?platform=browser
[11]: /ko/real_user_monitoring/reference/troubleshooting/?platform=electron
