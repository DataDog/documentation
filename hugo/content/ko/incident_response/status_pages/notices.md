---
description: 성능 저하를 게시하고 유지 관리 기간을 예약하여 상태 페이지에서 서비스 영향을 알립니다.
further_reading:
- link: /incident_response/status_pages/
  tag: 설명서
  text: Datadog 상태 페이지
title: 공지사항
---
알림은 시스템 상태를 전달하기 위해 상태 페이지에 게시되는 메시지입니다. Status Pages는 두 가지 유형의 알림을 지원합니다. 하나는 계획에 없던 서비스 영향으로 인한 **성능 저하**, 다른 하나는 계획된 가동 중지의 **유지 관리 기간**입니다.

{{< img src="incident_response/status_pages/select_notice_type_status_page.png" alt="상태 페이지 알림 선택기, 성능 저하 및 예약된 유지 관리 옵션 포함" style="width:60%;" >}}

## 성능 저하 게시 {#publish-a-degradation}

{{< img src="incident_response/status_pages/shopist_status_page_degradations2.png" alt="성능 저하를 겪고 있는 서비스 구성 요소를 표시한 상태 페이지 예시" style="width:100%;" >}}

성능 저하 알림은 인시던트 또는 서비스 중단과 같이 **계획되지 않은 서비스 영향**을 알립니다. 성능 저하 알림을 사용하여 문제를 조사, 완화, 해결하는 과정에서 사용자에게 계속 정보를 제공하세요.

상태 페이지에서 **알림 게시**를 클릭하고 **성능 저하**를 선택한 뒤, 다음 내용을 제공합니다.

| 필드 | 설명 |
| ---- | ---- |
| **알림 제목** | 문제에 대한 짧고 명확한 설명 <br>*예: 미국 지역의 오류율 증가* |
| **상태** | 문제의 현재 상태: <br>- 조사 중 <br>- 식별됨 <br>- 모니터링 <br>- 해결됨 |
| **메시지** | 사용자를 위한 추가적인 세부 정보 <br>*예: 당사에서 문제를 인지하고 있으며 해결을 위해 노력 중입니다.* |
| **영향을 받은 구성 요소** | 성능 저하로 인해 영향을 받은 하나 이상의 구성 요소 |
| **영향** | 구성 요소당 영향 수준: <br>- 정상 작동 <br>- 성능 저하 <br>- 부분 중단 <br>- 주요 중단 |
| **Notify subscribers** | 토글을 켜서 구독한 사용자에게 업데이트를 전송합니다. 이메일의 경우 페이지 수준의 [**Notify subscribers**][1] 설정도 필요합니다. |

{{< img src="incident_response/status_pages/publish_status_page_degradation_1.png" alt="성능 저하에 대한 알림 모달 게시의 예" style="width:60%;" >}}

성능 저하 알림을 검토하고 게시하면 다음과 같이 처리됩니다.
- **상태 페이지 목록**에서 활성 알림 아래에 표시됩니다.
- 영향을 받은 구성 요소의 업타임 표시줄을 업데이트합니다. **부분 중단** 또는 **주요 중단**으로 설정된 구성 요소도 영향이 지속되는 동안 가동 시간 백분율이 감소합니다.
- 알림 기록 타임라인에 표시됩니다.

시간의 흐름에 따른 업데이트를 게시할 수 있고, 문제가 완전히 완화되면 알림을 **해결됨**으로 표시할 수 있습니다.

**참고**: 각 상태 페이지는 한 번에 최대 100개의 활성(미해결) 성능 저하를 지원합니다.

## 성능 저하 백필 {#backfill-a-degradation}

백필된 성능 저하를 사용하면 이전에 공지되지 않은 서비스 중단을 소급해서 문서화할 수 있습니다. 각 업데이트에 자체 원본 타임스탬프를 할당할 수 있으므로, 인시던트 타임라인이 업타임 기록에 정확하게 표시됩니다.

상태 페이지에서 **알림 게시** 옆에 있는 드롭다운을 선택하고, **백필된 알림 게시** > **성능 저하**를 선택한 뒤, 다음 내용 제공:

