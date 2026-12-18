---
description: 공급자 계정과 사용자 지정 엔드포인트를 AI Gateway에 연결하고, 모델을 검색하거나 추가하며, Datadog 자격 증명으로
  요청을 확인하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: 공급자를 AI Gateway에 연결
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

AI Gateway 공급자는 Datadog 통합 계정을 일련의 모델에 연결합니다. 애플리케이션은 업스트림 공급자의 자격 증명을 받는 대신 Datadog 자격 증명을 사용하여 해당 모델을 호출합니다.

워크로드에 서로 다른 업스트림 계정, 리전 또는 액세스 정책이 필요한 경우 별도의 공급자를 만드세요. 각 공급자에 변경되지 않는 슬러그를 부여하세요. 호출자가 모델 식별자에 해당 슬러그를 포함하기 때문입니다.

## 전제 조건 {#prerequisites}

- Datadog 조직에 대한 [AI Gateway 액세스][providers-1]입니다.
- 공급자와 모델을 구성하기 위한 `ai_gateway_config_read` 및 `ai_gateway_config_write` 권한입니다.
- 공급자를 위해 구성된 통합 계정입니다. API 키 계정을 생성하거나 업데이트하려면 **Integrations Manage** (`manage_integrations`) 권한을 요청하세요. 클라우드 통합 설정에는 별도의 [AWS, Azure 및 Google Cloud 구성 권한][providers-9]이 있습니다.
- 사용량이나 메트릭을 읽는 것뿐만 아니라 **모델을 호출**할 수 있는 업스트림 자격 증명입니다. 업스트림 계정에서 필요한 모든 모델 액세스 승인을 완료하세요.
- 확인을 위한 [개인 액세스 토큰 또는 서비스 액세스 토큰][providers-2]입니다. 주체와 자격 증명 범위 모두 `ai_gateway_usage`에 대한 액세스를 허용해야 합니다.

## 공급자 계정 선택 {#choose-a-provider-account}

계정 선택기에서 조직이 사용할 수 있는 공급자를 제공합니다. 공급자 및 모델 기능은 다양하므로 API를 선택하기 전에 선택한 모델의 작업을 확인하세요.

