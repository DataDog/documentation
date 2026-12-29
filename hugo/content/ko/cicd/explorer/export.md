---
aliases:
- /ko/continuous_integration/explorer/export/
further_reading:
- link: /continuous_integration/search/
  tag: 설명서
  text: 파이프라인 검색
- link: /continuous_integration/explorer/saved_views
  tag: 설명서
  text: Saved Views에 대해 알아보기
- link: /monitors/types/ci
  tag: 설명서
  text: CI 파이프라인 모니터에 대해 알아보기
title: 파이프라인 실행 내보내기
---
## 개요 {#overview}

CI Visibility 검색 쿼리 및 시각화 그래프를 대시보드, 모니터, 노트북에서 사용하거나 [파이프라인 이벤트 검색 엔드포인트][1]를 사용하여 프로그래밍 방식으로 이벤트를 검색할 수 있습니다.

## 검색 쿼리 또는 시각화 내보내기 {#export-the-search-query-or-visualization}

[CI Visibility Explorer][2]에서 집계된 검색 쿼리 및 시각화 그래프를 복사, 내보내기 또는 다운로드할 수 있습니다.

{{< img src="continuous_integration/explorer/pipeline_export_updated.png" alt="CI Visibility Explorer에서 파이프라인 보기 내보내기" style="width:100%;">}}

오른쪽 모서리에 있는 {{< ui >}}Export{{< /ui >}} 버튼을 클릭하고 드롭다운 메뉴에서 옵션을 선택합니다.

- [CI Visibility Explorer][3]의 [저장된 보기][7]를 공유합니다.
- 검색 결과를 사전 정의된 임계값에 따라 알림을 트리거하는 [CI 파이프라인 모니터][5]로 내보냅니다.
- 검색 결과를 보고 또는 통합 목적으로 [기존 노트북][6]으로 내보냅니다.
- 개별 CI Visibility 테스트 또는 파이프라인 이벤트와 특정 집계에 대한 검색 결과를 CSV 파일로 다운로드합니다.
- 더 깊은 데이터 탐색 및 시각화를 위해 검색 결과를 [Datadog Sheets][8]로 내보냅니다.
- 복잡한 집계 및 사용자 지정 분석을 위해 검색 결과를 [DDSQL Editor][9]로 내보냅니다.

일부 시각화 유형에서 사용할 수 있는 옵션은 다른 유형에서는 지원되지 않습니다. 예를 들어, 분포 그래프는 CSV 파일로 다운로드할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/latest/ci-visibility-pipelines/#search-pipelines-events
[2]: https://app.datadoghq.com/ci/pipeline-executions
[3]: /ko/continuous_integration/explorer/
[4]: /ko/api/latest/
[5]: /ko/monitors/types/ci/
[6]: /ko/notebooks/
[7]: /ko/continuous_integration/explorer/saved_views/
[8]: /ko/sheets
[9]: /ko/ddsql_editor