---
aliases:
- /ko/session_replay/browser/dev_tools
- /ko/session_replay/mobile/dev_tools
- /ko/real_user_monitoring/session_replay/dev_tools
- /ko/real_user_monitoring/session_replay/mobile/dev_tools
- /ko/product_analytics/session_replay/mobile/dev_tools
description: Session Replay Dev Tools를 사용하여 세션 녹화를 디버깅하고 검사합니다.
further_reading:
- link: /session_replay/
  tag: 설명서
  text: Session Replay
- link: https://www.datadoghq.com/blog/default-privacy-session-replay/
  tag: 블로그
  text: Session Replay 기본 개인정보 보호 설정으로 사용자 데이터 난독화
title: Session Replay Dev Tools
---
## 개요 {#overview}

Dev Tools는 Session Replay에 내장된 디버깅 패널로, 애플리케이션의 문제를 해결하는 데 도움을 줍니다. 문제를 식별하고, 요청을 추적하며, 성능 병목 현상을 이해하는 데 사용하세요. 이 모든 작업은 문제를 직접 재현하지 않고도 수행할 수 있습니다. Dev Tools는 보존된 [RUM][1] 세션에서만 사용할 수 있습니다. Dev Tools를 사용하기 위해 별도로 구성할 필요는 없습니다.

## Dev Tools {#dev-tools}

Dev Tools에 액세스하려면 Session Replay 뷰에서 {{< ui >}}Dev Tools{{< /ui >}} 버튼을 클릭합니다. {{< ui >}}</> Dev Tools{{< /ui >}} 버튼은 {{< ui >}}Share{{< /ui >}} 버튼 오른쪽에 나타납니다. 리플레이에 대한 성능 데이터, 콘솔 로그, 오류 및 속성을 볼 수 있습니다.

### 성능 {#performance}

{{< ui >}}Performance{{< /ui >}} 탭에는 세션 내 이벤트(작업, 오류, 리소스, 긴 작업 등)의 워터폴과 타임스탬프가 표시됩니다.

{{< ui >}}Action Name{{< /ui >}} 및 {{< ui >}}Resource Type{{< /ui >}}와 같은 필터를 선택하고 적용하여 표시되는 리소스 및 이벤트 유형의 범위를 변경합니다. 워터폴의 슬라이더를 드래그 앤 드롭하여 시간 범위를 확장할 수도 있습니다.

{{< img src="real_user_monitoring/session_replay/dev_tools/performance-filters-2.mp4" alt="성능 필터" video="true" style="width:60%;">}}

### 콘솔 {#console}

{{< ui >}}Console{{< /ui >}} 탭에는 각 뷰의 [웹 브라우저에서 수집된 로그][2]와 오류가 모두 표시됩니다.

{{< ui >}}Error{{< /ui >}}, {{< ui >}}Warn{{< /ui >}}, {{< ui >}}Info{{< /ui >}} 및 {{< ui >}}Debug{{< /ui >}}을 클릭하여 심각도에 따라 로그를 필터링합니다. [Log Explorer][3]에서 이러한 로그를 검색하려면 {{< ui >}}View in Log Explorer{{< /ui >}}을 클릭합니다.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-console-1.png" alt="Log Explorer에서 콘솔 보기 버튼" style="width:50%;">}}

Log Explorer가 미리 채워진 검색 쿼리와 함께 별도의 탭에서 열립니다.

### 오류 {#errors}

{{< ui >}}Errors{{< /ui >}} 탭에는 세션과 관련된 [RUM 오류][4] 및 [Error Tracking][5] 이슈가 표시됩니다.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-errors.png" alt="오류 탭" style="width:100%;">}}

### 속성 {#attributes}

{{< ui >}}Attributes{{< /ui >}} 탭에는 세션과 관련된 모든 속성이 표시됩니다. 자세한 내용은 [기본 속성][6]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ko/logs/log_collection/javascript/
[3]: /ko/logs/explorer/
[4]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[5]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes