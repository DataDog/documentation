---
algolia:
  tags:
  - usability
  - usability issue detection
  - ux friction
  - detect issues
aliases:
- /ko/product_analytics/usability/
description: 실제 사용자 세션에서 사용자가 겪는 불편을 감지하고, 각 문제를 보여주는 Session Replay가 뒷받침하는 사용성 문제의
  순위별 목록을 확인하세요.
disable_toc: false
further_reading:
- link: /session_replay/
  tag: 설명서
  text: Session Replay
- link: /product_analytics/charts/funnel_analysis/
  tag: 설명서
  text: 퍼널 분석
- link: /account_management/rbac/permissions/
  tag: 설명서
  text: 역할 기반 액세스 제어 권한
title: 사용성 문제 감지
---
{{< callout url="https://www.datadoghq.com/product-preview/usability-issue-detection/" header="Join the Preview!">}}
사용성 문제 감지는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## 개요 {#overview}

사용성 문제 감지는 선택한 Session Replay를 검토하여 사용자가 불편을 겪는 지점을 찾습니다. 결과를 문제별로 묶어 순위가 매겨진 목록으로 정리합니다. 각 문제에는 심각도, 범주, 문제를 보여주는 예시 Session Replay, 사용자가 수행한 작업의 단계별 분석이 포함됩니다. 문제는 반복적인 시도, 진행이 막힘, 대기 또는 작업 미완료와 같이 사용자가 겪은 불편을 반영합니다.

사용성 문제 감지는 Real User Monitoring(RUM) 또는 Product Analytics를 사용하는 Session Replay 고객이 이용할 수 있습니다. 브라우저와 모바일의 Session Replay 모두에서 작동합니다.

감지된 각 문제는 다음 범주 중 하나에 해당합니다.

범주 | 의미 | 예시
---|---|---
작동 오류 | 사용자가 수행한 작업이 아무런 효과가 없거나, 실패했거나, 잘못된 결과를 생성했습니다. | 사용자가 **Add to cart**를 클릭하지만 장바구니 개수가 변경되지 않고 오류도 나타나지 않습니다.
차단 및 비활성화 상태 | 사용자에게 필요한 컨트롤을 사용할 수 없으며, 무엇을 해야 활성화되는지 알 방법이 없습니다. | 가입 양식의 **Continue** 버튼이 비활성화된 상태로 유지되며, 페이지 어디에도 누락된 필드가 무엇인지 표시되지 않습니다.
피드백 누락 | 사용자가 무슨 일이 일어났는지, 왜 그런지, 다음에 무엇을 해야 할지 알 수 없었습니다. | 사용자가 프로필을 저장한 뒤 확인 메시지가 표시되지 않아 **Save**를 세 번 더 클릭합니다.
대기 및 응답성 | 인터페이스의 지연이나 반응 속도 저하가 사용자에게 불편을 주었습니다. | 검색 결과가 로딩 표시기 없이 몇 초 후에 나타나 사용자가 검색을 다시 제출합니다.
발견 가능성 및 어포던스 | 사용자가 컨트롤을 찾지 못하거나 무엇을 클릭할 수 있는지 알 수 없었습니다. | 사용자가 제품 이미지를 반복해서 클릭하며 더 큰 보기를 기대하지만, 이미지가 상호작용을 지원하지 않습니다.
워크플로 비효율성 | 한 작업을 완료하는 데 피할 수 있는 단계가 필요했거나, 사용자가 완료한 작업을 다시 수행해야 했습니다. | 배송 주소를 변경하려고 뒤로 돌아가면 사용자가 이미 입력한 결제 정보가 삭제됩니다.
탐색 | 사용자가 의도하지 않은 곳에 도달했거나, 작업으로 돌아가기 위해 우회해야 했습니다. | 제품 페이지의 **Back** 링크를 클릭하면 검색 결과 대신 홈 페이지로 돌아갑니다.

각 문제에는 심각도도 있습니다:

- **차단**: 사용자가 작업을 완료할 수 없었습니다.
- **방해**: 사용자가 작업을 완료했으나 상당한 노력이나 지연이 발생했습니다.
- **경미함**: 사용자가 불편을 인지했으나 작업에는 거의 영향을 주지 않았습니다.

## 전제 조건 {#prerequisites}

- **Session Replay**: 애플리케이션에서 [Session Replay][1]를 활성화합니다. Datadog은 Session Replay를 분석하여 사용자가 겪는 불편을 찾습니다.
- **RUM 또는 Product Analytics**: 동일한 애플리케이션에서 [Real User Monitoring][2] 또는 [Product Analytics][3] 중 하나를 활성화합니다.
- **권한**: 분석을 시작하거나 문제를 분류하려면 사용자에게 `session_replay_analysis_write` 권한이 필요합니다. 이 권한은 Datadog Standard 및 Admin 역할에 포함되어 있습니다. 사용자 지정 역할에는 기본적으로 포함되어 있지 않습니다. 관리자는 [역할 기반 액세스 제어][4]를 통해 사용자 지정 역할에 이 권한을 부여할 수 있습니다.

