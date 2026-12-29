---
aliases:
- /ko/continuous_integration/guides/rum_swift_integration
- /ko/continuous_integration/integrate_tests/swift_tests
- /ko/continuous_integration/tests/swift_tests
- /ko/tests/swift_tests/
description: Test Optimization과 RUM을 사용하여 Swift 테스트 결과와 애플리케이션 세션 및 세션 리플레이를 연결하는
  방법을 알아보세요.
further_reading:
- link: /tests
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /real_user_monitoring/ios
  tag: 설명서
  text: RUM iOS 및 tvOS 모니터링 개요
title: RUM을 사용한 Swift 테스트 계측
---
## 개요 {#overview}

[Test Optimization][3]이 Swift에 대해 이미 설정되어 있는지 확인하세요.

### 호환성 {#compatibility}

Test Optimization - RUM 통합은 `dd-sdk-swift-testing` 및 `dd-sdk-ios`의 다음 버전에서 사용할 수 있습니다.

* `dd-sdk-swift-testing` >= 2.0.0
* `dd-sdk-ios` >= 1.10.0

## Swift 테스트와 RUM 연결 {#connect-swift-tests-and-rum}

UI 테스트 번들에 대해 `dd-sdk-swift-testing`을 연결하고 테스트 중인 애플리케이션이 [Real User Monitoring][1]을 사용하여 계측된 경우, 테스트 결과와 생성된 RUM 애플리케이션 세션 및 세션 리플레이가 자동으로 연결됩니다.

Test Optimization 테스트 세부정보 사이드 패널에 {{< ui >}}RUM Sessions{{< /ui >}} 탭이 표시됩니다.

{{< img src="ci/ci-swift-rum-session-tab.png" alt="Test Detail의 Browser Session 탭" style="width:100%;">}}

RUM 세션에는 [RUM이 일반적으로 수집][2]하는 모든 데이터가 있으므로 사용자 이름이나 예상치 못한 오류와 같은 iOS 테스트의 잠재적 문제를 디버깅할 수 있습니다.

{{< img src="ci/ci-swift-rum-session-tab-errors.png" alt="Test Detail의 Browser Session 탭에 표시된 오류" style="width:100%;">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/install/?platform=ios
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ko/tests/setup/swift/