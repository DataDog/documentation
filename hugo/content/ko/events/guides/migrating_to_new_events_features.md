---
aliases:
- /ko/service_management/events/guides/migrating_to_new_events_features/
further_reading:
- link: https://www.datadoghq.com/blog/datadog-events/
  tag: 블로그
  text: 개선된 Datadog 이벤트를 통한 빠른 문제 해결
title: 새로운 이벤트 기능으로의 마이그레이션
---
<div class="alert alert-danger">
Datadog의 레거시 이벤트 스트림 및 이벤트 모니터는 <strong>2022-06-30</strong>에 종료됩니다. Datadog은 모든 고객을 새롭고 개선된 이벤트 환경으로 마이그레이션하고 있습니다. 이 페이지에는 이 마이그레이션에 대한 중요한 정보가 포함되어 있습니다. 종료일 전에 이 페이지의 단계에 따라 기존 이벤트 시각화 및 모니터가 계속 제대로 작동하도록 하세요.</div>


## 이벤트 기능을 변경하는 이유 {#why-change-events-features}

10년 이상 전에 출시된 Datadog의 이벤트 스트림은 가장 초기 기능 중 하나입니다. 새로운 이벤트 환경에는 이벤트에서 더 많은 가치를 얻을 수 있는 많은 새로운 기능이 포함되어 있습니다. 여기에는 이벤트 분석, 이벤트에서 메트릭을 생성하는 기능, 이벤트를 후처리하기 위한 파이프라인을 생성하는 기능, 그리고 Log Management 및 APM과 같은 다른 Datadog 제품과 더 잘 맞는 훨씬 더 친숙하고 직관적인 쿼리 구문이 포함됩니다.

## 마이그레이션 일정 {#what-is-the-migration-timeline}

<strong>2022-03</strong> - 새로운 Event Explorer 및 분석에 액세스할 수 있습니다. Datadog은 API로 관리되지 않는 고객 대시보드 및 모니터를 마이그레이션하기 시작합니다.

<strong>2022-05-05</strong> - 이벤트 스트림이 종료되고 Event Explorer로 대체됩니다.

<strong>2022-05-19</strong> - 이 날짜부터 Datadog은 마이그레이션되지 않은 이벤트 모니터를 계속 평가하지만 더 이상 편집할 수 없습니다. 새로운 이벤트 모니터는 새 구문을 사용해야 합니다.

<strong>2022-06-30</strong> - Datadog은 마이그레이션되지 않은 이벤트 모니터 평가를 중단합니다. 레거시 이벤트 모니터가 작동을 멈춥니다.

## 필요한 조치 {#what-action-do-i-need-to-take}

외부 API 기반 도구(Terraform 또는 스크립트 등)를 사용하여 대시보드나 모니터를 관리하지 <strong>않는</strong> 경우, <strong>귀하 측에서 취해야 할 조치는 없습니다</strong>. Datadog은 2022-04-30 이전에 대시보드와 모니터를 마이그레이션할 예정입니다. Datadog은 기존 모니터를 그대로 유지하지만, 해당 모니터는 음소거 처리되며 늦어도 2022-06-30까지는 평가가 중단됩니다.

<strong>Terraform 또는 기타 API 기반 스크립트를 사용하여</strong> <strong>대시보드</strong> 전체 또는 일부를 관리하는 경우, Datadog은 이벤트 위젯 및 오버레이의 쿼리를 새 구문으로 마이그레이션하지만, 2022-06-30 이전에 동기화 상태를 유지하려면 스크립트를 업데이트해야 합니다.

<strong>Terraform 또는 기타 API 기반 스크립트를 사용하여</strong> <strong>모니터</strong> 전체 또는 일부를 관리하는 경우, 2022-06-30까지 업데이트해야 합니다. 이 날짜 이후에는 Datadog이 마이그레이션되지 않은 모니터의 새 버전을 생성하고 기존 모니터를 음소거하여 경보가 계속 유지되도록 합니다.

또한 Datadog은 업데이트를 제안하거나 모니터에 업데이트를 적용하여 모니터 마이그레이션을 지원할 수 있습니다.

## 새로운 기능 {#whats-new}

### Event Explorer {#events-explorer}

Events Explorer는 인프라 및 서비스 또는 모니터링 경보에서 생성된 가장 최근 이벤트를 표시합니다. 이 기능은 Events Stream을 대체하며 더 친숙하고 직관적인 쿼리 구문을 제공합니다. 자세한 내용은 [Events Explorer][1]를 참조하세요.

### Event Analytics {#event-analytics}

{{< img src="events/events-analytics.png" alt="'source:cloudtrail'로 필터링된 Events Analytics 화면" >}}

Explorer에서 이벤트를 보고 검색하는 것 외에도, 이제 특정 쿼리에 대한 이벤트 수를 그룹화하고 시계열, 상위 목록 또는 표로 시각화할 수 있습니다. 자세한 내용은 [Event Analytics][2]를 참조하세요.

