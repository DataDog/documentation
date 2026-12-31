---
aliases:
- /ko/actions/private_actions/execution_policies/
description: 프라이빗 액션, Slack 액션, AWS 액션 및 Azure 액션에 대한 실행 정책을 사용하여 누가 어떤 액션을 어디에서 실행할
  수 있는지 제어하세요.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: 설명서
  text: Private Actions 개요
- link: /actions/private_actions/authorize_private_actions/
  tag: 설명서
  text: 프라이빗 액션 권한 부여
- link: /actions/connections/
  tag: 설명서
  text: 연결
- link: /actions/connections/integration/
  tag: 설명서
  text: 통합 연결
title: 실행 정책
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies는 귀하의 <a href="/getting_started/site">Datadog 사이트</a>에서 지원되지 않습니다({{< region-param key="dd_site_name" >}})에서 지원되지 않습니다.</div>
{{< /site-region >}}

## 개요 {#overview}

실행 정책을 통해 누가 어떤 액션을 어디에서 실행할 수 있는지 제어할 수 있습니다. 각 실행 정책은 액션 집합에 대한 단일 허용/거부 규칙과 규칙이 적용되는 대상으로 구성됩니다. 실행 정책은 자격 증명을 저장하지 않습니다. 실행 정책은 인증이 아닌 권한 부여를 제어합니다.

실행 정책은 다음 유형의 액션에 대한 권한을 부여합니다.

프라이빗 액션
: Datadog Agent 내부의 [프라이빗 액션 러너][1]에서 실행되는 액션입니다. 정책은 Agent 태그로 선택하는 Agent를 대상으로 합니다. 실행 정책은 *ownerless*로 등록된 러너에만 적용됩니다. 소유자가 없는 러너는 특정 사용자에게 연결되지 않고, Private Action Runner 기능이 있는 API 키로 등록됩니다. [등록 및 소유권][2]을 참조하세요.

Slack 액션
: Datadog 클라우드에서 실행되는 Slack 액션입니다. 정책은 Slack 워크스페이스 및 비공개 채널을 대상으로 합니다. 공개 채널에는 정책이 필요하지 않습니다.

AWS 액션
: AWS 통합 연결을 사용하여 Datadog 클라우드에서 실행되는 AWS 액션(읽기 및 쓰기)입니다. 정책은 AWS 통합 계정을 대상으로 하며, 선택적으로 AWS 리전 필터링을 사용할 수 있습니다. AWS는 실행 정책과 함께 AWS 통합의 기본 IAM 역할을 적용합니다. Integration Connections 페이지의 [AWS integration connections][10] 섹션을 참조하세요.

Azure 액션
: Public Azure의 Azure 통합 연결을 사용하여 Datadog 클라우드에서 실행되는 Azure 액션(읽기 및 쓰기)입니다. 정책은 Datadog Azure 통합에 구성된 Azure App Registration을 대상으로 하며, 선택적으로 Azure 구독 필터링을 사용할 수 있습니다. Azure는 실행 정책과 함께 App Registration의 Azure RBAC 역할 및 Microsoft Entra ID 권한을 적용합니다. Integration Connections 페이지의 [Azure integration connections][11] 섹션을 참조하세요.

실행 정책은 다음과 같은 두 가지 주요 이점을 제공합니다.

- **대규모 액세스 관리**: 러너에 연결을 연결하는 방식에서는 각 프라이빗 액션 러너에 통합당 하나의 [연결][3]을 생성합니다. 이 방식은 대규모 환경에서 관리하기가 어렵습니다. 실행 정책은 한 번에 여러 대상에 대한 액세스를 제어합니다. 단일 정책에 여러 개의 대상을 명시할 수 있으므로, 동일한 규칙을 중복 없이 여러 팀이나 환경에 적용할 수 있습니다.
- **세밀한 제어**: 특정 액션 또는 액션 집합을 허용하거나 거부하세요. 정책을 Kubernetes 네임스페이스, Slack 채널, AWS 리전 또는 Azure 구독과 같은 특정 대상으로 제한하세요.

## 전제 조건 {#prerequisites}

