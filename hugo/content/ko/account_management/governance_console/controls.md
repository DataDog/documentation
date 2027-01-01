---
description: Governance Console 컨트롤을 사용하여 Datadog 환경 전반에서 일관된 구성 및 조직 모범 사례를 적용하는
  방법.
further_reading:
- link: https://www.datadoghq.com/blog/governance-console/
  tag: 블로그
  text: Datadog Governance Console을 통한 관측 가능성 관리 중앙 집중화
title: 제어
---
## 개요 {#overview}
Governance Console 컨트롤은 조직 표준을 감사하고 적용합니다. 이러한 컨트롤을 사용하여 사용하지 않는 API 키 관리나 태깅 표준 적용과 같이 일반적으로 수동 작업이 필요한 위생 및 품질 작업을 자동화할 수 있습니다.

## 컨트롤 사용{#using-controls}

1. Governance Console [Controls][1] 페이지에서 컨트롤을 선택합니다. 
2. {{< ui >}}Configure detection{{< /ui >}}.

   {{< ui >}}Scope detections{{< /ui >}}에서 컨트롤의 동작을 정의할 매개변수를 입력합니다. Datadog의 기본값은 모범 사례를 기반으로 하지만, 각 매개변수의 값을 조정하여 조직의 표준을 완화하거나 강화할 수 있습니다.

   <div class="alert alert-info">여러 Datadog 하위 조직을 사용하는 경우, 컨트롤의 동작과 적용 범위는 조직별로 정의되며 여러 조직에 걸쳐 적용되지 않습니다.</div>

   구성을 확인하려면 {{< ui >}}Manual Mitigation{{< /ui >}} 탭을 사용하여 이 컨트롤이 무엇을 감지하고 있는지 확인합니다.

   컨트롤이 예상보다 적은 자산을 감지하는 경우, 기록된 사용량이 없는 자산을 제외하는지 확인합니다. 기본적으로 {{< ui >}}Unused API Keys{{< /ui >}} 및 {{< ui >}}Unused Application Keys{{< /ui >}} 컨트롤은 사용 기록이 없는 키를 건너뜁니다. {{< ui >}}Unused Dashboards{{< /ui >}} 컨트롤은 조회 기록이 없는 대시보드도 건너뜁니다. 이러한 자산을 포함하려면 {{< ui >}}Include Keys Without Usage History{{< /ui >}} 또는 {{< ui >}}Include Dashboards Without View History{{< /ui >}} 값을 {{< ui >}}True{{< /ui >}}로 설정합니다. 그러면 컨트롤은 자산이 생성된 후 비활성 임계값에 해당하는 기간이 지나도 사용 기록이 없으면 해당 자산을 감지 대상으로 표시합니다.

3. {{< ui >}}Configure notifications{{< /ui >}}.
   
   {{< ui >}}Notify users{{< /ui >}}에서 알림 수신자와 빈도를 선택합니다. 알림 이메일에는 식별되었지만 아직 해결되지 않은 컨트롤 감지 결과가 요약되어 있으며, 이를 검토하고 해결할 수 있는 Governance Console 컨트롤 링크가 포함됩니다.
   


