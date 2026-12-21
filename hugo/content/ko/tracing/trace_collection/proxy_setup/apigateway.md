---
code_lang: apigateway
code_lang_weight: 60
further_reading:
- link: /tracing/guide/tutorial-enable-go-aws-ecs-fargate/
  tag: 설명서
  text: 튜토리얼 - Fargate 기반 Amazon ECS에서 Go 애플리케이션에 대한 트레이싱 활성화
- link: /integrations/ecs_fargate/
  tag: 설명서
  text: Amazon ECS on AWS Fargate
- link: /integrations/eks_fargate
  tag: 설명서
  text: Amazon EKS on AWS Fargate
title: Amazon API Gateway 계측
type: multi-code-lang
---
{{< callout url="#" btn_hidden="true" header="Amazon API Gateway에 대한 트레이싱은 미리 보기 상태입니다." >}}
이 기능은 미리 보기로 제공되고 있습니다.
{{< /callout >}}


Datadog APM은 Amazon API Gateway를 통과하여 컨테이너 또는 EC2 호스팅 서비스로 전달되는 요청에 대해 **추론된 스팬**을 생성할 수 있습니다. 이 스팬은 엔드투엔드 트레이스, 서비스 맵 및 게이트웨이 자체를 기반으로 하는 샘플링을 지원합니다.

<div class="alert alert-warning">API Gateway가 AWS Lambda와 통합되는 경우, 이 페이지의 지침을 <b>따르지 마세요</b>. <a href="https://docs.datadoghq.com/serverless/aws_lambda/installation/">Datadog Lambda 레이어</a>는 이미 추론된 API Gateway 스팬을 내보내므로, 여기에 설명된 프록시 헤더를 추가하면 중복되거나 충돌하는 트레이스가 생성될 수 있습니다.</div>


### 전제 조건 {#prerequisites}

- Amazon API Gateway는 [REST API][5] (v1) 또는 [HTTP API][6] (v2)로 배포됩니다.
  
  **참고**: HTTP API (v2)를 사용하는 경우, 밀리초 단위의 정밀도를 제공하는 REST API (v1)와 달리 `context.requestTimeEpoch`은 초 단위의 세분성을 제공합니다. 즉, 스팬 지속 시간은 근사치입니다. 

- `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED`이 애플리케이션 컨테이너에 설정됩니다.
  {{< code-block lang="shell" >}}
  export DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true
  {{< /code-block >}}
  
  또는 Datadog ECS Fargate CDK 구성을 통해 활성화할 수 있습니다.
  {{< code-block lang="typescript" >}}
  new DatadogECSFargate(this, 'Datadog', {
    apm: { isEnabled: true, traceInferredProxyServices: true },
  });
  {{< /code-block >}}
  
  또는 Datadog ECS Fargate Terraform 모듈을 통해 활성화할 수 있습니다.
  {{< code-block lang="typescript" >}}
  module "ecs_fargate_task" { 
    dd_apm = {
      enabled = true,
      trace_inferred_proxy_services = true
    }
  }
  {{< /code-block >}}

