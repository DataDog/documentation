---
aliases:
- /ko/security/ai_guard/onboarding/
description: AI Guard를 설정하여 AI 에이전트의 안전하지 않은 프롬프트, 응답 및 도구 호출을 평가하고 차단합니다.
further_reading:
- link: https://www.datadoghq.com/blog/detect-when-your-ai-agent-copies-a-self-replicating-prompt-injection/
  tag: 블로그
  text: AI 에이전트가 자기 복제형 프롬프트 인젝션을 복사하는 경우 탐지하기
title: AI Guard 설정하기
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

AI Guard를 설정하여 에이전트 프롬프트, 응답 및 도구 호출에 대한 위협 평가를 시작합니다. 설정 후 기본 정책이 모든 평가를 모니터링하며, 준비가 되면 [안전하지 않은 요청 차단을 시작][1]할 수 있습니다.

AI Guard는 자동 통합, 수동 통합, SDK 또는 HTTP API를 통해 AI 에이전트에 연결됩니다. 설정은 통합 방법에 따라 다릅니다.

- **자동 통합, 수동 통합 및 SDK**: 모든 단계를 완료합니다. 3단계에서 에이전트의 언어 및 라이브러리에 맞는 방법을 선택합니다.
- **HTTP API**: 1단계에서 권한을 확인하고 2단계에서 키를 생성한 다음 [HTTP API][8] 지침을 따릅니다. 나머지 단계는 HTTP API에 적용되지 않습니다.

AI Guard는 각 에이전트를 별도의 서비스로 보호합니다. 보호하려는 모든 서비스에 대해 이 단계를 완료합니다.

## 1. 필수 구성 요소 확인 {#prerequisites}

AI Guard에 필요한 Datadog 권한, Datadog Agent 및 Datadog SDK 버전이 있는지 확인합니다. HTTP API에는 권한만 필요합니다.

### 권한 {#permissions}

특정 설정 단계에는 특정 Datadog 권한이 필요합니다. 관리자가 이러한 권한이 있는 역할을 생성하여 귀하에게 할당해야 할 수도 있습니다.

| 권한 | ID | 유형 | 설명 |
| --- | --- | --- | --- |
| {{< ui >}}AI Guard Evaluate{{< /ui >}} | `ai_guard_evaluate` | 쓰기 | AI Guard 평가 API를 호출하고 `ai_guard_evaluate` 범위가 있는 애플리케이션 키를 생성하는 데 필요합니다. |
| {{< ui >}}AI Guard View{{< /ui >}} | `ai_guard_view` | 읽기 | 신호, 스팬 및 읽기 전용 설정을 포함한 AI Guard UI를 보는 데 필요합니다. |
| {{< ui >}}AI Guard Write{{< /ui >}} | `ai_guard_write` | 쓰기 | 정책, 사용자 지정 규칙 및 민감한 데이터 스캔과 같은 AI Guard 구성을 변경하는 데 필요합니다. |
| {{< ui >}}Security Notification Rules Read{{< /ui >}} | `security_monitoring_notification_profiles_read` | 읽기 | AI Guard 보안 신호에 대한 알림 규칙을 보는 데 필요합니다. |
| {{< ui >}}Security Notification Rules Write{{< /ui >}} | `security_monitoring_notification_profiles_write` | 쓰기 | AI Guard 보안 신호에 대한 알림 규칙을 생성하고 편집하는 데 필요합니다. |
| {{< ui >}}Security Rules Read{{< /ui >}} | `security_monitoring_rules_read` | 읽기 | AI Guard 탐지 규칙을 보는 데 필요합니다. |
| {{< ui >}}Security Rules Write{{< /ui >}} | `security_monitoring_rules_write` | 쓰기 | AI Guard 탐지 규칙을 생성하고 편집하는 데 필요합니다. |
| {{< ui >}}Security Signals Read{{< /ui >}} | `security_monitoring_signals_read` | 읽기 | AI Guard 보안 신호를 보는 데 필요합니다. |
| {{< ui >}}Security Signals Write{{< /ui >}} | `security_monitoring_signals_write` | 쓰기 | AI Guard 보안 신호를 분류하는 데 필요합니다. |
| {{< ui >}}User Access Manage{{< /ui >}} | `user_access_manage` | 쓰기 | Data Access Control을 사용하여 AI Guard 스팬에 대한 액세스를 제한하는 경우에만 필요합니다. |

