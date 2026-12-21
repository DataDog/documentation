---
aliases:
- /ko/security/ai_guard/setup/sensitive_data_redaction/
description: AI Guard가 평가하는 메시지가 모델에 도달하기 전에 해당 메시지에서 개인 정보와 비밀 정보를 비식별화하세요.
further_reading:
- link: /security/ai_guard/setup/
  tag: 설명서
  text: AI Guard 설정하기
- link: /security/ai_guard/setup/sdk/
  tag: 설명서
  text: AI Guard SDK
- link: /security/sensitive_data_scanner/scanning_rules/
  tag: 설명서
  text: 민감한 데이터 스캔 규칙
title: 민감 데이터 마스킹
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 사용할 수 없습니다.</div>
{{< /site-region >}}

AI Guard는 Sensitive Data Scanner를 사용하여 AI Guard가 평가하는 메시지에서 개인 식별 정보(PII), 자격 증명, 시크릿과 같은 민감한 데이터를 식별합니다. 일치하는 데이터는 모델로 전송되기 전에 해시 처리되거나, 사용자 지정 텍스트로 대체되거나, 부분적으로 비식별화될 수 있습니다. 각 일치 항목을 레이블 또는 `****`로 대체하려면 **Redact** 작업을 사용하고 해당 값을 대체 텍스트로 입력하세요.

<div class="alert alert-warning">민감한 데이터 비식별화는 직접적인 SDK 호출 및 HTTP API에서만 작동합니다. OpenAI 또는 Anthropic과 같은 자동 통합은 Sensitive Data Scanner 발견 결과를 보고하지만 애플리케이션이 모델로 보내는 메시지를 비식별화하지는 않습니다. 수동 통합은 민감한 데이터 스캔을 지원하지 않습니다. 민감한 데이터를 비식별화하려면 SDK를 직접 호출하거나 HTTP API를 사용한 다음, 비식별화된 콘텐츠를 모델로 보내세요. <a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a> 및 <a href="/security/ai_guard/setup/http_api/">HTTP API</a>를 참조하세요.</div>

## 지원되는 SDK 버전 {#supported-sdk-versions}

| 언어   | 최소 버전     |
|------------|---------------------|
| Python     | dd-trace-py 4.14.0  |
| JavaScript | dd-trace-js 6.13.0  |
| Java       | dd-trace-java 1.67.0 |
| Ruby       | dd-trace-rb 2.44.0  |

## 설정 {#setup}

민감한 데이터 비식별화를 활성화하려면 AI Guard에 대한 비식별화 규칙을 구성하고 서비스에서 민감한 데이터 스캔을 활성화한 다음 AI Guard가 반환한 대체 항목을 적용하세요.

### 1. 비식별화 규칙 구성 {#1-configure-redaction-rules}

AI Guard용 Sensitive Data Scanner 규칙은 조직 수준에서 구성됩니다. AI Guard에서 비식별화할 데이터와 대체 방법을 선택하려면 다음 단계를 따르세요.

1. {{< ui >}}Security{{< /ui >}} > {{< ui >}}Sensitive Data Scanner{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}AI Guard{{< /ui >}}][1]로 이동합니다.
1. AI Guard 스캔 그룹을 생성하거나 편집하고 탐지하려는 민감한 데이터에 대한 규칙을 활성화합니다.

{{< img src="security/ai_guard/ai_guard_sds_configuration.png" alt="Sensitive Data Scanner 구성 페이지의 AI Guard 탭" style="width:100%;" >}}

{{< ui >}}Action on Match{{< /ui >}}에서 규칙이 민감한 데이터와 일치할 때 수행할 작업을 선택합니다.

{{< img src="security/ai_guard/ai_guard_action_on_match_options.png" alt="Sensitive Data Scanner의 Action on Match 옵션: Hash, Redact, Partially Redact, Mask, No Action" style="width:100%;" >}}

- **Hash**: 일치하는 전체 값을 해시된 토큰으로 영구적으로 대체합니다.
- **Redact**: 일치하는 전체 값을 사용자가 지정한 대체 텍스트로 영구적으로 대체합니다.
- **Partially Redact**: 일치하는 값의 일부만 영구적으로 가립니다.
- **Mask**: Datadog에서 일치하는 값을 숨기지만, 권한이 있는 사용자는 원래 값을 볼 수 있습니다.
- **No Action**: 일치하는 값을 변경하지 않습니다.

모델로 전송되기 전에 민감한 데이터를 특정 값으로 대체하려면 **Redact**를 선택하고 `[sensitive_data]` 또는 `****`와 같은 대체 텍스트를 입력하세요.

