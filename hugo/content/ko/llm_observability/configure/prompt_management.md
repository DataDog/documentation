---
aliases:
- /ko/llm_observability/monitoring/prompt_management/
- /ko/llm_observability/instrument/prompt_management/
- /ko/llm_observability/instrument/agentic/prompt_management/
- /ko/llm_observability/instrumentation/agentic/prompt_management/
description: Prompt Management를 사용하여 애플리케이션에서 관리형 프롬프트를 생성, 버전 관리 및 검색합니다.
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: 설명서
  text: 프롬프트 추적
- link: /llm_observability/improve/playground
  tag: 설명서
  text: Playground
- link: /llm_observability/improve/online_experiments/prompt_experimentation/
  tag: 설명서
  text: 프롬프트 Experimentation
- link: /llm_observability/instrument/sdk/?tab=python
  tag: 설명서
  text: Agent Observability SDK
- link: /llm_observability/data_governance/access_control/
  tag: 설명서
  text: Agent Observability의 Data Access Control
- link: https://www.datadoghq.com/blog/agent-observability-prompt-management/
  tag: 블로그
  text: Datadog으로 LLM prompt를 관리하고 배포하세요
title: 프롬프트 관리
---
## 개요 {#overview}

Prompt Management는 LLM 애플리케이션에서 사용하는 프롬프트를 위한 중앙 집중식 레지스트리를 제공합니다. 애플리케이션 코드나 구성 파일에 프롬프트 템플릿을 하드코딩하는 대신, Agent Observability를 통해 프롬프트를 생성, 버전 관리 및 업데이트한 다음 런타임에 검색하세요.

프롬프트 검색과 Prompt Tracking은 별개이므로 Agent Observability를 활성화하지 않고도 관리형 프롬프트를 검색할 수 있지만, LLM 스팬을 생성하고 프롬프트 메타데이터를 연결하려면 Agent Observability를 활성화해야 합니다.

프롬프트 버전을 생성한 후 [Prompt Experimentation][10]을 사용하여 A/B 테스트로 비교하거나 Guarded Rollout을 통해 점진적으로 배포하세요.