또한 모든 이벤트 검색 쿼리에서 15개월간 보존되는 [메트릭을 생성][3]하여 과거 이벤트를 기반으로 모니터 및 경보를 생성할 수 있습니다.

{{< img src="events/guides/usage/generate-metrics.png" alt="이벤트 검색 쿼리가 포함된 메트릭 이미지." >}}


### 대시보드에서 이벤트 그래프 작성 {#graph-events-in-dashboards}

{{< img src="events/graph-events.png" alt="Events Analytics">}}

이제 대시보드 내에서 특정 쿼리에 대한 이벤트를 시계열 그래프, 쿼리 값, 상위 목록, 표 등으로 그래프화할 수 있습니다.

예를 들어, 모니터 경보 이벤트 추세를 분석하여 구성을 개선하고 경보 피로도를 줄이는 데 도움이 되는 [Monitor Notifications Overview][4] 대시보드를 확인하세요.

### 새로운 이벤트 모니터 경험 {#new-event-monitors-experience}

이벤트 모니터는 다른 제품(Logs, RUM, APM)과 동일한 표준화된 기능 세트를 사용하도록 포팅되었으며 추가 기능을 제공합니다.

이벤트 모니터를 생성할 때 새로운 쿼리 검색 필드는 기존의 빈칸 채우기 방식 쿼리가 아닌 자동 완성을 사용합니다.

{{< img src="events/guides/events-migration-monitor-new.png" alt="모니터 쿼리 구문을 위한 새로운 UI" style="width:100%;" >}}

새로운 쿼리 검색을 사용하면 부울 연산자나 와일드카드와 같은 새로운 기능을 통해 이벤트 모니터에서 복잡한 쿼리를 사용할 수 있습니다.

### Pipelines {#pipelines}

Datadog은 JSON 형식의 이벤트를 자동으로 구문 분석합니다. 이벤트가 JSON 형식이 아닌 경우, 처리 파이프라인을 통해 순차적으로 연결하여 구문 분석하고 보강합니다. 프로세서는 반구조화된 텍스트에서 의미 있는 정보나 속성을 추출하여 패싯으로 다시 사용할 수 있게 합니다. Pipelines를 통해 수신되는 각 이벤트는 모든 파이프라인 필터에 대하여 테스트됩니다. 필터와 일치하면 모든 프로세서가 순차적으로 적용된 이후에 다음 파이프라인으로 넘어갑니다.

## 예약된 속성 {#reserved-attributes}

이 목록은 이벤트와 함께 자동으로 수집되는 예약된 속성을 설명합니다.

| 속성 | 설명 |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `host`    | 메트릭에 정의된 원본 호스트의 이름입니다. Datadog은 Datadog의 일치하는 호스트에서 해당하는 호스트 태그를 자동으로 검색해 사용자의 이벤트에 적용합니다. Agent는 이 값을 자동으로 설정합니다.                          |
| `source`  | 이것은 통합 이름 또는 이벤트가 발생한 기술에 해당합니다. 이 값이 통합 이름과 일치하면 Datadog이 해당하는 구문 분석 도구 및 패싯을 자동으로 설치합니다. 예: : `nginx`, `postgresql` 등. |
| `status`  | 이것은 이벤트의 수준 또는 심각도에 해당합니다.      |
| `service` | 이벤트를 생성하는 애플리케이션 또는 서비스의 이름입니다. |
| `message` | 기본적으로 Datadog은 `message` 속성 값을 이벤트 항목의 본문으로 수집합니다. |                     

## 변경 사항 {#what-changed}

**참고:** 이벤트를 전송하는 프로세스는 동일하게 유지됩니다. 이전과 마찬가지로 API, Agent 또는 이메일을 통한 이벤트 기능을 사용하여 계속해서 이벤트를 전송할 수 있습니다.

### UI에서의 이벤트 집계 수행 및 표시 중단 {#event-aggregations-are-no-longer-performed-or-displayed-in-the-ui}
Datadog은 더 이상 자동으로 이벤트 집계를 수행하지 않으며, `aggregation_key` 속성을 기준으로 이벤트를 그룹화하지 않습니다. UI에서 더 이상 이벤트 집계를 표시하지 않습니다.

### UI에서의 이벤트 댓글 지원 및 표시 중단 {#event-comments-are-no-longer-supported-or-displayed-in-the-ui}
API를 사용하여 `user_update` 이벤트 유형으로 생성된 댓글은 일반 이벤트로 표시됩니다.

### 쿼리의 상태 리매핑 {#status-remapping-in-queries}
일부 상태 값이 변경되었습니다.

| 기존 상태 | 새 상태 |
|---------------|------------|
| success       | ok         |
| warning       | warn       |
| info          | info       |
| error         | error      |

### 쿼리의 소스 리매핑 {#source-remapping-in-queries}
많은 이벤트 소스 이름이 변경되었습니다. 영향을 받는 [소스 이름][5] 전체 목록을 확인하세요.

