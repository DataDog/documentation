---
description: Slack 메시지와 이모지 반응을 Datadog에 저장하고 알림, 가림 처리, 보존 및 삭제를 관리합니다.
further_reading:
- link: /integrations/slack/
  tag: 설명서
  text: Datadog Slack 통합
- link: https://app.datadoghq.com/integrations/slack
  tag: 앱
  text: Slack 통합 타일
title: Slack 메시지 저장소
---
## 개요 {#overview}

Slack 메시지 저장소는 Datadog Slack 앱이 멤버로 있는 채널의 메시지와 이모지 반응, 그리고 Datadog 앱과의 1:1 다이렉트 메시지를 캡처합니다. 관리자는 [Slack 통합 타일][1]에서 Datadog 조직 및 Slack 워크스페이스별로 저장 기능을 활성화하도록 선택하고 보존 기간을 구성할 수 있습니다. 기본 보존 기간은 30일입니다.

메시지 저장에 대한 알림을 받은 Slack 사용자라면 [알림을 받은 이유](#why-you-received-a-notification) 섹션을 참조하세요.

## Datadog이 저장하는 항목{#what-datadog-stores}

Datadog은 저장 기능을 활성화한 후에 전송된 메시지와 반응만 저장합니다. 이전 메시지 기록은 가져오지 않습니다.

### 저장된 데이터{#stored-data}

Datadog은 Datadog 앱이 멤버로 있는 공개 및 비공개 채널과 Datadog 앱과의 1:1 다이렉트 메시지에서 봇 메시지를 포함한 모든 메시지와 이모지 반응(`@Datadog` 멘션뿐만 아니라)을 저장합니다.

각 메시지에 대해 Datadog은 다음을 저장합니다.

- 메시지 텍스트, 구조화된 블록 및 레거시 첨부 파일
- 파일 메타데이터(파일 URL 포함)
- 타임스탬프, 스레드 관계 및 편집 상태
- 발신자 메타데이터(Slack 사용자 ID, 표시 이름 및 봇 상태)
- 채널 메타데이터(채널 ID, 이름, 유형 및 워크스페이스 ID)

사용자가 Slack에서 메시지를 편집하면 Datadog은 저장된 텍스트를 업데이트합니다. 사용자가 Slack에서 메시지를 삭제하거나 이모지 반응을 제거하면 Datadog은 저장된 메시지나 반응을 삭제합니다.

### 제외된 데이터 {#excluded-data}

Datadog은 다음을 저장하지 않습니다.

- 저장이 활성화되기 전이나 Datadog 앱이 채널에 참여하기 전에 전송된 메시지.
- Datadog Incident Management에서 생성한 비공개 인시던트 채널. 공개 인시던트 채널은 저장됩니다.
- 외부 조직과 공유된 Slack Connect 채널. 동일한 Slack Enterprise Grid 조직 내의 워크스페이스 간에 공유된 채널은 저장됩니다.
- 개인 간 다이렉트 메시지 및 그룹 다이렉트 메시지.
- 업로드된 파일 및 이미지(Datadog은 파일 메타데이터와 URL만 저장합니다).

일부 Datadog 기능은 메시지를 Datadog에 저장하지 않고 필요에 따라 Slack에서 개별 메시지를 직접 검색할 수도 있습니다.

## 저장된 메시지 사용 방법 {#how-stored-messages-are-used}

저장된 메시지와 반응은 다양한 Datadog 제품 및 워크플로 전반에 걸쳐 대화 컨텍스트를 제공합니다. Datadog AI 기능은 조직에서 AI 기능을 활성화한 경우에만 저장된 Slack 메시지를 사용합니다. Datadog은 제품 개선, 일반화된 AI 모델 학습 또는 다른 Datadog 고객에게 혜택을 주기 위해 저장된 Slack 메시지를 사용하지 않습니다.

## Security, 민감 정보 삭제 및 액세스 제어 {#security-redaction-and-access-controls}

수신 메시지를 저장하기 전에 Datadog은 정규식 기반 [Sensitive Data Scanner][2] 규칙으로 메시지 텍스트를 스캔하고 일치하는 비밀 정보, 금융 식별자 및 민감한 개인 데이터를 `[REDACTED]`로 대체합니다. 대화를 읽기 쉽게 유지하기 위해 Datadog은 사람 이름, 이메일 주소, URL, IP 주소 또는 MAC 주소를 가림 처리하지 않습니다.

저장된 데이터는 Slack 메시지 저장을 활성화한 연결된 Datadog 조직만 액세스할 수 있습니다. Datadog UI에 비공개 채널 메시지를 표시할 때 Datadog은 조회하는 사용자가 Slack에서 해당 비공개 채널의 구성원인지 확인합니다.

## Slack 메시지 저장 구성 {#configure-slack-message-storage}

<div class="alert alert-info">
<p>Slack 메시지 저장을 활성화하면 Datadog 앱이 참여하고 필요한 OAuth 권한 범위가 부여된 Slack 채널, 비공개 채널 및 Datadog 앱과의 다이렉트 메시지에서 메시지, 반응 및 관련 메타데이터를 포함한 Slack API 데이터를 수집, 처리 및 저장하도록 Datadog에 명시적으로 권한을 부여하게 됩니다.</p>
<p>이 데이터는 다양한 Datadog 제품 전반에 걸쳐 사용되며, 귀하의 조직에서 AI 기능을 활성화한 경우에만 Datadog AI 기능에 의해 사용됩니다. 저장된 데이터는 설정 중에 선택한 기간 동안 보관되며, 이 기능을 활성화한 귀하의 Slack 워크스페이스에 연결된 Datadog 조직만 액세스할 수 있습니다.</p>
<p>이 권한은 귀하의 조직을 대신하여 부여되며, Datadog 앱이 있는 채널에 메시지가 표시되는 연결된 Slack 워크스페이스의 모든 사용자에게 적용됩니다. Datadog은 관리자가 이 기능이 활성화되었음을 워크스페이스 사용자에게 알릴 것을 권장합니다. 보존 기간 설정, 삭제 권한 및 추가 세부 정보는 <a href="#retention-and-data-deletion">보존 및 데이터 삭제</a> 섹션을 참조하세요.</p>
</div>

적격 채널은 [제외된 데이터](#excluded-data) 섹션에 나열된 채널을 제외하고 Datadog 앱이 멤버로 포함된 모든 채널입니다. 메시지 저장은 모든 적격 채널에 적용됩니다. 채널별 또는 제품별로 활성화할 수 없습니다. 활성화하려면 `Integrations Manage` 권한이 필요하며, [Granular Access Control][3]이 워크스페이스를 제한하는 경우 **Editor** 액세스 권한이 추가로 필요합니다.

1. [Slack 통합 타일][1]로 이동하여 **Channels** 탭을 선택합니다.
2. Slack 워크스페이스를 선택합니다.
3. **Store Slack messages in Datadog**에서 **Store messages and reactions**을 켭니다. 메시지가 표시되면 **Reauthorize the Slack integration**을 클릭하고 Slack에서 선택적 봇 토큰 범위(`channels:history`, `groups:history`, `reactions:read`)를 승인합니다.
4. **Retain Slack messages for**에서 보존 기간(기본값 **30 days**)을 선택합니다. 사용 가능한 옵션과 동작에 대한 자세한 내용은 [보존 기간](#retention-periods) 섹션을 참조하세요.
5. 권한 부여 고지 사항을 검토하고 기존 워크스페이스 멤버에게 알리는 방법을 선택한 후 확인합니다.

| 알림 옵션 | 동작 |
| ------------------- | -------- |
| **Send a private message to every member in channels where the Datadog app is present** | Datadog 앱과 적격 채널을 공유하는 각 워크스페이스 멤버에게 다이렉트 메시지를 보냅니다. 다이렉트 메시지는 비동기식으로 전송되므로 대규모 워크스페이스의 사용자는 지연을 경험할 수 있습니다. |
| **Post a message in a single channel** | 사용자가 선택한 보관 처리되지 않은 채널 중 Datadog 앱이 이미 참여한 채널 하나에 알림을 게시합니다. Datadog은 채널에 자동으로 참여하지 않으며, 해당 채널 외부의 사용자는 이 초기 알림을 받지 않습니다. |
| **Don't send a notification** | 초기 공지 없이 저장을 활성화합니다. 채널 참여, 멤버 참여 및 App Home에 관한 알림은 계속 적용됩니다. 자세한 내용은 [알림을 받은 이유](#why-you-received-a-notification) 섹션을 참조하세요. |

## 보존 및 데이터 삭제{#retention-and-data-deletion}

### 데이터 보존 기간{#retention-periods}

관리자가 [Slack 통합 타일][1]에서 Datadog 조직 및 Slack 워크스페이스별로 설정하는 보존 기간: **30 days**(기본값), **90 days**, **1 year** 또는 **Indefinite**(저장 기능을 비활성화하거나 워크스페이스를 제거하거나 Datadog 조직을 삭제할 때까지 보존).

데이터 보존은 Slack의 워크스페이스 보존 설정과 독립적이며 연결된 각 Datadog 조직에서 별도로 관리됩니다. 메시지가 데이터 보존 기간을 초과하면 Datadog은 해당 메시지를 삭제 대기열에 추가하고 일반적으로 24시간 이내에 자동으로 제거합니다.

데이터 보존 기간을 업데이트하면 새 메시지와 이전에 저장된 메시지 모두에 적용됩니다. Datadog은 새로운 데이터 보존 기간보다 오래된 메시지를 자동으로 삭제 대기열에 추가합니다. 또한 Datadog은 메시지 저장 설정 및 데이터 보존 기간에 대한 변경 사항을 [Datadog Audit Trail][4]에 기록합니다. 별도의 Datadog 기능(예: Incident Management 타임라인 동기화)은 자체 보존 정책을 따릅니다.

### 메시지 저장 비활성화 {#disable-message-storage}

저장을 비활성화하면 새로운 수집이 중단되며, 이전에 저장된 메시지 및 반응에 대한 Datadog 조직의 액세스 권한이 영구적으로 제거됩니다. 연결된 다른 Datadog 조직이 해당 메시지에 액세스할 수 없는 경우, Datadog은 메시지를 영구적으로 삭제합니다.

1. [Slack 통합 타일][1]로 이동하여 **Channels** 탭을 선택합니다.
2. Slack 워크스페이스를 선택합니다.
3. **Store messages and reactions**을 끄고 확인합니다.

### Slack 사용자 데이터 삭제 {#delete-slack-user-data}

<div class="alert alert-warning">Slack 사용자 데이터를 삭제하면 요청을 제출한 Datadog 사이트(예: US1 또는 EU1)의 데이터만 제거됩니다. Slack 워크스페이스가 다른 사이트의 Datadog 조직에 연결되어 있는 경우, 각 사이트에서 요청을 제출하세요.</div>

관리자는 특정 Slack 사용자가 작성한 모든 저장된 메시지와 반응을 영구적으로 삭제할 수 있습니다.

1. [Slack 통합 타일][1]로 이동하여 **Channels** 탭을 선택합니다.
2. Slack 워크스페이스를 선택합니다.
3. 워크스페이스 오버플로 메뉴를 열고 **Delete Slack user data**를 선택합니다.
4. Slack 사용자를 선택하고 확인합니다.

삭제는 영구적이며 [Datadog Audit Trail][4]에 기록되고, 현재 Datadog 사이트에서 해당 워크스페이스에 연결된 모든 Datadog 조직 전반에 걸쳐 해당 사용자가 작성한 모든 저장된 메시지와 반응을 제거합니다. 다른 사용자의 메시지, 답글 및 반응은 영향을 받지 않습니다. 이전에 저장된 데이터를 삭제해도 Datadog 앱이 있는 채널에서 해당 사용자의 향후 메시지와 반응을 Datadog이 저장하는 것은 중단되지 않습니다.

### 워크스페이스 제거, 앱 제거 및 조직 삭제 {#workspace-removal-app-uninstall-and-organization-deletion}

Slack 통합 타일에서 워크스페이스를 제거하거나, Datadog Slack 앱을 제거하거나, Datadog 조직을 삭제하면 새로운 수집이 중단되고, 해당 조직의 Slack 메시지 저장 동의가 비활성화되며, 저장된 메시지 및 반응에 대한 액세스 권한이 영구적으로 제거됩니다. 연결된 다른 Datadog 조직이 해당 메시지에 액세스할 수 없는 경우, Datadog은 메시지를 영구적으로 삭제합니다. 셀프 서비스 제어 외부의 삭제 요청(예: 특정 채널의 저장된 메시지 삭제)은 [Datadog 지원팀][5]에 문의하세요.

## 알림을 받은 이유 {#why-you-received-a-notification}

귀하 조직의 관리자가 귀하의 Slack 워크스페이스에 연결된 Datadog 조직에 대해 Slack 메시지 저장을 활성화했습니다. 저장 기능이 활성화되어 있는 동안 Datadog은 Slack에 정보 알림을 게시합니다.

- Datadog 앱이 채널에 참여할 때 채널 내에 게시됩니다.
- Datadog 앱이 있는 채널에 귀하가 참여할 때 귀하에게만 보이는 일시적인 메시지로 표시됩니다.
- 저장 기능이 활성화된 연결된 Datadog 조직 하위의 Datadog 앱 홈에 배너로 표시됩니다.
- 관리자가 저장 기능을 활성화하면 공지 채널이나 다이렉트 메시지에 선택적으로 게시됩니다.

### Slack 사용자를 위한 옵션 {#options-for-slack-users}

- Slack 채널에서 Datadog 앱을 제거하여 해당 채널의 향후 메시지 저장을 중단하세요.
- [Slack 통합 타일][1]에서 저장 기능 활성화 여부와 보존 기간을 확인하세요(`Integrations Read` 권한 필요).
- Datadog 관리자에게 문의하여 Datadog에 저장된 Slack 메시지 및 반응 삭제를 요청하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /ko/security/sensitive_data_scanner/
[3]: /ko/account_management/rbac/granular_access/
[4]: /ko/account_management/audit_trail/
[5]: /ko/help/