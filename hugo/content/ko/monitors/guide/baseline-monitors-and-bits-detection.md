---
description: Baseline Monitors와 Bits Detection의 차이점과 이를 함께 사용하는 방법을 알아보세요.
further_reading:
- link: /monitors/baseline_monitors/
  tag: 설명서
  text: Baseline Monitors
- link: /bits_ai/bits_detection/
  tag: 설명서
  text: Bits Detection
title: Baseline Monitors와 Bits Detection 비교
---
## 개요 {#overview}

[Baseline Monitors][1]와 [Bits Detection][2] 모두 자동으로 모니터를 생성합니다.

- **Baseline Monitors**: Datadog은 범위 내의 모든 APM 서비스에 동일한 결정론적 규칙을 적용하므로 모든 서비스가 일관된 최소 수준의 커버리지를 확보합니다.
- **Bits Detection**: Bits는 AI 추론을 사용하여 모니터링 대상을 결정합니다. 중요 엔드포인트를 식별하고, 프로덕션 동작을 기반으로 탐지 로직을 설정하며, 서비스 변경에 따라 해당 커버리지를 최신 상태로 유지합니다. 또한 APM을 넘어 호스트 및 서버리스 함수와 같은 리소스도 모니터링합니다.

두 기능을 동시에 사용할 수 있습니다. 두 기능을 모두 사용하면 범위 내의 모든 서비스가 기본 모니터링을 받게 되며, Bits Detection은 중요하다고 식별된 엔드포인트에 대한 모니터링을 추가합니다.

## 기능 비교 {#feature-comparison}

| | Baseline Monitors | Bits Detection |
|---|---|---|
| 리소스 유형 | APM 서비스 | APM 서비스, 호스트 및 서버리스 함수 |
| 모니터링 대상 | 범위 내 모든 서비스의 모든 진입점 | Bits가 사용자 및 비즈니스에 중요하다고 식별한 엔드포인트 |
| 엔드포인트당 모니터 | 오류율, 지연 시간 및 낮은 트래픽 | 오류율, 지연 시간 및 낮은 트래픽, 서비스 수준의 이상 모니터 및 Watchdog 모니터 |
| 활성화 방법 | [Monitor Settings][3] | Autonomous Ops 범위 |
| Notifications | 기본적으로 초안으로 생성됩니다. 모니터는 게시한 후에 알림을 보냅니다. | 게시된 모니터로 생성됩니다. Alerts는 자동으로 Bits 조사를 시작할 수 있습니다. |
| 수정 사항 | Datadog이 변경 사항을 유지합니다. | Datadog이 사용자의 변경 사항을 자체 구성으로 대체합니다. |
| 삭제된 모니터 | 삭제할 수 없습니다. Datadog이 모니터를 삭제하도록 범위를 축소하세요. | 엔드포인트가 여전히 중요한 경우 다음 업데이트 시 다시 생성됩니다. |
| 비용 | 추가 비용 없이 포함됩니다. | [AI Credits][4]을 사용합니다. |

**참고**: 각 기능은 자체 모니터를 생성합니다. 두 기능이 모두 포함하는 엔드포인트에는 두 세트의 모니터가 있을 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/baseline_monitors/
[2]: /ko/bits_ai/bits_detection/
[3]: /ko/monitors/baseline_monitors/#enable-baseline-monitors
[4]: /ko/account_management/billing/ai_credits/