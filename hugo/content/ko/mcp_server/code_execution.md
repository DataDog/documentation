---
algolia:
  rank: 65
  tags:
  - mcp
  - mcp server
  - code execution
  - code-exec
description: 단일 MCP 도구 호출로 Datadog API에 대해 에이전트가 작성한 JavaScript를 실행하여 문제를 조사하고 지원되는
  리소스를 수정하세요.
further_reading:
- link: mcp_server
  tag: 설명서
  text: Datadog MCP Server
- link: mcp_server/setup
  tag: 설명서
  text: Datadog MCP Server 설정
- link: mcp_server/tools
  tag: 설명서
  text: Datadog MCP Server 도구
title: MCP Server를 통한 코드 실행
---
## 개요 {#overview}

Datadog MCP Server의 코드 실행 기능을 사용하면 AI 에이전트가 Datadog API에 대해 JavaScript를 작성하고 실행할 수 있으며, API 요청마다 도구를 호출하는 대신 단일 MCP 도구 호출로 처리할 수 있습니다. 에이전트가 생성한 코드는 Datadog이 관리하는 샌드박스 내에서 실행됩니다. 에이전트로 다시 전송되는 유일한 데이터는 코드가 반환하는 값입니다. 이는 대규모 API 응답이 모델의 컨텍스트에 포함되지 않도록 합니다.

여러 Datadog 제품에 걸친 조사나 에이전트가 여러 호출의 데이터를 결합, 필터링 또는 요약해야 하는 경우 코드 실행을 사용하세요. 예를 들어 동일한 서비스와 시간 범위의 오류 로그를 APM 지연 시간과 연관시키는 경우가 있습니다.

`execute_code_write` 사용 시 에이전트는 지원되는 Datadog 리소스를 생성, 업데이트 또는 삭제하고 동일한 워크플로에서 조사 결과에 따라 조치를 취할 수도 있습니다. 예를 들어, 에이전트는 하나의 스크립트로 오류 급증을 조사하고, 케이스를 생성하며, 케이스 세부 정보를 확인할 수 있습니다.

## 코드 실행을 사용하는 이유 {#why-use-code-execution}

코드 실행 기능이 없으면, 상위 오류 발생 서비스를 APM 지연 시간 데이터로 보강하라는 지시를 받은 에이전트는 각 서비스마다 별도의 도구 호출이 필요합니다. 또한 결과를 결합하기 위해 추가적인 턴이 필요합니다. 이러한 각 호출과 턴은 컨텍스트 창 공간을 소비합니다.

코드 실행 기능을 사용하면 에이전트는 동일한 조사를 단일 스크립트로 표현합니다.

1. 특정 시간 범위에서 오류 로그가 가장 많은 서비스에 대해 로그를 쿼리합니다.
1. 반환된 각 서비스에 대해 지연 시간 데이터를 얻기 위해 스팬을 쿼리합니다.
1. 두 결과 집합을 결합하고 간결한 객체를 반환합니다.

MCP Server는 스크립트를 실행하고 결합된 결과만 반환합니다. 에이전트는 서비스당 하나의 호출 대신 단일 도구 호출로 조사를 완료합니다.

## 사용 가능한 도구 {#available-tools}

`core` 및 `code-exec` 도구 세트는 다음을 제공합니다.

| <span style="display:inline-block; min-width:20ch">도구</span> | 설명 |
| --- | --- |
| [`execute_code`][1] | 조사 및 분석을 위해 샌드박스에서 읽기 전용 API 액세스로 JavaScript를 실행하고 구조화된 결과를 반환합니다. |
| [`execute_code_write`][7] | 지원되는 Datadog 리소스를 생성, 업데이트 또는 삭제하기 위해 샌드박스에서 JavaScript를 실행하고 구조화된 결과를 반환합니다. |
| [`search_datadog_sdk`][2] | SDK 작업, 요청 유형 및 응답 유형을 조회합니다. |

권한 및 예시 프롬프트는 MCP Server Tools 참조의 링크된 항목을 참조하세요.

생성된 코드는 공개 [Datadog API Client for TypeScript][3] 기반의 JavaScript입니다.

## 샌드박스가 액세스할 수 있는 항목 {#what-the-sandbox-can-access}

코드 실행 스크립트는 사용자의 신원으로 Datadog API를 호출합니다. 모든 API 호출은 기존 [역할 권한][4]으로 독립적으로 승인됩니다. 코드 실행은 해당 권한을 넘어서는 액세스 권한을 부여할 수 없습니다.

- `execute_code` 조사 및 분석을 위한 읽기 전용 Datadog API 호출을 노출합니다.
- `execute_code_write` 모니터, SLO, 로그 구성, 인시던트, 케이스와 같은 지원되는 리소스를 생성, 업데이트 또는 삭제할 수 있습니다. 사용 가능한 작업을 확인하려면 `search_datadog_sdk` 및 `target: "execute_code_write"`를 함께 사용하세요.
- Teams 액세스는 읽기 전용입니다. 팀 생성 또는 업데이트, 멤버십 변경 및 기타 팀 쓰기 작업은 코드 실행을 통해 사용할 수 없습니다.
- Dashboard 및 노트북 생성과 업데이트는 코드 실행을 통해 사용할 수 없습니다. 해당 작업을 수행하려면 [`upsert_datadog_dashboard`][8] 및 전용 [노트북 도구][9]를 사용하세요. 코드 실행은 대시보드 및 노트북 읽기/삭제를 지원합니다.
- 자격 증명 관리, 사용자 및 역할 관리, 기타 민감한 관리 API는 Datadog의 다른 곳에서 액세스할 수 있더라도 여전히 사용할 수 없습니다.
- 샌드박스는 격리되어 있습니다. 스크립트는 로컬 머신, 파일 시스템, 임의의 네트워크 대상 또는 원시 Datadog 자격 증명에 액세스할 수 없습니다.
- 원시 API 응답은 스크립트가 처리하는 동안 샌드박스 내부에 유지됩니다. 에이전트로 다시 전송되는 유일한 데이터는 코드가 반환하는 값입니다. 로그에 저장된 고객 데이터와 같이 원본 데이터가 민감한 경우 스크립트가 반환하는 내용을 검토하세요.

