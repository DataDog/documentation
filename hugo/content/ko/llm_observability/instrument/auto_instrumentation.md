---
aliases:
- /ko/tracing/llm_observability/auto_instrumentation
- /ko/llm_observability/auto_instrumentation
- /ko/llm_observability/setup/auto_instrumentation
- /ko/llm_observability/sdk/auto_instrumentation
- /ko/llm_observability/instrumentation/auto_instrumentation/
- /ko/llm_observability/instrument/agentic/python/
- /ko/llm_observability/instrument/agentic/nodejs/
- /ko/llm_observability/instrument/agentic/java/
- /ko/llm_observability/instrumentation/agentic/python/
- /ko/llm_observability/instrumentation/agentic/nodejs/
- /ko/llm_observability/instrumentation/agentic/java/
description: Agent Observability 통합을 사용하여 Python 또는 Node.js 애플리케이션에서 LLM 프레임워크 및 라이브러리에
  대한 자동 추적을 활성화하세요.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: 설명서
  text: Agent Observability SDK 참조
- link: https://www.datadoghq.com/blog/llm-prompt-tracking
  tag: 블로그
  text: Datadog LLM Observability를 통해 LLM 프롬프트를 추적, 비교 및 최적화하기
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: 블로그
  text: Datadog LLM Observability를 통한 MCP 클라이언트의 엔드투엔드 가시성 확보하기
title: Agent Observability를 위한 자동 계측
---
## 개요 {#overview}

