---
description: Datadog에서 정규식을 사용하여 APM 리소스 이름을 다시 작성하고, 트레이서나 Agent 구성을 변경하지 않고 카디널리티가
  높은 리소스를 통합합니다.
further_reading:
- link: /tracing/services/service_remapping_rules/
  tag: 설명서
  text: 서비스 리매핑 규칙
- link: /tracing/troubleshooting/quantization/
  tag: 설명서
  text: APM 데이터 양자화
title: 리소스 이름 변경 규칙
---
{{< callout url="https://www.datadoghq.com/product-preview/resource-renaming-rules/" header="미리 보기에 참여하세요!" >}}
리소스 이름 바꾸기 규칙은 미리 보기 상태입니다. 액세스 권한을 요청하려면 이 양식을 작성하세요.
{{< /callout >}}

## 개요 {#overview}

트레이서 구성 변경, Agent 설정 업데이트 또는 코드 재배포 없이 ID만 다른 리소스를 통합합니다. 리소스 이름 바꾸기 규칙은 정규식과 대체 문자열을 사용하여 Datadog에서 APM 데이터가 수신될 때(인테이크 시) `resource_name`을 다시 작성합니다. 예를 들어, 규칙을 사용하여 `GET /users/39874984`와 `GET /users/4987398`를 단일 `GET /users/{user_id}` 리소스로 다시 작성하면 서비스 페이지, 트레이스 메트릭 및 모니터가 각 ID 대신 엔드포인트를 추적하게 됩니다.

<div class="alert alert-info">각 조직은 최대 1,000개의 리소스 이름 바꾸기 규칙을 포함할 수 있습니다.</div>

## 전제 조건 {#prerequisites}

리소스 이름 바꾸기 규칙을 생성, 편집, 활성화, 비활성화 및 삭제하려면 **APM Service Remapping Write** 권한(`apm_service_renaming_write`)이 있어야 합니다. Datadog Role-Based Access Control에 대한 자세한 내용은 [권한][1]을 참조하세요.

트레이서나 Agent 버전 요구 사항은 없습니다.

## 리소스 이름 바꾸기 규칙 생성 {#create-a-resource-renaming-rule}

### 1단계: 대상 서비스 선택 {#step-1-select-the-service-to-target}

