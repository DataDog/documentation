---
description: 공급자를 연결하고 인증한 다음 첫 번째 모델 요청을 보내고 Agent Observability에서 확인합니다.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway 시작하기
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

## 전제 조건 {#prerequisites}

- Datadog 조직에 대한 AI Gateway 미리 보기 액세스.
- AI Gateway 공급자, 라우팅 규칙, 예산 및 속도 제한을 구성하기 위한 `ai_gateway_config_read` 및 `ai_gateway_config_write` 권한이 있는 Datadog 역할.
- OpenAI, Azure OpenAI, Anthropic, Amazon Bedrock 또는 Vertex AI와 같이 지원되는 공급자에 대한 [통합 계정][1]. [지원되는 모든 공급자 보기](/ai_gateway/providers/#choose-a-provider-account).
- 요청을 보내는 사용자 또는 서비스 계정에 대한 자격 증명. 주체와 자격 증명 범위에서 `ai_gateway_usage`을 허용해야 하며, 모델 액세스 정책 또는 기본 정책에서 요청된 모델 또는 라우팅 규칙을 허용해야 합니다. [요청 인증](/ai_gateway/requests/#authenticate-requests) 및 [모델 액세스 제어](/ai_gateway/access_control/)를 참조하세요.

## 공급자 추가 {#add-a-provider}

[공급자를 연결](/ai_gateway/providers/#add-a-provider)하고 통합 계정을 통해 사용 가능한 모델을 검토합니다.

## 요청 인증 {#authenticate-requests}

[개인 액세스 토큰 또는 서비스 액세스 토큰을 선택합니다](/ai_gateway/requests/#authenticate-requests). 호출자와 자격 증명 범위는 `ai_gateway_usage`를 허용해야 하며, [모델 액세스 정책](/ai_gateway/access_control/)은 요청된 모델 또는 라우팅 규칙을 허용해야 합니다.

## 요청 보내기 {#send-a-request}

이 페이지의 {{< ui >}}Datadog Site{{< /ui >}} 선택기는 호스트를 업데이트합니다. [Datadog 사이트][12]의 AI Gateway 기본 URL로 요청을 보냅니다 ({{< region-param key="dd_site_name" >}}):

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

`model` 필드에 `<PROVIDER_SLUG>/<MODEL_ID>`로 모델을 전달합니다. 다음 예제는 OpenAI Responses API를 사용합니다.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -d '{"model": "<PROVIDER_SLUG>/<MODEL_ID>", "input": "Woof!"}'
```

## 요청 확인 {#verify-the-request}

1. HTTP 응답을 확인하고 요청을 처리한 모델을 확인합니다.
2. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][3] 페이지로 이동하여 선택한 기간의 요청, 토큰, 비용, 오류 및 지연 시간을 확인합니다.
3. AI Gateway 스팬을 검사하려면 `datadog-ai-gateway` 애플리케이션이 표시되는 [Agent Observability traces][4]를 엽니다. 기본적으로 AI Gateway의 모든 추적은 해당 애플리케이션 아래에 나타납니다. 이를 변경하려면 `x-dd-tag-ml_app: <VALUE>` 요청 헤더를 보냅니다. 스팬에 기록된 콘텐츠는 [데이터 캡처](/ai_gateway/security/#configure-data-capture) 설정에 따라 다릅니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/
[3]: https://app.datadoghq.com/llm/gateway
[4]: https://app.datadoghq.com/llm/traces?query=%40ml_app%3Adatadog-ai-gateway
[12]: /ko/getting_started/site/