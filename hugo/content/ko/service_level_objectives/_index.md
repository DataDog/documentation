---
aliases:
- /ko/monitors/monitor_uptime_widget/
- /ko/monitors/slos/
- /ko/monitors/service_level_objectives/
- /ko/service_management/service_level_objectives/ootb_dashboard
- /ko/service_management/service_level_objectives/
description: SLO 상태 추적
further_reading:
- link: https://learn.datadoghq.com/courses/intro-to-slo
  tag: 학습 센터
  text: Service Level Objectives에 대한 소개
- link: https://www.datadoghq.com/blog/service-page/
  tag: 블로그
  text: 서비스 텔레메트리, Error Tracking, SLO 등
- link: https://www.datadoghq.com/blog/monitor-service-performance-with-slo-alerts/
  tag: 블로그
  text: SLO 경보를 이용해 서비스 성능 사전 예방 모니터링
- link: https://www.datadoghq.com/blog/slo-key-questions/
  tag: 블로그
  text: SLO 설정 시 고려해야 할 주요 질문
- link: https://www.datadoghq.com/blog/define-and-manage-slos/
  tag: 블로그
  text: Datadog으로 SLO를 관리한 모범 사례
- link: https://www.datadoghq.com/blog/burn-rate-is-better-error-rate/
  tag: 블로그
  text: Burn Rate는 오류율보다 더 나은 지표입니다.
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: 블로그
  text: Datadog으로 효과적인 임원 대시보드 설계하기
- link: https://www.datadoghq.com/blog/slo-monitoring-tracking/
  tag: 블로그
  text: Datadog을 사용하여 SLO의 상태 및 오류 예산 추적
- link: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/service_level_objective
  tag: 외부 사이트
  text: Terraform을 사용한 SLO 생성 및 관리
title: Service Level Objectives
---
{{< jqmath-vanilla >}}

<br />

