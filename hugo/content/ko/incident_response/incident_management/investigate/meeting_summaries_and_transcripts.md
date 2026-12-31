---
description: 인시던트 중에 AI 회의 요약을 검토하고, 실시간 회의 기록을 확인하며, Datadog Transcriber를 다시 초대하세요.
further_reading:
- link: /incident_response/incident_management/investigate/incident_ai
  tag: 설명서
  text: Incident AI 개요
- link: /incident_response/incident_management/investigate/timeline
  tag: 설명서
  text: 인시던트 타임라인 개요
title: 회의 요약 및 녹취록
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택한 Datadog 사이트에서는 회의 요약 및 실시간 회의 녹취록을 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI는 [Zoom][1], [Google Meet][2], [Microsoft Teams][3]의 세 가지 회의 플랫폼을 지원합니다. 이러한 플랫폼에서 진행되는 인시던트 회의의 경우, Incident AI가 대화를 요약하고 기록할 수 있습니다.

- **회의 요약**: 인시던트 타임라인과 채팅 채널에 게시되는, AI가 생성한 통화 요약입니다. 요약은 회의 중에 주기적으로 게시되며 회의가 종료될 때 다시 게시됩니다.
- **실시간 회의 기록**: 회의 중에 업데이트되는 Datadog 노트북에 저장되는 통화의 편집되지 않은 기록입니다. 기록은 대응자에게 대화 내용을 제공하며, Incident AI는 조사 중에 이를 사용할 수 있습니다.

{{< img src="/incident_response/incident_management/investigate/meeting_summaries_transcripts.png" alt="Generate AI meeting summaries 및 Generate meeting transcripts 토글을 켠 Zoom 통합 설정" caption="Zoom의 회의 요약 및 기록 설정 Google Meet과 Microsoft Teams도 동일한 설정을 사용합니다." style="width:100%;" >}}

실시간 회의 기록은 회의 요약에 추가할 수 있는 선택 사항입니다. 두 기능 중 하나를 설정하려면 해당 회의 플랫폼의 통합 페이지를 참조하세요.

설정 변경 사항은 저장 후 시작되는 녹화에만 적용됩니다. 진행 중인 녹화에는 영향을 주지 않으며 과거 녹화에 대한 노트북을 생성하지 않습니다. **Generate meeting transcripts**를 끄더라도 회의 요약은 계속 활성화됩니다. **Generate AI meeting summaries**를 끄면 **Generate meeting transcripts**도 함께 꺼집니다.

두 기능 모두 Datadog Transcriber를 사용합니다. 인시던트에 연결된 회의가 시작되면 Datadog Transcriber가 회의 참여를 시도합니다. 참여하는 데 10~30초가 소요될 수 있습니다. 회의에 로비나 대기실이 있는 경우 전사가 시작되려면 참가자가 Datadog Transcriber의 입장을 허용해야 합니다. 기본적으로 Incident AI는 비공개 인시던트에 대한 회의는 요약하지 않습니다.

## 회의 요약 {#meeting-summaries}

Datadog Transcriber가 참여하면 회의 중 다음 위치에 실시간 요약을 주기적으로 게시합니다.

- **인시던트 타임라인**의 **Meeting Summary** 항목 아래에 게시됩니다.
- **인시던트 채팅 채널**의 회의 카드 스레드 및 채널 메시지 모두에 게시됩니다.

회의가 종료되면 Datadog Transcriber가 동일한 위치에 최종 요약을 게시합니다.

요약이 게시된 후 요약을 승인하거나 요약의 텍스트를 편집하거나 거부할 수 있습니다. Datadog의 인시던트 타임라인에서 이러한 작업을 수행할 수 있습니다. 요약이 인시던트 채팅 채널에도 브로드캐스트되었다면 해당 채널에서도 수행할 수 있습니다.

인시던트 타임라인에서 요약을 검토하려면 다음 단계를 따르세요.

1. Datadog에서 인시던트를 열고 타임라인에서 **Meeting Summary** 항목을 찾습니다.
2. 요약을 승인하려면 체크 표시 아이콘을, 텍스트를 편집하려면 연필 아이콘을, 타임라인에서 제거하려면 거부 아이콘을 클릭합니다.

사용자가 요약을 승인하거나 편집하면 Datadog은 해당 작업을 수행한 사용자를 기록합니다. 요약이 편집되면 승인할 수 없으며 편집된 버전이 우선합니다. 요약을 거부하면 모든 사용자의 인시던트 타임라인에서 해당 요약이 제거되고 연결된 채팅 채널에서 내용이 숨겨집니다. 거부 작업은 되돌릴 수 없으므로 Datadog은 거부하기 전에 확인을 요청합니다.

요약이 인시던트 채팅 채널에 브로드캐스트되었다면 메시지의 **Approve**, **Edit**, **Reject summary** 버튼을 사용하세요.

## 실시간 회의 기록 {#live-meeting-transcripts}

실시간 회의 기록은 인시던트 회의의 대화를 Datadog 노트북에 저장하며, 화자 이름과 사용자의 시간대 기준 타임스탬프가 포함됩니다. 노트북은 회의 중에 업데이트되며 회의 후에도 계속 사용할 수 있습니다.

### 기록 보기 {#view-a-transcript}

녹화가 시작된 후 다음 위치 중 하나에서 기록 노트북을 엽니다.

