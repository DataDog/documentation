---
code_lang: apigateway
code_lang_weight: 60
further_reading:
- link: /tracing/guide/tutorial-enable-go-aws-ecs-fargate/
  tag: Documentation
  text: Tutoriel - Activation du traçage pour une application Go sur Amazon ECS avec
    Fargate
- link: /integrations/ecs_fargate/
  tag: Documentation
  text: Amazon ECS sur AWS Fargate
- link: /integrations/eks_fargate
  tag: Documentation
  text: Amazon EKS sur AWS Fargate
title: Instrumentation d'Amazon API Gateway
type: multi-code-lang
---
{{< callout url="#" btn_hidden="true" header="Le traçage pour Amazon API Gateway est en préversion" >}}
Cette fonctionnalité est en préversion.
{{< /callout >}}


Datadog APM peut créer des **spans inférés** pour les requêtes qui passent par Amazon API Gateway vers des services hébergés dans des conteneurs ou sur EC2. Les spans alimentent les traces de bout en bout, les cartes de service et l'échantillonnage basé sur la passerelle elle-même.

<div class="alert alert-warning">Si votre API Gateway s'intègre avec AWS Lambda, ne suivez <b>pas</b> les instructions sur cette page. <a href="https://docs.datadoghq.com/serverless/aws_lambda/installation/">Les couches Lambda Datadog</a> émettent déjà des spans API Gateway inférés ; l'ajout des en-têtes de proxy décrits ici peut créer des traces en double ou en conflit.</div>


### Prérequis {#prerequisites}

- Amazon API Gateway est déployé en tant que [REST API][5] (v1) ou [HTTP API][6] (v2).
  
  **Remarque** : si vous utilisez HTTP API (v2), `context.requestTimeEpoch` fournit une granularité à la seconde, contrairement aux API REST (v1) qui fournissent une précision à la milliseconde. Cela signifie que la durée du span est approximative. 

- `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED` est défini dans le conteneur d'application :
  {{< code-block lang="shell" >}}
  export DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true
  {{< /code-block >}}
  
  Vous pouvez également l'activer via le construct CDK Datadog ECS Fargate :
  {{< code-block lang="typescript" >}}
  new DatadogECSFargate(this, 'Datadog', {
    apm: { isEnabled: true, traceInferredProxyServices: true },
  });
  {{< /code-block >}}
  
  Ou vous pouvez l'activer via le module Terraform Datadog ECS Fargate :
  {{< code-block lang="typescript" >}}
  module "ecs_fargate_task" { 
    dd_apm = {
      enabled = true,
      trace_inferred_proxy_services = true
    }
  }
  {{< /code-block >}}

