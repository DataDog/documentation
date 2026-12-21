---
description: 코드에 평가 호출을 추가하지 않고도 AI Guard를 사용하여 지원되는 AI 프레임워크 및 클라이언트 라이브러리로 구축된 에이전트를
  보호하세요.
title: 자동 통합
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

AI Guard 자동 통합을 사용하면 코드에 AI Guard 평가 호출을 추가하지 않고도 지원되는 AI 프레임워크 및 클라이언트 라이브러리로 구축된 에이전트를 보호할 수 있습니다. 에이전트가 지원되는 패키지를 호출하는 경우, 수동으로 평가 호출을 추가하는 대신 환경 변수와 Datadog SDK 구성을 통해 AI Guard를 활성화합니다.

Datadog SDK가 로드된 상태로 애플리케이션이 시작되면, SDK는 지원되는 패키지를 감지하고 계측합니다. SDK는 계측된 각 모델 호출 및 도구 호출을 평가를 위해 AI Guard로 보냅니다.

## 지원되는 프레임워크 및 라이브러리 {#supported-frameworks-and-libraries}

자동 통합은 특정 패키지 및 버전에서만 작동합니다. 에이전트의 패키지를 확인하여 자동 통합이 적용되는지 확인하세요.

| 언어 | 패키지 | 패키지 버전 | Datadog SDK 버전 |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 이상 | `dd-trace-py` 4.13.0 이상 |
| Python | OpenAI | 1.102.0 이상 | `dd-trace-py` 4.13.0 이상 |
| Python | Anthropic | 0.28.0 이상 | `dd-trace-py` 4.13.0 이상 |
| Node.js | AI SDK | v6 이상 | `dd-trace-js` 5.122.0 이상 또는 6.11.0 이상 |
| Node.js | OpenAI | 4.87.0 이상 | `dd-trace-js` 5.122.0 이상 또는 6.11.0 이상 |
| Node.js | Anthropic | 0.14.0 이상 | `dd-trace-js` 5.122.0 이상 또는 6.11.0 이상 |
| Ruby | RubyLLM | 2.0.0 이상 | `dd-trace-rb` 2.44.0 이상 |

자동 통합은 Java를 지원하지 않습니다. Java 에이전트의 경우 [SDK][1]를 사용하세요. Amazon Strands 및 LiteLLM Proxy의 경우 [수동 통합][2]을 사용하세요.

Python에서 LangChain이 OpenAI와 같은 지원되는 제공업체 SDK를 호출하는 경우, AI Guard는 LangChain 통합을 통해 해당 호출을 한 번 평가합니다.

### 평가된 작업 {#evaluated-operations}

각 자동 통합은 특정 작업 세트를 평가하므로, 에이전트가 호출하는 작업을 확인하여 AI Guard가 해당 작업을 다루는지 확인하세요. 다른 호출을 평가하려면 코드에 [SDK][1] 호출을 추가하세요.

| 언어 | 패키지 | 평가된 작업 |
| --- | --- | --- |
| Python | LangChain | LLM `invoke()` 및 `ainvoke()`, 채팅 모델 `invoke()` 및 `ainvoke()`, 그리고 LangChain 에이전트가 실행하기로 결정한 도구 호출. 도구 호출 평가는 AgentExecutor 에이전트를 다루며, `dd-trace-py` 4.12.0 이상에서는 LangChain 1.0 이상의 `create_agent` 에이전트도 다룹니다. |
| Python | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()`, `client.responses.create()` 및 `client.responses.parse()`. |
| Python | Anthropic | `client.messages.create()` 및 `client.messages.stream()`. `anthropic` 패키지 0.37.0 이상에서는 `client.beta.messages.create()` 및 `client.beta.messages.stream()`도 지원됩니다. |
| Node.js | AI SDK | `generateText`, `streamText`, `generateObject`, `streamObject`에서 발생하는 모델 호출(해당 호출에 포함된 도구 호출 및 도구 결과 포함). |
| Node.js | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()` 및 `client.responses.create()`. |
| Node.js | Anthropic | `client.messages.create()`. `@anthropic-ai/sdk` 패키지 0.33.0 이상에서는 `client.beta.messages.create()`도 지원됩니다. |
| Ruby | RubyLLM | `RubyLLM::Chat#ask` 및 `RubyLLM::Chat#complete`(모델이 요청하는 도구 호출 포함). |

