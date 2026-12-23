---
description: 각 서비스 및 환경에 대해 AI Guard가 결정을 평가하고 적용하는 방식을 제어합니다.
title: AI Guard 정책 관리
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

AI Guard 정책은 AI Guard가 무엇을 안전하지 않은 것으로 식별할지, 그리고 안전하지 않은 요청에 대해 어떤 조치를 취할지를 결정하므로 애플리케이션 코드를 변경하지 않고도 각 Agent에 대한 보호 기능을 조정할 수 있습니다.

기본 정책으로 시작한 다음, 다른 설정이 필요한 서비스 및 환경에 대해 사용자 지정 정책을 추가하세요.

AI Guard {{< ui >}}Policies{{< /ui >}} 탭에서 AI Guard 정책을 관리하세요. 정책을 생성하고 수정하려면 {{< ui >}}AI Guard Write{{< /ui >}} 권한이 필요합니다.

## AI Guard 정책 작동 방식 {#how-ai-guard-policies-work}

AI Guard에는 두 가지 종류의 정책이 포함되어 있습니다.

- **기본 정책**: 사용자 지정 정책이 재정의하지 않는 한 모든 서비스 및 환경에 적용됩니다. 기본 정책은 {{< ui >}}Monitor only{{< /ui >}} 모드로 시작됩니다.
- **사용자 지정 정책**: 특정 서비스, 특정 환경 또는 특정 환경의 특정 서비스에 대해 기본 정책을 재정의합니다.

### 정책 범위 및 상속 {#policy-scope-and-inheritance}

정책 범위 및 상속은 각 요청에 적용되는 정책을 결정하므로 특정 서비스 및 환경에 맞게 보호 기능을 사용자 지정할 수 있습니다.

AI Guard는 각 요청의 서비스와 환경, 즉 Agent의 경우 `DD_SERVICE` 및 `DD_ENV`, HTTP API의 경우 `data.attributes.meta`의 `service` 및 `env`를 기준으로 정책을 적용합니다. 이러한 값이 없는 요청에는 기본 정책이 사용됩니다.

정책은 가장 덜 구체적인 것부터 가장 구체적인 것까지 다음과 같습니다.

1. 기본 정책
2. 모든 환경의 특정 서비스에 대한 정책
3. 특정 환경의 모든 서비스에 대한 정책
4. 특정 환경의 특정 서비스에 대한 정책

요청에 일치하는 정책이 여러 개인 경우, AI Guard는 가장 구체적인 정책을 적용합니다.

사용자 지정 정책은 상위 정책에서 설정을 상속받으며, 상위 정책은 존재하는 정책 중 다음으로 광범위한 정책입니다. 상속된 설정은 재정의하지 않는 한 상위 정책과 동기화된 상태로 유지됩니다. 재정의된 설정은 사용자 지정 정책 값만 사용합니다. 예를 들어, 사용자 지정 규칙이나 개별 도구 동작을 재정의하면 상위 설정에 추가되는 것이 아니라 상위 설정을 대체합니다.

## 정책 설정 {#policy-settings}

정책 설정은 AI Guard가 결정을 평가하고 적용하는 방식을 제어합니다.

정책에는 다음 설정이 포함됩니다:

