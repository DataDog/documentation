---
aliases:
- /ko/tests/explorer/export/
further_reading:
- link: /tests/explorer/
  tag: 설명서
  text: 테스트 검색
- link: /tests/explorer/saved_views/
  tag: 설명서
  text: Saved Views에 대해 알아보기
- link: /monitors/types/ci/
  tag: 설명서
  text: CI 테스트 모니터링에 대해 알아보기
title: 테스트 실행 내보내기
---
## 개요 {#overview}

대시보드, 모니터, 노트북에서 Test Optimization 검색 쿼리와 시각화 그래프를 사용하거나 [테스트 이벤트 검색 엔드포인트][1]를 사용하여 프로그래밍 방식으로 이벤트를 검색할 수 있습니다.

## 검색 쿼리 또는 시각화 내보내기 {#export-the-search-query-or-visualization}

[Test Optimization Explorer][2]에서 집계된 검색 쿼리 및 시각화 그래프를 복사, 내보내기 또는 다운로드할 수 있습니다.

{{< img src="/tests/explorer/export_updated.png" text="Download the list of queried tests results in the Test Optimization as a CSV file" style="width:100%" >}}

오른쪽 상단 모서리에 있는 {{< ui >}}Export{{< /ui >}} 버튼을 클릭하고 드롭다운 메뉴에서 옵션을 선택합니다.

- [Test Optimization Explorer][3]의 [저장된 뷰][6]를 공유합니다.
- 검색 결과를 미리 정의된 임계값에 따라 알림을 트리거하는 [CI 테스트 모니터][4]로 내보냅니다.
- 보고 또는 통합 목적으로 검색 결과를 [기존 노트북][5]으로 내보냅니다.
- 개별 CI Visibility 테스트 이벤트 및 특정 집계에 대한 검색 결과를 CSV 파일로 다운로드합니다.
- [DDSQL Editor][7]로 검색 결과를 내보내 복잡한 집계 및 사용자 지정 분석을 수행합니다.

일부 시각화 유형에서 사용할 수 있는 옵션은 다른 유형에서는 지원되지 않습니다. 예를 들어, 분포 그래프는 CSV 파일로 다운로드할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/latest/ci-visibility-tests/#search-tests-events
[2]: https://app.datadoghq.com/ci/test-runs
[3]: /ko/tests/explorer/
[4]: /ko/monitors/types/ci/
[5]: /ko/notebooks/
[6]: /ko/tests/explorer/saved_views/
[7]: /ko/ddsql_editor