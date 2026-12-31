---
aliases:
- /ko/tracing/languages
- /ko/tracing/setup_overview/setup/undefined
- /ko/tracing/setup_overview/setup/
- /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/
title: Datadog SDK 추가
---
## 개요 {#overview}

Datadog 라이브러리를 사용한 애플리케이션 자동 계측 방법:

1. [Agent를 설치하고 구성합니다](#install-and-configure-the-agent).
2. [코드에 Datadog SDK를 추가합니다](#instrument-your-application).

Datadog Agent 대신 OTLP를 통해 OpenTelemetry Collector로 추적을 내보내려면 [DDOT SDK 사용][16]을 참조하세요.

## Agent 설치 및 구성 {#install-and-configure-the-agent}

계측된 애플리케이션에서 추적을 수신하도록 Datadog Agent를 설치하고 구성합니다. 기본적으로 Datadog Agent는 `datadog.yaml` 파일의 `apm_config` 아래에서 `enabled: true`을 사용해 추적을 수신하도록 구성되며, `http://localhost:8126`에서 추적 데이터를 수신 대기합니다.

컨테이너화된 환경의 경우 아래 링크를 따라 Datadog Agent 내에서 추적 수집을 활성화하세요.

### Containers {#containers}

1. 기본 [`datadog.yaml` 구성 파일][8]의 `apm_config` 섹션에서 `apm_non_local_traffic: true`를 설정합니다.
2. 컨테이너화된 환경에서 Agent가 추적을 수신하도록 구성되었는지 확인하려면 해당 환경의 설정 지침을 참조하세요.

{{< card-grid card_width="170px" >}}
  {{< image-card href="/agent/docker/apm/?tab=java" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/agent/kubernetes/apm/?tab=helm" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/agent/amazon_ecs/apm/?tab=python" src="integrations_logos/amazon_ecs.png" alt="Amazon ECS" >}}
  {{< image-card href="/integrations/ecs_fargate/#trace-collection" src="integrations_logos/ecs_fargate.png" alt="ECS Fargate" >}}
{{< /card-grid >}}

3. 추적 클라이언트는 기본적으로 Unix 도메인 소켓 `/var/run/datadog/apm.socket`로 추적을 전송하려고 시도합니다. 소켓이 존재하지 않으면 추적은 `http://localhost:8126`으로 전송됩니다.

   다른 소켓, 호스트 또는 포트가 필요한 경우 `DD_TRACE_AGENT_URL` 환경 변수를 사용하세요. 예를 들면 다음과 같습니다.

   ```
   DD_TRACE_AGENT_URL=http://custom-hostname:1234
   DD_TRACE_AGENT_URL=unix:///var/run/datadog/apm.socket

   ```

   마찬가지로, 추적 클라이언트는 `/var/run/datadog/dsd.socket` Unix 도메인 소켓으로 통계를 전송하려고 시도합니다. 소켓이 존재하지 않으면 통계는 `http://localhost:8125`로 전송됩니다.

{{< site-region region="us3,us5,eu,gov,gov2,ap1,ap2,uk1" >}}

4. Datadog Agent의 `DD_SITE`를 설정하여 {{< region-param key="dd_site" code="true" >}} Agent가 데이터를 올바른 Datadog 위치로 전송하도록 합니다.

{{< /site-region >}}

### AWS Lambda {#aws-lambda}

AWS Lambda에서 Datadog APM을 설정하려면 [Serverless 함수 추적][9] 문서를 참조하세요.

### 기타 환경 {#other-environments}

추적 기능은 [Heroku][10], [Cloud Foundry][11], [AWS Elastic Beanstalk][12], [Azure App Service][13]와 같은 다른 여러 환경에서도 사용할 수 있습니다.

다른 환경의 경우 해당 환경의 [Integrations][14] 문서를 참조하고, 설정 중 문제가 발생하면 [지원팀에 문의][15]하세요.

## 애플리케이션 계측{#instrument-your-application}

다음 공식 Datadog SDK 중 하나를 사용하여 [추적][2]을 전송하도록 애플리케이션을 설정합니다.

{{< card-grid card_width="225px" image_width="200">}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/python" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/php" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/cpp" src="integrations_logos/cpp.png" alt="C++" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/rust/" src="integrations_logos/rust.png" alt="Rust" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-core" src="integrations_logos/dotnet-core.png" alt=".NET" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-framework" src="integrations_logos/dotnet-framework.png" alt=".NET" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/android" src="integrations_logos/android.png" alt="Android" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
{{< /card-grid >}}

공식 라이브러리 지원이 없는 언어로 작성된 애플리케이션을 계측하려면 [커뮤니티 SDK][1] 목록을 참조하세요.


[1]: /ko/extend/community/libraries/#apm-tracing-client-libraries
[2]: /ko/tracing/glossary/#trace
[8]: /ko/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /ko/tracing/serverless_functions/
[10]: /ko/agent/basic_agent_usage/heroku/#installation
[11]: /ko/integrations/cloud_foundry/#trace-collection
[12]: /ko/integrations/amazon_elasticbeanstalk/
[13]: /ko/infrastructure/serverless/azure_app_services/#overview
[14]: /ko/integrations/
[15]: /ko/help/
[16]: /ko/opentelemetry/instrument/ddot_sdks/