Agent Observability는 다양한 [LLM 통합](#llm-integrations)을 통해 지원되는 LLM 프레임워크 및 라이브러리 호출을 자동으로 추적하고 주석을 달 수 있습니다. [Agent Observability SDK로 LLM 애플리케이션을 실행][2]하면 이러한 LLM 통합이 기본적으로 활성화되어 코드를 변경하지 않아도 기본 제공되는 트레이스와 관측 가능성을 이용할 수 있습니다.

<div class="alert alert-info">자동 계측은 <a href="#supported-frameworks-and-libraries">지원되는 프레임워크 및 라이브러리</a> 호출에 대해 작동합니다. 다른 호출(예: API 호출, 데이터베이스 쿼리, 내부 함수)을 추적하려면 <a href="/llm_observability/instrument/sdk">Agent Observability SDK 참조</a>에서 수동 계측 방법을 확인하세요.</div>


## 자동 계측 설정 {#set-up-automatic-instrumentation}

SDK를 초기화하기 전에 [계측 환경 변수][20]를 구성하세요. 그런 다음 사용하는 언어에 맞는 설정 절차를 따르세요.

{{< agent-only >}}
설정 전반에 걸쳐 [계측 개요](/llm_observability/instrument.md)의 가이드라인을 적용하세요. 설치된 SDK 버전을 검사하고, 필요한 계측을 지원하는 경우 해당 버전을 재사용하세요. 업데이트가 필요한 경우 그 이유를 설명하고 종속성을 변경하기 전에 사용자에게 승인을 요청하세요. 선택적 Prompt Management에만 필요한 업데이트를 위해 계측을 지연하지 마세요. 잠금 파일로 확인한 프로젝트의 기존 패키지 관리자를 사용하세요.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

1. 설치되어 있지 않다면 애플리케이션의 패키지 관리자를 사용하여 `ddtrace`를 설치합니다.

   ```bash
   pip install ddtrace
   # Or, for Poetry:
   poetry add ddtrace
   # Or, for uv:
   uv add ddtrace
   ```

2. 애플리케이션 구성을 로드한 다음, 다른 애플리케이션 모듈을 가져오기 전에 `ddtrace.auto`를 가져옵니다. `python-dotenv`를 사용하는 애플리케이션의 경우:

   ```python
   from dotenv import load_dotenv

   load_dotenv()

   import ddtrace.auto

   # Import and run the application after SDK initialization.
   ```

프로세스 시작 전에 구성을 사용할 수 있는 경우, 대신 [SDK 명령줄 설정][1]을 사용할 수 있습니다. 애플리케이션 수준 구성 로드와 `ddtrace-run`을 결합하지 마세요.

{{< agent-only >}}
기존 구성 로드 방식을 사용하세요. 이 예시에서는 `python-dotenv`를 추가할 필요가 없습니다. 환경 변수나 구성을 로드하는 모듈을 가져온 뒤에는 `ddtrace.auto`를 가장 먼저 가져오세요. 애플리케이션 코드에 불필요한 주석을 추가하지 마세요.
{{< /agent-only >}}

[1]: /ko/llm_observability/instrument/sdk/?tab=python#command-line-setup
{{% /tab %}}
{{% tab "Node.js" %}}

Datadog Node.js SDK는 `dd-trace` 6.x의 경우 Node.js 22 이상, `dd-trace` 5.x의 경우 Node.js 18 이상이 필요합니다. [Node.js 호환성 요구 사항][3]을 참조하세요. 20.6 이전의 Node.js 버전에서는 아래의 로더 설정 대신 [SDK 명령줄 설정][2]을 따르세요. Next.js 애플리케이션의 경우 아래 단계 대신 [Next.js 계측 가이드][1]를 따르세요.

1. 설치되어 있지 않은 경우 애플리케이션의 패키지 관리자를 사용하여 `dd-trace`를 설치합니다.

   ```bash
   npm install dd-trace
   # Or, for pnpm:
   pnpm add dd-trace
   # Or, for Yarn:
   yarn add dd-trace
   ```

   Node.js 18 또는 20의 경우 대신 `dd-trace@5`를 설치하세요.

2. Node.js 프로세스가 시작되기 전에 로더 훅을 구성합니다. 이 훅은 ESM 및 TypeScript 가져오기를 사용하는 지원되는 프레임워크를 계측합니다. 예를 들어, 기존 `package.json` 시작 명령에 `NODE_OPTIONS`를 설정하세요.

   ```json
   {
     "scripts": {
       "start": "NODE_OPTIONS=\"--import dd-trace/register.js\" node app.js"
     }
   }
   ```

   기존 `Dockerfile` 또는 시작 스크립트에 옵션을 설정할 수도 있습니다. 다른 필수 `NODE_OPTIONS` 값은 유지하세요.

3. 구성을 로드한 다음, 다른 애플리케이션 모듈을 가져오기 전에 `dd-trace/init`를 가져옵니다. `dotenv`를 사용하는 애플리케이션의 경우:

   ```typescript
   import 'dotenv/config';
   import 'dd-trace/init';

   // Import and run the application after SDK initialization.
   ```

프로세스 시작 시 완전히 초기화하려면 [SDK 명령줄 설정][2]을 참조하세요. 하나의 초기화 방법을 사용하세요.

{{< agent-only >}}
이 지침을 다른 JavaScript 런타임에 적용하지 마세요. Next.js의 경우 대신 [Next.js 가이드](/llm_observability/guide/nextjs_guide.md)를 따르세요.

위의 로더 훅 및 진입점 가져오기 방법을 사용할 때는 Node.js 프로세스가 시작되기 전에 `NODE_OPTIONS="--import dd-trace/register.js"`를 설정하세요. 로드 시간 이후에 설정하면 작동하지 않습니다. 기존 시작 인프라를 사용하세요. `dd-trace/init`를 가져오기 전에 애플리케이션 구성을 로드하고, 해당 가져오기 문을 다른 애플리케이션 가져오기 문보다 앞에 두세요. 예시를 맞추기 위해 구성 로더를 도입하거나 불필요한 주석을 추가하지 마세요.
{{< /agent-only >}}

[1]: /ko/llm_observability/guide/nextjs_guide/
[2]: /ko/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
[3]: /ko/tracing/trace_collection/compatibility/nodejs/
{{% /tab %}}
{{% tab "Java" %}}

1. [Datadog Java Agent 릴리스][1]에서 `dd-java-agent` JAR을 다운로드합니다.
2. JVM 인수를 전달하여 애플리케이션이 시작되기 전에 Agent를 연결합니다.

   ```bash
   java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
   ```

   기존 시작 스크립트나 `Dockerfile`의 경우, 대신 `JAVA_TOOL_OPTIONS`를 설정할 수 있습니다. 예를 들어, 셸에서는 다음과 같습니다.

   ```bash
   export JAVA_TOOL_OPTIONS="-javaagent:/path/to/dd-java-agent.jar"
   ```

   기타 필요한 JVM 옵션을 유지하세요.

Agent는 추가 코드 변경 없이 시작 시 지원되는 LLM 공급자 및 프레임워크를 계측합니다.

[1]: https://github.com/DataDog/dd-trace-java/releases
{{% /tab %}}
{{< /tabs >}}

설정 후 [프롬프트 계측][21]을 수행하고 애플리케이션을 실행하여 트레이스를 조회하세요.

[20]: /ko/llm_observability/instrument/#configure-environment-variables
[21]: /ko/llm_observability/instrument/#instrument-prompts

## 지원되는 프레임워크 및 라이브러리 {#supported-frameworks-and-libraries}
{{< tabs >}}
{{% tab "Python" %}}
| 프레임워크                                       | 지원 버전 | 트레이서 버전 |
|-------------------------------------------------|--------------------|----------------|
| [Amazon Bedrock](#amazon-bedrock)               | >= 1.31.57         | >= 2.9.0       |
| [Amazon Bedrock Agents](#amazon-bedrock-agents) | >= 1.38.26         | >= 3.10.0      |
| [Anthropic](#anthropic)                         | >= 0.28.0          | >= 2.10.0      |
| [Claude Agent SDK](#claude-agent-sdk)           | >= 0.0.23          | >= 4.5.0       |
| [CrewAI](#crewai)                               | >= 0.105.0         | >= 3.5.0       |
| [Google ADK](#google-adk)                       | >= 1.0.0           | >= 3.15.0      |
| [Google GenAI](#google-genai)                   | >= 1.21.1          | >= 3.11.0      |
| [LangChain](#langchain)                         | >= 0.1.0           | >= 2.9.0       |
| [LangGraph](#langgraph)                         | >= 0.2.23          | >= 3.10.1      |
| [LiteLLM](#litellm)                             | >= 1.65.4          | >= 3.9.0       |
| [MCP](#mcp)                                     | >= 1.10.0          | >= 3.11.0      |
| [MistralAI](#mistralai)                         | >= 2.0.0           | >= 4.12.0      |
| [OpenAI](#openai), [Azure OpenAI](#openai)      | >= 1.0.0           | >= 2.9.0       |
| [OpenAI Agents](#openai-agents)                 | >= 0.0.2           | >= 3.5.0       |
| [Pydantic AI](#pydantic-ai)                     | >= 0.3.0           | >= 3.11.0      |
| [Strands Agents](#strands-agents) (OpenTelemetry를 통해) | >= 1.11.0     | 모든 버전            |
| [Vertex AI](#vertex-ai)                         | >= 1.71.1          | >= 2.18.0      |
| [vLLM](#vllm)                                   | >= 0.10.2          | >= 4.2.0       |


{{% /tab %}}
{{% tab "Node.js" %}}
| 프레임워크                                  | 지원 버전 | 트레이서 버전                              |
|--------------------------------------------|--------------------|---------------------------------------------|
| [Amazon Bedrock](#amazon-bedrock)          | >= 3.422.0         | >= 5.35.0 (CJS), >=5.35.0 (ESM)             |
| [Anthropic](#anthropic)                    | >= 0.14.0          | >= 5.71.0 (CJS), >=5.71.0 (ESM)             |
| [Claude Agent SDK](#claude-agent-sdk)      | >= 0.2.113         | >= 5.112.0 (v5), >= 6.1.0 (v6)             |
| [LangChain](#langchain)                    | >= 0.1.0           | >= 5.32.0 (CJS), >=5.38.0 (ESM)             |
| [LangGraph](#langgraph)                    | >= 1.1.2           | >= 5.91.0 (CJS), >= 5.91.0 (ESM)           |
| [MCP](#mcp)                                | >= 1.27.1          | >= 5.99.0 (CJS), >=5.99.0 (ESM)             |
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 4.49.0, >= 5.25.0 (CJS), >= 5.38.0 (ESM) |
| [OpenAI Agents](#openai-agents)            | >= 0.7.0           | >= 5.118.0 (v5), >= 6.7.0 (v6)             |
| [Vercel AI SDK](#vercel-ai-sdk)            | >=4.0.0            | >= 5.63.0 (CJS), >=5.63.0 (ESM)             |
| [VertexAI](#vertex-ai)                     | >= 1.0.0           | >= 5.44.0 (CJS), >=5.44.0 (ESM)             |
| [Google GenAI](#google-genai)              | >= 1.19.0          | >= 5.81.0 (CJS), >=5.81.0 (ESM)             |

{{% collapse-content title="ESMAScript 모듈(ESM)에 대한 지원" level="h4" expanded=false id="esm-support" %}}
ESM 프로젝트에 대한 자동 계측은 `dd-trace@>=5.38.0`부터 지원됩니다. ESM 프로젝트에서 자동 계측을 활성화하려면 [명령줄 설정][1]을 사용하고 애플리케이션을 실행할 때 다음 Node.js 옵션을 사용하세요.

```bash
--import dd-trace/initialize.mjs
```

예:

```bash
node --import dd-trace/initialize.mjs app.js
# or
NODE_OPTIONS="--import dd-trace/initialize.mjs" node app.js
```

[1]: /ko/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
{{% /collapse-content %}}

{{% collapse-content title="번들 애플리케이션(esbuild, Webpack) 지원" level="h4" expanded=false id="bundling-support" %}}
번들 애플리케이션(esbuild, Webpack)에서 Agent Observability 통합을 사용하려면, 해당 통합 모듈을 번들링에서 제외해야 합니다.

##### esbuild {#esbuild}
esbuild를 사용하는 경우, [Node.js 트레이서로 번들링](/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/#bundling)을 참조하세요.

##### Webpack {#webpack}
Webpack을 사용하는 경우, webpack 구성의 `externals` 섹션에서 해당 통합을 지정하세요.

```javascript
// webpack.config.js
module.exports = {
  resolve: {
    fallback: {
      graphql: false,
    }
  },
  externals: {
    openai: 'openai'
  }
}
```
{{% /collapse-content %}}

{{% collapse-content title="Next.js 지원" level="h4" expanded=false id="nextjs-support" %}}
Next.js 앱에서 Agent Observability를 올바르게 설정하려면 [Agent Observability를 위한 Next.js 애플리케이션 계측][1]을 참조하세요.

[1]: /ko/llm_observability/guide/nextjs_guide
{{% /collapse-content %}}

{{% /tab %}}
{{% tab "Java" %}}
| 프레임워크                                  | 지원 버전 | 트레이서 버전 |
|--------------------------------------------|--------------------|----------------|
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 1.59.0      |

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">Agent Observability는 Datadog SDK를 사용하지 않고도 <a href="https://opentelemetry.io/docs/specs/semconv/gen-ai/">OpenTelemetry GenAI 의미 규약 v1.37+</a>를 준수하는 스팬을 네이티브로 내보내는 모든 프레임워크를 지원합니다. 설정 세부 정보와 <a href="/llm_observability/instrument/otel_instrumentation#tested-frameworks-and-libraries">테스트된 프레임워크</a>에 대해서는 <a href="/llm_observability/instrument/otel_instrumentation">OpenTelemetry 계측</a>을 참조하세요.</div>

## LLM 통합 {#llm-integrations}

Datadog의 LLM 통합은 추적된 호출에 대해 지연 시간, 오류, 입력 파라미터, 입력 및 출력 메시지, 토큰 사용량(가능한 경우)을 캡처합니다.

{{% collapse-content title="Amazon Bedrock" level="h3" expanded=false id="amazon-bedrock" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Amazon Bedrock 통합][1]은 Amazon Bedrock Runtime Python SDK의 채팅 모델 호출([Boto3][2]/[Botocore][3] 사용)에 대한 자동 계측을 제공합니다.

**패키지 이름:** `boto3`\
**통합 이름:** `botocore`

### 추적되는 메서드 {#traced-methods}

Amazon Bedrock 통합은 다음 메서드를 계측합니다.

- [채팅 메시지][4]:
  - `InvokeModel`
- [스트리밍 채팅 메시지][5]:
  -  `InvokeModelWithResponseStream`
- [채팅 메시지][6]:
  - `Converse` (`ddtrace>=3.4.0` 필요)
- [스트리밍 채팅 메시지][7]:
  - `ConverseStream` (`ddtrace>=3.5.0` 필요)

<div class="alert alert-info">Amazon Bedrock 통합은 임베딩 호출 추적을 지원하지 않습니다.</div>

[1]: /ko/integrations/amazon-bedrock
[2]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[5]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModelWithResponseStream.html
[6]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
[7]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html
{{% /tab %}}

{{% tab "Node.js" %}}
[Amazon Bedrock 통합][1]은 Amazon Bedrock Runtime Node.js SDK의 채팅 모델 호출([BedrockRuntimeClient][2] 사용)에 대한 자동 추적을 제공합니다.

**패키지 이름:** `@aws-sdk/client-bedrock-runtime`\
**통합 이름:** `aws-sdk`

### 추적되는 메서드 {#traced-methods-1}

Amazon Bedrock 통합은 다음 메서드를 계측합니다.

- [채팅 메시지][3]:
  - `InvokeModel`
  - `InvokeModelWithResponseStream`
- [대화][4] (`dd-trace>=5.106.0` 필요):
  - `Converse`
  - `ConverseStream`

[1]: /ko/integrations/amazon-bedrock
[2]: https://www.npmjs.com/package/@aws-sdk/client-bedrock-runtime
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Amazon Bedrock Agents" level="h3" expanded=false id="amazon-bedrock-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
Amazon Bedrock Agents 통합은 Amazon Bedrock Agents Runtime Python SDK의 에이전트 호출([Boto3][1]/[Botocore][2] 사용)에 대해 자동 추적을 제공합니다.

**패키지 이름:** `boto3`\
**통합 이름:** `botocore`

### 추적되는 메서드 {#traced-methods-2}

Amazon Bedrock Agents 통합은 다음 메서드를 계측합니다.

- [Invoke Agent][3]:
  - `InvokeAgent`(ddtrace>=3.10.0 필요)

<div class="alert alert-info">Amazon Bedrock Agents 통합은 기본적으로 전체 <code>InvokeAgent</code> 메서드만 추적합니다. 따라서
내부 단계 추적을 활성화하려면 <code>enableTrace=True</code> 를 <code>InvokeAgent</code> 요청 파라미터에 설정해야 합니다.</div>

[1]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[2]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_InvokeAgent.html
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Anthropic" level="h3" expanded=false id="anthropic" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Anthropic 통합][1]은 [Anthropic Python SDK][2]의 채팅 메시지 호출에 대해 자동 추적을 제공합니다.

**패키지 이름:** `anthropic`\
**통합 이름:** `anthropic`

### 추적되는 메서드 {#traced-methods-3}

Anthropic 통합은 다음 메서드를 계측합니다.

- [채팅 메시지][3] (스트리밍 호출 포함):
  - `Anthropic().messages.create()`, `AsyncAnthropic().messages.create()`
- [스트리밍 채팅 메시지][4]:
  - `Anthropic().messages.stream()`, `AsyncAnthropic().messages.stream()`

[1]: /ko/integrations/anthropic
[2]: https://docs.anthropic.com/en/api/client-sdks#python
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}

{{% tab "Node.js" %}}
[Anthropic 통합][1]은 [Anthropic Node.js SDK][2]의 채팅 메시지 호출에 대해 자동 추적을 제공합니다.

**패키지 이름:** `@anthropic-ai/sdk`\
**통합 이름:** `anthropic`

### 추적되는 메서드 {#traced-methods-4}

Anthropic 통합은 다음 메서드를 계측합니다.

- [채팅 메시지][3] (스트리밍 호출 포함):
  - `anthropic.messages.create()`
- [스트리밍 채팅 메시지][4]:
  - `anthropic.messages.stream()`

[1]: /ko/integrations/anthropic
[2]: https://docs.claude.com/en/api/client-sdks#typescript
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Claude Agent SDK" level="h3" expanded=false id="claude-agent-sdk" %}}
{{< tabs >}}
{{% tab "Python" %}}
Claude Agent SDK 통합은 [Claude Agent SDK for Python][1]을 통해 이루어지는 에이전트 쿼리에 대한 자동 추적을 제공합니다.

**패키지 이름:** `claude-agent-sdk`\
**통합 이름:** `claude_agent_sdk`

### 추적되는 메서드 {#traced-methods-5}

Claude Agent SDK 통합은 다음 메서드를 계측합니다.

- [일회성 쿼리][2]:
  - `claude_agent_sdk.query()`
- [대화형 클라이언트 쿼리][3]:
  - `ClaudeSDKClient.query()`(`ClaudeSDKClient.receive_messages()`에 의해 완료됨)

[1]: https://github.com/anthropics/claude-agent-sdk-python
[2]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#basic-usage
[3]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#with-claudesdkclient-continuous-conversation
{{% /tab %}}

{{% tab "Node.js" %}}
Claude Agent SDK 통합은 [Claude Agent SDK for TypeScript][1]를 통해 이루어지는 에이전트 쿼리를 자동으로 추적합니다.

**패키지 이름:** `@anthropic-ai/claude-agent-sdk`\
**통합 이름:** `claude-agent-sdk`

### 추적되는 메서드 {#traced-methods-6}

이 통합은 `query()`를 계측하고 에이전트 실행, 에이전트 단계, LLM 호출, 도구 호출 및 하위 에이전트 활동을 기록합니다.

이 SDK는 ES 모듈입니다. 자동 계측을 활성화하려면 [ESM 설정 지침](#esm-support)을 따르세요.

[1]: https://code.claude.com/docs/en/agent-sdk/typescript
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="CrewAI" level="h3" expanded=false id="crewai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[CrewAI 통합][1]은 [CrewAI Python SDK][2]를 통해 이루어지는 Crew 킥오프 실행, 작업/에이전트/도구 호출 등을 자동으로 추적합니다.

**패키지 이름:** `crewai`\
**통합 이름:** `crewai`

### 추적되는 메서드 {#traced-methods-7}

CrewAI 통합은 다음 메서드를 계측합니다.

- [Crew 킥오프][3]:
  - `crew.kickoff()`
  - `crew.kickoff_async()`
  - `crew.kickoff_for_each()`
  - `crew.kickoff_for_each_async()`

- [작업 실행][4]:
  - `task.execute_sync()`
  - `task.execute_async()`

- [에이전트 실행][5]:
  - `agent.execute_task()`

- [도구 호출][6]:
  - `tool.invoke()`

[1]: /ko/integrations/crewai
[2]: https://docs.crewai.com/introduction
[3]: https://docs.crewai.com/concepts/crews#kicking-off-a-crew
[4]: https://docs.crewai.com/concepts/tasks
[5]: https://docs.crewai.com/concepts/agents
[6]: https://docs.crewai.com/concepts/tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google ADK" level="h3" expanded=false id="google-adk" %}}
{{< tabs >}}
{{% tab "Python" %}}
Google ADK 통합은 [Google ADK Python SDK][1]를 통해 이루어지는 에이전트 실행, 도구 호출, 코드 실행을 자동으로 추적합니다.

**패키지 이름:** `google-adk`\
**통합 이름:** `google_adk`

### 추적되는 메서드 {#traced-methods-8}

Google ADK 통합은 다음 메서드를 계측합니다.

- [에이전트 실행][2]
- [도구 호출][3]
- [코드 실행][4]

`run_live` 및 `run_async` 메서드가 모두 지원됩니다.

[1]: https://google.github.io/adk-docs/#python
[2]: https://google.github.io/adk-docs/agents/
[3]: https://google.github.io/adk-docs/tools
[4]: https://google.github.io/adk-docs/agents/llm-agents/#code-execution
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google GenAI" level="h3" expanded=false id="google-genai" %}}
{{< tabs >}}
{{% tab "Python" %}}
Google GenAI 통합은 [Google GenAI Python SDK][1]의 메서드를 자동으로 추적합니다.

**패키지 이름:** `google-genai`\
**통합 이름:** `google_genai`

**참고:** [Google GenAI Python SDK][1]는 Google GenerativeAI SDK를 계승하며, Gemini Developer API와 Vertex 모두를 제공합니다.

### 추적되는 메서드 {#traced-methods-9}

Google GenAI 통합은 다음 메서드를 계측합니다.

- [콘텐츠 생성][2](스트리밍 호출 포함):
  - `models.generate_content()`(`chat.send_message()`도 캡처)
  - `aio.models.generate_content()`(`aio.chat.send_message()`도 캡처)
- [콘텐츠 임베딩][3]
  -`models.embed_content()`
  -`aio.models.embed_content()`

[1]: https://ai.google.dev/gemini-api/docs
[2]: https://ai.google.dev/api/generate-content#method:-models.generatecontent
[3]: https://ai.google.dev/api/embeddings#method:-models.embedcontent
{{% /tab %}}
{{% tab "Node.js" %}}
Google GenAI 통합은 [`@google/genai` 패키지][4]를 계측하여 [Google GenAI Node.js SDK][1]의 메서드를 자동으로 추적합니다.

**참고:** [Google GenAI Node.js SDK][1]는 [Google GenerativeAI SDK][6]를 계승하며, Gemini Developer API와 Vertex 모두를 제공합니다.

**패키지 이름:** `@google/genai`\
**통합 이름:** `google-genai`

### 추적되는 메서드 {#traced-methods-10}

Google GenAI 통합은 다음 메서드를 계측합니다.

- [콘텐츠 생성][2]([스트리밍 호출][5] 포함)
- [콘텐츠 임베딩][3]

[1]: https://ai.google.dev/gemini-api/docs#javascript
[2]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt-JAVASCRIPT
[3]: https://ai.google.dev/api/embeddings#embed_content-JAVASCRIPT
[4]: https://www.npmjs.com/package/@google/genai
[5]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt_streaming-JAVASCRIPT
[6]: https://www.npmjs.com/package/@google/generative-ai
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangChain" level="h3" expanded=false id="langchain" %}}
{{< tabs >}}
{{% tab "Python" %}}
[LangChain 통합][1]은 [LangChain Python SDK][2]의 LLM, 채팅 모델, 체인 호출에 대해 자동 추적을 제공합니다.

**패키지 이름:** `langchain`, `langchain_openai`, `langchain_anthropic` 및 [기타 langchain 파트너 패키지][10]\
**통합 이름:** `langchain`

### 추적되는 메서드 {#traced-methods-11}

LangChain 통합은 다음 메서드를 계측합니다.

- [LLMs][3]:
  - `llm.invoke()`, `llm.ainvoke()`
  - `llm.stream()`, `llm.astream()`
- [채팅 모델][4]
  - `chat_model.invoke()`, `chat_model.ainvoke()`
  - `chat_model.stream()`, `chat_model.astream()`
- [Chains/LCEL][5]
  - `chain.invoke()`, `chain.ainvoke()`
  - `chain.batch()`, `chain.abatch()`
  - `chain.stream()`, `chain.astream()`
- [임베딩][6]
  - OpenAI: `OpenAIEmbeddings.embed_documents()`, `OpenAIEmbeddings.embed_query()`
- [Tools][7]
  - `BaseTool.invoke()`, `BaseTool.ainvoke()`
- [Retrieval][8]
  - `langchain_community.<vectorstore>.similarity_search()`
  - `langchain_pinecone.similarity_search()`
- [프롬프트 템플릿][9]
  - `BasePromptTemplate.invoke()`, `BasePromptTemplate.ainvoke()`

  <div class="alert alert-info">최고의 결과를 얻으려면 템플릿을 의미 있는 이름의 변수에 할당하세요. 자동 계측은 이러한 이름을 사용하여 프롬프트를 식별합니다.</div>

  ```python
  # "translation_template" will be used to identify the template in Datadog
  translation_template = PromptTemplate.from_template("Translate {text} to {language}")
  chain = translation_template | llm
  ```
[1]: /ko/integrations/langchain/
[2]: https://python.langchain.com/docs/introduction/
[3]: https://python.langchain.com/v0.2/docs/concepts/#llms
[4]: https://python.langchain.com/docs/concepts/chat_models/
[5]: https://python.langchain.com/docs/concepts/runnables/
[6]: https://python.langchain.com/docs/concepts/embedding_models/
[7]: https://python.langchain.com/docs/concepts/tools/
[8]: https://python.langchain.com/docs/concepts/retrieval/
[9]: https://docs.langchain.com/langsmith/manage-prompts-programmatically#pull-a-prompt
[10]: https://docs.langchain.com/oss/python/integrations/providers/all_providers
{{% /tab %}}

{{% tab "Node.js" %}}
[LangChain 통합][1]은 [LangChain Node.js SDK][2]의 LLM, 채팅 모델, 체인, 임베딩, 도구 및 벡터 저장소 호출에 대해 자동 추적을 제공합니다.

**패키지 이름:** `langchain`, `@langchain/openai`, `@langchain/anthropic` 및 [기타 langchain 파트너 패키지][7]\
**통합 이름:** `langchain`

### 추적되는 메서드 {#traced-methods-12}

LangChain 통합은 다음 메서드를 계측합니다.

- [LLMs][3]:
  - `llm.invoke()`
- [채팅 모델][4]
  - `chat_model.invoke()`
- [체인][5]
  - `chain.invoke()`
  - `chain.batch()`
- [임베딩][6]
  - `embeddings.embedQuery()`
  - `embeddings.embedDocuments()`
- 도구(`dd-trace>=5.59.0` 필요):
  - `tool.invoke()`
- 벡터 저장소(`dd-trace>=5.59.0` 필요):
  - `vectorStore.similaritySearch()`
  - `vectorStore.similaritySearchWithScore()`

[1]: /ko/integrations/langchain/
[2]: https://js.langchain.com/docs/introduction/
[3]: https://js.langchain.com/docs/integrations/llms/
[4]: https://js.langchain.com/docs/concepts/chat_models
[5]: https://js.langchain.com/docs/how_to/sequence/
[6]: https://js.langchain.com/docs/integrations/text_embedding/
[7]: https://docs.langchain.com/oss/javascript/integrations/providers/all_providers
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangGraph" level="h3" expanded=false id="langgraph" %}}
{{< tabs >}}
{{% tab "Python" %}}
LangGraph 통합은 [LangGraph Python SDK][1]를 통해 이루어지는 `Pregel/CompiledGraph` 및 `RunnableSeq (node)` 호출을 자동으로 추적합니다.

**패키지 이름:** `langgraph`\
**통합 이름:** `langgraph`

### 추적되는 메서드 {#traced-methods-13}

LangGraph 통합은 다음 메서드의 동기 및 비동기 버전을 계측합니다.

- [CompiledGraph.invoke(), Pregel.invoke(), CompiledGraph.stream(), Pregel.stream()][2]
- [RunnableSeq.invoke()][3]

[1]: https://langchain-ai.github.io/langgraph/concepts/sdk/
[2]: https://blog.langchain.dev/langgraph/#compile
[3]: https://blog.langchain.dev/langgraph/#nodes
{{% /tab %}}

{{% tab "Node.js" %}}
LangGraph 통합은 [LangGraph JavaScript SDK][1]를 통한 그래프 실행을 자동으로 추적합니다.

**패키지 이름:** `@langchain/langgraph`\
**통합 이름:** `langgraph`

### 추적되는 메서드 {#traced-methods-14}

이 통합은 `Pregel.stream()`을 계측하며, 컴파일된 그래프 호출도 캡처합니다.

- `graph.invoke()`
- `graph.stream()`

이 통합은 그래프에 대한 워크플로 스팬을 생성합니다. [LangChain 통합](#langchain)은 그래프 노드에 대한 하위 워크플로 스팬을 기록합니다.

[1]: https://docs.langchain.com/oss/javascript/langgraph/overview
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LiteLLM" level="h3" expanded=false id="litellm" %}}
{{< tabs >}}
{{% tab "Python" %}}
[LiteLLM 통합][1]은 [LiteLLM Python SDK][2] 및 [프록시 서버 라우터 메서드][3]에 대해 자동 추적을 제공합니다.

**패키지 이름:** `litellm`\
**통합 이름:** `litellm`

### 추적되는 메서드 {#traced-methods-15}

LiteLLM 통합은 다음 메서드를 계측합니다.

- [채팅 완료][4](스트리밍 호출 포함):
  - `litellm.completion`
  - `litellm.acompletion`
- [컴플리션][5](스트리밍 호출 포함):
  - `litellm.text_completion`
  - `litellm.atext_completion`
- 라우터 채팅 완료(스트리밍 호출 포함):
  - `router.Router.completion`
  - `router.Router.acompletion`
- 라우터 컴플리션(스트리밍 호출 포함):
  - `router.Router.text_completion`
  - `router.Router.atext_completion`

[1]: /ko/integrations/litellm
[2]: https://docs.litellm.ai/docs/#litellm-python-sdk
[3]: https://docs.litellm.ai/docs/routing
[4]: https://docs.litellm.ai/docs/completion
[5]: https://docs.litellm.ai/docs/text_completion
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MCP" level="h3" expanded=false id="mcp" %}}
{{< tabs >}}
{{% tab "Python" %}}
Model Context Protocol(MCP) 통합은 [MCP][1] SDK에서 클라이언트 및 서버 도구 호출을 계측합니다.

**패키지 이름:** `mcp`\
**통합 이름:** `mcp`

### 추적되는 메서드 {#traced-methods-16}

MCP 통합은 MCP 클라이언트와 서버를 모두 계측합니다.

#### MCP 클라이언트 {#mcp-clients}

MCP 클라이언트 측 계측은 클라이언트 도구 호출을 기록합니다.

- [클라이언트 도구 호출][2]:
  - `mcp.client.session.ClientSession.call_tool`

#### MCP 서버 {#mcp-servers}

MCP 서버 측 통합은 [`initialize`][3] 및 [`tools/call`][4] MCP 메서드를 계측합니다. [`tools/list`][5] 호출은 의도 캡처가 활성화된 경우 필요시 가로채집니다.

서버 스팬에 다음 태그가 기록됩니다.
- `mcp_method`: 호출된 MCP 메서드입니다.
- `mcp_session_id`: 요청에서 사용 가능한 경우 기록되는 MCP [세션 ID][6]입니다.
- `client_name`: `initialize`에 제공된 클라이언트 이름입니다.
- `client_version`: `initialize`에 제공된 클라이언트 버전입니다.

- 계측된 서버 메서드:
  - `mcp.server.shared.session.RequestResponder.__enter__`
  - `mcp.server.shared.session.RequestResponder.__exit__`
  - `mcp.server.shared.session.RequestResponder.respond`

[1]: https://modelcontextprotocol.io/docs/getting-started/intro
[2]: https://github.com/modelcontextprotocol/python-sdk?tab=readme-ov-file#writing-mcp-clients
[3]: https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization
[4]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#calling-tools
[5]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#listing-tools
[6]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
{{% /tab %}}

{{% tab "Node.js" %}}
Model Context Protocol(MCP) 통합은 [MCP JavaScript SDK][1]에서 클라이언트 도구 호출을 계측합니다.

**패키지 이름:** `@modelcontextprotocol/sdk`\
**통합 이름:** `modelcontextprotocol-sdk`

### 추적되는 메서드 {#traced-methods-17}

MCP 통합은 다음 메서드를 계측합니다.

- [클라이언트 도구 호출][2]:
  - `Client.callTool()`
  - `Client.listTools()`

[1]: https://github.com/modelcontextprotocol/typescript-sdk
[2]: https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/client.md#tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MistralAI" level="h3" expanded=false id="mistralai" %}}
{{< tabs >}}
{{% tab "Python" %}}
MistralAI 통합은 [MistralAI Python SDK][1]의 채팅 완료 및 임베딩 호출에 대한 자동 추적을 제공합니다.

**패키지 이름:** `mistralai`\
**통합 이름:** `mistralai`

### 추적되는 메서드 {#traced-methods-18}

MistralAI 통합은 다음 메서드를 계측합니다.

- [채팅 완료][2]:
  - `Chat.complete()`, `Chat.complete_async()`
- [스트리밍 채팅 완료][2]:
  - `Chat.stream()`, `Chat.stream_async()`
- [임베딩][3]:
  - `Embeddings.create()`, `Embeddings.create_async()`

[1]: https://docs.mistral.ai/getting-started/clients
[2]: https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post
[3]: https://docs.mistral.ai/api/#tag/embeddings/operation/embeddings_v1_embeddings_post
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI, Azure OpenAI" level="h3" expanded=false id="openai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[OpenAI 통합][1]은 [OpenAI Python SDK][2]의 컴플리션 및 채팅 완료 엔드포인트를 통해 OpenAI와 Azure OpenAI로 실행하는 호출을 자동 추적합니다.

**패키지 이름:** `openai`\
**통합 이름:** `openai`

### 추적되는 메서드 {#traced-methods-19}

OpenAI 통합은 다음 메서드를 계측하며, 스트리밍 호출도 포함됩니다.

- [컴플리션][3]:
   - `OpenAI().completions.create()`, `AzureOpenAI().completions.create()`
   - `AsyncOpenAI().completions.create()`, `AsyncAzureOpenAI().completions.create()`
- [채팅 완료][4]:
   - `OpenAI().chat.completions.create()`, `AzureOpenAI().chat.completions.create()`
   - `AsyncOpenAI().chat.completions.create()`, `AsyncAzureOpenAI().chat.completions.create()`
- [응답][5]:
   - `OpenAI().responses.create()`
   - `AsyncOpenAI().responses.create()`
   - `OpenAI().responses.parse()` (`ddtrace==3.17.0` 기준)
   - `AsyncOpenAI().responses.parse()` (`ddtrace==3.17.0` 기준)
-  [OpenAI Python SDK를 통한 DeepSeek 호출][6] (`ddtrace==3.1.0` 기준)

[1]: /ko/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/responses
[6]: https://api-docs.deepseek.com/

{{% /tab %}}

{{% tab "Node.js" %}}
[OpenAI 통합][1]은 [OpenAI Node.js SDK][2]의 컴플리션, 채팅 완료, 임베딩 및 응답 엔드포인트 호출을 OpenAI 및 [Azure OpenAI][3]에 대해 자동 추적합니다.

**패키지 이름:** `openai`\
**통합 이름:** `openai`

### 추적되는 메서드 {#traced-methods-20}

OpenAI 통합은 다음 메서드를 계측하며, 스트리밍 호출도 포함됩니다.

- [컴플리션][4]:
  - `openai.completions.create()` 및 `azureopenai.completions.create()`
- [채팅 완료][5]:
  - `openai.chat.completions.create()` 및 `azureopenai.chat.completions.create()`
- [Embeddings][6]:
  - `openai.embeddings.create()` 및 `azureopenai.embeddings.create()`
- [OpenAI Node.js SDK를 통한 DeepSeek 호출][7] (`dd-trace@5.42.0` 기준)
- [응답][8]
  - `openai.responses.create()` (`dd-trace@5.76.0` 기준)

이 통합은 `openai.decisions.create()` 호출도 추적합니다. Decisions 추적을 위해서는 `openai>=7.30.0`가 필요하며, v5의 경우 `dd-trace>=5.133.0`, v6의 경우 `>=6.22.0`가 필요합니다.

[1]: /ko/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://www.npmjs.com/package/openai#microsoft-azure-openai
[4]: https://platform.openai.com/docs/api-reference/completions
[5]: https://platform.openai.com/docs/api-reference/chat
[6]: https://platform.openai.com/docs/api-reference/embeddings
[7]: https://api-docs.deepseek.com/
[8]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}

{{% tab "Java" %}}
[OpenAI 통합][1]은 [OpenAI Java SDK][2]의 컴플리션, 채팅 완료, 임베딩 및 응답 엔드포인트 호출을 OpenAI 및 Azure OpenAI에 대해 자동 추적합니다.

### 추적되는 메서드 {#traced-methods-21}

OpenAI 통합은 `OpenAIClient`에서 스트리밍 호출을 포함한 다음 메서드를 계측합니다.

- [완료][3]:
  - `openAiClient.completions().create()`
  - `openAiClient.completions().createStreaming()`
  - `openAiClient.async().completions().create()`
  - `openAiClient.async().completions().createStreaming()`
- [채팅 완료][4]:
  - `openAiClient.chat().completions().create()`
  - `openAiClient.chat().completions().createStreaming()`
  - `openAiClient.async().chat().completions().create()`
  - `openAiClient.async().chat().completions().createStreaming()`
- [임베딩][5]:
  - `openAiClient.embeddings().create()`
  - `openAiClient.async().embeddings().create()`
- [응답][6]:
  - `openAiClient.responses().create()`
  - `openAiClient.responses().createStreaming()`
  - `openAiClient.async().responses().create()`
  - `openAiClient.async().responses().createStreaming()`

공급자(OpenAI vs Azure OpenAI)는 `ClientOptions`에 구성된 `baseUrl`에 따라 자동으로 탐지됩니다. 모든 메서드는 블로킹 및 비동기(CompletableFuture 기반) 버전을 지원합니다.

[1]: /ko/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/embeddings
[6]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI Agents" level="h3" expanded=false id="openai-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
OpenAI Agents 통합은 [OpenAI Agents SDK][2]의 [내장 추적][1]을
Agent Observability 형식으로 변환하고 Datadog 트레이스 프로세서를 추가하여 Agent Observability 제품으로 전송합니다.

**패키지 이름:** `openai-agents`\
**통합 이름:** `openai_agents`

지원되는 작업은 다음과 같습니다.
- [`traces`][3]
- [`agent`][4]
Datadog의 [OpenAI](#openai) 통합을 사용하는 - [`generation`][5]
- [`response`][6]
- [`guardrail`][7]
- [`handoff`][8]
- [`function`][9]
- [`custom`][10]

[1]: https://openai.github.io/openai-agents-python/tracing/
[2]: https://openai.github.io/openai-agents-python/
[3]: https://openai.github.io/openai-agents-python/ref/tracing/traces/
[4]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.agent_span
[5]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.generation_span
[6]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.response_span
[7]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.guardrail_span
[8]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.handoff_span
[9]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.function_span
[10]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.custom_span
{{% /tab %}}

{{% tab "Node.js" %}}
OpenAI Agents 통합은 [JavaScript용 OpenAI Agents SDK][1]에 Datadog 트레이스 프로세서를 추가합니다. SDK의 내장 트레이스 및 스팬을 Agent Observability 트레이스로 변환합니다.

**패키지 이름:** `@openai/agents`\
**통합 이름:** `openai-agents`

이 통합은 스트리밍 에이전트 실행을 포함한 다음 작업을 지원합니다.

- 트레이스(워크플로)
- 에이전트 실행
- LLM 생성 및 응답
- 안전장치
- 핸드오프
- 함수 도구
- 사용자 지정 스팬

Datadog 트레이스 프로세서가 이러한 작업을 수신할 수 있도록 SDK의 [내장 추적][1]을 활성화 상태로 유지하세요.

[1]: https://openai.github.io/openai-agents-js/guides/tracing/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Pydantic AI" level="h3" expanded=false id="pydantic-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
Pydantic AI 통합은 [Pydantic AI][1] 에이전트 프레임워크를 통해 이루어지는 에이전트 호출 및 도구 호출을 계측합니다.

**패키지 이름:** `pydantic-ai`\
**통합 이름:** `pydantic_ai`

### 추적되는 메서드 {#traced-methods-22}

Pydantic AI 통합은 다음 메서드를 계측합니다.

- [에이전트 호출][2](에이전트와 관련된 모든 도구 또는 도구 세트 포함):
  - `agent.Agent.iter`(`agent.Agent.run` 및 `agent.Agent.run_sync` 추적 포함)
  - `agent.Agent.run_stream`

[1]: https://ai.pydantic.dev/
[2]: https://ai.pydantic.dev/agents/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Strands Agents" level="h3" expanded=false id="strands-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
[v1.11.0][1]부터 [Strands Agents][2]는 [OpenTelemetry GenAI 의미 규약 v1.37][3]을 준수하는 스팬을 네이티브로 내보내며, Agent Observability는 Datadog SDK 없이도 이 스팬을 자동으로 수집합니다.

설정 지침 및 전체 예시는 [OpenTelemetry 계측 - Strands Agents 사용][4]을 참조하세요.

[1]: https://github.com/strands-agents/sdk-python/releases/tag/v1.11.0
[2]: https://strandsagents.com
[3]: https://opentelemetry.io/docs/specs/semconv/gen-ai/
[4]: /ko/llm_observability/instrument/otel_instrumentation#using-strands-agents
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vercel AI SDK" level="h3" expanded=false id="vercel-ai-sdk" %}}
{{< tabs >}}
{{% tab "Node.js" %}}
[Vercel AI SDK][1] 통합은 기본 코어 [Vercel AI SDK][2]가 생성한 OpenTelemetry 스팬을 가로채 Agent Observability 스팬으로 변환하여 텍스트 및 객체 생성, 임베딩, 도구 호출을 자동으로 추적합니다.

**패키지 이름:** `ai`\
**통합 이름:** `ai`

### 추적되는 메서드 {#traced-methods-23}
- [텍스트 생성][3]:
  - `generateText`
  - `streamText`
- [객체 생성][4]:
  - `generateObject`
  - `streamObject`
- [Embedding][5]:
  - `embed`
  - `embedMany`
- [도구 호출][6]:
  - `tool.execute`

### Vercel AI Core SDK 텔레메트리 {#vercel-ai-core-sdk-telemetry}

이 통합은 [`experimental_telemetry` 옵션][7] 아래에서 추적되는 각 메서드에 전달된 트레이서를 자동으로 패치합니다. `experimental_telemetry` 구성이 전달되지 않아도 이 통합은 Agent Observability 스팬을 전송할 수 있도록 해당 구성을 활성화합니다.

```javascript
require('dd-trace').init({
  llmobs: {
    mlApp: 'my-ml-app',
  }
});

const { generateText } = require('ai');
const { openai } = require('@ai-sdk/openai');

async function main () {
  let result = await generateText({
    model: openai('gpt-4o'),
    ...
    experimental_telemetry: {
      isEnabled: true,
      tracer: someTracerProvider.getTracer('ai'), // this tracer will be patched to format and send created spans to Agent Observability
    }
  });

  result = await generateText({
    model: openai('gpt-4o'),
    ...
  }); // since no tracer is passed in, the integration will enable it to still send Agent Observability spans
}
```

**참고**: `experimental_telemetry.isEnabled`가 `false`로 설정된 경우 이 통합은 이를 활성화하지 않으며 Agent Observability로 스팬을 전송하지 않습니다.

[1]: /ko/integrations/vercel-ai-sdk
[2]: https://ai-sdk.dev/docs/introduction
[3]: https://ai-sdk.dev/docs/ai-sdk-core/generating-text
[4]: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
[5]: https://ai-sdk.dev/docs/ai-sdk-core/embeddings
[6]: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
[7]: https://ai-sdk.dev/docs/ai-sdk-core/telemetry
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vertex AI" level="h3" expanded=false id="vertex-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Vertex AI 통합][1]은 [Google Vertex AI Python SDK][2]를 통해 이루어지는 콘텐츠 생성 및 채팅 메시지 호출을 자동으로 추적합니다.

**패키지 이름:** `vertexai`\
**통합 이름:** `vertexai`

### 추적되는 메서드 {#traced-methods-24}

Vertex AI 통합은 다음 메서드를 계측합니다.

- [콘텐츠 생성][3](스트리밍 호출 포함):
  - `model.generate_content()`
  - `model.generate_content_async()`

- [채팅 메시지][4](스트리밍 호출 포함):
  - `chat.send_message()`
  - `chat.send_message_async()`

[1]: /ko/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_preview_generative_models_GenerativeModel_generate_content_summary
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_generative_models_ChatSession_send_message_summary
{{% /tab %}}

{{% tab "Node.js" %}}
[Vertex AI 통합][1]은 [Google Vertex AI Node.js SDK][2]를 통해 이루어지는 콘텐츠 생성 및 채팅 메시지 호출을 자동으로 추적합니다.

**패키지 이름:** `@google-cloud/vertexai`\
**통합 이름:** `google-cloud-vertexai`

### 추적되는 메서드 {#traced-methods-25}

Vertex AI 통합은 다음 메서드를 계측합니다.

- [콘텐츠 생성][3]:
  - `model.generateContent()`
  - `model.generateContentStream()`
- [채팅 메시지][4]:
  - `chat.sendMessage()`
  - `chat.sendMessageStream()`

[1]: /ko/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-text-prompt-requests
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-multiturn-chat-requests
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="vLLM" level="h3" expanded=false id="vllm" %}}
{{< tabs >}}
{{% tab "Python" %}}
vLLM 통합은 [vLLM][1] 추론 엔진에서 요청 처리 및 토큰 생성을 자동으로 추적합니다. 모델 이름, 입력 및 출력 토큰, 지연 시간 메트릭(첫 번째 토큰까지의 시간, 대기 시간, 프리필 시간, 디코드 시간, 추론 시간)을 캡처합니다.

**패키지 이름:** `vllm`\
**통합 이름:** `vllm`

### 추적되는 메서드 {#traced-methods-26}

vLLM 통합은 `LLMEngine`(오프라인) 및 `AsyncLLM`(온라인) 모두에서 다음 메서드를 계측합니다.

- 입력 처리:
  - `Processor.process_inputs`
- 출력 처리:
  - `OutputProcessor.process_outputs`

[1]: https://docs.vllm.ai/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

## LLM 통합 활성화 또는 비활성화 {#enable-or-disable-llm-integrations}

모든 통합은 **기본적으로 활성화됨** 상태입니다.

### 모든 LLM 통합 비활성화 {#disable-all-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
[인코드 SDK 설정][1]을 사용하고 `integrations_enabled=False`를 지정하세요.

**예시**: 모든 LLM 통합을 비활성화하는 인코드 SDK 설정

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)
```

[1]: /ko/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
[인코드 SDK 설정][1]을 사용하고 `plugins: false`를 지정하세요.

**예시**: 모든 LLM 통합을 비활성화하는 인코드 SDK 설정

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
```

[1]: /ko/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

### 특정 LLM 통합만 활성화 {#only-enable-specific-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
1. [인코드 SDK 설정][1]을 사용하고 `integrations_enabled=False`로 모든 통합을 비활성화합니다.
2. `ddtrace.patch()`로 일부 통합을 수동으로 활성화합니다.

**예시**: LangChain 통합만 활성화하는 인코드 SDK 설정

```python
from ddtrace import patch
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)

patch(langchain=True)
```

[1]: /ko/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. [인코드 SDK 설정][1]을 사용하고 `plugins: false`로 모든 통합을 비활성화합니다.
2. `use()`로 일부 통합을 수동으로 활성화합니다.

**예시**: LangChain 통합만 활성화하는 인코드 SDK 설정

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
tracer.use('langchain', true);
```

[1]: /ko/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

라이브러리 패치 및 스팬을 시작하는 통합을 보다 구체적으로 제어하려면 다음 환경 변수를 설정할 수 있습니다.

{{< tabs >}}
{{% tab "Python" %}}

`DD_PATCH_MODULES`
: 패치를 활성화하거나 비활성화할 모듈의 쉼표 구분 목록입니다. 기본 패치 동작을 재정의합니다. `module:true,module:false` 형식을 사용하세요. 버전 2.17.4 이상에서 사용 가능합니다.<br>
**예시**: `DD_PATCH_MODULES=openai:false,langchain:false`

{{% /tab %}}

{{% tab "Node.js" %}}

`DD_TRACE_DISABLED_INSTRUMENTATIONS`
: 트레이서 초기화 시 패치되지 않는 라이브러리 이름의 쉼표 구분 문자열입니다.<br>
**예시**: `DD_TRACE_DISABLED_INSTRUMENTATIONS=openai,http`

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/instrument/sdk
[2]: /ko/llm_observability/quickstart/