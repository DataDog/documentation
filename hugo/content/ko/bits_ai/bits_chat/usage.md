---
description: Datadog 웹 애플리케이션, 모바일 앱, Slack 또는 Microsoft Teams에서 Bits Chat을 여세요.
further_reading:
- link: /bits_ai/bits_chat/
  tag: 설명서
  text: Bits Chat
- link: /bits_ai/bits_code/slack_code_channels/
  tag: 설명서
  text: Bits Code를 사용하는 코드 채널
- link: /integrations/microsoft-teams/
  tag: 설명서
  text: Microsoft Teams 통합
title: Bits Chat 사용
---
Bits Chat은 Datadog 공개 설명서, 텔레메트리 및 소유권에 관한 컨텍스트를 갖고 있습니다. Bits Chat을 사용하여 시스템이나 활성 인시던트에 대해 질문할 수 있습니다. Bits Chat은 Datadog 웹 애플리케이션, 모바일 앱, Slack 및 Microsoft Teams에서 사용할 수 있습니다.

터미널에서 Bits Chat을 사용하려면 [Bits CLI][12]를 참조하세요.

## 웹 애플리케이션 {#web-application}
Datadog 웹 애플리케이션에서 Bits Chat을 여는 방법은 여러 가지가 있습니다.
- [Bits Chat][1]으로 바로 이동합니다.
- 탐색 바 오른쪽 상단에서 {{< ui >}}Ask Bits{{< /ui >}}를 클릭합니다.
- Bits Chat과 통합된 Datadog 제품에서 AI 트리거 버튼(예: {{< ui >}}Ask Bits{{< /ui >}}) 또는 {{< img src="bits_ai/dev_agent/twinkling_stars_icon.png" inline="true" style="width:24px" alt="">}} 을 클릭합니다(반짝이는 별 아이콘).
-  <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>I</kbd>를 누릅니다.
- 왼쪽 탐색 패널에서 {{< ui >}}Bits AI{{< /ui >}}를 클릭한 다음 {{< ui >}}Bits Chat{{< /ui >}}을 선택합니다.

## 모바일 애플리케이션 {#mobile-application}

[모바일 앱][2]에서 Bits에 시스템이나 활성 인시던트에 대해 질문하세요. 

1. 홈 화면에서 {{< ui >}}Bits Chat{{< /ui >}}을 탭합니다.
1. 음성 또는 텍스트로 Bits Chat과 대화를 시작합니다.
{{< img src="bits_ai/getting_started/bits_ai_mobile_app_2026.png" alt="Bits AI가 표시된 모바일 앱 홈 대시보드 화면" style="width:40%;" >}}

## Slack {#slack}
Bits에 질문하거나 인시던트를 선언하거나 조사를 트리거하거나 코드를 변경하세요. Bits Chat은 메시지 스레드에서 답변하므로 팀이 질문, 컨텍스트 및 답변을 한 곳에 보관할 수 있습니다.

1. [Bits Chat 설정][3]에서 Slack 워크스페이스를 선택합니다.
2. **Slack 계정 연결**을 클릭하여 Datadog이 두 제품 모두에서 귀하를 인식할 수 있도록 권한을 부여합니다.
3. (선택 사항) **권한 부여**를 클릭하여 Bits Chat이 관련 Slack 대화를 읽을 수 있도록 워크스페이스에 권한을 부여합니다.

설정이 완료되면 Datadog 앱이 있는 워크스페이스 채널에서 `@Datadog`에 자연어 쿼리를 보낼 수 있습니다. 

{{< img src="bits_ai/getting_started/example-slack-query.png" alt="Slack에서 수행한 서비스-종속성 쿼리 예시 출력 화면" style="width:60%;">}}

### Bits Code를 사용하는 코드 채널 {#code-channels-with-bits-code}

