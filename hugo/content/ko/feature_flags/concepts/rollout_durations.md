---
description: 점진적 롤아웃 단계 간에 공유 대기 시간 또는 서로 다른 대기 시간을 구성합니다.
further_reading:
- link: /feature_flags/use_cases/progressive_rollouts
  tag: 설명서
  text: 점진적 롤아웃 및 카나리
- link: /feature_flags/concepts/scheduled_rollouts
  tag: 설명서
  text: 예약된 롤아웃
- link: /feature_flags/concepts/traffic_splitting
  tag: 설명서
  text: 트래픽 분할 및 무작위화
title: 롤아웃 단계 기간
---
## 개요 {#overview}

롤아웃 단계 기간은 점진적 롤아웃이 다음 단계로 진행되기 전에 각 노출 비율에서 유지되는 시간을 제어합니다.

모든 단계에 동일한 기간을 적용하거나 각 단계마다 다른 기간을 구성할 수 있습니다. 예를 들어, 노출을 100%로 늘리기 전에 롤아웃을 5% 노출에서 30분 동안, 그 다음 25%에서 4시간 동안 유지합니다.

## 롤아웃 단계 구성 {#configure-rollout-steps}

1. 기능 플래그를 열고 구성할 환경을 선택합니다.
2. **Add Targeting Rule**로 타겟팅 규칙을 만들거나 기존 규칙을 엽니다.
3. **Add Rollout Steps**를 클릭하여 롤아웃 구성을 선택합니다. 기존 점진적 롤아웃의 경우 **Edit rollout steps**를 클릭합니다.
4. 노출 비율을 조정하고 필요에 따라 단계를 추가하거나 제거합니다.
5. 다음 옵션 중 하나를 사용하여 대기 시간을 구성합니다.

### 모든 단계에 동일한 기간 사용 {#use-the-same-duration-for-all-steps}

1. 첫 번째 단계 아래에서 **Use this duration for all steps**를 선택합니다.
2. 양수의 대기 시간을 입력하고 **minutes**, **hours** 또는 **days**를 선택합니다.
3. **Save**를 클릭합니다.

{{< img src="feature_flags/concepts/rollout-step-durations-uniform.png" alt="공유 기간 확인란이 선택되고 단계 간 1일, 총 기간 2일로 설정된 롤아웃 편집기입니다." style="width:100%;" >}}

첫 번째 단계의 기간은 후속 단계가 있는 모든 단계에 적용됩니다. 해당 기간을 변경하면 이러한 모든 대기 시간이 업데이트됩니다.

새 점진적 롤아웃의 경우 기본 대기 시간은 1일입니다.

**참고**: 서로 다른 대기 시간이 설정된 롤아웃에서 **Use this duration for all steps**를 선택하면 다른 대기 시간이 첫 번째 단계의 기간으로 대체됩니다.

### 단계 간의 사용자 지정 기간 설정 {#set-custom-durations-between-steps}

1. **Use this duration for all steps** 선택을 해제합니다.
2. 마지막 단계를 제외한 각 단계 아래에 양수의 대기 시간을 입력하고 단위를 선택합니다.
3. **Total duration**을 검토한 후 **Save**를 클릭합니다.

{{< img src="feature_flags/concepts/rollout-step-durations-custom.png" alt="30분 및 4시간의 개별 대기 시간과 4시간 30분의 총 기간을 가진 롤아웃 편집기." style="width:100%;" >}}

각 대기 시간은 서로 다른 값과 단위를 사용할 수 있습니다. 하나의 대기 시간을 편집해도 다른 대기 시간은 변경되지 않습니다.

## 예: 노출 점진적 증가 {#example-gradually-increase-exposure}

다음 설정으로 3단계 롤아웃을 구성합니다.

- **1단계: 5% 노출**: 다음 단계로 진행하기 전에 30분 동안 대기합니다.
- **2단계: 25% 노출**: 다음 단계로 진행하기 전에 4시간 동안 대기합니다.
- **3단계: 100% 노출**: 롤아웃이 최종 노출 비율에 도달합니다.

시작 후 롤아웃은 30분 동안 5%로 유지된 뒤 25%로 증가해 4시간 동안 유지되고, 이후 100%에 도달합니다. 구성된 총 기간은 **4시간 30분**입니다.

## 롤아웃 일정 검토 {#review-the-rollout-schedule}

롤아웃 그래프는 연속된 단계 간에 구성된 대기 시간을 표시합니다. **Total duration**은 해당 대기 시간을 합산하여 최종 단계에 도달하는 데 필요한 시간을 보여줍니다.

향후 시작을 예약하는 경우, 시작 전 시간은 총 롤아웃 기간과 별개입니다.

구성을 저장해도 수동으로 시작하는 롤아웃이 시작되지는 않습니다. 롤아웃 시작, 일시 중지 및 중지에 대한 지침은 [Progressive Rollouts and Canaries][1]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/use_cases/progressive_rollouts/#start-and-control-the-rollout