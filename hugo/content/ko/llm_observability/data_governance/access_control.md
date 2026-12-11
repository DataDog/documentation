---
aliases:
- /ko/llm_observability/improve/access_control/
description: Data Access Control을 사용하여 특정 팀이나 역할만 Agent Observability 프로젝트, 평가자 구성
  및 애플리케이션 관련 관리형 프롬프트에 액세스할 수 있도록 제한합니다.
further_reading:
- link: /account_management/rbac/data_access/
  tag: 설명서
  text: 데이터 Access Control
- link: /llm_observability/data_governance/
  tag: 설명서
  text: Data Governance
- link: /account_management/rbac/permissions/#access-management
  tag: 설명서
  text: 액세스 관리 권한
title: Agent Observability의 Data Access Control
---
## 개요 {#overview}

Agent Observability 프로젝트에는 데이터셋 프롬프트 및 예상 출력, 실험 실행의 트레이스, 평가 결과, 주석 대기열에서 검토 중인 트레이스 등 민감한 자료가 포함될 수 있습니다. [Data Access Control][1]을 사용하면 지정한 팀이나 역할만 프로젝트를 볼 수 있도록 제한할 수 있습니다.

프로젝트가 제한되면 액세스 권한을 부여받은 팀이나 역할 외의 사용자는 다음 작업을 수행할 수 없습니다.

