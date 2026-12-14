---
title: Workflow Automation
---
## 개요 {#overview}

Datadog [Workflow Automation][8] 요금은 **워크플로 실행** 횟수를 기준으로 산정됩니다. 게시된 워크플로가 트리거될 때마다 [포함된 자동화](#included-automations)에 나열된 경우를 제외하고, 트리거 방법(수동, 프로그래밍 방식 또는 자동)과 관계없이 실행이 기록됩니다.

## 요약 {#summary}
- **청구 메트릭**: 요금제에 따라 약정 실행 또는 온디맨드 실행당 비용이 발생합니다. 구체적인 가격은 [Workflow Automation 가격 책정 페이지][13]에서 확인할 수 있습니다.
- **범위**: 성공/실패 여부와 관계없이 모든 게시된 실행에 요금이 청구됩니다.
- **가시성**: 사용량 및 비용 내역은 [Plan & Usage][1]에서 확인할 수 있습니다.
- **포함된 자동화**: [Incident Management][9], [On-Call][10], [App Builder][11] 및 [Security][14]는 해당 제품의 이벤트로 트리거되는 실행을 무료로 무제한 제공합니다.

## 요금 모델 {#pricing-model}

### 워크플로 실행 정의 {#definition-of-workflow-execution}
워크플로 실행은 단계, 작업, 반복 또는 재시도 횟수와 관계없이 게시된 워크플로가 한 번 끝까지 실행되는 것을 의미합니다. 요금은 실행이 시작될 때 한 번 기록됩니다. 시작 전에 거부된 실행(예: 사양 유효성 검사 오류, 허용 제한 또는 워크플로가 비활성으로 표시된 경우 등)은 청구되지 않습니다. 실행은 다음을 통해 트리거될 수 있습니다.
- Datadog UI에서 수동 시작
- API 또는 프로그래밍 방식 트리거
- 이벤트 기반 트리거(모니터, 인시던트 등)
- 다른 워크플로에서 트리거된 워크플로
    - **참고**: 워크플로가 다른 워크플로를 트리거할 때 요금은 체인의 원래(루트) 트리거에 의해 결정됩니다. 루트 트리거가 유료 소스(예: 모니터 또는 API 호출)인 경우 체인의 모든 워크플로에 요금이 청구됩니다. 루트 트리거가 무료 소스(예: Incident Management, On-Call, App Builder 또는 Security)인 경우 깊이와 관계없이 전체 체인이 무료입니다.

게시되지 않은(테스트 또는 초안) 실행은 **청구되지 않습니다**.

<div class="alert alert-info">
실패한 실행도 청구 대상에서 제외되지 않습니다. 모든 게시된 실행은 성공 여부와 관계없이 성공적으로 시작된 후 청구됩니다. 여기에는 다음 실행이 포함됩니다.
<ul>
    <li> 오류로 인해 실패한 실행.
    <li> 중단되거나 취소된 실행.
    <li> 실행 도중 시간이 초과된 실행.
</ul>
</div>

### 청구 메트릭 {#billing-metrics}
Workflow Automation은 **실행당** 청구됩니다. 즉, 각 워크플로 실행이 청구 금액에 포함됩니다.

두 가지 청구 옵션은 약정 실행과 온디맨드 실행입니다. 약정 실행은 사전에 구매하며, 온디맨드 실행은 발생 시 청구됩니다. 선불 실행은 온디맨드 실행보다 비용이 저렴합니다.

### 사용량 추적 {#usage-tracking}
청구에 대한 가장 정확한 정보는 실행 사용량이 지속적으로 추적되는 [Datadog Plan & Usage 페이지][1]에서 확인할 수 있습니다. {{< ui >}}Products{{< /ui >}}에서 필터로 {{< ui >}}Workflow Runs{{< /ui >}}만 선택합니다. 여러 Datadog 조직이 있는 경우 {{< ui >}}Sub-Orgs{{< /ui >}}에서 해당 조직을 필터링할 수 있습니다. {{< ui >}}Usage Attribution{{< /ui >}} 탭에서 팀 또는 기타 태그별로 추가 필터링할 수도 있습니다.

청구 메트릭을 포함하지 않는 다른 사용량 추적 소스로는 [Workflow Automation API][7]와 [Workflows Overview 대시보드][2]가 있습니다. API를 통해 [특정 워크플로의 모든 인스턴스][12]와 같은 세부 정보를 볼 수 있습니다. Workflows Overview 대시보드는 청구 조건이 반영되기 전의 실행 메트릭을 기반으로 합니다. 또한 대시보드는 무료로 포함되는 자동화와 같은 복잡한 청구 조건을 반영하지 않습니다.

## 포함된 자동화 {#included-automations}
다음 제품의 이벤트로 자동 또는 수동 트리거되는 워크플로는 **무료**이며 해당 제품의 SKU 가격에 포함됩니다.
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]

즉, 자동화가 이러한 서비스 중 하나에서 시작되는 경우 해당 실행은 Workflow Automation 청구 금액에 **포함되지 않습니다**. 예를 들어 인시던트 생성, On-Call 인수인계 또는 보안 신호로 트리거되는 워크플로에는 비용이 발생하지 않습니다.

<div class="alert alert-info">
무료 보안 트리거 실행은 모든 Cloud SIEM 요금제를 포함한 모든 Datadog Security SKU 및 요금제에 적용됩니다. SKU가 아닌 실행을 시작하는 트리거가 요금 청구 방식을 결정합니다.
</div>

[1]: https://app.datadoghq.com/billing/usage?selected_cost_products=workflow_execution
[2]: https://app.datadoghq.com/dash/integration/30994/workflows-overview?fromUser=false&refresh_mode=sliding&from_ts=1760203373269&to_ts=1762885373269&live=true
[7]: /ko/api/latest/workflow-automation/
[8]: /ko/actions/workflows/
[9]: /ko/incident_response/incident_management/
[10]: /ko/incident_response/on-call/
[11]: /ko/actions/app_builder/
[12]: /ko/api/latest/workflow-automation/#list-workflow-instances
[13]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[14]: /ko/security/