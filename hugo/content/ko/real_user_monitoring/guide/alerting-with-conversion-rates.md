---
description: 전환율 경보 생성 가이드
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: 설명서
  text: RUM 모니터 소개
private: true
title: 전환율을 이용한 Alerting
---
## 개요 {#overview}

전환율은 사용자 워크플로의 성공 여부를 모니터링하는 데 매우 중요합니다. 이 가이드는 [Product Analytics 퍼널][1] 시각화에서 전환율을 생성하고, 전환율이 특정 임계값 아래로 떨어질 때 알림을 보내는 경보를 만드는 방법을 설명합니다.

## RUM 탐색기에서 퍼널 생성 {#create-a-funnel-in-the-rum-explorer}

Datadog에서 [Digital Experience > Product Analytics > Funnels][1]로 이동합니다.

{{< img src="real_user_monitoring/funnel_analysis/rum-funnel-creation-2.png" alt="주요 작업이 강조 표시된 퍼널 생성 페이지" style="width:100%;" >}}

{{< ui >}}Define steps for measuring conversion{{< /ui >}} 섹션에서 뷰와 작업을 사용해 몇 가지 단계를 생성합니다. 막대 그래프를 클릭하면 사용자 전환 및 이탈에 대한 분석이 포함된 측면 패널을 볼 수 있습니다. 퍼널에 후속 뷰나 작업을 추가하려면 {{< ui >}}\+{{< /ui >}}를 클릭하고 자주 발생하는 다음 단계 중에서 선택합니다.

## 전환율 그래프 내보내기 {#export-the-conversion-rate-graph}

퍼널은 전체 전환 및 이탈률, 전환 또는 이탈 세션 수, 전환 또는 이탈 세션의 백분율을 표시합니다.  

{{< ui >}}Save to Dashboard{{< /ui >}} 버튼을 클릭하고 드롭다운 메뉴에서 그래프를 내보낼 기존 대시보드를 선택합니다. 필요한 경우 {{< ui >}}New Dashboard{{< /ui >}} 클릭 후 대시보드를 생성할 수 있습니다.

## 전환율 쿼리 편집 {#edit-the-conversion-rate-query}

대시보드에서 위젯을 편집하고 {{< ui >}}Graph your data{{< /ui >}} 아래에서 전환율 쿼리에 액세스할 수 있습니다.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/conversion-rate-formula.png" alt="RUM 탐색기에서 전환율 쿼리에 액세스" style="width:100%;" >}}

## RUM 모니터 업데이트 {#update-the-rum-monitor}

별도의 탭에서 [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][3]로 이동한 다음 {{< ui >}}Real User Monitoring{{< /ui >}}를 선택합니다.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/copy-paste-query-into-rum-monitor.mp4" alt="퍼널 위젯을 기존 대시보드나 새 대시보드로 내보내기" video=true >}}

대시보드의 쿼리를 복사하여 RUM 모니터의 쿼리 편집기에 붙여넣고 `(a / b) * 100`를 사용하여 수식을 추가합니다.

## 고급 모니터 구성 {#advanced-monitor-configuration}

적용된 쿼리를 사용하여 경보 조건을 사용자 지정하고 알림을 설정해 경보가 적절한 담당자나 채널에 전달되도록 할 수 있습니다. 자세한 내용은 [Real User Monitoring 모니터][4]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/funnels
[2]: https://app.datadoghq.com/rum/explorer?viz=timeseries
[3]: https://app.datadoghq.com/monitors/create/rum
[4]: /ko/monitors/types/real_user_monitoring/