- 기본 애플리케이션이 [지원되는 웹 프레임워크](#supported-versions-and-web-frameworks)를 실행 중입니다.
- 애플리케이션 트레이서가 [최소 버전](#supported-versions-and-web-frameworks)을 충족합니다.

#### 지원되는 버전 및 웹 프레임워크 {#supported-versions-and-web-frameworks}

| 런타임 | Datadog 트레이서 | 트레이서 버전 | 프레임워크 |
| ------- | -------------- | ---------------| ---------- |
| Node.js | `dd-trace-js` | v[4.50.0][2]+ 또는 v[5.26.0][1]+ | express, fastify, hapi, koa, microgateway-core, next, paperplane, restify, router, apollo |
| Go | `dd-trace-go` | v[1.72.1][3]+ | chi, httptreemux, echo, go-restful, fiber, gin, gorilla mux, httprouter, fasthttp, goji |
| Python | `dd-trace-py` | v[3.1.0][4]+ | aiohttp, asgi, bottle, cherrypy, django, djangorestframework, falcon, fastapi, flask, molten, pyramid, sanic, starlette, tornado, wsgi |
| PHP | `dd-trace-php` | v[1.8.0][7]+ | CakePHP, CodeIgniter, Drupal, FuelPHP, Laminas, Laravel, Lumen, Magento, Neos Flow, Phalcon, Roadrunner, Slim, Symfony, WordPress, Zend Framework |
| .NET | `dd-trace-dotnet` | v[3.15.0][8]+ | ASP.NET, ASP.NET Core |
| Java | `dd-trace-java` | v[1.56.0][9]+ | akka-http, axway-api, azure-functions, finatra, grizzly, jetty, liberty, micronaut, netty, pekko-http, play, ratpack, restlet, servlet, spring-web, spray, synapse, tomcat, undertow, vertx |

## Setup {#setup}

{{< tabs >}}
{{% tab "REST API (v1)" %}}

추론된 스팬을 생성하려면 API Gateway가 다음 헤더를 백엔드 서비스로 전달해야 합니다.
| 헤더 | 값 |
| ------ | ----- |
| `x-dd-proxy` | `'aws-apigateway'` <br><br> **참고**: 작은따옴표를 포함해야 합니다. |
| `x-dd-proxy-request-time-ms` | `context.requestTimeEpoch` |
| `x-dd-proxy-domain-name` | `context.domainName` |
| `x-dd-proxy-httpmethod` | `context.httpMethod` |
| `x-dd-proxy-path` | `context.path` |
| `x-dd-proxy-stage` | `context.stage` |

필수 헤더를 전달하려면 AWS CDK 또는 AWS Console을 사용할 수 있습니다.

{{% collapse-content title="AWS CDK" level="h3" expanded=false id="aws-cdk" %}}

`requestParameters` 아래에 헤더를 추가하고 `$context` 변수를 사용합니다.

```
import { DatadogAPIGatewayRequestParameters } from "datadog-cdk-constructs-v2";

// Datadog integration definition
const ddIntegration = new apigateway.Integration({
  type: apigateway.IntegrationType.HTTP_PROXY,
  integrationHttpMethod: "ANY",
  options: {
    connectionType: apigateway.ConnectionType.INTERNET,
    requestParameters: DatadogAPIGatewayRequestParameters,
  },
  uri: `http://${loadBalancer.loadBalancerDnsName}`,
});

