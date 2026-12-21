---
description: Bits Maintenance가 캠페인과 플랜을 사용하여 Kubernetes 클러스터 전반에 오픈 소스 소프트웨어 업그레이드를
  순서가 정해진 스테이지를 거쳐 배포하는 방법을 알아보세요.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: 설명서
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: 설명서
  text: Bits Maintenance 설정
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: 설명서
  text: Bits Maintenance 업그레이드 지침 및 기억 사항
- link: /containers/monitoring/
  tag: 설명서
  text: Container Monitoring
title: 캠페인 및 플랜
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Bits Maintenance는 미리 보기 상태입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

[Bits Maintenance][1]는 업그레이드를 캠페인과 플랜으로 구성합니다. [캠페인](#campaigns)은 스테이지별로 업그레이드를 수행합니다. 각 스테이지에는 소프트웨어 프로젝트의 하나 이상의 [설치](#installations)가 포함되며, 각 설치에는 고유한 [플랜](#plans)이 있습니다. 플랜은 팀의 [업그레이드 지침][7]을 사용하며, Bits가 해당 설치를 업그레이드하기 위해 수행하는 단계를 나열합니다.

## 캠페인 {#campaigns}

Bits Maintenance는 캠페인을 생성하여 순서가 정해진 스테이지를 거쳐 전체 운영 환경에 소프트웨어 프로젝트의 여러 [설치](#installations)를 배포하도록 조정합니다.

캠페인은 여러 클러스터에 걸쳐 하나의 소프트웨어 프로젝트를 업그레이드하거나, 하나의 클러스터에서 여러 소프트웨어 프로젝트를 업그레이드할 수 있습니다.

{{< img src="bits_ai/maintenance/campaigns.png" alt="Argo CD, cert-manager, ExternalDNS에 대한 권장 업그레이드와 Bits 활동 및 스테이지 진행 상황이 포함된 활성 캠페인 목록을 보여주는 Bits Maintenance Campaigns 페이지" style="width:100%;" >}}

### 설치 {#installations}

설치는 Kubernetes 클러스터에 배포된 지원되는 소프트웨어 프로젝트의 인스턴스 하나를 의미합니다. Bits Maintenance는 해당 인스턴스를 구성하는 워크로드를 함께 추적합니다. 예를 들어, 하나의 `cert-manager` Helm 릴리스로 배포된 컨트롤러, 웹훅, 인증 기관(CA) 인젝터는 하나의 설치로 간주됩니다.

### 프로젝트 캠페인 대 클러스터 캠페인 {#project-campaigns-vs-cluster-campaigns}

캠페인에는 프로젝트 캠페인과 클러스터 캠페인이라는 두 가지 유형이 있습니다. 각 유형은 캠페인의 시작 지점을 나타냅니다.

- **프로젝트 캠페인**: 소프트웨어 프로젝트를 선택하여 시작하고 모든 클러스터 또는 선택한 클러스터에서 해당 설치를 업그레이드합니다.
    - 프로젝트 캠페인은 [롤아웃 순서][3]를 정의할 수 있습니다(예: 개발 클러스터 먼저, 그다음 스테이징, 그다음 프로덕션).
- **클러스터 캠페인**: 클러스터를 선택하여 시작하고 해당 클러스터의 모든 소프트웨어 프로젝트 또는 선택한 소프트웨어 프로젝트를 업그레이드합니다.

### 캠페인 생성 {#create-a-campaign}

Datadog에서 캠페인을 생성하려면 다음을 수행합니다.
1. [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Campaigns{{< /ui >}}][5]로 이동합니다.
1. {{< ui >}}Create Campaign{{< /ui>}}를 클릭합니다.
1. [캠페인 유형](#project-campaigns-vs-cluster-campaigns)으로 {{< ui >}}Project{{< /ui>}} 또는 {{< ui >}}Cluster{{< /ui>}}를 선택합니다.
1. 필수 필드를 입력한 다음 {{< ui >}}Create Campaign{{< /ui>}}를 클릭합니다.

## 플랜 {#plans}

플랜은 소프트웨어 프로젝트의 [설치](#installations) 하나에 대한 업그레이드를 설명합니다. 각 플랜에는 여러 단계가 있습니다. 일반적인 플랜 단계에는 사전 검사, soak, 풀 요청 병합 게이트, 사후 검사가 포함됩니다. Bits는 플랜을 빌드할 때 [업그레이드 지침][7]을 사용하여 조직의 특정 작업 방식에 맞게 조정합니다.

[운영 프로필][4]은 Bits가 플랜을 실행하기 전에 승인이 필요한지 여부를 결정합니다.

대화형 워크플로 다이어그램에서 플랜 단계를 볼 수 있습니다.

{{< img src="bits_ai/maintenance/plan_steps.png" alt="AWS Load Balancer Controller를 2.17.1에서 3.4.3으로 업그레이드하는 Bits Maintenance 플랜의 Steps 탭에 표시된 사전 검사, 코드형 인프라(IaC) 풀 요청, 병합 게이트 및 soak 단계의 워크플로 다이어그램" style="width:100%;" >}}

플랜이 승인을 대기하는 동안 [사용자 지정 단계](#custom-steps)를 추가하고 사전 검사 및 사후 검사를 제외한 모든 단계를 제거할 수 있습니다.

### 사용자 지정 단계 {#custom-steps}

사용자 지정 단계의 유형은 다음과 같습니다.
- **사람**: 플랜이 계속되기 전에 사람이 작업을 수행해야 합니다.
- **워크플로**: [Datadog Workflow][2]를 실행하고 완료될 때까지 기다린 후 플랜을 계속합니다.

Datadog은 사용자가 만든 각 사용자 지정 단계를 저장하므로 다른 플랜에서 재사용할 수 있습니다.

플랜에 사용자 지정 단계를 추가하려면 다음을 수행합니다.
1. [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Plans{{< /ui>}}][6]로 이동합니다.
1. 승인을 기다리는 플랜을 선택합니다.
1. {{< ui >}}Revise Plan{{< /ui>}}를 클릭합니다.
1. 대화형 워크플로 다이어그램에서 화살표 위로 마우스를 가져간 다음 {{< ui >}}Insert custom step{{< /ui>}}을 클릭합니다.
1. 팀에서 이미 만든 사용자 지정 단계를 추가하거나 새 단계를 만듭니다.
    - 기존 사용자 지정 단계를 추가하려면 해당 단계를 선택한 다음 {{< ui >}}Add Step{{< /ui>}}를 클릭합니다.
    - 사용자 지정 단계를 만들려면 다음을 수행합니다.
        1. {{< ui >}}Create Custom Step{{< /ui>}}를 클릭합니다.
        1. {{< ui >}}Human{{< /ui>}} 또는 {{< ui >}}Workflow{{< /ui>}}를 선택한 다음 필드를 채웁니다.
        1. {{< ui >}}Create and Add Step{{< /ui>}}를 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_maintenance/
[2]: /ko/actions/workflows/
[3]: /ko/bits_ai/bits_maintenance/setup/#step-5-optional-create-a-rollout-order
[4]: /ko/bits_ai/bits_maintenance/setup/#step-4-recommended-create-an-operational-profile
[5]: https://app.datadoghq.com/bits-ai/maintenance/campaigns
[6]: https://app.datadoghq.com/bits-ai/maintenance/plans
[7]: /ko/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions