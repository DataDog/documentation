---
further_reading:
- link: /integrations/azure_app_services/
  tag: 설명서
  text: Azure 앱 서비스
- link: /integrations/azure_app_service_environment/
  tag: 설명서
  text: Azure App Service 환경
title: serverless-init을 사용한 Azure App Service 계측 - Linux Containers
---
## 개요 {#overview}

<div class="alert alert-info">사이드카를 사용하여 Azure App Service 컨테이너를 계측하려면(권장), <a href="/serverless/azure_app_services/azure_app_services_container">Azure App Service 계측</a>을 참조하세요.</div>

이 계측 방법은 `serverless-init`을 사용하며 컨테이너화된 Linux Azure App Service 워크로드에 다음과 같은 추가 모니터링 기능을 제공합니다.

- 자동 계측을 사용한 전체 분산 APM 추적.
- 관련 Azure App Service 메트릭과 메타데이터를 보여주는 사용자 지정 APM 서비스 및 트레이스 보기
- 스팬을 사용자 지정할 수 있는 수동 APM 계측 지원
- `Trace_ID` 인젝션
- DogStatsD를 사용한 사용자 지정 메트릭 제출 지원.
- [향상된 메트릭][18]은 `azure.app_services.enhanced.*` 네임스페이스로 구분됩니다.

### 전제 조건 {#prerequisites}

[Datadog API 키][6]가 있는지 확인하고 [Datadog SDK에서 지원하는][2] 프로그래밍 언어를 사용하는지 확인하세요.

## 애플리케이션 계측{#instrument-your-application}

### Dockerfile {#dockerfile}

Datadog은 serverless-init 컨테이너 이미지의 새 릴리스를 Azure Container Registry(ACR)에 게시합니다. Azure 워크로드에는 ACR을 사용하세요. Docker Hub는 대체 수단으로 사용할 수 있습니다.

| 레지스트리 | 이미지 |
| ---- | ---- |
| Azure Container Registry(권장) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub(대체 수단) | `datadog/serverless-init` |

이미지는 시맨틱 버전을 기준으로 태그가 지정되며, 각 새 버전에는 세 가지 관련 태그가 부여됩니다.

* `1`, `1-alpine`: 호환성을 깨는 변경 사항 없이 최신 마이너 릴리스를 추적하는 데 사용합니다.
* `1.x.x`, `1.x.x-alpine`: 라이브러리의 정확한 버전으로 고정하는 데 사용합니다.
* `latest`, `latest-alpine`: 호환성을 깨는 변경 사항이 포함될 수 있는 최신 버전 릴리스를 추적하는 데 사용합니다.

{{< programming-lang-wrapper langs="nodejs,python,java,go,dotnet,ruby,php" >}}
{{< programming-lang lang="nodejs" >}}

{{% svl-init-nodejs %}}

{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

{{% svl-init-python %}}

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

{{% svl-init-java %}}

{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

{{% svl-init-go %}}

{{< /programming-lang >}}
{{< programming-lang lang="dotnet" >}}

{{% svl-init-dotnet %}}

{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

{{% svl-init-ruby %}}

{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

{{% svl-init-php %}}

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### 2. 애플리케이션 구성 {#2-configure-your-application}

컨테이너가 빌드되고 레지스트리로 푸시되면 마지막 단계는 Datadog Agent에 필요한 환경 변수를 설정하는 것입니다.
- `DD_API_KEY`: Datadog API 키, Datadog 계정으로 데이터를 보내는 데 사용됩니다. 개인 정보 보호 및 안전을 위해 [Azure Secret][7]으로 구성해야 합니다.
- `DD_SITE`: Datadog 엔드포인트 및 웹사이트. 이 페이지 오른쪽에서 사이트를 선택하세요. 현재 사이트는 {{< region-param key="dd_site" code="true" >}}.
- `DD_TRACE_ENABLED`: 트레이싱을 활성화하려면 `true`로 설정하세요.

더 많은 환경 변수와 그 기능에 대해서는 [추가 구성](#additional-configurations)을 참조하세요.

### 3. 결과 {#3-results}

배포가 완료되면 메트릭과 트레이스가 Datadog으로 전송됩니다. Datadog에서 {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}}로 이동하여 서버리스 메트릭과 트레이스를 확인하세요.

## 배포 {#deployment}

{{% aas-workflow-linux %}}

## 추가 구성 {#additional-configurations}

- **고급 트레이싱:** Datadog Agent는 이미 인기 있는 프레임워크에 대한 기본적인 트레이싱을 제공합니다. 자세한 내용은 [고급 트레이싱 가이드][2]를 참조하세요.

- **로그:** [Azure 통합][1]을 사용하는 경우 로그가 이미 수집되고 있습니다. 또는 `DD_LOGS_ENABLED` 환경 변수를 `true`로 설정하여 서버리스 계측을 통해 애플리케이션 로그를 직접 캡처할 수 있습니다.

- **Custom Metrics:** [DogStatsD 클라이언트][3]를 사용하여 사용자 지정 메트릭을 제출할 수 있습니다. Cloud Run 및 기타 서버리스 애플리케이션을 모니터링하려면 [분포][8] 메트릭을 사용하세요. 분포는 기본적으로 `avg`, `sum`, `max`, `min`, `count` 집계를 제공합니다. {{< ui >}}Metrics Catalog{{< /ui >}} 페이지에서 백분위수 집계(p50, p75, p90, p95, p99)를 활성화하고 태그를 관리할 수도 있습니다. 게이지 메트릭 유형의 분포를 모니터링하려면 [시간 및 공간 집계][9] 둘 다에 `avg`를 사용하세요. 카운트 메트릭 유형의 분포를 모니터링하려면 시간 및 공간 집계 둘 다에 `sum`을 사용하세요.

- **트레이스 샘플링:** 서버리스 애플리케이션에 대한 APM 트레이스 요청 샘플링 속도를 관리하려면, 함수에서 DD_TRACE_SAMPLE_RATE 환경 변수를 0.000(Container App 요청 트레이싱 안 함)에서 1.000(모든 Container App 요청 트레이싱) 사이의 값으로 설정하세요.

메트릭은 애플리케이션 트래픽의 100%를 기준으로 계산되며, 샘플링 구성과 관계없이 정확하게 유지됩니다.

### 환경 변수 {#environment-variables}

| 변수 | 설명 |
| -------- | ----------- |
|`DD_API_KEY`| [Datadog API 키][6] - **필수**|
| `DD_SITE` | [Datadog 사이트][4] - **필수** |
| `DD_LOGS_ENABLED` | true로 설정하면 로그(stdout 및 stderr)를 Datadog으로 전송합니다. 기본값은 false입니다. |
| `DD_LOGS_INJECTION`| [Java][10], [Node.js][11], [.NET][12], [PHP][13]에서 지원되는 로거의 모든 로그에 트레이스 데이터를 추가합니다. [Python][14], [Go][15], [Ruby][16]에 대한 추가 문서를 참조하세요. |
| `DD_TRACE_SAMPLE_RATE`|  트레이스 수집 샘플링 비율을 `0.0`과 `1.0` 사이에서 제어합니다.|
| `DD_SERVICE`      | [Unified Service Tagging][5]을 참조하세요.                                       |
| `DD_VERSION`      | [Unified Service Tagging][5]을 참조하세요.                                       |
| `DD_ENV`          | [Unified Service Tagging][5]을 참조하세요.                                       |
| `DD_SOURCE`       | [Unified Service Tagging][5]을 참조하세요.                                       |
| `DD_TAGS`         | [Unified Service Tagging][5]을 참조하세요.                                       |

## 문제 해결 {#troubleshooting}

예상대로 트레이스나 사용자 지정 메트릭 데이터를 받지 못하는 경우, {{< ui >}}App Service logs{{< /ui >}}을 활성화하여 디버깅 로그를 받으세요.

{{< img src="serverless/azure_app_service/app-service-logs.png" style="width:100%;" >}}

{{< ui >}}Log stream{{< /ui >}}의 내용을 [Datadog 고객 지원팀][17]과 공유하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/integrations/azure/#log-collection
[2]: /ko/tracing/trace_collection/library_config
[3]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/
[4]: /ko/getting_started/site/
[5]: /ko/getting_started/tagging/unified_service_tagging/
[6]: /ko/account_management/api-app-keys/
[7]: https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets
[8]: /ko/metrics/distributions/
[9]: /ko/metrics/#time-and-space-aggregation
[10]: /ko/tracing/other_telemetry/connect_logs_and_traces/java/?tab=log4j2
[11]: /ko/tracing/other_telemetry/connect_logs_and_traces/nodejs
[12]: /ko/tracing/other_telemetry/connect_logs_and_traces/dotnet?tab=serilog
[13]: /ko/tracing/other_telemetry/connect_logs_and_traces/php
[14]: /ko/tracing/other_telemetry/connect_logs_and_traces/python
[15]: /ko/tracing/other_telemetry/connect_logs_and_traces/go
[16]: /ko/tracing/other_telemetry/connect_logs_and_traces/ruby
[17]: /ko/help
[18]: /ko/integrations/azure-app-services/#metrics