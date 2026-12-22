---
description: 조직 연결을 확인하고 Kubernetes 클러스터를 등록하여 Bits Maintenance를 설정하세요.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: 설명서
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: 설명서
  text: Bits Maintenance 캠페인 및 계획
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: 설명서
  text: Bits Maintenance 업그레이드 지침 및 메모리
- link: /actions/private_actions/
  tag: 설명서
  text: Private Actions
- link: /containers/monitoring/
  tag: 설명서
  text: Container Monitoring
title: Bits Maintenance 설정
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Bits Maintenance는 현재 미리 보기 상태입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

[Bits Maintenance][1]를 설정하려면 조직의 연결을 확인하고 클러스터를 등록하세요. 또한 특정 업그레이드 지침을 정의하고, 운영 프로필을 생성하며, 롤아웃 순서를 설정하여 업그레이드 실행 방식을 제어할 수 있습니다. 추가 기능은 [고급 구성](#advanced-configuration-optional)을 참조하세요.

## 전제 조건 {#prerequisites}

Bits Maintenance 설정을 시작하기 전에 다음 필수 구성 요소가 충족되었는지 확인하세요.

- [Container Monitoring][2]이 활성화되어 있어야 합니다.
- Bits Maintenance에 등록하려는 각 클러스터에서 다음을 수행합니다.
    - Datadog Agent가 설치되어 있어야 합니다.
    - [Kubernetes Explorer][6]가 활성화되어 있어야 합니다.

## 1단계: 조직 설정 연결 확인 {#step-1-verify-organization-setup-connections}

1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Organization Setup{{< /ui >}}로 이동하세요.
1. [{{< ui >}}Source code integration{{< /ui>}}][7] 및 [{{< ui >}}Bits Code{{< /ui>}}][8] 연결이 올바르게 구성되었는지 확인하세요.

## 2단계: 클러스터 등록 {#step-2-enroll-clusters}

Bits Maintenance를 사용하려면 Datadog에 이미 온보딩한 클러스터를 등록해야 합니다.

클러스터를 등록하려면:
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Cluster Enrollment{{< /ui>}}로 이동하세요.
1. 클러스터 목록에서 등록하려는 각 클러스터 옆의 확인란을 클릭합니다.
1. {{< ui >}}Enroll Selected{{< /ui>}}를 클릭합니다.

클러스터를 등록하면 Bits Maintenance가 해당 클러스터를 스캔하여 지원되는 소프트웨어 프로젝트의 설치를 식별합니다. Bits는 정기적으로 등록된 클러스터를 다시 스캔하여 소프트웨어 인벤토리를 파악합니다. 수동으로 재스캔을 트리거할 수도 있습니다.

## 3단계(권장): 업그레이드 지침 생성 {#step-3-recommended-create-upgrade-instructions}

업그레이드 지침은 Bits Maintenance가 조직의 기존 방식대로 작동하도록 합니다. 업그레이드 지침 및 메모리 페이지의 [업그레이드 지침 추가][15]에 나온 단계를 따르세요.

## 4단계(권장): 운영 프로필 생성 {#step-4-recommended-create-an-operational-profile}

운영 프로필은 사용자의 승인 없이 Bits Maintenance가 [계획][3]을 실행할 수 있는지 여부를 결정합니다. 운영 프로필이 정의되어 있지 않으면 Bits가 계획을 실행하기 전에 사용자가 각 계획을 승인해야 합니다.

운영 프로필을 생성하려면:
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Operational Profile{{< /ui>}}로 이동하세요.
1. {{< ui >}}Configure Profile{{< /ui>}}를 클릭합니다.
1. {{< ui >}}Labels{{< /ui>}} 및 {{< ui >}}Rules{{< /ui>}} 구성 항목을 포함하여 양식을 작성합니다.
1. {{< ui >}}Save Changes{{< /ui>}}를 클릭합니다.

## 5단계(선택 사항): 롤아웃 순서 생성 {#step-5-optional-create-a-rollout-order}

롤아웃 순서는 [프로젝트 캠페인][4]이 클러스터 전체에 업그레이드를 배포하는 순서를 정의합니다. 하나의 롤아웃 순서를 기본값으로 설정할 수 있습니다.

롤아웃 순서를 생성하려면:
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Rollout Order{{< /ui>}}로 이동합니다.
1. {{< ui >}}Create New Rollout Order{{< /ui>}}를 클릭합니다.
1. {{< ui >}}Name{{< /ui>}} 필드에 롤아웃 순서의 이름을 입력합니다.
1. {{< ui >}}Group by tag{{< /ui>}} 필드에서 클러스터 태그를 선택합니다.
    - 해당 태그 값이 채워집니다.
1. 값을 드래그하여 원하는 클러스터 롤아웃 순서를 설정합니다.
    - {{< ui >}}Cluster assignment preview{{< /ui>}}에는 이 롤아웃 순서를 사용하여 클러스터가 배포되는 순서가 표시됩니다.
1. {{< ui >}}Save Rollout Order{{< /ui>}}를 클릭합니다.

롤아웃 순서를 생성한 후 [프로젝트 캠페인 구성][5] 시 이를 선택할 수 있습니다. 캠페인을 구성하는 동안에도 롤아웃 순서를 생성할 수 있습니다.

## 고급 구성(선택 사항) {#advanced-configuration-optional}

Bits Maintenance는 Private Action Runner(PAR) 없이도 작동합니다. Bits Maintenance가 클러스터의 사용자 지정 리소스를 읽도록 하려면 PAR을 설정하여 업그레이드 중 사용자 지정 리소스 정의(CRD)의 호환성 문제와 호환성을 깨뜨리는 변경 사항을 파악하는 데 도움을 주세요.

Bits Maintenance를 위한 PAR을 설정하려면 다음 섹션을 순서대로 완료하세요.

### Remote Configuration 활성화 {#enable-remote-configuration}

조직에 대해 [{{< ui >}}Remote Configuration{{< /ui>}}][9] 사용을 설정합니다.

### Agent의 API 키에서 PAR 활성화 {#enable-par-on-the-agents-api-key}

새 PAR의 경우 [소유자 없는 등록][10]을 사용하세요. Agent의 API 키에서 **Private Action Runner** 기능을 활성화합니다.

### Agent 권한 구성{#configure-agent-permissions}

PAR은 클러스터의 사용자 지정 개체 및 CRD에 액세스하기 위해 읽기 전용 권한이 필요합니다.

[Helm][11] 또는 [Datadog Operator][12] 지침을 사용하여 Cluster Agent에서 러너를 설정합니다. 러너의 허용 목록에 다음 작업을 추가합니다. 이미 사용 중인 작업은 그대로 유지하세요.

- **Helm**: `values.yaml`에서 `clusterAgent.privateActionRunner.actionsAllowlist`를 편집합니다.
- **Datadog Operator**: `DatadogAgent` 매니페스트의 `cluster-agent.datadoghq.com/private-action-runner-configdata` 주석에서 `private_action_runner.actions_allowlist`를 편집합니다.

```yaml
- com.datadoghq.kubernetes.apiextensions.getCustomResourceDefinition
- com.datadoghq.kubernetes.apiextensions.listCustomResourceDefinition
- com.datadoghq.kubernetes.customresources.getCustomObject
- com.datadoghq.kubernetes.customresources.listCustomObject
- com.datadoghq.kubernetes.customresources.getClusterCustomObject
- com.datadoghq.kubernetes.customresources.listClusterCustomObject
```

러너를 사용하는 각 클러스터에 [업데이트된 구성 적용][13]을 수행합니다.

### 기존 소유 PAR 수정{#modify-an-existing-owned-par}

기존에 소유한 러너가 있는 경우, Bits Maintenance에 클러스터 연결에 대한 액세스 권한을 부여하세요. 소유자가 없는 러너는 대신 [Execution Policies][14]를 사용하므로 이 섹션은 건너뛰어도 됩니다.

Bits Maintenance에 등록하려는 각 클러스터에 대해 다음을 수행합니다:

1. {{< ui >}}Actions{{< /ui>}} > {{< ui >}}Actions Catalog{{< /ui>}} > {{< ui >}}Connections{{< /ui>}}로 이동하세요.
1. 클러스터 행 위에 마우스를 올린 다음 {{< ui >}}Edit{{< /ui>}}를 클릭합니다.
1. {{< ui >}}Access{{< /ui>}} 내에서 {{< ui >}}Edit Access{{< /ui>}}를 클릭합니다.
1. {{< ui >}}Organization Access{{< /ui>}} 아래에서 현재 Datadog 조직을 {{< ui >}}Editor{{< /ui>}}로 추가합니다.
1. {{< ui >}}Save{{< /ui>}}를 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_maintenance/
[2]: /ko/containers/monitoring/
[3]: /ko/bits_ai/bits_maintenance/campaigns_plans/#plans
[4]: /ko/bits_ai/bits_maintenance/campaigns_plans/#project-campaigns-vs-cluster-campaigns
[5]: /ko/bits_ai/bits_maintenance/campaigns_plans/#create-a-campaign
[6]: /ko/containers/monitoring/kubernetes_explorer/#enable-kubernetes-explorer
[7]: /ko/source_code/source-code-management/
[8]: /ko/bits_ai/bits_code/setup/
[9]: /ko/remote_configuration/#enable-remote-configuration
[10]: /ko/actions/private_actions/enroll_runner/#ownerless-runners
[11]: /ko/actions/private_actions/set_up_agent_based/?tab=kuberneteshelm#manual-installation
[12]: /ko/actions/private_actions/set_up_agent_based/?tab=kubernetesoperator#manual-installation
[13]: /ko/actions/private_actions/set_up_agent_based/#change-the-allowlist
[14]: /ko/actions/execution_policies/
[15]: /ko/bits_ai/bits_maintenance/instructions_memories/#add-upgrade-instructions