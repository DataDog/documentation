---
description: 실험 시작, 트래픽 증가, 승자 배포 또는 취소 전에 검토를 요구하세요. 요청자 및 검토자 권한을 구성하세요.
further_reading:
- link: /experiments/plan_and_launch_experiments/
  tag: 설명서
  text: 실험 계획 및 시작
- link: /feature_flags/concepts/approvals/
  tag: 설명서
  text: Feature Flags 승인
- link: /feature_flags/concepts/permissions/
  tag: 설명서
  text: Feature Flags의 권한 및 Access Control
title: 실험 승인
---
## 개요 {#overview}

실험 승인을 사용하여 실험 시작, 트래픽 증가, 승자 배포 또는 취소 전에 검토를 요구하세요. Datadog Feature Flags를 사용하는 실험은 플래그 및 환경에 대한 승인 요구 사항을 따릅니다. UI에서는 승인 요청을 *제안*이라고도 합니다.

<div class="alert alert-info">요청을 제출하거나 적용하지 않고 승인하는 것만으로는 트래픽이 변경되지 않습니다. 요청을 적용하면 검토된 설정으로 작업이 수행됩니다.</div>

## 전제 조건 {#prerequisites}

- 표준 A/B 실험에 **Datadog Feature Flags**를 사용하세요. 설정 방법은 [Plan and Launch Experiments][4]를 참조하세요.
- 프로덕션 환경의 플래그 또는 실험 환경에 [승인 요구][1]를 설정하세요. 두 설정 중 하나라도 켜져 있으면 실험에 승인이 필요합니다. 한 설정을 끄더라도 다른 설정이 무시되지는 않습니다. 실험을 연결하면 해당 설정을 변경할 수 없으므로 실험을 연결하기 전에 플래그 승인을 구성하세요.
- 요청자와 검토자에게 [Permissions][5] 섹션에 나열된 권한을 부여하세요. Notifications는 액세스 권한을 부여하지 않습니다.

## 지원되는 구성 {#supported-configurations}

- 실험 승인은 카나리 배포, 밴딧 또는 외부에서 관리되는 무작위화가 포함된 실험에는 지원되지 않습니다.
- 시작 요청은 점진적 또는 일시 중지 단계, 자동화된 가드레일 작업 또는 APM 보존 작업 없이 즉각적인 시작과 고정된 트래픽을 요구합니다.
- 트래픽 증가 및 승자 롤아웃에는 활성 상태의 고정 트래픽이 필요합니다. 플래그는 강제 변형 없이 활성화되어야 하며, 실험은 자동화된 가드레일 또는 APM 유지 작업을 사용할 수 없습니다. 승자 요청에는 예약된 트래픽 중지가 있을 수 없습니다. 계획된 분석 기간이 지원됩니다.
- 트래픽 증가는 타겟팅이나 상대적 변형 분할을 변경할 수 없습니다. 트래픽 감소 및 실행 중인 실험에 대한 임의 편집은 지원되지 않습니다.
- 취소는 점진적 및 일시 중지된 트래픽 구성도 지원합니다.

실험 상태를 평가하는 보조 메트릭이 지원됩니다. 이는 자동화된 가드레일 작업과는 별개입니다.

## 요청 제출 {#submit-a-request}

1. 실험을 열고 작업을 선택하세요.

   | 작업 | 시작 위치 | 적용 시 효과 |
   |---|---|---|
   | 시작 | [초안 만들기][4]로 초안을 만들고 구성한 다음 {{< ui >}}Preview Experiment Setup{{< /ui >}}를 클릭하세요. | 실험과 설정된 기간이 시작됩니다. |
   | 트래픽 증가 | 타겟팅 및 무작위화 설정에서 트래픽 노출을 편집하세요. | 타겟팅과 변형 간 상대적 트래픽 배분 비율을 유지하면서 노출을 늘립니다. |
   | 승자 롤아웃 | {{< ui >}}Propose Decision for Approval{{< /ui >}}를 열고 승리한 변형을 선택하세요. | 실험을 종료하고 검토된 타겟팅 규칙과 트래픽 노출(반드시 전체 트래픽은 아님)을 사용하여 승리한 변형을 제공합니다. |
   | 취소 | {{< ui >}}Propose Decision for Approval{{< /ui >}}를 열고 {{< ui >}}Cancel experiment due to a bug or configuration issue{{< /ui >}}를 선택하세요. | 실험의 타겟팅 규칙을 제거하고 취소됨으로 표시합니다. 기타 플래그 규칙 및 기본 변형이 어떤 변형이 제공될지 결정합니다. |