- **Execution Groups Write** (`execution_groups_write`) 권한. [권한](#permissions) 섹션을 참조하세요.
- 프라이빗 액션의 경우: Datadog Agent에서 실행되며 ownerless로 등록된 프라이빗 액션 러너.
- Slack 액션의 경우: Slack 워크스페이스에 설치된 [Slack 통합][4].
- AWS 액션의 경우: [Role Delegation][13]으로 구성된 활성 [Datadog AWS 통합][12] (IAM 액세스 키는 지원되지 않음).
- Azure 액션의 경우: Public Azure의 App Registration이 있는 활성 [Datadog Azure 통합][14] (Azure Government 및 소버린 클라우드는 지원되지 않음).

## 권한 {#permissions}

실행 정책을 생성, 업데이트 및 삭제하려면 **Execution Groups Write** (`execution_groups_write`) 권한이 필요합니다. 실행 정책을 보려면 **Execution Groups Read** (`execution_groups_read`) 권한이 필요합니다.

- 기본 **Datadog Admin** 역할에는 **Execution Groups Write** (`execution_groups_write`)가 포함되며, 모든 기본 관리형 역할에는 **Execution Groups Read** (`execution_groups_read`)가 포함됩니다.
- 다른 사용자에게 **Execution Groups Write** 권한을 부여하려면 [사용자 지정 역할][5]에 해당 권한을 추가하고 실행 정책을 관리하는 사용자나 팀에 해당 역할을 할당하세요.

이러한 권한은 실행 정책을 관리할 수 있는 사용자를 제어합니다. 특정 실행 정책을 사용할 수 있는 사용자를 제어하려면 [액세스](#access) 섹션을 참조하세요. AWS 및 Azure 액션의 경우, 통합 구성 권한(**AWS Configuration Read**, **AWS Configuration Edit**, **AWS Configurations Manage**, **Azure Configuration Read**, **Azure Configuration Edit**, **Azure Configurations Manage**)은 Datadog에서 통합 구성을 보거나 수정할 수 있는 사용자만 제어하며, 액션을 실행할 수 있는 사용자는 제어하지 않습니다.

## 정책 구조 {#policy-structure}

실행 정책은 다음 구성 요소로 이루어진 단일 허용 또는 거부 규칙입니다.

효과
: **Allow** 또는 **Deny**. 새 정책은 기본적으로 **Allow**로 설정됩니다.

액션
: 단일 통합에서 정책이 적용되는 액션입니다. 특정 액션을 선택하거나, 전체 번들을 선택하거나, 모든 액션 또는 모든 읽기 전용 액션을 포함하는 선택기를 사용할 수 있습니다.

대상
: 정책이 적용되는 대상입니다. 대상은 액션 유형에 따라 다릅니다. [대상](#targets) 섹션을 참조하세요.

액세스
: 정책을 보고 편집할 수 있는 사람과 정책이 적용되는 대상입니다. [액세스](#access) 섹션을 참조하세요.

### 대상 {#targets}

대상은 실행 정책이 적용되는 위치를 지정합니다. 정책에서 두 가지 이상의 대상을 정의할 수 있으므로, 정책 중복 없이 동일한 규칙을 여러 리소스 세트에 적용할 수 있습니다.

{{% collapse-content title="프라이빗 액션: Agent" level="h4" id="targets-private-actions" %}}

프라이빗 액션의 경우, 대상은 정책을 적용할 Agent(프라이빗 액션 러너를 실행 중인 Agent)를 선택하는 Agent 태그 세트입니다. 예를 들어 팀 또는 환경별로 대상을 하나씩 정의할 수 있습니다.

- 태그는 AND 조건으로 일치 여부를 판단합니다. Agent가 대상과 일치하려면 대상의 모든 태그를 포함해야 합니다.
- 프라이빗 액션 러너가 활성화된 모든 Agent와 일치시키려면 와일드카드 `*`을 단독으로 대상으로 사용하세요.
- `env:*` 또는 `*:prod`과 같은 부분 또는 패턴 와일드카드와 `*`을 다른 태그와 결합하는 것은 지원되지 않습니다.
- 선택적으로, 동일한 정책에서 여러 대상을 구분하는 데 도움이 되도록 대상의 이름을 지정하세요.

대상 태그를 편집하면 Datadog에서 해당 대상과 일치하는 Agent 수를 실시간으로 보여줍니다.

일부 통합에서는 정책을 추가로 제한하는 범위도 지원합니다. 예를 들어, Kubernetes의 경우 **Target Namespaces**를 설정하여 정책을 특정 네임스페이스로 제한할 수 있습니다.

대상을 지정하지 않은 실행 정책도 유효하지만 아무런 효과를 발휘하지 못합니다. Agent와 일치하는 항목이 없기 때문에 어떠한 작업도 승인하지 않습니다. Datadog은 해당 정책을 "대상 없음"으로 표시하므로 정책을 완료해야 할지, 아니면 제거해야 할지 알 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="Slack 액션: 워크스페이스 및 채널" level="h4" id="targets-slack" %}}

Slack 액션의 경우, 정책은 Slack 워크스페이스 및 비공개 채널을 대상으로 합니다.

워크스페이스
: 정책이 적용되는 Slack 워크스페이스입니다. 하나 이상의 워크스페이스를 선택하거나 **All workspaces**를 선택하세요. 워크스페이스가 없는 정책은 비활성 상태입니다.

채널
: 정책이 적용되는 비공개 채널이며, 채널 이름으로 일치 항목이 결정됩니다. `incident-response`와 같은 정확한 채널 이름을 입력하거나, `incident-*`처럼 모든 문자 시퀀스와 일치시키려면 `*`을 사용하세요. **Channels**를 비워 두면 선택한 워크스페이스의 모든 비공개 채널과 일치합니다.

정책은 채널을 대상으로 하는 Slack 액션만 다룰 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="AWS 액션: 계정 및 리전" level="h4" id="targets-aws" %}}