Bits Chat에 코드 변경을 요청하면 해당 작업을 위한 전용 [코드 채널][4]이 생성됩니다. 코드 채널에서 [Bits Code][5]가 귀하 및 귀하의 팀과 함께 변경 작업을 수행합니다.

## Microsoft Teams {#microsoft-teams}

Microsoft Teams 채널에서 Bits에 시스템이나 활성 인시던트에 대해 질문하세요. Bits Chat은 채널 스레드에서 답변하므로 팀이 질문, 컨텍스트 및 답변을 한 곳에 보관할 수 있습니다.

1. [Microsoft Teams 통합 설치][6] 후 Microsoft 테넌트를 Datadog에 연결합니다.
2. Bits Chat을 사용할 팀에 Datadog 앱을 추가합니다.
3. [Microsoft Teams 계정을 Datadog 계정에 연결][7]합니다. 계정을 연결하기 전에 `@Datadog`를 언급하면 Datadog 앱에서 연결하라는 메시지가 표시됩니다.
4. (선택 사항) Bits Chat이 컨텍스트를 위해 스레드의 이전 메시지를 읽도록 하려면 Microsoft Teams 관리자가 Datadog에 [테넌트 전체 관리자 동의를 부여][8]해야 합니다. 관리자 동의가 없으면 Bits Chat은 Bits Chat을 언급하는 메시지만 사용합니다.

사용자의 Datadog 역할에 **Bits Chat Access** 권한이 있어야 합니다. [권한][9]을 참조하세요.

### Microsoft Teams에서 Bits Chat 사용하기 {#using-bits-chat-in-microsoft-teams}

Datadog 앱이 설치된 채널에서 `@Datadog`를 언급한 다음 자연어로 질문합니다. 후속 질문을 하려면 같은 스레드에서 답글을 달고 `@Datadog`를 다시 언급합니다.

- Microsoft 테넌트가 둘 이상의 Datadog 조직에 연결된 경우, Bits Chat은 사용할 조직을 묻습니다. 모니터 경보와 같은 Datadog 알림에 답글을 달면 Bits Chat은 해당 알림을 보낸 조직을 사용합니다.
- Bits Chat에서 승인이 필요한 작업을 수행해야 할 경우, 스레드에 승인 카드를 게시합니다. 질문을 한 사용자만 해당 작업을 승인하거나 거부할 수 있습니다.
- `@Datadog` `@Datadog incident`와 같은 명령은 Bits Chat과 함께 작동합니다.

### Microsoft Teams에서의 Bits Chat 제한 사항 {#bits-chat-limitations-in-microsoft-teams}

- Bits Chat은 Microsoft Teams 채널에서만 응답합니다. 개인 채팅이나 그룹 채팅에서는 응답하지 않습니다.
- Microsoft Teams의 Bits Chat은 [Bits Investigations][10]를 시작하거나 제어할 수 없습니다. 조사를 시작하려면 Datadog 웹 애플리케이션, 모바일 앱, API 또는 모니터를 사용하세요. Microsoft Teams에서 조사 결과를 받으려면 [모니터 알림을 Microsoft Teams 채널로 보내세요][11].
- [Bits Code를 사용하는 코드 채널](#code-channels-with-bits-code)은 지원되지 않습니다.

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ask
[2]: /ko/mobile/#installing
[3]: https://app.datadoghq.com/ask/settings
[4]: /ko/bits_ai/bits_code/slack_code_channels/
[5]: /ko/bits_ai/bits_code/
[6]: /ko/integrations/microsoft-teams/
[7]: /ko/integrations/microsoft-teams/#user-setup
[8]: /ko/integrations/microsoft-teams/#granting-additional-permissions
[9]: /ko/bits_ai/bits_chat/#permissions
[10]: /ko/bits_ai/bits_investigation/
[11]: /ko/bits_ai/bits_investigation/configure/#microsoft-teams-preview
[12]: /ko/bits_ai/bits_chat/bits_cli/