### Datadog Agent 및 Datadog SDK {#datadog-agent-and-datadog-sdk}

자동 통합, 수동 통합 및 SDK는 Datadog SDK에서 실행되며 Datadog Agent를 통해 AI Guard 데이터를 전송합니다. Agent가 실행 중이어야 하며 애플리케이션에서 연결할 수 있어야 합니다. HTTP API에는 Datadog Agent나 Datadog SDK가 필요하지 않습니다.

AI Guard에는 다음과 같은 최소 Datadog SDK 버전이 필요합니다.

| 언어 | Datadog SDK | 최소 버전 |
| --- | --- | --- |
| Python | `dd-trace-py` | 4.13.0 |
| Node.js | `dd-trace-js` | 5.122.0 또는 6.11.0 |
| Java | `dd-trace-java` | 1.54.0 |
| Ruby | `dd-trace-rb` | 2.44.0 |

스트리밍 응답 평가 및 민감한 데이터 가림 처리와 같은 일부 기능은 더 최신 버전이 필요합니다. 각 페이지에 자체 요구 사항이 나열되어 있습니다.

모든 AI Guard 기능을 활용하려면 해당 언어에 맞는 최신 버전의 Datadog SDK를 사용하세요.

<div class="alert alert-info">
<p>기본적으로 Datadog SDK와 Agent를 실행하면 다른 Datadog 제품이 활성화되며, 이는 AI Guard와 별도로 청구됩니다.</p>
<ul>
<li>Datadog SDK는 전체 APM 트레이스를 전송합니다.
<ul>
<li>APM 추적을 끄되 AI Guard는 유지하려면 다음을 설정합니다 <code>DD_APM_TRACING_ENABLED=false</code>. AI Guard 스팬은 여전히 Datadog에 도달하며, <code>AI Guard Default</code> 보존 필터는 이를 인덱싱된 스팬으로 과금하지 않고 30일 동안 보관합니다.</li>
<li>다음을 설정하지 않습니다 <code>DD_TRACE_ENABLED=false</code>, 해당 설정은 AI Guard 스팬과 통합도 끄기 때문입니다.</li>
</ul>
</li>
<li>Agent는 Infrastructure Monitoring 데이터를 보고합니다. Infrastructure Monitoring을 끄려면 다음을 설정합니다 <code>DD_INFRASTRUCTURE_MODE=none</code>. 이 설정에는 Agent 7.77.0 이상이 필요합니다.</li>
</ul>
</div>

## 2. API 및 애플리케이션 키 생성 {#create-keys}

AI Guard는 Datadog API 키와 애플리케이션 키로 모든 평가를 인증하므로, 애플리케이션이 평가를 보내려면 두 키가 모두 필요합니다.

1. API 키와 애플리케이션 키를 생성합니다. [API 및 애플리케이션 키][2]를 참조하세요.
1. 애플리케이션 키에 [범위][3]를 추가할 때 `ai_guard_evaluate` 범위를 추가합니다. 애플리케이션 키를 생성하는 사용자는 {{< ui >}}AI Guard Evaluate{{< /ui >}} 권한이 있어야 합니다.
1. 애플리케이션이 환경 변수를 읽는 위치에 두 키를 모두 저장합니다. 각 통합 페이지에 설정할 변수가 나열되어 있습니다.

## 3. 애플리케이션 계측 {#instrumentation}