{{< learning-center-callout header="활성화 웨비나 세션 참가" hide_image="true" btn_title="등록" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=SLOs&tags.topics-1=Monitors">}}
  기반 활성화 세션을 탐색하고 등록하세요. 네이티브 SLO 및 SLA 추적을 통해 비즈니스에 가장 중요한 문제를 우선순위에 두고 해결하는 방법을 알아보세요.
{{< /learning-center-callout >}}

## 개요 {#overview}

Service Level Objectives(SLO)는 Site Reliability Engineering 도구 키트의 핵심 요소입니다. SLO는 애플리케이션 성능에 관한 명확한 목표를 정하는 프레임워크입니다. 이를 통해 궁극적으로 팀이 일관된 고객 경험을 제공하고, 기능 개발과 플랫폼 안정성의 균형을 잡고, 사내외 사용자와 커뮤니케이션을 개선하는 데 도움이 됩니다.

**팁**: Datadog의 글로벌 검색에서 Service Level Objectives를 열려면 <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd>를 누르고 `slo`를 검색하세요.

## 주요 용어 {#key-terminology}

서비스 수준 지표(SLI)
: 서비스의 성능 또는 신뢰성을 정량적으로 측정한 것입니다. Datadog SLO에서 SLI는 메트릭 또는 하나 이상의 모니터링을 집계한 값입니다.

서비스 수준 목표(SLO)
: 특정 기간 동안 SLI에 대한 목표 백분율입니다.

서비스 수준 계약(SLA)
: 클라이언트와 서비스 공급자 간의 명시적 또는 묵시적 계약으로, 클라이언트의 신뢰성 기대치와 이를 충족하지 못할 경우 서비스 공급자가 받게 될 결과를 규정합니다.

오류 예산
: 제품 개발에 투자하기 위해 허용되는 서비스 신뢰성 저하의 양으로, SLO 목표 백분율에서 산출됩니다(100% - 목표 백분율).

## SLO 유형 {#slo-types}

SLO를 생성할 때 다음 유형 중에서 선택할 수 있습니다.
- **메트릭 기반 SLO**: SLI 계산을 개수 기반으로 하고자 할 때 사용할 수 있으며, SLI는 좋은 이벤트의 합계를 총 이벤트의 합계로 나누어 계산됩니다.
- **모니터링 기반 SLO**: SLI 계산을 시간 기반으로 하고자 할 때 사용할 수 있으며, SLI는 모니터링의 가동 시간을 기준으로 합니다. 모니터링 기반 SLO는 새로운 Datadog 모니터링 또는 기존 모니터링을 기반으로 해야 하며, 모든 조정은 기본 모니터링에서 이루어져야 합니다(SLO 생성으로는 불가능합니다).
- **시간 슬라이스 SLO**: SLI 계산을 시간 기반으로 하고자 할 때 사용할 수 있으며, SLI는 시스템이 좋은 동작을 보이는 시간의 양을 총 시간으로 나누어 정의한 사용자 지정 가동 시간을 기준으로 합니다. Time Slice SLO는 Datadog 모니터링이 필요하지 않으며, 다양한 메트릭 필터와 임계값을 시도하고 SLO 생성 중에 가동 중지를 즉시 탐색할 수 있습니다.

전체 비교는 [SLO 유형 비교][1] 차트를 참조하세요.

## 설정 {#setup}

Datadog의 [Service Level Objectives 관리 페이지][2]를 사용하여 새 SLO를 만들거나 기존의 모든 SLO를 보고 관리할 수 있습니다.

### 구성 {#configuration}

1. [SLO 관리 페이지][2]에서 {{< ui >}}\+ New SLO{{< /ui >}}을 클릭합니다.
2. SLO 측정 방법으로 [메트릭 기반 SLO][3]의 경우 {{< ui >}}By Count{{< /ui >}}, [모니터 기반 SLO][4]의 경우 {{< ui >}}By Monitor Uptime{{< /ui >}}, [타임 슬라이스 SLO][5]의 경우 {{< ui >}}By Time Slices{{< /ui >}}를 선택합니다.
3. SLI를 정의합니다. 메트릭 기반 SLO의 경우, 정상 및 비정상 이벤트 쿼리를 입력합니다. 모니터 기반 SLO의 경우, 하나 이상의 모니터를 선택합니다. 타임 슬라이스 SLO의 경우, 가동 시간 조건을 정의합니다. 자세한 내용은 각 SLO 유형 페이지를 참조하세요.
4. SLO에 대한 목표와 롤링 시간 창(지난 7일, 30일 또는 90일)을 설정합니다. Datadog은 목표를 정해진 SLA보다 더 엄격하게 설정할 것을 권장합니다. 이 시간 창은 SLO 목록에 표시됩니다. 기본적으로 가장 짧은 시간 창이 선택됩니다.
5. 마지막으로 SLO 제목을 입력하고 설명을 더 자세히 작성하거나 설명에 링크를 추가하고 태그를 추가한 후 저장합니다.

SLO를 설정한 후 [Service Level Objectives 목록 조회][2]에서 선택하여 세부 정보 사이드 패널을 엽니다. 사이드 패널은 각 SLO 목표에 대한 전체 상태 백분율과 남은 오류 예산을 표시하며, SLI의 이력에 대한 상태 막대(모니터링 기반 SLO) 또는 막대 그래프(메트릭 기반 SLO)를 포함합니다. 하나의 [다중 경보 모니터링][6]을 사용하여 그룹화된 모니터링 기반 SLO를 생성하거나 [`sum by` 절][7]을 사용하여 그룹화된 메트릭 기반 SLO를 생성한 경우, 전체 상태 백분율 및 남은 오류 예산 외에도 각 개별 그룹에 대한 상태 백분율과 남은 오류 예산이 표시됩니다.

**예:** Availability Zone 기준 지연 시간을 추적하기 위해 모니터링 기반 SLO를 생성하는 경우, 전체 SLO 및 SLO가 추적 중인 개별 Availability Zone에 대한 상태 백분율과 남은 오류 예산이 표시됩니다.

**참고:** 남은 오류 예산은 백분율로 표시되며 다음 공식을 사용하여 계산됩니다.

$$\text"error budget remaining" = 100 * {\text"current status" - \text" target"} / { 100 - \text"target"}$$

### SLO 목표 설정 {#setting-slo-targets}

오류 예산 및 오류 예산 경보를 효율적으로 활용하려면 SLO 목푯값을 100% 미만으로 설정해야 합니다.

100% 목표를 설정하면 오류 예산이 0%가 되며, 이는 오류 예산이 100%—SLO 목표와 같기 때문입니다. 허용 가능한 위험을 나타내는 오류 예산이 없으면 고객 대면 서비스 안정성 유지와 기능 개발 투자라는 상충되는 우선순위를 조정하는 데 어려움을 겪게 됩니다. 또한, 100% 목표 값을 가진 SLO는 SLO 경보 평가에서 0으로 나누기 오류를 초래합니다.

**참고:** SLO에 대해 지정할 수 있는 소수점 자릿수는 SLO 유형 및 선택한 시간 창에 따라 다릅니다. 각각의 SLO 유형에 대한 추가 정보는 아래 링크를 참조하세요.

[Monitor-based SLOs][8]: Up to two decimal places are allowed for 7-day and 30-day targets, up to three decimal places are allowed for 90-day targets.

[Metric-based SLOs][9]: Up to three decimal places are allowed for all targets.

## 권한 {#permissions}

### 역할 기반 액세스 {#role-based-access}

모든 사용자는 관련된 [역할][10]에 관계없이 SLO 및 [SLO 상태 수정](#slo-status-corrections)을 볼 수 있습니다. 오직 `slos_write` 권한이 있는 역할에 연결된 사용자만 SLO를 생성, 수정 및 삭제할 수 있습니다.

상태 수정을 생성, 수정 및 삭제하려면 사용자에게 `slos_corrections` 권한이 필요합니다. 이 권한이 있는 사용자는 `slos_write` 권한이 없더라도 상태 수정을 할 수 있습니다. [세분화된 액세스 제어](#granular-access-controls)가 적용된 개별 SLO에 대한 수정을 생성하려면 사용자에게 해당 SLO에 대한 편집 권한도 있어야 합니다. [태그 기준 수정](#tag-based-corrections)은 세분화된 액세스 제어를 확인하지 않으므로 액세스가 제한된 SLO를 포함하여 쿼리와 일치하는 모든 SLO에 적용됩니다. 전체 권한 목록은 [RBAC 문서][11]를 참조하세요.

### 세분화된 액세스 제어 {#granular-access-controls}

편집할 수 있는 [역할][10]의 목록을 지정하여 개별 SLO에 대한 액세스를 제한합니다.

{{< img src="service_level_objectives/slo_set_permissions.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="톱니바퀴 메뉴의 SLO 권한 옵션">}}

1. SLO를 클릭하여 세부 정보 사이드 패널을 엽니다.
1. 패널 오른쪽 상단의 톱니바퀴 아이콘을 클릭합니다.
1. {{< ui >}}Permissions{{< /ui >}}를 선택합니다.
1. {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
1. 대화 상자가 업데이트되어 조직의 모든 사용자가 기본적으로 전체 액세스 권한을 가지고 있음을 보여줍니다.
1. 드롭다운을 사용하여 SLO를 수정할 수 있는 역할, 팀 또는 사용자를 하나 이상 선택합니다.
1. {{< ui >}}Add{{< /ui >}}를 클릭합니다.
1. 대화 상자가 업데이트되어 선택한 역할에 {{< ui >}}Editor{{< /ui >}} 권한이 있는 것으로 표시됩니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

SLO에 대한 편집 액세스를 유지하려면 저장하기 전에 사용자가 구성원인 역할을 최소 한 개 포함해야 합니다. 액세스 제어 목록에 있는 사용자는 역할을 추가할 수 있으며 자신의 역할 이외의 역할만 제거할 수 있습니다.

**참고**: 모니터링에 대한 쓰기 권한이 없더라도 모든 모니터링에서 SLO를 생성할 수 있습니다. 마찬가지로, 사용자는 SLO에 대한 쓰기 권한이 없더라도 SLO 경보를 생성할 수 있습니다. 모니터링을 위한 RBAC 권한에 대한 자세한 내용은 [RBAC 설명서][12] 또는 [모니터링을 위한 RBAC 설정 방법 가이드][13]를 참조하세요.

## SLO 편집 {#editing-an-slo}

SLO를 편집하려면 목록 보기에서 SLO의 행 위로 마우스를 가져가고 행 오른쪽에 나타나는 연필 아이콘을 클릭하거나 행을 클릭하여 세부 정보 사이드 패널을 연 후 패널 오른쪽 상단에 있는 톱니 모양 아이콘에서 편집 버튼을 선택합니다.

## SLO 검색 {#searching-slos}

[Service Level Objectives 관리 페이지][2]에서는 모든 SLO의 고급 검색을 실행하여 검색 결과에서 SLO를 찾고, 보고, 수정하고, 복제하거나 삭제할 수 있습니다.

고급 검색을 사용하면 다양한 SLO의 특성을 조합해 SLO를 조회할 수 있습니다.

* `name` 및 `description` - 텍스트 검색
* `time window` - 7d, 30d, 90d
* `type` - metric, monitor
* `creator`
* `tags` - datacenter, env, service, team 등.

검색을 실행하려면 왼쪽의 패싯 확인란과 상단의 검색창을 사용하세요. 확인란을 선택하면 검색창이 해당 쿼리로 업데이트됩니다. 마찬가지로, 검색창 쿼리를 수정하거나 새로 작성하면 확인란이 변경 사항을 반영하도록 업데이트됩니다. 쿼리를 편집할 때 쿼리 결과가 실시간으로 업데이트됩니다. 클릭할 'Search' 버튼이 없습니다.

## 삭제된 SLO 복구 {#recovering-deleted-slos}

<div class="alert alert-warning"><a href="/synthetics/test_suites/#service-level-objectives">Synthetic 테스트 모음</a>에 대해 자동 생성된 SLO는 복원할 수 없습니다.</div>

삭제된 SLO는 영구적으로 삭제되기 전까지 30일 동안 보관됩니다. 최근에 삭제된 SLO를 복원하려면 다음 단계를 따르세요.

1. [SLO 관리 페이지][2]에서 오른쪽 상단의 **Settings** 톱니바퀴 아이콘을 클릭합니다.
1. 복원하려는 SLO를 선택합니다.
1. {{< ui >}}Restore{{< /ui >}}을 클릭합니다.

**참고**: 삭제된 SLO 상태 수정 사항은 복원할 수 없습니다. 이 복구 프로세스는 삭제된 SLO에만 적용됩니다.

## SLO 보기{#viewing-slos}

SLO를 *어떤* 태그로든 그룹화하여 데이터의 요약 보기를 확인하세요. 각 상태(위반, 경고, 정상, 데이터 없음)에 있는 SLO의 수를 서비스, 팀, 사용자 여정, 계층 또는 기타 설정된 태그별로 그룹화하여 빠르게 분석할 수 있습니다.

{{< img src="service_level_objectives/slo_group_by_new.png" alt="팀별로 그룹화된 SLO의 요약 보기" style="width:100%;" >}}

{{< ui >}}status{{< /ui >}} 및 {{< ui >}}Error Budget Left{{< /ui >}} 열을 기준으로 SLO를 정렬하여 주의가 필요한 SLO의 우선순위를 정합니다. SLO 목록은 [구성](#configuration)에서 선택한 주요 시간 창에 대한 SLO의 세부 정보를 표시합니다. 다른 모든 구성 시간 창은 개별 사이드 패널에서 볼 수 있습니다. 해당 테이블 행을 클릭하여 SLO 세부 정보 사이드 패널을 엽니다.

**참고**: [Apple 앱 스토어][15] 및 [Google Play 스토어][16]에서 [Datadog 모바일 앱][14]을 다운로드하여 모바일 장치 홈 화면에서 SLO를 조회할 수 있습니다.

{{< img src="service_level_objectives/slos-mobile.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="iOS 및 Android의 SLO">}}

### SLO 태그{#slo-tags}

SLO 태그는 [SLO 관리 페이지][2]에서 필터링, [SLO Saved Views][17] 생성 또는 SLO를 그룹화하여 볼 때 사용할 수 있습니다. 태그는 다음 방법으로 SLO에 추가할 수 있습니다.

- SLO를 생성하거나 편집할 때 태그를 추가할 수 있습니다.
- SLO 목록 보기에서 SLO 목록 상단의 {{< ui >}}Edit Tags{{< /ui >}} 및 [{{< ui >}}Edit Teams{{< /ui >}}][18] 드롭다운 옵션을 사용하여 태그를 일괄 추가하고 업데이트할 수 있습니다.

{{< img src="service_level_objectives/slo_bulk_tag.png" alt="SLO 목록 페이지는 대량 태그 편집을 위한 Edit Tag 드롭다운을 표시합니다." >}}

### SLO 소모 비율 지표 {#slo-burn-rate-indicator}

소모 비율 지표는 어떤 SLO가 오류 예산을 너무 빨리 소모하고 있는지를 평가하기 위해 2시간 롤링 윈도우를 사용합니다. 소모 비율 지표는 [SLO 관리 페이지][2]에서 해당 SLO 이름 옆에 나타납니다.

{{< img src="service_level_objectives/slo_burn_rate_indicator.png" alt="Datadog의 SLO 관리 페이지입니다. 목록에서 SLO 이름 옆에 빨간 아이콘이 나타납니다. 빨간 아이콘에 마우스를 올리면 추가 정보, 소모 비율 시각화 및 SLO의 해당 서비스 페이지로의 링크가 포함된 모달이 표시됩니다." style="width:80%;" >}}

두 가지 가능한 지표 유형이 있습니다.
- 지난 2시간 동안 6을 초과하는 심각한 소모 비율을 나타내는 빨간 아이콘입니다.
- 지난 2시간 동안 1과 6 사이의 상승된 소모 비율을 나타내는 노란 아이콘입니다.

각 지표에는 소모 비율이 상승 및 심각한 임계값에 비해 어디에 위치하는지를 보여주는 시각적 차트가 동반되어 있어 심각성을 빠르게 평가할 수 있습니다.

SLO는 소모 비율 상태(Critical, Elevated, Healthy)에 따라 필터링할 수 있습니다. 서비스 태그가 있는 SLO의 경우, 각 소모 비율 지표에는 추가 조사를 위한 관련 서비스 페이지로의 직접 링크가 포함됩니다.

### SLO 기본 보기 {#slo-default-view}

SLO 목록 보기에서 기본 SLO 페이지가 나타납니다.

기본 페이지는 다음을 포함합니다.

- 비어 있는 검색 쿼리
- 조직에서 정의된 모든 SLO 목록
- 왼쪽 패싯 목록에서 사용 가능한 패싯 목록

### Saved Views {#saved-views}

Saved Views를 사용하면 다음을 공유하여 SLO에 대한 맞춤 검색을 SLO 목록 보기에 저장하고 팀과 공유할 수 있습니다.

- 검색 쿼리
- 패싯의 선택된 하위 집합

목록 보기에서 SLO의 하위 집합을 조회한 후 해당 쿼리를 Saved Views에 추가할 수 있습니다.

#### Saved Views 추가 {#add-a-saved-view}

Saved Views를 추가하려면 다음 단계를 따르세요.

1. SLO를 조회합니다.
2. 페이지 왼쪽 상단의 {{< ui >}}Save{{< /ui >}}를 클릭합니다.
3. 조회의 이름을 입력하고 저장합니다.

#### Saved Views 불러오기 {#load-a-saved-view}

Saved Views를 로드하려면 페이지 상단 왼쪽에 있는 {{< ui >}}Views{{< /ui >}} 버튼을 눌러 {{< ui >}}Saved Views{{< /ui >}} 패널을 열고 목록에서 Saved Views를 선택합니다. 같은 {{< ui >}}Saved Views{{< /ui >}} 패널의 상단에 있는 {{< ui >}}Filter Saved Views{{< /ui >}} 검색 상자에서 Saved Views를 검색할 수도 있습니다.

#### Saved Views 공유 {#share-a-saved-view}

목록에 있는 Saved Views 위로 마우스를 가져가면 하이퍼링크 아이콘이 나타납니다. 아이콘을 클릭해 링크를 복사한 후 팀원들과 공유할 수 있습니다.

#### Saved Views 관리 {#manage-saved-views}

Saved Views를 사용 중인 경우, 해당 Saved Views를 선택하고 쿼리를 수정한 후 {{< ui >}}Saved Views{{< /ui >}} 패널에서 이름 아래의 {{< ui >}}Update{{< /ui >}} 버튼을 클릭하여 업데이트할 수 있습니다. Saved Views의 이름을 변경하거나 삭제하려면 {{< ui >}}Saved Views{{< /ui >}} 패널에서 해당 행 위로 마우스를 가져가고 연필 아이콘 또는 휴지통 아이콘을 클릭하세요.

## SLO 및 SLO 상태 수정 감사 이벤트 {#slo-and-slo-status-correction-audit-events}

SLO 감사 이벤트를 통해 [Event Explorer][27] 또는 SLO 세부정보의 {{< ui >}}Audit History{{< /ui >}} 탭을 사용하여 SLO 구성의 이력을 추적할 수 있습니다. SLO 또는 SLO 상태 수정을 생성, 수정 또는 삭제할 때마다 감사 이벤트가 Event Explorer에 추가됩니다. 각 이벤트는 SLO 또는 SLO 상태 수정의 구성에 대한 정보를 포함하며, 스트림은 시간에 따른 구성 변경 이력을 제공합니다.

### SLO 감사 이벤트 {#slo-audit-events}

각 이벤트에는 다음과 같은 SLO 구성 정보가 포함됩니다.

- 이름
- 설명
- 목표 백분율 및 시간 창
- 데이터소스(모니터링 ID 또는 메트릭 쿼리)

Event Explorer에는 세 가지 유형의 SLO 감사 이벤트가 표시됩니다.

- `SLO Created` 이벤트는 생성 시의 SLO 구성 정보를 표시합니다.
- `SLO Modified` 이벤트는 수정 중 변경된 구성 정보를 표시합니다.
- `SLO Deleted` 이벤트는 SLO가 삭제되기 전의 구성 정보를 표시합니다.

###  상태 수정 감사 이벤트 {#status-correction-audit-events}

각 이벤트에는 다음과 같은 SLO 상태 수정 구성 정보가 포함되어 있습니다.

- SLO 이름
- 표준 시간대를 사용한 상태 수정 시작 및 종료 시간
- 상태 수정 카테고리

Event Explorer에 세 가지 유형의 SLO 상태 수정 감사 이벤트가 표시됩니다.

- `SLO Correction Created` 이벤트는 생성 시의 상태 수정 구성 정보를 표시합니다.
- `SLO Correction Modified` 이벤트는 수정 중 변경된 구성 정보를 표시합니다.
- `SLO Correction Deleted` 이벤트는 상태 수정이 삭제되기 전의 구성 정보를 표시합니다.

모든 SLO 감사 이벤트의 전체 목록을 얻으려면 Event Explorer에 검색 쿼리 `tags:(audit AND slo)`를 입력하세요. 특정 SLO의 감사 이벤트 목록을 보려면 원하는 SLO의 ID와 함께 `tags:audit,slo_id:<SLO ID>`를 입력하세요. [Datadog Events API][19]를 사용하여 Event Explorer를 프로그래밍 방식으로 조회할 수도 있습니다.

**참고:** UI에 이벤트가 나타나지 않으면 Event Explorer의 시간 범위를 지난 7일과 같이 더 긴 기간으로 설정해야 합니다.

{{< img src="service_level_objectives/slo-audit-events.png" alt="SLO 감사 이벤트" >}}

또한 SLO 세부정보의 {{< ui >}}Audit History{{< /ui >}} 탭을 사용하여 개별 SLO에 대한 모든 감사 이벤트를 조회할 수도 있습니다.

{{< img src="service_level_objectives/slo_audit_history_tab.png" alt="SLO 세부 정보 감사 기록 탭" >}}

[이벤트 모니터링][28]을 사용하면 SLO 감사 이벤트를 추적하기 위한 알림을 설정할 수 있습니다. 예를 들어, 특정 SLO의 구성이 수정될 때 알림을 받으려면 태그 `audit,slo_id:<SLO ID>`를 통해 텍스트 `[SLO Modified]`를 추적하도록 Event Monitor를 설정하세요.

## SLO 위젯 {#slo-widgets}

SLO를 생성한 후에는 Dashboards 및 위젯을 통해 데이터를 시각화할 수 있습니다.
  - SLO 위젯을 사용하여 단일 SLO의 상태를 시각화하세요.
  - SLO 목록 위젯을 사용하여 SLO 집합을 시각화하세요.
  - 시계열 및 스칼라(쿼리 값, 상위 목록, 표, 변경) 위젯으로 15개월 분량의 메트릭 기반 SLO 데이터를 [SLO 데이터 소스][20]로 그래프화하세요.

SLO 위젯에 대한 자세한 정보는 [SLO 위젯][21] 및 [SLO 목록 위젯][22] 페이지를 참조하세요. SLO 데이터 소스에 대한 자세한 정보는 대시보드에서 [과거 SLO 데이터 그래프화][20] 가이드를 참조하세요.

## SLO 상태 수정 {#slo-status-corrections}

상태 수정을 통해 SLO 상태 및 오류 예산 계산에서 특정 기간을 제외할 수 있습니다. 이를 통해 다음을 수행할 수 있습니다.
- 예약된 유지 보수와 같은 예상되는 가동 중지로 인해 오류 예산이 고갈되는 것을 방지할 수 있습니다.
- SLO를 준수하지 않아도 되는 영업 외 시간을 제외할 수 있습니다.
- 배포로 인한 일시적 문제가 SLO에 부정적인 영향을 미치지 않도록 보장합니다.

수정을 적용하면 지정한 기간이 SLO의 계산에서 제외됩니다.
- 메트릭 기반 SLO의 경우 수정 창의 모든 양호한 이벤트와 불량 이벤트는 계산되지 않습니다.
- 타임 슬라이스 SLO의 경우 수정 기간은 가동 시간으로 처리됩니다.
- 모니터링 기반 SLO의 경우 수정 시간 창은 계산되지 않습니다.

각 수정은 단일 SLO 또는 태그 쿼리와 일치하는 모든 SLO에 적용됩니다.
- **SLO 이름 기준**: 수정이 하나의 SLO에 적용됩니다.
- **태그 기준**: 수정은 `env:prod service:checkout`과 같이 쿼리와 일치하는 태그를 가진 모든 SLO에 적용됩니다. 여기에는 수정을 생성한 후 새로 생성하거나 태그를 지정한 SLO도 포함됩니다. 자세한 내용은 [태그 기준 수정](#tag-based-corrections)을 참조하세요.

임시 조정을 위한 일회성 수정 또는 정기적으로 발생하는 예측 가능한 조정을 위한 반복 수정을 생성할 수 있습니다. 일회성 수정은 시작 및 종료 시간이 필요하며, 반복 수정은 시작 시간, 기간 및 간격이 필요합니다. 반복 수정은 [iCalendar RFC 5545의 RRULE 사양][24]을 기반으로 합니다. 지원되는 규칙은 `FREQ`, `INTERVAL`, `COUNT`, `UNTIL` 및 `BYDAY`입니다. 반복 수정을 위한 종료 날짜를 지정하는 것은 선택 사항이며, 수정이 무한히 반복되도록 할 수 있습니다.

어떤 유형의 수정이든 수정이 이루어지는 이유를 명시하는 수정 범주를 선택해야 합니다. 사용 가능한 카테고리는 {{< ui >}}Scheduled Maintenance{{< /ui >}}, {{< ui >}}Outside Business Hours{{< /ui >}}, {{< ui >}}Deployment{{< /ui >}} 및 {{< ui >}}Other{{< /ui >}}입니다. 필요시, 추가적인 컨텍스트를 제공하기 위해 설명을 선택적으로 포함할 수 있습니다.

각 SLO는 쿼리 성능을 보장하기 위해 구성할 수 있는 최대 수정 한도가 있습니다. 이 한도는 각 SLO에 대해 지난 90일에만 적용되므로, 지난 90일 이전의 기간에 대한 수정은 한도에 포함되지 않습니다. 즉, 다음과 같습니다.
- 일회성 수정에 대한 종료 시간이 지난 90일 이전인 경우 제한에 포함되지 않습니다.
- 반복 수정의 최종 반복 종료 시간이 지난 90일 이전인 경우 제한에 포함되지 않습니다.

SLO당 90일 제한은 다음과 같습니다.

| 수정 유형   | SLO당 한도 |
| ----------------- | ------------- |
| 일회성          | 100           |
| 매일 반복   | 2             |
| 매주 반복  | 3             |
| 매달 반복 | 5             |
| 연간 반복  | 20            |

이 제한은 SLO 이름을 기준으로 생성된 수정에만 적용됩니다. [태그 기준 수정](#tag-based-corrections)에는 적용되지 않습니다.

UI, [SLO status corrections API][25] 또는 [Terraform 리소스][26]를 사용하여 상태 수정을 구성할 수 있습니다.

API 또는 Terraform으로 태그 기준 수정을 생성하려면 `slo_id` 대신 `slo_query` 속성을 설정합니다.

#### 태그 기준 수정 {#tag-based-corrections}

태그 기준 수정은 쿼리를 사용하여 태그별로 SLO를 선택하므로 하나의 수정을 여러 SLO에 적용할 수 있습니다. 예를 들어, 태그 기준 수정을 사용하여 특정 팀이 소유한 모든 SLO 또는 특정 환경의 모든 SLO에 영업시간 외 기간을 반영할 수 있습니다.

태그 기준 수정은 SLO 상태를 계산할 때 평가되므로 해당 시점에 쿼리와 일치하는 모든 SLO에 수정이 적용됩니다. 새 SLO를 생성하거나 쿼리와 일치하는 태그를 기존 SLO에 추가하면 해당 SLO에도 수정이 적용됩니다.

쿼리는 [이벤트 검색 구문][29]를 사용하며, 각 용어는 SLO 태그와 비교됩니다. `AND`, `OR` 및 `NOT`(또는 `-`)을 사용하여 용어를 결합하고, 괄호로 용어를 그룹화하며, `*`을 와일드카드로 사용할 수 있습니다. 공백으로 구분된 용어는 `AND`로 결합됩니다.

| 쿼리                          | 일치하는 SLO                                            |
| ------------------------------ | ------------------------------------------------------- |
| `env:prod`                     | `env:prod`                                       | 태그가 지정됨
| `team:payments -env:staging`   | `team:payments` 태그가 지정되어 있고 `env:staging`     | 태그는 지정되지 않음
| `team:(payments OR checkout)`  | `team:payments` 또는 `team:checkout`               | 태그가 지정됨
| `service:web-*`                | 값이 `web-`     |으로 시작하는 `service` 태그 포함

쿼리는 비어 있거나 `*`만으로 구성될 수 없습니다.

#### 조직 전체의 수정 관리 {#manage-corrections-across-your-organization}

[SLO 관리 페이지][2]의 [{{< ui >}}Corrections{{< /ui >}} 탭][31]에는 개별 SLO에 대한 수정과 태그 기준 수정을 포함하여 조직의 모든 상태 수정이 나열됩니다. 이 페이지에서 수정을 생성, 편집 및 삭제할 수 있습니다. 검색창과 왼쪽의 패싯을 사용하여 {{< ui >}}Category{{< /ui >}}, {{< ui >}}Creator{{< /ui >}}, {{< ui >}}Frequency{{< /ui >}} 및 {{< ui >}}SLO Tags{{< /ui >}}를 기준으로 수정을 필터링합니다. 

{{< img src="service_level_objectives/slo-corrections-tab.png" alt="SLO 관리 페이지의 Corrections 탭으로, 수정의 범위, 기간, 일정, 생성자가 나열되며 왼쪽에는 필터링을 위한 패싯이 표시됩니다." style="width:80%;">}}

#### 모니터 가동 중지에서 수정 생성 {#create-corrections-from-monitor-downtimes}

가동 중지에서 수정을 생성하려면 `slos_corrections` 권한이 필요합니다.

모니터 태그를 기준으로 새로운 [모니터 가동 중지][30]를 예약하면 Datadog은 동일한 태그를 가진 SLO가 있는지 확인합니다. 일치하는 SLO가 있으면 가동 중지 편집기에 일치하는 SLO의 수가 표시된 카드가 나타납니다. 동일한 시간 범위에 대한 수정을 생성하려면 다음 단계를 따르세요.

1. 카드에서 {{< ui >}}Preview SLO Correction{{< /ui >}}을 클릭합니다. {{< ui >}}By Tags{{< /ui >}}이 선택되고 가동 중지의 모니터 태그가 쿼리로 설정되며 가동 중지의 일정과 메시지가 입력된 상태로 수정 양식이 열립니다.
2. 쿼리와 쿼리에 일치하는 SLO를 검토하고 {{< ui >}}Category{{< /ui >}}를 선택한 다음 {{< ui >}}Apply{{< /ui >}}를 클릭합니다.
3. 가동 중지를 저장합니다. Datadog이 SLO 수정을 생성합니다.

**참고**: 기존 가동 중지를 편집할 때는 이 카드가 나타나지 않습니다.

{{< img src="service_level_objectives/slo-corrections-on-monitor-downtimes.png" alt="모니터 태그를 기준으로 범위가 지정된 Schedule Downtime 페이지 오른쪽 하단에 강조 표시된 카드에 'We found 5 SLOs with this scope'라는 문구가 표시되며 Preview SLO Correction 링크가 포함되어 있습니다." style="width:80%;">}}

#### UI에서 액세스 {#access-in-the-ui}

UI에서 상태 수정을 생성하려면 다음 단계를 따르세요.

1. 다음 방법 중 하나로 수정 양식을 엽니다.
   - [SLO 관리 페이지][2]의 [{{< ui >}}Corrections{{< /ui >}} 탭][31]에서 {{< ui >}}New Correction{{< /ui >}}을 클릭합니다.
   - SLO 세부 정보 사이드 패널에서 톱니바퀴 아이콘 아래의 {{< ui >}}Correct status{{< /ui >}}를 선택합니다. 해당 SLO가 선택된 상태로 양식이 열립니다.
2. {{< ui >}}Select SLOs and category{{< /ui >}} 아래에서 수정 범위를 선택합니다.
   - {{< ui >}}By Tags{{< /ui >}}: 태그 쿼리를 입력합니다. 양식에 쿼리와 일치하는 SLO가 표시됩니다.
   - {{< ui >}}By SLO Name{{< /ui >}}: 단일 SLO를 검색하고 선택합니다.
3. {{< ui >}}Category{{< /ui >}}를 선택합니다.
4. {{< ui >}}Select time window{{< /ui >}} 아래에서 {{< ui >}}One-Time{{< /ui >}} 또는 {{< ui >}}Recurring{{< /ui >}}을 선택하고 수정할 기간을 지정합니다. 반복 수정의 경우 {{< ui >}}Basic{{< /ui >}} 탭에서 일정을 설정하거나 {{< ui >}}Advanced{{< /ui >}} 탭에서 RRULE을 입력합니다.
5. 필요시 {{< ui >}}Add any notes{{< /ui >}} 아래에 참고 사항을 추가합니다.
6. {{< ui >}}Apply{{< /ui >}}를 클릭합니다.

{{< img src="service_level_objectives/slo-corrections-ui-1.png" alt="By Tags와 One-Time이 선택된 New SLO Correction 양식으로, 태그 쿼리, 범주, 시간 범위 및 참고 사항을 입력하는 필드가 표시됩니다." style="width:80%;">}}

**참고**: 수정을 생성한 후에는 범위를 변경하거나 일회성과 반복성 간에 전환할 수 없습니다.

기존 상태 수정을 조회, 편집 또는 삭제하려면 [SLO 관리 페이지][2]의 {{< ui >}}Corrections{{< /ui >}} 탭 또는 SLO 세부 정보 사이드 패널의 {{< ui >}}Corrections{{< /ui >}} 탭을 사용합니다. 사이드 패널의 탭에는 SLO에 적용되는 태그 기준 수정도 포함됩니다.

#### 상태 수정 시각화 {#visualizing-status-corrections}

상태 수정이 있는 SLO의 경우, SLO 세부 정보 보기에서 UI의 상태 수정을 활성화하거나 비활성화할 수 있는 토글이 있습니다. 토글은 SLO 세부 정보 보기의 {{< ui >}}Performance{{< /ui >}} 섹션에 있는 차트와 데이터를 제어합니다. **참고:** 귀하의 전체 SLO 상태와 오류 예산은 항상 상태 수정을 고려합니다.

{{< img src="service_level_objectives/correction-toggle.png" alt="SLO 수정 UI" style="width:100%;">}}

## SLO 캘린더 보기 {#slo-calendar-view}

SLO 캘린더 보기는 [SLO 관리 페이지][2]에서 사용할 수 있습니다. 오른쪽 상단에서 {{< ui >}}Primary{{< /ui >}} 보기에서 {{< ui >}}Daily{{< /ui >}}, {{< ui >}}Weekly{{< /ui >}} 또는 {{< ui >}}Monthly{{< /ui >}} 보기로 전환하여 12개월의 과거 SLO 상태 데이터를 확인합니다. 캘린더 보기는 메트릭 기반 SLO와 시간 분할 SLO를 지원합니다.

{{< img src="service_level_objectives/slo-calendar-view-2.png" alt="SLO 캘린더 보기" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/service_level_objectives/guide/slo_types_comparison/
[2]: https://app.datadoghq.com/slo
[3]: /ko/service_level_objectives/metric/
[4]: /ko/service_level_objectives/monitor/
[5]: /ko/service_level_objectives/time_slice/
[6]: /ko/monitors/types/metric/?tab=threshold#alert-grouping
[7]: /ko/service_level_objectives/metric/#define-queries
[8]: /ko/service_level_objectives/monitor/#set-your-slo-targets
[9]: /ko/service_level_objectives/metric/#set-your-slo-targets
[10]: /ko/account_management/rbac/
[11]: /ko/account_management/rbac/permissions/#service-level-objectives/
[12]: /ko/account_management/rbac/permissions/#monitors
[13]: /ko/monitors/guide/how-to-set-up-rbac-for-monitors/
[14]: /ko/mobile
[15]: https://apps.apple.com/app/datadog/id1391380318
[16]: https://play.google.com/store/apps/details?id=com.datadog.app
[17]: /ko/service_level_objectives/#saved-views
[18]: /ko/account_management/teams/#associate-resources-with-team-handles
[19]: /ko/api/latest/events/
[20]: /ko/dashboards/guide/slo_data_source/
[21]: /ko/dashboards/widgets/slo/
[22]: /ko/dashboards/widgets/slo_list/
[23]: /ko/monitors/types/event/
[24]: https://icalendar.org/iCalendar-RFC-5545/3-8-5-3-recurrence-rule.html
[25]: /ko/api/latest/service-level-objective-corrections/
[26]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/slo_correction
[27]: /ko/events/explorer/
[28]: /ko/monitors/types/event/
[29]: /ko/events/explorer/searching/
[30]: /ko/monitors/downtimes/
[31]: https://app.datadoghq.com/slo/corrections