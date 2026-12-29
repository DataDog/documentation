---
aliases:
- /ko/real_user_monitoring/explorer/export/
description: RUM 쿼리, 시각화 및 이벤트를 대시보드, 모니터, 노트북으로 내보내거나 API 엔드포인트를 사용하여 프로그래밍 방식으로
  액세스할 수 있습니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: 이벤트 검색
- link: /dashboards
  tag: 설명서
  text: Dashboards에 대해 알아보기
- link: /notebooks
  tag: 설명서
  text: Notebooks에 대해 알아보기
- link: /monitors
  tag: 설명서
  text: 모니터에 대해 알아보기
title: RUM 이벤트 및 그래프 내보내기
---
## 개요 {#overview}

RUM 쿼리 및 시각화 그래프를 대시보드, 모니터, 노트북에서 사용하거나 [RUM 이벤트 검색 엔드포인트][1]를 사용하여 프로그래밍 방식으로 이벤트를 검색할 수 있습니다. 

## 검색 쿼리 또는 시각화 내보내기 {#export-the-search-query-or-visualization}

[RUM Explorer][2]에서 집계된 검색 쿼리 및 시각화 그래프를 복사, 내보내기 또는 다운로드할 수 있습니다.

{{< img src="real_user_monitoring/explorer/export/rum-explorer-export-5.png" alt="RUM Explorer 오른쪽 상단 모서리에 있는 내보내기 버튼" width="100%" >}}

오른쪽 상단 모서리에 있는 {{< ui >}}More{{< /ui >}} 버튼을 클릭하고 드롭다운 메뉴에서 옵션을 선택하세요.

- 쿼리를 cURL 명령으로 복사하여 [RUM Explorer][3]에서 테스트하고 [Datadog API][4]를 사용하여 사용자 지정 보고서를 작성하세요.
- 검색 결과를 사전 정의된 임계값에서 경고를 트리거하는 [모니터][6]로 내보냅니다.
- 검색 결과를 보고 또는 통합 목적으로 [기존 노트북][7]으로 내보냅니다.
- 개별 RUM 이벤트 및 특정 집계에 대한 검색 결과를 CSV 파일로 다운로드합니다. 목록에서는 최대 5,000개의 개별 RUM 이벤트를 내보낼 수 있으며, 시계열, 상위 목록 및 표 그래프에서는 최대 500개의 집계를 내보낼 수 있습니다.
- 검색 결과를 사용하여 [새 메트릭][5]을 생성하면 Metrics Explorer에서 볼 수 있습니다.

일부 시각화 유형에서 사용할 수 있는 옵션은 다른 유형에서는 지원되지 않습니다. 예를 들어, 분포 그래프는 CSV 파일로 다운로드할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ko/api/latest/rum/#search-rum-events
[2]: https://app.datadoghq.com/rum/explorer
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://docs.datadoghq.com/ko/api/latest/rum/
[5]: /ko/metrics/explorer/
[6]: /ko/monitors/types/real_user_monitoring/
[7]: /ko/notebooks/