| 필드 | 설명 |
| ---- | ---- |
| **알림 제목** | 인시던트의 짧고 명확한 설명 <br>*예: 미국 지역의 오류율 증가* |
| **업데이트** | 성능 저하의 시작 및 종료를 나타내는 정확히 두 개의 타임스탬프가 적용된 업데이트입니다. 각각의 업데이트에 시작된 시간 타임스탬프, 상태(조사 중 또는 해결됨), 설명 및 영향을 받은 구성 요소가 있어야 합니다. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_degradation.png" alt="성능 저하에 대한 백필된 알림 모달 게시의 예" style="width:60%;" >}}

## 성능 저하 업데이트 편집 {#edit-a-degradation-update}

성능 저하 업데이트를 게시한 후 상태와 메시지를 편집하여 오타를 수정하거나, 부정확한 상태 선택을 바로잡거나, 설명을 명확하게 할 수 있습니다. 업데이트를 편집하려면 상태 페이지에서 성능 저하 알림을 열고 수정하려는 업데이트 위로 마우스를 가져간 다음 나타나는 편집 아이콘을 클릭하세요. **Edit Update** 모달에서 변경하세요.

{{< img src="incident_response/status_pages/edit_degradation_update.png" alt="Notice Status 옵션과 Message 필드가 표시된 Edit Update 모달" style="width:60%;" >}}

**Notice Status** 및 **Message** 필드만 편집할 수 있습니다. 알림을 해결하거나 영향을 받는 구성 요소를 업데이트하려면 대신 새 업데이트를 추가하세요. **Save Changes**를 클릭하여 편집 내용을 적용하세요.

## 성능 저하 업데이트 삭제 {#delete-a-degradation-update}

실수로 게시된 업데이트를 삭제하려면 상태 페이지에서 성능 저하 알림을 열고 삭제하려는 업데이트 위로 마우스를 가져간 다음 나타나는 삭제 아이콘을 클릭하세요. **Delete Update** 모달에서 확인하세요.

{{< img src="incident_response/status_pages/delete_degradation_update.png" alt="Delete Update 확인 모달" style="width:60%;" >}}

업데이트를 삭제하면 타임라인에서 해당 업데이트가 페이지 관리자에 의해 삭제되었음을 나타내는 메모로 대체됩니다. 이 액션은 되돌릴 수 없습니다.

## 유지 관리 기간 예약 {#schedule-a-maintenance-window}

{{< img src="incident_response/status_pages/shopist_maintenance_example.png" alt="유지 관리를 진행 중인 서비스 구성 요소가 표시된 상태 페이지 예시" style="width:100%;" >}}

유지 관리 기간을 사용하면 계획된 가동 중지 또는 서비스 영향이 발생하기 전에 선제적으로 이를 전달할 수 있습니다. 성능 저하는 계획하지 않은 인시던트에 사용되지만, 유지 관리 기간은 이와 달리 인프라 업그레이드, 시스템 유지 관리, 데이터베이스 마이그레이션 및 기타 계획된 작업에 대하여 미리 예약합니다. 이렇게 하면 고객에게 계속 정보를 제공할 수 있고 지원 볼륨을 줄일 수 있습니다.

상태 페이지에서 **유지 관리 예약**을 클릭하거나 **알림 게시**를 클릭하고 **예약된 유지 관리**를 선택합니다. 이후, 다음과 같은 세부 정보를 제공합니다.

| 필드 | 설명 |
| ---- | ---- |
| **알림 제목** | 유지 관리 활동의 명확한 설명 <br>*예: 데이터베이스 인프라 업그레이드* |
| **유지 관리 기간** | 유지 관리의 예약된 시작 및 종료 시간 |
| **메시지** | 유지 관리가 진행되면서 자동으로 게시되는 메시지 |
| **영향을 받은 구성 요소** | 유지 관리 기간 동안 영향을 받은 구성 요소 |
| **Notify subscribers** | 토글을 켜서 구독자에게 미리 알림을 전송합니다. 이메일의 경우 페이지 수준의 [**Notify subscribers**][1] 설정도 필요합니다. |

