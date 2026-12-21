<!--
This partial contains troubleshooting content for the iOS SDK.
It can be included in the iOS SDK troubleshooting page or in the unified client_sdks view.
-->

## 개요 {% #overview %}

Datadog RUM에서 예기치 않은 동작이 발생하면 이 가이드를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요.

## Datadog SDK가 올바르게 초기화되었는지 확인 {% #check-if-datadog-sdk-is-properly-initialized %}

Datadog SDK를 구성하고 앱을 처음 실행한 후 Xcode의 디버거 콘솔을 확인합니다. SDK는 여러 일관성 검사를 구현하며 잘못 구성된 항목이 있으면 관련 경고를 출력합니다.

## 디버깅 {% #debugging %}
애플리케이션을 작성할 때 `verbosityLevel` 값을 설정하여 개발 로그를 활성화할 수 있습니다. 제공된 수준과 같거나 높은 우선순위를 가진 SDK의 관련 메시지가 Xcode의 디버거 콘솔에 출력됩니다.

```swift
Datadog.verbosityLevel = .debug
```

그러면 RUM 데이터 배치가 올바르게 업로드되었음을 나타내는 다음과 유사한 출력이 표시됩니다.

```
[DATADOG SDK] 🐶 → 17:23:09.849 [DEBUG] ⏳ (rum) Uploading batch...
[DATADOG SDK] 🐶 → 17:23:10.972 [DEBUG]    → (rum) accepted, won't be retransmitted: success
```

**권장 사항:** `DEBUG` 구성에서는 `Datadog.verbosityLevel` 사용을 권장하며, `RELEASE`에서는 설정을 해제하세요.

## macOS 앱 문제 해결 {% #troubleshoot-macos-apps %}

### iOS 전용 옵션 사용 시 빌드 오류 {% #build-errors-with-ios-only-options %}

`uiKitViewsPredicate`, `trackBackgroundEvents`, `trackWatchdogTerminations`와 같은 일부 옵션은 macOS에 존재하지 않습니다. iOS와 macOS 모두에 대해 빌드되는 코드에서 이러한 옵션을 사용하면 macOS 빌드가 실패합니다. Swift에서는 인수 목록 내 `#if` 사용이 허용되지 않으므로, 이러한 옵션을 `RUM.Configuration` 이니셜라이저에 전달하지 말고 `#if !os(macOS)` 블록의 속성으로 설정합니다. macOS에서는 `appKitViewsPredicate` 및 `macOSActionsPredicate` 사용을 권장합니다. 전체 목록은 [macOS 지원][2]을 참조하세요.

### 샌드박스 앱에서 데이터가 업로드되지 않음 {% #no-data-is-uploaded-from-a-sandboxed-app %}

App Sandbox를 사용하는 앱이 Datadog으로 데이터를 보내려면 Xcode에서 **Outgoing Connections (Client)**로 표시되는 `com.apple.security.network.client` 권한이 필요합니다. 이 권한이 없으면 업로드가 실패합니다.

## '난독화 해제 실패' 경고 {% #deobfuscation-failed-warning %}

스택 트레이스의 난독화 해제에 실패하면 경고가 표시됩니다. 애초에 스택 트레이스가 난독화되지 않았다면 이 경고를 무시해도 됩니다. 그렇지 않은 경우, [RUM 디버그 심볼 페이지][4]를 사용하여 업로드된 모든 dSYM을 확인하세요. [RUM 디버그 심볼로 난독화된 스택 트레이스 조사][5]를 참조하세요.

[1]: /ko/help
[2]: /ko/real_user_monitoring/setup/install/?platform=ios#macos-support
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /ko/real_user_monitoring/guide/debug-symbols
