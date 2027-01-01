---
description: Bits Detection이 중요한 서비스를 자율적으로 식별하고 시스템이 변화함에 따라 모니터링 범위를 관리하는 방법을 알아봅니다.
further_reading:
- link: https://www.datadoghq.com/blog/bits-detection/
  tag: 블로그
  text: Bits Detection을 사용해 영향이 큰 성능 저하를 자율적으로 모니터링
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: 블로그
  text: Bits AI를 통한 프로덕션 문제의 자율적 발견 및 해결
title: Bits Detection
---
{{< callout url="#" btn_hidden="true" header="false">}}
  Bits Detection은 미리 보기로 제공되고 있습니다. 액세스 권한을 요청하려면 Datadog 담당자에게 문의하세요.
{{< /callout >}}

## Overview {#overview}

엔지니어가 엔드포인트를 추가하고, 종속성을 이동하고, 사용자 흐름을 변경함에 따라 커버리지 드리프트를 모니터링하세요. 서비스가 최상위 수준에서는 정상으로 보이더라도, 중요한 경로 하나에서 장애가 발생하고 있을 수 있습니다. Bits Detection은 커버리지가 필요한 엔드포인트를 식별하고, 관찰된 프로덕션 동작을 기반으로 탐지 로직을 설정하며, 해당 커버리지를 최신 상태로 유지합니다. 기존 모니터는 그대로 유지되며, Bits Detection은 이와 함께 작동합니다.

Bits Detection은 다음 세 단계로 모니터링을 관리합니다.

- **중요한 리소스 식별**: Bits Detection은 지원되는 서비스 및 리소스를 평가하여 엔드포인트, 종속성 또는 흐름 중 사용자와 비즈니스에 중요할 가능성이 높은 항목을 확인합니다.
- **중요한 성능 저하 탐지**: Bits Detection은 중요한 리소스에 대한 관리형 모니터를 생성하고 조정합니다.
- **서비스 변화에 따라 적응**: Bits Detection은 서비스가 변화함에 따라 리소스의 중요도, 모니터링 범위 및 경보 동작을 재평가하여 모니터링을 프로덕션 환경에 맞게 유지합니다.

Bits Detection은 [Bits Autonomous Operations][6](Autonomous Ops)의 탐지 스테이지입니다. Bits Detection이 문제를 플래그 지정하면 Bits가 이를 분류하고, 조치가 필요한 경우 [Bits Investigation][4]을 통해 조사한 다음 [Bits Remediation][9]을 통해 해결합니다.

## Bits Detection 활성화 {#enable-bits-detection}

Autonomous Ops 범위를 생성하여 Bits Detection을 활성화합니다. 범위를 생성하면 Bits Detection은 해당 범위 내의 인프라 리소스에 대한 모니터링을 프로비저닝합니다. 서비스의 경우, 범위에서 Bits Managed Monitors 옵션을 켜면 Bits가 모니터링을 프로비저닝합니다.

범위 생성 방법에 대한 자세한 내용은 [범위 생성][7]을 참조하세요.

## 권한 {#permissions}

Bits Detection은 기존 Datadog 역할 기반 액세스 제어(RBAC) 권한을 사용합니다. Bits Detection 전용 권한은 없습니다.

| 액션                                                                  | 필수 권한 |
|:------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------- |
| Autonomous Ops 범위 및 범위 세부 정보 보기                           | Bits Investigations Read (`bits_investigations_read`) |
| 중요 엔드포인트 보기                                                 | APM Read (`apm_read`) |
| Bits Detection 모니터 보기                                            | Monitors Read (`monitors_read`) |
| 자동 조사를 포함하여 범위에 대한 탐지 커버리지 활성화, 편집, 이름 변경 또는 제거 | Bits Investigations Write (`bits_investigations_write`) 및 Monitors Write (`monitors_write`) |
| 엔드포인트를 중요 또는 중요하지 않음으로 표시                            | APM Read (`apm_read`) 및 Monitors Write (`monitors_write`) |
| 범위에 대한 경보 알림 설정 또는 변경 | Monitor Configuration Policy Write (`monitor_config_policy_write`) |

범위를 활성화하거나 편집하면서 알림을 설정하려면 Bits Investigations Write 및 Monitors Write 외에도 Monitor Configuration Policy Write 권한이 필요합니다.

