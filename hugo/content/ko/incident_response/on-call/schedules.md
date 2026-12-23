---
aliases:
- /ko/service_management/on-call/schedules/
further_reading:
- link: /incident_response/on-call/
  tag: 설명서
  text: Datadog On-Call
title: 일정
---
Datadog On-Call에서 일정은 팀 구성원이 호출에 응답할 수 있는 특정 시간을 정의합니다. 일정은 여러 시간대와 근무조를 기준으로 팀 구성원의 가용성을 조직하고 관리합니다.

### 개념 {#concepts}

On-Call 일정은 계층 구조로 되어 있으며, 각 계층은 한 주의 서로 다른 시간대나 특정 책임을 담당합니다.

다음 일정 예시를 고려해 보세요.

{{< img src="incident_response/on-call/schedule.png" alt="일본, 유럽 및 미국 업무 시간을 위한 여러 계층이 포함된 샘플 일정입니다." style="width:100%;" >}}

네 개의 계층이 있습니다:
- **JP Business Hours**: DM이라는 담당자가 매일(UTC 기준) 시작되는 일본 업무 시간을 담당합니다. 월요일부터 금요일까지 매일 반복됩니다.
- **EU Business Hours**: 다음으로, DB가 유럽 업무 시간을 담당합니다. 월요일부터 금요일까지 매일 반복됩니다.
- **US Business Hours**: 마지막으로, BS는 매일(UTC 기준) 끝 무렵의 미국 업무 시간에 On-Call을 담당합니다. 월요일부터 금요일까지 매일 반복됩니다.
- **Overrides**: 일시적인 근무 조정이나 휴일과 같은 일정 변경 사항을 반영합니다. [Overrides](#overrides)를 참조하세요.

**Final Schedule**은 모든 계층으로 구성됩니다. 하위 계층이 상위 계층보다 우선합니다.

### 일정 생성 {#create-a-schedule}

1. [**On-Call** > **Schedules**][1]로 이동합니다.
1. [**+ New Schedule**][2]을 선택합니다.
1. 일정의 **Name**을 입력하고, 사용할 **Schedule Time Zone**을 선택한 다음, 이 일정을 소유할 **Teams**를 선택합니다.
1. 계층 추가:
   - **Starts**: 일정이 유효해지는 날짜와 시간입니다. 이 날짜 및 시간 이전에는 교대 근무가 표시되지 않습니다.
   - **Shift length**: 각 교대 근무의 길이이며, 사실상 일정이 반복되는 시점입니다. 옵션은 다음과 같습니다.
      - _One Day_ (24 hours)
      - _One Week_ (168 hours)
      - _Custom_
   - **Handoff Time**: 교대 근무를 다음 사람에게 인계하는 날짜와 시간입니다.
   - **End time**: 이 계층에 더 이상 교대 근무가 잡히지 않는 날짜와 시간입니다.
   - **Conditions**: 각 교대 근무에 적용되는 시간 조건입니다. 이를 통해 On-Call 교대 근무의 시간대를 제한할 수 있습니다. 예를 들어, 월요일부터 금요일까지 오전 9시부터 오후 5시까지입니다.
   - **Members**: On-Call 업무를 수행하는 사람들의 목록입니다. 이 개인들은 목록에 추가한 순서대로 교대 근무를 수행합니다.
1. **Create**를 선택합니다.

### 에스컬레이션 정책 내에서 일정 참조 {#reference-a-schedule-within-an-escalation-policy}
특정 일정의 On-Call 담당자에게 호출을 보내려면 에스컬레이션 정책에서 해당 일정을 참조합니다. 에스컬레이션 정책을 생성하거나 편집할 때 에스컬레이션 단계의 **Notify** 드롭다운 메뉴를 사용하여 원하는 일정을 검색하고 선택합니다. 에스컬레이션 정책은 호출이 트리거될 때 On-Call 담당자에게 호출을 보냅니다.

### Overrides {#overrides}
재정의는 예정된 On-Call 교대 근무에 대해 이루어진 수정 사항입니다. 임시 근무 조정이나 휴일과 같은 변경 사항을 수용할 수 있습니다.

{{< img src="incident_response/on-call/schedules/schedule_override.png" alt="일정을 편집할 때 교대 근무가 선택됩니다. Override 버튼이 있는 대화 상자가 나타납니다." style="width:100%;" >}}

교대 근무를 전체 또는 부분적으로 대체하려면 교대 근무를 선택하고 **Override**를 클릭합니다.

#### Slack 또는 Microsoft Teams에서 재정의 요청 {#request-overrides-in-slack-or-microsoft-teams}

On-Call 순환 근무에 참여하고 있으며 교대 근무 중 자리를 비울 예정이라면 Slack 또는 Microsoft Teams에서 재정의를 요청할 수 있습니다.

- **Slack**: `/dd override`을 입력하고 대체할 기간을 선택한 다음 설명을 추가합니다.
- **Microsoft Teams**: 채널에서 **+**를 클릭하고 **Request an Override**를 선택한 다음 기간을 선택하고 설명을 추가합니다.

그러면 채널로 요청이 전송됩니다.

{{< img src="incident_response/on-call/schedules/schedule_override_request.png" alt="Slack에서 Datadog Staging이 보낸 메시지 내용은 다음과 같습니다: '@Daljeet 님이 재정의를 요청했습니다. 일정: [기본] 결제 및 거래(payments-transactions). 시작: 오늘, 1:00PM. 종료: 오늘, 3:00 PM. 소요 시간: 2h. 참고: 병원 진료. 교대 근무를 대신 맡아주시면 쿠키를 드리겠습니다.' 메시지 끝에 'Take it'이라는 버튼이 표시됩니다." style="width:80%;" >}}

다른 채널 멤버가 **Take it**을 선택해 사용자의 교대 근무를 대신 맡도록 일정을 예약할 수 있습니다.

### 일정 내보내기 {#export-schedules}

Export Shifts 기능을 사용하면 `.webcal` 링크를 사용하여 On-Call 일정을 선호하는 캘린더 앱(예: Google Calendar, Apple Calendar, Outlook)에 통합할 수 있습니다. **내 교대 근무만** 동기화할지 아니면 **전체 일정**을 동기화할지 선택하세요.

---

##### 📆 *내* 교대 근무 내보내기 {#export-my-shifts}

1. 계정의 [**On-Call** > **Schedules**][1] 섹션으로 이동하세요.
2. **Export My Shifts**를 선택하세요. 개인 `.webcal` 링크가 자동으로 생성됩니다.
3. **Copy Link**를 클릭하세요.
4. 캘린더 앱에 링크를 붙여넣으세요. 예를 들면 다음과 같습니다.
    - **Google Calendar**: [링크를 사용하여 공개 캘린더 추가][3].
    - **Outlook**: [인터넷 캘린더 구독][4].
    - **Apple Calendar**: [Mac 또는 iPhone에서 구독][5].

On-Call 교대 근무가 변경되면 캘린더가 자동으로 업데이트됩니다. 이전에 공유한 링크에 대한 액세스 권한을 취소하려면 새 링크를 생성하세요. 이렇게 하면 이전 링크가 비활성화됩니다.

---

##### 🌐 *전체* 일정 내보내기 {#export-entire-schedule}

1. 계정의 [**On-Call** > **Schedules**][1] 섹션으로 이동하세요.
2. 내보낼 일정을 여세요.
3. **Export Schedule**를 선택하세요. 모든 참가자와 교대 근무를 포함한 전체 일정에 대한 `.webcal` 링크가 생성됩니다.
4. **Copy Link**를 클릭하세요.
5. 캘린더 앱에 링크를 붙여넣으세요.
    - **Google Calendar**: [링크를 사용하여 공개 캘린더를 추가하세요.][3]
    - **Outlook**: [인터넷 캘린더를 구독하세요.][4]
    - **Apple Calendar**: [Mac 또는 iPhone에서 구독하세요.][5]

---

##### 🔔 알림 받기 {#get-notified}

캘린더 앱에서 예정된 교대 근무에 대한 알림을 활성화하세요. [Datadog On-Call 알림 기본 설정][6]에서 SMS, 푸시 또는 이메일을 통해 사용자 지정 교대 근무 알림을 구성할 수도 있습니다.


#### 일정 내보내기 문제 해결 {#troubleshooting-schedule-exports}

On-Call 일정 피드를 Google Calendar(예: 'URL을 가져올 수 없음') 또는 Outlook('캘린더를 가져올 수 없음. 다시 시도')로 내보낼 때 문제가 발생하면, URL을 통해 캘린더를 처음 구독할 때 다음 해결 방법을 시도합니다.

- URL 시작 부분의 `webcal://`를 `http://` 또는 `https://`로 변경합니다. 예를 들어 `webcal://<your_personal_link>`를 `http://<your_personal_link>`로 변경합니다.

### 사용자 퇴사 관리 {#managing-user-departures}

팀 구성원이 조직을 떠날 때 On-Call 일정에서 자동으로 제거되지 않습니다.

- **일정 멤버십**: 퇴사한 사용자는 수동으로 제거될 때까지 On-Call 일정에 남아 있습니다. 일정을 업데이트하여 이전 팀 구성원을 제거하고 해당 교대 근무를 다시 할당해야 합니다.
- **Notifications**: 사용자의 Datadog 계정이 비활성화되면, 예정된 교대 근무에 여전히 할당되어 있더라도 더 이상 On-Call 알림(SMS, 이메일, 푸시 알림 등)을 받지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/schedules
[2]: https://app.datadoghq.com/on-call/schedules/create
[3]: https://support.google.com/calendar/answer/37100?hl=en&co=GENIE.Platform%3DDesktop
[4]: https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web-cff1429c-5af6-41ec-a5b4-74f2c278e98c
[5]: https://support.apple.com/en-us/102301
[6]: /ko/incident_response/on-call/notification_preferences/