## 분석 시작 {#start-an-analysis}

네 곳에서 분석을 시작할 수 있습니다. 각 항목은 {{< ui >}}Detect Usability Issues{{< /ui >}} 대화 상자를 엽니다. 검색 필터, 리플레이 또는 퍼널에서 시작하면 대화 상자가 일치하는 세션을 미리 선택합니다. 그런 다음 범위를 확인하고 분석을 시작할 수 있습니다.

### Session Replay 검색에서 분석 시작 {#from-session-replay-search}

1. [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Search Recordings{{< /ui >}}][5]로 이동합니다.
1. 리플레이 목록을 분석하려는 세션으로 필터링합니다. 국가나 장치와 같은 세션 속성별로, 또는 사용자가 특정 뷰를 방문한 후 버튼을 클릭하는 등의 행동별로 필터링할 수 있습니다.
1. {{< ui >}}Detect issues{{< /ui >}}를 선택합니다.

{{< img src="session_replay/usability/search-entry-point.png" alt="세션 필터 아래에 Detect issues 버튼이 강조 표시된 Session Replay 검색 페이지입니다." style="width:100%;" >}}

### 사용성 페이지에서 분석 시작 {#from-the-usability-page}

1. [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Usability{{< /ui >}}][6]로 이동합니다.
1. {{< ui >}}Detect Issues{{< /ui >}}를 선택합니다.
1. 대화 상자에서 {{< ui >}}Start from{{< /ui >}}을(를) 사용하여 분석할 세션을 선택합니다. Search Recordings 페이지에 적용된 필터에서 시작하거나 저장된 Product Analytics 퍼널 또는 런치의 세션에서 시작할 수 있습니다.
1. 선택적으로 필터를 편집하여 세션 범위를 더 좁힐 수 있습니다.

{{< img src="session_replay/usability/usability-entry-point.png" alt="사용성 페이지에 Detect Issues 버튼이 강조 표시되어 있습니다." style="width:100%;" >}}

### 리플레이에서 분석 시작 {#from-a-replay}

1. 세션 리플레이를 엽니다.
1. 분석하려는 뷰에서 리플레이를 일시 중지합니다.
1. {{< ui >}}Detect issues for this view{{< /ui >}}를 선택합니다.

{{< img src="session_replay/usability/replay-entry-point.png" alt="플레이어에 Detect issues for this view 버튼이 강조 표시된 일시 중지된 세션 리플레이입니다." style="width:100%;" >}}

### Product Analytics 퍼널에서 분석 시작 {#from-a-product-analytics-funnel}

1. [퍼널 차트][7]를 구축합니다.
1. 퍼널 차트에서 단계를 선택하여 전환 분석 패널을 엽니다.
1. {{< ui >}}Usability issues{{< /ui >}} 아래에서 {{< ui >}}Usability Analysis{{< /ui >}}를 선택합니다.

대화상자가 열리면 퍼널의 단계가 세션 필터로 설정됩니다.

{{< img src="session_replay/usability/funnel-entry-point.png" alt="전환 분석 패널이 열려 있고 Usability issues 아래에 Usability Analysis 버튼이 강조 표시된 퍼널 차트입니다." style="width:100%;" >}}

## 분석할 항목 선택 {#choose-what-to-analyze}

{{< ui >}}Detect Usability Issues{{< /ui >}} 대화상자에서는 분석할 세션과 각 세션에서 스캔할 부분, 두 가지를 묻습니다.

### 세션 {#sessions}

대화상자에 시간 범위와 일치하는 세션 수가 표시됩니다. 대화상자가 분석 범위 단계에서 열리면 {{< ui >}}Edit filters{{< /ui >}}를 선택하여 세션을 변경합니다. 필터 변경 사항은 이 분석에만 적용되며 시작한 페이지는 변경되지 않습니다.

- **속성으로 세션 필터링**: 사용자, 환경, 소요 시간, 작업 수 또는 기타 세션 속성별로 세션을 좁힙니다.
- **사용자가 수행한 작업**: 사용자가 순서대로 거친 뷰와 작업을 선택합니다. 예를 들어, `/cart`을 조회한 다음 **Checkout**를 클릭한 사용자입니다.
- **이탈 세션도 분석**: 첫 번째 단계를 시작했지만 마지막 단계를 완료하지 않은 세션을 포함합니다. 이 옵션은 두 개 이상의 단계를 선택할 때 적용됩니다. 불편을 겪는 사용자는 중간에 이탈하는 경우가 많으므로 이러한 세션에서 많은 문제가 나타납니다.