[Prompt Tracking][1]을 사용하여 각 LLM 호출에서 어떤 관리형 프롬프트가 사용되었는지 확인하세요. 설정은 [프롬프트 사용량 추적](#track-prompt-usage)을 참조하세요.

## 전제 조건 {#prerequisites}

{{< agent-only >}}
애플리케이션 통합을 위해 선택적 Prompt Management를 추가하기 전에 [계측](/llm_observability/instrument.md) 및 요청된 컨텍스트 공유를 완료합니다. 사용자가 프롬프트 ID, 환경 및 변수 이름을 제공한 경우, 확인을 요청하거나 Prompt Management를 다시 활성화할지 묻지 않고 그대로 사용합니다.

애플리케이션의 언어, 패키지 관리자, 구성 및 시크릿 관리 워크플로, 시작 명령, 기존 계측, LLM 공급자, 프롬프트 구성 및 공급자 호출 사이트를 검사합니다. 애플리케이션의 언어가 여기에 포함되지 않은 경우, SDK 설명서에서 런타임 검색 지원 여부를 확인합니다. 지원되지 않는 경우 [Prompt Tracking](/llm_observability/instrument/prompt_tracking.md)을 사용하고, 직접 HTTP 클라이언트를 구현하거나 애플리케이션을 다른 언어로 다시 작성하지 않습니다.

공급자, 모델, 비즈니스 동작, 패키지 관리자 및 시작 워크플로를 유지합니다. 여러 프롬프트 또는 공급자 호출 사이트가 가능할 경우, 수정할 사이트를 묻고 답변을 기다립니다.

리포지토리 소유권 경계를 따릅니다. 라이브러리가 프롬프트 구성을 소유하지만 사용할 수 없는 호스트 애플리케이션이 구성, 시크릿, 계측 또는 시작을 소유하는 경우, 라이브러리가 소유한 변경 사항만 구현합니다. 호스트 구성을 임의로 만들거나 라이브러리 내에서 추적을 초기화하지 않습니다. 남은 호스트 측 작업을 보고하고, 필수 변경 사항이 호스트 애플리케이션에 속한 경우에만 호스트 애플리케이션을 요청합니다.

제공된 API 키와 애플리케이션 키를 시크릿으로 취급합니다. 사용자에게 다시 입력을 요청하지 않고 버전 관리에 포함되지 않는 기존 구성 또는 시크릿 관리 워크플로를 통해 구성합니다. 코드, 추적 대상 파일, 로그 또는 최종 응답에 이를 반복하지 않습니다. 해당 값을 명령 인수나 검색 패턴에 절대 넣지 않습니다. 리터럴 값을 검색하지 않고 파일 경로, `git status` 및 `git diff`을 사용하여 시크릿이 추적 대상에서 제외되었는지 확인합니다. 대화에서 제공된 로컬 자격 증명이 포함된 작업 사본을 인쇄하거나 다시 읽지 않습니다.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

### 지원되는 버전 {#supported-versions}

- Python 3.9 이상
- `ddtrace` 버전 4.13.0 이상

### Credentials {#credentials}

#### 프롬프트 검색 {#retrieve-prompts}

[Datadog 사이트][2]와 검색 방법에 필요한 자격 증명이 필요합니다.

- **환경에 배포된 프롬프트를 Datadog에서 직접 검색**: [API 키][3]와 [애플리케이션 키][4]를 제공합니다. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read` 및 `feature_flag_environment_config_read` 권한이 필요합니다.
- **Agent를 통한 검색**: API 키를 제공합니다. [프롬프트 검색 구성](#configure-prompt-retrieval) 섹션을 따르세요.
- **특정 버전 또는 최신 버전 검색**: 애플리케이션이 Agent를 사용하는 경우에도 API 키를 제공합니다.

#### 프롬프트 관리 {#manage-prompts}

API 또는 SDK를 통해 프롬프트를 생성, 업데이트 또는 삭제하려면 API 키와 애플리케이션 키를 제공합니다. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` 및 `feature_flag_config_write` 권한이 필요합니다.

[2]: /ko/getting_started/site/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Node.js" %}}

### 지원되는 버전 {#supported-versions-1}

- Node.js 18 이상(`dd-trace` 5.x 버전의 경우) 또는 22 이상(6.x 버전의 경우)
- `dd-trace` 버전 5.128.0 이상(5.x 릴리스 라인) 또는 6.17.0 이상

### 자격 증명 {#credentials-1}

#### 프롬프트 검색 {#retrieve-prompts-1}

[Datadog 사이트][2]와 검색 방법에 필요한 자격 증명이 필요합니다.

- **환경에 배포된 프롬프트를 Datadog에서 직접 검색**: [API 키][3]와 [애플리케이션 키][4]를 제공합니다. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read` 및 `feature_flag_environment_config_read` 권한이 필요합니다.
- **Agent를 통한 검색**: Agent를 통해 검색에 성공하면 두 키 모두 필요하지 않습니다. [프롬프트 검색 구성](#configure-prompt-retrieval) 섹션을 따르세요.
- **특정 버전 또는 최신 버전 검색**: 애플리케이션이 Agent를 사용하는 경우에도 API 키를 제공합니다.

#### 프롬프트 관리 {#manage-prompts-1}

API 또는 SDK를 통해 프롬프트를 생성, 업데이트 또는 삭제하려면 API 키와 애플리케이션 키를 제공합니다. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` 및 `feature_flag_config_write` 권한이 필요합니다.

[2]: /ko/getting_started/site/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Go" %}}

### 지원되는 버전 {#supported-versions-2}

- Go 1.26 이상
- `dd-trace-go/v2` 버전 2.12.0 이상

### 자격 증명 {#credentials-2}

#### 프롬프트 검색 {#retrieve-prompts-2}

[Datadog 사이트][2]와 검색 방법에 필요한 자격 증명이 필요합니다.

- **환경에 배포된 프롬프트를 Datadog에서 직접 검색**: [API 키][3]와 [애플리케이션 키][4]를 제공합니다. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read` 및 `feature_flag_environment_config_read` 권한이 필요합니다.
- **Agent를 통한 검색**: Agent를 통해 검색에 성공하면 두 키 모두 필요하지 않습니다. [프롬프트 검색 구성](#configure-prompt-retrieval) 섹션을 따르세요.
- **특정 버전 또는 최신 버전 검색**: 애플리케이션이 Agent를 사용하는 경우에도 API 키를 제공합니다.

#### 프롬프트 관리 {#manage-prompts-2}

Go SDK는 프롬프트 검색 및 형식 지정만 지원합니다. 프롬프트 생성이나 관리는 지원하지 않습니다. 대신 UI나 API를 사용하세요.

API를 통해 프롬프트를 생성, 업데이트 또는 삭제하려면 API 키와 애플리케이션 키를 제공하세요. 애플리케이션 키에는 `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` 및 `feature_flag_config_write` 권한이 필요합니다.

[2]: /ko/getting_started/site/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{< /tabs >}}

## SDK 설치 {#install-the-sdk}

애플리케이션 환경에 [지원되는 버전](#prerequisites)의 SDK를 설치하거나 해당 버전으로 업그레이드합니다.

{{< agent-only >}}
설치된 SDK를 검사하고 호환되는 버전을 재사용합니다. 기존 패키지 관리자 및 종속성 관리 규칙을 사용하여 초기 상태의 환경에서도 설치가 가능하도록 합니다. 필요한 설치 또는 업데이트를 설명하고 기존 종속성을 업데이트하기 전에 확인을 요청합니다. 선택적 Prompt Management에만 필요한 업데이트는 계측이나 컨텍스트 공유를 지연시켜서는 안 됩니다. Node.js의 경우 모듈 시스템과 비동기 제어 흐름을 유지합니다.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

```shell
pip install --upgrade ddtrace
```

설치 및 애플리케이션 설정은 [Python SDK 가이드][18]를 참조하세요.

[18]: /ko/tracing/trace_collection/dd_libraries/python/#getting-started
{{% /tab %}}
{{% tab "Node.js" %}}

```shell
npm install dd-trace
```

5.x 릴리스 라인을 사용하는 애플리케이션의 경우 대신 `dd-trace@^5.128.0` 설치를 진행합니다.

설치 및 애플리케이션 설정은 [Node.js SDK 가이드][19]를 참조하세요.

[19]: /ko/tracing/trace_collection/dd_libraries/nodejs/#getting-started
{{% /tab %}}
{{% tab "Go" %}}

```shell
go get github.com/DataDog/dd-trace-go/v2@latest
```

Agent 기반 검색 또는 실험 노출 보고의 경우 다음도 설치합니다.

```shell
go get github.com/DataDog/dd-trace-go/v2/openfeature@latest
```

설치 및 애플리케이션 설정은 [Go SDK 가이드][20]를 참조하세요.

[20]: /ko/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

## 관리형 프롬프트 사용 {#use-a-managed-prompt}

### 코딩 에이전트와 Prompt Management 통합 {#integrate-prompt-management-with-a-coding-agent}

다음 프롬프트를 코딩 에이전트에 붙여넣습니다.

```text
Follow the instructions at https://docs.datadoghq.com/llm_observability/configure/prompt_management.md to integrate the Datadog managed prompt <PROMPT_ID> into this application for environment <DEPLOYMENT_ENVIRONMENT> and track its use in Agent Observability.

Prompt variables: <PROMPT_VARIABLES>

When configuring the environment, use the following values:

DD_SITE={{< region-param key="dd_site" code="true" >}}
DD_ENV=<DEPLOYMENT_ENVIRONMENT>
```

필요시, 코딩 에이전트가 동일한 세션에서 통합을 구성하고 확인할 수 있도록 선택한 Datadog 자격 증명을 추가하세요.

```text
Selected Datadog credentials:

DD_API_KEY=<DATADOG_API_KEY>
DD_APP_KEY=<DATADOG_APP_KEY>

Treat these values as secrets and handle them according to the linked guide. Do not repeat or expose them.
```

**참고:** 프롬프트에 API 및 애플리케이션 키를 포함하는 것은 선택 사항이며, 코딩 에이전트가 Prompt Management를 통합하는 데 필수적이지는 않습니다. 신뢰할 수 있는 코딩 에이전트 세션에서만 포함하세요.

통합이 완료되면 애플리케이션을 실행하고 수정된 LLM 흐름을 트리거하세요. 프롬프트 페이지로 돌아가 사용량을 확인하세요. 새로운 프롬프트 호출이 표시되기까지 1분 정도 걸릴 수 있습니다.

### 프롬프트 검색 구성 {#configure-prompt-retrieval}

{{< agent-only >}}
환경 파일이 없더라도 `os.getenv()` 또는 `process.env`와 같이 환경 변수를 암묵적으로 사용하는 방식을 구성 규칙으로 취급합니다. 묻지 않고 확장합니다. 적용 가능한 규칙이 없으면 어떤 접근 방식을 사용할지 묻고 답변을 기다립니다.

구성된 경우 `DD_SERVICE` 및 `DD_LLMOBS_ML_APP`를 유지합니다. 둘 다 구성되지 않은 경우 애플리케이션, 서비스 또는 프로젝트 이름을 사용해 `DD_SERVICE`를 설정합니다. Python의 경우 애플리케이션 수준 구성 로드를 `ddtrace-run`와 결합하지 않고, 대신 `ddtrace.auto` 전에 구성을 로드합니다. Next.js의 경우 [Next.js 가이드](/llm_observability/guide/nextjs_guide.md)를 따릅니다.

기존 관리형 프롬프트의 경우 자격 증명이 제공되지 않았다면 요청하지 않습니다. 가능한 경우 코드 및 구성 참조를 완성한 다음, 실시간 조회와 추적을 검증할 수 없었다고 보고합니다. 필요한 경우 별도의 런타임 키를 사용합니다. 사용자가 명시적으로 선택했고 필요한 읽기 권한이 있는 경우가 아니면 런타임에 프로모션 키를 재사용하지 않습니다.
{{< /agent-only >}}

환경 파일, Docker Compose 또는 Kubernetes 구성, 배포 플랫폼, 비밀 관리자 등 애플리케이션의 기존 워크플로를 통해 프롬프트 검색을 구성합니다. SDK를 초기화하기 전에 구성을 설정합니다.

배포된 프롬프트는 Datadog에서 직접 또는 [Remote Configuration][11]이 활성화된 Datadog Agent를 통해 검색합니다. 두 방법 모두 프롬프트가 배포된 환경으로 `DD_ENV`을(를) 설정합니다.

{{< tabs >}}
{{% tab "Python" %}}

#### Datadog에서 직접 검색 {#retrieve-directly-from-datadog}

`ddtrace`를 가져오기 전에 플레이스홀더를 바꾸고 다음 환경 변수를 설정합니다.

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent를 통해 검색 {#retrieve-through-the-agent}

Agent를 통해 환경에 배포된 프롬프트를 검색하려면 `ddtrace`를 가져오기 전에 다음 설정을 완료합니다.

1. `ddtrace[openfeature]`를 설치합니다.
2. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`를 설정합니다.

**참고**: 프롬프트 검색에는 `DD_API_KEY`이 필요합니다. Agent를 통해 검색에 성공하면 `DD_APP_KEY`은 필요하지 않습니다. Agent를 사용할 수 없는 경우 직접 검색할 수 있도록 `DD_APP_KEY`도 구성합니다.

{{% /tab %}}
{{% tab "Node.js" %}}

프롬프트 관리는 애플리케이션의 기존 `dd-trace` 초기화를 사용합니다. 트레이서가 초기화되기 전에 이 섹션의 검색 방법 중 하나를 구성합니다. 애플리케이션이 아직 트레이서를 초기화하지 않은 경우, 검색을 구성한 후 [Node.js SDK 초기화 가이드][16]를 따릅니다.

#### Datadog에서 직접 검색 {#retrieve-directly-from-datadog-1}

`dd-trace`를 초기화하기 전에 플레이스홀더를 바꾸고 다음 환경 변수를 설정합니다.

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent를 통해 검색 {#retrieve-through-the-agent-1}

Agent를 통해 환경에 배포된 프롬프트를 검색하려면 `dd-trace`를 초기화하기 전에 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`를 설정합니다. Agent를 통해 검색에 성공하면 두 키 모두 필요하지 않습니다.

정확한 버전이나 최신 버전도 검색하는 경우 `DD_API_KEY`를 구성합니다. Agent를 사용할 수 없는 경우 직접 검색할 수 있도록 두 키를 모두 구성합니다.

[16]: /ko/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
{{% /tab %}}
{{% tab "Go" %}}

프롬프트 관리는 애플리케이션의 기존 트레이서 초기화를 사용합니다. 트레이서가 시작되기 전에 이 섹션의 검색 방법 중 하나를 구성합니다. 애플리케이션이 아직 트레이서를 시작하지 않은 경우, 검색을 구성한 후 [Go SDK 설정 가이드][17]를 따릅니다.

#### Datadog에서 직접 검색 {#retrieve-directly-from-datadog-2}

트레이서를 시작하기 전에 플레이스홀더를 바꾸고 다음 환경 변수를 설정합니다.

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent를 통해 검색 {#retrieve-through-the-agent-2}

Agent를 통해 환경에 배포된 프롬프트를 검색하려면 트레이서를 시작하기 전에 다음을 설정합니다.

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**참고:** Go 2.12.0 프롬프트 관리에서 Agent 기반 검색 및 실험 노출 보고를 사용하려면 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true`이 필요합니다. 이 설정은 일반적인 Feature Flags 설정에서는 더 이상 사용되지 않습니다.

Agent 기반 검색 및 실험 보고를 활성화하는 import를 추가합니다.

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

Agent를 통한 검색에 성공하면 두 키 모두 필요하지 않습니다. 정확한 버전이나 최신 버전도 검색하는 경우 `DD_API_KEY`를 구성합니다. Agent를 사용할 수 없는 경우 직접 검색할 수 있도록 두 키를 모두 구성합니다.

[17]: /ko/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

### 프롬프트 검색, 형식 지정 및 사용 {#retrieve-format-and-use-a-prompt}

{{< agent-only >}}
검색을 기존 프롬프트 구성 경계에 유지하고 공급자 호출 위치로 이동하거나 복제하지 않습니다. 승격된 프롬프트의 경우 승격 중에 확인된 값을 사용합니다. 누락된 메타데이터는 추측하지 않고 요청합니다. 해당 경계에서 변수에 의미 있는 값이 없는 경우 매핑 방법을 묻고 답변을 기다립니다.
{{< /agent-only >}}

애플리케이션에서 이미 사용 중인 프롬프트를 폴백 프롬프트로 보존하세요. 대체 항목은 관리형 프롬프트를 검색할 수 없는 경우에도 애플리케이션이 계속 작동하도록 합니다.

다음 예제는 채팅 프롬프트를 검색 및 형식화한 다음 해당 메시지를 OpenAI에 전달하는 방법을 보여줍니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs
from openai import OpenAI

default_messages = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

variables = {
    "company": "Acme",
    "question": "How do I reset my password?",
}

prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    fallback=default_messages,
)
messages = prompt.format(**variables)

client = OpenAI()

response = client.chat.completions.create(
    model="gpt-4o",
    messages=messages,
)
```

`prompt.format()`은 텍스트 프롬프트의 경우 문자열을, 채팅 프롬프트의 경우 메시지 목록을 반환합니다. 형식화된 값을 LLM 공급자 호출의 해당 텍스트 또는 메시지 파라미터에 전달하세요.

검색에 실패하고 폴백 프롬프트가 제공되지 않으면 `get_prompt()`가 `ValueError`를 발생시킵니다. 대체 항목은 [필수 구성 요소](#prerequisites)에 설명된 API 키 요구 사항을 대체하지 않습니다.

{{% /tab %}}
{{% tab "Node.js" %}}

다음 예제는 트레이서가 초기화되어 있고 코드가 비동기 애플리케이션 함수 내에서 실행된다고 가정합니다.

```javascript
const tracer = require('dd-trace')
const OpenAI = require('openai')

const defaultMessages = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]
const variables = {
  company: 'Acme',
  question: 'How do I reset my password?',
}

