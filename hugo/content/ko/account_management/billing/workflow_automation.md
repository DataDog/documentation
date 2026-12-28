---
title: Workflow Automation
---
## 가격 책정 모델 {#pricing-model}

Datadog [Workflow Automation][8]은 실행당 요금이 청구됩니다. 실행은 포함된 단계, 작업, 반복 또는 재시도 횟수와 관계없이 게시된 워크플로를 한 번 완전히 통과하는 것을 의미합니다. Datadog UI에서 수동으로, API를 사용하여 프로그래밍 방식으로, 또는 이벤트 기반 트리거를 사용하여 자동으로 실행을 트리거할 수 있습니다.

Workflow Automation 요금은 실행이 시작될 때 한 번 기록됩니다. 시작된 모든 게시된 실행은 성공 여부와 관계없이 요금이 청구됩니다. 청구되지 않는 실행에 대한 자세한 내용은 [청구에서 제외되는 워크플로 실행](#workflow-runs-exempt-from-billing) 섹션을 참조하세요.

### 약정 및 온디맨드 실행 {#committed-and-on-demand-runs}
청구 플랜에 따라 약정 실행 또는 온디맨드 실행당 요금이 청구됩니다. 약정 실행은 사전에 구매하며, 발생 시 청구되는 온디맨드 실행보다 비용이 저렴합니다. 가격 정보는 [Workflow Automation 가격 책정 페이지][13]를 참조하세요.

### 청구에서 제외되는 워크플로 실행 {#workflow-runs-exempt-from-billing}

다음 실행은 청구되지 않습니다.
* 게시되지 않은(테스트 또는 초안) 워크플로의 실행.
* 시작되기 전에 거부된 실행. 예를 들어, 사양 유효성 검사 오류, 허용 제한 또는 비활성 워크플로로 인해 실행이 거부될 수 있습니다.
* SKU 가격 책정에 Workflow Automation이 포함된 제품에 의해 트리거된 실행. [포함된 자동화](#included-automations) 섹션을 참조하세요.

<div class="alert alert-info">
실패한 실행은 청구에서 제외되지 않습니다. 여기에는 다음이 포함됩니다.
<ul>
    <li> 오류로 인해 실패합니다.
    <li> 중단되거나 취소됩니다.
    <li> 실행 도중 시간이 초과됩니다.
</ul>
</div>

### 포함된 자동화 {#included-automations}
다음 제품의 이벤트에 의해 자동 또는 수동으로 트리거되는 워크플로는 무료이며 각 SKU 요금에 포함됩니다.
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]
  <div class="alert alert-info">
  Security 트리거 실행은 모든 Datadog Security SKU 및 요금제(모든 Cloud SIEM 요금제 포함)에 무료로 적용됩니다. SKU가 아니라 실행을 시작하는 트리거에 따라 청구 방식이 결정됩니다.
  </div>

자동화가 이러한 제품 중 하나에서 시작되는 경우, 해당 실행은 Workflow Automation 청구 대상에 포함되지 않습니다. 예를 들어, 인시던트 생성, On-Call 인수인계 또는 Security 신호에 의해 트리거된 워크플로에는 비용이 발생하지 않습니다.

### 다른 워크플로에서 트리거된 워크플로 {#workflows-triggered-from-other-workflows}
워크플로가 다른 워크플로를 트리거할 때, 청구는 체인의 원래(루트) 트리거에 의해 결정됩니다. 루트 트리거가 유료 소스(예: 모니터 또는 API 호출)인 경우, 체인의 모든 워크플로가 청구됩니다. 루트 트리거가 무료 소스(예: Incident Management, On-Call, App Builder 또는 Security)인 경우, 깊이에 관계없이 전체 체인이 무료입니다.

### Run Agent 단계가 포함된 워크플로 {#workflows-with-a-run-agent-step}
[**Run Agent**][15] 단계는 워크플로 실행 청구 방식에 영향을 주지 않습니다. 다른 워크플로 실행과 마찬가지로, 트리거에 따라 실행이 유료인지 무료인지 결정됩니다. 별도로, Agent는 [포함된 자동화](#included-automations) 섹션에 따라 무료인 워크플로를 포함해 해당 단계가 실행될 때마다 [AI Credits][16]을 소비합니다.

## 사용량 추적 {#usage-tracking}
[Plan & Usage][1] 페이지는 실행 사용량을 지속적으로 추적하고 청구 규칙을 적용하므로, 해당 페이지의 사용량 및 비용 내역은 청구서 내용을 반영합니다.

Workflow Automation 사용량은 다음과 같이 확인합니다.
1. [Plan & Usage][1]로 이동합니다.
1. {{< ui >}}Products{{< /ui >}} 아래에서 필터에 {{< ui >}}Workflow Runs{{< /ui >}}만 선택합니다.

   여러 Datadog 조직이 있는 경우 {{< ui >}}Sub-Orgs{{< /ui >}}에서 해당 조직을 필터링할 수 있습니다. {{< ui >}}Usage Attribution{{< /ui >}} 탭에서 팀 또는 기타 태그별로 추가 필터링할 수도 있습니다.

다음 소스는 실행 활동을 보여주지만 청구 내역은 반영하지 않습니다.
* [Workflow Automation API][7]: [특정 워크플로의 모든 인스턴스][12]와 같은 세부 정보를 제공합니다.
* [Workflows Overview 대시보드][2]: 청구 규칙이 적용되기 전의 실행 메트릭을 보여줍니다. 예를 들어, 청구되지 않는 [포함된 자동화](#included-automations) 섹션에 나열된 자동화의 실행 횟수도 집계하므로, 총계가 실제 청구된 사용량보다 높을 수 있습니다.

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
[15]: /ko/actions/agents/#agent-orchestration
[16]: /ko/account_management/billing/ai_credits/