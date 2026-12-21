---
aliases:
- /ko/feature_flags/history
description: 기능 플래그의 기록을 추적하고 관리하세요
further_reading:
- link: /getting_started/feature_flags/
  tag: 설명서
  text: Feature Flags 시작
- link: /feature_flags/
  tag: 설명서
  text: Feature Flags에 대해 알아보기
- link: /change_tracking/change_types/feature_flags/
  tag: 설명서
  text: Feature Flag 변경 추적
title: Feature Flag 기록
---
## 개요 {#overview}

플래그 기록을 사용하면 시간이 지남에 따라 Datadog 기능 플래그의 변경 사항을 추적하고 감사 추적을 유지할 수 있습니다. 누가 무엇을 변경했는지 파악하면 거버넌스와 애플리케이션에서 발생하는 예기치 않은 동작의 문제 해결에 도움이 될 수 있습니다. 개별 플래그의 기록을 보거나 조직 전체의 모든 플래그 변경 사항에 대한 전역 보기에 액세스할 수 있습니다.

## 개별 플래그 기록 {#individual-flag-history}

개별 기능 플래그를 볼 때 {{< ui >}}Version history{{< /ui >}} 사이드바 섹션에 해당 특정 플래그에 대해 이루어진 모든 변경 사항이 표시됩니다. 

- 환경 탭을 선택하여 특정 환경의 변경 사항을 확인하세요.
- {{< ui >}}View diff{{< /ui >}}을 선택하여 특정 변경 사항의 diff 보기를 표시하세요.

{{< img src="/feature_flags/flag_history-2.png" alt="단일 기능 플래그에 대한 기록 패널" style="width:100%;" >}}

## 전역 플래그 기록 {#global-flag-history}

{{< ui >}}Feature Flags{{< /ui >}} > [{{< ui >}}Global Flag History{{< /ui >}}][1]로 이동하여 조직 전체의 모든 플래그 변경 사항을 한눈에 확인하세요.

- {{< ui >}}Environment{{< /ui >}} 필터를 사용하여 특정 환경 또는 모든 환경의 변경 사항을 확인하세요.
- {{< ui >}}Feature Flag{{< /ui >}} 필터를 사용하여 특정 플래그에 대한 변경 사항을 확인하세요.
- 날짜 범위 필터를 사용하여 결과를 특정 기간으로 제한하세요.
- {{< ui >}}See Changes{{< /ui >}}을 선택하여 특정 변경 사항의 diff 보기를 표시하세요.

{{< img src="/feature_flags/flag_history_global-2.png" alt="전역 플래그 기록 보기" style="width:100%;" >}}

## 서비스 성능과 함께 플래그 변경 사항 보기 {#view-flag-changes-alongside-service-performance}

환경에서 플래그의 타겟팅, 롤아웃 또는 상태가 변경되면 Datadog은 [Change Tracking][2]으로 이벤트를 보냅니다. 이러한 이벤트는 영향을 받는 서비스의 Change Tracking 타임라인에 표시됩니다. 플래그 변경이 오류나 지연 시간의 급증과 일치하는지 확인하는 데 사용하세요. [Feature Flag 변경 추적][3]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/global-history
[2]: /ko/change_tracking/
[3]: /ko/change_tracking/change_types/feature_flags/