---
algolia:
  tags:
  - cd gates
aliases:
- /ko/deployment_gates/explore
description: 롤아웃 중 모니터링과 Watchdog Faulty Deployment Detection을 평가해 배포 인시던트를 줄입니다.
  따라서 회귀가 탐지되면 파이프라인이 릴리스를 중단할 수 있습니다.
further_reading:
- link: /deployment_gates/setup
  tag: 설명서
  text: Deployment Gates 설정
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: 블로그
  text: Deployment Gates를 통한 인시던트 파악 및 결함이 있는 배포의 자동 일시 중지
- link: continuous_delivery
  tag: 설명서
  text: Continuous Delivery Visibility에 대해 알아보기
- link: continuous_delivery/deployments
  tag: 설명서
  text: CD Visibility 설정 방법 알아보기
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: 블로그
  text: Datadog Deployment Gates를 통한 인시던트 파악 및 결함이 있는 배포의 자동 일시 중지
title: Deployment Gates
---
Deployment Gate는 배포 단계 간 자동화된 체크포인트입니다. 프로덕션 롤아웃 중에 게이트는 Datadog이 이미 수집 중인 신호를 사용하여 서비스 상태를 확인합니다. [규칙](#rules)이 실패하면 게이트는 실패 판정을 반환하여 파이프라인이 롤아웃을 일시 중지할 수 있도록 합니다. 이는 오류 및 기타 문제가 더 넓은 사용자 기반에 도달하지 않도록 방지하는 데 도움이 됩니다.

게이트가 실패하면 [{{< ui >}}Evaluations{{< /ui >}}][5] 페이지에 배포된 버전, 실패한 규칙, 각 규칙이 실패한 이유가 표시됩니다. 연결된 트레이스를 따라가서 문제 조사를 시작할 수 있습니다.

{{< img src="/deployment_gates/evaluations_rule_failure.png" alt="실패한 모니터링 규칙 평가를 보여주는 측면 패널이 있는 Deployment Gates Evaluations 페이지입니다." style="width:100%" >}}

설정 방법은 [Deployment Gates 설정][3]을 참조하세요.

## Deployment Gates 작동 방식{#how-deployment-gates-work}

Deployment Gate는 하나 이상의 [규칙](#rules)을 평가하여 배포 진행 여부를 결정합니다. 이는 지정된 서비스에 대해, 필요시에는 환경에 대해 정의됩니다.

게이트 [평가](#evaluations) 판정을 받은 후 배포 파이프라인은 다음에 수행할 작업(예: 배포 중단 또는 롤백 수행)을 결정합니다.

### 게이트 구성이 저장되는 위치 {#where-gate-configurations-are-stored}

Deployment Gate 구성은 다음과 같을 수 있습니다.

- **인라인**: 게이트가 배포 구성과 함께 코드에 정의됩니다. 게이트 구성은 각 평가 요청과 함께 전송됩니다. Datadog에서 설정할 필요가 없습니다.
  - 인라인 게이트를 생성하려면 [인라인 Deployment Gates 설정][8]을 참조하세요.
- **사전 구성됨**: 게이트가 생성되어 Datadog에 저장됩니다.
  - 사전 구성된 게이트를 생성하려면 [사전 구성된 Deployment Gates 설정][9]을 참조하세요.

## 규칙 {#rules}

[모니터링 규칙](#monitor-rules)과 [Watchdog Faulty Deployment Detection 규칙](#watchdog-faulty-deployment-detection-rules)이라는 2가지 규칙 유형이 있습니다. 단일 게이트는 유형이 다른 여러 규칙을 결합할 수 있습니다.

각 규칙은 최대 2시간까지 구성 가능할 수 있는 평가 기간 동안 상태 지표를 감시합니다.

각 규칙 유형을 구성하려면 [인라인 Deployment Gates 설정][10] 및 [사전 구성된 Deployment Gates 설정][11]의 규칙 섹션을 참조하세요.

### 모니터링 규칙 {#monitor-rules}

모니터링 규칙은 Datadog에서 이미 설정한 하나 이상의 [모니터링][1] 상태를 확인합니다. [검색 쿼리](#monitor-search-queries) 또는 특정 모니터링 목록을 사용하여 모니터링을 선택합니다.

평가 기간 중 언제든 평가 대상 모니터링이 `ALERT` 또는 `NO_DATA` 상태이면 모니터링 규칙은 실패합니다. 또한 평가할 대상이 없거나(예: 쿼리와 일치하는 모니터링이 없는 경우 또는 일치하는 모든 모니터링이 뮤트된 경우), 특정 모니터링 ID가 조직에 존재하지 않거나, 규칙에 300개를 초과하는 모니터링이 포함된 경우에도 실패합니다.

{{% collapse-content title="모니터링 검색 쿼리" level="h4" id="monitor-search-queries" %}}
모니터링 검색 쿼리는 [모니터링 검색 구문][4]을 사용합니다. 정적 태그(`service:transaction-backend`), 모니터링 쿼리의 태그(`scope:"service:transaction-backend"`) 또는 [모니터링 그룹화][6] 태그(`group:"service:transaction-backend"`)로 필터링할 수 있습니다.

<div class="alert alert-info">정적 태그 필터(예: <code>env</code> 또는 <code>team</code>) 및 <code>scope</code> 필터는 모든 그룹을 포함하여 평가할 모니터링을 선택합니다. 포함하여 평가할 모니터를 선택합니다. 또한 <code>group</code> 필터는 평가를 각 모니터링의 일치하는 그룹으로 제한하므로 다른 그룹의 경보로 인해 규칙이 실패하지 않습니다.</div>

쿼리 예시:

- `env:prod service:transaction-backend`
- `env:prod (service:transaction-backend OR group:"service:transaction-backend" OR scope:"service:transaction-backend")`
- `tag:"use_deployment_gates" team:payment`
- `tag:"use_deployment_gates" AND (NOT group:("team:frontend"))`
{{% /collapse-content %}}

<br>

### Watchdog Faulty Deployment Detection 규칙 {#watchdog-faulty-deployment-detection-rules}

[Watchdog FDD(Faulty Deployment Detection)][2] 규칙은 배포된 버전을 동일한 서비스의 이전 버전과 비교합니다. 분석 결과 새로운 유형의 오류가 탐지되거나 [리소스][7] 중 하나에서 오류율이 크게 증가하면 규칙이 실패합니다.

FDD 규칙은 [Unified Service Tagging][13]을 통해 `version` 태그를 설정하는 APM 계측 서비스를 지원합니다. `database` 또는 `inferred service`로 표시된 서비스는 지원되지 않습니다. 분석 범위를 지정하려면 포함하거나 제외할 리소스(예: 우선순위가 낮은 엔드포인트)를 나열할 수 있습니다.

이 규칙은 각 [추가 기본 태그][12] 값에 대해 별도의 분석을 실행하며 추가로 집계 분석도 수행합니다. 기본 태그 값 하나만 분석하려면 평가 요청 속성에서 이 값을 `primary_tag`로 지정하세요.

## 평가 {#evaluations}

평가는 특정 배포에 대해 게이트 규칙을 한 번 실행하는 것입니다. 파이프라인이 게이트 평가를 요청하면 Datadog은 즉시 평가 ID를 반환합니다. 평가는 최종적으로 `pass` 또는 `fail`로 확인됩니다.

인라인 게이트와 사전 구성된 게이트에 대한 평가는 [{{< ui >}}Evaluations{{< /ui >}}][5] 페이지에 표시됩니다.

### 평가 모드 {#evaluation-modes}

평가 모드에는 [드라이 런](#dry-run-mode)과 [활성](#active-mode), 이렇게 2가지 모드가 있습니다. 게이트와 규칙 각각에 대해 평가 모드를 별도로 설정할 수 있습니다. 평가 모드는 판정이 배포에 영향을 미칠지 여부를 결정합니다.

#### 드라이 런 모드 {#dry-run-mode}

배포를 평소대로 진행하면서 어떤 배포가 일시 중지될지, 그 이유는 무엇인지 확인하려면 드라이 런을 사용합니다.

드라이 런 모드에서 게이트의 판정은 [{{< ui >}}Evaluations{{< /ui >}}][5]에 기록되지만 배포에는 영향을 미치지 않습니다. 즉, 드라이 런 게이트는 항상 파이프라인에 `pass` 결과를 반환합니다. 드라이 런 규칙의 판정은 연결된 게이트의 판정에 포함되지 않습니다.

#### 활성 모드 {#active-mode}

필수 검사가 실패할 때 워크플로를 일시 중지할 준비가 된 경우 활성 모드를 사용합니다.

활성 게이트는 파이프라인에 실제 판정(`pass` 또는 `fail`)를 반환합니다. 활성 규칙의 판정은 연결된 게이트의 판정에 포함됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/
[2]: /ko/watchdog/faulty_deployment_detection/
[3]: /ko/deployment_gates/setup
[4]: /ko/monitors/manage/search/
[5]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[6]: /ko/monitors/manage/#triggered-monitors
[7]: /ko/tracing/services/resource_page/
[8]: /ko/deployment_gates/setup/inline
[9]: /ko/deployment_gates/setup/preconfigured
[10]: /ko/deployment_gates/setup/inline/#rules
[11]: /ko/deployment_gates/setup/preconfigured/#rules
[12]: /ko/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[13]: /ko/getting_started/tagging/unified_service_tagging/