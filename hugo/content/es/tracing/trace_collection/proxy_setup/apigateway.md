---
code_lang: apigateway
code_lang_weight: 60
further_reading:
- link: /tracing/guide/tutorial-enable-go-aws-ecs-fargate/
  tag: Documentación
  text: Tutorial - Habilitación del rastreo para una aplicación Go en Amazon ECS con
    Fargate
- link: /integrations/ecs_fargate/
  tag: Documentación
  text: Amazon ECS en AWS Fargate
- link: /integrations/eks_fargate
  tag: Documentación
  text: Amazon EKS en AWS Fargate
title: Instrumentación de Amazon API Gateway
type: multi-code-lang
---
{{< callout url="#" btn_hidden="true" header="El rastreo para Amazon API Gateway está en versión preliminar" >}}
Esta función está en versión preliminar.
{{< /callout >}}


Datadog APM puede crear **tramos inferidos** para las solicitudes que pasan a través de Amazon API Gateway a servicios alojados en contenedores o EC2. Los tramos potencian las trazas de extremo a extremo, los mapas de servicios y el muestreo basado en la propia puerta de enlace.

<div class="alert alert-warning">Si su API Gateway se integra con AWS Lambda, <b>no</b> siga las instrucciones de esta página. <a href="https://docs.datadoghq.com/serverless/aws_lambda/installation/">Las capas de Lambda de Datadog</a> ya emiten tramos inferidos de API Gateway; agregar los encabezados de proxy descritos aquí puede crear trazas duplicadas o conflictivas.</div>


### Requisitos previos {#prerequisites}

- Amazon API Gateway se implementa como una [REST API][5] (v1) o [HTTP API][6] (v2).
  
  **Nota**: Si utiliza HTTP API (v2), `context.requestTimeEpoch` proporciona granularidad de segundo nivel, a diferencia de las REST API (v1) que proporcionan precisión de milisegundos. Esto significa que la duración del tramo es aproximada. 

- `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED` se establece en el contenedor de la aplicación:
  {{< code-block lang="shell" >}}
  export DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true
  {{< /code-block >}}
  
  Alternativamente, habilítelo a través del constructo CDK de Datadog ECS Fargate:
  {{< code-block lang="typescript" >}}
  new DatadogECSFargate(this, 'Datadog', {
    apm: { isEnabled: true, traceInferredProxyServices: true },
  });
  {{< /code-block >}}
  
  O puede habilitarlo a través del módulo de Terraform de Datadog ECS Fargate:
  {{< code-block lang="typescript" >}}
  module "ecs_fargate_task" { 
    dd_apm = {
      enabled = true,
      trace_inferred_proxy_services = true
    }
  }
  {{< /code-block >}}