- Votre application sous-jacente exécute un [framework web pris en charge](#supported-versions-and-web-frameworks).
- Votre traceur d'application respecte la [version minimale](#supported-versions-and-web-frameworks).

#### Versions et frameworks web pris en charge {#supported-versions-and-web-frameworks}

| Environnement d'exécution | Traceur Datadog | Version du traceur | Frameworks |
| ------- | -------------- | ---------------| ---------- |
| Node.js | `dd-trace-js` | v[4.50.0][2]+ ou v[5.26.0][1]+ | express, fastify, hapi, koa, microgateway-core, next, paperplane, restify, router, apollo |
| Go | `dd-trace-go` | v[1.72.1][3]+ | chi, httptreemux, echo, go-restful, fiber, gin, gorilla mux, httprouter, fasthttp, goji |
| Python | `dd-trace-py` | v[3.1.0][4]+ | aiohttp, asgi, bottle, cherrypy, django, djangorestframework, falcon, fastapi, flask, molten, pyramid, sanic, starlette, tornado, wsgi |
| PHP | `dd-trace-php` | v[1.8.0][7]+ | CakePHP, CodeIgniter, Drupal, FuelPHP, Laminas, Laravel, Lumen, Magento, Neos Flow, Phalcon, Roadrunner, Slim, Symfony, WordPress, Zend Framework |
| .NET | `dd-trace-dotnet` | v[3.15.0][8]+ | ASP.NET, ASP.NET Core |
| Java | `dd-trace-java` | v[1.56.0][9]+ | akka-http, axway-api, azure-functions, finatra, grizzly, jetty, liberty, micronaut, netty, pekko-http, play, ratpack, restlet, servlet, spring-web, spray, synapse, tomcat, undertow, vertx |

## Configuration {#setup}

{{< tabs >}}
{{% tab "API REST (v1)" %}}

Pour créer des spans inférés, API Gateway doit transmettre les en-têtes suivants à vos services backend :
| En-tête | Valeur |
| ------ | ----- |
| `x-dd-proxy` | `'aws-apigateway'` <br><br> **Remarque** : les guillemets simples doivent être inclus. |
| `x-dd-proxy-request-time-ms` | `context.requestTimeEpoch` |
| `x-dd-proxy-domain-name` | `context.domainName` |
| `x-dd-proxy-httpmethod` | `context.httpMethod` |
| `x-dd-proxy-path` | `context.path` |
| `x-dd-proxy-stage` | `context.stage` |

Pour transmettre les en-têtes requis, vous pouvez utiliser AWS CDK ou AWS Console :

{{% collapse-content title="AWS CDK" level="h3" expanded=false id="aws-cdk" %}}

Ajoutez les en-têtes sous `requestParameters` et utilisez les variables `$context` :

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


{{% collapse-content title="Console AWS" level="h3" expanded=false id="aws-console" %}}


1. Dans la console de gestion AWS, accédez à API Gateway et allez sur la page {{< ui >}}Resources{{< /ui >}} de votre API. 

2. Allez dans {{< ui >}}Integration request{{< /ui >}} et cliquez sur {{< ui >}}Edit{{< /ui >}}.

3. Sous {{< ui >}}Edit integration request{{< /ui >}}, allez dans {{< ui >}}URL request headers parameters{{< /ui >}}. Cliquez sur {{< ui >}}Add request header parameter{{< /ui >}}.

{{< img src="tracing/trace_collection/apigateway/console_headers.png" alt="Vos en-têtes HTTP pour votre API dans API Gateway, après avoir ajouté les six paramètres d'en-tête." style="width:100%;" >}}


{{% /collapse-content %}}

{{% /tab %}}

{{% tab "API HTTP (v2)" %}}

Pour créer des spans inférés, API Gateway doit transmettre les en-têtes suivants à vos services backend :

| En-tête | Valeur |
| ------ | ----- |
| `x-dd-proxy` | `aws-apigateway` |
| `x-dd-proxy-request-time-ms` | `${context.requestTimeEpoch}000` |
| `x-dd-proxy-domain-name` | `$context.domainName` |
| `x-dd-proxy-httpmethod` | `$context.httpMethod` |
| `x-dd-proxy-path` | `$context.path` |
| `x-dd-proxy-stage` | `$context.stage` |

**Remarque** : `context.requestTimeEpoch` renvoie un horodatage en secondes dans les API v2. Datadog attend des millisecondes, vous devez donc le multiplier par 1 000 en ajoutant `000`.

Avec les versions de traceur suivantes, vous pouvez définir `x-dd-proxy` sur `aws-httpapi` au lieu de `aws-apigateway`. Le span inféré est alors nommé `aws.httpapi` et tagué `component:aws-httpapi`, afin que vous puissiez distinguer les API HTTP des API REST. Si vous envoyez également les [en-têtes facultatifs](#optional-headers) `x-dd-proxy-api-id` et `x-dd-proxy-region`, le traceur construit l'ARN de ressource de l'API HTTP (`arn:aws:apigateway:<region>::/apis/<api-id>`) au lieu de l'ARN de l'API REST (`arn:aws:apigateway:<region>::/restapis/<api-id>`).

| Environnement d'exécution | Traceur Datadog | Version minimale pour `aws-httpapi` |
| ------- | -------------- | --------------------------------- |
| Java | `dd-trace-java` | v[1.61.0][10]+ |
| Node.js | `dd-trace-js` | v[5.90.0][11]+ ou v[6.0.0][12]+ |
| Python | `dd-trace-py` | v[4.2.0][13]+ |

<div class="alert alert-warning">Go, .NET, PHP et les versions antérieures des traceurs ci-dessus ne reconnaissent pas <code>aws-httpapi</code> et ne créent aucun span inféré pour les requêtes qui l'envoient. Si un service derrière l'API utilise l'un de ces traceurs, conservez <code>x-dd-proxy</code> défini sur <code>aws-apigateway</code>.</div>

Associez le mappage de paramètres qui injecte les en-têtes :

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

## En-têtes facultatifs {#optional-headers}

Les traceurs Java, Node.js et Python lisent les en-têtes facultatifs suivants et ajoutent leurs valeurs au span inféré. Ajoutez-les au même mappage d'en-têtes que les en-têtes requis.

Ces en-têtes nécessitent les mêmes versions de traceur que `aws-httpapi` :

- Java v1.61.0+
- Node.js v5.90.0+ (branche de version v5) ou v6.0.0+
- Python v4.2.0+

Les versions antérieures créent toujours le span inféré à partir des en-têtes requis, mais ignorent les en-têtes facultatifs. Les traceurs Go, .NET et PHP ne lisent pas ces en-têtes pour API Gateway.

| En-tête | Valeur de l'API REST (v1) | Valeur de l'API HTTP (v2) | Effet |
| ------ | ------------------- | ------------------- | ------ |
| `x-dd-proxy-account-id` | `context.accountId` | `$context.accountId` | Définit le tag `account_id`. |
| `x-dd-proxy-api-id` | `context.apiId` | `$context.apiId` | Définit le tag `apiid`. |
| `x-dd-proxy-region` | `'<region>'` (valeur statique, guillemets simples requis) | `<region>` (valeur statique) | Définit le tag `region`. |
| `x-dd-proxy-resource-path` | `context.resourcePath` | Non disponible | Définit un `http.route` et un nom de ressource basés sur un modèle, par exemple `/users/{id}` au lieu de `/users/123`. |

Lorsque vous envoyez à la fois `x-dd-proxy-api-id` et `x-dd-proxy-region`, le traceur attribue également à `dd_resource_key` l'ARN de l'API. Le type d'ARN dépend de la valeur de `x-dd-proxy`, et non du type d'API :

| `x-dd-proxy` valeur | `dd_resource_key` |
| ------------------ | ----------------- |
| `aws-apigateway` | `arn:aws:apigateway:<region>::/restapis/<api-id>` (API REST) |
| `aws-httpapi` | `arn:aws:apigateway:<region>::/apis/<api-id>` (API HTTP) |

Une API HTTP peut conserver la valeur `aws-apigateway` pour `x-dd-proxy` car un service situé derrière utilise un traceur qui ne prend pas en charge `aws-httpapi`. Le traceur génère alors un ARN d'API REST qui ne correspond pas à l'API HTTP. Dans ce cas, n'envoyez pas `x-dd-proxy-region`. Sans cela, le traceur ne définit ni `dd_resource_key` ni le tag `region`, mais définit tout de même les tags `apiid` et `account_id`.

**Remarque** : `x-dd-proxy-resource-path` est pris en charge uniquement pour les API REST (v1). Les API HTTP ne possèdent pas de variable `$context.resourcePath`, et `$context.routeKey` inclut la méthode HTTP (par exemple, `GET /items/{id}`) ou est `$default`, ce qui en fait une valeur non valide pour cet en-tête.

## Nom de service du span déduit {#inferred-span-service-name}

Le service du span déduit correspond à la valeur de l'en-tête `x-dd-proxy-domain-name`. Pour l'endpoint `execute-api` par défaut, la valeur est `<api-id>.execute-api.<region>.amazonaws.com`.

Les noms de service doivent commencer par une lettre ; Datadog supprime donc les chiffres initiaux du nom de service. Par exemple, une API avec l'ID `46j88ntrv6` dans `us-east-1` apparaît sous le nom de service `j88ntrv6.execute-api.us-east-1.amazonaws.com`. Pour trouver les spans de l'API, effectuez une recherche par le nom de service sans les chiffres initiaux. Si vous envoyez l'en-tête `x-dd-proxy-api-id`, vous pouvez également effectuer une recherche par `@apiid`.

Pour donner au span déduit un nom de service lisible, utilisez l'une des options suivantes :

- Rendez l'API accessible via un [nom de domaine personnalisé API Gateway][14]. Le domaine personnalisé devient le nom du service.
- Pour les services backend Go, Java et Python, définissez `DD_SERVICE_MAPPING` sur le service backend pour mapper le nom de domaine à un nom de votre choix :

  {{< code-block lang="shell" >}}
  DD_SERVICE_MAPPING=<api-id>.execute-api.<region>.amazonaws.com:<service-name>
  {{< /code-block >}}

  Dans les traceurs Node.js, .NET et PHP, `DD_SERVICE_MAPPING` ne renomme pas le span déduit. Pour ces traceurs, utilisez un nom de domaine personnalisé.

## Mettre à jour les règles d'échantillonnage {#update-sampling-rules}

L'échantillonnage en tête de trace s'applique toujours lors de l'utilisation du traçage API Gateway. Comme le span déduit devient la nouvelle racine de trace, mettez à jour vos règles afin que la valeur `service` corresponde au [nom du service du span déduit](#inferred-span-service-name). Il s'agit de la valeur de `x-dd-proxy-domain-name` (le domaine `execute-api` ou votre domaine personnalisé), ou du nom que vous avez défini avec `DD_SERVICE_MAPPING`. Le traceur évalue les règles d'échantillonnage avant que Datadog ne supprime les chiffres initiaux ; pour un domaine `execute-api`, utilisez donc le domaine complet, y compris les chiffres initiaux.

Par exemple, si la règle d'échantillonnage d'origine est :

{{< code-block lang="shell" >}}
# before: sampled upstream service
DD_TRACE_SAMPLING_RULES='[{"service":"pythonapp","sample_rate":0.5}]'
{{< /code-block >}}

Mettez à jour la règle de l'une des manières suivantes :
1. Modifiez la valeur `service` pour qu'elle corresponde au [nom du service du span déduit](#inferred-span-service-name) :

   {{< code-block lang="shell" >}}
   # option 1: sample the gateway root span
   DD_TRACE_SAMPLING_RULES='[{"service":"<api-id>.execute-api.<region>.amazonaws.com","sample_rate":0.5}]'
   {{< /code-block >}}

1. Supprimez la clé `service` pour appliquer la règle à tous les spans racines :
   {{< code-block lang="shell" >}}
   # option 2: apply to all roots
   DD_TRACE_SAMPLING_RULES='[{"sample_rate":0.5}]'
   {{< /code-block >}}

## Pour aller plus loin {#further-reading}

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