2. 제안된 설정과 그것이 플래그에 미치는 영향을 검토하세요. 시작 요청의 경우 기간과 플래그 활성화 또는 변형 재정의에 대한 변경 사항도 확인하세요. 변형 재정의는 단일 변형을 강제합니다.
3. 변경 사항을 설명하고, 알림 수신자를 하나 이상 선택한 다음 {{< ui >}}Submit for Review{{< /ui >}}를 클릭하세요.

제출 후 요청 상태는 **Pending**이 됩니다. 시작 요청은 실험을 초안 상태로 둡니다. 기타 요청은 실행 중인 실험을 변경하지 않습니다.

## 검토 및 적용 {#review-and-apply}

1. 알림, 실험 또는 플래그 페이지에서 요청을 엽니다.
2. 요청자, 설명, 환경 및 제안된 변경 사항을 검토하세요.
3. 적용하지 않고 승인하려면 {{< ui >}}Approve{{< /ui >}}, 두 작업을 모두 수행하려면 {{< ui >}}Approve & Apply{{< /ui >}}, 요청을 거부하려면 {{< ui >}}Reject{{< /ui >}}를 선택하세요.
4. 승인된 요청을 적용하려면 {{< ui >}}Apply Changes{{< /ui >}}를 선택하거나, 시작 요청의 경우 {{< ui >}}Start Experiment{{< /ui >}}를 선택하세요.

요청자는 **Feature Flag Approvals Override** 권한이 없는 한 자신의 요청을 승인할 수 없습니다. 해당 권한이 있는 경우 {{< ui >}}Override & Apply{{< /ui >}}을 선택하여 다른 검토자의 승인 없이 진행합니다. 재정의를 하더라도 실험 및 플래그에 대한 액세스 권한이 필요하며 지원되지 않거나 충돌하는 변경 사항은 적용할 수 없습니다.

요청을 적용한 후 실험의 상태와 트래픽 설정이 검토된 설정과 일치하는지 확인합니다. 시작 요청의 경우 구성된 기간은 요청을 적용할 때 시작됩니다.

예를 들어, 타겟팅 규칙과 일치하는 트래픽의 20%를 두 변형으로 균등하게 나누어 노출하는 실험을 고려해 보세요. 노출을 40%로 늘리라는 요청은 검토자가 {{< ui >}}Approve{{< /ui >}}를 선택한 후에도 노출을 20%로 유지합니다. 승인된 요청을 적용하면 노출이 40%로 증가하며 50/50 변형 분할이 유지됩니다.

### 요청 상태 {#request-statuses}

| 상태 | 의미 | 이 요청에 따른 트래픽 변경 여부 |
|---|---|---|
| Pending | 검토 대기 | 아니요 |
| Approved | 승인되었으나 적용 대기 중 | 아니요 |
| Applied | 검토된 작업 적용 | 예, [요청 제출](#submit-a-request) 섹션에 설명된 대로입니다. |
| Rejected | 검토자의 요청 거부 | 아니요 |
| Withdrawn | 실험 페이지의 {{< ui >}}Delete suggestion{{< /ui >}} 또는 검토 사이드바의 {{< ui >}}Discard{{< /ui >}}을 사용한 보류 중인 요청 제거 | 아니요 |
| Discarded | 적용 전에 검토 사이드바의 {{< ui >}}Discard{{< /ui >}}을 사용한 승인된 요청 제거 | 아니요 |

보류 중이거나 승인된 요청을 변경하려면 {{< ui >}}Discard{{< /ui >}} 또는 {{< ui >}}Delete suggestion{{< /ui >}}을 선택한 다음 새 요청을 제출하세요. 폐기하면 실험이 아닌 요청이 제거됩니다. 보류 중이거나 승인된 요청은 누군가가 이를 적용하거나 제거할 때까지 충돌하는 변경 사항을 차단합니다. 검토자는 보류 중인 요청을 거부할 수도 있습니다. 적용된 요청은 폐기할 수 없습니다.

## 권한 {#permissions}

사용자에게는 [조직 권한][2]과 실험 및 기능 플래그에 대한 액세스 권한이 모두 필요합니다.

워크플로에는 이러한 기본 조직 권한과 실험 및 플래그 모두에 대한 읽기 액세스 권한이 필요합니다.

- `product_analytics_experiments_read`
- `feature_flag_config_read`
- `feature_flag_environment_config_read`
- `feature_flag_config_write`

각 작업에는 다음 표의 액세스 권한도 필요합니다. [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}][3]에서 플래그 액세스를 구성하고 {{< ui >}}Experiment actions{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}에서 실험 액세스를 구성하세요.

