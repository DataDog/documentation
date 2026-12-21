---
description: 플러그인이나 가드레일을 추가하여 Amazon Strands 기반 에이전트와 LiteLLM Proxy를 통과하는 모델 트래픽을
  AI Guard로 보호하세요.
title: 수동 통합
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

AI Guard 수동 통합은 Datadog SDK가 자동으로 계측하지 않는 프레임워크 기반 에이전트를 보호합니다. 프레임워크에 AI Guard 구성 요소를 등록하면 프레임워크가 각 모델 호출 및 도구 호출을 AI Guard로 보내 평가합니다.

AI Guard는 다음과 같은 두 가지 수동 통합을 제공합니다.

- **Amazon Strands**: 애플리케이션 코드에서 Strands 에이전트에 추가하는 플러그인입니다.
- **LiteLLM Proxy**: LiteLLM Proxy 구성에 추가하는 가드레일입니다. LiteLLM Proxy는 프록시를 통해 라우팅되는 모든 에이전트의 모델 트래픽을 평가하므로, 프록시 뒤에 있는 에이전트는 어떤 프로그래밍 언어로든 작성할 수 있습니다.

## 지원되는 프레임워크 및 라이브러리 {#supported-frameworks-and-libraries}

수동 통합은 특정 프레임워크 및 Datadog SDK 버전에서만 작동합니다. 수동 통합이 적용되는지 확인하려면 에이전트의 프레임워크를 확인하세요.

| 언어 | 프레임워크 | 프레임워크 버전 | Datadog SDK 버전 |
| --- | --- | --- | --- |
| Python | Amazon Strands | `strands-agents` 1.29.0 이상 | `dd-trace-py` 4.13.0 이상 |
| Python | LiteLLM Proxy | `litellm` 1.78.5 이상 | `dd-trace-py` 4.13.0 이상 |

LiteLLM Proxy의 경우, 언어 및 Datadog SDK 버전은 프록시를 통해 트래픽을 라우팅하는 에이전트가 아닌 프록시 자체에 적용됩니다.

다른 프레임워크의 경우 [자동 통합][1]을 확인하세요. 사용 중인 프레임워크를 지원하는 통합이 없는 경우 [SDK][2]를 사용하세요.

### 평가된 작업 {#evaluated-operations}

각각의 수동 통합은 특정 지점에서 에이전트의 활동을 평가하며 통합은 각 지점마다 차단에 다르게 대응합니다. AI Guard가 무엇을 다루는지, 차단이 에이전트에 어떤 영향을 미치는지 이해하려면 이러한 항목을 확인하세요.

Amazon Strands 통합은 다음 Strands 이벤트를 평가합니다.

| 이벤트 | AI Guard 평가 항목 | AI Guard 차단 시 동작 |
| --- | --- | --- |
| `BeforeModelCallEvent` | 각 모델 호출 전의 시스템 프롬프트 및 대화 기록입니다. | 플러그인이 `AIGuardAbortError`를 발생시킵니다. |
| `AfterModelCallEvent` | 모델의 응답 텍스트입니다. | 플러그인이 `AIGuardAbortError`를 발생시킵니다. |
| `BeforeToolCallEvent` | 대화 기록 및 보류 중인 도구 호출입니다. | 플러그인이 도구 호출을 취소하고 에이전트에게 취소 메시지를 반환합니다. |
| `AfterToolCallEvent` | 대화 기록, 도구 호출 및 도구 결과입니다. | 플러그인이 도구 결과를 차단된 메시지로 대체합니다. |

LiteLLM Proxy 통합은 프록시 구성에서 설정한 각 모드의 트래픽을 평가합니다.

| 모드 | AI Guard 평가 항목 | AI Guard 차단 시 동작 |
| --- | --- | --- |
| `pre_call` | 프록시가 모델에 요청을 보내기 전의 도구 호출을 포함한 요청 메시지입니다. | 프록시가 요청을 거부합니다. |
| `during_call` | 모델 호출과 병렬로 평가되는 요청 메시지입니다. | 프록시가 요청을 거부합니다. |
| `post_call` | 모델의 응답과 `pre_call` 또는 `during_call` 평가 시 사용한 요청 메시지입니다. | 프록시가 응답을 거부합니다. |

### 제한 사항 {#limitations}

수동 통합을 통한 일부 활동은 평가되지 않거나 차단할 수 없습니다. 수동 통합에만 의존하기 전에 다음 제한 사항을 검토하세요.

- AI Guard가 오류를 반환하거나 응답하지 않는 경우에도 2가지 통합 모두 요청이 진행되도록 허용합니다.
- Amazon Strands 플러그인은 이미지, 문서 또는 비디오를 평가하지 않습니다. 플러그인은 텍스트 이외 콘텐츠에 대한 플레이스홀더를 보냅니다.
- LiteLLM Proxy 가드레일은 스트리밍된 응답을 차단할 수 없습니다. `post_call`을 사용하면 AI Guard는 프록시가 모든 청크를 클라이언트에 전달한 후에만 스트리밍된 응답을 평가합니다.
- LiteLLM Proxy 가드레일이 `post_call` 모드에서만 실행되는 경우, AI Guard는 요청 메시지 없이 응답을 평가합니다. `post_call`을 `pre_call` 또는 `during_call`과 결합하여 AI Guard가 전체 대화를 확인할 수 있도록 하세요.

## Amazon Strands 통합 사용 {#enable-amazon-strands-integrations}