{{< img src="security/ai_guard/ai_guard_redact_replacement_text.png" alt="사용자 지정 대체 텍스트 필드와 함께 선택된 Redact 작업" style="width:100%;" >}}

태그는 발견 결과를 분류하지만 일치하는 콘텐츠는 변경하지 않습니다.

<div class="alert alert-info">이 구성은 조직 전체에 적용됩니다. 규칙은 민감한 데이터 스캔이 활성화된 서비스에만 적용됩니다.</div>

### 2. 서비스에서 민감한 데이터 스캔 활성화 {#2-enable-sensitive-data-scanning-for-a-service}

AI Guard에 대한 Sensitive Data Scanner 규칙을 활성화하는 것만으로는 충분하지 않습니다. 규칙을 활성화한 후에는 보호하려는 AI Guard 서비스에서도 민감한 데이터 스캔을 활성화해야 합니다.

1. {{< ui >}}Security{{< /ui >}} > {{< ui >}}AI Guard{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Services{{< /ui >}}][2]로 이동합니다.
1. 기본 정책 또는 보호하려는 서비스와 환경의 정책을 편집합니다.
1. {{< ui >}}Sensitive data scanning{{< /ui >}}에서 다음 옵션 중 하나를 선택한 다음 정책을 저장합니다.
   - {{< ui >}}Disabled{{< /ui >}}: AI Guard는 요청에서 민감한 데이터를 검색하지 않습니다.
   - {{< ui >}}Scanning{{< /ui >}}: AI Guard는 요청에서 민감한 데이터를 검색하고 AI Guard 스팬에 발견 결과를 보고하지만 메시지는 변경하지 않고 반환합니다.
   - {{< ui >}}Scanning and redacting{{< /ui >}}: AI Guard는 요청에서 민감한 데이터를 검색하고 각 규칙에 대해 구성된 작업에 따라 일치하는 항목을 비식별화합니다.

{{< img src="security/ai_guard/ai_guard_sensitive_data_scanning.png" alt="민감한 데이터 스캔을 위한 Disabled, Scanning, Scanning and redacting 옵션이 포함된 AI Guard 서비스 정책" style="width:100%;" >}}

서비스 정책은 해당 서비스에 대한 전체 Sensitive Data Scanner 구성을 활성화하거나 비활성화합니다. [Sensitive Data Scanner의 AI Guard 구성 페이지][1]에서 탐지하고 비식별화할 데이터를 구성하세요.

{{< ui >}}Scanning and redacting{{< /ui >}}이 활성화되면 AI Guard는 평가된 대화의 마지막 메시지를 비식별화합니다.

<div class="alert alert-info">대화 컨텍스트는 점진적으로 구축되므로 AI Guard는 대화 기록을 다시 스캔하지 않습니다. 애플리케이션의 메시지를 비식별화된 버전으로 대체하는 작업은 SDK 구현에서 처리해야 합니다. <a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a>를 참조하세요.</div>

### 3. SDK를 사용하여 비식별화 대체 항목 적용 {#3-apply-redaction-replacements-with-the-sdk}

SDK가 메시지를 평가할 때 평가 응답에는 구성된 규칙에 의해 변경된 각 값에 대한 완전히 비식별화된 대체 항목과 해당 경로가 포함됩니다. SDK는 이러한 대체 항목을 평가된 대화의 복사본에 적용하고 평가 결과와 함께 반환합니다. 해당 대화를 모델로 전달하고 애플리케이션 상태에 유지하여 민감한 데이터가 애플리케이션 외부로 유출되거나 다음 턴에서 다시 포함되지 않도록 합니다.

AI Guard는 각 평가 호출에서 마지막 메시지만 스캔하며, 이전 메시지는 컨텍스트로 사용합니다. 평가되는 마지막 메시지가 사용자 프롬프트, 어시스턴트 응답, 도구 호출 인수 또는 도구 호출 결과인 경우에도 이에 포함됩니다. 대화의 이전 메시지는 다시 스캔되지 않으므로 결과에는 마지막 메시지만 비식별화된 상태로 전달한 전체 대화가 포함됩니다. 대체 항목을 적용해도 애플리케이션이 소유한 메시지 객체는 수정되지 않습니다.

비식별화된 대화를 가져오는 방법은 SDK 언어에 따라 다릅니다.

{{< tabs >}}
{{% tab "Python" %}}
<div class="alert alert-info">민감한 데이터 비식별화를 위해서는 dd-trace-py v4.14.0 이상이 필요합니다.</div>

서비스에 대해 민감한 데이터 스캔 및 비식별화가 활성화되면, 평가 결과에는 귀하가 전달한 전체 대화가 포함되며 마지막 메시지의 민감한 데이터는 대체됩니다. `messages` 키에서 읽으세요.

