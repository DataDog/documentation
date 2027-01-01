---
further_reading:
- link: https://cloud.google.com/blog/products/serverless/google-cloud-functions-is-now-cloud-run-functions
  tag: 블로그
  text: Cloud Functions의 새로운 이름, Cloud Run Functions:단일 통합 서버리스 플랫폼으로 구현하는 이벤트 기반
    프로그래밍
- link: /mcp_server/tools/#serverless_onboarding
  tag: 설명서
  text: 'Datadog MCP Server: serverless_onboarding 도구'
title: Cloud Run Functions 계측
type: multi-code-lang
---
<div class="alert alert-info">
<strong>1세대 Cloud Run Functions에 대한 내용을 찾고 계신가요?</strong> 이전에 Cloud Functions(1세대)로 불렸던 Cloud Run Functions(1세대)를 사용 중인 경우 이전에 <a href="/serverless/google_cloud_run/functions_1st_gen">1세대 Cloud Run Functions 계측</a>을 참조하세요.
</div>

## 에이전트형 온보딩으로 설정 {#set-up-with-agentic-onboarding}

에이전트형 온보딩을 사용하여 AI의 지원을 받아 Cloud Run 함수 모니터링을 설정합니다. 에이전트형 온보딩은 프로젝트의 프레임워크를 탐지하고, 필요한 구성을 제자리에서 적용하며, 데이터 흐름이 정상적인지 검증합니다. 상호 보완적인 세 가지 경로에서 동일한 Datadog 계정이 사용됩니다.

- **Pup CLI**: 터미널에서 `pup setup`을 실행합니다. 자체 코딩 어시스턴트나 AI 모델이 필요하지 않으므로 설정 시 사용자의 모델 토큰이 사용되지 않습니다.
- **Agent 스킬**: Claude Code, Cursor 또는 Codex와 같은 코딩 어시스턴트에게 Datadog 스킬을 가리키는 프롬프트를 제공합니다. MCP 서버는 필요하지 않습니다.
- **MCP 서버**: Claude Code 또는 Cursor와 같은 코딩 어시스턴트를 통해 IDE에서 설정합니다.

{{< tabs >}}
{{% tab "Pup CLI" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 기능은 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

프로젝트 디렉터리에서 `pup setup`을 실행합니다(Node.js 22 이상 필요). 이는 Datadog 계정을 연결한 다음 Cloud Run 함수를 계측합니다.

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run-functions
```

대화형으로 실행하려면 `--product`를 생략하고, Datadog 사이트를 대상으로 지정하려면 `--site`를 추가하세요.

{{% /tab %}}
{{% tab "Agent 스킬" %}}

프로젝트 디렉터리에서 Claude Code, Cursor 또는 Codex와 같은 코딩 어시스턴트에 이 프롬프트를 붙여넣습니다.

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run functions.
{{< /code-block >}}

이 스킬은 함수가 배포된 방식(Terraform 또는 gcloud 및 소스 배포)을 감지하고 Terraform 모듈 또는 Datadog CLI를 사용하여 Datadog 사이드카를 추가합니다. 이 스킬은 코드와 구성을 편집하지만 배포는 수행하지 않으며, Datadog CLI가 라이브 리소스를 변경하기 전에 확인을 요청합니다.

{{% /tab %}}
{{% tab "MCP 서버" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 기능은 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog MCP 서버의 [`serverless_onboarding`](https://docs.datadoghq.com/ko/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) 도구를 사용하여 AI의 지원을 받아 Cloud Run 함수 모니터링을 설정합니다. 연결한 후 다음과 같은 프롬프트를 시도해 보세요.

```
Help me monitor my GCP Cloud Run functions with Datadog using Terraform.
```

{{% /tab %}}
{{< /tabs >}}

## 수동 계측 {#manual-instrumentation}

먼저 [Datadog-Google Cloud 통합][1]을 설정하여 Google Cloud 서비스에서 메트릭과 로그를 수집합니다. 서비스 계정에 `cloud asset viewer` 역할을 추가하고 Google Cloud에서 Cloud Asset Inventory API를 활성화합니다.

그런 다음 아래에서 사용 중인 런타임 환경을 선택하여 애플리케이션 계측 방법에 대한 지침을 확인해 보세요.

{{% container-languages path="google_cloud_run/functions" functions="true" %}}

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/google-cloud-platform/
[2]: /ko/agentic_onboarding/