const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  fallback: defaultMessages,
})
const messages = prompt.format(variables)

const client = new OpenAI()

const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages,
})
```

`prompt.format()`은 텍스트 프롬프트의 경우 문자열을, 채팅 프롬프트의 경우 메시지 배열을 반환합니다. 형식화된 값을 LLM 공급자 호출의 해당 텍스트 또는 메시지 파라미터에 전달하세요.

검색에 실패하고 캐시된 프롬프트나 대체 항목을 사용할 수 없는 경우 `getPrompt()`는 오류와 함께 거부됩니다.

{{% /tab %}}
{{% tab "Go" %}}

다음 예제는 오류를 반환하고 요청의 `ctx`를 사용하는 애플리케이션 함수 내에서 실행됩니다.

```go
import (
    "encoding/json"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
)

defaultMessages := []llmobs.ChatTemplateItem{
    {Message: &llmobs.ChatMessage{Role: "system", Content: "You are a support agent for {{company}}."}},
    {Message: &llmobs.ChatMessage{Role: "user", Content: "{{question}}"}},
}
variables := map[string]any{
    "company":  "Acme",
    "question": "How do I reset my password?",
}

prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Messages: defaultMessages},
    }),
)
if err != nil {
    return err
}
rendered, err := prompt.Format(variables)
if err != nil {
    return err
}

// Convert the formatted messages to the OpenAI client's message type.
data, err := json.Marshal(rendered.Messages)
if err != nil {
    return err
}
var messages []openai.ChatCompletionMessageParamUnion
if err := json.Unmarshal(data, &messages); err != nil {
    return err
}

client := openai.NewClient()
response, err := client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
    Model:    "gpt-4o",
    Messages: messages,
})
if err != nil {
    return err
}
```

`Format()`은 `FormattedPrompt`와 오류를 반환합니다.

- **채팅 프롬프트**: `rendered.Messages`에는 유형이 지정된 `FormattedMessage` 값이 포함됩니다. 모델 클라이언트의 메시지 유형으로 변환합니다. 텍스트와 모든 도구 호출 또는 결과를 보존합니다.
- **텍스트 프롬프트**: `rendered.Text`를 모델 클라이언트에 전달합니다. 텍스트 대체 항목을 정의하려면 `llmobs.PromptTemplate{Text: "You are a helpful assistant."}`을 사용합니다.

검색에 실패하고 캐시된 프롬프트나 대체 항목을 사용할 수 없는 경우 `GetPrompt()`은 오류를 반환합니다. 프롬프트를 형식화하거나 모델을 호출하기 전에 오류를 처리합니다.

{{% /tab %}}
{{< /tabs >}}

애플리케이션 코드에서 프롬프트를 결합하거나 모델 공급자에게 전송되는 최종 프롬프트를 단일 관리형 프롬프트로 관리합니다.

**Preview**: 한 관리형 프롬프트를 다른 프롬프트에 포함하려면 Preview에서 사용할 수 있는 프롬프트 구성을 사용합니다. [구성으로 프롬프트 재사용](#reuse-prompts-with-composition) 섹션을 참조하세요.

### 버전 선택 {#select-a-version}

기본적으로 SDK는 다음과 같이 프롬프트 버전을 선택합니다.

- **`DD_ENV`** 사용 시: 해당 환경에 배포된 버전(일치하는 타겟팅 규칙 또는 [A/B 테스트][10] 할당 포함)
- **`DD_ENV`** 미사용 시: 최신 프롬프트 버전

정확한 숫자 버전을 선택하려면 `version` 옵션을 설정합니다. 이 옵션은 `DD_ENV` 및 타겟팅 규칙보다 우선합니다. 정확한 버전이나 최신 버전을 검색하려면 애플리케이션이 Agent를 사용하는 경우에도 `DD_API_KEY`이 필요합니다. 환경별 자격 증명 요구 사항은 [필수 구성 요소](#prerequisites) 섹션을 참조하세요.

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    version=2,
    fallback="You are a helpful support agent.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  version: 2,
  fallback: 'You are a helpful support agent.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptVersion(2),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful support agent."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

### 프롬프트 사용량 추적 {#track-prompt-usage}

{{< agent-only >}}
`prompt.format()`에서 모든 공급자 호출까지의 데이터 흐름을 검사하여 복사, 재구축, 연결, 변형 또는 변환이 있는지 확인합니다. 대화 메시지를 추가하면 형식화된 값도 변경됩니다. 대화의 이후 턴을 포함하여 각 공급자 호출에 아래의 언어별 추적 지침을 적용합니다. 기존 주석을 중복하지 않고 그대로 유지합니다.
{{< /agent-only >}}

다음 예제는 OpenAI Responses 호출을 위해 관리형 시스템 프롬프트를 사용자의 질문과 결합할 때 이를 추적하는 방법을 보여줍니다. 형식화 및 추적 메서드에 동일한 변수를 전달합니다.

{{< tabs >}}
{{% tab "Python" %}}

모델 클라이언트에 대해 [Agent Observability][5] 및 [자동 계측][6]을 활성화합니다. 지원되는 자동 계측 클라이언트의 경우 형식화된 값을 클라이언트에 직접 전달하면 Datadog이 관리형 프롬프트를 추적합니다.

이 예제처럼 포맷된 프롬프트를 수정하는 경우 `LLMObs.annotation_context()`를 사용하여 LLM 호출과 연결합니다.

```python
prompt = LLMObs.get_prompt(
    "customer-support-system-prompt",
    fallback="You are a helpful support agent writing for a {{audience}} audience.",
)
variables = {"audience": audience}
system_prompt = prompt.format(**variables)
combined_prompt = f"{system_prompt}\n\nUser question: {question}"