1. Datadog에서 {{< ui >}}APM{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Resource Rules{{< /ui >}}][2]로 이동한 후 {{< ui >}}Add rule{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Target an attribute and a service{{< /ui >}}에서 대상 서비스를 선택하거나, 모든 서비스에 규칙을 적용하려면 {{< ui >}}Service{{< /ui >}} 필드를 비워 둡니다. {{< ui >}}Attribute{{< /ui >}} 필드는 `resource_name`로 설정됩니다.
   - [서비스 재매핑 규칙][3]으로 설정된 이름이 아닌, 트레이서가 보낸 서비스 이름을 선택합니다.
   - 패턴이 모든 서비스에 적용되는 경우가 아니라면 규칙 범위를 단일 서비스로 지정합니다.

### 2단계: 변환 정의 {#step-2-define-the-transformation}

1. {{< ui >}}Pattern{{< /ui >}} 필드에 다시 작성할 리소스 이름과 일치하는 정규식을 입력합니다. 예를 들어, `(\w+) /api/v1/users/[0-9a-fA-F-]{36}/orders/\d+`입니다.
   - 패턴은 전체 리소스 이름과 일치해야 합니다. 예를 들어, `/users/\d+`은 `GET /users/123`와 일치하지 않습니다. `.*` 또는 캡처 그룹을 사용하여 유지하려는 리소스 이름의 일부를 포함합니다.
   - 패턴은 [RE2 구문][4]을 사용합니다. Lookaround 및 역참조는 지원되지 않습니다.
   - [양자화][5] 후 Datadog에 표시되는 리소스 이름에 대해 패턴을 작성합니다. 예를 들어, Datadog은 규칙이 실행되기 전에 GUID를 `{guid}`으로, 6자리 이상의 숫자 ID를 `{num}`로 바꿉니다.
   - {{< ui >}}See examples{{< /ui >}}을 전환하여 샘플 패턴을 확인합니다.
1. {{< ui >}}Replacement{{< /ui >}} 필드에 새 리소스 이름을 입력합니다. 예를 들어, `$1 /api/v1/users/{user_id}/orders/{order_id}`입니다.
   - `$1`에서 `$9`까지의 캡처 그룹을 참조하거나, 명명된 그룹의 경우 `${name}`을 사용합니다. 그룹 참조 바로 뒤에 숫자를 배치하려면 중괄호를 사용합니다(예: `${1}2`).
   - 기타 모든 텍스트는 리터럴입니다. `{user_id}`와 같은 플레이스홀더에는 특별한 의미가 없습니다.
1. 미리 보기를 검토합니다. 입력하는 동안 미리 보기에는 지난 15분 동안 수신된 스팬 및 메트릭에서 샘플링된 리소스 이름의 현재 값과 새 값이 표시됩니다. {{< ui >}}Matches only{{< /ui >}}을 선택하여 패턴이 캡처하는 값만 표시합니다. 일치하는 값이 예상 리소스로 축소되는지, 그리고 규칙이 서로 다른 엔드포인트를 병합하지 않는지 확인합니다.

**참고**: 각 리소스 이름에는 하나의 규칙만 적용되며 규칙은 연결되지 않습니다. 리소스 이름에 사용자 ID와 주문 ID와 같은 여러 ID가 포함된 경우, 이를 모두 처리하는 단일 규칙을 사용합니다.

### 3단계: 영향 검토 및 저장 {#step-3-review-the-impact-and-save}

1. {{< ui >}}Review the impact{{< /ui >}} 아래에 나열된 모니터를 검토합니다. 이들은 `resource_name`을 기준으로 필터링하거나 그룹화하는 APM 모니터 및 `trace.*` 메트릭 모니터로, 규칙의 영향을 _받을 수 있습니다_. 규칙이 다시 작성하는 리소스 이름을 참조하는 모든 모니터를 업데이트합니다.
1. {{< ui >}}Enable{{< /ui >}}을 클릭하여 규칙을 저장하고 새 데이터에 적용하거나, {{< ui >}}Save as draft{{< /ui >}}을 클릭하여 규칙을 적용하지 않고 저장합니다. 규칙을 활성화한 후 _효과가 나타나기까지 몇 분 정도 걸릴 수 있습니다_.
1. 규칙이 적용된 후 작동하는지 확인합니다. Trace Explorer에서 `service:<SERVICE_NAME> @renaming_rules.resource_name.original:*`를 검색하고 일치하는 스팬에 새 리소스 이름이 표시되는지 확인합니다.

## 리소스 이름 바꾸기 규칙 동작 {#resource-renaming-rules-behavior}

리소스 이름 바꾸기 규칙은 수집 시 APM 데이터의 `resource_name`을 다시 작성하여 작동합니다. 규칙을 생성해도 트레이서나 Agent 구성은 변경되지 않습니다.

리소스 이름 바꾸기 규칙은 인덱싱된 스팬 및 스팬 기반 메트릭을 포함한 APM 스팬과 트레이스 메트릭(`trace.*`)에 적용됩니다.

- **과거 데이터:** 리소스 이름 바꾸기 규칙에 의한 변경 사항은 규칙이 활성화된 동안 수집된 데이터에만 영향을 미치며, 과거 데이터는 소급하여 업데이트되지 않습니다. 규칙을 비활성화하거나 삭제하면 새 데이터에 적용되는 것이 중단되지만, 이전에 수집된 데이터의 리소스 이름은 복원되지 않습니다.
- **원본 리소스 이름:** 다시 작성된 스팬은 `renaming_rules.resource_name.original` 속성에 원본 리소스 이름을 유지하고 `renaming_rules.resource_name.rule` 속성에 일치하는 규칙의 ID를 유지합니다. 트레이스 메트릭은 원본 리소스 이름을 유지하지 않습니다. 원본 리소스 이름은 카디널리티가 높으므로 스팬 기반 메트릭이나 모니터 그룹화에 사용하지 마세요.
- **규칙 순서:** 서비스로 범위가 지정된 규칙은 모든 서비스에 적용되는 규칙보다 먼저 적용됩니다. 동일한 범위 내에서 규칙에는 정의된 순서가 없습니다. 각 리소스 이름은 하나의 규칙에 의해서만 다시 작성되므로 동일한 범위의 규칙이 겹치지 않도록 하세요.
- **서비스 일치:** 규칙의 서비스는 스팬의 `base_service`과 정확히 일치해야 하며, `base_service`가 없는 경우에는 스팬의 `service`과 일치해야 합니다. 리소스 이름 바꾸기 규칙은 [서비스 재매핑 규칙][3]보다 먼저 적용됩니다.
- **정규 표현식:** 패턴은 전체 리소스 이름과 일치해야 하며 Datadog의 기본 제공 양자화 및 난독화 이후에 적용됩니다. 패턴과 대체 항목은 각각 최대 5,000자까지 포함할 수 있습니다.
- **삭제된 데이터:** 리소스 이름 바꾸기 규칙은 데이터를 삭제하거나 샘플링하지 않습니다. 규칙을 적용할 수 없는 경우 리소스 이름은 변경되지 않습니다.
- **리소스 제한:** 서비스가 리소스 제한에 도달한 경우, 규칙을 활성화한 후 새 리소스 이름이 나타나기까지 최대 약 40분이 걸릴 수 있습니다.
- **Dashboards 및 모니터:** 이전 리소스 이름을 참조하는 기존 쿼리는 자동으로 업데이트되지 않습니다. 모니터, 대시보드, SLO, 보존 필터 및 스팬 기반 메트릭을 수동으로 검토하고 업데이트하세요.
- **Agent 측 양자화:** 리소스 이름 바꾸기 규칙은 Agent에서 [태그를 `DD_APM_REPLACE_TAGS`로 대체][5]하는 것의 대안입니다. 리소스 이름 바꾸기 규칙은 Agent 구성 변경이나 재배포 없이 모든 호스트에 한꺼번에 적용됩니다.

[1]: /ko/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/apm/settings/renaming-rules
[3]: /ko/tracing/services/service_remapping_rules/
[4]: https://github.com/google/re2/wiki/Syntax
[5]: /ko/tracing/troubleshooting/quantization/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}