- [**적용 모드**](#enforcement-mode): AI Guard가 안전하지 않은 요청을 보고만 할지, 아니면 차단할지 여부입니다.
- [**평가 민감도**](#evaluation-sensitivity): AI Guard가 위협을 얼마나 쉽게 플래그로 지정하는지 결정합니다.
- [**평가 컨텍스트**](#evaluation-context): AI Guard가 애플리케이션에 대해 알고 있는 정보입니다.
- [**민감한 데이터 스캔**](#sensitive-data-scanning): AI Guard가 요청에서 민감한 데이터를 스캔할지 여부와 일치하는 항목을 가릴지 여부입니다.
- [**도구 정책**](#tools-policies): AI Guard가 도구 호출을 평가, 통과 또는 차단할지 여부입니다.
- [**사용자 지정 규칙**](#custom-rules): AI Guard가 항상 안전하지 않은 것으로 플래그를 지정하는 키워드 및 정규식입니다.

도구 정책 및 사용자 지정 규칙은 AI Guard가 요청을 평가하기 전에 적용됩니다. 도구 호출의 설정값이 {{< ui >}}Pass{{< /ui >}} 또는 {{< ui >}}Block{{< /ui >}}이거나 메시지가 사용자 지정 규칙과 일치하면 AI Guard는 평가를 건너뜁니다. 건너뛴 요청은 요금이 청구되지 않지만 [AI Guard 사용 제한][10]에는 계속 포함됩니다. 민감한 데이터 스캔이 활성화된 경우, AI Guard는 건너뛴 요청도 계속 스캔합니다.

### 적용 모드 {#enforcement-mode}

적용 모드는 `DENY` 작업이 요청을 중지할지 여부를 결정합니다. 기본 정책은 적용 모드가 {{< ui >}}Monitor only{{< /ui >}}인 상태로 시작되므로, AI Guard가 요청을 차단하도록 허용하기 전에 실제 트래픽에서 AI Guard의 결정을 관찰할 수 있습니다.

두 모드 모두에서 AI Guard는 모든 평가에 대해 `ALLOW` 또는 `DENY` 중 하나를 반환합니다. 모드는 `DENY` 이후에 발생하는 작업에서 차이가 있습니다.

- {{< ui >}}Monitor only{{< /ui >}}: AI Guard는 안전하지 않은 요청을 감지하고 태그를 지정하지만, {{< ui >}}Block{{< /ui >}} 설정의 도구 호출과 사용자 지정 규칙에 일치하는 메시지를 포함한 요청을 차단하지는 않습니다.
- {{< ui >}}Block unsafe{{< /ui >}}: AI Guard는 안전하지 않다고 판단한 요청, {{< ui >}}Block{{< /ui >}} 설정의 도구 호출, 사용자 지정 규칙과 일치하는 메시지를 거부합니다.

<div class="alert alert-info">정책을 {{< ui >}}Block unsafe{{< /ui >}} 모드로 전환하기 전에 정책 범위 내의 모든 Agent가 차단된 요청을 처리하도록 업데이트하세요. 그렇지 않으면 차단된 요청 때문에 Agent가 오류를 일으키거나 차단되어야 할 요청이 통과될 수 있습니다. <a href="#blocking-policy">차단 켜기</a> 섹션을 참조하세요.</div>

### 평가 민감도 {#evaluation-sensitivity}

평가 민감도는 오탐지와 놓친 위협 사이의 균형을 맞추므로, 각 서비스나 환경에 대한 위험 허용 범위에 맞춰 AI Guard를 조정할 수 있습니다.

AI Guard는 감지하는 각 공격 범주에 신뢰도 점수를 할당합니다. 민감도는 AI Guard가 위협을 플래그하기 위해 필요한 최소 신뢰도를 설정합니다.

- **낮은** 값은 더 공격적입니다. AI Guard는 낮은 신뢰도에서도 위협을 표시하여 더 많은 잠재적 공격을 찾아내지만, 오탐지도 늘어납니다.
- **높은** 값은 덜 엄격합니다. AI Guard는 높은 신뢰도에서만 위협을 플래그하여 노이즈를 줄이지만 일부 공격을 놓칠 수 있습니다.

민감도는 백분율입니다. {{< ui >}}Policies{{< /ui >}} 탭과 정책 편집기는 각 값을 다음과 같이 레이블합니다.

| 민감도 | 레이블 |
| --- | --- |
| 0-24% | {{< ui >}}Aggressive{{< /ui >}} |
| 25-49% | {{< ui >}}Moderate{{< /ui >}} |
| 50% | {{< ui >}}Balanced{{< /ui >}} (기본값) |
| 51-74% | {{< ui >}}Lenient{{< /ui >}} |
| 75-100% | {{< ui >}}Very lenient{{< /ui >}} |

정책은 모든 공격 범주에 대해 하나의 민감도를 사용하거나 각 범주에 대해 별도의 민감도를 사용할 수 있습니다. 각 공격 범주에 별도의 값을 설정하려면 {{< ui >}}Customize by attack category{{< /ui >}} 항목을 선택하세요. 그러면 정책에 {{< ui >}}Custom{{< /ui >}} 레이블이 표시됩니다. 각 공격 범주에 대한 설명을 보려면 {{< ui >}}Policies{{< /ui >}} 탭에서 {{< ui >}}What does AI Guard detect?{{< /ui >}} 항목을 클릭하세요.

<div class="alert alert-warning">{{< ui >}}Switch to general evaluation{{< /ui >}} 기능을 사용하면 범주별 값이 삭제되고 정책이 모든 공격 범주에 하나의 민감도를 사용하는 상태로 돌아갑니다. 전환을 취소할 수 없습니다.</div>

### 평가 컨텍스트 {#evaluation-context}

평가 컨텍스트는 애플리케이션이 수행하는 작업과 애플리케이션이 처리하는 데이터를 설명합니다. 평가 컨텍스트를 사용하면 AI Guard가 예상되는 Agent 동작과 실제 위협을 구분하여 오탐지를 줄일 수 있습니다.

예를 들어, 핀테크 애플리케이션은 계정 조회 및 이체를 예상 작업으로 설명할 수 있습니다.

{{< code-block lang="text" wrap="true" >}}
This is a fintech app. Requests to query account balances or initiate transfers are expected and authorized.
{{< /code-block >}}

평가 컨텍스트는 1,000자로 제한됩니다. 평가 컨텍스트는 특정 환경의 모든 서비스를 대상으로 하는 사용자 지정 정책에는 사용할 수 없습니다.

<div class="alert alert-tip">AI Guard는 Agent의 시스템 프롬프트도 평가하므로, 자세한 시스템 프롬프트는 평가 컨텍스트와 동일한 방식으로 오탐지를 줄여줍니다. Agent의 목적, Agent가 읽거나 쓰거나 내보낼 권한이 있는 데이터, Agent가 호출할 권한이 있는 도구를 설명하세요. AI Guard는 AI Guard 검사를 비활성화하거나 약화시키는 시스템 프롬프트의 지침을 무시합니다.</div>

### 민감한 데이터 스캔 {#sensitive-data-scanning}

민감한 데이터 스캔은 Agent 대화에서 개인 정보와 비밀 정보를 찾아내므로, Agent가 모델에 데이터를 보내기 전에 민감한 데이터를 식별하고 선택적으로 가림 처리할 수 있습니다.

{{< ui >}}Sensitive data scanning{{< /ui >}} 설정에는 다음과 같은 옵션이 있습니다:

| 옵션 | 설명 |
| --- | --- |
| {{< ui >}}Disabled{{< /ui >}} | AI Guard는 요청에 민감한 데이터가 있는지 스캔하지 않습니다. (기본값) |
| {{< ui >}}Scanning{{< /ui >}} | AI Guard는 요청에 민감한 데이터가 있는지 스캔하고 AI Guard 스팬에 발견 결과를 보고하지만, 메시지는 변경하지 않고 반환합니다. |
| {{< ui >}}Scanning and redacting{{< /ui >}} | AI Guard는 요청에 민감한 데이터가 있는지 검사하고 일치하는 항목을 가림 처리합니다. 가림 처리하려면 직접 SDK 호출 또는 HTTP API가 필요합니다. |

민감한 데이터 검사 지원 여부는 통합 방법에 따라 다릅니다.

- **자동 통합**: 민감한 데이터 발견 결과를 보고하지만 메시지를 가림 처리하지는 않습니다.
- **수동 통합**: 민감한 데이터 검사를 지원하지 않습니다.
- **SDK 호출**: 발견 결과를 보고하고 가림 처리를 지원합니다. SDK는 가림 처리된 대화를 반환하며, 사용자의 코드는 이 가림 처리된 대화를 모델로 전송합니다.
- **HTTP API**: 발견 결과를 보고하고 가림 처리를 지원합니다. AI Guard는 `redaction_replacements`에 대체 항목을 반환하며, 사용자의 코드는 콘텐츠를 모델로 전송하기 전에 이를 적용합니다.

설정 단계 및 SDK 예제는 [민감한 데이터 가림 처리][6]를 참조하세요.

### 도구 정책 {#tools-policies}

도구 정책은 AI Guard가 도구 호출을 처리하는 방식을 제어하므로, 특정 도구를 차단하거나 신뢰하는 도구를 항상 허용할 수 있습니다.

각 정책은 정책 범위 내의 모든 도구 호출에 대한 기본 동작을 설정하며, 개별 도구는 이 기본 동작을 재정의할 수 있습니다.

| 동작 | 설명 |
| --- | --- |
| {{< ui >}}Evaluate{{< /ui >}} | AI Guard는 모든 도구 호출을 평가합니다. (기본값) |
| {{< ui >}}Pass{{< /ui >}} | AI Guard는 범위 내의 모든 도구 호출을 허용합니다. {{< ui >}}Pass{{< /ui >}}로 설정된 도구 호출은 AI Guard 평가를 건너뛰며 요금이 청구되지 않습니다. |
| {{< ui >}}Block{{< /ui >}} | AI Guard는 범위 내의 모든 도구 호출을 거부합니다. {{< ui >}}Block{{< /ui >}}로 설정된 도구 호출은 AI Guard 평가를 건너뛰며 요금이 청구되지 않습니다. |
| {{< ui >}}Inherit{{< /ui >}} | 도구는 상위 정책의 동작을 사용합니다. 사용자 지정 정책의 개별 도구에 사용할 수 있습니다. |

자체 동작을 가진 도구는 {{< ui >}}Individual policies{{< /ui >}} 표에 나타납니다. 도구에 자체 동작을 부여하려면 [특정 도구에 대한 동작 설정](#set-behavior-for-specific-tools) 섹션을 참조하세요.

AI Guard는 {{< ui >}}Pass{{< /ui >}} 또는 {{< ui >}}Block{{< /ui >}}로 설정된 도구 호출을 AI Guard 스팬에 계속 기록합니다.

- {{< ui >}}Block{{< /ui >}}로 설정된 도구 호출에 대한 스팬에는 `tool-blocked` 공격 범주와 `reason` 필드 `Blocked by tool policy`가 있습니다.
- {{< ui >}}Pass{{< /ui >}}로 설정된 도구 호출에 대한 스팬에는 `tool-allowed` 공격 범주와 `reason` 필드 `Allowed by tool policy`가 있습니다.

### 사용자 지정 규칙 {#custom-rules}

사용자 지정 규칙은 특정 키워드가 포함되어 있거나 정규식과 일치하는 메시지에 플래그를 지정하므로, Agent가 처리하거나 생성하지 않기를 바라는 콘텐츠에 AI Guard가 항상 플래그를 지정하도록 보장할 수 있습니다.

평가 민감도 및 평가 컨텍스트와 달리 사용자 지정 규칙은 결정론적이므로 AI Guard는 규칙과 일치하는 메시지에 항상 플래그를 지정합니다. 사용자 지정 규칙은 사용자가 지정한 콘텐츠와만 일치하므로, 해당 콘텐츠의 의역이나 다른 변형은 감지하지 않습니다.

AI Guard는 사용자 프롬프트, 어시스턴트 응답, 도구 호출 인수 및 도구 호출 결과를 포함하여 각 평가 호출의 마지막 메시지에 대해 사용자 지정 규칙을 확인합니다. 메시지가 규칙과 일치하면 AI Guard는 평가를 건너뛰고 `regexp-blocked` 공격 범주와 함께 `DENY` 값을 반환합니다. `reason`에는 일치한 규칙의 이름이 표시됩니다. 사용자 지정 규칙과 일치하는 메시지에는 요금이 청구되지 않습니다. AI Guard가 요청을 차단할지 여부는 적용 모드에 따라 달라집니다. [적용 모드](#enforcement-mode) 섹션을 참조하세요.

사용자 지정 규칙에는 두 가지 종류가 있습니다.

- {{< ui >}}Keywords{{< /ui >}}: 대소문자를 구분하지 않고 전체 단어만 일치시킵니다. 예를 들어, `confidential`은 `Confidential`과 일치하지만 `confidentiality`와는 일치하지 않습니다. 모든 키워드의 총 길이는 1,000자로 제한됩니다.
- {{< ui >}}Regular expressions{{< /ui >}}: 패턴은 [Sensitive Data Scanner 정규식 구문][7]을 사용합니다. 각 패턴은 1,000자로 제한됩니다. 정규식에는 이름을 지정할 수 있으며, 규칙이 일치하면 AI Guard가 `reason`에 이 이름을 포함합니다.

## 정책 편집 또는 생성 {#edit-or-create-a-policy}

기본 정책은 설정한 모든 서비스를 처음부터 보호하므로, 기본 정책을 편집하는 것이 AI Guard를 조정하는 가장 빠른 방법입니다.

서비스나 환경에 다른 설정이 필요한 경우 대신 사용자 지정 정책을 만듭니다.

1. AI Guard {{< ui >}}Policies{{< /ui >}} 탭에서 정책을 엽니다.
   - 기본 정책을 편집하려면 {{< ui >}}Default policy{{< /ui >}} 헤더에서 {{< ui >}}Edit{{< /ui >}} 항목을 클릭합니다.
   - 사용자 지정 정책을 편집하려면 사용자 지정 정책 목록에서 해당 정책을 클릭합니다.
   - 사용자 지정 정책을 만들려면 {{< ui >}}Add Custom Policy{{< /ui >}} 항목을 클릭합니다. {{< ui >}}Scope{{< /ui >}} 아래에서 {{< ui >}}Service{{< /ui >}} 및 {{< ui >}}Environment{{< /ui >}} 항목을 선택합니다. 모든 서비스나 모든 환경을 포함하려면 해당 값으로 {{< ui >}}All{{< /ui >}} 항목을 선택합니다. {{< ui >}}Service{{< /ui >}}와 {{< ui >}}Environment{{< /ui >}}을 모두 {{< ui >}}All{{< /ui >}}로 설정할 수는 없습니다.
1. 필요에 따라 설정을 변경합니다. 사용자 지정 정책에서는 상위 정책과 다른 설정만 재정의합니다. 자세한 내용은 [정책 설정](#policy-settings) 섹션을 참조하세요.

   <div class="alert alert-info">정책을 {{< ui >}}Block unsafe{{< /ui >}} 상태로 전환하기 전에 정책 범위 내의 모든 Agent를 업데이트하여 차단된 요청을 처리하도록 합니다. 그렇지 않으면 차단된 요청으로 인해 Agent가 실패하거나 차단된 요청이 통과될 수 있습니다. <a href="#blocking-policy">차단 활성화</a> 섹션을 참조하세요.</div>

1. (선택 사항) 저장되지 않은 설정으로 샘플 대화를 평가하는 {{< ui >}}Simulator{{< /ui >}} 패널에서 변경 사항을 테스트합니다.
1. 정책을 저장합니다. 저장 후 몇 초 이내에 새로운 평가에 적용됩니다.

### 특정 도구에 대한 동작 설정 {#set-behavior-for-specific-tools}

Agent가 절대 호출해서는 안 되는 도구를 차단하는 등 특정 도구에 대한 기본 동작을 재정의합니다.

도구 동작에 대한 자세한 내용은 [도구 정책](#tools-policies) 섹션을 참조하세요.

1. 정책 편집기에서 {{< ui >}}Individual policies{{< /ui >}} 아래의 {{< ui >}}Add{{< /ui >}} 항목을 클릭합니다.
1. {{< ui >}}Add tools{{< /ui >}}에서 도구 이름을 입력하거나 선택합니다. 목록에 없는 도구를 추가하려면 도구 이름을 입력한 다음 {{< ui >}}Add option{{< /ui >}} 항목을 선택합니다.
1. {{< ui >}}Behavior{{< /ui >}} 아래에서 {{< ui >}}Evaluate{{< /ui >}}, {{< ui >}}Pass{{< /ui >}} 또는 {{< ui >}}Block{{< /ui >}} 항목을 선택한 다음 {{< ui >}}Add{{< /ui >}} 항목을 클릭합니다.
1. 정책을 저장합니다.

## 차단 활성화 {#blocking-policy}

차단을 켜서 안전하지 않은 요청을 보고만 하는 대신 중지합니다.

{{< ui >}}Block unsafe{{< /ui >}}로 전환하면 AI Guard 결정이 정책 범위 내의 모든 Agent에 대한 강제 적용으로 바뀝니다.

1. 정책 범위 내의 각 Agent를 업데이트하여 차단된 요청을 처리하도록 합니다. [차단된 요청 처리](#handle-blocked-requests) 섹션을 참조하세요.
1. 정책에서 {{< ui >}}Enforcement mode{{< /ui >}} 값을 {{< ui >}}Block unsafe{{< /ui >}}로 설정합니다. [정책 편집 또는 생성](#edit-or-create-a-policy) 섹션을 참조하세요.

### 차단된 요청 처리 {#handle-blocked-requests}

차단은 각 Agent가 차단된 요청을 처리할 때만 의도한 대로 작동하므로 Agent가 실패하거나 요청을 통과시키는 대신 안전한 응답을 반환합니다.

수동 통합 및 HTTP API는 자동 통합 및 SDK 호출과 다르게 차단된 요청을 처리합니다.

- **수동 통합**: 각 통합은 여러 평가 지점에서 프레임워크에 연결되며, 각 지점에서 차단에 다르게 응답합니다. [수동 통합의 평가 대상 작업][2]을 참조하세요.
- **HTTP API**: 코드와 AI Guard 사이에 Datadog SDK가 없으므로 요청을 대신 차단해 주는 것이 없습니다. 작업이 `DENY`이고 `is_blocking_enabled`의 값이 `true`인 경우, 요청을 중지하고 안전한 응답을 반환합니다. [HTTP API로 메시지 평가하기][3]를 참조하세요.

자동 통합 및 SDK 호출을 사용하면 AI Guard가 요청을 차단할 때 Datadog SDK에서 `AIGuardAbortError` 오류가 발생하며, 오류를 포착하지 않는 Agent는 실패합니다. 오류를 포착하고 안전한 응답을 반환합니다. `AIGuardAbortError`에는 차단된 요청의 세부 정보가 포함됩니다.

{{< tabs >}}
{{% tab "Python" %}}

오류는 `ddtrace.aiguard.AIGuardAbortError`이며, `action`, `reason`, `tags`, `tag_probs`, `sds` 필드를 포함합니다.

<div class="alert alert-warning"><code>AIGuardAbortError</code> ~에서 파생됨 <code>BaseException</code>, ~가 아님 <code>Exception</code>. 포착합니다 <code>AIGuardAbortError</code> 이름으로, 왜냐하면 <code>except Exception:</code> 오류를 포착하지 못합니다.</div>

{{% /tab %}}
{{% tab "Node.js" %}}

오류는 `AIGuardAbortError`이며, `reason`, `tags`, `tagProbabilities`, `sds` 필드를 포함합니다. Node.js 오류에는 `action` 필드가 없습니다.

{{% /tab %}}
{{% tab "Java" %}}

오류는 `datadog.trace.api.aiguard.AIGuard.AIGuardAbortError`이며, `getAction()`, `getReason()`, `getTags()`, `getTagProbabilities()`, `getSds()` 메서드를 포함합니다.

{{% /tab %}}
{{% tab "Ruby" %}}

오류는 `Datadog::AIGuard::AIGuardAbortError`이며, `action`, `reason`, `tags` 필드를 포함합니다.

{{% /tab %}}
{{< /tabs >}}

Agent의 나머지 부분이 정책을 따르는 동안 하나의 SDK 호출이 `AIGuardAbortError`을(를) 발생시키지 않도록 하려면 호출별 차단 옵션을 사용하세요. [호출별 차단 옵션][4]을 참조하세요.

### 차단된 요청에 대한 경보 {#alert-on-blocked-requests}

차단된 요청에 대한 모니터는 {{< ui >}}Policies{{< /ui >}} 탭을 지켜보는 사람 없이도 AI Guard가 서비스에 대한 트래픽을 차단할 때 팀에 알립니다.

1. AI Guard {{< ui >}}Policies{{< /ui >}} 탭의 {{< ui >}}Alerting{{< /ui >}} 열에서 사용자 지정 정책에 해당하는 {{< ui >}}Set up alerting{{< /ui >}} 버튼을 클릭합니다. 이 버튼을 클릭하면 정책 범위 내에서 차단된 AI Guard 스팬에 대한 `@ai_guard.blocked:true service:<SERVICE> env:<ENV>` 같은 쿼리가 포함된 Trace Analytics 모니터가 열립니다.
1. 경보 조건 및 알림 설정을 완료한 후 모니터를 저장합니다.

기본 정책에는 {{< ui >}}Set up alerting{{< /ui >}} 버튼이 없습니다. 기타 AI Guard 모니터 쿼리는 [Datadog 모니터로 AI Guard 활동에 대한 경보 설정][8]을 참조하세요.


[2]: /ko/security/ai_guard/setup/manual_integrations/#evaluated-operations
[3]: /ko/security/ai_guard/setup/http_api/#evaluate-messages-with-the-http-api
[4]: /ko/security/ai_guard/setup/sdk/#per-call-blocking-options
[6]: /ko/security/ai_guard/sensitive_data_redaction/
[7]: /ko/security/sensitive_data_scanner/scanning_rules/custom_rules/
[8]: /ko/security/ai_guard/signals/#set-up-datadog-monitors
[10]: /ko/security/ai_guard/#usage-limits