최상의 결과를 얻으려면 일치하는 세션을 100개 넘게 확보합니다. 일치하는 세션이 너무 적으면 대화 상자에 {{< ui >}}Too few to analyze{{< /ui >}} 메시지가 표시됩니다. 더 많은 세션을 포함하려면 시간 범위를 넓히거나 필터를 제거합니다.

세션을 설정한 후 {{< ui >}}Next{{< /ui >}} 항목을 선택합니다.

{{< img src="session_replay/usability/edit-filters.png" alt="세션 필터와 두 단계가 설정되고 이탈한 세션 포함 옵션이 선택된 Detect Usability Issues 대화 상자입니다." style="width:100%;" >}}

### 분석 범위 {#analysis-scope}

각 세션에서 스캔할 범위를 선택합니다. 범위를 좁히면 관심 있는 여정 부분을 더 자세히 살펴보고 관련 없는 문제는 더 적게 찾을 수 있습니다.

- **Find issues anywhere in the session**: 각 세션의 모든 뷰를 스캔합니다. 가장 광범위한 문제를 포착하려면 이 옵션을 사용하세요. 단계를 선택하지 않았을 때의 기본값입니다.
- **Find issues after user visited** `<FIRST_STEP>`: 사용자가 첫 번째 단계와 마지막 단계 사이에서 가장 일반적으로 거치는 뷰를 스캔합니다. 이탈한 세션의 경우, 첫 번째 단계부터 사용자가 해당 뷰를 떠날 때까지 스캔합니다. 이 옵션은 두 개 이상의 단계를 선택할 때 나타나며, 이 경우 기본값으로 설정됩니다.
- **Find issues on specific views**: 결제 페이지와 같이 선택한 뷰만 스캔합니다.

{{< img src="session_replay/usability/analysis-scope.png" alt="세 가지 범위 옵션과 Analyze sessions 버튼이 있는 Detect Usability Issues 대화 상자의 Analysis scope 단계입니다." style="width:100%;" >}}

### 분석 실행 {#run-the-analysis}

**참고**: Usability Issue Detection은 Preview 기간 동안 무료입니다. Preview가 종료된 후 청구가 시작됩니다.

시작하려면 {{< ui >}}Analyze sessions{{< /ui >}}를 선택하세요.

분석은 백그라운드에서 실행되며 몇 분 정도 소요됩니다. 분석을 시작하면 해당 분석으로 필터링된 Usability 페이지가 진행률 표시줄과 함께 열립니다. 분석이 확인하는 대로 문제가 나타나며, 분석이 실행되는 동안 페이지를 떠나도 됩니다.

## 문제 보기 {#view-issues}

Usability 페이지의 {{< ui >}}Issues Found{{< /ui >}} 탭에는 감지된 문제가 나열됩니다. 각 카드에는 문제의 제목, 뷰, 심각도 및 범주가 표시됩니다. 또한 문제가 포함된 리플레이 수와 만료된 리플레이 수가 표시됩니다. 범주 위로 마우스를 가져가면 정의를 볼 수 있습니다.

이슈는 두 개의 목록으로 나뉩니다.

- **Needs triage**: 팀원 중 누구도 검토하지 않은 이슈입니다.
- **Triaged**: 팀에서 표시한 이슈와 리플레이가 모두 만료된 이슈입니다. {{< ui >}}Status{{< /ui >}} 필터를 사용하여 하나의 분류 상태만 표시할 수 있습니다.

필터를 사용하여 심각도, 뷰 이름, 이슈 범주 또는 분석별로 목록을 좁힐 수 있습니다. {{< ui >}}Analysis{{< /ui >}} 필터는 한 번의 실행에서 발견된 이슈만 표시합니다. {{< ui >}}Most severe{{< /ui >}} 기준으로 정렬하여 영향이 가장 큰 이슈를 먼저 확인하세요.

{{< img src="session_replay/usability/issues-list.png" alt="Needs triage와 Triaged 목록 및 이슈 카드의 분류 버튼이 강조 표시된 Issues Found 탭입니다." style="width:100%;" >}}

### 이슈 세부 정보 {#issue-details}

이슈를 선택하여 다음을 포함한 세부 정보를 엽니다.

