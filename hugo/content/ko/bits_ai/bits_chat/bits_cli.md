---
description: Bits CLI를 사용하여 터미널에서 Datadog 데이터 및 로컬 프로젝트 파일에 액세스하고 Bits와 대화하세요.
further_reading:
- link: /bits_ai/bits_chat/
  tag: 설명서
  text: Bits Chat
- link: https://github.com/datadog-labs/bits-cli
  tag: GitHub
  text: Bits CLI 리포지토리
- link: /account_management/billing/ai_credits/
  tag: 설명서
  text: AI 크레딧
title: Bits CLI
---
{{< callout url="#" btn_hidden="true" header="false">}}
  Bits CLI는 미리 보기 상태입니다.
{{< /callout >}}

## Overview {#overview}

Bits CLI는 터미널에서 Bits를 사용할 수 있게 해줍니다. 자연어로 Bits에게 질문하면 Bits가 Datadog 데이터와 현재 프로젝트의 파일을 사용하여 답변합니다. Bits는 파일을 편집하고 머신에서 명령을 실행할 수도 있습니다.

{{< img src="bits_ai/bits_chat/bits_cli.png" alt="터미널의 Bits CLI 시작 화면으로, 버전, 사이트, 프로젝트 디렉터리, 다시 시작할 최근 대화 목록 및 Bits 질문 프롬프트를 보여줍니다." style="width:80%;" >}}

macOS 또는 Linux에서 Bits CLI를 사용해 보려면 다음을 실행하세요.

```shell
brew install datadog-labs/pack/bits && bits
```