### 스트리밍 응답 {#streamed-responses}

스트리밍 응답은 모델이 생성하는 동안 한꺼번에 전달되지 않고 여러 부분으로 나뉘어 전달됩니다. 기본적으로 AI Guard는 스트리밍 모델 응답을 평가하지 않으므로, 에이전트가 응답을 스트리밍하는 경우 모델의 출력이 평가 없이 사용자에게 전달됩니다.

스트리밍 응답 평가를 활성화하려면 `DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true`을 설정하세요. 그러면 Datadog SDK가 AI Guard가 결과를 반환할 때까지 각 스트리밍 응답을 버퍼링하며, 버퍼링으로 인해 첫 번째 토큰이 지연됩니다.

스트리밍 응답 평가는 지정된 Datadog SDK 버전의 다음 패키지에서 지원됩니다.

| 언어 | 패키지 | Datadog SDK 버전 |
| --- | --- | --- |
| Python | OpenAI 및 Anthropic | `dd-trace-py` 4.12.0 이상 |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 이상 또는 6.16.0 이상 |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 이상 또는 6.17.0 이상 |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 이상 또는 6.19.0 이상 |

AI Guard는 LangChain 또는 RubyLLM의 스트리밍 응답을 평가하지 않습니다.

## 자동 통합 활성화 {#enable-automatic-integrations}

Datadog SDK가 에이전트의 모델 호출과 도구 호출 중 지원되는 모든 호출을 평가용으로 AI Guard에 전송하도록 자동 통합을 활성화하세요.

**시작하기 전**: [필수 구성 요소 확인][3], [API 및 애플리케이션 키 생성][4]을 수행하고 애플리케이션에 [지원되는 Datadog SDK 버전](#supported-frameworks-and-libraries)을 설치합니다.

1. 애플리케이션 환경에 다음 환경 변수를 설정합니다.

   | 변수 | 값 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. 이 값이 없으면 AI Guard는 아무것도 평가하지 않습니다. |
   | `DD_API_KEY` | Datadog API 키입니다. |
   | `DD_APP_KEY` | `ai_guard_evaluate` 범위가 있는 애플리케이션 키 |
   | `DD_SERVICE` | 에이전트가 APM에 보고하는 서비스 이름 |
   | `DD_ENV` | 환경 이름 |

   <div class="alert alert-tip">Python에서 다른 통합을 끄지 않고 하나의 통합에 대해서만 AI Guard를 끄려면 적절한 변수를 다음 값으로 설정합니다. <code>false</code>: <code>DD_AI_GUARD_OPENAI_ENABLED</code>, <code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>또는 <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>대신 사용합니다.</div>

1. Datadog SDK가 로드된 상태로 애플리케이션을 시작합니다.

   - **Python**: `ddtrace-run`으로 애플리케이션을 실행하거나 애플리케이션의 첫 번째 import로 `import ddtrace.auto`를 추가합니다.
   - **Node.js**: `node --require dd-trace/init`로 애플리케이션을 시작하거나 다른 모듈이 로드되기 전에 `require('dd-trace').init()`를 호출합니다.
   - **Ruby**: Datadog 구성에서 RubyLLM 통합을 활성화합니다. RubyLLM은 자동으로 계측되지 않으므로 `require 'datadog/auto_instrument'`만으로는 RubyLLM 통합이 활성화되지 않습니다. 이 블록을 Datadog 구성에 추가합니다.

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   다른 로딩 옵션은 [해당 언어의 트레이싱 설정][5]을 참조하세요.

**다음 단계** [AI Guard 스팬에 대한 보존 필터를 생성][6]하고, 선택적으로 [AI Guard 스팬에 대한 액세스를 제한][7]한 다음, [설정을 확인][8]합니다.

[1]: /ko/security/ai_guard/setup/sdk/
[2]: /ko/security/ai_guard/setup/manual_integrations/
[3]: /ko/security/ai_guard/setup/#prerequisites
[4]: /ko/security/ai_guard/setup/#create-keys
[5]: /ko/tracing/trace_collection/
[6]: /ko/security/ai_guard/setup/#retention-filter
[7]: /ko/security/ai_guard/setup/#limit-access
[8]: /ko/security/ai_guard/setup/#verify