보호하려는 각 Strands 에이전트에 Amazon Strands 통합을 사용하여 에이전트의 모든 모델 호출과 도구 호출이 평가를 위해 AI Guard로 전달되도록 합니다.

**시작하기 전에**: [전제 조건 확인][3]과 [API 및 애플리케이션 키 생성][4]을 수행하고 애플리케이션에 [지원되는 Datadog SDK 버전](#supported-frameworks-and-libraries)을 설치합니다.

1. 애플리케이션 환경에 다음 환경 변수를 설정합니다.

   | 변수 | 값 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. 이 값이 없으면 AI Guard 스팬에 평가된 메시지가 포함되지 않습니다. |
   | `DD_API_KEY` | Datadog API 키입니다. |
   | `DD_APP_KEY` | `ai_guard_evaluate` 범위가 있는 애플리케이션 키입니다. |
   | `DD_SERVICE` | 에이전트가 APM에 보고하는 서비스 이름입니다. |
   | `DD_ENV` | 환경 이름입니다. |

1. 애플리케이션 코드에서 생성하는 각 Strands 에이전트에 AI Guard 플러그인을 추가합니다.

   ```python
   from strands import Agent
   from ddtrace.aiguard.integrations.strands import AIGuardStrandsPlugin

   agent = Agent(
       model=model,
       # Send each model call and tool call to AI Guard.
       plugins=[AIGuardStrandsPlugin()],
   )
   ```

   `AIGuardStrandsPlugin()`에서는 다음 선택적 인수를 허용합니다.

   - `detailed_error=True`: 차단된 메시지에 AI Guard의 판단 사유를 추가합니다. 기본값: `False`.
   - `raise_error_on_tool_calls=True`: 도구 호출을 취소하거나 도구 결과를 대체하는 대신 차단된 도구 호출에 대해 `AIGuardAbortError`를 발생시킵니다. 기본값: `False`.

**다음 단계** [AI Guard 스팬에 대한 보존 필터를 생성][5]하고 필요시 [AI Guard 스팬에 대한 액세스를 제한][6]한 다음 [설정을 확인][7]합니다.

## LiteLLM Proxy 통합 사용 {#litellm-proxy}

각 LiteLLM Proxy에 LiteLLM Proxy 통합을 사용하여 에이전트가 사용하는 언어와 관계없이 프록시를 통해 라우팅되는 모든 에이전트의 모델 트래픽을 AI Guard가 평가하도록 합니다.

**시작하기 전에**: [전제 조건 확인][3]과 [API 및 애플리케이션 키 생성][4]을 수행하고 LiteLLM Proxy 환경에 [지원되는 Datadog SDK 버전](#supported-frameworks-and-libraries)을 설치합니다. 보호하려는 에이전트는 반드시 프록시를 통해 모델 요청을 보내야 합니다.

1. LiteLLM Proxy 환경에서 다음 환경 변수를 설정합니다.

   | 변수 | 값 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. 이 값이 없으면 AI Guard 스팬에 평가된 메시지가 포함되지 않습니다. |
   | `DD_API_KEY` | Datadog API 키입니다. |
   | `DD_APP_KEY` | `ai_guard_evaluate` 범위가 있는 애플리케이션 키입니다. |
   | `DD_SERVICE` | 프록시의 서비스 이름입니다. |
   | `DD_ENV` | 환경 이름입니다. |

   프록시를 통해 라우팅되는 모든 에이전트는 이러한 `DD_SERVICE` 및 `DD_ENV` 값을 공유합니다. AI Guard는 프록시 뒤에 있는 모든 에이전트에 동일한 정책을 적용하며, 해당 에이전트의 AI Guard 스팬은 프록시 서비스 아래에 표시됩니다.

1. LiteLLM Proxy 구성 파일의 디렉터리에 AI Guard 가드레일을 가져오는 `guardrails.py` 파일을 만듭니다.

   ```python
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

1. LiteLLM Proxy 구성 파일의 `guardrails` 섹션에 가드레일을 추가합니다.

   ```yaml
   guardrails:
     - guardrail_name: datadog_ai_guard
       litellm_params:
         guardrail: guardrails.DatadogAIGuardGuardrail
         # Evaluate each request before the model call and each response after it.
         mode: [pre_call, post_call]
         # Run the guardrail on every request, not only on requests that name it.
         default_on: true
   ```

   `default_on: true`를 설정하지 않으면 LiteLLM Proxy는 `guardrails` 필드에 가드레일이 명시된 요청에 대해서만 가드레일을 실행합니다. 다른 모드에 대해서는 [평가된 작업](#evaluated-operations) 섹션을 참조하세요.

1. LiteLLM Proxy를 다시 시작하여 프록시가 가드레일을 로드하도록 합니다.

LiteLLM Proxy 가드레일에 대한 자세한 내용은 [LiteLLM 사용자 지정 가드레일 문서][8]를 참조하세요.

**다음 단계** [AI Guard 스팬에 대한 보존 필터를 생성][5]하고 필요시 [AI Guard 스팬에 대한 액세스를 제한][6]한 다음 [설정을 확인][7]합니다.

[1]: /ko/security/ai_guard/setup/automatic_integrations/
[2]: /ko/security/ai_guard/setup/sdk/
[3]: /ko/security/ai_guard/setup/#prerequisites
[4]: /ko/security/ai_guard/setup/#create-keys
[5]: /ko/security/ai_guard/setup/#retention-filter
[6]: /ko/security/ai_guard/setup/#limit-access
[7]: /ko/security/ai_guard/setup/#verify
[8]: https://docs.litellm.ai/docs/proxy/guardrails/custom_guardrail