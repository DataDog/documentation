---
description: 방문자가 이메일, Slack, Microsoft Teams, 웹훅 또는 RSS나 Atom 피드를 통해 상태 페이지 업데이트를
  구독하고 구독자를 관리할 수 있도록 합니다.
further_reading:
- link: /incident_response/status_pages/
  tag: 설명서
  text: Datadog Status Pages
- link: /events/
  tag: 설명서
  text: Event Management
- link: /incident_response/on-call/
  tag: 설명서
  text: Datadog On-Call
title: 구독
---
상태 페이지 방문자는 이메일, Slack, Microsoft Teams, 웹훅 또는 RSS나 Atom 피드를 통해 업데이트를 구독할 수 있습니다. 각 구독 유형은 각 상태 페이지에 대해 독립적으로 켜거나 끌 수 있습니다. **Notify subscribers**가 활성화된 상태로 공지 사항이나 예정된 유지 보수가 게시되면, 이메일, Slack, Microsoft Teams 및 웹훅 구독자는 자신이 팔로우하는 구성 요소에 대한 업데이트를 받습니다.

둘 이상의 구독 유형이 활성화된 경우, 게시된 페이지에서 **Subscribe**를 클릭하면 활성화된 각 유형에 대한 탭이 있는 모달이 열립니다.

## 이메일 구독 {#email-subscriptions}

상태 페이지의 이메일 구독은 **이중 옵트인**입니다. 구독할 이메일을 입력하면 사용자에게 확인 이메일이 발송되고, 사용자는 확인 링크를 클릭하여 구독을 활성화해야 합니다. 이 프로세스를 거치는 동안 사용자는 상태 페이지 전체에 대한 알림을 받을지 모니터링하려고 하는 특정 구성 요소를 선택할지 고를 수 있습니다. 알림 내 타임스탬프 형식 지정을 위한 기본 시간대를 구성할 수 있습니다. 사용자는 언제든 알림 이메일에 포함된 구독 관리 링크를 통해 기본 설정을 관리하고 구독을 업데이트할 수 있습니다.

**내부** 상태 페이지의 경우, 구독 프로세스는 동일하지만 사용자가 구독을 확인하고 알림을 받으려면 동일한 Datadog 조직에 로그인해야 합니다.

**비공개** 상태 페이지의 경우, 방문자는 페이지의 이메일 규칙과 일치하는 이메일 주소로만 구독할 수 있습니다.

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="필드가 채워진 상태 페이지 구독 모달의 스크린샷" style="width:70%;" >}}

### 이메일 구독 활성화{#enable-email-subscriptions}

두 가지 설정으로 이메일 구독을 제어합니다.

- **Notify subscribers**: 새로운 업데이트가 게시될 때 모든 구독자에게 이메일을 보냅니다. 비활성화된 경우에도 공지 사항은 Slack 및 Microsoft Teams와 같은 다른 구독 유형으로 계속 전송됩니다.
- **Show subscribe option to visitors**: 게시된 페이지에 **Subscribe** 옵션을 추가합니다.

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Email**을 선택합니다.
2. **Notify subscribers**를 활성화합니다.
3. (선택 사항) **Show subscribe option to visitors**를 활성화합니다. 이 옵션을 사용하려면 **Notify subscribers**를 활성화해야 합니다.
4. (선택 사항) **Email Header Image** 아래에서 알림 이메일 상단에 표시할 이미지를 업로드합니다.

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="Notify subscribers 및 Show subscribe option to visitors 토글이 표시된 상태 페이지 이메일 구독 설정" style="width:80%;" >}}

