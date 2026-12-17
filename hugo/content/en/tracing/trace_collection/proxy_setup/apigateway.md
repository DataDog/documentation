---
title: Instrumenting Amazon API Gateway
code_lang: apigateway
type: multi-code-lang
code_lang_weight: 60
further_reading:
- link: "/tracing/guide/tutorial-enable-go-aws-ecs-fargate/"
  tag: "Documentation"
  text: "Tutorial - Enabling Tracing for a Go Application on Amazon ECS with Fargate"
- link: "/integrations/ecs_fargate/"
  tag: "Documentation"
  text: "Amazon ECS on AWS Fargate"
- link: "/integrations/eks_fargate"
  tag: "Documentation"
  text: "Amazon EKS on AWS Fargate"

---

{{< callout url="#" btn_hidden="true" header="Tracing for Amazon API Gateway is in Preview" >}}
This feature is in Preview.
{{< /callout >}}


Datadog APM can create **inferred spans** for requests that pass through Amazon API Gateway to container- or EC2-hosted services. The spans power end-to-end traces, service maps, and sampling based on the gateway itself.

<div class="alert alert-warning">If your API Gateway integrates with AWS Lambda, do <b>not</b> follow the instructions on this page. <a href="https://docs.datadoghq.com/serverless/aws_lambda/installation/">Datadog Lambda layers</a> already emit inferred API Gateway spans; adding the proxy headers described here can create duplicate or conflicting traces.</div>


### Prerequisites

- Amazon API Gateway is deployed as a [REST API][5] (v1) or [HTTP API][6] (v2).
  
  **Note**: If using HTTP API (v2), `context.requestTimeEpoch` provides second-level granularity, unlike REST APIs (v1) which provide millisecond precision. This means span duration is approximate. 

- `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED` is set in the application container:
  {{< code-block lang="shell" >}}
  export DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true
  {{< /code-block >}}
  
  Alternatively, enable it through the Datadog ECS Fargate CDK construct:
  {{< code-block lang="typescript" >}}
  new DatadogECSFargate(this, 'Datadog', {
    apm: { isEnabled: true, traceInferredProxyServices: true },
  });
  {{< /code-block >}}
  
  Or you can enable it through the Datadog ECS Fargate Terraform module:
  {{< code-block lang="typescript" >}}
  module "ecs_fargate_task" { 
    dd_apm = {
      enabled = true,
      trace_inferred_proxy_services = true
    }
  }
  {{< /code-block >}}