- Su aplicación subyacente está ejecutando un [framework web compatible](#supported-versions-and-web-frameworks).
- Su trazador de aplicaciones cumple con la [versión mínima](#supported-versions-and-web-frameworks).

#### Versiones y frameworks web compatibles {#supported-versions-and-web-frameworks}

| Runtime | Trazador de Datadog | Versión del trazador | Frameworks |
| ------- | -------------- | ---------------| ---------- |
| Node.js | `dd-trace-js` | v[4.50.0][2]+ o v[5.26.0][1]+ | express, fastify, hapi, koa, microgateway-core, next, paperplane, restify, router, apollo |
| Go | `dd-trace-go` | v[1.72.1][3]+ | chi, httptreemux, echo, go-restful, fiber, gin, gorilla mux, httprouter, fasthttp, goji |
| Python | `dd-trace-py` | v[3.1.0][4]+ | aiohttp, asgi, bottle, cherrypy, django, djangorestframework, falcon, fastapi, flask, molten, pyramid, sanic, starlette, tornado, wsgi |
| PHP | `dd-trace-php` | v[1.8.0][7]+ | CakePHP, CodeIgniter, Drupal, FuelPHP, Laminas, Laravel, Lumen, Magento, Neos Flow, Phalcon, Roadrunner, Slim, Symfony, WordPress, Zend Framework |
| .NET | `dd-trace-dotnet` | v[3.15.0][8]+ | ASP.NET, ASP.NET Core |
| Java | `dd-trace-java` | v[1.56.0][9]+ | akka-http, axway-api, azure-functions, finatra, grizzly, jetty, liberty, micronaut, netty, pekko-http, play, ratpack, restlet, servlet, spring-web, spray, synapse, tomcat, undertow, vertx |

## Configuración {#setup}

{{< tabs >}}
{{% tab "REST API (v1)" %}}

Para crear tramos inferidos, API Gateway debe pasar los siguientes encabezados a sus servicios de backend:
| Encabezado | Valor |
| ------ | ----- |
| `x-dd-proxy` | `'aws-apigateway'` <br><br> **Nota**: Se deben incluir las comillas simples. |
| `x-dd-proxy-request-time-ms` | `context.requestTimeEpoch` |
| `x-dd-proxy-domain-name` | `context.domainName` |
| `x-dd-proxy-httpmethod` | `context.httpMethod` |
| `x-dd-proxy-path` | `context.path` |
| `x-dd-proxy-stage` | `context.stage` |

Para pasar los encabezados requeridos, puede usar AWS CDK o AWS Console:

{{% collapse-content title="AWS CDK" level="h3" expanded=false id="aws-cdk" %}}

Agregue los encabezados en `requestParameters` y use las variables `$context`:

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


{{% collapse-content title="Consola de AWS" level="h3" expanded=false id="aws-console" %}}


1. En AWS Management Console, navegue a API Gateway y vaya a la página {{< ui >}}Resources{{< /ui >}} de su API. 

2. Vaya a {{< ui >}}Integration request{{< /ui >}} y haga clic en {{< ui >}}Edit{{< /ui >}}.

3. En {{< ui >}}Edit integration request{{< /ui >}}, vaya a {{< ui >}}URL request headers parameters{{< /ui >}}. Haga clic en {{< ui >}}Add request header parameter{{< /ui >}}.

{{< img src="tracing/trace_collection/apigateway/console_headers.png" alt="Sus encabezados HTTP para su API en API Gateway, después de haber agregado los seis parámetros de encabezado." style="width:100%;" >}}


{{% /collapse-content %}}

{{% /tab %}}

{{% tab "HTTP API (v2)" %}}

Para crear tramos inferidos, API Gateway debe pasar los siguientes encabezados a sus servicios de backend:

| Encabezado | Valor |
| ------ | ----- |
| `x-dd-proxy` | `aws-apigateway` |
| `x-dd-proxy-request-time-ms` | `${context.requestTimeEpoch}000` |
| `x-dd-proxy-domain-name` | `$context.domainName` |
| `x-dd-proxy-httpmethod` | `$context.httpMethod` |
| `x-dd-proxy-path` | `$context.path` |
| `x-dd-proxy-stage` | `$context.stage` |

**Nota**: `context.requestTimeEpoch` devuelve una marca de tiempo en segundos en las API v2. Datadog espera milisegundos, por lo que debe multiplicarlo por 1000 añadiendo `000`.

Con las siguientes versiones del trazador, puede establecer `x-dd-proxy` en `aws-httpapi` en lugar de `aws-apigateway`. El tramo inferido se denomina `aws.httpapi` y se etiqueta `component:aws-httpapi`, para que pueda distinguir las API HTTP de las API REST. Si también envía los [encabezados `x-dd-proxy-api-id` y `x-dd-proxy-region` opcionales](#optional-headers), el trazador construye el ARN del recurso de la API HTTP (`arn:aws:apigateway:<region>::/apis/<api-id>`) en lugar del ARN de la API REST (`arn:aws:apigateway:<region>::/restapis/<api-id>`).

| Entorno de ejecución | Trazador de Datadog | Versión mínima para `aws-httpapi` |
| ------- | -------------- | --------------------------------- |
| Java | `dd-trace-java` | v[1.61.0][10]+ |
| Node.js | `dd-trace-js` | v[5.90.0][11]+ o v[6.0.0][12]+ |
| Python | `dd-trace-py` | v[4.2.0][13]+ |

<div class="alert alert-warning">Go, .NET, PHP y las versiones anteriores de los trazadores mencionados no reconocen <code>aws-httpapi</code> y no crean ningún tramo inferido para las solicitudes que lo envían. Si algún servicio detrás de la API utiliza uno de estos trazadores, mantenga <code>x-dd-proxy</code> establecido en <code>aws-apigateway</code>.</div>

Adjunte el mapeo de parámetros que inyecta los encabezados:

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

## Encabezados opcionales {#optional-headers}

Los trazadores de Java, Node.js y Python leen los siguientes encabezados opcionales y añaden sus valores al tramo inferido. Añádalos al mismo mapeo de encabezados que los encabezados requeridos.

Estos encabezados requieren las mismas versiones de trazador que `aws-httpapi`:

- Java v1.61.0+
- Node.js v5.90.0+ (línea de versión v5) o v6.0.0+
- Python v4.2.0+

Las versiones anteriores aún crean el tramo inferido a partir de los encabezados requeridos, pero ignoran los encabezados opcionales. Los trazadores de Go, .NET y PHP no leen estos encabezados para API Gateway.

| Encabezado | Valor de REST API (v1) | Valor de HTTP API (v2) | Efecto |
| ------ | ------------------- | ------------------- | ------ |
| `x-dd-proxy-account-id` | `context.accountId` | `$context.accountId` | Establece la etiqueta `account_id`. |
| `x-dd-proxy-api-id` | `context.apiId` | `$context.apiId` | Establece la etiqueta `apiid`. |
| `x-dd-proxy-region` | `'<region>'` (valor estático, se requieren comillas simples) | `<region>` (valor estático) | Establece la etiqueta `region`. |
| `x-dd-proxy-resource-path` | `context.resourcePath` | No disponible | Establece un `http.route` con plantilla y un nombre de recurso, por ejemplo `/users/{id}` en lugar de `/users/123`. |

Cuando envía tanto `x-dd-proxy-api-id` como `x-dd-proxy-region`, el trazador también establece `dd_resource_key` en el ARN de la API. El tipo de ARN depende del valor de `x-dd-proxy`, no del tipo de API:

| `x-dd-proxy` Valor | `dd_resource_key` |
| ------------------ | ----------------- |
| `aws-apigateway` | `arn:aws:apigateway:<region>::/restapis/<api-id>` (REST API) |
| `aws-httpapi` | `arn:aws:apigateway:<region>::/apis/<api-id>` (HTTP API) |

Una API HTTP podría mantener `x-dd-proxy` establecido en `aws-apigateway` porque un servicio detrás de ella utiliza un trazador que no admite `aws-httpapi`. El trazador entonces construye un ARN de API REST que no coincide con la API HTTP. En ese caso, no envíe `x-dd-proxy-region`. Sin él, el trazador no establece ni `dd_resource_key` ni la etiqueta `region`, pero aún establece las etiquetas `apiid` y `account_id`.

**Nota**: `x-dd-proxy-resource-path` solo es compatible con las API REST (v1). Las API HTTP no tienen la variable `$context.resourcePath`, y `$context.routeKey` incluye el método HTTP (por ejemplo, `GET /items/{id}`) o es `$default`, por lo que no es un valor válido para este encabezado.

## Nombre de servicio del tramo inferido {#inferred-span-service-name}

El servicio del tramo inferido es el valor del encabezado `x-dd-proxy-domain-name`. Para el punto de conexión `execute-api` predeterminado, el valor es `<api-id>.execute-api.<region>.amazonaws.com`.

Los nombres de servicio deben comenzar con una letra, por lo que Datadog elimina los dígitos iniciales del nombre del servicio. Por ejemplo, una API con el ID `46j88ntrv6` en `us-east-1` aparece como el servicio `j88ntrv6.execute-api.us-east-1.amazonaws.com`. Para encontrar los tramos de la API, busque por el nombre del servicio sin los dígitos iniciales. Si envía el encabezado `x-dd-proxy-api-id`, también puede buscar por `@apiid`.

Para darle al tramo inferido un nombre de servicio legible, use una de las siguientes opciones:

- Sirva la API desde un [nombre de dominio personalizado de API Gateway][14]. El dominio personalizado se convierte en el nombre del servicio.
- Para servicios backend de Go, Java y Python, establezca `DD_SERVICE_MAPPING` en el servicio backend para asignar el nombre de dominio a un nombre de su elección:

  {{< code-block lang="shell" >}}
  DD_SERVICE_MAPPING=<api-id>.execute-api.<region>.amazonaws.com:<service-name>
  {{< /code-block >}}

  En los trazadores de Node.js, .NET y PHP, `DD_SERVICE_MAPPING` no cambia el nombre del tramo inferido. Para estos trazadores, use un nombre de dominio personalizado.

## Actualice las reglas de muestreo {#update-sampling-rules}

El muestreo basado en el inicio del rastreo sigue aplicándose al usar el rastreo de API Gateway. Debido a que el tramo inferido se convierte en la nueva raíz del rastreo, actualice sus reglas para que el valor `service` coincida con el [nombre del servicio del tramo inferido](#inferred-span-service-name). Este es el valor de `x-dd-proxy-domain-name` (el dominio `execute-api` o su dominio personalizado) o el nombre que estableció con `DD_SERVICE_MAPPING`. El trazador evalúa las reglas de muestreo antes de que Datadog elimine los dígitos iniciales, por lo que para un dominio `execute-api`, use el dominio completo, incluyendo cualquier dígito inicial.

Por ejemplo, si la regla de muestreo original es:

{{< code-block lang="shell" >}}
# before: sampled upstream service
DD_TRACE_SAMPLING_RULES='[{"service":"pythonapp","sample_rate":0.5}]'
{{< /code-block >}}

Actualice la regla de una de las siguientes maneras:
1. Cambie el valor `service` para que coincida con el [nombre del servicio del tramo inferido](#inferred-span-service-name):

   {{< code-block lang="shell" >}}
   # option 1: sample the gateway root span
   DD_TRACE_SAMPLING_RULES='[{"service":"<api-id>.execute-api.<region>.amazonaws.com","sample_rate":0.5}]'
   {{< /code-block >}}

1. Elimine la clave `service` para aplicar la regla a todos los tramos raíz:
   {{< code-block lang="shell" >}}
   # option 2: apply to all roots
   DD_TRACE_SAMPLING_RULES='[{"sample_rate":0.5}]'
   {{< /code-block >}}

## Lecturas adicionales {#further-reading}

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