4. {{< ui >}}Configure automatic enforcement{{< /ui >}}.

   {{< ui >}}Enforce control{{< /ui >}}이 비활성화되면 컨트롤에 수동 완화 조치가 필요합니다. {{< ui >}}Enforce control{{< /ui >}}을 켜면 자동 적용 작업이 활성화됩니다. 자동화를 통해 관리자는 각 변경 사항을 수동으로 검토하고 적용할 필요 없이 정리 작업을 자동화할 수 있습니다.

   {{< ui >}}Select automated mitigation{{< /ui >}}에 대해 완화 조치를 선택합니다. {{< ui >}}Manual{{< /ui >}}(기본값)을 선택하면 컨트롤이 규정을 준수하지 않는 자산을 감지하며, 이러한 감지 결과를 바탕으로 수동으로 조치를 취할 수 있습니다. [수동 완화 조치](#manual-mitigation)를 참조하세요.

   {{< ui >}}Workflow{{< /ui >}}를 선택하는 경우, 컨트롤이 규정을 준수하지 않는 자산을 탐지할 때 실행할 기존 Datadog Workflow를 검색하여 선택합니다. [워크플로 완화 조치](#workflow-mitigation)를 참조하세요.

   워크플로를 선택한 후 {{< ui >}}Edit{{< /ui >}}를 사용하여 전체 워크플로를 보거나 편집하고, {{< ui >}}Change Associated Workflow{{< /ui >}}을 사용하여 다른 워크플로를 선택합니다.

   완화 조치를 지연하려면 {{< ui >}}Remediation Delay{{< /ui >}} 아래에 일수를 입력합니다. 수정 조치를 최대 1주일까지 지연할 수 있습니다. 이는 자동 강제 조치가 발생하기 전에 관리자가 추가 조치를 취할 수 있는 시간을 더 제공합니다.

## 수동 완화 조치 {#manual-mitigation}

{{< ui >}}Manual Mitigation{{< /ui >}} 탭을 사용하여 모든 탐지 결과를 확인합니다. 

{{< img src="account_management/governance_console/manual-mitigation-2.png" alt="검색 가능한 탐지 결과 목록을 보여주는 Manual Mitigation 탭입니다. 각 탐지 결과에는 Delay mitigation, Ignore detection, Mitigate now의 세 가지 옵션이 있습니다." style="width:100%;" >}}

각 탐지 결과에 마우스를 올려 옵션을 확인합니다.
- {{< ui >}}Delay mitigation{{< /ui >}}: 이 자산에 대한 완화 조치를 최대 1주일까지 지연합니다. 이는 자동화된 강제 조치가 실행되기 전에 관리자나 소유자가 추가 조치를 취할 수 있는 시간을 더 제공합니다.
- {{< ui >}}Ignore detection{{< /ui >}}: 이 탐지 결과를 무시하고 완화 조치 고려 대상에서 제외합니다.
- {{< ui >}}Mitigate now{{< /ui >}}: 규정을 준수하지 않는 자산에는 컨트롤의 구성에 따라 완화 조치가 적용됩니다. 이 작업은 한 번만 적용되며, 새로 들어오는 탐지 결과에는 적용되지 않습니다. 완화 조치를 수행하려면 해당 자산을 수정할 수 있는 권한이 필요합니다. 컨트롤에 워크플로 완화 조치가 구성된 경우, 즉시 완화 조치를 적용하는 대신 확인 화면이 열립니다. [워크플로 완화 조치](#workflow-mitigation)를 참조하세요.

## 워크플로 완화 조치 {#workflow-mitigation}

{{< ui >}}Workflow{{< /ui >}}를 완화 유형으로 사용하여 컨트롤을 기존 Datadog Workflow에 연결합니다. Datadog의 내장 자동화 작업에 의존하는 대신, 컨트롤이 규정을 준수하지 않는 자산을 탐지할 때 자체 수정 워크플로를 트리거할 수 있습니다.

컨트롤에 워크플로가 구성된 경우 {{< ui >}}Enforce control{{< /ui >}}가 활성화되어 있으면 워크플로가 자동으로 실행됩니다. {{< ui >}}Manual Mitigation{{< /ui >}} 탭에서 온디맨드로 워크플로를 실행할 수도 있습니다.

워크플로 완화 조치를 수동으로 실행하려면 다음 단계를 따릅니다.

1. {{< ui >}}Manual Mitigation{{< /ui >}} 탭에서 하나 이상의 탐지 항목을 선택합니다.
2. {{< ui >}}Mitigate now{{< /ui >}}을 클릭합니다.
3. 선택한 탐지 항목과 실행될 워크플로가 표시되는 확인 화면을 검토합니다.
4. 텍스트 상자에 `Mitigate Detections`을 입력한 다음 {{< ui >}}Mitigate Detections{{< /ui >}}을 클릭하여 선택한 탐지 항목에 대해 워크플로를 실행합니다.

워크플로 실행 상태는 {{< ui >}}Manual Mitigation{{< /ui >}} 탭의 각 탐지 항목 옆에 표시됩니다.

## 사용 가능한 모든 컨트롤 {#all-available-controls}

컨트롤은 Security, 비용 최적화, 데이터 위생과 같은 사용 목적별로 구성됩니다.

{{% collapse-content title="Security" level="h3" expanded=false id="security" %}}

Security 컨트롤은 Datadog 계정에서 Security 인시던트의 위험을 증가시킬 수 있는 구성을 탐지하고 수정합니다.

{{< account_management/governance_controls usage_concern="Security" >}}
{{% /collapse-content %}}

{{% collapse-content title="비용 최적화" level="h3" expanded=false id="cost-optimization" %}}

비용 최적화 컨트롤은 가치가 낮은 사용량에 대한 지출을 증가시킬 수 있는 구성을 탐지하고 수정합니다.

{{< account_management/governance_controls usage_concern="Cost Optimization" >}}
{{% /collapse-content %}}

{{% collapse-content title="데이터 위생" level="h3" expanded=false id="data-hygiene" %}}

데이터 위생 컨트롤은 품질이 낮거나 소유권이 불분명한 자산의 증가로 이어질 수 있는 구성을 탐지하고 수정합니다.

{{< account_management/governance_controls usage_concern="Data Hygiene" >}}
{{% /collapse-content %}}

[1]: https://app.datadoghq.com/governance/controls

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}