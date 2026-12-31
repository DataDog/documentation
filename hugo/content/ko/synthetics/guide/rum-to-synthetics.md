---
further_reading:
- link: synthetics/bits_testing
  tag: 설명서
  text: Bits Testing
- link: synthetics/browser_tests
  tag: 설명서
  text: 브라우저 테스트 설정하기
- link: real_user_monitoring/application_monitoring/browser
  tag: 설명서
  text: RUM 브라우저 모니터링
title: Session Replay에서 Synthetic 테스트 생성
---
## 개요 {#overview}

[Real User Monitoring(RUM)][1]을 이용하면 개별 사용자의 실시간 활동 및 경험을 엔드투엔드로 파악할 수 있습니다. [Synthetic 브라우저 테스트][2]를 이용하면 전 세계에서 시뮬레이션한 요청 및 액션을 사용하여 시스템과 애플리케이션의 성능을 관찰할 수 있습니다.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_from_replay.png" alt="Session Replay의 세부 정보 패널에 있는 Generate a Test With Bits Testing 버튼입니다." style="width:70%" >}}

[Bits Testing][7] 작업을 트리거하여 Session Replay 요약을 기반으로 테스트를 생성할 수 있습니다.

## Session Replay에서 테스트 생성{#generate-a-test-from-a-session-replay}

[RUM Explorer][3]에서 [Session Replay][4]를 사용할 수 있는 세션을 필터링한 다음, 세부 정보 패널에 Session Summary가 있는 세션을 엽니다. {{< ui >}}Generate a Test With Bits Testing{{< /ui >}}를 클릭합니다.

Bits Testing은 세션에서 작업의 시작 URL과 목표를 미리 채웁니다.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_start_discovery.png" alt="Session Replay 요약에서 생성된 목표와 시작 URL로 미리 채워진 Bits Testing Start Discovery 카드입니다." style="width:100%" >}}

미리 채워진 작업을 검토하고 [위치, 프로필 및 검토 모드][8]를 조정한 다음 {{< ui >}}Start Discovery{{< /ui >}}을 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/
[2]: /ko/synthetics/browser_tests
[3]: https://app.datadoghq.com/rum/sessions
[4]: /ko/session_replay/
[7]: /ko/synthetics/bits_testing/
[8]: /ko/synthetics/bits_testing/#trigger-a-bits-testing-job