AI Guard가 모델 트래픽을 평가할 수 있도록 각 AI 에이전트를 해당 언어 및 라이브러리에 맞는 통합 방법으로 계측합니다.

AI Guard는 `DD_SERVICE` 및 `DD_ENV` 값으로 각 보호된 에이전트를 식별하고 서비스 및 환경별로 정책을 적용합니다. 에이전트가 APM에 보고하는 것과 동일한 서비스 이름을 사용합니다. AI Guard {{< ui >}}Discover{{< /ui >}} 탭에는 조직의 AI 에이전트 서비스가 나열되며, 서비스 이름을 기준으로 AI Guard가 보호하는 서비스가 표시됩니다.

### 에이전트 언어 및 라이브러리 찾기 {#find-the-agent-language-and-libraries}

에이전트가 어떤 언어나 AI 라이브러리를 사용하는지 모르는 경우, 해당 APM 서비스 페이지를 확인합니다.

1. {{< ui >}}APM{{< /ui >}}에서 에이전트의 서비스 페이지를 엽니다.
1. 서비스 이름 옆에 있는 언어 아이콘을 찾습니다.
1. {{< ui >}}operation{{< /ui >}} 드롭다운을 엽니다. `openai.request`, `anthropic.request`, `langchain.request` 또는 `litellm.request`과 같은 작업은 에이전트가 호출하는 AI 라이브러리를 보여줍니다.

### 통합 방법 선택 {#choose-an-integration-method}

적절한 통합 방법은 에이전트가 모델에 도달하는 방식과 에이전트가 사용하는 언어 및 라이브러리에 따라 다릅니다. 에이전트에 적용되는 첫 번째 통합 방법을 선택합니다.

1. 에이전트의 모델 트래픽이 LiteLLM Proxy를 거치는 경우, [LiteLLM Proxy 통합][4]을 사용합니다.
1. 에이전트가 다음 AI 프레임워크나 클라이언트 라이브러리 중 하나를 사용하는 경우, 해당하는 [자동 통합][5] 또는 [수동 통합][6]을 사용합니다.

   | 프레임워크 또는 라이브러리 | 언어 | 방법 |
   | --- | --- | --- |
   | LangChain | Python | 자동 통합 |
   | OpenAI SDK | Python, Node.js | Automatic integration |
   | Anthropic SDK | Python, Node.js | 자동 통합 |
   | AI SDK | Node.js | 자동 통합 |
   | RubyLLM | Ruby | 자동 통합 |
   | Amazon Strands | Python | 수동 통합 |

1. 에이전트의 프레임워크를 지원하는 통합이 없지만 에이전트가 Python, Node.js, Java 또는 Ruby로 작성된 경우, [SDK][7]를 사용합니다.
1. 이 중 어느 것도 해당하지 않으면 [HTTP API][8]를 사용합니다. HTTP API 평가는 스팬을 생성하지 않으므로 Datadog의 AI Guard 페이지에 표시되지 않으며 신호를 생성하지 않습니다. 나머지 설정 단계를 건너뛰고 대신 HTTP API 지침을 따릅니다.

## 4. (선택 사항) AI Guard 스팬에 대한 액세스 제한 {#limit-access}

AI Guard 스팬에는 에이전트의 민감한 프롬프트, 응답 및 도구 호출 데이터가 포함될 수 있으므로 선택적으로 이를 볼 수 있는 사용자를 제한하세요.

이 작업을 완료하려면 {{< ui >}}User Access Manage{{< /ui >}} 권한이 있어야 합니다.

1. {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}에서 범위가 {{< ui >}}APM data{{< /ui >}}로 지정된 제한된 데이터셋을 만듭니다.
1. `resource_name:ai_guard` 필터를 적용합니다.
1. 특정 역할이나 팀에 데이터셋에 대한 액세스 권한을 부여합니다.

## 설정 확인 {#verify}

AI Guard가 자동 통합, 수동 통합 및 SDK에서 에이전트 트래픽을 평가하고 있는지 확인합니다.