다른 상태 페이지에서 마이그레이션하거나, 페이지를 폐기하거나, 업데이트 수신 대상을 특정 사용자로 제한하는 경우처럼 업데이트를 받을 대상을 제어하려면 **Show subscribe option to visitors**를 끄세요. 관리자는 여전히 [구독자를 추가하거나 가져올](#add-or-import-subscribers) 수 있으며, 기존 구독자는 계속 알림을 받습니다.

### 구독자 추가 또는 가져오기 {#add-or-import-subscribers}

페이지를 게시하거나 **Notify subscribers**를 활성화하기 전에 구독자를 추가하거나 가져올 수 있습니다.

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Email**을 선택합니다.
2. **Email Subscribers** 아래에서 다음 중 하나를 수행합니다.
   - 구독자를 한 명 추가하려면 **Add Subscriber**를 클릭하고 이메일 주소를 입력합니다.
   - 목록을 가져오려면 **Import Subscribers**를 클릭하고 줄마다 이메일 주소가 하나씩 포함된 `.txt` 파일을 업로드합니다. 한 번에 최대 1,000명의 구독자를 가져올 수 있습니다.

새 구독자는 알림을 받기 전에 이메일 주소를 확인해야 합니다.

- **게시된 페이지**: Datadog이 확인 이메일을 즉시 보냅니다.
- **게시되지 않은 페이지**: 구독자는 **pending** 상태로 저장됩니다. Datadog은 [페이지를 게시할 때][2] 확인 이메일을 보냅니다.

페이지 게시를 취소해도 기존 구독자에게는 영향을 주지 않습니다.

### 사용자 지정 이메일 발신자 도메인 구성 {#configure-a-custom-email-sender-domain}

기본적으로 상태 페이지 구독 이메일은 Datadog 이메일 주소에서 발송됩니다. 자체 도메인에서 알림을 보내려면 Organization Settings에서 사용자 지정 SMTP 서버를 구성하세요.

<div class="alert alert-danger"> <code>org_management</code> 권한이 필요합니다. 이 중 <code>status_pages_settings_write</code> 권한이 필요합니다.</div>

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Email**을 선택합니다.
2. **Email Sender Domain** 아래에서 **Organization Settings**를 클릭합니다.
3. Organization Settings에서 [SMTP 서버를 추가하고 검증합니다][1].
4. 상태 페이지 **Settings**로 돌아가 **Subscriptions** 아래에서 **Email**을 선택하고, 이메일 발신자 도메인으로 SMTP 서버를 선택합니다.

<div class="alert alert-info">
선택한 SMTP 서버가 실패하면 <strong>Datadog 기본값</strong>을 통해 구독자에게 알림이 전송됩니다(<code>no-reply@dtdg.co</code>).
</div>

## Slack 구독 {#slack-subscriptions}

방문자는 **Datadog Status Pages** Slack 앱을 통해 Slack에서 상태 페이지 업데이트를 구독할 수 있습니다. **Notify subscribers**가 활성화된 상태로 공지 또는 예정된 유지 관리가 게시되면 앱은 페이지 이름과 Slack 앱 아이콘을 발신자로 사용하여 팔로우 중인 구성 요소에 대한 업데이트를 구독한 각 채널에 게시합니다.

### Slack 구독 활성화 {#enable-slack-subscriptions}

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Slack**을 선택합니다.
2. **Slack subscriptions**를 활성화합니다.
3. (필요시) **Slack App Icon** 아래에서 Slack 알림의 발신자 아바타로 사용할 이미지를 업로드합니다.

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="상태 페이지 설정에 Enable Slack subscriptions 토글과 Slack App Icon 업로드가 표시됨" style="width:80%;" >}}

게시된 페이지에서 **Subscribe**를 클릭하여 활성화된 각 구독 유형에 대한 탭이 있는 모달을 엽니다.

### Slack에서 구독 {#subscribe-in-slack}

Slack 구독이 활성화된 게시된 페이지에서 다음 단계를 따르세요.

