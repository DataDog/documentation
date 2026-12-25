---
aliases:
- /ko/synthetics/search/
description: Synthetic 테스트를 검색하고 관리하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: 블로그
  text: 엔드투엔드 테스트 생성 모범 사례
- link: https://www.datadoghq.com/blog/test-maintenance-best-practices/
  tag: 블로그
  text: 엔드투엔드 테스트 유지 관리 모범 사례
- link: /synthetics/explore/saved_views
  tag: 설명서
  text: Saved Views에 대해 알아보기
- link: /synthetics/explore/results_explorer
  tag: 설명서
  text: Synthetic Monitoring & Testing Results Explorer 개요
- link: /events/explorer
  tag: 설명서
  text: Events Explorer 개요
title: Synthetic 테스트 검색 및 관리
---
## 개요 {#overview}

[Synthetic 테스트 페이지][1]에서 모든 테스트에 액세스하고, [검색](#search-for-tests)하며, [관리](#manage-tests)할 수 있습니다. 

{{< img src="synthetics/search/synthetic_tests_page_2.png" alt="Synthetic Monitoring 테스트 페이지" style="width:100%" >}}

## 테스트 검색 {#search-for-tests}

### 열 사용자 지정 {#customize-columns}

페이지 오른쪽에 있는 {{< ui >}}Customize{{< /ui >}} 톱니바퀴 아이콘을 클릭하여 필요에 따라 열을 추가하세요. 

- 단계
- 빈도
- 장치
- 위치
- 모바일 애플리케이션
- 작성자
- CI 실행
- 모니터
- 최근 실행

{{< img src="synthetics/search/synthetic_tests_customize_column.png" alt="열 드롭다운이 선택된 Synthetic Monitoring 테스트 페이지" style="width:100%" >}}

### 패싯 및 태그 {#facets-and-tags}

왼쪽의 {{< ui >}}Synthetic Monitoring Filters{{< /ui >}} 패널에는 테스트 검색에 사용할 수 있는 기본 패싯이 나열되어 있습니다. 

[패싯](#facets-and-tags)을 사용하여 다음 작업을 수행할 수 있습니다.

- 특정 Synthetic 테스트 검색
- 대량 작업을 통한 테스트 관리

기본 패싯에는 다음이 포함됩니다.

| 패싯          | 설명                                                                   |
|----------------|-------------------------------------------------------------------------------|
| `Type`         | Synthetic 테스트 유형: `browser`, `api`, `api-multi`, `api-websocket`, `api-ssl`, `api-dns`, `api-tcp`, `api-udp`, `api-icmp` 또는 `api-grpc`. |
| `Status`       | Synthetic 테스트 상태: `OK`, `Alert` 또는 `No Data`.                       |
| `Creator`      | Synthetic 테스트 작성자입니다.                                            |
| `Team`         | Synthetic 테스트 대응을 담당하는 팀입니다.                    |
| `Region`       | Synthetic 테스트가 실행되는 관리형 및 프라이빗 로케이션입니다.         |
| `State`        | Synthetic 테스트 상태: `live` 또는 `paused`.                          |
| `Notification` | Synthetic 테스트 알림에 사용되는 핸들입니다.                      |
| `Env`          | Synthetic 테스트가 실행되는 환경입니다.                             |
| `CI/CD Execution Rule` | 테스트 실행 상태: `Blocking`, `Non-blocking` 또는 `Skipped`. |
| `Endpoint`     | 테스트가 타겟팅하는 URL 또는 도메인입니다.                                      |

<div class="alert alert-info">액세스 권한이 없는 테스트에서 생성된 패싯 값이 표시될 수 있습니다.</div>

{{< ui >}}Tags{{< /ui >}} 패널은 {{< ui >}}Synthetic Filters{{< /ui >}} 아래에 있으며 테스트를 식별하는 데 사용할 수 있는 몇 가지 기본 태그를 나열합니다. 

기본 태그에는 다음이 포함됩니다.

| 태그          | 설명                                                                     |
|----------------|-------------------------------------------------------------------------------|
| `Tag`          | Synthetic 테스트에 할당된 태그입니다.                                       |
| `Service`      | Synthetic 테스트가 실행 중인 서비스입니다.                                 |
| `Private Locations`| 프라이빗 로케이션 활성화 여부: `true` 또는 `false`.          |

자세한 내용은 [태그 사용][4]을 참조하세요.

### 검색 쿼리 생성 {#create-a-search-query}

왼쪽의 패싯을 클릭하거나 검색창에 사용자 지정 쿼리를 직접 입력하여 테스트를 검색하세요. 쿼리를 편집하면 검색 결과가 실시간으로 업데이트됩니다.

패싯을 선택하거나 선택 해제하면 검색창에 변경 사항이 자동으로 반영됩니다. 마찬가지로 검색창 쿼리를 수정하거나 검색창에 쿼리를 새로 작성하여 왼쪽의 패싯을 선택하거나 선택 해제할 수 있습니다. 

* **자유 텍스트 검색**: 검색창에 텍스트를 입력하여 테스트 이름을 검색합니다.
* **단일 패싯 검색**: 패싯 값을 클릭하여 해당 패싯 값만 포함하는 검색 쿼리를 생성합니다. 예를 들어, `type:api`입니다. 동일한 패싯의 다른 값을 검색에 추가하려면 추가 값의 확인란을 클릭하세요. `OR` 부울 연산자를 사용하여 추가 값을 더하고 따옴표와 괄호로 값을 묶을 수도 있습니다. 예를 들어, `type:("api" OR "api-ssl")`입니다.
* **여러 패싯 및 텍스트 검색**: 서로 다른 패싯 유형의 패싯 값을 클릭하여 여러 패싯을 필터링하는 검색 쿼리를 사용자 지정합니다. 예를 들어, `type:api region:"aws:us-east-2"`입니다. 패싯과 텍스트를 혼합할 수도 있습니다. 예를 들어, `checkout type:browser`입니다. 보이지는 않지만 여러 용어를 검색할 때는 `AND` 부울 연산자가 적용됩니다.
* **태그 검색**: `tag:`을 사용하여 태그를 검색합니다. `<KEY>:<VALUE>` 태그는 따옴표로 묶으세요. 예를 들어, `tag:"team:unicorn"`입니다. `<KEY>:<VALUE>` 태그에서 와일드카드를 사용하려면 따옴표 대신 백슬래시로 콜론을 이스케이프 처리하세요. 예를 들어, `tag:team\:uni*`입니다. 여러 태그를 검색하려면 각 태그에 대해 `tag:`을 반복하세요. 예를 들어, `(tag:"team:unicorn" OR tag:"team:dragon")`입니다. 유형과 같은 테스트 속성을 필터링하려면 태그 대신 패싯(`type:api`)을 사용하세요.
* **메시지 검색**: 메시지를 추가하여 [테스트 모니터][5]에 구성된 테스트의 알림 메시지를 필터링하는 검색 쿼리를 생성합니다. 예를 들어, `message:testcontent`입니다.
* **패싯 또는 텍스트 제외**: 이미 선택된 확인란을 클릭하여 패싯 값을 선택 취소하거나 용어 앞에 `-`를 추가하여 검색 쿼리에서 제외합니다. 예를 들어, `-state:paused`입니다.
* **사용자 지정 일치 수행**: 와일드카드(`*`)를 사용합니다. 예를 들어, `valid*`입니다.
* **특수 문자 검색**: 대괄호와 같은 특수 문자는 백슬래시로 이스케이프하거나 텍스트를 따옴표로 묶습니다. 예를 들어 `\[TO_DELETE\]` 또는 `"[TO_DELETE]"`입니다.

Synthetic Monitoring 테스트 유형을 검색하려면 {{< ui >}}Type{{< /ui >}} 패싯 아래에서 테스트 유형을 선택합니다.

{{< img src="synthetics/search/facet_search_2.mp4" alt="테스트 페이지에서 패싯을 사용하여 테스트 검색" video=true >}}

## 테스트 관리 {#manage-tests}

### 일괄 작업 {#bulk-actions}

[Synthetic 테스트 페이지][1]에서 하나 이상의 테스트를 선택하여 Synthetic 테스트를 일괄 관리한 다음, {{< ui >}}Run Tests Now{{< /ui >}}, {{< ui >}}Pause/Resume Scheduling{{< /ui >}}, {{< ui >}}Download CSV{{< /ui >}}, {{< ui >}}Edit Tags{{< /ui >}}, {{< ui >}}Edit Envs{{< /ui >}}, {{< ui >}}Edit Teams{{< /ui >}} 또는 {{< ui >}}Delete{{< /ui >}}과 같은 작업을 선택합니다. 

{{< img src="synthetics/search/edit_tags_3.mp4" alt="Synthetic 테스트의 일괄 태그 편집" video=true >}}

### 테스트 작업 {#test-actions}

테스트 오른쪽의 케밥 메뉴를 클릭하면 {{< ui >}}Pause{{< /ui >}}, {{< ui >}}Run Test Now{{< /ui >}}, {{< ui >}}Edit Test{{< /ui >}}, {{< ui >}}Clone{{< /ui >}} 및 {{< ui >}}Delete{{< /ui >}}과 같은 옵션 아이콘이 표시됩니다. {{< ui >}}Edit Recording{{< /ui >}} 옵션은 브라우저 테스트에서 사용할 수 있습니다.

{{< img src="synthetics/search/test_option_2.mp4" alt="Synthetic 테스트 오른쪽의 케밥 메뉴를 클릭했을 때 표시되는 옵션" video="true" width="100%">}}

### 이벤트 추적 {#track-events}

Synthetic 테스트, 전역 변수 및 프라이빗 로케이션을 생성, 추가 및 삭제하면 [Events Explorer][6]에 이벤트가 생성됩니다. 이벤트는 발생한 변경 사항을 설명하고 변경을 수행한 사용자를 표시합니다.

{{< img src="synthetics/search/synthetic_events_2.png" alt="Events Explorer의 Synthetic 테스트 알림" style="width:100%" >}}

검색 창에서 테스트 모니터의 알림을 검색하거나 {{< ui >}}Event{{< /ui >}} 템플릿 변수 아래에서 이벤트 유형을 선택하여 모든 Synthetic Monitoring 관련 변경 사항을 찾습니다. 예를 들어, `Event Type:synthetics_alert`입니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/list
[2]: /ko/synthetics/metrics/
[3]: /ko/synthetics/dashboards/
[4]: /ko/getting_started/tagging/using_tags/#synthetics
[5]: /ko/synthetics/guide/synthetic-test-monitors/
[6]: https://app.datadoghq.com/event/explorer