역할에 권한을 할당하는 방법에 대한 자세한 내용은 [Access Control][12]을 참조하세요.

## Bits 활동 검토 {#review-bits-activity}

Bits가 활성화된 범위를 검토하려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5]으로 이동합니다. 범위를 열어 최근 Bits 활동과 구성을 검토합니다. 자세한 내용은 [범위 보기 및 관리][8]를 참조하세요.

## Bits Detection 알림 관리 {#manage-bits-detection-notifications}

Bits Detection 모니터는 고정된 임계값이 아니라 프로덕션 환경의 동작에 맞게 조정됩니다. 경보 알림 규칙을 사용하여 경보를 적절한 팀으로 라우팅합니다.

알림 규칙을 만들거나 편집하려면 Monitor Configuration Policy Write 권한이 필요합니다. 자세한 내용은 [권한](#permissions) 섹션을 참조하세요.

규칙을 설정하려면 [서비스 모니터링 개요][2]로 이동하여 {{< ui >}}Set Up Alert Notification Rules{{< /ui >}}를 클릭합니다.

1. {{< ui >}}Match notifications with specific tags{{< /ui >}}에서 쿼리를 검토합니다. Datadog은 선택한 서비스 및 Bits Detection 관리형 모니터에 대한 태그로 규칙을 미리 입력합니다. 필터는 더 추가할 수 있습니다.
1. {{< ui >}}Choose routing conditions and recipients{{< /ui >}}에서 {{< ui >}}Manual Routing{{< /ui >}} 또는 {{< ui >}}Dynamic Routing{{< /ui >}}을 선택합니다.
1. 일치하는 모니터 알림을 받을 수신자를 추가합니다.
1. 규칙의 이름을 지정합니다.
1. 규칙에 대한 권한을 정의합니다.
1. {{< ui >}}Create Rule{{< /ui >}}을 클릭합니다.

알림 규칙은 태그 쿼리와 일치하는 모니터에 적용됩니다. 사이드 패널에는 규칙과 일치하는 모니터 수가 표시되며, 일치하는 모니터의 예도 나열됩니다.

## Bits의 학습 지원 {#help-bits-learn}

피드백과 지침을 사용하여 Bits가 환경 내의 문제를 감지하고 처리하는 방식을 조정합니다. 경보를 유용하거나 불필요한 것으로 표시하고, 중요하다고 간주되는 엔드포인트를 업데이트하고, 범위에 대한 Bits 지침을 제공하며, 후속 조사에 대한 피드백을 제공할 수 있습니다.

### 경보에 대한 피드백 제공 {#provide-feedback-on-an-alert}

1. Bits Detection 경보를 엽니다.
1. 피드백 프롬프트에서 Bits가 경보를 보냈어야 하면 {{< ui >}}Yes{{< /ui >}}를 클릭하고, 보내지 않았어야 하면 {{< ui >}}No, Because…{{< /ui >}}를 클릭합니다.
1. {{< ui >}}No, Because…{{< /ui >}}를 클릭한 경우 이유를 선택합니다.
1. {{< ui >}}Send Feedback{{< /ui >}}를 클릭합니다.

### 리소스 중요도에 대한 피드백 제공 {#provide-feedback-on-resource-criticality}

Bits Detection은 중요도를 사용하여 어떤 리소스에 관리형 모니터링 범위를 적용해야 하는지 결정합니다. [서비스 모니터링 개요][2]에서 중요 모니터링 범위로 지정하지 않아야 할 엔드포인트 옆의 {{< ui >}}Mark as Not Critical{{< /ui >}}를 클릭하고, 중요 엔드포인트로 표시하려면 {{< ui >}}Add a New Endpoint{{< /ui >}}을 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/apm/services
[4]: /ko/bits_ai/bits_investigation/
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: /ko/bits_ai/bits_autonomous_operations/
[7]: /ko/bits_ai/bits_autonomous_operations/#create-a-scope
[8]: /ko/bits_ai/bits_autonomous_operations/#view-and-manage-scopes
[9]: /ko/bits_ai/bits_remediation/
[10]: https://app.datadoghq.com/bits/settings/memories
[11]: /ko/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[12]: /ko/account_management/rbac