from ddtrace.aiguard import Message, new_ai_guard_client

client = new_ai_guard_client()

messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# 마지막 메시지의 민감한 데이터가 대체된 전체 대화{#the-full-conversation-with-the-sensitive-data-in-the-last-message-replaced}
redacted_messages = result.messages

```

The `evaluate` method never modifies the messages you pass to it. When a replacement applies, it returns a redacted copy of the conversation; otherwise, it returns the same list object.

To inspect what Sensitive Data Scanner matched, read the `sds` key. Each finding reports the rule that matched, its category, and the location of the match in the messages you sent:

```py
for finding in result.sds:
    print(finding["rule_display_name"])  # for example, Social Security Number
    print(finding["rule_tag"])           # for example, social_security_number
    print(finding["category"])           # for example, pii
    print(finding["location"]["path"])   # for example, messages[1].content
```

각 발견 결과에는 `matched_text`과 `location.path`의 값 내에서 일치하는 항목의 `start_index` 및 `end_index_exclusive` 오프셋도 포함됩니다. `matched_text`에는 민감한 데이터가 포함될 수 있으므로 로그에 기록하지 마세요.

AI Guard는 이전 턴의 메시지를 다시 스캔하지 않으므로, 모델로 보내기 전과 다음 턴을 빌드하기 전에 애플리케이션의 대화를 비식별화된 버전으로 교체하세요.

```py
messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages

answer = call_model(messages)
messages.append(Message(role="assistant", content=answer))
```

차단 경로에서는 `DENY` 결정에 따라 `AIGuardAbortError`이 발생하며, 여기에는 메시지가 포함되지 않습니다. 그 경우, 비식별화된 대화는 AI Guard 스팬에만 보고됩니다.
{{% /tab %}}
{{% tab "Node.js" %}}
<div class="alert alert-info">민감한 데이터 비식별화에는 dd-trace-js v6.13.0 이상이 필요합니다.</div>

서비스에 대해 민감한 데이터 스캔 및 비식별화가 활성화되면, 평가 결과에는 귀하가 전달한 전체 대화가 포함되며 마지막 메시지의 민감한 데이터는 대체됩니다. `messages`에서 읽으세요.

```javascript
import tracer from 'dd-trace';

const messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// The full conversation, with the sensitive data in the last message replaced
const redactedMessages = result.messages
```

`evaluate` 메서드는 대화의 복사본에 대체 내용을 적용하므로, 귀하의 메시지 객체는 절대 변경되지 않습니다.

Sensitive Data Scanner가 탐지한 항목을 확인하려면 `sds`에서 확인하세요. 각 발견 결과는 일치하는 규칙, 해당 범주, 그리고 보낸 메시지 내 일치 위치를 보고합니다.

```javascript
for (const finding of result.sds) {
  console.log(finding.rule_display_name) // for example, Social Security Number
  console.log(finding.rule_tag)          // for example, social_security_number
  console.log(finding.category)          // for example, pii
  console.log(finding.location.path)     // for example, messages[1].content
}
```

각 발견 결과에는 `matched_text`이 포함되며, `location.path`의 값 내에서 일치하는 항목의 `start_index` 및 `end_index_exclusive` 오프셋도 함께 포함됩니다. `matched_text`에는 민감한 데이터가 포함될 수 있으므로 로그에 기록하지 마세요.

AI Guard는 이전 턴의 메시지를 다시 스캔하지 않으므로, 모델로 보내기 전과 다음 턴을 빌드하기 전에 애플리케이션의 대화를 비식별화된 버전으로 교체하세요.

```javascript
import tracer from 'dd-trace';

let messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = result.messages

const answer = await callModel(messages)
messages.push({ role: 'assistant', content: answer })
```

차단이 활성화된 경우, `DENY` 결정으로 인해 메시지가 포함되지 않은 `AIGuardAbortError`와 함께 프로미스가 거부됩니다. 그 경우, AI Guard는 비식별화된 대화를 AI Guard 스팬에만 보고합니다.
{{% /tab %}}
{{% tab "Java" %}}
<div class="alert alert-info">민감한 데이터 비식별화에는 dd-trace-java v1.67.0 이상이 필요합니다.</div>

서비스에 대해 민감한 데이터 스캔 및 비식별화가 활성화되면, 평가 결과에는 귀하가 전달한 전체 대화가 포함되며 마지막 메시지의 민감한 데이터는 대체됩니다. `getMessages()`을 사용하여 읽으세요.

```java
import datadog.trace.api.aiguard.AIGuard;

