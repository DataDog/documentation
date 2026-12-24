---
aliases:
- /ko/actions/connections/aws_integration/
- /ko/actions/connections/integration_connections/
description: 기존 Datadog 통합의 자격 증명을 사용하여 워크플로 및 앱에서 작업을 인증합니다.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: 설명서
  text: 연결 자격 증명에 대해 자세히 알아보기
- link: /actions/execution_policies/
  tag: 설명서
  text: Execution Policies로 작업 액세스 제어
title: 통합 연결
---
## 개요 {#overview}

통합 연결을 통해 Datadog Workflow Automation, Actions 및 [Bits Guardrails][11](지원되는 수정 작업의 경우)는 별도의 연결을 생성하지 않고도 Datadog 통합에 이미 구성된 자격 증명을 사용할 수 있습니다. 통합에 따라 Datadog은 [Execution Policies][1](AWS 및 Azure의 경우) 또는 통합 인스턴스의 {{< ui >}}Executor{{< /ui >}} 권한(ServiceNow의 경우)을 통해 작업 실행 권한을 제어합니다.

## 지원되는 사용 사례 {#supported-use-cases}

통합 연결은 다음에 사용할 수 있습니다.

- **ServiceNow**: 기존 ServiceNow 통합 인스턴스의 자격 증명을 사용하여 ServiceNow 작업을 실행합니다. 권한은 통합 인스턴스의 {{< ui >}}Executor{{< /ui >}} 권한에 의해 제어됩니다. [Configuration](#configuration) 섹션을 참조하세요.
- **AWS**: 기존 AWS 통합 계정의 자격 증명을 사용하여 [Execution Policies][1]를 통해 승인된 AWS 작업(읽기 및 쓰기)을 실행합니다. [AWS and Azure integration connections](#aws-and-azure-integration-connections) 섹션을 참조하세요.
- **Azure**: 기존 Azure 통합 앱 등록의 자격 증명을 사용하여 [Execution Policies][1]를 통해 승인된 Azure 작업(읽기 및 쓰기)을 실행합니다. [AWS and Azure integration connections](#aws-and-azure-integration-connections) 섹션을 참조하세요.

다른 통합 또는 작업의 경우 [연결을 생성하세요][2].

## 구성 {#configuration}

통합이 작업을 승인하는 방식에 따라 설정 프로세스가 달라집니다.

- **ServiceNow**: 아래 설명된 대로 통합 인스턴스에 {{< ui >}}Executor{{< /ui >}} 권한을 부여합니다.
- **AWS** 및 **Azure**: 대상 AWS 계정 또는 Azure 앱 등록에 대한 {{< ui >}}Allow{{< /ui >}} [Execution Policy][1]를 생성합니다. [AWS and Azure integration connections](#aws-and-azure-integration-connections) 섹션을 참조하세요.

시작하기 전에 통합이 활성화되어 있고 해당 통합에 대한 액세스 권한을 관리할 수 있는 권한이 있는지 확인하세요.

### 1. ServiceNow 통합 권한 구성 {#1-configure-servicenow-integration-permissions}

ServiceNow 통합 인스턴스의 {{< ui >}}Executor{{< /ui >}} 권한을 구성하려면:

1. Datadog에서 [**Integrations**][3]로 이동합니다.
1. {{< ui >}}ServiceNow{{< /ui >}} 통합을 클릭합니다.
1. 작업을 실행하는 데 사용할 ServiceNow 인스턴스를 선택합니다.
1.  {{< ui >}}Set Permissions{{< /ui >}}를 클릭합니다.
    - {{< ui >}}Request Edit Access{{< /ui >}} 버튼 대신 {{< ui >}}Set Permissions{{< /ui >}} 버튼이 표시되는 경우 Datadog 조직 관리자에게 해당 인스턴스의 Editor로 추가해 달라고 요청합니다.
1. 사용자, 팀 또는 조직을 선택하고 {{< ui >}}Add{{< /ui >}}를 클릭합니다.
1. {{< ui >}}People with access{{< /ui >}}에서 {{< ui >}}Executor{{< /ui >}} 권한을 선택합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

### 2. 작업에 ServiceNow 통합 추가 {#2-add-the-servicenow-integration-to-an-action}

1. [Workflow Automation][4]에서 편집하려는 워크플로를 클릭합니다.
1. ServiceNow 작업을 추가합니다.
1. 구성 창에서 {{< ui >}}Connection{{< /ui >}} 드롭다운을 클릭하고 {{< ui >}}Existing ServiceNow Integrations{{< /ui >}}로 스크롤합니다.
1. 이전 단계에서 구성한 ServiceNow 인스턴스를 선택합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

<a id="aws-integration-connections"></a>
<a id="azure-integration-connections"></a>

## AWS 및 Azure 통합 연결 {#aws-and-azure-integration-connections}

AWS 및 Azure 통합 연결은 기존 Datadog AWS 또는 Azure 통합의 자격 증명을 사용하여 워크플로 및 Action Catalog에서 읽기 및 쓰기 작업을 실행합니다.

- **AWS**: Datadog AWS 통합의 기본 IAM 역할을 수임합니다.
- **Azure**: Datadog Azure 통합에 구성된 앱 등록으로 인증합니다.

Datadog은 통합 수준 권한이 아닌 [Execution Policies][1]를 통해 AWS 및 Azure 통합 연결 작업을 승인합니다. 통합 수준 보기 및 편집 권한(AWS 계정 또는 Azure 구성에 대한 {{< ui >}}Viewer{{< /ui >}} 및 {{< ui >}}Editor{{< /ui >}} 액세스, 또는 AWS 및 Azure 구성 RBAC 권한 등)은 누가 작업을 실행할 수 있는지가 아니라 누가 통합 설정을 보거나 수정할 수 있는지만 제어합니다.

<a id="aws-requirements"></a>

### 요구 사항 {#requirements}

AWS 또는 Azure 통합 연결로 작업을 실행하려면 Datadog과 클라우드 공급자 모두가 해당 작업을 승인해야 합니다. Execution Policies는 누락된 클라우드 권한을 부여하지 않으며, 클라우드 권한은 Datadog 승인을 우회하지 않습니다. Execution Policy 요구 사항과 클라우드 공급자에 대한 인증 및 권한 요구 사항을 충족하세요.

- **Execution Policy 권한 부여**: {{< ui >}}Allow{{< /ui >}} [Execution Policy][1]가 실행 사용자 또는 워크플로 ID({{< ui >}}Resolver{{< /ui >}} 또는 {{< ui >}}Editor{{< /ui >}} 액세스)에게 대상 AWS 계정 및 리전 또는 Azure 앱 등록 및 구독에 대해 작업을 실행할 권한을 부여하며, 일치하는 {{< ui >}}Deny{{< /ui >}} 정책이 없어야 합니다.
- **AWS 인증 및 권한**:
    - 대상 AWS 계정에 대해 Datadog AWS 통합이 활성화되어 있고 [역할 위임][5]으로 구성되어 있습니다. IAM 액세스 키로 구성된 AWS 통합은 지원되지 않습니다. AWS 통합을 설정하지 않은 경우 [AWS 통합 문서][6]를 참조하세요.
    - AWS 통합의 기본 IAM 역할에는 작업에 필요한 AWS IAM 권한이 있습니다(예: `ecs:ListClusters` 또는 `ec2:RebootInstances`). 작업이 실행될 때 AWS는 해당 IAM 권한을 독립적으로 적용합니다.
- **Azure 인증 및 권한**:
    - Datadog Azure 통합이 **Public Azure**의 앱 등록과 함께 활성화되어 있습니다. Azure Government 및 기타 소버린 Azure 클라우드는 지원되지 않습니다. Azure 통합을 설정하지 않은 경우 [Azure 통합 문서][9]를 참조하세요.
    - 앱 등록에는 작업에 필요한 Azure RBAC 역할 및 Microsoft Entra ID 권한이 있습니다. 작업이 실행될 때 Azure는 해당 역할과 권한을 독립적으로 적용합니다.

### 워크플로에서 AWS 또는 Azure 통합 연결 사용 {#use-an-aws-or-azure-integration-connection-in-a-workflow}

워크플로에 AWS 또는 Azure 통합 연결을 추가하기 전에 [**Actions > Execution Policies** AWS용][7] 또는 [**Actions > Execution Policies** Azure용][10]에서 {{< ui >}}Allow{{< /ui >}} Execution Policy를 만듭니다. [**Integrations**][3]를 열고 {{< ui >}}Amazon Web Services{{< /ui >}} 또는 {{< ui >}}Azure{{< /ui >}}을 선택한 다음, AWS 계정 또는 Azure 앱 등록을 선택하고 {{< ui >}}Execution Policies{{< /ui >}}를 클릭할 수도 있습니다. Execution Policies 페이지의 [Execution Policy 만들기][8] 섹션을 참조하세요.

워크플로 소유자만 워크플로에 대한 Execution Policies를 켤 수 있습니다.

1. [Workflow Automation][4]에서 편집하려는 워크플로를 클릭합니다.
1. 워크플로에 대해 Execution Policies가 꺼져 있으면 톱니바퀴({{< ui >}}Settings{{< /ui >}}) 아이콘을 클릭하고 {{< ui >}}Edit permissions{{< /ui >}}을 클릭한 다음 {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}를 켜고 {{< ui >}}Save{{< /ui >}}을 클릭합니다.
1. AWS 또는 Azure 작업(예: {{< ui >}}List ECS Clusters{{< /ui >}} 또는 {{< ui >}}List VMs for subscription{{< /ui >}})을 추가합니다.
1. 구성 창에서 {{< ui >}}Connection{{< /ui >}} 드롭다운을 클릭하고 {{< ui >}}Existing AWS Integrations{{< /ui >}} 또는 {{< ui >}}Existing Azure Integrations{{< /ui >}}로 스크롤합니다.
1. 대상으로 지정할 AWS 계정 또는 Azure 앱 등록을 선택합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/execution_policies/
[2]: /ko/actions/connections/#create-a-connection
[3]: https://app.datadoghq.com/integrations
[4]: https://app.datadoghq.com/workflow
[5]: /ko/integrations/guide/aws-manual-setup/?tab=roledelegation
[6]: /ko/integrations/amazon_web_services/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=aws
[8]: /ko/actions/execution_policies/#create-an-execution-policy
[9]: /ko/integrations/azure/
[10]: https://app.datadoghq.com/actions/execution-policies?integration=azure
[11]: /ko/bits_ai/bits_remediation/guardrails/