AWS 액션의 경우, 정책은 AWS 통합 계정을 대상으로 하며 필요에 따라 특정 AWS 리전으로 실행 범위를 지정합니다.

대상 계정
: 정책이 적용되는 Datadog AWS 통합에 구성된 AWS 계정입니다. 계정 이름, 12자리 AWS 계정 ID 또는 통합 ID로 검색합니다. 계정을 선택하면 해당 Datadog AWS 통합 UUID(`aws_integration_id:<uuid>`)와 일치합니다. 정책에는 최대 100개의 대상을 포함할 수 있습니다. 필요에 따라 동일한 정책의 여러 대상을 구분할 수 있도록 대상 이름을 추가합니다.

대상 리전
: 선택 사항입니다. 정책을 특정 AWS 리전으로 제한합니다. AWS 리전 목록에서 선택하거나 `*`를 와일드카드로 사용하여 패턴을 입력합니다(예: `us-east-*`). 모든 리전에 정책을 적용하려면 **Target Regions**를 비워 둡니다. `region` 입력을 받지 않는 AWS 작업은 리전 필터에 의해 제한되지 않습니다.

대상이 없는 실행 정책은 유효하지만 아무런 효과가 없으며 작업을 허용하지 않습니다.

{{% /collapse-content %}}

{{% collapse-content title="Azure 작업: 앱 등록 및 구독" level="h4" id="targets-azure" %}}

Azure 작업의 경우 정책은 Datadog Azure 통합에 구성된 Azure 앱 등록(공용 Azure만 해당)을 대상으로 하며, 필요에 따라 실행 범위를 특정 Azure 구독으로 지정합니다.

앱 등록
: 정책이 적용되는 Datadog Azure 통합에 구성된 Azure 앱 등록으로, 테넌트 ID 및 클라이언트 ID(`Tenant: <tenant_id>, Account: <client_id>`)로 식별됩니다. 정책에는 최대 100개의 대상을 포함할 수 있습니다. 필요에 따라 동일한 정책의 여러 대상을 구분할 수 있도록 대상 이름을 추가합니다.

대상 구독
: 선택 사항입니다. 정책을 특정 Azure 구독으로 제한합니다. 선택한 앱 등록에 속한 구독 중에서 선택하거나 `*`을 와일드카드로 사용하여 구독 ID 또는 패턴을 입력합니다. 정책을 모든 구독에 적용하려면 **Target Subscriptions**를 비워 둡니다. `subscriptionId` 입력을 사용하지 않는 Azure 작업은 구독 필터에 의해 제한되지 않습니다.

대상이 없는 실행 정책은 유효하지만 아무런 효과가 없으며 작업을 허용하지 않습니다.

{{% /collapse-content %}}

### 액세스 {#access}