- 모든 목록 뷰 또는 검색 결과에서 프로젝트나 해당 프로젝트의 오프라인 실험, 데이터셋 및 주석 대기열 조회
- 입력 및 예상 출력을 포함한 프로젝트의 데이터셋 레코드 읽기
- 프로젝트의 실험 실행에서 생성된 평가 메트릭 읽기
- 해당 실행에서 생성된 스팬 읽기(SDK를 통해 실행된 오프라인 실험 제외, [제한 사항](#limitations) 참조)
- 검토 중인 트레이스와 적용된 레이블을 포함한 프로젝트의 주석 대기열 읽기
- 이전에 획득한 ID가 있더라도 프로젝트 내부 항목 생성, 수정 또는 삭제

해당 팀이나 역할에 속하지 않은 사용자가 프로젝트나 프로젝트 내부 항목에 대한 직접 링크를 열면 *찾을 수 없음* 응답을 받게 됩니다.

애플리케이션의 트레이스에서 실행되는 평가자 구성과 해당 애플리케이션과 관련된 관리형 프롬프트도 제한할 수 있습니다. [애플리케이션 범위 데이터 제한](#restrict-application-scoped-data) 항목을 참조하세요.

제한 사항은 Datadog UI 및 API에 적용됩니다. 애플리케이션 키는 해당 키를 소유한 사용자와 동일한 제한을 받습니다.

## 전제 조건 {#prerequisites}

- 조직에 Data Access Control이 구성되어 있습니다. [Data Access Control][1]을 참조하세요.
- Datadog Admin 역할 또는 [`user_access_manage` 권한][2]을 포함하는 다른 역할을 보유하고 있습니다.
- 제한하려는 프로젝트나 애플리케이션이 Agent Observability에 이미 존재합니다.

## UI에서 프로젝트 제한 {#restrict-a-project-in-the-ui}


1. [Organization Settings > Access Control][3]로 이동합니다.
2. {{< ui >}}Restricted Datasets{{< /ui >}} 섹션에서 {{< ui >}}New Policy{{< /ui >}}를 클릭합니다. {{< ui >}}New Policy{{< /ui >}} 페이지에서 {{< ui >}}Restricted Datasets{{< /ui >}} 탭을 선택합니다.
3. {{< ui >}}Choose Data Scope{{< /ui >}}에서 제품을 {{< ui >}}Agent Observability{{< /ui >}}로 선택한 다음, 값 목록에서 프로젝트를 선택합니다. 목록에는 두 그룹, 즉 사용자의 프로젝트와 Agent Observability로 트레이스를 전송하는 애플리케이션이 있습니다. 프로젝트 그룹에서 선택하세요.

    <div class="alert alert-warning"><ul><li>프로젝트 이름을 직접 입력하면 일부만 입력하거나 오타가 있는 경우를 포함해 어떤 Offline Experiments 데이터와도 일치하지 않습니다. 프로젝트는 모든 사용자에게 계속 표시되며 제한이 작동하는 것처럼 보입니다.</li><li>이미 다른 Restricted Dataset에 포함된 프로젝트는 목록에 나타나지 않습니다. 프로젝트는 한 번에 하나의 Restricted Dataset에만 속할 수 있습니다.</li></ul></div>

4. {{< ui >}}Designate Users with Access{{< /ui >}}에서 프로젝트에 대한 액세스 권한을 유지해야 하는 팀이나 역할을 추가합니다. 하나의 Restricted Dataset에는 최대 50개의 팀 또는 역할을 연결할 수 있습니다.
5. {{< ui >}}Name Policy{{< /ui >}}에서 보호하는 프로젝트를 식별할 수 있는 이름(예: `Offline Experiments - Fraud Detection`)을 입력합니다.
6. Restricted Dataset을 저장합니다.

**참고**: 필터 키가 잠겨 있을 수 있습니다. Agent Observability는 애플리케이션과 프로젝트 모두에 대해 하나의 태그 키인 `ml_app`를 사용하며, Data Access Control은 텔레메트리 유형당 하나의 태그 키를 허용합니다. 조직에 이미 Agent Observability Restricted Dataset이 있는 경우, 새 Restricted Dataset도 동일한 키를 재사용합니다.

제한 사항은 저장되는 즉시 적용됩니다. 프로젝트와 해당 오프라인 실험, 데이터셋, 데이터셋 레코드, 주석 대기열은 생성 시점과 관계없이 즉시 숨겨집니다. SDK를 통해 실행된 오프라인 실험의 스팬은 예외입니다. [제한 사항](#limitations)을 참조하세요.

## API를 통해 프로젝트 제한 {#restrict-a-project-through-the-api}

Data Access Control [Datasets API][5]를 사용하여 제한을 생성할 수도 있습니다. `ml_obs` 제품 필터는 프로젝트 ID를 `ml_app` 값으로 사용합니다.

```json
{
  "data": {
    "type": "dataset",
    "attributes": {
      "name": "Offline Experiments - Fraud Detection",
      "product_filters": [
        {
          "product": "ml_obs",
          "filters": ["ml_app:3547f4ac-3af4-4733-9a70-8fe596e1e76d"]
        }
      ],
      "principals": ["team:f771276e-0847-4c24-a277-6744f8520bb4"]
    }
  }
}
```

## 애플리케이션 범위 데이터 제한 {#restrict-application-scoped-data}

평가자 구성 및 관리형 프롬프트는 프로젝트가 아닌 애플리케이션별로 제한됩니다. 이를 제한하려면 값이 애플리케이션 이름인 Agent Observability `ml_app` 필터를 사용하여 Restricted Dataset을 만듭니다.

- Access Control 페이지의 값 목록에서 애플리케이션 그룹의 애플리케이션을 선택합니다.
- Data Access Controls 페이지 또는 Datasets API에서 애플리케이션 이름을 `ml_app` 값으로 입력합니다. 애플리케이션 이름 일치 여부는 대소문자를 구분하지 않습니다.

애플리케이션 데이터에 액세스해야 하는 팀이나 역할에 액세스 권한을 부여한 다음 Restricted Dataset을 저장합니다.

## 주석 대기열 {#annotation-queues}

프로젝트에 속한 주석 대기열은 해당 프로젝트의 제한 사항을 상속합니다. 프로젝트를 제한하면 해당 대기열, 검토를 위해 보관 중인 트레이스, 검토자가 적용한 레이블, 각 대기열의 레이블 스키마가 숨겨집니다. 권한이 부여된 팀이나 역할 외의 사용자는 대기열을 주석 처리, 편집 또는 삭제할 수 없으며, 주석 처리된 상호 작용을 데이터셋이나 CSV로 내보낼 수 없습니다.

대기열 자체의 [액세스 설정][7]은 별개입니다. 검토자 및 담당자 제한은 사용자가 이미 볼 수 있는 대기열을 누가 주석 처리할 수 있는지 제어합니다. Data Access Control은 대기열을 볼 수 있는 사람을 제어합니다.

생성하는 모든 주석 대기열은 프로젝트에 속해야 합니다. 이 요구 사항이 적용되기 전에 생성된 대기열은 프로젝트가 없을 수 있습니다. [제한 사항](#limitations)을 참조하세요.

## 평가자 구성 {#evaluator-configs}

[평가자 구성][8]은 사용자 지정 LLM-as-a-judge 및 관리형 평가자 구성을 포함하며, 프로젝트가 아닌 애플리케이션별로 제한됩니다. 각 평가자 구성은 하나의 애플리케이션을 대상으로 하며, `ml_app` 값이 해당 애플리케이션 이름인 Restricted Dataset을 따릅니다. 애플리케이션 이름 일치 여부는 대소문자를 구분하지 않습니다.

권한이 부여된 팀이나 역할 외의 사용자는 제한된 `ml_app` 또는 프로젝트를 대상으로 하는 평가자 구성을 조회, 편집 또는 생성할 수 없습니다.

## 관리형 프롬프트 {#managed-prompts}

[프롬프트 추적][11]에서 승격된 [관리형 프롬프트][9]는 추적된 스팬의 애플리케이션 이름을 유지합니다. 이러한 프롬프트는 `ml_app` 값이 해당 애플리케이션 이름인 Restricted Dataset을 따릅니다.

권한이 부여된 팀이나 역할 외의 사용자는 관리형 프롬프트나 해당 버전의 목록을 확인하거나, 조회하거나, 가져오거나, 해석하거나, 업데이트하거나, 삭제할 수 없습니다. 이 제한 사항은 Datadog UI와 Prompt Management API 및 SDK 작업에 적용됩니다. 제한된 프롬프트는 해당 프롬프트에 대한 액세스 권한이 없으면 [프롬프트 구성][10]의 소스로 사용할 수 없습니다.

Prompt Management UI, API 또는 SDK에서 직접 생성된 프롬프트는 애플리케이션과 연결되지 않습니다. 이러한 프롬프트는 Data Access Control로 제한할 수 없습니다. 애플리케이션과 연결된 관리형 프롬프트를 생성하려면 먼저 계측된 애플리케이션에서 프롬프트를 추적한 다음 관리형 프롬프트 레지스트리로 승격하세요.

## 프로젝트 ID 찾기 {#find-a-projects-id}

Datasets API는 프로젝트 이름이 아닌 프로젝트 ID를 `ml_app` 값으로 사용합니다. Offline Experiments의 프로젝트 URL에서 프로젝트 ID를 확인하거나, 프로젝트 목록을 조회할 때 [Offline Experiments API][4]에서 반환되는 `id` 필드에서 확인하세요.

## 액세스 권한 부여 및 취소{#grant-and-revoke-access}

Restricted Dataset에서 팀 또는 역할을 편집하여 액세스 권한을 부여하세요. 팀 또는 역할을 제거하면 즉시 적용됩니다. Restricted Dataset을 삭제하면 제한이 완전히 제거되며, 프로젝트는 Agent Observability 읽기 액세스 권한이 있는 조직의 모든 사용자에게 다시 표시됩니다.

관리자라고 해서 제한에서 예외가 되는 것은 아닙니다. `user_access_manage` 권한을 사용하면 Restricted Dataset을 작성하고 편집할 수 있지만, 제한된 프로젝트에 대한 액세스는 팀 및 역할 소속 여부에만 따릅니다. 권한이 부여된 팀이나 역할에 속하지 않은 관리자는 다른 사용자와 마찬가지로 해당 프로젝트를 찾을 수 없다는 응답을 받습니다.

## 제한 사항 {#limitations}

- **SDK를 통해 실행된 실험의 스팬은 프로젝트의 Restricted Dataset에 의해 제한되지 않습니다.** 이러한 스팬은 프로젝트가 아닌 실험을 실행한 애플리케이션에 귀속됩니다. 프로젝트의 Restricted Dataset은 프로젝트와 해당 데이터셋, 데이터셋 레코드, 평가 메트릭을 숨기지만, 해당 스팬의 입력과 출력은 숨기지 않습니다. 해당 스팬까지 제한하려면 동일한 Restricted Dataset에 애플리케이션의 `ml_app` 값에 대한 두 번째 필터를 추가하세요.
- **평가자 구성은 `ml_app`을 기준으로 필터링하는 Restricted Dataset만 따릅니다.** 다른 태그 키로 필터링하는 Restricted Dataset은 애플리케이션의 트레이스를 제한하더라도 평가자 구성을 제한하지 않습니다.
- **애플리케이션과 연결된 관리형 프롬프트만 제한할 수 있습니다.** Prompt Management에서 직접 생성된 프롬프트는 `ml_app` 값이 없으며, Restricted Datasets 외부의 Agent Observability 데이터가 [Restricted][6]로 설정된 경우에도 필요한 Agent Observability 권한이 있는 모든 사용자에게 계속 표시됩니다.
- **프로젝트에 속하지 않은 주석 대기열은 Agent Observability 읽기 액세스 권한이 있는 모든 사용자에게 표시되며,** Restricted Dataset으로도 이를 숨길 수 없습니다. 대기열을 프로젝트로 이동하거나 프로젝트에서 다시 생성하여 제한을 적용하세요.
- **Restricted Dataset이 없는 프로젝트는 Agent Observability 읽기 액세스 권한이 있는 모든 사용자에게 표시됩니다**. 조직에서 Restricted Datasets 외부의 Agent Observability 데이터를 [Restricted][6]로 설정하지 않는 한, Data Access Control은 기본적으로 허용적입니다. 값이 프로젝트와 일치하지 않는 Restricted Dataset은 아무것도 제한하지 않습니다. 권한이 부여된 팀 또는 역할 외의 사용자를 통해 새 제한이 제대로 적용되는지 확인하세요.
- **Agent Observability가 [Restricted][6]로 설정된 경우, Restricted Dataset에 프로젝트 ID가 명시된 경우에만 프로젝트가 표시됩니다.** 애플리케이션 이름인 `ml_app` 값은 Offline Experiments에서 어떠한 액세스 권한도 부여하지 않으므로, 다른 Restricted Dataset에 지정된 팀과 역할을 포함하여 모든 사용자에게 프로젝트가 숨겨진 상태로 유지됩니다. [프로젝트 ID 찾기](#find-a-projects-id)를 참조하세요.
- **Restricted Dataset은 `ml_obs.*` 메트릭을 제한할 수 없습니다.** Agent Observability는 스팬 비용, 토큰, 평가 메트릭과 같은 [`ml_obs.*` 메트릭][12]을 스팬에서 생성합니다. 이는 표준 메트릭이며 [Data Access Control][1]은 사용자 지정 메트릭만 지원하므로, Agent Observability Restricted Dataset이나 사용자 지정 메트릭에 대한 Restricted Dataset 모두 이를 제한하지 않습니다. 이는 프로젝트의 실험 실행에 대해 표시되는 평가 메트릭과는 별개입니다. 메트릭을 쿼리할 수 있는 사용자는 메트릭 API, 대시보드 및 모니터를 통해 제한된 `ml_app`에 대한 `ml_obs.*` 메트릭을 쿼리할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/data_access/
[2]: /ko/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/access-controls
[4]: /ko/llm_observability/guide/offline_experiments_api/
[5]: /ko/api/latest/datasets/
[6]: /ko/account_management/rbac/data_access/#strict-mode
[7]: /ko/llm_observability/investigate/annotation_queues/#managing-queue-access
[8]: /ko/llm_observability/investigate/evaluations/
[9]: /ko/llm_observability/configure/prompt_management/
[10]: /ko/llm_observability/configure/prompt_management/#reuse-prompts-with-composition
[11]: /ko/llm_observability/instrument/prompt_tracking/
[12]: /ko/llm_observability/investigate/metrics/