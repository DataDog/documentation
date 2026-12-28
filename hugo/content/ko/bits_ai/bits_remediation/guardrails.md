---
description: Bits가 수행할 수 있는 수정 작업, 해당 작업이 적용되는 위치, 작업을 승인해야 하는 사용자를 정의하세요.
further_reading:
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: 블로그
  text: Bits Autonomous Operations를 통한 인프라 문제 자동 해결
site_support_id: bits_remediation
title: Bits Guardrails
---
가드레일을 사용하면 관리자가 Bits가 수행할 수 있는 수정 작업, 해당 작업이 적용되는 위치, 작업을 승인해야 하는 사용자를 정의할 수 있습니다. 예를 들어, `service:checkout` 범위로 지정된 `rollbackDeployment`에 대한 {{< ui >}}Ask{{< /ui >}} 가드레일은 Bits가 체크아웃 서비스에 대한 배포를 롤백하기 전에 미리 정의된 승인자에게 알림을 보냅니다.

Bits는 가드레일이 작업과 해당 작업의 대상이 되는 리소스를 모두 포함하는 경우에만 수정 작업을 수행할 수 있습니다. 가드레일이 작업을 포함하지 않는 경우, Bits는 해당 작업을 권장할 수는 있지만 실행할 수는 없습니다. Bits가 인프라에 대해 작업을 수행하도록 설정하는 방법에 대한 자세한 내용은 [Infrastructure Actions][5]를 참조하세요.

가드레일은 [Execution Policies][2]를 통해 작업을 승인합니다. {{< ui >}}Ask{{< /ui >}} 가드레일을 생성하면 Datadog은 자동으로 일치하는 `[Bits Guardrail]` 실행 정책을 생성합니다.

## 요구 사항 {#requirements}

- 가드레일을 생성하려면 `guardrails_read` 및 `guardrails_write` 권한이 필요합니다. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][3]에서 활성화하세요.
- 가드레일이 적용되는 작업을 승인하려면 승인자의 역할에 `bits_investigations_write` 및 `guardrails_read` 권한이 있어야 합니다. 승인자는 사용자로서 또는 팀이나 역할을 통해 {{< ui >}}Ask{{< /ui >}} 가드레일에 지정되어 있어야 합니다.

## 가드레일 생성 {#create-a-guardrail}

가드레일을 생성하려면 다음 단계를 따르세요.

1. [{{< ui >}}Bits Guardrails{{< /ui >}}][1]로 이동하여 {{< ui >}}Create Guardrail{{< /ui >}}을 클릭하세요.
1. 대상으로 지정할 인프라 유형을 선택하세요.
1. 가드레일이 대상으로 할 하나 이상의 사용 가능한 작업을 선택하세요. 예를 들어, Kubernetes 통합의 경우 배포 롤백, Kubernetes 객체 패치 또는 삭제와 같은 작업을 선택할 수 있습니다.
1. 가드레일이 적용되는 리소스를 식별하는 태그(예: `service:checkout`)를 추가하세요. 여러 태그가 함께 작동하는 방식에 대한 자세한 내용은 [태그를 사용한 리소스 대상 지정](#about-targeting-resources-with-tags) 섹션을 참조하세요.
1. 선택한 작업 및 범위에 대해 Bits가 언제 작업을 수행할 수 있는지 결정하세요.
   - {{< ui >}}Allow{{< /ui >}}: 승인 없이 Bits가 작업을 수행할 수 있습니다.
   - {{< ui >}}Ask{{< /ui >}}: Bits가 작업을 실행하기 전에 사용자 승인이 필요합니다. 승인할 수 있는 팀, 역할 또는 개인을 하나 이상 선택하세요.
   - {{< ui >}}Deny{{< /ui >}}: Bits는 작업을 권장할 수 있지만 직접 수행할 수는 없습니다.
1. (선택 사항) Bits가 메시지를 게시할 Slack 워크스페이스 및 채널을 선택하세요. 이 기능을 사용하려면 [Slack 통합][4]이 필요합니다. 비공개 채널의 경우, 먼저 Datadog 앱을 채널에 초대하세요.

   Bits가 채널을 사용하는 방식은 가드레일 유형에 따라 다릅니다.
   - {{< ui >}}Ask{{< /ui >}} 가드레일의 경우 {{< ui >}}Notify when approval is needed{{< /ui >}}을 켜세요. Bits가 채널에 승인 요청을 게시합니다. Slack에서 승인하려면 각 승인자가 자신의 Slack 계정을 Datadog에 연결해야 합니다.
   - {{< ui >}}Allow{{< /ui >}} 가드레일의 경우, Bits가 승인 없이 작업을 수행하면 채널에 알림을 게시합니다.
1. 검토 단계에서 가드레일 이름을 입력한 다음 저장하세요.

## 태그를 사용한 리소스 대상 지정 {#about-targeting-resources-with-tags}

가드레일에 추가하는 태그가 해당 가드레일의 범위를 정의합니다.

가드레일 태그에는 다음과 같은 요구 사항이 있습니다.

- 태그는 Datadog의 리소스 태그와 정확히 일치해야 합니다. 태그가 정확히 일치하지 않으면 대상 리소스는 가드레일의 적용을 받지 않습니다.
- 와일드카드는 지원되지 않습니다.

두 개 이상의 태그를 추가하면 Bits는 다음 논리를 사용하여 리소스를 타겟팅합니다.

- 태그의 키는 같지만 값이 다른 경우, 가드레일은 해당 값 중 _하나라도_ 가진 리소스에 적용됩니다. 예를 들어, `env:staging` 및 `env:prod` 태그를 포함하면 가드레일은 `staging` 또는 `prod` 중 하나에 있는 리소스에 적용됩니다.
- 태그의 키가 다른 경우, 가드레일은 _모든_ 태그를 가진 리소스에만 적용됩니다. 예를 들어, `service:checkout` 및 `kube_deployment:checkout` 태그를 포함하면 가드레일은 두 태그를 모두 가진 리소스에만 적용됩니다.

## 중복되는 가드레일 정보 {#about-overlapping-guardrails}

둘 이상의 가드레일이 동일한 작업 및 리소스에 적용되는 경우, 더 제한적인 가드레일이 적용됩니다. {{< ui >}}Deny{{< /ui >}}이 {{< ui >}}Ask{{< /ui >}}보다 우선하며, {{< ui >}}Ask{{< /ui >}}가 {{< ui >}}Allow{{< /ui >}}보다 우선합니다. 둘 이상의 {{< ui >}}Ask{{< /ui >}} 가드레일이 동일한 작업 및 리소스에 적용되는 경우, 해당 가드레일 중 하나에 지정된 승인자라면 누구나 해당 작업을 승인할 수 있습니다.

예를 들어, 하나의 {{< ui >}}Deny{{< /ui >}} 가드레일은 `env:prod`으로 범위가 지정되고, 하나의 {{< ui >}}Ask{{< /ui >}} 가드레일은 `service:checkout` 및 `env:prod`로 범위가 지정된다고 가정해 보겠습니다. `checkout` 리소스가 `prod`에 있는 경우 {{< ui >}}Deny{{< /ui >}} 가드레일이 적용됩니다.

[1]: https://app.datadoghq.com/bits/settings/guardrails
[2]: /ko/actions/execution_policies/
[3]: https://app.datadoghq.com/organization-settings/roles
[4]: /ko/integrations/slack/
[5]: /ko/bits_ai/bits_remediation/infrastructure_actions/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}