### 모니터 평가 기간은 48시간으로 제한됩니다. {#the-monitor-evaluation-window-is-limited-to-48-hours}
모니터는 48시간을 초과하는 기간에 대해서는 평가되지 않습니다. 더 긴 평가 기간을 사용해야 하는 경우, 이벤트에서 [사용자 지정 메트릭을 생성][3]하고 평가 기간을 최대 1개월까지 설정할 수 있는 메트릭 모니터를 사용할 수 있습니다.

### 최대 4개의 패싯까지만 그룹화할 수 있습니다. {#you-can-group-by-only-up-to-4-facets}
(이전에는: 그룹 수 무제한) 그룹에서 빈도가 가장 높은 값인 상위 값의 수는 전체 그룹 수에 따라 제한됩니다. 예를 들어, 모니터가 패싯 제한보다 더 많이 트리거되는 경우 상위 그룹별로 정렬하고 상위 N개 그룹만 표시합니다. 예를 들어, 두 개의 패싯으로 그룹화하고 한 패싯이 `host`인 경우 N = 30개의 호스트가 결과로 나옵니다.
  * 하나의 패싯을 사용하면 상위 값이 1000개로 제한됩니다.
  * 두 개의 패싯은 패싯당 최대 30개의 상위 값으로 제한됩니다(최대 900개 그룹).
  * 세 개의 패싯은 패싯당 최대 10개의 상위 값으로 제한됩니다(최대 1000개 그룹).
  * 네 개의 패싯은 그룹당 최대 5개의 상위 값으로 제한됩니다(최대 625개 그룹).

## 예시 {#examples}

### 이벤트 쿼리 구문 예시(변경 전/후) {#event-query-syntax-examples-before-and-after}

GitHub 또는 Chef의 이벤트 표시
: 레거시 구문</br>
`sources:github,chef`
: 새 구문 </br>
`source:(github OR chef)`

`env-prod`로 태그된 이벤트 표시
: 레거시 구문</br>
`tags:env-prod`
: 새 구문 </br>
`tags:env-prod`

`#env-prod` 또는 `#db`로 태그된 이벤트 표시
: 레거시 구문</br>
`tags:env-prod,db`, `tags:env-prod OR db`
: 새 구문 </br>
`tags:(env-prod OR db)`

`#security-group:sg-123`와 `#role:common-node`로 태그된 이벤트 표시
: 레거시 구문</br>
`tags:security-group:sg-123 AND role:common-node`
: 새 구문 </br>
`tags:(security-group:sg-123 AND role:common-node)`

와일드카드를 사용한 접두사 및 접미사 검색
: 레거시 구문</br>
사용 불가
: 새 구문 </br>
`*web`는 `web`</br>로 끝나는 모든 이벤트 메시지와 일치합니다.
`source:amazon*`는 소스가 `amazon`로 시작하는 모든 이벤트와 일치합니다.

### 이전 및 이후의 이벤트 모니터 API 구문 예제 {#event-monitors-api-syntax-examples-before-and-after}

[Event monitors API][7]에는 평균 및 카디널리티 롤업 메서드가 포함되고 필수 속성이 줄어든 새로운 모니터 쿼리 구문(Event V2 Alert Query 섹션 참조)이 있습니다.

지난 24시간 동안 Slack 이벤트 없음
: 레거시 구문 </br>
`events('priority:all sources:slack').rollup('count').last('1d') < 1`
: 새 구문 </br>
`events("source:slack").rollup("count").last("1d") < 1`

유지 보수 대상으로 표시된 EC2 인스턴스
: 레거시 구문 </br>
`events('priority:all "Upcoming AWS maintenance event"').by('name,host').rollup('count').last('2d') >= 1`
: 새 구문 </br>
`events("Upcoming AWS maintenance event").rollup("count").by("name,host").last("2d") >= 1`

오늘 Zabbix 또는 Prometheus가 서비스에 대해 트리거한 경보
: 레거시 구문 </br>
`events('tags:service priority:all status:error sources:prometheus sources:zabbix).rollup('count').last('1d') > 0`
: 새 구문 </br>
`events("source:(prometheus OR zabbix) status:error tags:service").rollup("count").last("1d") > 0`

데이터 센터의 서비스 `datadog-agent`에 대해 수신된 이벤트 없음
: 레거시 구문 </br>
레거시 이벤트 모니터는 카디널리티 롤업을 지원하지 않습니다.
: 새 구문 </br>
`events("service:datadog-agent").rollup("cardinality", "datacenter").by("service").last("15m") < 1`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/events/explorer
[2]: /ko/events/explorer/analytics
[3]: /ko/events/usage/#custom-metrics
[4]: https://app.datadoghq.com/dash/integration/30532/monitor-notifications-overview
[5]: /ko/events/guides/new_events_sources/
[7]: /ko/api/latest/monitors/#create-a-monitor