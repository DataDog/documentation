---
further_reading:
- link: /integrations/google-cloud-run/
  tag: 설명서
  text: Google Cloud Run 통합
- link: https://www.datadoghq.com/blog/collect-traces-logs-from-cloud-run-with-datadog/
  tag: 블로그
  text: Cloud Run 서비스에서 트레이스, 로그, 사용자 지정 메트릭 수집
- link: /serverless/google_cloud_run/containers/in_container/
  tag: 설명서
  text: 컨테이너 내 내장 방식으로 컨테이너 연동
- link: /serverless/google_cloud_run/containers/sidecar/
  tag: 설명서
  text: 사이드카 방식으로 컨테이너 연동
- link: https://www.datadoghq.com/blog/instrument-cloud-run-with-datadog-sidecar/
  tag: 블로그
  text: 새로운 Datadog Agent 사이드카로 Google Cloud Run 애플리케이션 연동
- link: /mcp_server/tools/#serverless_onboarding
  tag: 설명서
  text: 'Datadog MCP Server: serverless_onboarding 도구'
title: 컨테이너용 계측 방법 선택
---
## 에이전트형 온보딩으로 설정 {#set-up-with-agentic-onboarding}

에이전트형 온보딩을 사용하여 AI 지원으로 Cloud Run 컨테이너 모니터링을 설정하세요. 에이전트형 온보딩은 프로젝트의 프레임워크를 탐지하고, 필요한 구성을 제자리에서 적용하며, 데이터 흐름이 정상적인지 검증합니다. 상호 보완적인 세 가지 경로는 동일한 Datadog 계정을 사용합니다.

- **Pup CLI**: 터미널에서 `pup setup`을 실행합니다. 자체 코딩 어시스턴트나 AI 모델이 필요하지 않으므로 설정 시 사용자의 모델 토큰이 사용되지 않습니다.
- **Agent 스킬**: Claude Code, Cursor, Codex와 같은 코딩 어시스턴트에게 Datadog 스킬을 가리키는 프롬프트를 제공합니다. MCP 서버는 필요하지 않습니다.
- **MCP 서버**: Claude Code 또는 Cursor와 같은 코딩 어시스턴트를 통해 IDE에서 설정합니다.

{{< tabs >}}
{{% tab "Pup CLI" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 기능은 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

프로젝트 디렉터리에서 `pup setup`을 실행합니다(Node.js 22 이상 필요). 이는 Datadog 계정을 연결한 다음 Cloud Run 서비스를 계측합니다.

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run
```

대화형으로 실행하려면 `--product`를 생략하고, Datadog 사이트를 대상으로 지정하려면 `--site`를 추가하세요.

{{% /tab %}}
{{% tab "Agent 스킬" %}}

프로젝트 디렉토리에서 Claude Code, Cursor, Codex와 같은 코딩 어시스턴트에 이 프롬프트를 붙여넣습니다.

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run services.
{{< /code-block >}}

이 스킬은 서비스 배포 방식(Terraform, 서비스 YAML, 또는 gcloud 및 소스 배포)을 감지하고 그에 맞는 Datadog 설정(Terraform 모듈, YAML 사이드카, Datadog CLI 또는 In-Container)을 적용합니다. 코드와 구성을 편집하지만 배포는 수행하지 않으며, Datadog CLI가 라이브 리소스를 변경하기 전에 확인을 요청합니다.

{{% /tab %}}
{{% tab "MCP 서버" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 기능은 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog MCP 서버의 [`serverless_onboarding`](https://docs.datadoghq.com/ko/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) 도구를 사용하여 AI 지원으로 Cloud Run 컨테이너 모니터링을 설정하세요. 연결한 후 다음과 같은 프롬프트를 시도해 보세요.

```
Help me monitor my GCP Cloud Run services with Datadog using Terraform.
```

{{% /tab %}}
{{< /tabs >}}

## 수동 계측 {#manual-instrumentation}
Datadog으로 Google Cloud Run 컨테이너를 연동하려면 두 가지 옵션 중 하나를 선택하세요.

{{% gcr-container-options %}}

- [**In-Container**][1]: Datadog Agent로 애플리케이션 컨테이너를 래핑합니다. 설정이 간단하고 비용 오버헤드가 적으며 로그를 직접 파이핑하려는 경우 이 옵션을 선택하세요.
- [**Sidecar**][2]: 앱 컨테이너와 함께 별도의 컨테이너에 Datadog Agent를 배포합니다. 단일 서비스 내에 여러 컨테이너가 있는 경우, Datadog Agent의 철저한 격리를 선호하는 경우, 성능에 민감한 워크로드를 운영하는 경우 이 옵션을 선택하세요.

### 비교: In-Container 대 사이드카 계측 {#comparison-in-container-versus-sidecar-instrumentation}

| 항목                        | In-Container                                               | Sidecar                                                                                                                                                      |
|-------------------------------|----------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 배포                    | 단일 컨테이너(Datadog Agent로 래핑된 앱) | 두 개의 컨테이너(앱, Datadog Agent)                                                                                                                    |
| 이미지 변경                 | 앱 이미지 크기가 증가합니다.                                | 앱 이미지 변경 없음.                                                                                                                                      |
| 비용 오버헤드                 | 사이드카보다 적음(추가 컨테이너 없음).                  | 추가 vCPU/메모리. 사이드카를 과도하게 할당하면 비용을 낭비하게 되고 부족하게 할당하면 예상보다 빠르게 확장이 발생할 수 있습니다.                                                       |
| 로깅                       | 직접 stdout/stderr 액세스.                             | 공유 볼륨 + 로그 라이브러리를 통한 로그 파일 라우팅. 처리되지 않은 예외는 자동으로 로그 라이브러리에서 처리되지 않기 때문에 추가적인 대응이 필요합니다. |
| 장애 격리             | 드문 경우지만, Datadog Agent 버그가 앱에 영향을 줄 수 있습니다.   | Datadog Agent 결함은 격리됩니다.                                                                                                                           |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/serverless/google_cloud_run/containers/in_container
[2]: /ko/serverless/google_cloud_run/containers/sidecar
[3]: /ko/agentic_onboarding/