## 코드 실행 활성화 {#enable-code-execution}

기본 `core` 툴셋에는 `execute_code`, `execute_code_write`, `search_datadog_sdk` 세 가지 코드 실행 도구가 모두 포함되어 있습니다.

코드 실행 도구만 활성화하려면 AI 클라이언트를 Datadog MCP Server에 연결할 때 `toolsets=code-exec` 값을 설정하세요. 클라이언트별 연결 지침은 [Datadog MCP Server 설정][5]을 참조하세요. 툴셋 선택은 필요한 [역할 권한][4]을 변경하지 않습니다.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
선택한 [Datadog 사이트][6]({{< region-param key="dd_site_name" >}})에 따라 이 URL은 코드 실행 도구만 활성화합니다:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=code-exec</code></pre>

`toolsets=all`에도 세 가지 코드 실행 도구가 모두 포함되어 있습니다.

[6]: /ko/getting_started/site/
{{< /site-region >}}

### 쓰기 작업 활성화 {#enable-write-operations}

`execute_code_write` 도구는 `core` 및 `code-exec` 툴셋과 `toolsets=all`에 포함되어 있습니다.

쓰기 작업 사용:

1. Organization Settings에서 **MCP Write Access**가 활성화되어 있는지 확인하세요. 이 설정은 기본적으로 활성화되어 있습니다. 비활성화된 경우 MCP Server는 모든 사용자에게 쓰기 도구를 숨기며, 조직 관리자가 이를 활성화해야 합니다. [Write tools are missing](/mcp_server/setup/#write-tools-are-missing)를 참조하세요.
1. 사용자 역할에 `mcp_write` 권한과 수정할 리소스에 필요한 권한을 할당하세요. 예를 들어, 모니터를 생성하려면 `mcp_write` 외에도 `Monitors Write` 권한이 필요합니다.
1. 역할에 `mcp_write` 권한이 부여되기 전에 AI 클라이언트가 연결되었다면, MCP 연결을 재인증하여 추가 쓰기 범위에 동의하세요.

## 쓰기 작업의 안전한 검토 및 재시도 {#review-and-retry-write-operations-safely}

<div class="alert alert-warning"><code>execute_code_write</code> 데이터를 덮어쓰거나 삭제할 수 있으며, 스크립트를 다시 실행하면 변경 사항이 중복될 수 있습니다. 스크립트는 트랜잭션이 아닙니다. 이후 작업이 실패하거나 시간이 초과되어도 완료된 쓰기 작업은 유지되며, 응답이 손실되면 쓰기 작업의 결과를 알 수 없게 될 수 있습니다.</div>

AI 클라이언트의 일반적인 승인 동작이 적용됩니다. MCP Server는 별도의 확인 단계를 추가하지 않습니다.

스크립트 재시도 전:

1. 부분 실패 진단을 포함하여 도구 결과를 검토하세요.
1. 영향을 받는 리소스를 검사하여 어떤 작업이 완료되었는지 확인하세요.
1. 전체 스크립트를 다시 실행하는 대신 완료되지 않은 작업만 재시도하세요.

민감한 변경 사항의 경우, 쓰기 작업 전에 에이전트에게 계획을 보여 달라고 요청하세요. 범위가 좁은 프롬프트를 사용하고, 영향을 받는 리소스 ID와 완료된 작업이 포함된 간결한 결과를 요청하세요.

## 프롬프트 예시 {#example-prompts}

다음 프롬프트는 `execute_code_write`을 사용하여 Datadog 리소스를 변경합니다.

- 5분 동안 오류율이 5%를 초과할 때 알림을 보내는 `checkout-api`용 모니터를 생성하세요. 모니터 ID를 반환하고 쿼리 및 알림 메시지를 확인하세요.
- 90일 동안 알림이 없었던 `payments-team` 소유의 모니터를 찾으세요. 제안된 변경 사항을 표시한 다음 승인된 모니터의 알림만 음소거하세요.
- 현재 인시던트에 대한 케이스를 생성하고 온콜 팀에 할당한 다음 관련 추적 및 로그에 대한 링크를 포함하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/tools/#execute_code
[2]: /ko/mcp_server/tools/#search_datadog_sdk
[3]: https://github.com/DataDog/datadog-api-client-typescript
[4]: /ko/account_management/rbac/permissions/
[5]: /ko/mcp_server/setup
[7]: /ko/mcp_server/tools/#execute_code_write
[8]: /ko/mcp_server/tools/#upsert_datadog_dashboard
[9]: /ko/mcp_server/tools/#notebooks