1. **Subscribe**를 클릭하고 **Slack** 탭을 엽니다.
1. (필요시) 개별 구성 요소를 선택하려면 **Subscribe to specific services**를 선택하거나, 전체 페이지를 팔로우하려면 선택하지 않은 상태로 둡니다.
1. **Subscribe via Slack**을 클릭합니다.
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="Slack 탭이 선택되고 Subscribe via Slack 버튼이 표시된 Subscribe to Updates 모달" style="width:70%;" >}}
1. 작업 공간에서 **Datadog Status Pages** 앱을 승인하고 업데이트를 받을 채널을 선택합니다.
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Datadog Status Pages 앱에 작업 공간 및 채널 액세스 권한을 부여하는 Slack 승인 화면" style="width:70%;" >}}

구독 후, 선택한 채널에 구독을 확인하는 환영 메시지가 전송됩니다.

**프라이빗 채널**: 구독 후 사용자는 Slack 앱의 **Messages** 탭에서 **Datadog Status Pages** 봇을 채널에 초대하라는 메시지를 받습니다. 업데이트를 게시하려면 먼저 봇을 초대해야 합니다. 다이렉트 메시지(DM) 채널은 지원되지 않습니다. **내부** 상태 페이지의 경우, 사용자가 구독하려면 동일한 Datadog 조직에 로그인되어 있어야 합니다.

### 구독 관리 {#manage-subscriptions}

구독자는 언제든지 Slack 알림의 **Manage Preferences** 링크를 통해 팔로우하는 구성 요소를 변경하거나 구독을 취소할 수 있습니다.

상태 페이지 소유자는 상태 페이지 설정에서 구독자를 검토할 수 있으며, 여기에는 구독된 Slack 작업 공간 및 채널이 나열됩니다. 작업 공간을 제거하면 해당 페이지에서 모든 채널의 구독이 취소됩니다.

## Microsoft Teams 구독 {#microsoft-teams-subscriptions}

방문자는 Teams 워크플로를 통해 Microsoft Teams 채널이 상태 페이지 업데이트를 구독하도록 설정할 수 있습니다. **Notify subscribers**가 활성화된 상태에서 공지 사항이나 예정된 유지 보수가 게시되면, Datadog은 구독한 각 채널이 팔로우하는 구성 요소에 대한 Adaptive Card를 해당 채널에 게시합니다.

### Microsoft Teams 구독 활성화 {#enable-microsoft-teams-subscriptions}

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Microsoft Teams**를 선택합니다.
1. **Enable Microsoft Teams subscriptions** 토글을 켭니다.
1. **Save**를 클릭합니다.

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="Enable Microsoft Teams subscriptions 토글이 표시된 상태 페이지 설정" style="width:80%;" >}}

게시된 페이지에서 **Subscribe**를 클릭하여 활성화된 각 구독 유형에 대한 탭이 있는 모달을 엽니다. **Enable Microsoft Teams subscriptions**를 끄면 **Microsoft Teams** 탭이 제거되고 Microsoft Teams 알림 전송이 중단됩니다.

### Microsoft Teams에서 구독{#subscribe-in-microsoft-teams}

Microsoft Teams 구독은 업데이트를 수신할 채널의 워크플로 웹훅 URL을 사용합니다. 먼저 Microsoft Teams에서 URL을 만듭니다.

1. Microsoft Teams에서 업데이트를 수신할 채널을 엽니다.
1. 채널의 **More options** (`...`) 메뉴를 클릭하고 **Workflows**를 선택한 다음, 채널 이름이 붙은 **Send webhook alerts to** 템플릿(예: **Send webhook alerts to devops**)을 검색합니다.
1. 팀과 채널을 선택하고 안내에 따라 워크플로를 만든 다음 웹훅 URL을 복사합니다.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="팀 및 채널 필드가 포함된 Microsoft Teams Send webhook alerts 워크플로 구성" style="width:80%;" >}}

그런 다음 Microsoft Teams 구독이 활성화된 게시된 페이지에서 다음 단계를 수행합니다.