HTTP API 평가는 {{< ui >}}Discover{{< /ui >}} 또는 {{< ui >}}Investigate{{< /ui >}} 탭에 나타나지 않습니다. HTTP API 설정을 확인하려면 [HTTP API 설정 확인][10]을 참조하세요.

1. 에이전트를 통해 여러 요청을 보냅니다.
1. AI Guard에서 설정을 확인합니다.
   - {{< ui >}}Discover{{< /ui >}} 탭에서 에이전트 서비스를 찾습니다. 평가가 도착하면 서비스가 {{< ui >}}Protected by AI Guard{{< /ui >}} 아래에 나타납니다.
   - {{< ui >}}Investigate{{< /ui >}} 탭에서 에이전트의 평가가 나타나는지 확인합니다.

## 문제 해결: AI Guard 스팬이 나타나지 않음 {#troubleshooting-ai-guard-spans-dont-appear}

에이전트에 대한 AI Guard 스팬이 나타나지 않으면 다음 원인을 순서대로 확인하세요.

1. **AI Guard가 활성화되지 않았습니다.** `DD_AI_GUARD_ENABLED=true`를 설정합니다. 변수는 기본적으로 `false`로 설정되며, 설정이 해제된 경우:
   - 자동 통합은 아무것도 평가하지 않습니다.
   - Node.js, Java 및 Ruby의 SDK 호출은 AI Guard를 호출하지 않고 `ALLOW`를 반환합니다.
   - 수동 통합 및 Python SDK 호출은 여전히 평가되지만, AI Guard 스팬에는 평가된 메시지가 포함되지 않습니다.
1. **키가 유효하지 않거나 범위가 누락되었습니다.** 평가 호출이 401 오류로 실패하면 API 키와 애플리케이션 키가 유효한지 확인하세요. 평가 호출이 403 오류로 실패하면 애플리케이션 키에 `ai_guard_evaluate` 범위가 있는지 확인하세요.
1. **Agent에 연결할 수 없습니다.** Datadog Agent가 실행 중인지, 애플리케이션이 Datadog Agent에 연결할 수 있는지 확인하세요.
1. **기본 보존 필터가 비활성화되었거나 수정되었습니다.** `AI Guard Default` 보존 필터는 AI Guard 스팬을 유지합니다. 필터가 비활성화되었거나 쿼리가 더 이상 AI Guard 스팬과 일치하지 않으면 스팬이 표시되지 않습니다. 필터를 다시 활성화하거나 복원합니다. 자세한 내용은 트레이스 보존 페이지의 [Default retention filters][11] 섹션을 참조하세요.
1. **서비스 또는 환경이 설정되지 않았습니다.** AI Guard가 에이전트를 정책과 일치시키고 Discover에 표시할 수 있도록 `DD_SERVICE` 및 `DD_ENV`이 설정되었는지 확인합니다.

Datadog SDK가 AI Guard에 도달하는지 확인하려면 서비스의 `datadog.ai_guard.evaluations` 메트릭을 확인하세요. 메트릭이 0보다 크지만 스팬이 표시되지 않는 경우, 원인은 AI Guard가 아니라 스팬 보존입니다.

[1]: /ko/security/ai_guard/policies/#blocking-policy
[2]: /ko/account_management/api-app-keys/
[3]: /ko/account_management/api-app-keys/#scopes
[4]: /ko/security/ai_guard/setup/manual_integrations/#litellm-proxy
[5]: /ko/security/ai_guard/setup/automatic_integrations/
[6]: /ko/security/ai_guard/setup/manual_integrations/
[7]: /ko/security/ai_guard/setup/sdk/
[8]: /ko/security/ai_guard/setup/http_api/
[10]: /ko/security/ai_guard/setup/http_api/#verify
[11]: /ko/tracing/trace_pipeline/trace_retention/#default-retention-filters

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}