| 작업 | 추가 조직 권한 | 실험 액세스 | 기능 플래그 액세스 |
|---|---|---|---|
| 요청 제출 또는 승인된 요청 적용 | `product_analytics_experiments_write` | 편집자 | 기여자 또는 편집자 |
| 다른 사용자 요청의 적용 없는 승인 또는 거부 | 없음 | 뷰어 | 편집자 |
| 다른 사용자 요청 승인 및 적용 | `product_analytics_experiments_write` | 편집자 | 편집자 |
| 자신의 보류 중이거나 승인된 요청 폐기 | 없음 | 뷰어 | 기여자 또는 편집자 |
| 다른 사용자의 대기 중이거나 승인된 요청 폐기 | None | Viewer | Editor |
| 자신의 요청 재정의 및 적용 | `product_analytics_experiments_write` 및 `feature_flag_approvals_override` | Editor | Contributor 또는 Editor |

`feature_flag_approvals_override`을 사용하면 플래그 Editor 액세스 없이도 승인하거나 거부할 수 있습니다. 이는 기본 권한이나 실험 변경을 적용하는 데 필요한 권한을 대체하지 않습니다.

환경에서 승인 요구 사항을 구성하려면 `feature_flag_environment_config_write` 권한이 필요합니다.

### 제출은 허용하되 승인은 허용하지 않음 {#allow-submission-but-not-approval}

제한된 플래그에 대해 기본 권한, `product_analytics_experiments_write`, 실험 **Editor** 액세스 및 **Contributor** 액세스를 부여합니다. 어떠한 역할, 팀 또는 직접 할당을 통해서도 플래그 **Editor** 액세스나 `feature_flag_approvals_override` 권한을 부여하지 마세요.

이 구성을 가진 사용자는 요청을 제출하고 승인된 요청을 적용할 수 있지만, 요청을 승인하거나 거부할 수는 없습니다. 제한 없는 플래그는 이러한 분리를 강제하지 않습니다.

## 문제 해결 {#troubleshooting}

- **승인 설정을 변경할 수 없음**: 연결된 실험이 플래그 수준의 변경을 방지합니다. 대기 중인 요청이나 승인된 트래픽이 있는 활성 실험은 환경 변경을 차단할 수 있습니다. 다시 시도하기 전에 승인 워크플로를 통해 요청을 해결하거나 영향을 받는 실험을 완료 또는 취소하세요.
- **요청이 오래되었거나 충돌함**: 페이지를 새로 고치고 실험, 플래그 및 충돌하는 요청을 확인하세요. 승인된 요청을 적용하거나 폐기하고, 대기 중인 요청을 거부하거나 폐기하세요. 검토된 설정이 더 이상 유효하지 않은 요청을 폐기하고 다시 제출하세요.
- **다른 사용자의 작업이 표시되지 않음**: 페이지를 새로 고치거나 요청을 다시 여세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/approvals/
[2]: /ko/account_management/rbac/
[3]: /ko/feature_flags/concepts/permissions/#granular-access-on-individual-flags
[4]: /ko/experiments/plan_and_launch_experiments/
[5]: #permissions