1. **Subscribe**를 클릭하고 **Microsoft Teams** 탭을 엽니다.
1. **Microsoft Teams URL**에 워크플로 웹훅 URL을 붙여넣습니다. 예를 들면 다음과 같습니다.

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (필요시) 개별 구성 요소를 선택하려면 **Subscribe to specific services**를 선택하거나, 전체 페이지를 팔로우하려면 선택하지 않은 상태로 둡니다.
1. **Subscribe**를 클릭합니다.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="Microsoft Teams 탭이 선택되고 Microsoft Teams URL 필드와 Subscribe 버튼이 있는 Subscribe to Updates 모달" style="width:70%;" >}}

구독 후 확인 메시지가 나타납니다.

URL은 HTTPS를 사용해야 하며, 호스트가 `.logic.azure.com` 또는 `.environment.api.powerplatform.com`로 끝나는 Power Automate 워크플로 URL이어야 합니다. URL이 유효할 때까지 **Subscribe** 버튼은 비활성화 상태로 유지됩니다. 동일한 URL은 한 페이지에서 한 번만 구독할 수 있습니다. **내부** 상태 페이지의 경우, 사용자가 구독하려면 동일한 Datadog 조직에 로그인되어 있어야 합니다.

### Notifications {#notifications}

각 Microsoft Teams 알림은 다음 항목을 포함하는 Adaptive Card입니다.

- 페이지 이름과 상태 페이지의 공지 사항으로 연결되는 공지 제목, 이어서 표시되는 이벤트 유형: **New Degradation**, **Degradation Updated**, **Scheduled Maintenance**, **Maintenance Schedule Changed**, **Maintenance Canceled** 또는 **Maintenance Updated**.
- 업데이트 메시지(있는 경우).
- 공지 사항의 **Status**. 유지 관리 기간의 경우, 카드에는 **Start** 및 **End** 시간이 표시되며, 유지 관리 기간의 일정이 변경된 경우 이전 시간도 표시됩니다.
- **Components Impacted** 목록. 각 구성 요소의 상태가 표시되지만, 예정된 유지 관리 알림에는 구성 요소 이름만 나열됩니다. 긴 목록은 **+N more** 행으로 줄여 표시됩니다.
- **Manage subscription** 및 **Unsubscribe** 버튼.

**Active** 구독만 알림을 받습니다.

### 구독 관리 {#manage-subscriptions-1}

구독자는 언제든지 알림에 있는 **Manage subscription** 및 **Unsubscribe** 버튼을 사용하여 팔로우하는 구성 요소를 변경하거나 구독을 취소할 수 있습니다.

상태 페이지 소유자는 상태 페이지 설정에서 구독자를 검토할 수 있습니다. 게시된 페이지의 경우 **Microsoft Teams Subscribers** 목록에 각 구독의 URL, 구성 요소, 구독 날짜 및 상태가 표시되며 상태별로 필터링할 수 있습니다. 잘린 URL 위로 마우스를 가져가면 전체 값을 볼 수 있습니다. 구독자를 제거하려면 하나 이상의 행을 선택하고 **Unsubscribe**를 클릭합니다.

Datadog이 업데이트를 전달하는 동안 구독은 **Active** 상태입니다. 예를 들어 워크플로가 삭제되거나 꺼져서 Datadog이 URL로 업데이트를 전달할 수 없는 경우, 구독은 **Undeliverable**로 표시되고 업데이트 수신이 중단됩니다. 업데이트를 재개하려면 목록에서 구독을 제거한 다음 작동하는 URL로 다시 구독합니다.

## 웹훅 구독 {#webhook-subscriptions}

