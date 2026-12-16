---
aliases:
- /ko/tests/explorer/saved_views/
further_reading:
- link: /tests/explorer/search_syntax/
  tag: 설명서
  text: 검색 쿼리를 생성하는 방법을 알아보세요
- link: /tests/explorer
  tag: 설명서
  text: Test Optimization Explorer에 대해 알아보기
title: Saved Views
---
## 개요 {#overview}

Saved Views를 사용하면 [Test Optimization Explorer][2]의 상태를 [**Test Runs** 페이지][1]에 저장하고, 범위가 지정된 쿼리, 관련 패싯, 시각화 옵션 및 시간 범위에 빠르게 액세스하여 효과적으로 문제를 해결할 수 있습니다. 

Saved Views는 다음 항목을 추적할 수 있습니다.

- 테스트 실행
- 검색 쿼리(예: 불안정한 테스트)
- 열 정렬 순서
- 실시간 시간 범위(예: 지난 1시간 또는 지난주)
- 시각화(예: 시계열, 상위 목록, 표 또는 분포 그래프)
- 패싯의 하위 집합

Saved Views를 사용하여 팀원들과 공통 쿼리 및 구성을 공유할 수도 있습니다.

## Saved Views {#saved-views}

<div class="alert alert-info">읽기 전용 사용자의 경우 업데이트, 이름 변경 및 삭제 작업이 비활성화됩니다.</div>

Saved Views에 액세스하려면 [Test Optimization Explorer][1]에서 왼쪽의 {{< ui >}}> Views{{< /ui >}} 항목을 확장하세요.

{{< img src="/tests/explorer/saved_view.png" alt="Test Optimization 왼쪽의 탭을 통한 Saved Views 액세스" width="50%" >}}

[기본 보기](#default-views)를 제외한 모든 Saved Views(사용자가 생성한 사용자 지정 Saved Views 포함)는 조직 전체에서 공유됩니다. 이러한 보기는 조직의 누구나 편집할 수 있으며 보기를 생성한 사용자의 아바타가 표시됩니다. 

{{< ui >}}Save{{< /ui >}}을 클릭하여 Test Optimization Explorer의 현재 콘텐츠로 사용자 지정 저장된 보기를 만드세요.

다음을 수행할 수 있습니다.

- Saved View 로드 또는 다시 로드
- 현재 보기의 구성으로 Saved View 업데이트
- Saved View 이름 변경 또는 삭제
- 짧은 링크를 통해 Saved View 공유
- Saved View를 즐겨찾기에 추가하여 탐색 메뉴에서 액세스할 수 있는 Saved Views 목록에 추가

## 기본 보기 {#default-views}

[Test Optimization Explorer][2]에서 저장된 보기를 기본 랜딩 페이지로 설정할 수 있습니다. 기본 보기는 사용자별로 설정되며 조직에는 영향을 미치지 않습니다. 

UI에서 작업을 완료하거나 다른 구성이 포함된 Test Optimization Explorer의 링크를 열어 기본 저장된 보기를 일시적으로 재정의하세요.

{{< ui >}}Views{{< /ui >}} 패널의 기본 보기 항목에서 다음을 수행할 수 있습니다.

- 항목을 클릭하여 기본 보기를 다시 로드
- 현재 파라미터로 기본 보기를 업데이트
- 새로 시작하기 위해 기본 보기를 기본 설정으로 다시 설정

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test-runs
[2]: /ko/tests/explorer/