실행 정책의 **액세스** 설정에서 정책을 조회 및 관리할 수 있는 사용자와 정책 적용 대상을 제어합니다. 액세스는 **Execution Groups Write** (`execution_groups_write`) 권한과 함께 작동합니다([권한](#permissions) 섹션 참조). 권한은 실행 정책을 관리할 수 있는 사용자를 결정하며, 액세스는 각 사용자가 조회 및 편집할 수 있는 특정 정책과 적용되는 특정 정책을 결정합니다.

| 액세스 수준 | 조회 가능 | 편집 가능 | 정책 적용 |
|---|:---:|:---:|:---:|
| **Viewer** | 예 | 아니요 | 아니요 |
| **Resolver** | 예 | 아니요 | 예 |
| **Editor** | 예 | 예 | 예 |

정책이 사용자에게 "적용되는지" 여부는 액세스와 권한 부여를 연결하는 요소입니다. **Allow** 정책은 적용 대상 사용자에게만 해당 작업을 수행할 권한을 부여하며, **Deny** 정책은 적용 대상 사용자만 제한합니다. **Viewer**는 정책을 볼 수는 있지만 정책에 의해 권한이 부여되거나 제한되지 않습니다.

실행 정책을 생성하면 해당 정책의 편집자로 지정됩니다. 정책을 다른 사용자에게 적용하려면 **Edit access**를 클릭하고 사용자, 팀 또는 조직에 **Resolver** 또는 **Editor** 액세스 권한을 부여합니다.

## 실행 정책 생성 {#create-an-execution-policy}

1. [**Actions > Execution Policies**][6]로 이동하거나(AWS 또는 Azure의 경우 **Amazon Web Services** 또는 **Azure** 통합 타일을 열고 계정 또는 앱 등록을 선택한 다음 **Execution Policies**를 클릭), **Create Execution Policy**를 클릭합니다.
2. **Name**(예: `read-only-kubernetes`)을 입력하거나 자동 생성된 이름을 사용합니다.
3. **Effect**를 **Allow** 또는 **Deny**로 설정합니다.
4. **Actions**에서 **Integration**을 선택한 다음 포함할 작업을 선택합니다.
5. 통합의 대상을 설정합니다.
    - **비공개 작업**: 필요에 따라 Kubernetes의 **Target Namespaces**와 같은 범위를 설정합니다. **Targets**에서 하나 이상의 태그를 추가하여 이 정책이 적용될 Agent를 선택합니다. [비공개 작업: Agent](#targets-private-actions) 섹션을 참조하세요.
    - **Slack 작업**: **Workspaces**에서 하나 이상의 Slack 워크스페이스를 선택하거나 **All workspaces**를 선택합니다. **Channels**에서 채널 이름이나 패턴을 입력하거나 필드를 비워 둡니다. [Slack 작업: 워크스페이스 및 채널](#targets-slack) 섹션을 참조하세요.
    - **AWS 작업**: **Targets**에서 **Target Accounts** 아래의 계정을 선택합니다(계정을 더 추가하려면 **Add target**을 클릭합니다). 선택적으로 **Target Regions**에서 AWS 리전을 선택하거나 와일드카드 패턴을 입력하거나, 모든 리전을 대상으로 하려면 필드를 비워 둡니다. [AWS 작업: 계정 및 리전](#targets-aws) 섹션을 참조하세요.
    - **Azure 작업**: **Targets**에서 **App Registration**을 선택합니다(App Registration을 더 추가하려면 **Add target**을 클릭합니다). 선택적으로 **Target Subscriptions**에서 Azure 구독을 선택하거나 와일드카드 패턴을 입력하거나, 모든 구독을 대상으로 하려면 필드를 비워 둡니다. [Azure 작업: 앱 등록 및 구독](#targets-azure) 섹션을 참조하세요.
6. **Access**에서 **Edit access**를 클릭하고 정책을 보거나 편집할 수 있는 사용자와 정책이 적용될 대상을 설정합니다. [액세스](#access) 섹션을 참조하세요.
7. **Create**를 클릭합니다.

Execution Policies 페이지에서 특정 통합에 대한 정책을 보려면 **Integration** 패싯에서 해당 통합을 선택합니다.

## 워크플로에서 Execution Policy 사용 {#use-an-execution-policy-in-a-workflow}

워크플로 소유자만 워크플로에 대한 Execution Policies를 켤 수 있습니다.

1. 소유한 워크플로를 엽니다.
1. 톱니바퀴(**Settings**) 아이콘을 클릭한 다음 **Edit permissions**를 클릭합니다.
1. **Execution Policies**에서 **Enable actions to run using Execution Policies**를 켭니다.
1. **Save**를 클릭합니다.

<div class="alert alert-warning">워크플로가 소유자 권한으로 실행되는 경우, 편집자는 소유자의 정책이 허용하는 모든 작업을 실행할 수 있습니다. 이를 제한하려면 워크플로의 <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> 실행 주체를 <strong>Initiator</strong> 또는 <strong>Service Account</strong>로 설정하십시오.</div>

### 비공개 작업 단계에서 Agent 대상 지정 {#target-an-agent-from-a-private-action-step}

워크플로에서 비공개 작업 단계를 구성할 때 Agent를 직접 대상으로 지정할 수 있습니다.

1. 단계의 연결 선택기에서 **Connection** 대신 **Target**을 선택합니다.
2. Agent 식별 방법을 선택합니다.
    - **Hostname**: 특정 Datadog Agent 호스트의 비공개 작업 러너에 사용합니다.
    - **Orch Cluster ID**: Kubernetes Cluster Agent의 비공개 작업 러너에 사용합니다.
3. 대상 Agent의 호스트 이름 또는 오케스트레이션 클러스터 ID를 입력합니다.
4. 작업에 인증이 필요한 경우 **Credentials**에서 [자격 증명 전용 연결][9]을 선택합니다.

Agent를 대상으로 지정하면 대상 Agent로만 식별되는 단계에 대한 가상 연결이 생성됩니다. 가상 연결에는 자격 증명이 포함되지 않습니다. 자격 증명 전용 연결을 선택하면 해당 연결이 자격 증명을 제공합니다. 워크플로 실행 시, 실행 정책이 해당 대상과 요청 사용자에 대해 승인하는 경우에만 작업이 실행됩니다.

자격 증명 구성 지침은 [비공개 작업 자격 증명 처리][8]를 참조하세요.

### Slack 단계에서 프라이빗 Slack 채널 대상 지정 {#target-a-private-slack-channel-from-a-slack-step}

Slack 단계에서 워크스페이스를 선택하고 실행 정책에서 사용을 허용한 프라이빗 채널을 입력하세요.

워크플로에 대해 실행 정책이 해제된 경우, 프라이빗 채널을 대상으로 하는 Slack 단계에는 **Enable Execution Policies to target private Slack channels**이 표시됩니다. 워크플로 소유자인 경우 **Enable**을 클릭하세요. 그렇지 않은 경우 워크플로 소유자에게 문의하세요.

### AWS 단계에서 AWS 계정 대상 지정 {#target-an-aws-account-from-an-aws-step}

AWS 단계에서 **Connection** 드롭다운을 열고 **Existing AWS Integrations**로 스크롤한 다음, 실행 정책에서 사용을 허용한 AWS 계정을 선택하세요.

워크플로에 대해 실행 정책이 해제된 경우, 워크플로 편집기에 **Enable Execution Policies to save this workflow**가 표시됩니다. 워크플로 소유자라면 **Enable**을 클릭하세요. 그렇지 않은 경우 워크플로 소유자에게 문의하세요.

워크플로가 실행되면 Datadog은 워크플로의 [**Run as**][15] ID에 대한 실행 정책을 확인하고, AWS는 AWS 통합의 기본 IAM 역할에 연결된 권한을 적용합니다. 동일한 AWS 계정 내에서 다른 IAM 역할을 맡으려면 전용 [AWS Assume Role 연결][3]을 만드세요.

### Azure 단계에서 Azure 앱 등록 대상 지정 {#target-an-azure-app-registration-from-an-azure-step}

Azure 단계에서 **Connection** 드롭다운을 열고 **Existing Azure Integrations**로 스크롤한 다음, 실행 정책에서 사용할 수 있도록 허용된 앱 등록을 선택하세요.

워크플로에 대해 실행 정책이 꺼져 있으면 워크플로 편집기에 **Enable Execution Policies to save this workflow**가 표시됩니다. 워크플로 소유자라면 **Enable**을 클릭하세요. 그렇지 않은 경우 워크플로 소유자에게 문의하세요.

워크플로가 실행되면 Datadog은 워크플로의 [**Run as**][15] ID에 대한 실행 정책을 확인하고, Azure는 앱 등록에 할당된 Azure RBAC 역할 및 Microsoft Entra ID 권한을 적용합니다.

## 지원되는 통합 {#supported-integrations}

실행 정책은 다음 통합에 대한 작업을 승인합니다.

| 통합 | 유형 | 대상 |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | 비공개 작업 | Agent(선택적으로 대상 네임스페이스 포함) |
| **Remote Action** (`com.datadoghq.remoteaction.*`), rshell 번들(`runCommand` 작업) 및 네트워크 경로 작업 포함 | 비공개 작업 | Agent |
| **Script** (`com.datadoghq.script.*`) | 비공개 작업 | Agent |
| **HTTP** (`com.datadoghq.http.*`) | 비공개 작업 | Agent |
| **MongoDB** (`com.datadoghq.mongodb.*`) | 비공개 작업 | Agent |
| **Slack** | Slack 작업 | 워크스페이스 및 비공개 채널 |
| **AWS** (`com.datadoghq.aws.*`) | AWS 작업 | AWS 통합 계정(선택적으로 대상 리전 포함) |
| **Azure** (`com.datadoghq.azure.*`) | Azure 작업 | Azure 앱 등록(공용 Azure, 선택적으로 대상 구독 포함) |

[비공개 작업 러너 참조 문서][7]에서 각 러너 유형이 지원하는 비공개 작업을 확인하세요. 실행 정책을 통해 통합을 승인할 수 없는 경우, 대신 [연결][3]을 사용하세요.

## 기본 실행 정책 {#default-execution-policies}

비공개 작업의 경우, Datadog은 러너가 등록되는 즉시 읽기 전용 작업이 작동하도록 조직에 기본 실행 정책을 프로비저닝합니다. 별도의 설정은 필요하지 않습니다. 자세한 내용은 다음과 같습니다.

- 비공개 작업 러너를 실행하는 모든 Agent를 대상으로 지정합니다(대상 선택기 `*`).
- 읽기 전용 Kubernetes 작업 및 읽기 전용 Remote Action 작업을 허용합니다.
- 조직의 모든 사용자가 해당 읽기 전용 작업을 실행할 수 있도록 합니다. 기본적으로 Datadog Admin 역할에 포함된 `execution_groups_write` 권한을 가진 사용자도 이를 편집할 수 있습니다.

기본 실행 정책은 읽기 전용 비공개 작업에 한해서 적용됩니다. 쓰기 가능한 작업을 실행하거나 특정 Agent, 네임스페이스, 팀 또는 사용자로 액세스 범위를 지정하려면 [실행 정책 생성](#create-an-execution-policy) 섹션을 참조하세요.

AWS 및 Azure 작업에는 자동 기본 실행 정책이 없습니다. AWS 또는 Azure 통합 연결을 사용하는 작업을 실행하기 전에 **Execution Groups Write** (`execution_groups_write`) 권한이 있는 사용자가 대상 계정 또는 앱 등록에 대한 **Allow** 실행 정책을 생성해야 합니다. [실행 정책 생성](#create-an-execution-policy) 섹션을 참조하세요.

## 권한 부여 워크플로 {#authorization-workflow}

권한 부여는 작업이 실행되기 전 Datadog에서 이루어집니다. 모든 평가 과정에서는 다음 두 가지 규칙을 따릅니다.

- **기본 거부**: 작업을 명시적으로 허용하는 정책이 없으면 거부됩니다.
- **거부가 허용보다 우선**: 일치하는 정책 중 하나라도 작업을 거부하면 다른 정책이 허용하더라도 거부됩니다.

### 비공개 작업 {#private-actions}

작업이 전달되기 전에 권한 부여가 이루어지므로, 러너는 이미 권한이 부여된 작업만 실행합니다. Datadog Agent에서 러너를 대상으로 프라이빗 액션 요청 시:

1. Datadog은 대상 Agent(호스트 이름 또는 오케스트레이션 클러스터 ID 기준)와 해당 태그를 식별합니다.
2. Datadog은 **Targets**가 해당 태그와 일치하는 실행 정책을 찾습니다.
3. Datadog은 요청된 작업 및 요청하는 사용자에 대한 일치 정책을 평가합니다.
4. 정책이 작업을 허용하고 거부하는 정책이 없는 경우, 작업이 Agent로 전달되어 실행됩니다. 그렇지 않으면 작업이 거부되어 Agent에 도달할 수 없습니다.

### Slack 작업 {#slack-actions}

Slack 작업 실행 시:

1. Datadog은 대상 워크스페이스 및 채널을 확인합니다.
2. 채널이 공개인 경우 작업이 실행됩니다. Datadog은 정책을 확인하지 않습니다.
3. 채널이 비공개인 경우, Datadog은 해당 작업, 워크스페이스, 채널 및 작업을 실행하는 ID에 대한 실행 정책을 평가합니다.
4. 정책이 작업을 허용하고 거부하는 정책이 없는 경우, 작업이 실행됩니다. 그렇지 않으면 작업이 거부됩니다.

### AWS 작업 {#aws-actions}

AWS 통합 연결을 사용하여 AWS 작업을 실행하려면 Datadog과 AWS 모두에서 권한 부여가 필요합니다. 실행 정책은 누락된 AWS IAM 권한을 부여하지 않으며, AWS IAM 권한은 Datadog 권한 부여를 우회하지 않습니다.

AWS 통합 연결을 사용한 AWS 작업 실행 시:

1. Datadog은 대상 AWS 통합 계정(`aws_integration_id:<uuid>`)을 식별하고, 작업에 `region` 입력이 포함된 경우 대상 AWS 리전을 식별합니다.
2. Datadog은 작업, 대상 계정, 선택적 리전 범위 및 작업을 실행하는 ID(워크플로의 [**Run as**][15] ID 또는 그 외의 경우 실행 사용자)와 일치하는 실행 정책을 평가합니다.
3. 해당 ID(**Resolver** 또는 **Editor** 액세스)에 적용되는 일치하는 **Allow** 정책이 없거나 일치하는 **Deny** 정책이 적용되는 경우, Datadog은 AWS를 호출하기 전에 작업을 거부합니다.
4. Datadog이 작업을 승인하면 Datadog은 AWS 통합의 기본 IAM 역할을 맡아 AWS에 요청을 보냅니다. AWS는 IAM 역할의 권한을 독립적으로 확인하며 역할이 허용하는 경우에만 작업을 실행합니다.

### Azure actions {#azure-actions}

Azure 통합 연결을 사용하여 Azure 작업을 실행하려면 Datadog과 Azure 모두에서 권한 부여가 필요합니다. 실행 정책은 누락된 Azure RBAC 또는 Microsoft Entra ID 권한을 부여하지 않으며, Azure 권한은 Datadog 권한 부여를 우회하지 않습니다.

Azure 통합 연결을 사용한 Azure 작업 실행 시:

1. Datadog은 대상 Azure 앱 등록(테넌트 ID 및 클라이언트 ID 기준)을 식별하고, 작업에 `subscriptionId` 입력이 포함된 경우 대상 Azure 구독을 식별합니다.
2. Datadog은 작업, 대상 앱 등록, 선택적 구독 범위 및 작업을 실행하는 ID(워크플로의 [**Run as**][15] ID 또는 그 외의 경우 실행 사용자)와 일치하는 실행 정책을 평가합니다.
3. 해당 ID에 적용되는 일치하는 **Allow** 정책이 없거나(**Resolver** 또는 **Editor** 액세스), 일치하는 **Deny** 정책이 적용되는 경우, Datadog은 Azure를 호출하기 전에 작업을 거부합니다.
4. Datadog이 작업을 승인하면 Datadog은 퍼블릭 Azure의 앱 등록으로 인증하고 Azure에 요청을 보냅니다. Azure는 앱 등록에 적용 가능한 Azure RBAC 역할 및 Microsoft Entra ID 권한을 독립적으로 확인합니다. Azure는 해당 권한이 허용하는 경우에만 작업을 실행합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/private_actions/
[2]: /ko/actions/private_actions/enroll_runner/
[3]: /ko/actions/connections/
[4]: /ko/integrations/slack/
[5]: /ko/account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /ko/actions/private_actions/reference/
[8]: /ko/actions/connections/private_action_credentials/
[9]: /ko/actions/private_actions/authorize_private_actions/#connections
[10]: /ko/actions/connections/integration/#aws-integration-connections
[11]: /ko/actions/connections/integration/#azure-integration-connections
[12]: /ko/integrations/amazon_web_services/
[13]: /ko/integrations/guide/aws-manual-setup/?tab=roledelegation
[14]: /ko/integrations/azure/
[15]: /ko/actions/workflows/access_and_auth/#workflow-identity