방문자는 상태 페이지 업데이트를 HTTPS 엔드포인트로 구독하여 자체 도구나 Datadog Event Management로 전달할 수 있습니다([Datadog으로 업데이트 전송](#send-updates-to-datadog) 참조). Datadog은 팔로우하는 구성 요소에 대한 각 업데이트마다 엔드포인트로 JSON `POST` 요청을 보냅니다.

### 웹훅 구독 활성화 {#enable-webhook-subscriptions}

1. 상태 페이지에서 **Settings**를 클릭한 다음 **Subscriptions** 아래에서 **Webhook**을 선택합니다.
1. **Enable webhook subscriptions** 토글을 켭니다.
1. **Save**를 클릭합니다.

### 웹훅으로 구독 {#subscribe-with-a-webhook}

웹훅 구독이 활성화된 게시된 페이지에서:

1. **Subscribe**를 클릭하고 **Webhook** 탭을 엽니다.
1. **Webhook URL**에 엔드포인트 URL을 입력합니다. HTTPS를 사용해야 하며 공개 IP 주소로 확인되어야 합니다.
1. **Email Address**에 구독을 확인하고 업데이트를 전달할 수 없는 경우 알림을 받을 이메일 주소를 입력합니다. **비공개** 상태 페이지의 경우, 주소가 페이지의 이메일 규칙과 일치해야 합니다.
1. (필요시) 개별 구성 요소를 선택하려면 **Subscribe to specific services**를 선택하거나, 전체 페이지를 팔로우하려면 선택하지 않은 상태로 둡니다.
1. **Subscribe**를 클릭한 다음 이메일 주소로 전송된 확인 링크를 클릭합니다. 구독이 확인되면 업데이트가 시작됩니다.

동일한 URL은 한 페이지에 한 번만 구독할 수 있습니다. Microsoft Teams 워크플로 URL은 허용되지 않습니다. 대신 [Microsoft Teams 구독](#microsoft-teams-subscriptions)을 사용하세요. **내부** 상태 페이지의 경우, 사용자가 구독하려면 동일한 Datadog 조직에 로그인되어 있어야 합니다.

### Datadog으로 업데이트 전송 {#send-updates-to-datadog}

[Event Management][4]에서 상태 페이지의 성능 저하 및 유지 보수를 추적하려면 Event Management 수신 URL을 가리키는 웹훅으로 페이지를 구독하세요. 다른 조직에서 호스팅하는 상태 페이지를 포함하여 웹훅 구독이 활성화된 모든 상태 페이지를 구독할 수 있습니다. 이벤트는 URL에 있는 API 키를 소유한 조직으로 전달됩니다.

이 URL을 **Webhook URL**로 사용합니다.

```text
https://event-management-intake.<DATADOG_SITE>/api/v2/events/webhook?dd-api-key=<DATADOG_API_KEY>&integration_id=status-pages
```

- `<DATADOG_SITE>`: 사용자의 [Datadog 사이트][5](예: `datadoghq.com`).
- `<DATADOG_API_KEY>`: 이벤트를 수신하는 Datadog 조직의 [API 키][6]. 키가 취소되면 전달이 실패하며, 3회 연속 전달에 실패하면 구독이 **Undeliverable**로 표시됩니다([전달 및 재시도](#delivery-and-retries) 참조).

[Datadog On-Call][7] 팀에 Page를 보내려면 URL에 `&oncall_team=<TEAM_HANDLE>`을 추가합니다. 이때 `<TEAM_HANDLE>`은 팀의 핸들입니다. `error` 또는 `warn` 상태인 이벤트는 팀에 Page를 보냅니다. 성능 저하가 해결되었거나 어느 스테이지에서든 유지 관리가 예정된 경우처럼 `ok` 상태인 이벤트는 Page를 보내지 않고, 동일한 공지에 대해 팀에 열려 있는 Page를 종료합니다. 팀이 소유한 구성 요소로 Page를 제한하려면 **Subscribe to specific services**를 선택하세요.

`source:status_pages`을 포함하는 이벤트는 각 업데이트 후 몇 분 이내에 [Event Explorer][8]에 나타납니다. 설정을 확인하려면 전용 테스트 상태 페이지에서 **Notify subscribers**를 활성화한 상태로 테스트 공지를 게시하세요. 라이브 페이지에서 테스트 공지는 모든 이메일, Slack, Microsoft Teams 및 웹훅 구독자에게 전달됩니다.

각 이벤트:

- 공지 제목을 제목으로, 업데이트 메시지를 메시지로 사용합니다.
- 상태 페이지의 공지로 연결됩니다.
- 영향을 받는 각 구성 요소에 대해 `status_page_id`, `status_page_notice_id`, `status_page_notice_type` 및 `status_page_component:<COMPONENT_NAME>`로 태그가 지정됩니다.
- 동일한 공지에 대한 다른 이벤트와 집계 키를 공유하므로, Event Management는 공지에 대한 모든 업데이트를 함께 그룹화합니다.

이벤트 상태는 업데이트에 따라 다릅니다.

| 업데이트 | 이벤트 상태 |
| ------ | ------------ |
| `partial_outage` 또는 `major_outage` | `error` | 상태의 구성 요소가 포함된 성능 저하
| 나열된 모든 구성 요소가 `operational` | `ok` | 상태인 성능 저하 업데이트
| 그 밖의 진행 중인 성능 저하(예: 구성 요소가 `degraded`뿐인 경우 또는 구성 요소가 모두 `operational` | `warn` |인 새로운 성능 저하)
| 해결된 성능 저하 | `ok` |
| 모든 스테이지의 예정된 유지 관리 | `ok` |

### 웹훅 페이로드 {#webhook-payload}

예를 들어, 새로운 성능 저하가 발생하면 다음을 전송합니다.

```json
{
  "event_type": "degradation.created",
  "event_timestamp": "2026-10-19T14:05:00Z",
  "page": {
    "id": "7c1f0e52-3b4a-4d8e-9a61-2f5d8b0c4e17",
    "name": "Acme Status",
    "url": "https://status.acme.com"
  },
  "notice": {
    "id": "b3a9d6f4-81c2-4e0b-a7d5-9c64e1f2a038",
    "type": "degradation",
    "title": "Elevated API error rates",
    "status": "investigating",
    "description": "We are seeing elevated error rates on the public API. We are investigating.",
    "components_affected": [
      {
        "id": "0d8f2c63-a1e4-4b97-9c35-6e7a4b1d8f20",
        "name": "API",
        "status": "partial_outage"
      }
    ],
    "published_at": "2026-10-19T14:05:00Z"
  },
  "manage_url": "https://status.acme.com/subscriptions/manage#<TOKEN>",
  "unsubscribe_url": "https://status.acme.com/subscriptions/unsubscribe#<TOKEN>"
}
```

| 필드 | 설명 |
| ----- | ----------- |
| `event_type` | `degradation.created`, `degradation.updated`, `degradation.resolved`, `maintenance.scheduled`, `maintenance.updated`, `maintenance.schedule_changed`, `maintenance.canceled` 또는 `maintenance.completed`입니다. |
| `event_timestamp` | 공지가 마지막으로 변경된 시점입니다. |
| `page` | 상태 페이지 `id`, `name` 및 `url`입니다. |
| `notice.type` | `degradation` 또는 `maintenance`입니다. |
| `notice.status` | 성능 저하의 경우: `investigating`, `identified`, `monitoring` 또는 `resolved`입니다. 유지 관리의 경우: `scheduled`, `in_progress`, `completed` 또는 `canceled`입니다. |
| `notice.description` | 업데이트 메시지입니다. 업데이트에 메시지가 없는 경우 생략됩니다. |
| `notice.components_affected` | 영향을 받는 각 구성 요소의 `id`, `name` 및 `status`: `operational`, `degraded`, `partial_outage`, `major_outage` 또는 `maintenance`. |
| `notice.start`, `notice.end` | 유지 관리 전용입니다. 예정된 기간입니다. |
| `notice.previous_start`, `notice.previous_end` | `maintenance.schedule_changed` 전용입니다. 이동 전 기간입니다. |
| `notice.published_at` | 공지가 처음 게시된 시점입니다. |
| `manage_url`, `unsubscribe_url` | 팔로우 중인 구성 요소를 변경하거나 구독을 취소할 수 있는 링크입니다. 이 링크가 있는 사람은 누구나 구독을 관리할 수 있으므로 다른 사람이 읽을 수 있는 곳에 저장하지 않아야 합니다. |

### 전달 및 재시도 {#delivery-and-retries}

Webhooks는 사용자의 Datadog 사이트에서 전송됩니다. 구독자의 엔드포인트가 IP 주소별로 들어오는 트래픽을 제한하는 경우, `https://ip-ranges.`의 `webhooks` 아래에 나열된 주소를 허용 목록에 추가해야 합니다.{{< region-param key="dd_site" code="true" >}}.

요청에는 `Content-Type: application/json` 헤더가 있습니다. 엔드포인트가 10초 이내에 `2xx` 응답을 반환하면 전달이 성공한 것입니다. 시간 초과 및 `5xx` 응답이 발생하면 재시도 간격을 늘려 가며 재시도합니다. `4xx`와 같은 다른 응답은 재시도되지 않습니다.

연속으로 3번 전달에 실패하면 구독이 **Undeliverable**로 표시되고 업데이트 수신이 중단되며 Datadog이 구독의 이메일 주소로 이메일을 보냅니다. 업데이트를 재개하려면 엔드포인트를 수정한 다음 동일한 URL로 다시 구독합니다.

### 구독 관리 {#manage-subscriptions-2}

상태 페이지 소유자는 **Settings** > **Subscriptions** > **Webhook**에서 구독자를 검토할 수 있습니다. 목록에는 각 구독의 URL, 구성 요소, 구독 날짜 및 상태(**Active** 또는 **Undeliverable**)가 표시됩니다. 구독자를 제거하려면 하나 이상의 행을 선택하고 **Unsubscribe**를 클릭합니다.

## RSS 및 Atom 피드 {#rss-and-atom-feeds}

공개 상태 페이지는 공지 내역을 RSS 2.0 또는 Atom 피드로 게시할 수 있습니다. 방문자는 피드 리더에서 구독하고 새로운 공지 및 업데이트를 받을 수 있습니다.

피드는 공개 상태 페이지에서만 사용할 수 있습니다.

### 피드 활성화 {#enable-feeds}

1. 상태 페이지에서 **Settings**을 클릭한 다음 **Subscriptions** 아래에서 **RSS**를 선택합니다.
1. **RSS feed**를 활성화합니다.
1. **설정 저장**을 클릭합니다.

### 피드 URL {#feed-urls}

페이지가 게시된 후 해당 피드는 다음 경로에서 제공됩니다.

| 피드 | URL |
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

[사용자 지정 도메인을 설정][3]하면 피드가 해당 도메인에서도 제공되며, 예를 들어 `status.acme.com`가 구성된 사용자 지정 도메인일 때 `https://status.acme.com/history.rss`에서 제공됩니다.

각 피드 항목은 페이지에 게시된 공지에 해당하며 공지 제목, 상태, 메시지 및 업데이트가 게시된 시간이 포함됩니다. 해결된 공지는 페이지 기록의 일부로 피드에 유지됩니다. 최근 공지 20개가 피드에 표시됩니다.

**참고**: 피드는 인증되지 않습니다. 상태 페이지를 볼 수 있는 사람은 누구나 해당 피드를 읽을 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/org_settings/smtp_configuration
[2]: /ko/incident_response/status_pages/#publish-your-status-page
[3]: /ko/incident_response/status_pages/#set-a-custom-domain
[4]: /ko/events/
[5]: /ko/getting_started/site/
[6]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /ko/incident_response/on-call/
[8]: https://app.datadoghq.com/event/explorer?query=source%3Astatus_pages