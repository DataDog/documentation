---
description: 모니터 설정 페이지를 통해 조직 설정, 태그 정책, 알림 규칙을 구성하고 삭제된 모니터를 관리하세요.
further_reading:
- link: /monitors/
  tag: 설명서
  text: 모니터 생성
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림
- link: /monitors/notify/notification_rules/
  tag: 설명서
  text: 모니터 알림 규칙
- link: https://www.datadoghq.com/blog/how-to-audit-and-clean-up-monitors/
  tag: 블로그
  text: 모니터를 효과적으로 감사 및 정리하는 방법
- link: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
  tag: 블로그
  text: 모니터 태그 지정을 위한 모범 사례
- link: https://www.datadoghq.com/blog/monitor-notification-rules/
  tag: 블로그
  text: Datadog 모니터 알림 규칙을 사용해 모니터 경보 라우팅
title: 모니터 설정
---
## 개요 {#overview}

[모니터 설정 페이지][1]에서 다음 항목에 액세스하고 이를 제어할 수 있습니다.

* [조직 설정](#organization-settings)
* [태그 정책](#tag-policies)
* [알림 규칙](#notification-rules)
* [삭제된 모니터](#deleted-monitors)
* [자동화 및 에이전트](#automation--agents)


## 조직 설정 {#organization-settings}

### 모니터 시간대 기본 설정 {#monitors-time-zone-preference}

`Org Management` 권한이 있는 사용자는 모니터 경보 알림 내 경보 그래프 스냅샷에 사용되는 시간대를 사용자 지정할 수 있습니다.

{{< img src="monitors/settings/monitors-time-zone-preference.png" alt="모니터 시간대 기본 설정" style="width:70%;" >}}

이 설정은 조직 전체에 적용되므로 **모든** 모니터 경보 알림에 적용됩니다.

## 태그 정책 {#tag-policies}

모니터 태그 정책을 사용하면 Datadog 모니터의 태그 및 태그 값에 대한 데이터 유효성 검사를 강제할 수 있습니다. 이를 통해 경보가 분류 및 처리를 위해 올바른 다운스트림 시스템과 워크플로로 전송되도록 보장합니다.

<div class="alert alert-danger">설정 후 태그 정책은 <strong>모든</strong> Datadog 모니터에 적용됩니다</div>

- 새 모니터를 생성하려면 조직의 태그 정책을 준수해야 합니다.
- 조직의 태그 정책을 위반하는 기존 모니터는 계속해서 경보와 알림을 제공하지만, 다른 설정을 수정하려면 먼저 태그 정책에 맞게 업데이트해야 합니다.

### 모니터 태그 정책 구성{#configure-monitor-tag-policies}

1. [{{< ui >}}Monitors Settings{{< /ui >}}][1] 페이지로 이동합니다.
2. {{< ui >}}Tag policies{{< /ui >}} 탭을 엽니다. 태그 정책을 통해 적용되는 세 가지 데이터 유효성 검사 규칙이 있습니다.
    - 필수 값이 있는 태그 요구
    - 태그만 요구
    - 필수 값이 있는 선택적 태그
3. 녹색 확인 표시를 클릭하여 정책을 저장합니다.

{{< img src="/monitors/settings/tag_policies.png" alt="모니터 설정 태그 정책 페이지" style="width:100%;" >}}

### 필수 값이 있는 태그 요구{#require-tags-with-mandatory-values}

필수 태그를 적용하려면 {{< ui >}}Required{{< /ui >}} 확인란을 선택하고 태그 키와 값을 모두 지정합니다. 이 예제에서 모니터에는 `cost_center` 태그가 있어야 합니다. 값은 `cc1`, `cc2` 또는 `cc3`로 설정해야 합니다.

{{< img src="monitors/settings/monitor_tag_enforcement_key_and_value.png" alt="필수 값이 있는 필수 태그에 대한 태그 정책을 표시하는 모니터 설정 페이지" >}}

### 태그만 요구{#require-tags-only}

태그를 필수로 지정하되 사용자가 자신의 값을 지정하도록 허용할 수 있습니다. 이 예제에서 모니터에는 `product_id` 태그가 있어야 합니다. 값은 사용자가 지정하는 무엇이든 될 수 있습니다.

{{< img src="monitors/settings/monitor_tag_enforcement_key_only.png" alt="태그만 필수인 태그 정책을 표시하는 모니터 설정 페이지" >}}

### 필수 값이 있는 선택적 태그{#optional-tag-with-mandatory-values}

태그를 선택 사항으로 만들되 해당 태그가 있는 모니터가 특정 값을 사용하도록 요구하려면 {{< ui >}}Values{{< /ui >}} 필드에 태그 값을 입력합니다. 이 예시에서 `env` 태그는 선택 사항입니다. 하지만 모니터가 이 태그를 사용하는 경우 값은 `dev`, `staging` 또는 `prod`로 설정되어야 합니다.

{{< img src="monitors/settings/monitor_tag_enforcement_optional_key_with_values.png" alt="필수 값이 있는 선택적 태그에 대한 태그 정책을 표시하는 모니터 설정 페이지" >}}

### 권한 {#permissions}

모니터 태그 정책을 구성하려면 `MONITOR_CONFIG_POLICY_WRITE_PERMISSION` 권한이 있는 역할이 할당되어야 합니다.

자세한 내용은 [역할 기반 Access Control][2] 및 [역할 권한][3]을 참조하세요.

## 알림 규칙 {#notification-rules}

알림 규칙은 모니터 알림을 더 효과적으로 라우팅하는 방법을 제공합니다. 모니터 알림 규칙을 사용하면 모니터와 연결된 태그를 기반으로 경보를 라우팅하는 규칙을 생성하여 경보 커뮤니케이션 관리의 반복적인 작업을 줄일 수 있습니다.

모니터 알림 규칙을 생성하고 관리하려면 [모니터 알림 규칙][4]을 참조하세요.


## 삭제된 모니터{#deleted-monitors}

<div class="alert alert-warning">삭제된 Synthetic 모니터는 복구할 수 없으며 복원할 수 없습니다.</div>

모니터는 영구적으로 삭제되기 전까지 7일 동안 보관됩니다. 최근에 삭제된 Datadog 모니터를 복원하려면 다음을 수행하세요.
1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][1] 페이지로 이동합니다.
1. {{< ui >}}Deleted Monitors{{< /ui >}} 탭을 엽니다.
1. 복원하려는 모니터를 선택합니다.
1. 표 상단에 있는 {{< ui >}}Restore{{< /ui >}} 버튼을 클릭합니다.

{{< img src="monitors/settings/recently_deleted.png" alt="삭제된 모니터 복원" style="width:100%;">}}

## 자동화 및 에이전트 {#automation-agents}

{{< ui >}}Automation & Agents{{< /ui >}} 탭에서 Baseline Monitors(미리 보기)를 활성화하여 Datadog이 APM 서비스에 대한 오류율, 지연 시간 및 트래픽 모니터를 생성하고 조정하도록 할 수 있습니다. Baseline Monitors를 설정하려면 [Baseline Monitors][5]를 참조하세요.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings
[2]: /ko/account_management/rbac/
[3]: /ko/account_management/rbac/permissions/
[4]: /ko/monitors/notify/notification_rules/
[5]: /ko/monitors/baseline_monitors/