---
description: Datadog이 Execution Policies 및 Connections를 사용하여 프라이빗 액션에 권한을 부여하는 방법을
  알아보세요.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: 설명서
  text: Private Actions 개요
- link: /actions/private_actions/enroll_runner/
  tag: 설명서
  text: 등록 및 소유권
- link: /actions/private_actions/set_up_agent_based/
  tag: 설명서
  text: 프라이빗 액션 러너 설정
- link: /actions/execution_policies/
  tag: 설명서
  text: 실행 정책
- link: /actions/connections/
  tag: 설명서
  text: Connections
title: Private Actions 권한 부여
---
## 개요 {#overview}

워크플로와 앱에서 프라이빗 액션을 사용하면 Datadog은 해당 액션이 허용되는지 판단한 다음 **프라이빗 액션 러너**에서 이를 실행합니다. 작업이 러너에게 전송되기 전에 Datadog은 요청하는 사용자에게 해당 러너를 통해 작업을 수행할 권한이 있는지 확인합니다. 허용되지 않는 경우 작업은 러너로 전달되지 않습니다.

이 페이지에서는 해당 권한 부여 여부가 어떻게 결정되는지 설명합니다. 이 페이지에서는 Datadog이 액션을 허용하거나 거부하는 데 사용하는 모델과 각 러너에 적용되는 모델을 다룹니다.

## 권한 부여 모델 확인 {#find-your-authorization-model}

러너에게는 Datadog 사이트에 따라 [**Execution Policies**](#execution-policies) 또는 [**연결**](#connections) 모델 중 하나를 사용하여 권한이 부여됩니다.

<div class="alert alert-danger">US1-FED 및 US2-FED에서는 <a href="/actions/connections/">연결</a>이 지원되는 권한 부여 모델입니다.</div>

사용할 모델은 러너의 소유권에 의해 결정되며, 러너가 등록될 때 한 번 설정됩니다. 하나의 러너는 전체 수명 동안 이 두 모델 중 하나만 사용하며, 동일한 러너에서 두 모델을 함께 사용할 수 없습니다. 소유권은 러너별로 설정되므로, 하나의 Agent 기반 플릿에는 소유자가 없는 러너와 소유자가 있는 러너가 모두 포함될 수 있으며, 각 러너는 해당하는 모델을 통해 권한을 부여받습니다.

- **Datadog Agent의 러너**는 등록 방식에 따라 다릅니다. 소유자가 없는 Agent 러너는 [Execution Policies](#execution-policies)를 사용하고, 소유자가 있는 Agent 러너는 [연결](#connections)을 사용합니다.
- **독립형 러너**는 항상 소유자가 있으므로 항상 [연결](#connections)을 사용합니다.

등록할 때 소유권이 설정되는 방식은 [등록 및 소유권][1]을 참조하세요.

## 두 모델 비교 {#compare-the-two-models}

|   | Execution Policies | 연결 |
|---|---|---|
| **작동 대상** | Datadog Agent의 러너 전용 | 독립형 러너 및 Datadog Agent의 러너 모두 |
| **액세스 권한 부여 방식** | Agent 태그는 하나 이상의 러너 세트를 대상으로 합니다. 하나의 정책이 러너 전체의 액세스를 관리합니다. | 러너에 연결된 연결은 자격 증명을 해당 러너와 연결합니다. |
| **자격 증명** | 실행 정책은 자격 증명을 저장하지 않습니다. 작업은 서비스 자격 증명에 [자격 증명 전용 연결](#connections)을 사용할 수 있습니다. | 연결은 작업을 실행하는 데 사용되는 자격 증명을 참조합니다. |
| **제어** | 세분화: 특정 작업이나 작업 세트 및 통합별 범위를 허용하거나 거부합니다. | 러너별: 러너에 연결된 연결은 해당 러너만 대상으로 합니다. 작업 또는 범위 목록을 제한하지 않습니다. |

## Execution Policies {#execution-policies}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies는 귀하의 <a href="/getting_started/site">Datadog 사이트</a>에서 지원되지 않습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

**Execution Policies**는 Datadog Agent의 러너를 위한 권한 부여 모델입니다. 각 정책은 하나 이상의 러너 집합에 대한 액세스를 한 번에 관리합니다. 통합별, 러너별로 별도의 연결을 사용하는 대신 **Agent 태그**를 사용하여 대상 Agent를 정의합니다. 그런 다음 허용 또는 거부 규칙을 적용합니다.

Execution Policies는 세분화된 제어 기능도 제공합니다. 정책은 특정 액션 또는 액션 집합을 허용하거나 거부할 수 있습니다. 또한 Kubernetes 액션에 대한 대상 Kubernetes 네임스페이스와 같은 통합별 범위를 적용할 수도 있습니다. 실행 정책은 Agent 태그를 통해 액세스를 승인하며 Agent의 소유자 없는 러너에서 사용됩니다.

인증이 필요한 작업은 [자격 증명 전용 연결](#connections)을 사용하여 대상 Agent의 자격 증명을 참조할 수 있습니다. 설정 지침은 [비공개 작업 자격 증명 처리][4]를 참조하세요.

Execution Policies 및 설정 방법(대상, 규칙, 액세스 제어 및 워크플로에서 Execution Policies 사용)에 대한 자세한 내용은 [Execution Policies][2]를 참조하세요.

## 연결 {#connections}

연결은 서비스에 대해 작업을 실행하는 데 필요한 자격 증명을 참조합니다. 자격 증명은 러너와 함께 로컬에 저장되며, 연결은 해당 자격 증명을 가리킵니다. 다음 두 가지 방법 중 하나로 연결을 사용할 수 있습니다.

- **러너에 연결됨**: 연결은 액세스 권한도 부여합니다. 하나의 러너를 대상으로 하므로 자격 증명은 지정한 러너에서만 사용됩니다. 소유자가 있는 러너는 독립형 러너와 Datadog Agent의 러너 모두에서 이 모델을 사용합니다.
- **자격 증명 전용 연결**: 연결에 러너가 연결되어 있지 않으며 자격 증명만 제공합니다. [실행 정책](#execution-policies)이 작업을 승인하며, 연결은 참조된 자격 증명을 정의하는 모든 대상 Agent에서 작동합니다. 자격 증명 전용 연결은 Datadog Agent 7.86 이상 버전의 러너에서 HTTP 및 MongoDB 작업을 지원합니다.

Datadog Agent 7.86 이상 버전의 러너에서는 두 가지 유형의 연결 모두 Agent 구성에 정의된 [러너 자격 증명][5]을 사용할 수 있습니다. 독립형 러너는 자격 증명 파일을 사용합니다.

워크플로 또는 앱에서 연결을 사용하려면 해당 연결에 대한 적절한 권한이 필요합니다. 연결에 대한 액세스를 제한하여 필요한 사람만 워크플로 및 앱에서 해당 연결을 사용할 수 있도록 할 수 있습니다.

전체 설정 지침(연결 생성, 편집 및 제한, 연결 식별자 태그, 연결 그룹)은 [Connections][3]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/private_actions/enroll_runner/
[2]: /ko/actions/execution_policies/
[3]: /ko/actions/connections/
[4]: /ko/actions/connections/private_action_credentials/
[5]: /ko/actions/connections/private_action_credentials/#runner-credentials-in-the-datadog-agent