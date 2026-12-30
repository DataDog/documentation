---
description: AI 어시스턴트, 애플리케이션 및 명령줄에서 MCP 도구, Bits AI API 및 pup을 사용하여 Bits Investigation을
  활용하세요.
title: MCP, API, CLI
---
AI 어시스턴트, 애플리케이션 및 명령줄에서 Bits Investigation을 사용하여 기존 조사를 검색 및 읽고, 새로운 조사를 트리거하며, 추가 컨텍스트로 실행 중인 조사를 제어하세요.

## 요구 사항 {#requirements}

조사를 트리거하고 제어하려면 `Bits Investigations Write` [권한][1]이 필요합니다. 조사를 검색하고 가져오려면 `Bits Investigations Read`이 필요합니다.

## Datadog MCP Server {#datadog-mcp-server}

Datadog Model Context Protocol(MCP) Server의 `investigator` 도구 모음에는 기존 조사와 그 조사 결과를 검색하고 읽을 수 있는 읽기 도구가 포함되어 있습니다. 또한 AI 어시스턴트가 모니터 알림, 인시던트 또는 자연어 설명에 대한 조사를 트리거하고, 추가 컨텍스트를 통해 실행 중인 조사를 제어할 수 있도록 합니다.

사용 가능한 도구, 필수 권한 및 예제 프롬프트는 [MCP 도구 참조의 조사][2]를 참조하세요.

### 설정 및 테스트 {#setup-and-testing}

AI 어시스턴트에 다음 프롬프트를 입력하여 도구 가용성을 확인하고 조사를 시도해 보세요. 설정 세부 정보는 [Datadog MCP Server 설정][3]을 참조하세요.

{{< code-block lang="text" wrap="true" >}}
Check whether Bits Investigation tools, such as trigger_bits_ai_investigation, are available. If they aren't available, help me set them up by following https://docs.datadoghq.com/mcp_server/setup/. The investigator toolset is included in toolsets=all.

Once the tools are available, help me find a monitor that is currently alerting and trigger a Bits investigation to figure out what's wrong.
{{< /code-block >}}

## Bits AI API {#bits-ai-api}

Bits AI API를 사용하여 애플리케이션 및 자동화 스크립트에서 조사를 트리거, 나열 및 조회하세요. 요청 매개변수, 인증 및 코드 예제는 [Bits AI API 참조][4]를 참조하세요.

## Pup CLI {#pup-cli}

Datadog 명령줄 도구인 [pup][5]을 사용하여 `pup investigations list`, `pup investigations get` 및 `pup investigations trigger` 명령으로 조사를 나열, 조회 및 트리거하세요. trigger 명령은 `--file`을 사용하여 JSON 파일에서 조사 요청을 받습니다.

명령 사용법과 옵션을 확인하려면 `pup investigations --help`을 실행하세요.

[1]: /ko/account_management/rbac/permissions/#bits-ai
[2]: /ko/mcp_server/tools/#investigations
[3]: /ko/mcp_server/setup/
[4]: /ko/api/latest/bits-ai/
[5]: https://github.com/DataDog/pup