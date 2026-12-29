---
description: Trajectory를 사용하여 Claude Code 및 Codex를 Datadog AI Gateway에 연결하고, 다른 클라이언트와
  Python SDK를 구성하고, 요청을 애플리케이션 및 팀에 귀속시키고, 트래픽을 확인하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
- link: /integrations/trajectory/
  tag: 설명서
  text: Trajectory
title: 애플리케이션을 AI Gateway에 연결
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 현재 미리 보기 상태입니다.
{{< /callout >}}

코딩 에이전트와 자체 애플리케이션을 AI Gateway에 연결하세요. Claude Code 및 Codex에는 관리할 액세스 토큰 없이 에이전트를 구성하고 Datadog에 로그인해 주는 [Trajectory](#connect-claude-code-and-codex-with-trajectory)를 사용하세요. 다른 클라이언트 및 SDK로 빌드된 애플리케이션의 경우 [클라이언트 수동 구성](#configure-clients-manually) 및 [SDK를 사용하여 애플리케이션 연결](#connect-applications-with-sdks)을 참조하세요.

시작하기 전에 [시작하기][applications-1]를 완료하거나 관리자에게 구성된 모델 또는 라우팅 규칙에 대한 액세스 권한을 요청하세요. 민감한 콘텐츠를 보내기 전에 [데이터 캡처 설정][applications-6]을 검토하세요.

## Trajectory를 사용하여 Claude Code 및 Codex 연결 {#connect-claude-code-and-codex-with-trajectory}

코딩 에이전트를 위한 Datadog의 오픈 소스 CLI인 [Trajectory][applications-26]는 Claude Code 및 Codex를 AI Gateway에 연결하는 권장 방법입니다. 이 도구는 각 에이전트가 AI Gateway를 사용하도록 구성하고, 에이전트의 `/model` 선택기에 AI Gateway 모델을 나열하며, 브라우저에서 Datadog에 로그인하도록 합니다.

### 시작하기 전 {#before-you-start}

- 연결하려는 코딩 에이전트(Claude Code 2.1.83 이상 또는 Codex 0.128.0 이상)를 설치하세요. Trajectory는 컴퓨터에서 발견된 에이전트만 설정합니다.
- macOS, Linux 또는 Windows Subsystem for Linux(WSL)를 사용하세요. 네이티브 Windows는 지원되지 않습니다.
- Datadog 사이트는 US1, US3, US5, EU, AP1, AP2 또는 UK1이어야 합니다.

### AI Gateway를 위한 Trajectory 설정 {#set-up-trajectory-for-ai-gateway}

1. 설치 프로그램을 실행하세요. 이 도구는 Trajectory를 설치하거나 업데이트하고, 누락된 경우 Pup(Trajectory가 로그인에 사용하는 Datadog CLI)을 설치하며, 설정 마법사에서 선택한 코딩 에이전트에 대해 AI Gateway를 활성화합니다. 설치 프로그램이 Datadog 사이트와 API 키를 요청합니다. API 키는 선택 사항이며, 키가 없으면 Trajectory는 세션 데이터를 컴퓨터에 보관합니다. AI Gateway 라우팅은 어느 쪽이든 작동합니다.

   ```shell
   dir="$(mktemp -d)" &&
   curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh -o "$dir/install.sh" &&
   bash "$dir/install.sh" --plugin ai-gateway &&
   export PATH="$HOME/.trajectory/bin:$PATH"
   ```

2. AI Gateway가 준비되었는지 확인하세요.

   ```shell
   trajectory plugins ai-gateway status
   ```

3. Trajectory를 통해 `trajectory claude` 또는 `trajectory codex`으로 에이전트를 시작하세요. 에이전트의 `/model` 선택 도구에는 AI Gateway를 통해 사용할 수 있는 모델과 라우팅 규칙이 나열됩니다. 소속된 팀을 대신하여 요청을 보내려면 [팀 선택](#select-a-team)을 참조하세요.
4. 선택 사항: `trajectory gateway-ui`을 실행하여 모델, 라우팅 규칙 및 예산이 포함된 AI Gateway 대시보드를 여세요.

`/model` 선택 도구에 특정 공급자 계정의 모델만 나열하려면 에이전트를 시작할 때 공급자 슬러그를 전달하세요(예: `trajectory claude --provider-slugs <PROVIDER_SLUG>,<PROVIDER_SLUG>` 또는 `trajectory codex --provider-slugs <PROVIDER_SLUG>`). 라우팅 규칙은 선택 도구에 유지됩니다. 각 Claude Code 세션은 서로 다른 필터를 사용할 수 있습니다. Codex 세션은 하나의 모델 목록을 공유하므로 필터는 해당 목록을 처음 사용하는 Codex 세션에서 가져오며, 목록이 사용 중인 동안 이후 Codex 세션의 플래그는 무시됩니다. 필터는 선택 도구에 표시되는 내용만 변경하며, [모델 액세스 정책][applications-25]이 여전히 호출 가능한 모델을 결정합니다.

AI Gateway는 `--site`로 전달한 사이트, 또는 기존 Pup 로그인 사이트, 아니면 US1으로 로그인합니다. 설치 프로그램 마법사에서 선택한 사이트는 사용하지 않습니다. AI Gateway가 잘못된 사이트로 로그인했다면 `trajectory plugins ai-gateway login --site <SITE>`을 실행하세요(예: `--site us3.datadoghq.com`).

나중에 다른 에이전트를 설치하는 경우 `trajectory plugins ai-gateway setup --clients <CLIENT>`를 실행하세요. AI Gateway를 통한 에이전트 라우팅을 중지하려면 `trajectory plugins ai-gateway disable --clients <CLIENT>`을 실행하세요.

AI Gateway를 통해 실패한 요청은 에이전트 자체의 공급자 자격 증명으로 재시도되지 않습니다.

### 조직에 Trajectory 배포 {#roll-out-trajectory-to-your-organization}

팀이나 전체 조직을 연결하려면 각 개발자에게 설치를 요청하는 대신 Jamf Pro나 Microsoft Intune과 같은 MDM 제품을 사용하여 개발자 컴퓨터에 Trajectory를 배포하세요. [MDM을 사용한 Trajectory 배포][applications-27]를 참조하세요. macOS에서 배포 시 런처 래퍼를 설치할 수도 있으므로 일반 `claude` 및 `codex` 명령이 Trajectory를 통해 시작됩니다. 모든 사용자에 대해 지원되는 코딩 에이전트의 `/model` 선택기에 표시되는 공급자 계정을 제한하려면 배포 프로필의 `frontier-ai-gateway` 모듈에 `provider_slugs`을 설정하세요. 이 목록은 개발자가 전달하는 모든 `--provider-slugs`을 대체합니다.

## 클라이언트 수동 구성{#configure-clients-manually}

Trajectory가 클라이언트를 지원하지 않거나, Trajectory를 설치할 수 없거나, Trajectory가 관리하지 않는 설정이 필요한 경우 클라이언트를 직접 구성하세요. 각 클라이언트에는 Datadog 자격 증명, Datadog 사이트의 기본 URL 및 사용하는 모든 요청 헤더가 필요합니다. [요청 보내기](/ai_gateway/requests/)에서는 [요청 인증](/ai_gateway/requests/#authenticate-requests), [기본 URL](/ai_gateway/requests/#base-url), [요청 헤더](/ai_gateway/requests/#request-headers)를 각각 설명합니다.

특정 공급자 모델에는 `<PROVIDER_SLUG>/<MODEL_ID>`을 사용하고, 라우팅 규칙에는 `router/<RULE_SLUG>`을 사용하여 모델을 요청하세요. 대상은 자체적으로 또는 API 변환을 통해 클라이언트의 요청 형식을 지원해야 합니다. [변환](/ai_gateway/requests/#api-translation)은 각 API의 하위 집합을 지원하며, 사용 가능한 클라이언트 기능은 대상에 따라 다릅니다.

### 셸 설정{#set-up-your-shell}

다음 셸 예제는 Bash 또는 Zsh를 사용합니다. 비밀 관리자에서 Datadog 토큰을 가져와 `DD_AI_GATEWAY_TOKEN`에 로드한 다음 모델 식별자를 설정하세요.

```shell
export DD_AI_GATEWAY_MODEL="<PROVIDER_SLUG>/<MODEL_ID>"
```

<!-- vale Datadog.headings = NO -->
### Claude Code {#claude-code}
<!-- vale Datadog.headings = YES -->

Trajectory가 이 모든 것을 자동으로 설정합니다. [Trajectory](#connect-claude-code-and-codex-with-trajectory)를 사용할 수 없는 경우에만 Claude Code를 수동으로 구성하세요.

모든 세션에 대해 Claude Code를 연결하려면 사용자 설정 파일인 `~/.claude/settings.json`의 `env` 블록에 AI Gateway 설정을 추가하세요. 필요한 경우 파일을 생성하고 기존 `env` 블록의 다른 키를 유지하세요.

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    "ANTHROPIC_AUTH_TOKEN": "<DATADOG_ACCESS_TOKEN>",
    "ANTHROPIC_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_FABLE_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_MODEL_OPTION": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_HEADERS": "x-dd-tag-ml_app: claude-code"
  }
}
```

각 모델 변수를 승인된 AI Gateway 모델 또는 라우팅 규칙으로 설정하세요. Claude Code는 하위 에이전트 및 백그라운드 작업에 Sonnet, Opus, Haiku 및 Fable 별칭을 사용하므로 매핑되지 않은 별칭을 통한 요청은 공급자 접두사 없이 AI Gateway에 도달하여 `model_not_found` 오류로 실패합니다. `ANTHROPIC_CUSTOM_MODEL_OPTION`을 사용하면 `/model` 선택기에 모델이 추가됩니다. 이 파일은 토큰을 보관하므로 공유 프로젝트 설정 및 소스 제어에 포함하지 마세요. Claude Code가 AI Gateway 토큰 대신 사용할 수 있으므로 셸에서 `ANTHROPIC_API_KEY`을 설정하지 않았는지 확인하세요.

대신 하나의 터미널에서 AI Gateway를 사용해 보려면 설정을 내보내고 Claude Code를 시작하세요.

```shell
unset ANTHROPIC_API_KEY
unset CLAUDE_CODE_USE_BEDROCK CLAUDE_CODE_USE_VERTEX CLAUDE_CODE_USE_FOUNDRY CLAUDE_CODE_USE_ANTHROPIC_AWS
export ANTHROPIC_BASE_URL="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai"
export ANTHROPIC_AUTH_TOKEN="$DD_AI_GATEWAY_TOKEN"
export ANTHROPIC_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_MODEL_OPTION="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_SONNET_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_OPUS_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_FABLE_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_HEADERS="x-dd-tag-ml_app: claude-code"
claude
```

이 예제는 연결 테스트를 위해 모델 별칭을 하나의 승인된 대상으로 매핑합니다. 해당 별칭에 다른 모델을 사용하려면 각 변수를 승인된 AI Gateway 모델 또는 라우팅 규칙으로 설정하세요. [Claude Code 모델 구성][applications-19]을 참조하세요.

이 예제는 AI Gateway 자격 증명과 함께 Messages 엔드포인트를 사용하기 위해 이 터미널의 API 키 및 클라우드 공급자 선택기를 지웁니다. `/status`을 실행하고 AI Gateway 기본 URL 및 `ANTHROPIC_AUTH_TOKEN` 자격 증명 소스를 확인하세요. 관리형 설정이 로컬 구성을 재정의할 수 있습니다. 다른 클라이언트 인터페이스 및 영구 구성에 대해서는 [Claude Code 게이트웨이 구성][applications-16]을 참조하세요. 토큰을 공유 프로젝트 설정에 포함하지 마세요.

AI Gateway 사용을 중단하려면 `~/.claude/settings.json`에서 설정을 제거하세요.

<!-- vale Datadog.headings = NO -->
### Codex {#codex}
<!-- vale Datadog.headings = YES -->

Trajectory는 Codex가 AI Gateway 모델에 필요로 하는 모델 카탈로그를 포함하여 이 모든 것을 설정합니다. [Trajectory](#connect-claude-code-and-codex-with-trajectory)를 사용할 수 없는 경우에만 수동으로 Codex를 구성합니다.

다음 설정에서 모델 플레이스홀더를 이전에 선택한 식별자로 바꿉니다. 최상위 설정을 첫 번째 TOML 표 앞에 유지하고, 중복 정의를 추가하는 대신 기존 키를 업데이트합니다. 설정을 `~/.codex/config.toml`에 병합합니다.

```toml
model = "<PROVIDER_SLUG>/<MODEL_ID>"
model_provider = "datadog"

[model_providers.datadog]
name = "Datadog AI Gateway"
base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
wire_api = "responses"
env_key = "DD_AI_GATEWAY_TOKEN"
requires_openai_auth = false
supports_websockets = false
http_headers = { "x-dd-tag-ml_app" = "codex" }
```

`DD_AI_GATEWAY_TOKEN` 사용이 가능한 터미널에서 `codex`을 시작합니다. `env_key` 설정은 해당 토큰을 `Authorization: Bearer` 형식으로 전송합니다. AI Gateway는 HTTP 및 서버 전송 이벤트(SSE)를 통한 Responses를 지원하므로 `supports_websockets = false` 설정을 유지합니다.

AI Gateway 모델 ID와 `router/<RULE_SLUG>` 식별자는 Codex의 모델 카탈로그와 일치하지 않을 수 있습니다. Codex가 인식하지 못하는 식별자의 경우, 모델 지침, 컨텍스트 제한 및 도구 기능이 포함된 일치하는 카탈로그 항목을 제공합니다. 이렇게 하면 일반 모델 설정을 피할 수 있습니다. 관리자가 로컬 카탈로그를 제공하는 경우, 첫 번째 TOML 표 앞에 해당 절대 경로를 추가합니다.

```toml
model_catalog_json = "<ABSOLUTE_PATH_TO_CODEX_MODEL_CATALOG>"
```

카탈로그 항목의 `slug` 값은 `model` 값과 일치해야 합니다. AI Gateway 모델 목록 응답은 Codex 모델 카탈로그가 아닙니다. [Codex 모델 카탈로그 구성][applications-20]을 참조하세요.

기본적으로 Codex는 각 Responses 요청에 호스팅된 `web_search` 도구를 추가합니다. OpenAI 제공업체가 검색을 실행하고, API 변환이 이를 Anthropic 제공업체에 Anthropic의 웹 검색으로 전달합니다. 다른 제공업체의 경우, AI Gateway는 해당 도구를 삭제하고 `web_search_omitted` 경고를 반환하며, 모델은 검색 없이 답변합니다. [API 변환](/ai_gateway/requests/#api-translation)을 참조하세요. 모델의 도구에서 해당 도구를 완전히 제거하려면 첫 번째 TOML 표 앞에 `web_search = "disabled"` 설정을 추가합니다.

OpenAI 모델의 경우, Codex는 대신 검색을 AI Gateway의 독립형 검색 엔드포인트로 보낼 수 있습니다. 제공업체에 `supports_standalone_web_search = true` 설정을 추가하고 `[features]` 아래에 `standalone_web_search = true` 값을 설정합니다. Codex가 `web_search` 도구 전송을 중단하고 AI Gateway가 다른 제공업체에 독립형 검색을 보내지 않도록 OpenAI 모델을 사용할 때만 활성화합니다. Codex는 독립형 검색을 개발 중인 것으로 표시합니다.

AI Gateway를 요청할 때만 사용하려면 제공업체를 최상위 `model_provider` 대신 프로필에 넣고 `codex --profile <PROFILE>`으로 Codex를 시작합니다. [Codex 구성 프로필][applications-28]을 참조하세요. 데스크톱 환경 변수 및 구성 옵션은 [Codex 게이트웨이 구성][applications-17]을 참조하세요.

### 기타 코딩 에이전트 {#other-coding-agents}

기본 URL과 요청 헤더를 설정할 수 있는 모든 코딩 에이전트는 AI Gateway에 연결할 수 있습니다. 에이전트가 사용하는 API 형식에 맞는 [기본 URL](/ai_gateway/requests/#base-url)을 사용하고, Datadog 자격 증명을 베어러 토큰으로 전송하며, 필요한 [요청 헤더](/ai_gateway/requests/#request-headers)를 추가합니다. 에이전트가 [세션 신호](/ai_gateway/routing/#session-signals)에서 어떤 세션 헤더를 보내는지 확인합니다. 아무것도 보내지 않는 경우, `x-session-id`를 각 대화마다 고유한 값으로 설정합니다.

## SDK로 애플리케이션 연결 {#connect-applications-with-sdks}

SDK를 사용하여 자체 애플리케이션에서 AI Gateway를 호출합니다. 서비스 워크로드의 경우 서비스 액세스 토큰 또는 AWS의 [Workload Identity Federation](#authenticate-aws-workloads-with-workload-identity-federation)을 사용합니다.

<!-- vale Datadog.headings = NO -->
### OpenAI Python SDK {#openai-python-sdk}
<!-- vale Datadog.headings = YES -->

OpenAI Python SDK 기본 URL을 AI Gateway로 설정하고 Datadog 토큰을 API 키로 사용합니다. 이 예제는 Responses API를 사용합니다.

SDK 설치:

```shell
python -m pip install openai
```

다음 내용을 `gateway_example.py`로 저장합니다:

```python
import os

from openai import OpenAI

client = OpenAI(
    api_key=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

response = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

토큰과 모델을 설정한 터미널에서 `python gateway_example.py`을 실행합니다. SDK 옵션은 [OpenAI Python SDK 참조][applications-18]를 참조하세요. AI Gateway 및 선택한 대상에서 지원하는 추론 작업만 사용할 수 있습니다.

HTTP를 통해 서버 전송 이벤트(SSE)로 응답을 스트리밍하려면 요청 및 출력 문을 다음과 같이 바꿉니다.

```python
stream = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
    stream=True,
)
for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="", flush=True)
    elif event.type in {"error", "response.failed", "response.incomplete"}:
        raise RuntimeError(event)
print()
```

HTTP 오류뿐만 아니라 스트림 실패도 처리합니다. HTTP `200` 응답을 수신해도 스트림이 성공적으로 완료되었다는 보장은 없습니다.

<!-- vale Datadog.headings = NO -->
### Anthropic Python SDK {#anthropic-python-sdk}
<!-- vale Datadog.headings = YES -->

SDK 설치:

```shell
python -m pip install anthropic
```

Datadog 토큰을 베어러 토큰으로 전송하도록 `auth_token` 값을 설정합니다. SDK가 `/v1/messages` 경로를 추가하므로 `/ai` 값을 기본 URL로 사용합니다. 다음 내용을 `anthropic_example.py` 파일로 저장합니다.

```python
import os

from anthropic import Anthropic

client = Anthropic(
    auth_token=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

message = client.messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

토큰과 모델을 설정한 터미널에서 `python anthropic_example.py` 명령을 실행합니다. AI Gateway 및 선택한 모델에서 지원하는 추론 작업만 사용할 수 있습니다. 클라이언트 옵션은 [Anthropic Python SDK 문서][applications-21]를 참조하세요.

<!-- vale Datadog.headings = NO -->
## Workload Identity Federation으로 AWS 워크로드 인증 {#authenticate-aws-workloads-with-workload-identity-federation}
<!-- vale Datadog.headings = YES -->

[Workload Identity Federation][applications-22](WIF)을 사용하면 AWS에서 실행 중인 애플리케이션이 자신의 AWS 역할을 단기 Datadog 토큰으로 교환합니다. 해당 토큰을 `Authorization: Bearer <WIF_TOKEN>` 형식으로 AI Gateway에 전송합니다. 애플리케이션을 위한 Datadog 자격 증명을 생성, 저장 또는 교체할 필요가 없습니다.

### AWS 역할과 서비스 계정 매핑{#map-the-aws-role-to-a-service-account}

1. [AWS 통합][applications-23]을 사용하여 애플리케이션의 AWS 계정을 Datadog에 연결합니다.
2. 애플리케이션용 [서비스 계정을 생성][applications-24]하고 `ai_gateway_usage` 권한이 있는 역할을 부여합니다. 각 애플리케이션에 서비스 계정을 사용하면 사용량이 어느 애플리케이션에서 발생했는지 파악하고, 각 애플리케이션에 고유한 [모델 액세스][applications-25]와 [예산][applications-4]을 부여할 수 있습니다.
3. 애플리케이션 환경에서 해당 assumed-role ARN을 찾습니다.

   ```shell
   aws sts get-caller-identity --query Arn --output text
   ```

   ARN은 `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/<SESSION_NAME>` 형식을 가집니다. IAM 역할 ARN(`arn:aws:iam::<ACCOUNT_ID>:role/<ROLE_NAME>`)이 아닌 이 assumed-role ARN을 사용합니다.
4. **Organization Settings > Workload Identity Federation > Identity Mappings**로 이동하여 **New Mapping**을 클릭합니다. **AWS**를 선택하고 소스 패턴으로 `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/*` 값을 입력한 다음, 대상 ID로 서비스 계정을 선택합니다. `*` 패턴은 Amazon ECS 및 Amazon EKS가 생성하는 모든 세션 이름과 일치합니다.
5. **Workload Identity Federation** 페이지에서 조직 UUID를 복사합니다.

매핑을 생성하려면 `workload_identity_federation_write` 권한이 필요합니다. 전체 설정은 [Workload Identity Federation][applications-22]을 참조하세요.

### 애플리케이션에서 토큰 가져오기 {#get-a-token-in-your-application}

Python 및 Go용 Datadog API 클라이언트가 토큰 교환을 수행합니다. 애플리케이션의 AWS 역할에는 추가 AWS 권한이 필요하지 않습니다. 각 예제는 토큰이 만료되기 직전까지 토큰을 재사용하고 그 후에 새 토큰을 요청합니다.

{{< tabs >}}
{{% tab "Python" %}}

패키지를 설치합니다.

```shell
python -m pip install datadog-api-client boto3 openai anthropic
```

다음 내용을 `datadog_wif.py` 파일로 저장합니다. Datadog API 클라이언트는 환경 변수에서만 AWS 자격 증명을 읽습니다. `BotoAWSAuth`를 사용하면 boto3가 찾은 자격 증명(EC2 인스턴스 프로필, Amazon ECS 작업 역할, Amazon EKS 서비스 계정 역할 포함)이 대신 전달됩니다.

```python
import threading
from datetime import datetime, timedelta

import boto3
from datadog_api_client import Configuration
from datadog_api_client.aws import PROVIDER_AWS, AWSAuth, AWSCredentials
from datadog_api_client.delegated_auth import DelegatedTokenConfig


class BotoAWSAuth(AWSAuth):
    """Signs the token exchange with the AWS credentials that boto3 finds."""

    def __init__(self, session=None, aws_region=None):
        super().__init__(aws_region=aws_region)
        self._session = session or boto3.Session()

    def get_credentials(self) -> AWSCredentials:
        creds = self._session.get_credentials().get_frozen_credentials()
        return AWSCredentials(creds.access_key, creds.secret_key, creds.token)


class DatadogToken:
    """Holds a short-lived Datadog token and refreshes it before it expires."""

    def __init__(self, org_uuid: str, site: str, refresh_margin=timedelta(minutes=2)):
        self._api_config = Configuration(host=f"https://api.{site}")
        self._auth = BotoAWSAuth()
        self._config = DelegatedTokenConfig(org_uuid, PROVIDER_AWS, self._auth)
        self._margin = refresh_margin
        self._creds = None
        self._lock = threading.Lock()

    def get(self) -> str:
        with self._lock:
            if self._creds is None or datetime.now() >= self._creds.expiration - self._margin:
                self._creds = self._auth.authenticate(self._config, self._api_config)
            return self._creds.delegated_token
```

`with_options`을 사용하여 각 요청에 현재 토큰을 전달합니다. OpenAI Python SDK 사용 시:

```python
import os

from openai import OpenAI

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = OpenAI(
    api_key="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai/v1",
)

response = client.with_options(api_key=token.get()).responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

Anthropic Python SDK 사용 시:

```python
import os

from anthropic import Anthropic

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = Anthropic(
    auth_token="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai",
)

message = client.with_options(auth_token=token.get()).messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

{{% /tab %}}
{{% tab "Go" %}}

모듈을 추가합니다.

```shell
go get github.com/DataDog/datadog-api-client-go/v2 github.com/aws/aws-sdk-go-v2/config
```

Datadog API 클라이언트는 요청 컨텍스트에서 AWS 자격 증명을 읽습니다. `DatadogToken` 사용 시 AWS SDK가 찾은 자격 증명(EC2 인스턴스 프로필, Amazon ECS 작업 역할, Amazon EKS 서비스 계정 역할 포함)이 전달됩니다.

```go
package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"sync"
	"time"

	datadog "github.com/DataDog/datadog-api-client-go/v2/api/datadog"
	"github.com/aws/aws-sdk-go-v2/config"
)

// DatadogToken holds a short-lived Datadog token and refreshes it before it expires.
type DatadogToken struct {
	Site    string
	OrgUUID string

	mu      sync.Mutex
	token   string
	expires time.Time
}

func (t *DatadogToken) Get(ctx context.Context) (string, error) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.token != "" && time.Until(t.expires) > 2*time.Minute {
		return t.token, nil
	}
	awsCfg, err := config.LoadDefaultConfig(ctx)
	if err != nil {
		return "", err
	}
	creds, err := awsCfg.Credentials.Retrieve(ctx)
	if err != nil {
		return "", err
	}
	ctx = context.WithValue(ctx, datadog.ContextServerVariables, map[string]string{"site": t.Site})
	ctx = context.WithValue(ctx, datadog.ContextAWSVariables, map[string]string{
		datadog.AWSAccessKeyIdName:     creds.AccessKeyID,
		datadog.AWSSecretAccessKeyName: creds.SecretAccessKey,
		datadog.AWSSessionTokenName:    creds.SessionToken,
	})
	cfg := &datadog.DelegatedTokenConfig{
		OrgUUID:      t.OrgUUID,
		Provider:     datadog.ProviderAWS,
		ProviderAuth: &datadog.AWSAuth{},
	}
	res, err := cfg.ProviderAuth.Authenticate(ctx, cfg)
	if err != nil {
		return "", err
	}
	t.token, t.expires = res.DelegatedToken, res.Expiration
	return t.token, nil
}

func main() {
	ctx := context.Background()
	site := os.Getenv("DD_SITE")
	token := &DatadogToken{Site: site, OrgUUID: os.Getenv("DD_ORG_UUID")}

	bearer, err := token.Get(ctx)
	if err != nil {
		fmt.Fprintln(os.Stderr, "get Datadog token:", err)
		os.Exit(1)
	}

	body, _ := json.Marshal(map[string]any{
		"model": os.Getenv("DD_AI_GATEWAY_MODEL"),
		"input": "Reply with exactly: Gateway connected.",
	})
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost,
		"https://ai-gateway."+site+"/ai/v1/responses", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+bearer)
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		fmt.Fprintln(os.Stderr, "call AI Gateway:", err)
		os.Exit(1)
	}
	defer resp.Body.Close()
	out, _ := io.ReadAll(resp.Body)
	fmt.Println(resp.Status, string(out))
}
```

{{% /tab %}}
{{< /tabs >}}

`DD_SITE`을 Datadog 사이트로 ({{< region-param key="dd_site" code="true" >}}), `DD_ORG_UUID`을 조직 UUID로, `DD_AI_GATEWAY_MODEL`를 모델 식별자로 설정합니다. 그런 다음 AWS 역할이 있는 환경에서 예제를 실행합니다.

토큰 교환이 `401`을 반환하면 애플리케이션 역할과 일치하는 매핑이 없는 것입니다. 소스 패턴이 assumed-role ARN을 사용하는지, AWS 계정이 AWS 통합을 통해 연결되어 있는지 확인합니다. AI Gateway가 `403`을 반환하면 서비스 계정이 `ai_gateway_usage`를 허용하고 모델에 액세스할 수 있는지 확인합니다.

## 애플리케이션에 요청 귀속{#attribute-requests-to-an-application}

기본적으로 AI Gateway 추적은 `datadog-ai-gateway` 애플리케이션 아래에 나타납니다. 애플리케이션 이름을 변경하려면 `x-dd-tag-ml_app: <VALUE>` 요청 헤더를 보냅니다. Agent Observability는 이름을 소문자로 저장하고 공백과 대부분의 기호를 밑줄로 대체하므로 값에는 소문자, 숫자, 하이픈 및 밑줄을 사용합니다.

Agent Observability 추적 컨텍스트를 AI Gateway로 전파하는 애플리케이션은 기본 동작의 예외로, 헤더가 없으면 AI Gateway 스팬에 해당 애플리케이션의 이름이 사용됩니다.

애플리케이션 이름은 캡처된 프롬프트와 응답을 누가 읽을 수 있는지 정의할 수도 있습니다. [캡처된 콘텐츠를 볼 수 있는 사용자 제한](/ai_gateway/security/#restrict-who-can-view-captured-content)을 참조하세요.

Agent Observability에서 [요청을 확인](/ai_gateway/getting_started/#verify-the-request)하세요. 기록된 콘텐츠는 유효한 [데이터 캡처 설정](/ai_gateway/security/#configure-data-capture)에 따라 달라집니다.

## 팀 선택{#select-a-team}

소속된 팀에 요청을 귀속시키려면 클라이언트의 요청 헤더에 `x-ai-gateway-team: <TEAM_SLUG>`을 추가합니다.

- **Trajectory:** Agent를 시작할 때 `--gateway-team <TEAM_SLUG>`을 추가합니다(예: `trajectory claude --gateway-team <TEAM_SLUG>`). Trajectory는 또한 Agent 자체 헤더 설정에서 지정한 팀 및 `x-dd-tag-*` 태그를 유지합니다.
- **Claude Code:** 두 헤더를 별도의 줄에 설정합니다. `export ANTHROPIC_CUSTOM_HEADERS=$'x-dd-tag-ml_app: claude-code\nx-ai-gateway-team: <TEAM_SLUG>'`.
- **Codex:** 공급자의 `http_headers` 맵에 `"x-ai-gateway-team" = "<TEAM_SLUG>"`을 추가합니다.
- **SDK:** `default_headers`에 `"x-ai-gateway-team": "<TEAM_SLUG>"`을 추가합니다.

팀 선택은 [예산][applications-4], [속도 제한][applications-5] 및 [데이터 캡처][applications-6]의 적용 대상 판정에 영향을 미칩니다. 모델 액세스 권한은 부여하지 않습니다.

팀을 선택하지 않으면 요청이 귀하가 직접 속한 모든 팀의 예산 및 속도 제한과 일치하며, 전체 비용이 각 팀에 합산됩니다.

## 애플리케이션 확인 {#verify-your-application}

1. Claude Code 또는 Codex를 직접 시작했든 Trajectory를 통해 시작했든 `Reply with exactly: Gateway connected.`을 보내십시오. SDK 예제에서도 동일한 프롬프트를 보냅니다. 성공적인 응답에서 `Gateway connected.`을(를) 찾으세요.
2. [Agent Observability traces][applications-traces]를 열고 요청이 포함된 시간 범위를 선택하세요.
3. 애플리케이션 이름으로 필터링하세요. 예제에서는 애플리케이션을 `claude-code`, `codex` 또는 `my-application`로 설정합니다.
4. 호출자, 요청을 처리한 모델 및 공급자를 확인하세요. 라우팅 규칙의 경우, 요청을 처리한 대상을 확인하세요.

## 클라이언트 연결 문제 해결 {#troubleshoot-client-connections}

| 증상 | 확인할 사항 |
|---|---|
| Trajectory가 AI Gateway를 통해 Agent를 라우팅하지 않음 | `trajectory plugins ai-gateway status`을 실행합니다. 설정 중에 Agent가 선택되었는지, `trajectory claude` 또는 `trajectory codex`로 시작했는지 확인합니다. |
| Trajectory가 로그인되지 않았다고 보고함 | `trajectory plugins ai-gateway login`을 실행합니다. |
| 다른 이유로 Trajectory 설정 또는 실행 실패 | `trajectory plugins ai-gateway doctor`을 실행하고 결과에 따릅니다. |
| 요청이 HTTP `401` 또는 `403` | 을 반환함 `ai_gateway_usage` 권한을 비롯해 Datadog 사이트, 토큰 및 모델 액세스를 확인합니다. Claude Code의 경우, Datadog 토큰이 베어러 토큰으로 전송되도록 `ANTHROPIC_AUTH_TOKEN`을 사용합니다. |
| 알 수 없는 모델 또는 적격한 대상 없음 | 전체 `<PROVIDER_SLUG>/<MODEL_ID>` 또는 `router/<RULE_SLUG>` 식별자를 사용합니다. 대상의 요청 형식과 호출자의 액세스 권한을 확인합니다. Claude Code의 경우, 기본 모델뿐만 아니라 모델 별칭 변수도 확인합니다. |
| 잘못된 요청 경로 | Claude Code 및 Anthropic SDK에는 `/ai`을 사용하고, Codex 및 OpenAI SDK에는 `/ai/v1`을 사용합니다. 기본 URL에 요청 경로를 추가하지 않습니다. |
| Codex가 `websocket_not_supported` | 을 반환함 `supports_websockets = false`을 선택한 공급자에 설정합니다. |
| Codex가 일반 모델 설정을 사용함 | 모델 카탈로그가 사용 중인 Codex 버전과 호환되는지, 해당 `slug`이 AI Gateway 모델 식별자와 일치하는지 확인합니다. 카탈로그를 변경한 후 Codex를 다시 시작합니다. |
| Claude Code 인증 충돌 | 저장된 Claude 계정 로그인을 지우려면 `/logout`을 실행한 다음 AI Gateway 환경 변수를 사용하여 다시 시작합니다. |
| 클라이언트가 구성된 AI Gateway를 사용하지 않음 | 클라이언트의 활성 설정 및 자격 증명 소스를 확인합니다. 셸에서 내보낸 환경 변수는 해당 셸에서 시작된 프로세스에 적용되며, 데스크톱 앱에는 별도의 환경 구성이 필요할 수 있습니다. |

AI Gateway 오류 코드는 [AI Gateway 문제 해결][applications-7]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[applications-1]: /ai_gateway/getting_started/
[applications-traces]: https://app.datadoghq.com/llm/traces
[applications-4]: /ai_gateway/spend_controls/#set-budgets
[applications-5]: /ai_gateway/spend_controls/#set-rate-limits
[applications-6]: /ai_gateway/security/#configure-data-capture
[applications-7]: /ai_gateway/troubleshooting/
[applications-16]: https://code.claude.com/docs/en/llm-gateway-connect
[applications-17]: https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway
[applications-18]: https://developers.openai.com/api/reference/python
[applications-19]: https://code.claude.com/docs/en/model-config
[applications-20]: https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway
[applications-21]: https://platform.claude.com/docs/en/cli-sdks-libraries/overview
[applications-22]: /account_management/workload_identity_federation/
[applications-23]: /integrations/amazon_web_services/
[applications-24]: /account_management/org_settings/service_accounts/
[applications-25]: /ai_gateway/access_control/
[applications-26]: /integrations/trajectory/
[applications-27]: /integrations/trajectory/#step-2-roll-out-trajectory-with-mdm
[applications-28]: https://developers.openai.com/codex/config-advanced#profiles