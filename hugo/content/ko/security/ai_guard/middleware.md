---
description: 미들웨어를 사용하여 Python 애플리케이션에서 AI Guard 평가를 건너뛰거나, 태그를 지정하거나, 로그에 기록하세요.
title: 미들웨어를 통한 평가 제어
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

AI Guard 미들웨어를 사용하면 Python 코드에서 AI Guard가 평가할 요청을 결정하고 각 평가 전후에 자체 로직을 실행할 수 있습니다. 미들웨어를 사용하여 신뢰하는 트래픽에 대한 평가를 건너뛰거나, 평가에 사용자 지정 태그를 추가하거나, 평가 결과를 로그에 기록하세요. 서비스에 대한 AI Guard 정책은 여전히 무엇이 안전하지 않은지, 그리고 AI Guard가 안전하지 않은 요청을 차단할지 여부를 결정합니다.

## 지원되는 SDK 버전 {#supported-sdk-versions}

미들웨어는 자동 또는 수동 통합이나 SDK로 계측된 Python 애플리케이션에서 지원됩니다. 미들웨어에는 `dd-trace-py` 4.17.0 이상이 필요합니다.

Node.js, Java 및 Ruby용 Datadog SDK는 미들웨어를 지원하지 않습니다.

## 미들웨어 등록 {#register-middleware}

애플리케이션 시작 시 미들웨어를 등록하여 이후의 모든 AI Guard 평가 전후에 미들웨어가 실행되도록 하세요.

미들웨어 클래스는 등록된 순서대로 실행됩니다.

미들웨어 오류는 애플리케이션을 중단시키지 않습니다. 훅에서 예외가 발생하면 SDK는 해당 예외를 무시하고 디버그 수준의 로그에 기록합니다. `should_evaluate`에서 예외가 발생하면 AI Guard가 요청을 평가합니다.

**시작하기 전에**: 애플리케이션에 [AI Guard를 설정][1]하세요.

1. `AIGuardMiddleware`의 서브클래스를 만들고 하나 이상의 훅을 재정의하세요.

   | 훅 | 실행 시점 | 훅 사용 목적 |
   | --- | --- | --- |
   | `should_evaluate(context)` | 평가가 시작되기 전, AI Guard가 스팬을 생성하기 전입니다. | `False`을 반환하여 평가를 건너뜁니다. `None`을 포함한 다른 반환 값은 평가가 실행되도록 합니다. |
   | `pre_evaluate(context)` | AI Guard 스팬 내부, AI Guard 요청 직전. | AI Guard 스팬에 태그를 추가하거나 `post_evaluate`에 사용할 값을 저장하세요. |
   | `post_evaluate(context)` | 평가가 완료된 후 AI Guard가 요청을 허용, 거부, 차단하거나 요청이 실패하더라도 한 번 실행됩니다. | 결과를 로그에 기록하거나 집계하거나 태그를 지정하세요. |

   각 훅이 `context`에서 읽을 수 있는 값은 [훅 속성](#hook-attributes) 섹션을 참조하세요.

1. 애플리케이션 시작 시 `register_middleware`를 사용하여 미들웨어 클래스의 인스턴스를 등록하세요.

   ```python
   from ddtrace.aiguard.middleware import AIGuardMiddleware, EvaluationDirection, register_middleware


   class InputOnly(AIGuardMiddleware):
       """Evaluate the messages sent to the model, not the model responses."""

       def should_evaluate(self, context):
           return context.request.direction is EvaluationDirection.INPUT


   register_middleware(InputOnly())
   ```

   LiteLLM Proxy를 사용하는 경우 프록시 뒤의 에이전트가 아닌 프록시 프로세스에 미들웨어를 등록하세요. 프록시가 가져올 수 있는 별도의 Python 모듈에 미들웨어를 정의하세요(예: 프록시의 `PYTHONPATH`에 있는 모듈). 그런 다음 AI Guard 가드레일을 가져오는 `guardrails.py` 파일에서 해당 모듈을 가져오세요. LiteLLM Proxy는 `guardrails.py`를 두 번 이상 로드할 수 있지만, Python은 해당 모듈을 한 번만 가져오므로 미들웨어는 한 번만 등록됩니다.

   ```python
   # aiguard_middleware.py, on the proxy's PYTHONPATH
   from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


   class InputOnly(AIGuardMiddleware):
       ...


   register_middleware(InputOnly())
   ```

   ```python
   # guardrails.py
   import aiguard_middleware  # noqa: F401
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

등록된 미들웨어는 등록 취소할 수 없습니다. 미들웨어를 제거하려면 코드에서 `register_middleware` 호출을 제거하세요.

## 신뢰할 수 있는 트래픽에 대한 평가 건너뛰기 {#skip-evaluations-for-trusted-traffic}

특정 통합을 통한 호출이나 내부 경로에 대한 요청과 같이 신뢰하는 트래픽에 대해서는 평가를 건너뜁니다.

<div class="alert alert-warning">건너뛴 요청은 평가 없이 모델로 전달되며, 어떤 AI Guard 스팬에도 건너뛴 요청이 기록되지 않습니다. 신뢰하는 요청만 건너뛰세요.</div>

**시작하기 전에**: `dd-trace-py` 4.17.0 이상을 사용하는 Python 애플리케이션에 [미들웨어를 등록](#register-middleware)하세요.

1. 요청을 건너뛰려면 미들웨어 클래스에서 `should_evaluate`를 재정의하여 메서드가 건너뛸 각 요청에는 `False`를, 다른 모든 요청에는 `True`를 반환하도록 하세요.

   [훅 속성](#hook-attributes) 섹션의 값(예: 통합을 나타내는 `context.request.integration` 또는 `context.local_root_span`의 HTTP 경로)은 각 요청을 식별합니다.

미들웨어 클래스가 요청을 건너뛴 후:

- SDK 호출은 사유가 `skipped by middleware`인 `ALLOW` 작업과 원본 메시지를 반환하며, 공격 범주나 Sensitive Data Scanner 탐지 결과는 반환하지 않습니다. 건너뛴 요청은 AI Guard에 도달하지 않으므로 민감한 데이터 가림 처리가 적용되지 않습니다. `result.messages`를 모델로 전달하면 모델은 가림 처리되지 않은 메시지를 수신합니다.
- 나중에 등록된 미들웨어 클래스는 요청을 확인하지 않습니다.
- 요청에 대해 `post_evaluate` 훅이 실행되지 않습니다.

어떤 요청이 건너뛰어지는지 확인하려면 [미들웨어 확인](#verify-middleware) 섹션을 참조하세요.

예를 들어, 이 미들웨어 클래스는 LangChain 통합을 통한 호출과 `/internal/summarize` 경로에 대한 요청을 건너뜁니다.

```python
from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


class SkipInternalTraffic(AIGuardMiddleware):
    def should_evaluate(self, context):
        # Skip calls made through the LangChain integration.
        if context.request.integration == "langchain":
            return False
        # Skip requests served by an internal route.
        root = context.local_root_span
        if root is not None and root.get_tag("http.route") == "/internal/summarize":
            return False
        return True


register_middleware(SkipInternalTraffic())
```

## 평가 태그 지정 및 로그 기록 {#tag-and-log-evaluations}

통합에서 제공하는 평가에 SDK 호출과 동일한 사용자 지정 태그를 지정하고, 실패하거나 AI Guard가 허용하지 않는 평가에 대한 자체 기록을 유지하세요.

<div class="alert alert-info">SDK는 미들웨어가 AI Guard 스팬에 설정한 태그를 필터링하지 않습니다. 키를 절대 설정하지 마세요 <code>ai_guard</code> 또는 다음 접두사가 붙은 키를 <code>ai_guard.</code> 사용하지 마세요. 해당 키를 사용하면 Datadog에서 평가가 잘못 보고됩니다.</div>

**시작하기 전에**: `dd-trace-py` 4.17.0 이상을 사용하는 Python 애플리케이션에 [미들웨어를 등록](#register-middleware)하세요.

1. 미들웨어 클래스에서 다음 훅 중 하나 또는 둘 다 재정의하세요.

   - **평가에 태그를 지정하려면**, `pre_evaluate`를 재정의하고 `context.ai_guard_span`에 태그를 설정하세요. 태그 값이 애플리케이션 요청에서 오는 경우 `context.local_root_span`에서 값을 읽으세요.
   - **평가 결과를 로그에 기록하려면**, `post_evaluate`를 재정의하고 `context.result`를 읽으세요. 요청이 실패하면 `context.result`은 `None`이고, `context.error`에는 예외가 담깁니다.

사용자 지정 태그로 평가를 검색하려면 [사용자 지정 태그로 평가 찾기][2]를 참조하세요.

예를 들어, 이 미들웨어 클래스는 애플리케이션 요청 스팬에서 AI Guard 스팬으로 테넌트 태그를 복사하고, 실패하거나 AI Guard가 허용하지 않는 모든 평가를 로그에 기록합니다.

```python
import logging

from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware

log = logging.getLogger(__name__)


class TenantTagging(AIGuardMiddleware):
    def pre_evaluate(self, context):
        root = context.local_root_span
        tenant = root.get_tag("tenant") if root is not None else None
        if tenant:
            context.ai_guard_span.set_tag("tenant", tenant)

    def post_evaluate(self, context):
        if context.result is None:
            log.warning("AI Guard evaluation failed: %s", context.error)
        elif context.result["action"] != "ALLOW":
            log.info(
                "AI Guard %s on %s %s: %s",
                context.result["action"],
                context.request.integration,
                context.request.target.value,
                context.result["reason"],
            )


register_middleware(TenantTagging())
```

## 미들웨어 확인 {#verify-middleware}

미들웨어를 확인하여 AI Guard가 예상한 요청을 평가하고 신뢰하는 요청만 건너뛰는지 확인하세요. 건너뛴 요청은 AI Guard 스팬을 생성하지 않으므로 표준 설정 확인에는 건너뛴 요청이 표시되지 않습니다.

**시작하기 전에**: 자동 또는 수동 통합에서 건너뛴 요청을 확인하려면 메서드가 `False`을 반환하기 직전에 `should_evaluate`에서 건너뛴 요청을 각각 로그에 기록하거나 집계하세요. 통합은 코드에 평가 결과를 반환하지 않으므로 자체 로그나 카운터가 건너뛰기를 기록하는 유일한 수단입니다.

1. 미들웨어가 건너뛰지 않는 요청을 보내고 [설정 확인][3]에 설명된 대로 AI Guard 스팬이 나타나는지 확인하세요.

   미들웨어가 태그를 설정하면 해당 태그가 AI Guard 스팬에 나타납니다.

1. 미들웨어가 건너뛰는 요청을 보내고 건너뛰었는지 확인하세요.

   - **SDK 호출의 경우**, evaluate 메서드가 사유가 `skipped by middleware`인 `ALLOW` 작업을 반환하는지 확인하세요.
   - **자동 및 수동 통합의 경우**, `should_evaluate`의 로그나 카운터에 건너뛴 요청이 기록되는지 확인하세요.

## 후크 속성 {#hook-attributes}

후크 속성은 요청의 출처, 요청 내용, AI Guard의 요청 평가 방식을 설명하므로 미들웨어는 각 요청에 대해 수행할 작업을 결정할 수 있습니다. 한 번의 평가에 대한 모든 후크는 동일한 `AIGuardContext` 객체를 공유합니다.

| 속성 | 설명 | 사용 가능한 후크 |
| --- | --- | --- |
SDK 호출의 경우 | `request.source` | `"sdk"`. 자동 통합 또는 수동 통합의 경우 `"auto"`. | 모든 후크 |
| `request.integration` | 평가를 트리거한 통합: `"openai"`, `"anthropic"`, `"langchain"`, `"strands"` 또는 `"litellm"`. SDK 호출의 경우 `"none"`. | 모든 후크 |
마지막 메시지가 어시스턴트로부터 온 경우 | `request.direction` | `EvaluationDirection.OUTPUT`, 그렇지 않은 경우 `EvaluationDirection.INPUT`. | 모든 후크 |
도구 호출 또는 도구 결과인 경우 | `request.target` | `EvaluationTarget.TOOL`, 그렇지 않은 경우 `EvaluationTarget.PROMPT`. | 모든 후크 |
| `request.messages` | 평가할 메시지의 순서가 정해진 목록. 목록을 수정하지 마세요. | 모든 후크 |
| `local_root_span` | HTTP 요청 스팬과 같은 애플리케이션 트레이스의 로컬 루트 스팬 또는 `None`. | 모든 후크 |
| `ai_guard_span` | AI Guard 스팬. `None`이며, `should_evaluate`에서는 스팬이 아직 존재하지 않기 때문입니다. | `pre_evaluate`, `post_evaluate` |
| `result` |  요청이 차단된 경우를 포함하여 AI Guard가 반환한 평가. 요청이 실패한 경우 `None`. 결과를 수정하지 마세요. 결과를 변경하면 AI Guard가 요청을 차단하는지 여부는 바뀌지 않고, SDK 호출이 코드에 반환하는 평가만 바뀝니다. | `post_evaluate` |
| `error` | evaluate 메서드가 곧 발생시킬 예외: 요청이 차단된 경우 `AIGuardAbortError`, 요청이 실패한 경우 `AIGuardClientError`. 그 외의 경우 `None`. | `post_evaluate` |
| `state` | 한 번의 평가에 속한 후크 간에 값을 공유하기 위한 딕셔너리. | 모든 후크 |

[1]: /ko/security/ai_guard/setup/
[2]: /ko/security/ai_guard/setup/sdk/?prog_lang=python#find-evaluations-by-custom-tag
[3]: /ko/security/ai_guard/setup/#verify