final List<AIGuard.Message> messages = Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
);

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// The full conversation, with the sensitive data in the last message replaced
final List<AIGuard.Message> redactedMessages = evaluation.getMessages();
```

`evaluate` 메서드는 대화의 복사본에 대체 내용을 적용하므로, 귀하의 목록이나 메시지 객체는 변경되지 않습니다. 대체 내용이 적용되지 않으면, 전달한 것과 동일한 목록을 반환합니다.

Sensitive Data Scanner가 탐지한 항목을 확인하려면 `getSds()`을 사용하세요. 각 발견 결과는 일치하는 규칙, 해당 범주, 그리고 보낸 메시지 내 일치 위치를 보고합니다.

```java
for (final Object entry : evaluation.getSds()) {
    final Map<String, Object> finding = (Map<String, Object>) entry;
    final Map<String, Object> location = (Map<String, Object>) finding.get("location");

    System.out.println(finding.get("rule_display_name")); // for example, Social Security Number
    System.out.println(finding.get("rule_tag"));          // for example, social_security_number
    System.out.println(finding.get("category"));          // for example, pii
    System.out.println(location.get("path"));             // for example, messages[1].content
}
```

각 발견 결과에는 `matched_text`이 포함되며, `location.path`의 값 내에서 일치하는 항목의 `start_index` 및 `end_index_exclusive` 오프셋도 함께 포함됩니다. `matched_text`에는 민감한 데이터가 포함될 수 있으므로 로그에 기록하지 마세요.

AI Guard는 이전 턴의 메시지를 다시 스캔하지 않으므로, 모델로 보내기 전과 다음 턴을 빌드하기 전에 애플리케이션의 대화를 비식별화된 버전으로 교체하세요.

```java
import datadog.trace.api.aiguard.AIGuard;

List<AIGuard.Message> messages = new ArrayList<>(Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
));

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = new ArrayList<>(evaluation.getMessages());

final String answer = callModel(messages);
messages.add(AIGuard.Message.message("assistant", answer));
```

차단이 활성화된 경우, `DENY` 결정에 따라 메시지가 포함되지 않은 `AIGuard.AIGuardAbortError` 예외가 발생합니다. 그 경우, AI Guard는 비식별화된 대화를 AI Guard 스팬에만 보고합니다.
{{% /tab %}}
{{% tab "Ruby" %}}
<div class="alert alert-info">민감한 데이터 비식별화에는 dd-trace-rb v2.44.0 이상이 필요합니다.</div>

서비스에 대해 민감한 데이터 스캔 및 비식별화가 활성화되면, 평가 결과에는 귀하가 전달한 전체 대화가 포함되며 마지막 메시지의 민감한 데이터는 대체됩니다. `messages`을 사용하여 읽으세요.

```ruby
result = Datadog::AIGuard.evaluate(
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
)

# The full conversation, with the sensitive data in the last message replaced
redacted_messages = result.messages
```

Sensitive Data Scanner가 탐지한 항목을 확인하려면 `sds_findings`을 읽으세요. 각 발견 결과는 일치하는 규칙, 해당 범주, 그리고 보낸 메시지 내 일치 위치를 보고합니다. `redaction_replacements` 필드는 AI Guard가 적용한 각 대체 내용을 해당 `path` 및 `replacement`와 함께 나열합니다. 발견 결과에는 민감한 데이터가 포함될 수 있으므로 로그에 기록하지 마세요.

AI Guard는 이전 턴의 메시지를 다시 스캔하지 않으므로, 모델로 보내기 전과 다음 턴을 빌드하기 전에 애플리케이션의 대화를 비식별화된 버전으로 교체하세요.

```ruby
messages = [
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
]

result = Datadog::AIGuard.evaluate(*messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages.dup

answer = call_model(messages)
messages << Datadog::AIGuard.message(role: :assistant, content: answer)
```

차단이 활성화된 경우, `DENY` 결정에 따라 메시지가 포함되지 않은 `Datadog::AIGuard::AIGuardAbortError` 예외가 발생합니다. 그 경우, AI Guard는 비식별화된 대화를 AI Guard 스팬에만 보고합니다.
{{% /tab %}}
{{< /tabs >}}

탐지 및 보고 기능은 유지하면서 트레이서의 비식별화 기능을 끄려면 애플리케이션 환경에 `DD_AI_GUARD_REDACTION_ENABLED=false`를 설정하세요. 평가는 계속 실행되고 발견 결과도 계속 보고되지만 SDK는 메시지를 변경하지 않고 반환합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/configuration/ai-guard
[2]: https://app.datadoghq.com/security/ai-guard/settings/services