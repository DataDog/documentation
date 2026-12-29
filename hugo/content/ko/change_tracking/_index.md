---
description: 배포, 기능 플래그, 구성 변경 사항 및 서비스의 기타 변경 사항을 모니터링하여 Change Tracking으로 문제 해결을
  간소화하세요.
further_reading:
- link: https://www.datadoghq.com/blog/change-tracking/
  tag: 블로그
  text: 서비스 및 종속성의 변경 사항을 통합적으로 파악하기
- link: https://www.datadoghq.com/blog/change-overlays/
  tag: 블로그
  text: 변경 오버레이를 사용하여 문제가 있는 배포를 빠르게 식별하고 되돌리기
title: Change Tracking
---
## 개요 {#overview}

Change Tracking은 코드 배포, 기능 플래그 변경, 인프라 및 구성 편집과 같이 시스템 전반에서 발생하는 변경 사항을 수집합니다. 이러한 변경 사항을 텔레메트리와 함께 보여주므로 문제가 발생했을 때 그 원인이 된 변경 사항을 찾아 더 빠르게 수정할 수 있습니다. 다음 모니터 상태 페이지는 경보 그래프 위의 타임라인에 변경 사항을 보여줍니다.

{{< img src="/change_tracking/change-tracking-overview-monitor-status.png" alt="경보 그래프 위의 변경 타임라인에 배포가 표시된 모니터 상태 페이지" style="width:100%;" >}}

Change Tracking을 사용하면 다음을 수행할 수 있습니다.

- 이미 보고 있는 그래프와 함께 서비스에 대한 변경 사항을 확인하세요.
- 회귀를 특정 배포, 플래그 또는 구성 편집으로 좁히고, 배포의 경우 그 이면의 커밋 또는 CI 실행을 여세요.

Bits Chat에서 또는 Datadog MCP Server를 통해 자체 AI 에이전트에서 일상적인 언어로 무엇이 변경되었는지 질문할 수도 있습니다.

추적되는 변경 유형의 전체 목록은 [Tracked Change Types][1]을 참조하세요.

## Datadog에서 변경 사항 조사 {#investigate-changes-in-datadog}

Change Tracking은 Datadog의 여러 페이지에서 사용할 수 있습니다.

- **Dashboards**: 대시보드 위의 변경 타임라인, 시계열 위젯의 변경 오버레이, 대시보드 이상 징후에서 열리는 트리아주 카드의 변경 사항입니다.
- **모니터 상태 페이지**: 경보의 이벤트 그래프와 정렬된 변경 타임라인입니다.
- **서비스 페이지**: {{< ui >}}Service Summary{{< /ui >}}의 변경 타임라인입니다.
- **RUM Explorer**: 프런트엔드 회귀와 프런트엔드 배포 및 프런트엔드 기능 플래그 변경 사항의 연관성을 확인하기 위해 RUM Explorer의 List 보기 그래프 상단에 표시되는 변경 마커입니다.

자세한 내용은 [Investigate with Relevant Changes][2]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/change_tracking/change_types/
[2]: /ko/change_tracking/investigate/