{{< img src="incident_response/status_pages/publish_status_page_maintenance.png" alt="유지 관리 기간의 알림 모달 게시의 예" style="width:60%;" >}}

검토 및 예약을 완료하면 유지 관리 기간은 다음과 같이 처리됩니다.
- 상태 페이지의 **예정된 유지 관리** 아래에 표시됨
- 기간이 시작되면 구성 요소 상태를 자동으로 **유지 관리**로 업데이트함
- 기간이 종료되면 구성 요소를 **정상 작동**으로 되돌림(단, 수동으로 재정의한 경우는 예외)

계획이 변경되는 경우, 또는 필요에 따라 유지 관리 기간의 일정을 변경해야 하는 경우 업데이트를 게시할 수 있습니다.

**참고**: 각 상태 페이지는 한 번에 최대 100개의 예약된 유지 관리 기간 또는 진행 중인 유지 관리 기간을 지원합니다.

## 유지 관리 기간 취소 {#cancel-a-maintenance-window}

예약된 유지 관리 기간이 시작되기 전에 취소하려면 유지 관리 공지를 열고 점 3개 아이콘을 클릭한 다음 **Cancel Maintenance**를 선택하세요. 나타나는 대화 상자에서 취소를 확인하세요.

{{< img src="incident_response/status_pages/cancel-maintenance-window.png" alt="예약된 유지 관리 기간의 Cancel Maintenance 확인 대화 상자" style="width:60%;" >}}

유지 관리 기간을 취소하면 상태 페이지의 **Upcoming Maintenance**에서 해당 기간이 제거됩니다. 이 액션은 되돌릴 수 없습니다.

**참고**: 진행 중인 유지 관리 기간은 취소할 수 없습니다.

## 유지 관리 기간 백필 {#backfill-a-maintenance-window}

백필된 유지 관리 기간을 사용하면 이전에 공지되지 않은 계획된 가동 중지를 소급해서 문서화할 수 있습니다. 각 업데이트에 자체 원본 타임스탬프를 할당할 수 있으므로, 유지 관리 타임라인이 업타임 기록에 정확하게 표시됩니다.

상태 페이지에서 **알림 게시** 옆에 있는 드롭다운을 선택하고, **백필된 알림 게시** > **예약된 유지 관리**를 선택한 뒤, 다음 내용 제공:

| 필드 | 설명 |
| ---- | ---- |
| **알림 제목** | 유지 관리 활동의 명확한 설명 <br>*예: 데이터베이스 인프라 업그레이드* |
| **업데이트** | 유지 관리 기간의 시작 및 종료를 나타내는 정확히 두 개의 타임스탬프가 적용된 업데이트입니다. 각각의 업데이트에 시작된 시간 타임스탬프, 상태(진행 중 또는 완료됨), 설명 및 영향을 받은 구성 요소가 있어야 합니다. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_maintenance.png" alt="유지 관리 기간에 대한 백필된 알림 모달 게시의 예" style="width:60%;" >}}

## 유지 관리 업데이트 편집 {#edit-a-maintenance-update}

유지 관리 업데이트를 게시한 후 메시지를 편집하여 오타를 수정하거나 설명을 명확하게 할 수 있습니다. 과거 업데이트를 편집하려면 상태 페이지에서 유지 관리 공지를 열고 타임라인에서 수정하려는 업데이트 위로 마우스를 가져간 다음 나타나는 편집 아이콘을 클릭하세요. **Edit Update** 모달에서 변경하세요.

{{< img src="incident_response/status_pages/edit_maintenance_update.png" alt="과거 유지 관리 업데이트에 대한 Message 필드가 표시된 Edit Update 모달" style="width:60%;" >}}

**Message** 필드만 편집할 수 있습니다. **Save Changes**를 클릭하여 편집 내용을 적용하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/status_pages/subscriptions/#enable-email-subscriptions