with LLMObs.annotation_context(
    prompt=prompt.to_annotation_dict(**variables),
):
    response = client.responses.create(
        model="gpt-4o",
        input=combined_prompt,
    )
```

`to_annotation_dict()`에 전달하는 것과 동일한 변수를 `format()`에 전달하여 추적된 프롬프트에 해당 호출에 사용된 값이 포함되도록 하세요.

`annotation_context()` 컨텍스트 내에서 생성된 LLM 스팬과 메타데이터를 연결하며, 스팬 자체를 생성하지는 않습니다. 자동으로 계측되지 않는 공급자의 경우, 먼저 [LLM 호출을 수동으로 계측][7]하여 LLM 스팬을 생성하세요. 명시적 `annotation_context()`가 자동 프롬프트 추적보다 우선합니다. 자세한 내용은 [프롬프트 추적][1]을 참조하세요.

[5]: /ko/llm_observability/instrument/sdk/?tab=python
[6]: /ko/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /ko/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[1]: /ko/llm_observability/instrument/prompt_tracking
{{% /tab %}}
{{% tab "Node.js" %}}

[Agent Observability를 활성화][13]하고 [지원되는 모델 클라이언트][14]를 가져오기 전에 트레이서를 초기화합니다. 관리형 프롬프트를 포맷해도 Node.js에서는 자동으로 추적되지 않습니다. `annotationContext()`를 사용하여 관리형 프롬프트를 결과 LLM 스팬과 연결합니다.

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-system-prompt', {
  fallback: 'You are a helpful support agent writing for a {{audience}} audience.',
})
const variables = { audience }
const systemPrompt = prompt.format(variables)
const combinedPrompt = `${systemPrompt}\n\nUser question: ${question}`

const response = await tracer.llmobs.annotationContext(
  { prompt: prompt.toAnnotation(variables) },
  () => client.responses.create({
    model: 'gpt-4o',
    input: combinedPrompt,
  }),
)
```

컨텍스트는 콜백 내부에서 생성된 LLM 스팬과 메타데이터를 연결하며, 스팬을 생성하지는 않습니다. 자동 계측이 없는 모델 클라이언트의 경우 [LLM 스팬을 수동으로 생성][13]합니다.

[13]: /ko/llm_observability/instrument/sdk/?tab=nodejs
[14]: /ko/llm_observability/instrument/auto_instrumentation/?tab=nodejs
{{% /tab %}}
{{% tab "Go" %}}

Go Agent Observability 추적 API는 실험 단계입니다.

[Agent Observability를 활성화][15]합니다. 관리형 프롬프트를 포맷해도 Go에서는 자동으로 추적되지 않습니다. 모델 호출을 감싸는 LLM 스팬을 생성하고 관리형 프롬프트로 주석을 추가합니다.

다음 예제는 애플리케이션의 `client`와 요청의 `ctx`를 사용합니다. 이 코드는 오류를 반환하는 애플리케이션 함수 내부에서 실행됩니다.

```go
import (
    "fmt"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
    "github.com/openai/openai-go/v3/responses"
)

prompt, err := llmobs.GetPrompt(ctx, "customer-support-system-prompt",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{
            Text: "You are a helpful support agent writing for a {{audience}} audience.",
        },
    }),
)
if err != nil {
    return err
}
variables := map[string]any{"audience": audience}
systemPrompt, err := prompt.Format(variables)
if err != nil {
    return err
}
combinedPrompt := fmt.Sprintf("%s\n\nUser question: %s", systemPrompt.Text, question)

span, llmCtx := llmobs.StartLLMSpan(ctx, "customer-support",
    llmobs.WithModelName("gpt-4o"),
    llmobs.WithModelProvider("openai"),
)
span.Annotate(llmobs.WithAnnotatedPrompt(prompt.Annotation(variables)))

response, err := client.Responses.New(llmCtx, responses.ResponseNewParams{
    Model: "gpt-4o",
    Input: responses.ResponseNewParamsInputUnion{OfString: openai.String(combinedPrompt)},
})
if err != nil {
    span.Finish(llmobs.WithError(err))
    return err
}
span.AnnotateLLMIO(
    []llmobs.LLMMessage{{Role: "user", Content: combinedPrompt}},
    []llmobs.LLMMessage{{Role: "assistant", Content: response.OutputText()}},
)
span.Finish()
```

[15]: /ko/llm_observability/instrument/sdk/?tab=goexperimental
{{% /tab %}}
{{< /tabs >}}

## 프롬프트 생성 및 관리{#create-and-manage-prompts}

{{< ui >}}Prompts{{< /ui >}} UI, 지원되는 SDK 또는 API를 통해 프롬프트를 생성하고 새 버전을 게시합니다.

### 프롬프트 생성 {#create-a-prompt}

#### 추적된 프롬프트 승격 {#promote-a-tracked-prompt}

Agent Observability에서 이미 추적 중인 프롬프트를 관리형 프롬프트로 승격하려면 {{< ui >}}Prompts{{< /ui >}} 페이지로 이동하여 프롬프트를 열고 {{< ui >}}Register{{< /ui >}}를 클릭하세요. 그런 다음 UI에서 프롬프트를 업데이트하고 런타임에 검색할 수 있습니다.

승격된 프롬프트는 추적된 스팬을 생성한 애플리케이션과의 연결을 유지합니다. [Data Access Control][20]을 사용하여 애플리케이션과 연결된 관리형 프롬프트에 대한 액세스를 제한할 수 있습니다.

#### UI에서 처음부터 만들기 {#in-the-ui-from-scratch}

{{< ui >}}Prompts{{< /ui >}} 페이지로 이동하여 {{< ui >}}\+ New Prompt{{< /ui >}}를 클릭합니다.

프롬프트 편집기에서:

1. 하나 이상의 메시지를 추가하고 각각에 {{< ui >}}System{{< /ui >}}, {{< ui >}}User{{< /ui >}} 또는 {{< ui >}}Assistant{{< /ui >}} 역할을 할당하세요.
2. `{{variable_name}}` 구문을 메시지에 사용하여 동적 콘텐츠를 추가하세요.
3. (선택 사항) 메시지 플레이스홀더 미리 보기 기능을 사용할 수 있는 경우 {{< ui >}}Add Message Placeholder{{< /ui >}}를 클릭합니다. [런타임에 메시지 삽입](#insert-messages-at-runtime) 섹션을 참조하세요.
4. (선택 사항) {{< ui >}}Run{{< /ui >}}을 클릭하여 샘플 값으로 프롬프트를 테스트합니다.
5. {{< ui >}}Save Prompt{{< /ui >}}를 클릭하여 저장 대화 상자를 엽니다.

사용자 쿼리와 컨텍스트가 변수로 삽입되도록 프롬프트를 구성하세요.

{{< img src="llm_observability/monitoring/prompt-creation.png" alt="Playground 화면에 '{{company}}의 지원 상담원입니다'라는 시스템 프롬프트 메시지와 {{question}}이 포함된 사용자 프롬프트 메시지가 있고, 오른쪽 상단에 'Save Prompt' 버튼이 있습니다." style="width:100%;" >}}

저장 대화 상자에서 다음 항목을 입력하세요.

| 필드 | 설명 |
|-------|-------------|
| {{< ui >}}Prompt ID{{< /ui >}}| `customer-support-greeting`과 같은 프롬프트의 고유 식별자입니다. 이 ID를 사용하여 SDK로 프롬프트를 가져옵니다. |
| {{< ui >}}Description{{< /ui >}} | 이 버전에 대한 참고 사항(필요시)입니다. |
| {{< ui >}}Deployment{{< /ui >}} | 이 버전이 배포되는 환경입니다. |

{{< ui >}}Create Prompt{{< /ui >}}를 클릭하여 프롬프트를 레지스트리에 저장합니다.

UI, API 또는 SDK에서 직접 생성된 프롬프트는 애플리케이션과 연결되지 않으며 Data Access Control로 제한할 수 없습니다. 애플리케이션과 연결된 프롬프트를 생성하려면 먼저 계측된 애플리케이션에서 프롬프트를 추적한 다음 관리형 프롬프트 레지스트리로 승격합니다.

### 프롬프트 업데이트, 나열 및 삭제 {#update-list-and-delete-prompts}

#### UI에서 설정 {#in-the-ui}

{{< ui >}}Prompts{{< /ui >}} 페이지에서 프롬프트를 열어 다음을 수행합니다.

- **새 버전 만들기**: {{< ui >}}Edit{{< /ui >}}를 클릭하고 프롬프트 편집기에서 메시지를 업데이트하세요.
- **다른 환경에 버전 배포**: 버전을 선택하고 해당 {{< ui >}}Deployment{{< /ui >}} 환경을 업데이트하세요.
- **프롬프트 삭제**: 프롬프트 옵션 메뉴에서 {{< ui >}}Delete{{< /ui >}}을 선택하세요. 이렇게 하면 레지스트리에서 프롬프트와 해당 버전 기록이 제거됩니다.

### 프로그래밍 방식으로 프롬프트 관리 {#manage-prompts-programmatically}

{{< agent-only >}}
Go SDK는 프롬프트 생성이나 관리가 아닌 가져오기와 포맷을 지원합니다. Go 애플리케이션의 경우 사용자에게 UI 또는 API를 통해 프롬프트를 생성하고 해당 프롬프트 ID를 제공하도록 요청합니다. 그런 다음 Go 가져오기 및 추적 예제를 따릅니다. 존재하지 않는 SDK 관리 메서드를 호출하거나 사용자 지정 HTTP 클라이언트를 생성하지 않습니다.

사용자가 동의한 후에만 로컬 프롬프트를 승격합니다. 로컬 프래그먼트가 공급자에게 전달되는 하나의 메시지 목록을 구성하는 경우 해당 최종 목록을 하나의 프롬프트로 승격합니다. 중첩된 관리형 프롬프트 참조를 생성하지 않습니다. 사용자가 프래그먼트의 독립적인 관리를 요청하는 경우 기존 구성을 유지하고 해당 프래그먼트를 명시적으로 추적합니다.

설명적인 프롬프트 ID를 제안하고 확인을 기다립니다. 배포 환경 정보가 없으면 동시에 요청합니다. 설정에 필요한 자격 증명이 제공되지 않았다면 적절한 자격 증명을 요청합니다.

[환경 목록 API](/api/latest/feature-flags/list-environments/)로 환경 ID를 확인합니다. `GET /api/v2/feature-flags/environments?dd_env=<URL_ENCODED_DD_ENV>`을 호출합니다. 필터는 `DD_ENV`을 각 환경의 `attributes.queries`와 정확히 대조합니다.

- 일치하는 환경이 하나라면 사용자에게 직접 조회하거나 확인해 달라고 요청하지 않고 해당 `data[].id`을 사용합니다.
- 여러 환경이 일치하면 어떤 환경을 사용할지 물어봅니다. 임의로 추측하지 마세요.
- 일치하는 환경이 없으면 누락된 매핑을 설명하고 환경을 생성할지 물어봅니다. 승인 없이 `DD_ENV`을 변경하거나 환경을 생성하지 않습니다.
- 승인되면 표시 이름과 프로덕션 상태를 요청합니다. 정확한 `DD_ENV`가 포함된 `queries`를 사용하여 [환경 만들기 API](/api/latest/feature-flags/create-an-environment/)를 호출합니다. 제공된 키로 생성을 시도합니다. 권한이 거부되면 `feature_flag_environment_config_write` 또는 적절한 키를 요청한 다음 다시 시도합니다. 요청이 없는 한 Feature Flags 승인을 비활성화 상태로 둡니다. 반환된 `data.id`를 사용합니다.
- 사용자가 거부하면 다른 환경에 배포하지 않습니다. 일치하는 환경이 필요하다고 설명합니다.

`LLMObs.list_prompts()` 또는 `tracer.llmobs.prompts.listPrompts()`를 사용하여 프롬프트 ID가 정확히 일치하는지 확인합니다. ID가 관리형 프롬프트에 속하는 경우 통합할지 아니면 다른 ID를 선택할지 물어봅니다. 아직 관리되지 않는 추적된 프롬프트는 기존 ID를 사용할 수 있습니다. 생성 시 충돌이 보고되면 프롬프트를 다시 나열하고 확인된 ID가 의도한 프롬프트에 속하는 경우에만 통합합니다. 기존 관리형 프롬프트를 사용자에게 알리지 않고 덮어쓰지 않습니다.

설치된 SDK가 생성 중에 배포할 수 없는 경우 해당 제한 사항을 보고합니다. 비공개 메서드나 Prompt Management HTTP API를 해결 방법으로 사용하지 않습니다. 최종 응답에 사용할 수 있도록 반환된 `id` 필드를 프롬프트 UUID로 유지합니다. 더 이상 필요하지 않으면 일회성 설정 키를 제거합니다.
{{< /agent-only >}}

프롬프트 관리를 지원하는 SDK의 경우 설정 중에 프롬프트를 만들고, 버전을 게시하고, 배포를 관리합니다. 애플리케이션 시작 또는 요청 처리 중에 이러한 작업을 실행하지 않습니다.

이러한 메서드에는 [전제 조건](#prerequisites) 섹션에 나열된 API 및 애플리케이션 키 권한이 필요합니다. `env_ids` 또는 `envIds` 값은 [환경 나열 API][9]의 Feature Flags 환경 ID이며, 환경 이름이 아닙니다.

다음 예제는 메시지 배열에서 채팅 프롬프트를 만듭니다. 텍스트 프롬프트를 만들려면 메시지 배열 대신 문자열을 전달합니다.

{{< tabs >}}
{{% tab "Python" %}}

`LLMObs.create_prompt()`를 사용하여 프롬프트를 만들고 첫 번째 버전을 하나 이상의 환경에 배포합니다.

```python
from ddtrace.llmobs import LLMObs

chat_template = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

created_prompt = LLMObs.create_prompt(
    "customer-support-greeting",
    chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

다른 버전을 게시하고 배포하려면 `LLMObs.create_prompt_version()`을 사용하세요.

```python
created_version = LLMObs.create_prompt_version(
    "customer-support-greeting",
    updated_chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

| 작업 | 메서드 |
|-----------|--------|
| 프롬프트 나열 | `LLMObs.list_prompts()` |
| 프롬프트 버전 나열 | `LLMObs.list_prompt_versions()` |
| 프롬프트 메타데이터 업데이트 | `LLMObs.update_prompt()` |
| 버전 메타데이터 또는 배포 업데이트 | `LLMObs.update_prompt_version()` |
| 프롬프트 및 모든 버전 삭제 | `LLMObs.delete_prompt()` |

{{% /tab %}}
{{% tab "Node.js" %}}

`createPrompt()`를 사용하여 프롬프트를 만들고 첫 번째 버전을 하나 이상의 환경에 배포합니다. 다음 예제는 트레이서가 초기화되어 있고 코드가 비동기 설정 함수 내에서 실행된다고 가정합니다.

```javascript
const prompts = tracer.llmobs.prompts
const chatTemplate = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]

const createdPrompt = await prompts.createPrompt('customer-support-greeting', chatTemplate, {
  envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'],
})
```

다른 버전을 게시하고 배포할 때 `createPromptVersion()`을 사용합니다.

```javascript
const createdVersion = await prompts.createPromptVersion(
  'customer-support-greeting',
  updatedChatTemplate,
  { envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'] },
)
```

| 작업 | 메서드 |
|-----------|--------|
| 프롬프트 나열 | `prompts.listPrompts()` |
| 프롬프트 버전 나열 | `prompts.listPromptVersions()` |
| 프롬프트 메타데이터 업데이트 | `prompts.updatePrompt()` |
| 버전 메타데이터 또는 배포 업데이트 | `prompts.updatePromptVersion()` |
| 프롬프트 및 모든 버전 삭제 | `prompts.deletePrompt()` |

이러한 메서드와 함께 `await`을 사용합니다.

{{% /tab %}}
{{% tab "Go" %}}

UI 또는 [Prompt Management API][8]를 사용하여 프롬프트를 만들고, 업데이트하고, 나열하거나 삭제합니다. Go SDK는 관리 작업을 지원하지 않습니다. 런타임에 프롬프트를 가져오는 `llmobs.GetPrompt()`만 제공합니다.

[8]: /ko/api/latest/agent-observability/
{{% /tab %}}
{{< /tabs >}}

### API 사용 {#use-the-api}

Prompt Management API를 사용하여 프롬프트 및 프롬프트 버전을 생성, 검색, 업데이트 및 삭제합니다. 엔드포인트 스키마, 요청 미디어 유형 및 예시는 [Agent Observability API 참조][8]를 참조하세요.

## 런타임에 메시지 삽입 {#insert-messages-at-runtime}

<div class="alert alert-info"><strong>미리 보기:</strong> 메시지 플레이스홀더는 미리 보기로 제공되고 있습니다. 액세스를 요청하려면 <a href="https://www.datadoghq.com/support/">Datadog 지원팀</a> 또는 고객 성공 관리자에게 문의하세요.</div>

메시지 플레이스홀더는 런타임에 저장된 프롬프트에 대화 기록이나 도구 상호 작용을 삽입합니다. `{{question}}`과 같은 텍스트 변수는메시지 내의 텍스트를 대체합니다. 메시지 플레이스홀더는 전체 메시지 목록을 삽입합니다.

프롬프트 버전은 런타임에 전달하는 메시지가 아니라 플레이스홀더의 이름과 위치를 저장합니다. 프롬프트 내에서 대화 기록의 위치를 변경하려면 새 프롬프트 버전을 게시합니다. 애플리케이션 코드를 변경할 필요는 없습니다.

**SDK 요구 사항:**

- **Python:** `ddtrace` 4.16.0 이상.
- **Node.js:** `dd-trace` 5.x 릴리스 라인의 5.129.0 이상 또는 6.18.0 이상.
- **Go:** `dd-trace-go/v2` 2.12.0 이상.

### 플레이스홀더 정의{#define-the-placeholder}

프롬프트 편집기에서 {{< ui >}}Add Message Placeholder{{< /ui >}}를 클릭하고 `history`와 같은 이름을 입력합니다. 위아래 화살표 버튼을 사용하여 플레이스홀더를 메시지 사이의 원하는 위치로 이동합니다. 프롬프트에 있는 텍스트 변수와 겹치지 않는 이름을 사용합니다. 저장하기 전에 편집기에 호환되는 SDK의 요구 사항이 표시됩니다.

{{< img src="llm_observability/monitoring/message-placeholder-editor.png" alt="시스템 지침과 질문 변수가 포함된 사용자 메시지 사이에 대화 기록 메시지 플레이스홀더가 표시된 프롬프트 편집기" >}}

Python SDK로 동일한 프롬프트를 만들려면 대화 기록을 삽입할 위치에 `"type": "placeholder"`가 포함된 항목을 추가합니다.

```python
from ddtrace.llmobs import LLMObs

LLMObs.create_prompt(
    "support-assistant",
    [
        {"role": "system", "content": "You are a concise assistant for {{plan}} customers."},
        {"type": "placeholder", "name": "history"},
        {"role": "user", "content": "{{question}}"},
    ],
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

플레이스홀더 이름인 `history`는 애플리케이션이 런타임에 메시지를 전달하는 데 사용하는 키입니다. 메시지 역할이 아닙니다. 설정 요구 사항 및 환경 ID는 [프로그래밍 방식으로 프롬프트 관리](#manage-prompts-programmatically)를 참조하세요.

### 런타임 값 제공 {#supply-runtime-values}

프롬프트를 검색한 다음 텍스트 변수와 함께 대화 기록 목록을 전달합니다. SDK는 플레이스홀더 위치에 대화 기록 메시지를 순서대로 삽입합니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt("support-assistant")

variables = {
    "plan": "enterprise",
    "question": "Can I export the report?",
    "history": [
        {"role": "user", "content": "Where are reports located?"},
        {"role": "assistant", "content": "Under Analytics."},
    ],
}
messages = prompt.format(**variables)
```
{{% /tab %}}

{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "support-assistant")
if err != nil {
	return err
}

variables := map[string]any{
	"plan":     "enterprise",
	"question": "Can I export the report?",
	"history": []map[string]any{
		{"role": "user", "content": "Where are reports located?"},
		{"role": "assistant", "content": "Under Analytics."},
	},
}
rendered, err := prompt.Format(variables)
if err != nil {
	return err
}
messages := rendered.Messages
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('support-assistant')

const variables = {
  plan: 'enterprise',
  question: 'Can I export the report?',
  history: [
    { role: 'user', content: 'Where are reports located?' },
    { role: 'assistant', content: 'Under Analytics.' }
  ]
}
const messages = prompt.format(variables)
```
{{% /tab %}}
{{< /tabs >}}

결과에는 플레이스홀더 항목이 포함되지 않은 네 개의 메시지가 있습니다.

```json
[
  {"role": "system", "content": "You are a concise assistant for enterprise customers."},
  {"role": "user", "content": "Where are reports located?"},
  {"role": "assistant", "content": "Under Analytics."},
  {"role": "user", "content": "Can I export the report?"}
]
```

형식이 지정된 메시지를 모델 제공업체에 전달합니다. 삽입된 메시지에 `{{variable}}` 구문이 포함되어 있으면 SDK는 이를 리터럴 텍스트로 유지합니다.

다른 관리형 프롬프트와 동일한 [프롬프트 추적](#track-prompt-usage) 워크플로우를 사용합니다. 프롬프트 메타데이터는 런타임 값이 아닌 플레이스홀더 정의를 유지하며, 확장된 메시지에는 기존 입력 캡처 및 개인정보 보호 설정이 적용됩니다.

### 도구 상호 작용 포함 {#include-tool-interactions}

플레이스홀더는 도구 호출 및 도구 응답을 삽입할 수도 있습니다. 모델 제공업체의 메시지 형식을 사용합니다. 예를 들어, OpenAI Chat Completions 형식에서는 각 도구 응답의 `tool_call_id`를 해당 도구 호출의 `id`로 설정합니다.

```python
variables["history"] = [
    {
        "role": "assistant",
        "tool_calls": [{
            "id": "call_1",
            "type": "function",
            "function": {"name": "get_plan", "arguments": "{}"},
        }],
    },
    {"role": "tool", "tool_call_id": "call_1", "content": "enterprise"},
]
messages = prompt.format(**variables)
```

SDK는 이러한 메시지를 변경하지 않고 삽입합니다. 애플리케이션이 도구를 실행하고 응답을 제공합니다.

### 메시지 플레이스홀더의 요구 사항 및 제한 사항 {#message-placeholder-requirements-and-limits}

- 모든 플레이스홀더에 목록을 전달합니다. 빈 목록(`[]`)은 메시지를 삽입하지 않습니다.
- 삽입된 메시지에는 텍스트, 어시스턴트 도구 호출 또는 도구 응답이 포함될 수 있습니다. SDK는 도구를 실행하거나 공급자별 필드의 유효성을 검사하지 않습니다.
- 프롬프트에서 동일한 플레이스홀더 이름을 두 번 이상 사용하면 각 위치에 동일한 목록이 삽입됩니다. 서로 다른 플레이스홀더 이름에는 서로 다른 목록을 전달할 수 있습니다.
- 중첩된 플레이스홀더와 이미지 또는 오디오와 같은 멀티모달 콘텐츠는 지원되지 않습니다.

## 프롬프트 구성 버전 관리 {#version-prompt-configuration}

설정을 프롬프트와 함께 저장하여 둘 다 하나의 버전으로 업데이트하고 롤백할 수 있습니다. 구성은 다음 항목에 사용합니다.

- **모델 설정**(예: `model` 및 `temperature`).
- **구조화된 출력 스키마**(예: `response_format`).
- **도구 정의**(예: `tools` 및 `tool_choice`).

구성은 사용자가 정의하는 필드를 포함하는 JSON 객체입니다. 애플리케이션이 이러한 설정을 읽고 적용하며, Datadog은 이를 Playground 실행이나 모델 호출에 자동으로 적용하지 않습니다. 구성에 시크릿을 저장하지 마세요.

### 구성 추가 {#add-configuration}

1. {{< ui >}}Prompts{{< /ui >}} 페이지에서 {{< ui >}}New Prompt{{< /ui >}}를 클릭하고 템플릿을 작성합니다.
2.  {{< ui >}}Save Prompt{{< /ui >}}를 클릭합니다. 프롬프트 ID를 입력하고 {{< ui >}}Configuration (optional){{< /ui >}}을 확장한 다음 설정을 추가합니다.

   ```json
   {
     "model": "<MODEL_NAME>",
     "temperature": 0.2
   }
   ```

3. `<MODEL_NAME>`을 이 설정을 지원하는 모델로 바꾼 다음 {{< ui >}}Create prompt{{< /ui >}}를 클릭합니다.

편집기에는 유효한 JSON 객체가 필요합니다. 예시 텍스트는 자리 표시자이며 저장된 구성이 아닙니다.

{{< img src="llm_observability/monitoring/create-prompt-configuration-document-extractor.png" alt="선택 사항인 Configuration 섹션이 펼쳐져 있고 모델, temperature 및 JSON 응답 형식 설정이 표시된 Create New Prompt 대화 상자." style="width:100%;" >}}

### 구성 업데이트{#update-configuration}

1. 프롬프트 버전을 열고 {{< ui >}}Configuration{{< /ui >}} 탭을 선택합니다.
2. {{< ui >}}Update configuration{{< /ui >}}을 클릭하고 설정을 편집합니다.
3.  {{< ui >}}Save version{{< /ui >}}를 클릭합니다. 저장하기 전에 차이점을 확인하려면 먼저 {{< ui >}}Review changes{{< /ui >}}를 클릭합니다.

{{< img src="llm_observability/monitoring/configuration-tab-app-configured-cropped.png" alt="저장된 모델 설정과 Update Configuration 버튼이 표시된 Configuration 탭입니다." style="width:100%;" >}}

이렇게 하면 원본을 덮어쓰지 않고 버전이 생성됩니다. 구성 변경 사항을 확인하려면 {{< ui >}}Compare{{< /ui >}}를 사용하세요.

준비가 되면 버전을 환경에 배포하세요. 해당 환경을 조회하는 애플리케이션은 선택된 템플릿과 구성을 함께 수신합니다. 둘 다 롤백하려면 이전 버전을 배포하세요. 저장만으로는 환경이 제공하는 버전이 변경되지 않습니다.

### 애플리케이션에서 구성 사용{#use-configuration-in-your-application}

애플리케이션 환경에 배포된 프롬프트를 가져온 다음 해당 구성을 모델 클라이언트에 전달합니다.

**SDK 요구 사항:**

- **Python:** `ddtrace` 4.16.0 이상.
- **Node.js:** `dd-trace` 5.x 릴리스 라인의 5.129.0 이상 또는 6.18.0 이상.
- **Go:** `dd-trace-go/v2` 2.12.0 이상.

이 예시들은 위에 표시된 구성과 함께 `summarizer`이라는 이름의 프롬프트를 사용합니다.

{{< tabs >}}
{{% tab "Python" %}}

`prompt.config`를 통해 구성에 액세스하세요.

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt("summarizer")
config = prompt.config

model = config["model"]
temperature = config.get("temperature", 0.2)
```

[모델 호출](#retrieve-format-and-use-a-prompt)에서 `prompt.format(...)`과 함께 이러한 값을 사용하세요.

{{% /tab %}}
{{% tab "Node.js" %}}

`dd-trace`가 초기화된 상태에서 비동기 애플리케이션 코드 내의 `prompt.config`에 액세스하세요.

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('summarizer')
const config = prompt.config

const model = config.model
const temperature = config.temperature ?? 0.2
```

이 값들을 형식화된 프롬프트와 함께 기존 모델 클라이언트에 전달하세요.

{{% /tab %}}
{{% tab "Go" %}}

다음 예제는 요청 핸들러 또는 애플리케이션 함수에서 `prompt.Config()`에 액세스합니다.

```go
prompt, err := llmobs.GetPrompt(ctx, "summarizer")
if err != nil {
    return err
}
config := prompt.Config()

model := config["model"].(string)
temperature, ok := config["temperature"].(float64)
if !ok {
    temperature = 0.2
}
```

이 값들을 `prompt.Format(...)`에서 반환된 메시지와 함께 모델 클라이언트에 전달하세요.

{{% /tab %}}
{{< /tabs >}}

**API 작성:** [Prompt Management API][8]를 사용하여 프롬프트와 버전을 생성할 수도 있습니다. `config`를 생략하면 새 프롬프트에 대한 빈 구성이 생성되거나 새 버전에 대한 최신 구성이 상속됩니다. 지우려면 `{}`을 전송하세요.

## 프롬프트 구성을 통한 프롬프트 재사용 {#reuse-prompts-with-composition}

<div class="alert alert-info"><strong>미리 보기:</strong> 프롬프트 구성은 미리 보기로 제공되고 있습니다. 액세스를 요청하려면 <a href="https://www.datadoghq.com/support/">Datadog 지원팀</a> 또는 고객 성공 관리자에게 문의하세요.</div>

프롬프트 구성을 사용하면 한 프롬프트에 다른 프롬프트를 포함할 수 있으므로 공유 지침을 복사하지 않고도 재사용할 수 있습니다. 예를 들어, 지원 어시스턴트와 청구 어시스턴트는 동일한 응답 정책을 포함할 수 있습니다. 다음 두 가지 방법으로 다른 프롬프트를 포함할 수 있습니다.

- **채팅 메시지**: 채팅 프롬프트의 일부 또는 전체 메시지를 포함합니다.
- **텍스트**: 메시지 내에 텍스트 프롬프트의 내용을 삽입합니다.

각 포함 항목은 특정 버전 하나를 참조합니다. 포함된 프롬프트의 새 버전을 게시해도 이미 해당 프롬프트를 포함하고 있는 프롬프트는 변경되지 않습니다.

### 채팅 메시지 포함 {#include-chat-messages}

#### UI에서 설정 {#in-the-ui-1}

다음 예시에서는 지원 어시스턴트 프롬프트에 공통 응답 정책을 추가합니다.

1. ID가 `response-policy`이고 {{< ui >}}System{{< /ui >}} 메시지 하나가 포함된 프롬프트를 저장합니다. `Answer concisely. If you do not know the answer, say so.`
2. {{< ui >}}Prompts{{< /ui >}} 페이지에서 {{< ui >}}New Prompt{{< /ui >}}를 클릭합니다. 프롬프트 편집기에서 {{< ui >}}Include Prompt{{< /ui >}}를 클릭하고 `response-policy` 버전 1을 선택한 다음 {{< ui >}}Add prompt{{< /ui >}}를 클릭합니다.
3. 포함된 프롬프트 뒤에 {{< ui >}}User{{< /ui >}} 메시지(`{{question}}`포함)를 추가합니다`. If the editor added empty messages, remove them.
4. Click {{< ui >}}Save{{< /ui >}}프롬프트 ID로 `support-assistant-composed`를 입력한 다음 {{< ui >}}Create prompt{{< /ui >}}를 클릭합니다.

{{< img src="llm_observability/monitoring/prompt-composition-example.png" alt="응답 정책 버전 1이 시스템 메시지로 포함되고 그 뒤에 질문 변수가 포함된 사용자 메시지가 표시된 플레이그라운드" style="width:100%;" >}}

이제 프롬프트에 다음 내용이 포함됩니다.

```text
System: Answer concisely. If you do not know the answer, say so.
User: {{question}}
```

애플리케이션이 평소와 같이 [프롬프트를 검색하고 형식을 지정합니다](#retrieve-format-and-use-a-prompt). 검색된 프롬프트에 포함된 메시지가 이미 들어 있으므로 `response-policy`를 별도로 검색할 필요가 없습니다.

기본적으로 포함 항목은 참조하는 프롬프트의 모든 메시지를 순서대로 추가합니다. 일부 메시지만 포함하거나, 순서를 변경하거나, 특정 메시지를 반복하려면 프롬프트 편집기에서 {{< ui >}}Included Prompt{{< /ui >}}를 클릭하고 {{< ui >}}Customize messages{{< /ui >}}를 선택합니다. 포함 항목을 사용자 지정해도 원본 프롬프트는 변경되지 않습니다.

#### API를 통한 설정 {#with-the-api}

`template.messages`에서 `include` 객체를 사용하여 채팅 프롬프트의 특정 버전을 참조합니다. 이 예시에서는 버전 1이 있는 채팅 프롬프트 `response-policy`를 가정합니다. 이 프롬프트를 포함하는 새 프롬프트를 생성하려면 다음 JSON 본문을 `POST /api/v2/llm-obs/v1/prompts`에 전송합니다.

```json
{
  "data": {
    "type": "prompt-templates",
    "attributes": {
      "prompt_id": "support-assistant-composed",
      "template": {
        "messages": [
          { "include": { "prompt_id": "response-policy", "version": 1 } },
          { "role": "user", "content": "{{question}}" }
        ]
      }
    }
  }
}
```

인증 및 메시지 선택 옵션에 대한 자세한 내용은 [Agent Observability 프롬프트 만들기][21]를 참조하세요.

### 메시지에 텍스트 포함 {#include-text-in-a-message}

전체 메시지 대신 문구를 재사용하려면 {{< ui >}}Include Prompt{{< /ui >}}를 클릭하여 텍스트 프롬프트와 버전을 선택한 다음 {{< ui >}}Insert text{{< /ui >}}를 클릭합니다. 참조가 마지막 편집 가능한 메시지 끝에 추가됩니다. 원하는 위치로 이동합니다.

예를 들어 `response-style` 버전 1에 `Answer concisely.`가 포함되어 있는 경우 다음과 같이 작성합니다.

```text
{{>response-style version=1}} Answer {{question}}.
```

참조가 해석된 템플릿은 다음과 같습니다.

```text
Answer concisely. Answer {{question}}.
```

참조는 공백이나 줄 바꿈이 추가되지 않고 포함된 텍스트 그대로 해석됩니다. 항상 버전을 지정합니다. 버전을 지정하지 않으면 `{{>response-style}}`은 다른 프롬프트를 포함하지 않고 리터럴 텍스트로 유지됩니다. 미리 보기 기능에 대한 액세스 권한 없이 프롬프트를 생성하면 인라인 참조는 리터럴 텍스트로 유지됩니다. 이전에 저장한 조합된 프롬프트 버전은 계속 사용할 수 있습니다.

API 요청에서는 텍스트 `template` 또는 채팅 메시지의 `content`에 동일한 구문을 사용합니다.

### 포함 항목 검토 및 업데이트 {#review-and-update-includes}

저장된 버전에서 {{< ui >}}Prompt Template{{< /ui >}}에는 직접 작성한 참조가 표시됩니다. {{< ui >}}Resolved Prompt{{< /ui >}}에는 런타임 변수에 값이 입력되기 전의 확장된 메시지가 표시됩니다.

공유 정책이 변경되면 해당 {{< ui >}}Used By{{< /ui >}} 탭을 사용하여 정책을 참조하는 프롬프트를 찾습니다. 해당 정책을 참조하는 프롬프트를 열고 포함 항목을 새 원본 버전으로 교체한 다음 업데이트된 프롬프트를 테스트, 저장 및 배포합니다. 기존 버전은 소스가 나중에 삭제되더라도 원래 콘텐츠를 유지합니다.

## 고급 사용 {#advanced-usage}

### 하나의 환경에서 여러 버전 제공 {#serve-multiple-versions-from-one-environment}

Prompt Management는 Datadog의 Feature Flags 제품을 기반으로 구축되었습니다. 각 환경은 프롬프트 검색 호출을 기본 버전으로 매핑하며, 타겟팅 규칙과 일치하는 호출에는 다른 버전을 제공할 수도 있습니다.

예를 들어, 타겟팅 규칙을 사용하여 `production`의 사용자 하위 집합에 불안정한 프롬프트 버전을 배포하면서 나머지 사용자에게는 안정적인 버전을 계속 제공할 수 있습니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
# DD_ENV=production
prompt = LLMObs.get_prompt(
    "my-prompt",
    tag="unstable",
    fallback="You are a helpful assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
// DD_ENV=production
const prompt = await tracer.llmobs.prompts.getPrompt('my-prompt', {
  attributes: { tag: 'unstable' },
  fallback: 'You are a helpful assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
// DD_ENV=production
prompt, err := llmobs.GetPrompt(ctx, "my-prompt",
    llmobs.WithPromptTargetingAttributes(map[string]any{"tag": "unstable"}),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

이를 구성하려면 다음 단계를 따르세요.

1. 프롬프트의 버전 목록에서 환경 위로 마우스를 가져간 다음 {{< ui >}}Targeting Rules{{< /ui >}}를 클릭합니다.

   {{< img src="llm_observability/monitoring/prompt-environment-targeting-rules-link.png" alt="현재 하나의 프롬프트 버전을 제공하는 환경과 Targeting Rules 링크가 표시된 환경 패널." style="width:60%;" >}}

2.  {{< ui >}}Add Targeting Rule{{< /ui >}}를 클릭합니다.

   {{< img src="llm_observability/monitoring/prompt-targeting-rules-default-version.png" alt="일치하는 규칙이 없을 때 제공되는 기본 버전과 Add Targeting Rule 버튼이 표시된 환경의 Targeting Rules 패널." style="width:100%;" >}}

3. 규칙 필터를 정의합니다. 예를 들어, `tag=unstable` 속성을 전달하는 호출을 대상으로 지정하고, 그에 적용할 변형을 불안정한 프롬프트 버전으로 설정합니다.

   {{< img src="llm_observability/monitoring/prompt-targeting-rule-tag-filter.png" alt="불안정으로 설정된 태그 속성과 일치하는 타겟팅 규칙 필터 빌더입니다." style="width:100%;" >}}

4. 규칙을 저장합니다. `tag=unstable`을 포함한 호출은 일치하는 버전으로 매핑되며, 그 외의 호출은 기본 버전으로 폴백됩니다.

이전 코드 예제에 표시된 대로 타겟팅 규칙에서 사용하는 속성을 전달합니다. 문자열, 숫자 또는 부울 값을 사용합니다. 일치하는 속성을 전달하지 않는 호출은 계속해서 환경의 기본 버전으로 매핑됩니다.

타겟팅 규칙과 관계없이 정확한 버전을 가져오려면 [Select a version](#select-a-version)에 설명된 대로 `version`을 전달하세요.

어떤 버전의 성능이 더 나은지 측정하거나 자동 회귀 검사를 통해 버전을 점진적으로 출시하려면 [Prompt Experimentation][10]을 참조하세요.

{{< agent-only >}}
## 통합 확인 {#verify-the-integration}

외부 요청을 하지 않는 로컬 검사에는 애플리케이션의 기존 워크플로를 사용합니다. 프롬프트 추적을 확인하기 위해 Datadog에 쿼리하거나 SDK 스팬 읽기 메서드를 사용하지 않습니다.

검증에 애플리케이션 실행, 공급자 요청, 비용 발생, 텔레메트리 전송 또는 기타 외부 부작용이 필요한 경우, 코딩 환경을 통해 실행할 정확한 명령에 대한 승인을 요청하거나 사용자에게 묻고 기다립니다. 도구 실행 승인은 확인으로 간주됩니다. 명령만 제공하고 끝내지 않습니다. 승인되면 일반적인 애플리케이션 워크플로를 사용해 수정된 공급자 호출을 실행합니다. 승인이 거부되면 필요한 정확한 명령이나 작업을 제공합니다.

애플리케이션이 실행되었는지와 인증, 권한 부여, 검색 또는 추적에 실패했는지를 보고합니다. 사용자가 확인하지 않는 한 Datadog 측 추적이 검증되었다고 주장하지 않습니다. 필요한 경우 사용자에게 수정된 흐름을 실행하도록 요청하고, 프롬프트 페이지로 돌아가 사용량이 표시될 때까지 잠시 기다립니다.

승격 후 반환된 UUID를 사용해 `https://<APPLICATION_HOST>/llm/prompts/<PROMPT_UUID>`을 포함합니다. 기존 프롬프트의 UUID와 호스트를 알고 있다면 링크를 포함합니다. 호스트는 `DD_SITE`에서 파생하며, `datadoghq.com`에는 `app.datadoghq.com`, `datadoghq.eu`에는 `app.datadoghq.eu`, `ddog-gov.com`에는 `app.ddog-gov.com`, 기타 지원되는 사이트에는 `DD_SITE` 자체를 사용합니다. 호스트가 확실하지 않으면 프롬프트 ID로 프롬프트를 식별하고 사용자에게 Prompt Management에서 열도록 요청하며, URL을 추측하지 않습니다.
{{< /agent-only >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/instrument/prompt_tracking
[2]: /ko/getting_started/site/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/account_management/api-app-keys/#application-keys
[5]: /ko/llm_observability/instrument/sdk/?tab=python
[6]: /ko/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /ko/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[8]: /ko/api/latest/agent-observability/
[9]: /ko/api/latest/feature-flags/list-environments/
[10]: /ko/llm_observability/improve/online_experiments/prompt_experimentation/
[11]: /ko/remote_configuration/
[20]: /ko/llm_observability/data_governance/access_control/#managed-prompts
[21]: /ko/api/latest/agent-observability/create-an-agent-observability-prompt/