- Your underlying application is running a [supported web framework](#supported-versions-and-web-frameworks).
- Your application tracer meets the [minimum version](#supported-versions-and-web-frameworks).

#### Supported versions and web frameworks

| Runtime | Datadog Tracer | Tracer version | Frameworks |
| ------- | -------------- | ---------------| ---------- |
| Node.js | `dd-trace-js` | v[4.50.0][2]+ or v[5.26.0][1]+ | express, fastify, hapi, koa, microgateway-core, next, paperplane, restify, router, apollo |
| Go | `dd-trace-go` | v[1.72.1][3]+ | chi, httptreemux, echo, go-restful, fiber, gin, gorilla mux, httprouter, fasthttp, goji |
| Python | `dd-trace-py` | v[3.1.0][4]+ | aiohttp, asgi, bottle, cherrypy, django, djangorestframework, falcon, fastapi, flask, molten, pyramid, sanic, starlette, tornado, wsgi |
| PHP | `dd-trace-php` | v[1.8.0][7]+ | CakePHP, CodeIgniter, Drupal, FuelPHP, Laminas, Laravel, Lumen, Magento, Neos Flow, Phalcon, Roadrunner, Slim, Symfony, WordPress, Zend Framework |
| .NET | `dd-trace-dotnet` | v[3.15.0][8]+ | ASP.NET, ASP.NET Core |
| Java | `dd-trace-java` | v[1.56.0][9]+ | akka-http, axway-api, azure-functions, finatra, grizzly, jetty, liberty, micronaut, netty, pekko-http, play, ratpack, restlet, servlet, spring-web, spray, synapse, tomcat, undertow, vertx |

## Setup

{{< tabs >}}
{{% tab "REST API (v1)" %}}

To create inferred spans, API Gateway must pass the following headers to your backend services:
| Header | Value |
| ------ | ----- |
| `x-dd-proxy` | `'aws-apigateway'` <br><br> **Note**: Single quotes must be included. |
| `x-dd-proxy-request-time-ms` | `context.requestTimeEpoch` |
| `x-dd-proxy-domain-name` | `context.domainName` |
| `x-dd-proxy-httpmethod` | `context.httpMethod` |
| `x-dd-proxy-path` | `context.path` |
| `x-dd-proxy-stage` | `context.stage` |

To pass in the required headers, you can use the AWS CDK or AWS Console:

{{% collapse-content title="AWS CDK" level="h3" expanded=false id="aws-cdk" %}}

Add the headers under `requestParameters` and use `$context` variables:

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


{{% collapse-content title="AWS Console" level="h3" expanded=false id="aws-console" %}}


1. In the AWS Management Console, navigate to API Gateway and go to your API's {{< ui >}}Resources{{< /ui >}} page. 

2. Go to {{< ui >}}Integration request{{< /ui >}} and click {{< ui >}}Edit{{< /ui >}}.

3. Under {{< ui >}}Edit integration request{{< /ui >}}, go to {{< ui >}}URL request headers parameters{{< /ui >}}. Click {{< ui >}}Add request header parameter{{< /ui >}}.

{{< img src="tracing/trace_collection/apigateway/console_headers.png" alt="Your HTTP headers for your API in API Gateway, after you have added all six header parameters." style="width:100%;" >}}


{{% /collapse-content %}}

{{% /tab %}}

{{% tab "HTTP API (v2)" %}}

To create inferred spans, API Gateway must pass the following headers to your backend services:

| Header | Value |
| ------ | ----- |
| `x-dd-proxy` | `aws-apigateway` |
| `x-dd-proxy-request-time-ms` | `${context.requestTimeEpoch}000` |
| `x-dd-proxy-domain-name` | `$context.domainName` |
| `x-dd-proxy-httpmethod` | `$context.httpMethod` |
| `x-dd-proxy-path` | `$context.path` |
| `x-dd-proxy-stage` | `$context.stage` |

**Note**: `context.requestTimeEpoch` returns a timestamp in seconds in v2 APIs. Datadog expects milliseconds, so you must multiply it by 1000 by appending `000`.

With the following tracer versions, you can set `x-dd-proxy` to `aws-httpapi` instead of `aws-apigateway`. The inferred span is then named `aws.httpapi` and tagged `component:aws-httpapi`, so you can tell HTTP APIs apart from REST APIs. If you also send the `x-dd-proxy-api-id` and `x-dd-proxy-region` [optional headers](#optional-headers), the tracer builds the HTTP API resource ARN (`arn:aws:apigateway:<region>::/apis/<api-id>`) instead of the REST API ARN (`arn:aws:apigateway:<region>::/restapis/<api-id>`).

| Runtime | Datadog Tracer | Minimum version for `aws-httpapi` |
| ------- | -------------- | --------------------------------- |
| Java | `dd-trace-java` | v[1.61.0][10]+ |
| Node.js | `dd-trace-js` | v[5.90.0][11]+ or v[6.0.0][12]+ |
| Python | `dd-trace-py` | v[4.2.0][13]+ |

<div class="alert alert-warning">Go, .NET, PHP, and older versions of the tracers above don't recognize <code>aws-httpapi</code> and create no inferred span for requests that send it. If any service behind the API uses one of these tracers, keep <code>x-dd-proxy</code> set to <code>aws-apigateway</code>.</div>

Attach the parameter mapping that injects the headers:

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

## Optional headers

The Java, Node.js, and Python tracers read the following optional headers and add their values to the inferred span. Add them to the same header mapping as the required headers.

These headers require the same tracer versions as `aws-httpapi`:

- Java v1.61.0+
- Node.js v5.90.0+ (v5 release line) or v6.0.0+
- Python v4.2.0+

Older versions still create the inferred span from the required headers but ignore the optional headers. Go, .NET, and PHP tracers don't read these headers for API Gateway.

| Header | REST API (v1) value | HTTP API (v2) value | Effect |
| ------ | ------------------- | ------------------- | ------ |
| `x-dd-proxy-account-id` | `context.accountId` | `$context.accountId` | Sets the `account_id` tag. |
| `x-dd-proxy-api-id` | `context.apiId` | `$context.apiId` | Sets the `apiid` tag. |
| `x-dd-proxy-region` | `'<region>'` (static value, single quotes required) | `<region>` (static value) | Sets the `region` tag. |
| `x-dd-proxy-resource-path` | `context.resourcePath` | Not available | Sets a templated `http.route` and resource name, for example `/users/{id}` instead of `/users/123`. |

When you send both `x-dd-proxy-api-id` and `x-dd-proxy-region`, the tracer also sets `dd_resource_key` to the API's ARN. The ARN type depends on the value of `x-dd-proxy`, not on the type of API:

| `x-dd-proxy` value | `dd_resource_key` |
| ------------------ | ----------------- |
| `aws-apigateway` | `arn:aws:apigateway:<region>::/restapis/<api-id>` (REST API) |
| `aws-httpapi` | `arn:aws:apigateway:<region>::/apis/<api-id>` (HTTP API) |

An HTTP API might keep `x-dd-proxy` set to `aws-apigateway` because a service behind it uses a tracer that doesn't support `aws-httpapi`. The tracer then builds a REST API ARN that doesn't match the HTTP API. In that case, don't send `x-dd-proxy-region`. Without it, the tracer sets neither `dd_resource_key` nor the `region` tag, but still sets the `apiid` and `account_id` tags.

**Note**: `x-dd-proxy-resource-path` is supported for REST APIs (v1) only. HTTP APIs have no `$context.resourcePath` variable, and `$context.routeKey` includes the HTTP method (for example, `GET /items/{id}`) or is `$default`, so it isn't a valid value for this header.

## Inferred span service name

The service of the inferred span is the value of the `x-dd-proxy-domain-name` header. For the default `execute-api` endpoint, the value is `<api-id>.execute-api.<region>.amazonaws.com`.

Service names must start with a letter, so Datadog removes leading digits from the service name. For example, an API with the ID `46j88ntrv6` in `us-east-1` appears as the service `j88ntrv6.execute-api.us-east-1.amazonaws.com`. To find the API's spans, search by the service name without the leading digits. If you send the `x-dd-proxy-api-id` header, you can also search by `@apiid`.

To give the inferred span a readable service name, use one of the following options:

- Serve the API from an [API Gateway custom domain name][14]. The custom domain becomes the service name.
- For Go, Java, and Python backend services, set `DD_SERVICE_MAPPING` on the backend service to map the domain name to a name of your choice:

  {{< code-block lang="shell" >}}
  DD_SERVICE_MAPPING=<api-id>.execute-api.<region>.amazonaws.com:<service-name>
  {{< /code-block >}}

  In the Node.js, .NET, and PHP tracers, `DD_SERVICE_MAPPING` doesn't rename the inferred span. For these tracers, use a custom domain name.

## Update sampling rules

Head-based sampling still applies when using API Gateway tracing. Because the inferred span becomes the new trace root, update your rules so the `service` value matches the [inferred span service name](#inferred-span-service-name). This is the value of `x-dd-proxy-domain-name` (the `execute-api` domain or your custom domain), or the name you set with `DD_SERVICE_MAPPING`. The tracer evaluates sampling rules before Datadog removes leading digits, so for an `execute-api` domain, use the full domain, including any leading digits.

For example, if the original sampling rule is:

{{< code-block lang="shell" >}}
# before: sampled upstream service
DD_TRACE_SAMPLING_RULES='[{"service":"pythonapp","sample_rate":0.5}]'
{{< /code-block >}}

Update the rule in one of the following ways:
1. Change the `service` value to match the [inferred span service name](#inferred-span-service-name):

   {{< code-block lang="shell" >}}
   # option 1: sample the gateway root span
   DD_TRACE_SAMPLING_RULES='[{"service":"<api-id>.execute-api.<region>.amazonaws.com","sample_rate":0.5}]'
   {{< /code-block >}}

1. Remove the `service` key to apply the rule to all root spans:
   {{< code-block lang="shell" >}}
   # option 2: apply to all roots
   DD_TRACE_SAMPLING_RULES='[{"sample_rate":0.5}]'
   {{< /code-block >}}

## Further Reading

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