- **이슈 식별**
  - **제목 및 설명**: 사용자가 겪는 불편과 그 영향에 대한 요약입니다.
  - **범주**: [개요](#overview) 섹션에 나열된 범주 중 하나입니다.
  - **뷰 이름**: 이슈가 발생하는 페이지 또는 뷰입니다.
- **영향 및 우선순위**
  - **심각도**: Blocking, Disruptive 또는 Minor.
  - **Reach**: 지난 30일 동안 영향을 받은 사용자 수입니다. Datadog은 이슈의 Reach를 계산할 수 없을 때 이 필드를 숨깁니다.
- **조사**
  - **예시 세션**: 이슈가 나타나는 세션 리플레이로, 플레이어가 이슈 발생 시점에 맞춰져 있습니다.
  - **세션 목록 및 단계 분석**: 동일한 이슈가 발생한 세션과 사용자가 수행한 작업을 시간순으로 표시한 단계별 분석입니다. 단계를 선택하여 리플레이의 해당 시점으로 이동합니다.
  - **관련 오류**: 이슈와 연관된 오류가 있는 경우 해당 오류로 연결되는 링크입니다.

{{< img src="session_replay/usability/issue-details.png" alt="설명, 예시 세션 리플레이, 세션 목록 및 단계 분석을 보여주는 이슈 세부 정보 패널입니다." style="width:100%;" >}}

## 이슈 분류 {#triage-issues}

팀이 사용자가 새로 겪는 불편과 이미 처리된 이슈를 구분할 수 있도록 각 이슈를 분류합니다. 이슈 카드나 이슈 세부 정보에서 다음 중 하나를 선택합니다.

- **Real issue**: 이슈가 실제로 존재하며 수정할 가치가 있습니다.
- **Won't fix**: 이슈는 실제로 존재하지만 팀에서 수정할 계획이 없습니다.
- **Not real**: 이슈가 실제로 존재하지 않거나 조치할 수 없습니다. Datadog은 이 피드백을 사용하여 향후 탐지 기능을 개선합니다.

분류된 이슈는 {{< ui >}}Needs triage{{< /ui >}}에서 {{< ui >}}Triaged{{< /ui >}}로 이동합니다. 결정을 되돌리려면 {{< ui >}}Triaged{{< /ui >}} 목록의 이슈에서 {{< ui >}}Undo{{< /ui >}} 항목을 선택합니다.

나중에 분석하여 이슈가 다시 발견되면 Datadog은 중복을 생성하는 대신 기존 이슈에 새 세션을 추가합니다.

## 분석 기록 {#analysis-history}

{{< ui >}}History{{< /ui >}} 탭에는 모든 진입점에서 실행된 이전 분석이 나열됩니다. 각 실행에 대해 분석에 사용된 범위, 발견된 이슈 수, 상태, 시작한 사람, 실행 시점이 표시됩니다. 목록의 범위를 좁히려면 {{< ui >}}Status{{< /ui >}} 필터를 사용하세요.

실행 항목에서 다음을 수행할 수 있습니다.

- {{< ui >}}View Issues{{< /ui >}}을 선택하여 해당 분석으로 필터링된 {{< ui >}}Issues Found{{< /ui >}} 탭을 엽니다.
- 실행 메뉴를 열고 {{< ui >}}Rerun Usability Analysis{{< /ui >}}을 선택하여 동일한 범위로 다시 실행합니다.
- 퍼널에서 시작된 실행의 경우, 실행 메뉴를 열고 {{< ui >}}View funnel{{< /ui >}}을 선택합니다.

{{< img src="session_replay/usability/history.png" alt="분석 실행이 나열된 History 탭이며, View Issues 버튼과 열린 실행 메뉴가 강조 표시되어 있습니다." style="width:100%;" >}}

## 데이터 보존 {#data-retention}

Datadog은 감지된 이슈를 15개월 동안 보관합니다.

각 이슈는 해당 이슈를 보여주는 세션 리플레이와 연결되어 있습니다. 세션 리플레이의 [기본 보관 기간은 30일][8]입니다. 리플레이가 만료되면 더 이상 이슈의 세션 목록에 나타나지 않습니다. 이슈의 모든 리플레이가 만료되면 Datadog은 {{< ui >}}Needs triage{{< /ui >}}에서 해당 이슈를 제거하고 {{< ui >}}Expired{{< /ui >}} 레이블과 함께 {{< ui >}}Triaged{{< /ui >}}에 표시합니다. 이후 분석에서 해당 이슈가 다시 발견되면 새로운 리플레이와 함께 {{< ui >}}Needs triage{{< /ui >}}에 다시 표시됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/session_replay/
[2]: /ko/real_user_monitoring/
[3]: /ko/product_analytics/
[4]: /ko/account_management/rbac/permissions/
[5]: https://app.datadoghq.com/rum/replay/sessions/
[6]: https://app.datadoghq.com/rum/replay/usability
[7]: /ko/product_analytics/charts/funnel_analysis/
[8]: /ko/data_security/data_retention_periods/