| 공급자 | 계정 및 연결 설정 |
|---|---|
| OpenAI | 필요한 모델을 호출할 수 있는 API 키가 있는 OpenAI 통합 계정. |
| Anthropic | 필요한 모델을 호출할 수 있는 API 키가 있는 Anthropic 통합 계정. |
| Azure OpenAI | 리소스 이름, API 키, 배포 ID 및 API 버전으로 구성된 Azure OpenAI 통합 계정. |
| Amazon Bedrock | Bedrock이 활성화된 AWS 통합 계정. 추론에 사용되는 **Region**을 선택하세요. |
| Vertex AI | Vertex AI 액세스 권한이 있는 Google Cloud 통합 계정. 추론에 사용되는 **Project**와 **Location**을 선택하세요. |
| Azure AI Foundry | Azure 통합 앱 등록 및 **Foundry 리소스 ID**. [Azure AI Foundry](#azure-ai-foundry) 섹션을 참조하세요. |
| Baseten | Baseten Model APIs를 호출할 권한이 있는 API 키가 포함된 Baseten 통합 계정. 메트릭 전용 키로는 충분하지 않습니다. |
| Fireworks AI | Fireworks AI 통합 계정 및 API 키. |
| Together AI | Together AI 통합 계정 및 API 키. |
| TypeSafe | 대화 텍스트를 생성하는 대신 제공된 상태에 대한 유형이 지정된 질문에 답변하는 System One 모델용 TypeSafe 통합 계정 및 API 키. |
| Custom Provider | HTTPS API 기본 URL, API 키 및 필요한 사용자 지정 헤더가 포함된 통합 계정. [사용자 지정 엔드포인트](#custom-endpoints) 섹션을 참조하세요. |

### 통합 계정 추가 {#add-an-integration-account}

공급자 양식의 {{< ui >}}Account{{< /ui >}} 선택기에서 기존 계정을 선택하거나 {{< ui >}}+ Add new account{{< /ui >}}을 열고 공급자를 선택하세요. 통합 설정을 저장한 다음 AI Gateway 설정으로 돌아가세요.

일부 계정은 별도의 통합 페이지를 사용합니다.

- **Vertex AI**는 [Google Cloud 통합][providers-3]을 열며, 여기서 Vertex AI 액세스 권한이 있는 서비스 계정을 구성합니다.
- **Baseten**은 Baseten 통합을 열며, 여기서 Model API를 호출할 수 있는 키를 구성합니다.
- **Azure AI Foundry**는 {{< ui >}}+ Set up the Azure integration{{< /ui >}}을 제공합니다. [Azure 통합 설정][providers-4]을 완료하고 양식으로 돌아가 앱 등록을 선택하세요.

통합 자격 증명은 애플리케이션이 AI Gateway를 호출하는 데 사용하는 Datadog 자격 증명과 별도로 유지됩니다. 통합 설정에서 업스트림 자격 증명을 교체하세요.

## 공급자 추가 {#add-a-provider}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][providers-5]로 이동하여 {{< ui >}}New provider account{{< /ui >}}를 클릭하세요.
2. {{< ui >}}Details{{< /ui >}}에서 공급자의 통합 계정을 선택하고 연결 설정을 완료하세요. [공급자 계정 선택](#choose-a-provider-account) 섹션을 참조하세요.
3. 표시 이름과 `production-openai`과 같은 고유한 슬러그를 입력하세요. 슬러그는 모든 직접 모델 요청의 일부가 됩니다. 연결된 계정과 슬러그는 생성 후 변경할 수 없습니다.
4. {{< ui >}}Models{{< /ui >}}에서 {{< ui >}}Discovered models{{< /ui >}}을 검토하세요. AI Gateway는 공급자에서 발견된 모델을 자동으로 활성화합니다. 호출자는 {{< ui >}}Access{{< /ui >}} 단계에서 액세스 권한을 부여한 후에만 이를 사용할 수 있습니다. 공급자가 필요한 모델을 반환하지 않는 경우 [모델을 수동으로 추가](#add-a-model-manually)하세요.
5. 비용 승수를 검토하세요. 이는 자동으로 감지된 가격에 배수를 적용하며, 사용자 지정 모델 가격이 우선합니다. 공급자를 생성한 후, 지출 보고나 예산에 의존하기 전에 [{{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][providers-6]에서 가격을 확인하세요.
6. {{< ui >}}Access{{< /ui >}}에서 공급자의 모델을 호출할 수 있는 대상을 선택하세요. 기본값인 {{< ui >}}Decide later{{< /ui >}}는 누구에게도 액세스 권한을 부여하지 않고 공급자를 생성하므로, 액세스 정책이나 기본 정책이 공급자의 모델을 포함할 때까지 요청은 `no_permitted_target`와 함께 HTTP `403`을 반환합니다. [모델 액세스 제어][providers-7]를 참조하세요.
7. {{< ui >}}Review{{< /ui >}}에서 계정, 슬러그, 모델 및 액세스 할당을 확인한 다음 {{< ui >}}Create provider{{< /ui >}}을 클릭하세요.
8. 저장된 공급자를 열고 [모델 요청을 확인](#verify-the-connection)하세요.

검색은 완전한 추론 테스트가 아닙니다. 예를 들어, Vertex AI는 선택한 프로젝트에서 모델을 호출할 권한 없이도 공개 모델 카탈로그를 나열할 수 있습니다. Azure 배포 검색도 충분한 추론 권한 없이 성공할 수 있습니다.

<!-- vale Datadog.headings = NO -->
### Azure AI Foundry {#azure-ai-foundry}
<!-- vale Datadog.headings = YES -->

Azure AI Foundry는 Azure 통합의 앱 등록을 사용합니다. 이는 Azure OpenAI와는 별도의 계정 유형입니다.

공급자를 만들기 전에 앱 등록에 다음 권한을 부여하세요.

배포 검색을 위한 Azure 구독의 - **Monitoring Reader** 역할
모델 호출을 위한 Foundry 리소스의 - **Foundry User** 역할(이전 테넌트에서는 **Azure AI User**)

Azure 포털에서 Foundry 리소스를 열고 **Overview > JSON View > Resource ID**를 선택하세요. {{< ui >}}Foundry resource ID{{< /ui >}}에 해당 값을 입력하세요. 형식은 다음과 같습니다.

```text
/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.CognitiveServices/accounts/<RESOURCE_NAME>
```

끝에 `/projects/<PROJECT_NAME>` 경로가 없는 상위 리소스 ID를 사용하세요. `Microsoft.MachineLearningServices/workspaces` 하위의 허브 기반 프로젝트 ID는 지원되지 않습니다.

이 양식은 선택한 계정 및 리소스에 대한 Azure CLI 역할 할당 명령을 생성합니다. 해당 역할을 할당할 권한이 있는 Azure ID로 실행하세요. 역할 변경 사항이 적용되는 데 몇 분 정도 걸릴 수 있습니다. 적용된 후 검색 및 추론을 모두 확인하세요.

### 사용자 지정 엔드포인트 {#custom-endpoints}

OpenAI Chat Completions, OpenAI Responses, Anthropic Messages 또는 System One 요청을 허용하는 엔드포인트에는 **사용자 지정 공급자**를 사용합니다. AI Gateway 양식에서 사용할 수 있는 작업은 다음과 같습니다.

사용자 지정 엔드포인트는 전달자 API 키로 인증합니다. 계정 편집기의 {{< ui >}}Provider{{< /ui >}} 필드는 기본값으로 사용할 기본 URL만 채웁니다. AI Gateway는 이를 사용하여 요청 형식이나 인증 방법을 선택하지 않으므로 6단계의 {{< ui >}}Supported operations{{< /ui >}}에서 요청 형식을 선택합니다.

1. 계정 선택기에서 {{< ui >}}+ Add new account{{< /ui >}} > {{< ui >}}Custom Provider{{< /ui >}}을 선택합니다.
2. {{< ui >}}Name{{< /ui >}}을 입력하고 {{< ui >}}Provider{{< /ui >}} 레이블을 선택합니다. 계정 편집기에서는 OpenAI, Anthropic, Gemini, Azure OpenAI, `AWS Bedrock` 및 Custom을 제공합니다. 6단계에서 실제 요청 형식을 별도로 선택합니다.
3. {{< ui >}}Base URL{{< /ui >}}을 필수 기본 경로를 포함한 HTTPS API 기본 URL로 설정합니다(예: `https://llm.example.com/v1`). AI Gateway는 `GET <BASE_URL>/models`을 호출하여 모델을 검색하므로, 엔드포인트는 OpenAI [List models](https://platform.openai.com/docs/api-reference/models/list) API를 구현하고 `{"object": "list", "data": [{"id": "<MODEL_ID>", ...}]}`을 반환해야 합니다. 그렇지 않은 경우 [모델을 수동으로 추가](#add-a-model-manually)합니다.
4. 업스트림 {{< ui >}}API Key{{< /ui >}}을 입력합니다. {{< ui >}}Authentication{{< /ui >}} 선택기가 표시되면 이 설정에 대해 {{< ui >}}API key{{< /ui >}}을 선택합니다.
5. 엔드포인트에 필요한 {{< ui >}}Custom Headers{{< /ui >}}을 추가한 다음 {{< ui >}}Save{{< /ui >}}을 클릭합니다.
6. AI Gateway 공급자 양식으로 돌아가서 저장된 계정을 선택합니다. {{< ui >}}Supported operations{{< /ui >}}에서 이 엔드포인트가 허용하는 요청 형식을 선택합니다.
7. 검색된 모델과 수동으로 추가한 모델을 검토한 다음 공급자 생성을 완료합니다.

선택한 작업은 검색된 모델 및 새로 추가된 수동 모델의 기본값이 됩니다. 작업을 선언한다고 해서 업스트림 엔드포인트에 해당 작업을 지원하는 기능이 추가되지는 않습니다. 애플리케이션에 필요한 각 요청 형식을 테스트합니다.

## 요청 내 모델 식별{#identify-models-in-requests}

AI Gateway는 호출자 측 모델 식별자와 업스트림으로 전송되는 식별자를 구분합니다.

| 설정 | 용도 | 예시 |
|---|---|---|
| 공급자 슬러그 | AI Gateway 공급자 계정을 식별합니다. | `production-openai` |
| 모델 ID| 해당 AI Gateway 공급자 내의 모델을 식별합니다. | `approved-model` |
| 공급자 모델 ID| 업스트림 모델 또는 배포를 식별합니다. 비어 있으면 **모델 ID**가 기본값으로 설정됩니다. | `deployment-name` |

해당 예시 값의 경우 애플리케이션은 다음을 전송합니다.

```json
{"model": "production-openai/approved-model"}
```

AI Gateway는 `deployment-name`을 업스트림 모델 식별자로 전송합니다. 업스트림 식별자만 사용하지 말고 AI Gateway 카탈로그의 전체 `<PROVIDER_SLUG>/<MODEL_ID>`을 사용합니다.

### 모델 수동 추가{#add-a-model-manually}

AI Gateway는 공급자의 모델 목록에서 공급자의 모델을 검색합니다. 공급자가 제공하는 모델이 해당 목록에 없는 경우 모델을 수동으로 추가합니다. 예를 들어 OpenAI는 Codex가 자동 검토에 사용하는 모델인 `codex-auto-review`을 제공하지만, 모델 API에는 해당 모델을 나열하지 않습니다.

1. 공급자의 {{< ui >}}Models{{< /ui >}} 스테이지에서 {{< ui >}}Manually add model{{< /ui >}} 아래의 {{< ui >}}Add model{{< /ui >}}을 클릭합니다.
2. 공급자 내에서 고유한 {{< ui >}}Model ID{{< /ui >}}을 입력합니다.
3. 모델 ID와 다른 경우 {{< ui >}}Provider model ID{{< /ui >}}을 입력합니다. Vertex AI의 경우 이 필드는 {{< ui >}}Provider resource path{{< /ui >}}이며 게시자 모델 경로를 입력받습니다. AI Gateway가 공급자의 연결 설정에서 프로젝트와 위치를 추가하므로 프로젝트나 위치를 포함하지 않습니다.

   ```text
   publishers/google/models/<PUBLISHER_MODEL_ID>
   ```

4. 업스트림 모델이 허용하는 지원 작업을 선택한 다음 공급자를 저장합니다.
5. 공급자의 {{< ui >}}Models{{< /ui >}} 섹션에서 모델의 활성화 상태를 확인하고 모델 카탈로그에서 가격을 확인합니다. 요청을 보내 매핑을 확인합니다.

수동 입력은 업스트림 모델 액세스나 AI Gateway 호출자 액세스를 부여하지 않습니다. 테스트하기 전에 둘 다 구성합니다.

## 연결 확인 {#verify-the-connection}

1. 저장된 공급자를 엽니다. {{< ui >}}How to call this provider{{< /ui >}} 아래에서 모델과 요청 형식을 선택하여 생성된 예시를 확인합니다.
2. 애플리케이션의 Datadog 자격 증명과 올바른 [Datadog 사이트][providers-8]용 AI Gateway 엔드포인트를 사용하여 예시를 실행합니다. Chat Completions를 지원하는 모델의 경우:

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "<PROVIDER_SLUG>/<MODEL_ID>",
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

3. Confirm a successful model response. Click {{< ui >}}View in Traces{{< /ui >}} and find the matching AI Gateway request by timestamp, caller, provider, and model.
4. Confirm the served destination and token usage. If the request succeeds but spend is missing, check model pricing separately.
5. Repeat with each operation the application uses. Success with one API does not verify another API, region, or model.

## Use subscription providers 

{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
구독 공급자는 미리 보기 상태입니다. 조직에서 이를 활성화하려면 고객 성공 관리자에게 문의하세요.
{{< /callout >}}

구독 공급자를 사용하면 사용자는 API 키 대신 자신의 Claude 또는 ChatGPT 구독으로 AI Gateway를 통해 Claude Code 및 Codex를 실행합니다. 각 사용자는 자신의 계정으로 코딩 에이전트에 로그인하며, Anthropic 또는 OpenAI는 사용 요금을 해당 사용자의 구독에 청구합니다. AI Gateway는 액세스 정책 및 속도 제한을 적용하고, 각 요청을 해당 요청을 보낸 Datadog 사용자에게 귀속시키며, Agent Observability에 요청을 기록합니다.

구독 공급자는 다음 코딩 에이전트를 지원합니다:

| 코딩 에이전트 | 공급업체 | 필수 구독 |
|---|---|---|
| Claude Code | Anthropic | Claude Pro, Max, Team 또는 Enterprise |
| Codex | OpenAI | Codex가 포함된 ChatGPT 플랜 |

**참고**: Anthropic Console API 자격 증명은 Claude 구독에 대한 액세스 권한을 제공하지 않습니다. Anthropic API 키로 전송된 요청은 토큰당 요금이 청구됩니다.

각 사용자는 API 키나 애플리케이션 키가 아닌, 자신의 Datadog [개인 액세스 토큰][subscription-1]을 `dd-application-key` 헤더에 사용하여 AI Gateway에 인증합니다. 헤더 작동 방식에 대한 자세한 내용은 [요청 인증](/ai_gateway/requests/#authenticate-requests) 섹션을 참조하세요.

### 구독 공급자 생성{#create-a-subscription-provider}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][subscription-2]로 이동하여 {{< ui >}}New provider account{{< /ui >}}을 클릭합니다.
2. {{< ui >}}Details{{< /ui >}} 단계에서 {{< ui >}}Use each person's own subscription instead of an integration account{{< /ui >}}을 선택합니다. 공급자를 생성한 후에는 이 설정을 변경할 수 없습니다.
3. {{< ui >}}Vendor{{< /ui >}}에서 Claude Code의 경우 {{< ui >}}Anthropic{{< /ui >}}을, Codex의 경우 {{< ui >}}OpenAI{{< /ui >}}을 선택합니다. 두 코딩 에이전트를 모두 지원하려면 각 공급업체에 대한 구독 공급자를 생성합니다.
4. 공급자 이름과 고유한 슬러그를 입력합니다. Claude Code와 Codex는 요청을 이 공급자로 라우팅하기 위해 `x-ai-gateway-provider` 헤더에 이 슬러그를 담아 전송합니다.
5. 선택 사항: {{< ui >}}Models{{< /ui >}} 단계에서 모델을 추가하여 비용 추정을 위한 맞춤 가격을 설정하거나 특정 모델에 대한 액세스를 제한합니다. 모델을 추가하지 않으면 사용자는 구독에 포함된 모든 모델을 사용할 수 있습니다.
6. {{< ui >}}Access{{< /ui >}} 단계에서 공급자를 사용할 수 있는 대상을 선택합니다. [구독 공급자에 대한 액세스 권한 부여](#grant-access-to-a-subscription-provider)를 참조하세요.
7. 구성을 검토하고 {{< ui >}}Create provider{{< /ui >}}을 클릭합니다.

공급자를 생성한 후 해당 공급자를 열어 Claude Code 설정 또는 Codex 구성을 복사합니다.

### 구독 공급자에 대한 액세스 권한 부여 {#grant-access-to-a-subscription-provider}

구독 공급자를 사용하려면 사용자가 [기본 정책](/ai_gateway/access_control/#default-policy) 또는 [액세스 정책](/ai_gateway/access_control/#access-policies)을 통해 액세스 권한을 얻어야 합니다. 공급자를 만들 때 공급자의 {{< ui >}}Access{{< /ui >}} 단계에서 액세스 권한을 부여합니다. 나중에 액세스 권한을 부여하려면 [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}][subscription-5] 또는 [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][subscription-4]로 이동합니다. 액세스 범위에 포함할 모델을 선택합니다.

- {{< ui >}}All models{{< /ui >}}: 각 사용자의 구독에 포함된 모든 모델. 정책에서 개별 모델이 아닌 공급자 자체를 선택합니다.
- {{< ui >}}Specific models{{< /ui >}}: 사용자의 구독에 더 많은 모델이 포함되어 있더라도 선택한 모델만 해당됩니다. 이 옵션은 공급자에 모델을 추가한 후에 나타납니다. 정책에서 개별 모델을 선택합니다.

사용자의 액세스 범위를 벗어난 모델에 대한 요청은 `no_permitted_target` 오류 코드와 `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies` 메시지가 포함된 HTTP `403`을 반환합니다.

### Claude Code 설정{#set-up-claude-code}

Claude Code가 AI Gateway를 사용하도록 설정한 다음 Claude 계정으로 로그인합니다.

<div class="alert alert-warning">로그인하기 전에 설정을 해제합니다. <code>ANTHROPIC_API_KEY</code> 및 <code>ANTHROPIC_AUTH_TOKEN</code> 환경 및 Claude Code 설정에서 설정을 해제하고 다음을 제거합니다. <code>apiKeyHelper</code> 설정을 제거합니다. 관리되는 설정을 포함하여 모든 설정 소스를 확인합니다. 이 자격 증명 소스는 구독 로그인을 재정의할 수 있습니다. Anthropic API 키로 전송된 요청은 토큰당 요금이 청구됩니다.</div>

1. Claude Code 사용자 설정 파일인 `~/.claude/settings.json`에 다음을 추가합니다. 소스 제어에 커밋하는 프로젝트 설정 파일에는 추가하지 않습니다. `<PERSONAL_ACCESS_TOKEN>`을 Datadog [개인 액세스 토큰][subscription-1]으로 바꾸고, `<PROVIDER_SLUG>`를 Anthropic 구독 공급자의 슬러그로 바꿉니다.

   ```json
   {
     "env": {
       "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
       "ANTHROPIC_CUSTOM_HEADERS": "dd-application-key: <PERSONAL_ACCESS_TOKEN>\nx-ai-gateway-provider: <PROVIDER_SLUG>"
     }
   }
   ```

   AI Gateway reads your personal access token from the `dd-application-key` header and removes the token before it forwards the request to Anthropic. The `x-ai-gateway-provider` header routes every request to the subscription provider. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

   To use environment variables instead, set `ANTHROPIC_BASE_URL` and `ANTHROPIC_CUSTOM_HEADERS`, with each header in `ANTHROPIC_CUSTOM_HEADERS` on its own line.

2. Start Claude Code, run `/login`, and sign in with your Claude account (not an Anthropic Console account).

To run Claude Code without an interactive sign-in, run `claude setup-token`, then set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable to the token that it prints. Store the token as a secret.

### Set up Codex 

Add AI Gateway as a model provider in Codex, then sign in with your ChatGPT account:

1. Add the following to your Codex configuration file, `~/.codex/config.toml`. Place `model_provider` before the first table in the file. Replace `<PROVIDER_SLUG>` with the slug of the OpenAI subscription provider.

   ```toml
   model_provider = "datadog"

   [model_providers.datadog]
   name = "Datadog AI Gateway"
   base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
   wire_api = "responses"
   requires_openai_auth = true
   env_http_headers = { "DD-APPLICATION-KEY" = "DD_PAT" }
   http_headers = { "x-ai-gateway-provider" = "<PROVIDER_SLUG>" }
   ```

   With `requires_openai_auth = true`, Codex sends your ChatGPT credentials in the `Authorization` header. Codex reads your personal access token from the `DD_PAT` environment variable and sends it in the `dd-application-key` header. AI Gateway removes the token before it forwards the request. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

2. Set the `DD_PAT` environment variable to your Datadog [personal access token][subscription-1].
3. Run `codex login` and sign in with your ChatGPT account. To sign in from another device, such as your phone, run `codex login --device-auth`.

### Verify subscription traffic 

1. Send a prompt from Claude Code or Codex.
2. Go to [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][subscription-3] and find the request under the subscription provider. To inspect its span, click a bar and select {{< ui >}}View traces{{< /ui >}}, or click a row in a ranking.
3. Confirm that the usage appears on the usage page of your Claude or ChatGPT plan.

### How AI Gateway handles subscription traffic 

- **Billing**: Anthropic or OpenAI bills each request to the subscription of the user who sent it. A subscription provider has no integration account, so AI Gateway never sends your organization's provider credentials with subscription traffic.
- **Models**: Without models on the provider, the vendor decides which models each user can use, based on their plan. Claude Code and Codex show their built-in model lists, which can include models that a user's access does not allow.
- **Cost**: Traces record an API-equivalent cost for models with a price, using any custom price you set. Models you don't add to the provider have no price and are recorded as unpriced. The recorded cost is not your subscription bill.
- **Budgets**: [Budgets](/ai_gateway/spend_controls/#set-budgets) don't count or block subscription traffic. If you select {{< ui >}}Track existing usage for current period{{< /ui >}} when you create a budget, its starting spend can include earlier subscription traffic.
- **Rate limits**: A [rate limit](/ai_gateway/spend_controls/#set-rate-limits) that matches subscription traffic counts it together with other matching traffic. In Enforce mode, the rate limit rejects subscription requests over the limit.
- **Routing rules**: A [routing rule](/ai_gateway/routing/) cannot include a subscription provider, and a destination for a [model served by any provider](/ai_gateway/routing/#model-served-by-any-provider) skips subscription providers. Instead, Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header.
- **Request formats**: An Anthropic subscription provider serves only Anthropic Messages, including token counting. An OpenAI subscription provider serves only OpenAI Responses, and sends requests to ChatGPT, not to the OpenAI API. A request in another format returns HTTP `400` with the `unsupported_operation` error code. AI Gateway never sends a subscription sign-in to another vendor.
- **Credentials**: AI Gateway does not check which vendor credential a client sends to a subscription provider. If a client sends an API key, such as `ANTHROPIC_API_KEY`, the vendor bills that key per token.
- **Activity**: On the [{{< ui >}}Overview{{< /ui >}}][subscription-3] page, subscription traffic appears with all other traffic. Filter by the subscription provider to see it separately. A vendor `401` or `429` response, such as for an expired sign-in or an exceeded plan limit, counts as a provider error.

### Troubleshoot subscription providers 

To check your setup without using a subscription, send a request without a sign-in to an Anthropic subscription provider. This request checks your personal access token, the provider slug, and access. Replace `<MODEL_ID>` with a Claude model ID that your access allows:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/messages" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -H "dd-application-key: <PERSONAL_ACCESS_TOKEN>" \
  -H "x-ai-gateway-provider: <PROVIDER_SLUG>" \
  -d '{"model": "<MODEL_ID>", "max_tokens": 16, "messages": [{"role": "user", "content": "Woof!"}]}'
```

If your setup is correct, Anthropic returns HTTP `401` with an `authentication_error`. This response is expected: AI Gateway accepted and forwarded the request, and Anthropic rejected it because the request has no subscription credentials. You are not billed for the request.

| Symptom | Cause | Fix |
|---|---|---|
| The subscription option doesn't appear, or creating the provider returns HTTP `403` with `subscription_providers_disabled`. | Subscription providers are not enabled for your organization. | Contact your Customer Success Manager. |
| A request returns HTTP `403` with `no_permitted_target`. | The user's access does not include the provider or the model. | Grant access to the whole provider or to the model. See [Grant access to a subscription provider](#grant-access-to-a-subscription-provider). |
| Claude Code shows `Failed to authenticate.` followed by `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`. | AI Gateway denied the model. Claude Code adds `Failed to authenticate.` to every `403` response, so the error is not a sign-in problem. | Grant access to the model or to the whole provider. |
| A request returns HTTP `400` with `model_not_found`. | The `x-ai-gateway-provider` slug doesn't match a configured provider. | Check the slug on the provider's page. |
| A request returns HTTP `400` with `unsupported_operation`. | The request used an API that the subscription provider doesn't serve. | Use Anthropic Messages with an Anthropic subscription provider, and OpenAI Responses with an OpenAI subscription provider. |
| Anthropic or OpenAI returns HTTP `401` during a session. | The subscription sign-in is missing or expired. | Sign in again: run `/login` in Claude Code, or run `codex login`. |
| Usage is billed per token instead of to the subscription. | Claude Code sends an API credential from `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, or `apiKeyHelper`. | Remove the setting, then sign in with `/login`. |
| Saving a routing rule fails with `is a subscription provider, which callers reach by pinning it rather than through a routing rule`. | Routing rules cannot include a subscription provider. | Remove the provider from the rule. Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header. |
| Codex logs `failed to refresh available models`. | AI Gateway does not return Codex's model list. | No action is needed. Codex uses its built-in model list. |

## Manage providers 

AI Gateway supports these model families on each provider. It also supports custom OpenAI-compatible endpoints.

| Model family | OpenAI | Anthropic | Google Cloud Vertex AI | Amazon Bedrock | Azure OpenAI |
|---|:---:|:---:|:---:|:---:|:---:|
| OpenAI GPT | {{< X >}} | | | {{< X >}} | {{< X >}} |
| Anthropic Claude | | {{< X >}} | {{< X >}} | {{< X >}} | |
| Gemini | | | {{< X >}} | | |

Gemini 모델은 Google Cloud Vertex AI 공급자를 통해서만 사용할 수 있습니다. AI Gateway는 Gemini API(`generativelanguage.googleapis.com`)를 공급자로 지원하지 않으며, Vertex AI의 Gemini Interactions API도 지원하지 않습니다.

목록에서 공급자를 열어 연결, 모델, 생성된 요청 및 트래픽을 검토합니다. {{< ui >}}Edit provider{{< /ui >}}를 클릭하여 표시 이름이나 모델 설정을 변경합니다. 액세스 정책을 통해 호출자 액세스를 관리합니다.

공급자를 생성한 후에는 슬러그, 공급자 유형, 통합 계정 및 연결 구성을 변경할 수 없습니다. 다른 통합 계정이나 슬러그로 이동하려면 다른 공급자를 생성하여 확인한 다음, 종속 애플리케이션 및 라우팅 규칙을 업데이트합니다. 공급자를 삭제하기 전에 확인 창에 표시된 종속성 영향을 검토합니다. 결정 모델은 스마트 라우팅 규칙의 대상을 선택합니다. 규칙이 이 공급자를 결정 모델로 사용하는 경우, 공급자를 삭제하기 전에 다른 결정 모델을 선택합니다.

### 연결 문제 진단{#diagnose-connection-problems}

| 증상| 확인|
|---|---|
| 계정이 없거나 사용할 수 없습니다. | 동일한 Datadog 조직에 저장되어 있고, 통합을 위해 활성화되어 있으며, 이 워크로드에서 사용할 수 있는지 확인합니다. |
| 모델 검색에 실패합니다. | 공급자의 상태 세부 정보를 엽니다. 업스트림 상태와 제안된 수정 사항을 검토한 다음, 사용 가능한 경우 {{< ui >}}Open integration{{< /ui >}}를 사용하여 자격 증명을 업데이트합니다. |
| 검색은 작동하지만 추론은 실패합니다. | 업스트림 호출 권한, 모델 승인, 배포 구성, 리전 및 프로젝트를 확인합니다. Foundry의 경우 두 Azure 역할을 모두 확인합니다. |
| 잘못된 모델이 요청됩니다. | AI Gateway 모델 ID를 업스트림 공급자 모델 ID 또는 Vertex 리소스 경로와 비교합니다. |
| AI Gateway가 HTTP `401` 또는 `403`를 반환합니다. | `ai_gateway_usage`, 자격 증명 범위, 요청된 모델 또는 경로에 대한 액세스 정책을 확인합니다. |
| 요청이 형식 문제로 실패합니다. | 모델이 지원하는 작업과 업스트림 엔드포인트의 기능을 확인합니다. |

모델 동기화 또는 AI Gateway 요청 후 공급자 상태가 업데이트됩니다. 타임스탬프와 오류 세부 정보를 검토하고 연결을 수정한 후 실제 요청을 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[providers-1]: /ai_gateway/getting_started/#prerequisites
[providers-2]: /ai_gateway/requests/#authenticate-requests
[providers-3]: /integrations/google_cloud_platform/
[providers-4]: /integrations/azure/
[providers-5]: https://app.datadoghq.com/llm/gateway/providers
[providers-6]: https://app.datadoghq.com/llm/gateway/model-catalog
[providers-7]: /ai_gateway/access_control/
[providers-8]: /getting_started/site/
[providers-9]: /account_management/rbac/permissions/#integrations
[subscription-1]: /account_management/personal-access-tokens/
[subscription-2]: https://app.datadoghq.com/llm/gateway/providers
[subscription-3]: https://app.datadoghq.com/llm/gateway
[subscription-4]: https://app.datadoghq.com/llm/gateway/access
[subscription-5]: https://app.datadoghq.com/llm/gateway/governance/general