- 인시던트 타임라인의 **Meeting Transcript** 항목.
- 연결된 회의의 **View Transcript** 작업.
- 인시던트 Slack 채널의 미팅 카드 스레드에 있는 기록 링크.

노트북에는 인시던트 카드, 미팅 참여 링크, 각 녹화 세션별 섹션이 포함되어 있습니다. Datadog Transcriber가 녹화 중일 때 캡처된 음성만 포함됩니다.

녹화가 종료되면 Datadog이 기록을 완료하며, 타임라인 항목이 **LIVE**에서 **ENDED**로 변경됩니다. Datadog Transcriber를 다시 초대하면 Datadog이 동일한 노트북에 세션을 추가하고 해당 미팅의 타임라인 항목을 재사용합니다. 이전 세션은 보존됩니다.

### 기록 노트북 액세스 {#transcript-notebook-access}

Datadog은 인시던트의 공개 범위 및 대응자 목록을 기반으로 기록 노트북에 대한 액세스 권한을 설정하며, 둘 중 하나라도 변경되면 액세스 권한을 업데이트합니다. 예를 들어, 조직 전체에 공개된 인시던트가 비공개로 전환되면 액세스 권한이 인시던트 대응자로 제한됩니다. 인시던트에 대한 액세스 권한을 잃은 대응자는 민감한 정보가 포함될 수 있는 해당 기록에 대한 액세스 권한도 잃게 됩니다.

다음 표는 기록 노트북에 액세스할 수 있는 사용자를 보여줍니다.

| 인시던트 공개 범위 | 녹화가 하나라도 진행 중인 동안 | 모든 녹화가 종료된 후 |
| --- | --- | --- |
| 조직 전체에 공개 | 조직 구성원에게 뷰어 액세스 권한이 부여됩니다. | 조직 구성원에게 편집자 액세스 권한이 부여됩니다. |
| 비공개 | 인시던트 대응자에게 뷰어 액세스 권한이 부여됩니다. | 인시던트 대응자에게 편집자 액세스 권한이 부여됩니다. |

Datadog Transcriber를 다시 초대하면 녹화가 종료될 때까지 노트북이 뷰어 액세스 상태로 돌아갑니다. 액세스 업데이트가 반영되기까지 시간이 걸릴 수 있습니다.

## 보존 및 삭제 {#retention-and-deletion}

<div class="alert alert-info">회의 요약이 활성화되면 Datadog <a href="https://www.datadoghq.com/legal/subprocessors/">하위 프로세서</a>가 회의 오디오를 녹음하고 전사합니다. 7일의 보존 기간이 지나면 하위 프로세서가 보유한 데이터를 자동으로 삭제합니다. 이 보존 기간은 실시간 회의 기록에는 적용되지 않으며, 기록은 노트북이 존재하는 한 Datadog 노트북에 유지됩니다.</div>

회의 요약 및 기록을 제거하는 방법:

- **회의 요약**: 요약을 거부합니다. 단계는 [회의 요약](#meeting-summaries) 섹션을 참조하세요.
- **실시간 회의 기록**: 기록 노트북을 삭제하거나, 연결된 기록 노트북도 함께 삭제되는 인시던트를 삭제합니다.

**참고**: 녹화 중에 노트북을 삭제하면 해당 노트북에 대한 업데이트가 중단되며 Datadog은 해당 녹화를 위해 노트북을 다시 생성하지 않습니다. Datadog Transcriber가 회의에 계속 남아 있습니다.

## Datadog Transcriber 다시 초대 {#re-invite-the-datadog-transcriber}

다시 초대하려면 인시던트 편집 권한이 필요하며, 좌석 기반 요금제가 적용되는 조직에서는 [Incident Management 또는 Incident Response 좌석][4]도 필요합니다. 다시 초대는 비공개 인시던트에 대한 기본 제외를 포함하여 요약을 방해하는 조건을 무시하지 않습니다.

Datadog Transcriber가 회의에서 나가면 요약 및 기록을 재개할 수 있도록 연결된 동일한 회의에 다시 초대합니다.

1. Datadog에서 인시던트를 엽니다.
2. 인시던트 헤더에서 연결된 회의의 메뉴를 엽니다.
3. 회의 옆에 있는 **Add Transcriber**(로봇 아이콘)를 클릭합니다.
4. 필요한 경우 전사가 시작될 수 있도록 회의 로비나 대기실에서 Datadog Transcriber의 입장을 허용합니다.

로봇 아이콘은 Datadog Transcriber가 회의에 참여하는 중인지, 이미 참여했는지를 보여줍니다. Datadog Transcriber를 추가할 수 없다면 아이콘 위에 마우스를 올려 이유를 확인하세요.

Datadog Transcriber가 나간 후 인시던트의 Slack 또는 Microsoft Teams 회의 카드 스레드에도 다시 초대 프롬프트가 나타날 수 있습니다. 입장 허가나 참가자를 기다리다 시간이 초과되거나, 모두가 회의에서 나가거나, 누군가 Datadog Transcriber를 제거하면 이 프롬프트가 나타날 수 있습니다. **Yes**를 선택하여 기록자를 다시 초대하거나 **No**를 선택하여 메시지를 닫으세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration/#meeting-summaries
[2]: /ko/incident_response/incident_management/setup_and_configuration/integrations/google_meet/#meeting-summaries
[3]: /ko/incident_response/incident_management/setup_and_configuration/integrations/microsoft_teams/#meeting-summaries
[4]: /ko/account_management/billing/incident_response/#allocate-seats