Windows 및 기타 설치 옵션은 [설치](#install)를 참조하세요.

Bits CLI의 소스 코드, 릴리스 및 이슈 트래커는 [bits-cli GitHub 리포지토리][1]에 있습니다.

Bits CLI를 사용하여 다음을 수행하세요.

- 경보나 인시던트를 조사하는 동시에 해당 경보나 인시던트를 발생시킨 코드를 확인하세요.
- 터미널을 벗어나지 않고 로그, 메트릭 및 트레이스를 쿼리하세요.
- Bits에게 수정 사항을 제안하고 적용하도록 요청하고, Bits가 변경 사항을 적용하기 전에 각 변경 사항을 승인하세요.
- 터미널에서 Datadog의 Bits Chat 대화를 계속하거나 Datadog에서 터미널 대화를 여세요.

### Bits CLI 사용 시기 {#when-to-use-bits-cli}

Bits CLI는 Datadog 자체 Agent입니다. Datadog 도구가 내장되어 있으며, Bits CLI는 로컬 파일 및 명령과 함께 작동합니다. 다른 Datadog 명령줄 옵션은 다르게 작동합니다.

- **[Datadog MCP Server][3]**: Claude Code나 Codex와 같은 다른 벤더의 Agent가 Datadog 도구에 액세스할 수 있도록 합니다. 이미 사용 중인 Agent에서 계속 작업하려면 MCP Server를 사용하세요.
- **[Pup][4]**: Datadog API용 명령줄 클라이언트. Pup에는 Bits가 포함되어 있지 않습니다.

다음과 같이 Bits 전용 기능이 필요할 때 Bits CLI를 사용하세요.

- 서비스, 모니터, 인시던트 또는 대시보드를 `@`로 언급해 질문에 추가하는 등 프롬프트에 Datadog 관련 컨텍스트 추가
- 터미널과 Datadog 모두에서 Bits Chat과 상호 작용하며, 동일한 대화 내에서 두 환경을 번갈아 사용할 수 있는 옵션 제공
- API 키를 생성하거나 다른 Agent에 대한 연결을 구성할 필요 없이 Datadog 계정으로 로그인

## 요구 사항 {#requirements}

- macOS(Intel 또는 Apple silicon), Linux(x86_64 또는 arm64) 또는 Windows(x86_64).
- 역할에 **Bits Chat Access** 권한이 있는 Datadog 사용자. [Bits Chat 권한][5]을 참조하세요.

Bits CLI는 Bits Chat과 동일한 방식으로 Datadog 역할을 사용하여 데이터를 가져옵니다. 사용자의 역할이 허용하는 Datadog 리소스만 읽거나 변경할 수 있습니다.

Bits CLI 사용 시 [AI 크레딧][6]이 소모됩니다.

## 설치 {#install}

macOS 또는 Linux에서 Homebrew를 사용하여 Bits CLI를 설치하세요.

```shell
brew tap datadog-labs/pack
brew install datadog-labs/pack/bits
```

Windows, 독립형 바이너리 및 업데이트 지침은 bits-cli 저장소의 [설치][7]를 참조하세요.

## 로그인{#sign-in}

`bits`을 처음 실행할 때 [Datadog 사이트][8]를 선택하고 브라우저를 통해 로그인하세요. Bits CLI는 OAuth를 사용하므로 API 키를 생성하거나 관리할 필요가 없습니다. Bits CLI는 운영 체제의 자격 증명 저장소에 로그인 정보를 저장합니다.

로그인하면 Bits CLI에서 Bits Chat과 동일한 Datadog 도구를 사용할 수 있습니다.

## Bits CLI 사용 {#use-bits-cli}

작업하려는 프로젝트에서 Bits CLI를 시작합니다.

```shell
cd <PROJECT_DIRECTORY>
bits
```

프롬프트를 입력하고 <kbd>Enter</kbd> 키를 누릅니다. Datadog 컨텍스트를 추가하려면 `@`을 입력한 후 서비스, 모니터, 인시던트 또는 대시보드를 검색합니다. 이미지를 첨부하려면 프롬프트에 끌어다 놓으세요.

## Bits CLI 명령 {#bits-cli-commands}

Bits CLI 세션에서 다음 명령을 사용합니다.

| 명령 | 설명 |
| --- | --- |
| `/new` | 새 대화를 시작합니다. |
| `/resume` | 최근 대화를 선택하여 계속합니다. |
| `/fork` 또는 `/branch` | 현재 대화를 복사하고 복사본에서 계속합니다. 원본 대화는 변경되지 않습니다. |
| `/rename` | 현재 대화의 이름을 바꿉니다. |
| `/web` | Datadog에서 현재 대화를 엽니다. |
| `exit`, `quit` 또는 <kbd>Ctrl</kbd>+<kbd>D</kbd> | Bits CLI를 종료합니다. |

모든 명령 및 플래그를 보려면 `bits --help` 명령을 실행하세요.

## Datadog과 터미널 간 대화 이어가기 {#continue-a-conversation-between-datadog-and-your-terminal}

Bits CLI 대화는 Bits Chat 대화이므로 언제든지 Datadog의 Bits Chat과 터미널 간에 대화를 이동할 수 있습니다. 예를 들어, Bits Chat에서 경보 조사를 시작합니다. 그런 다음 서비스 저장소에서 동일한 대화를 열고 Bits에게 경보를 유발한 코드를 찾아 수정하도록 요청합니다.

- **Datadog에서 터미널로**: `/resume` 명령을 실행하고 대화를 선택하거나, 대화 ID로 Bits CLI를 시작하세요. Bits는 전체 대화 기록을 유지합니다.

  ```shell
  bits --conversation <CONVERSATION_ID>
  ```

- **터미널에서 Datadog으로**: `/web` 명령을 실행하여 Datadog에서 현재 대화를 엽니다.

원래 대화를 변경하지 않고 다른 접근 방식을 시도하려면 `/fork` 명령을 실행하여 복사본에서 계속하세요.

대화는 [Bits Chat 기록][9]에 유지되며 기본적으로 비공개이고 다른 Bits Chat 대화와 동일한 공유 규칙을 따릅니다.

## 작업 승인 {#approve-actions}

Bits는 프로젝트의 파일을 읽거나, 파일을 편집하거나, 명령을 실행하기 전에 사용자의 승인을 요청합니다. 각 요청은 파일 또는 전체 명령과 실행 위치를 보여줍니다.

| 작업 | Bits가 요청할 때 | 참고 |
| --- | --- | --- |
| 파일 읽기 | 프로젝트의 파일을 읽기 전에 | Bits는 승인된 파일의 내용을 대화의 일부로 수신합니다. |
| 파일 편집| 프로젝트의 파일을 생성하거나 변경하기 전에 | Bits가 변경 사항의 diff를 보여줍니다. |
| 명령 실행| 셸 명령을 실행하기 전에 | 명령은 사용자의 권한으로 사용자 컴퓨터에서 실행됩니다. |

Bits가 승인을 요청하면 단일 작업을 승인하거나 세션의 나머지 기간 동안 해당 유형의 작업을 승인할 수 있습니다. 프롬프트 없이 세션의 나머지 기간 동안 모든 작업을 승인하려면 {{< ui >}}Switch to full access{{< /ui >}} 옵션을 선택하세요.

<div class="alert alert-warning">파일 도구는 프로젝트 디렉터리로 제한되지만 셸 명령은 그렇지 않습니다. 셸 명령은 사용자 계정이 액세스할 수 있는 모든 것을 읽거나 변경할 수 있습니다. 승인하기 전에 각 명령을 읽어보세요.</div>

## 프로젝트 지침 및 스킬 {#project-instructions-and-skills}

빌드 및 테스트 방법과 같은 프로젝트 지침을 Bits에 제공하려면 프로젝트 루트에 `AGENTS.md` 또는 `CLAUDE.md` 파일을 추가하세요. Bits CLI는 승인 프롬프트 없이 각 세션 시작 시 파일을 자동으로 로드합니다.

추가한 스킬은 슬래시 명령으로 나타납니다. 현재 세션에서 사용 가능한 스킬을 보려면 `/`을 입력하세요.

## 피드백 {#feedback}

[GitHub Issues][10]에서 버그를 보고하고 기능을 요청하세요. 각 버전의 릴리스 정보는 [GitHub Releases][11]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/bits-cli
[2]: /ko/integrations/guide/source-code-integration/
[3]: /ko/mcp_server/
[4]: /ko/cli/
[5]: /ko/bits_ai/bits_chat/#permissions
[6]: /ko/account_management/billing/ai_credits/
[7]: https://github.com/datadog-labs/bits-cli#installation
[8]: /ko/getting_started/site/
[9]: /ko/bits_ai/bits_chat/#chat-history
[10]: https://github.com/datadog-labs/bits-cli/issues
[11]: https://github.com/datadog-labs/bits-cli/releases