const api = new apigateway.RestApi(this, "MyApi", {
  restApiName: "my-api-gateway",
  deployOptions: { stageName: "prod" },
  defaultIntegration: ddIntegration, // Datadog instrumentation applied here
});
```

{{% /collapse-content %}}


{{% collapse-content title="AWS 콘솔" level="h3" expanded=false id="aws-console" %}}


1. AWS Management Console에서 API Gateway로 이동하여 API의 {{< ui >}}Resources{{< /ui >}} 페이지로 이동합니다. 

2. {{< ui >}}Integration request{{< /ui >}}로 이동하여 {{< ui >}}Edit{{< /ui >}}를 클릭합니다.

3. {{< ui >}}Edit integration request{{< /ui >}} 아래에서 {{< ui >}}URL request headers parameters{{< /ui >}}로 이동합니다. {{< ui >}}Add request header parameter{{< /ui >}}를 클릭합니다.

{{< img src="tracing/trace_collection/apigateway/console_headers.png" alt="6개의 헤더 매개변수를 모두 추가한 후 API Gateway의 API에 표시되는 HTTP 헤더" style="width:100%;" >}}


{{% /collapse-content %}}

{{% /tab %}}

{{% tab "HTTP API (v2)" %}}

추론된 스팬을 생성하려면 API Gateway가 다음 헤더를 백엔드 서비스로 전달해야 합니다.

| 헤더 | 값 |
| ------ | ----- |
| `x-dd-proxy` | `aws-apigateway` |
| `x-dd-proxy-request-time-ms` | `${context.requestTimeEpoch}000` |
| `x-dd-proxy-domain-name` | `$context.domainName` |
| `x-dd-proxy-httpmethod` | `$context.httpMethod` |
| `x-dd-proxy-path` | `$context.path` |
| `x-dd-proxy-stage` | `$context.stage` |

**참고**: `context.requestTimeEpoch`는 v2 API에서 초 단위의 타임스탬프를 반환합니다. Datadog은 밀리초 단위를 요구하므로 `000`를 추가하여 1000을 곱해야 합니다.

다음 트레이서 버전에서는 `aws-apigateway` 대신 `x-dd-proxy`을 `aws-httpapi`로 설정할 수 있습니다. 그러면 추론된 스팬의 이름을 `aws.httpapi`로 지정하고 `component:aws-httpapi`로 태그를 지정하므로 HTTP API와 REST API를 구분할 수 있습니다. `x-dd-proxy-api-id` 및 `x-dd-proxy-region` [선택적 헤더](#optional-headers)도 함께 전송하면 트레이서는 REST API ARN(`arn:aws:apigateway:<region>::/restapis/<api-id>`) 대신 HTTP API 리소스 ARN(`arn:aws:apigateway:<region>::/apis/<api-id>`)을 빌드합니다.

| 런타임 | Datadog 트레이서 | `aws-httpapi` |의 최소 버전
| ------- | -------------- | --------------------------------- |
| Java | `dd-trace-java` | v[1.61.0][10]+ |
| Node.js | `dd-trace-js` | v[5.90.0][11]+ 또는 v[6.0.0][12]+ |
| Python | `dd-trace-py` | v[4.2.0][13]+ |

<div class="alert alert-warning">Go, .NET, PHP 및 위 트레이서의 이전 버전은 인식하지 못하며 <code>aws-httpapi</code> 이를 전송하는 요청에 대해 추론된 스팬을 생성하지 않습니다. API 뒤의 서비스 중 하나라도 이러한 트레이서를 사용하는 경우, 유지합니다. <code>x-dd-proxy</code> 로 설정합니다. <code>aws-apigateway</code>대신 사용합니다.</div>

헤더를 주입하는 매개변수 매핑을 첨부합니다.

{{< code-block lang="typescript" >}}
   import { DatadogAPIGatewayV2ParameterMapping }
     from 'datadog-cdk-constructs-v2';

   const ddIntegration = new apigatewayv2_integrations.HttpUrlIntegration(
     'HttpUrlIntegration',
     'https://example.com',
     { parameterMapping: DatadogAPIGatewayV2ParameterMapping },
   );

   new apigatewayv2.HttpApi(this, 'HttpApi', {
     apiName: 'my-http-api',
     routes: [{
       path: '/{proxy+}',
       methods: [apigatewayv2.HttpMethod.ANY],
       integration: ddIntegration,
     }],
   });
{{< /code-block >}}

[10]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.61.0
[11]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.90.0
[12]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.0.0
[13]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.2.0

{{% /tab %}}
{{< /tabs >}}

## 선택적 헤더 {#optional-headers}

Java, Node.js 및 Python 트레이서는 다음 선택적 헤더를 읽고 해당 값을 추론된 스팬에 추가합니다. 필수 헤더와 동일한 헤더 매핑에 추가합니다.

이 헤더를 사용하려면 `aws-httpapi`와 동일한 트레이서 버전이 필요합니다.

- Java v1.61.0+
- Node.js v5.90.0+ (v5 릴리스 라인) 또는 v6.0.0+
- Python v4.2.0+

이전 버전은 여전히 필수 헤더에서 추론된 스팬을 생성하지만 선택적 헤더는 무시합니다. Go, .NET 및 PHP 트레이서는 API Gateway에 대해 이러한 헤더를 읽지 않습니다.

| 헤더 | REST API (v1) 값 | HTTP API (v2) 값 | 효과 |
| ------ | ------------------- | ------------------- | ------ |
| `x-dd-proxy-account-id` | `context.accountId` | `$context.accountId` | `account_id` 태그를 설정합니다. |
| `x-dd-proxy-api-id` | `context.apiId` | `$context.apiId` | `apiid` 태그를 설정합니다. |
| `x-dd-proxy-region` | `'<region>'` (정적 값, 작은따옴표 필수) | `<region>` (정적 값) | `region` 태그를 설정합니다. |
| `x-dd-proxy-resource-path` | `context.resourcePath` | 사용할 수 없음 | 템플릿화된 `http.route` 및 리소스 이름을 설정합니다(예: `/users/123` 대신 `/users/{id}`). |

`x-dd-proxy-api-id` 및 `x-dd-proxy-region`을 모두 보내면 트레이서는 `dd_resource_key`도 API의 ARN으로 설정합니다. ARN 유형은 API 유형이 아니라 `x-dd-proxy`의 값에 따라 다릅니다.

| `x-dd-proxy` 값 | `dd_resource_key` |
| ------------------ | ----------------- |
| `aws-apigateway` | `arn:aws:apigateway:<region>::/restapis/<api-id>` (REST API) |
| `aws-httpapi` | `arn:aws:apigateway:<region>::/apis/<api-id>` (HTTP API) |

HTTP API에서는 뒤에 있는 서비스가 `aws-httpapi` 지원 기능이 없는 트레이서를 사용하므로 `x-dd-proxy` 값이 `aws-apigateway` 상태로 유지될 수 있습니다. 그러면 트레이서는 HTTP API와 일치하지 않는 REST API ARN을 빌드합니다. 이 경우 `x-dd-proxy-region`를 보내지 마세요. 이 헤더가 없으면 트레이서는 `dd_resource_key`나 `region` 태그를 설정하지 않지만, `apiid` 및 `account_id` 태그는 계속 설정합니다.

**참고**: `x-dd-proxy-resource-path`은 REST API(v1)에서만 지원됩니다. HTTP API에는 `$context.resourcePath` 변수가 없으며, `$context.routeKey`에는 HTTP 메서드(예: `GET /items/{id}`)가 포함되거나 `$default`이므로 이 헤더에 대한 유효한 값이 아닙니다.

## 추론된 스팬 서비스 이름 {#inferred-span-service-name}

추론된 스팬의 서비스는 `x-dd-proxy-domain-name` 헤더의 값입니다. 기본 `execute-api` 엔드포인트의 경우 값은 `<api-id>.execute-api.<region>.amazonaws.com`입니다.

서비스 이름은 문자로 시작해야 하므로 Datadog은 서비스 이름 앞의 숫자를 제거합니다. 예를 들어 `us-east-1`에서 ID가 `46j88ntrv6`인 API는 서비스 `j88ntrv6.execute-api.us-east-1.amazonaws.com` 형태로 표시됩니다. API의 스팬을 찾으려면 앞의 숫자를 제외한 서비스 이름으로 검색합니다. `x-dd-proxy-api-id` 헤더를 보내는 경우 `@apiid` 기준으로도 검색할 수 있습니다.

추론된 스팬에 읽기 쉬운 서비스 이름을 지정하려면 다음 옵션 중 하나를 사용합니다.

- [API Gateway 사용자 지정 도메인 이름][14]에서 API를 제공합니다. 사용자 지정 도메인이 서비스 이름이 됩니다.
- Go, Java 및 Python 백엔드 서비스의 경우, 백엔드 서비스에서 `DD_SERVICE_MAPPING` 설정을 통해 도메인 이름을 원하는 이름으로 매핑합니다.

  {{< code-block lang="shell" >}}
  DD_SERVICE_MAPPING=<api-id>.execute-api.<region>.amazonaws.com:<service-name>
  {{< /code-block >}}

  Node.js, .NET 및 PHP 트레이서에서 `DD_SERVICE_MAPPING`은 추론된 스팬의 이름을 바꾸지 않습니다. 이러한 트레이서의 경우 사용자 지정 도메인 이름을 사용합니다.

## 샘플링 규칙 업데이트 {#update-sampling-rules}

API Gateway 추적을 사용할 때도 헤드 기반 샘플링이 적용됩니다. 추론된 스팬이 새로운 트레이스 루트가 되므로, `service` 값이 [추론된 스팬 서비스 이름](#inferred-span-service-name)과 일치하도록 규칙을 업데이트합니다. 이는 `x-dd-proxy-domain-name` (`execute-api` 도메인 또는 사용자 지정 도메인)의 값이나 `DD_SERVICE_MAPPING`로 설정한 이름입니다. 트레이서는 Datadog이 선행 숫자를 제거하기 전에 샘플링 규칙을 평가하므로, `execute-api` 도메인의 경우 선행 숫자를 포함한 전체 도메인을 사용합니다.

예를 들어, 원래 샘플링 규칙이 다음과 같은 경우:

{{< code-block lang="shell" >}}
# before: sampled upstream service
DD_TRACE_SAMPLING_RULES='[{"service":"pythonapp","sample_rate":0.5}]'
{{< /code-block >}}

다음 방법 중 하나로 규칙을 업데이트합니다.
1. `service` 값을 [추론된 스팬 서비스 이름](#inferred-span-service-name)과 일치하도록 변경합니다.

   {{< code-block lang="shell" >}}
   # option 1: sample the gateway root span
   DD_TRACE_SAMPLING_RULES='[{"service":"<api-id>.execute-api.<region>.amazonaws.com","sample_rate":0.5}]'
   {{< /code-block >}}

1. `service` 키를 제거하여 모든 루트 스팬에 규칙을 적용합니다.
   {{< code-block lang="shell" >}}
   # option 2: apply to all roots
   DD_TRACE_SAMPLING_RULES='[{"sample_rate":0.5}]'
   {{< /code-block >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.26.0
[2]: https://github.com/DataDog/dd-trace-js/releases/tag/v4.50.0
[3]: https://github.com/DataDog/dd-trace-go/releases/tag/v1.72.1
[4]: https://github.com/DataDog/dd-trace-py/releases/tag/v3.1.0
[5]: https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-rest-api.html
[6]: https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api.html
[7]: https://github.com/DataDog/dd-trace-php/releases/tag/1.8.0
[8]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.15.0
[9]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.56.0
[14]: https://docs.aws.amazon.com/apigateway/latest/developerguide/how-to-custom-domains.html