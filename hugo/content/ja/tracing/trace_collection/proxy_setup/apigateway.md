---
code_lang: apigateway
code_lang_weight: 60
further_reading:
- link: /tracing/guide/tutorial-enable-go-aws-ecs-fargate/
  tag: ドキュメント
  text: チュートリアル - Fargate を使用する Amazon ECS 上の Go アプリケーションでトレースを有効にする
- link: /integrations/ecs_fargate/
  tag: ドキュメント
  text: Amazon ECS on AWS Fargate
- link: /integrations/eks_fargate
  tag: ドキュメント
  text: Amazon EKS on AWS Fargate
title: Amazon API Gateway のインスツルメンテーション
type: multi-code-lang
---
{{< callout url="#" btn_hidden="true" header="Amazon API Gateway のトレースはプレビュー版です" >}}
この機能はプレビュー版です。
{{< /callout >}}


Datadog APM は、Amazon API Gateway を経由してコンテナまたは EC2 上でホストされるサービスに送られるリクエストに対して、**推定スパン**を作成できます。これらのスパンにより、エンドツーエンドのトレース、サービスマップ、ゲートウェイ自体に基づくサンプリングが可能になります。

<div class="alert alert-warning">API Gateway が AWS Lambda と統合されている場合は、このページの手順に<b>従わないで</b>ください。<a href="https://docs.datadoghq.com/serverless/aws_lambda/installation/">Datadog Lambda layers</a>はすでに推定 API Gateway スパンを出力しているため、ここで説明するプロキシヘッダーを追加すると、トレースの重複や競合が発生する可能性があります。</div>


### 前提条件 {#prerequisites}

- Amazon API Gateway が [REST API][5] (v1) または [HTTP API][6] (v2) としてデプロイされていること。
  
  **注**: HTTP API (v2) を使用する場合、`context.requestTimeEpoch`の分解能は秒単位で、ミリ秒単位の精度を持つ REST API (v1) とは異なります。つまり、スパンの継続時間は概算値です。

- `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED`がアプリケーションコンテナに設定されていること: 
  {{< code-block lang="shell" >}}
  export DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true
  {{< /code-block >}}
  
  または、Datadog ECS Fargate CDK コンストラクトを使用して有効にします: 
  {{< code-block lang="typescript" >}}
  new DatadogECSFargate(this, 'Datadog', {
    apm: { isEnabled: true, traceInferredProxyServices: true },
  });
  {{< /code-block >}}
  
  または、Datadog ECS Fargate Terraform モジュールを使用して有効にすることもできます: 
  {{< code-block lang="typescript" >}}
  module "ecs_fargate_task" { 
    dd_apm = {
      enabled = true,
      trace_inferred_proxy_services = true
    }
  }
  {{< /code-block >}}

- 基盤となるアプリケーションが[サポート対象の Web フレームワーク](#supported-versions-and-web-frameworks)を使用していること。
- アプリケーションのトレーサーが[最低バージョン](#supported-versions-and-web-frameworks)を満たしていること。

#### サポートされているバージョンと Web フレームワーク {#supported-versions-and-web-frameworks}

| ランタイム | Datadog トレーサー | トレーサーバージョン | フレームワーク |
| ------- | -------------- | ---------------| ---------- |
| Node.js | `dd-trace-js` | v[4.50.0][2]+ または v[5.26.0][1]+ | express, fastify, hapi, koa, microgateway-core, next, paperplane, restify, router, apollo |
| Go | `dd-trace-go` | v[1.72.1][3]+ | chi, httptreemux, echo, go-restful, fiber, gin, gorilla mux, httprouter, fasthttp, goji |
| Python | `dd-trace-py` | v[3.1.0][4]+ | aiohttp, asgi, bottle, cherrypy, django, djangorestframework, falcon, fastapi, flask, molten, pyramid, sanic, starlette, tornado, wsgi |
| PHP | `dd-trace-php` | v[1.8.0][7]+ | CakePHP, CodeIgniter, Drupal, FuelPHP, Laminas, Laravel, Lumen, Magento, Neos Flow, Phalcon, Roadrunner, Slim, Symfony, WordPress, Zend Framework |
| .NET | `dd-trace-dotnet` | v[3.15.0][8]+ | ASP.NET, ASP.NET Core |
| Java | `dd-trace-java` | v[1.56.0][9]+ | akka-http, axway-api, azure-functions, finatra, grizzly, jetty, liberty, micronaut, netty, pekko-http, play, ratpack, restlet, servlet, spring-web, spray, synapse, tomcat, undertow, vertx |

## セットアップ {#setup}

{{< tabs >}}
{{% tab "REST API (v1)" %}}

推定スパンを作成するには、API Gateway が以下のヘッダーをバックエンドサービスに渡す必要があります: 
| ヘッダー | 値 |
| ------ | ----- |
| `x-dd-proxy` | `'aws-apigateway'` <br><br> **注**: シングルクォートを含める必要があります。|
| `x-dd-proxy-request-time-ms` | `context.requestTimeEpoch` |
| `x-dd-proxy-domain-name` | `context.domainName` |
| `x-dd-proxy-httpmethod` | `context.httpMethod` |
| `x-dd-proxy-path` | `context.path` |
| `x-dd-proxy-stage` | `context.stage` |

必要なヘッダーを渡すには、AWS CDK または AWS Console を使用できます: 

{{% collapse-content title="AWS CDK" level="h3" expanded=false id="aws-cdk" %}}

`requestParameters`の下にヘッダーを追加し、`$context`変数を使用します。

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


1. AWS Management Console で API Gateway を開き、お使いの API の{{< ui >}}Resources{{< /ui >}}ページに移動します。

2. {{< ui >}}Integration request{{< /ui >}}に移動し、{{< ui >}}Edit{{< /ui >}}をクリックします。

3. {{< ui >}}Edit integration request{{< /ui >}}の下で、{{< ui >}}URL request headers parameters{{< /ui >}}に移動します。{{< ui >}}Add request header parameter{{< /ui >}}をクリックします。

{{< img src="tracing/trace_collection/apigateway/console_headers.png" alt="6 つのヘッダーパラメーターをすべて追加した後の、API Gateway における API の HTTP ヘッダー。" style="width:100%;" >}}


{{% /collapse-content %}}

{{% /tab %}}

{{% tab "HTTP API (v2)" %}}

推定スパンを作成するには、API Gateway が以下のヘッダーをバックエンドサービスに渡す必要があります: 

| ヘッダー | 値 |
| ------ | ----- |
| `x-dd-proxy` | `aws-apigateway` |
| `x-dd-proxy-request-time-ms` | `${context.requestTimeEpoch}000` |
| `x-dd-proxy-domain-name` | `$context.domainName` |
| `x-dd-proxy-httpmethod` | `$context.httpMethod` |
| `x-dd-proxy-path` | `$context.path` |
| `x-dd-proxy-stage` | `$context.stage` |

**注**: `context.requestTimeEpoch`は、v2 API では秒単位のタイムスタンプを返します。Datadog はミリ秒単位を想定しているため、`000`を付加して 1000 倍にする必要があります。

以下のトレーサーバージョンでは、`aws-apigateway`の代わりに`x-dd-proxy`を`aws-httpapi`に設定できます。推定スパンには`aws.httpapi`という名前が付けられ、`component:aws-httpapi`というタグが付けられるため、HTTP API と REST API を区別できます。`x-dd-proxy-api-id`および`x-dd-proxy-region`の[オプションヘッダー](#optional-headers)も送信すると、トレーサーは REST API ARN (`arn:aws:apigateway:<region>::/restapis/<api-id>`) の代わりに HTTP API リソース ARN (`arn:aws:apigateway:<region>::/apis/<api-id>`) を構築します。

| ランタイム | Datadog トレーサー | `aws-httpapi` |の最小バージョン
| ------- | -------------- | --------------------------------- |
| Java | `dd-trace-java` | v[1.61.0][10]+ |
| Node.js | `dd-trace-js` | v[5.90.0][11]+ または v[6.0.0][12]+ |
| Python | `dd-trace-py` | v[4.2.0][13]+ |

<div class="alert alert-warning">Go、.NET、PHP、および上記のトレーサーの古いバージョンは認識せず <code>aws-httpapi</code> それを送信するリクエストの推定スパンを作成しません。API の背後にあるサービスがこれらのトレーサーのいずれかを使用している場合は、 <code>x-dd-proxy</code> の設定を <code>aws-apigateway</code>.</div>

ヘッダーを挿入するパラメーターマッピングを追加します。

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

## オプションヘッダー {#optional-headers}

Java、Node.js、およびPythonのトレーサーは、以下のオプションヘッダーを読み取り、その値を推定スパンに追加します。必須ヘッダーと同じヘッダーマッピングに追加します。

これらのヘッダーには、`aws-httpapi`と同じトレーサーバージョンが必要です。

- Java v1.61.0+
- Node.js v5.90.0+ (v5 リリース系列) または v6.0.0+
- Python v4.2.0+

古いバージョンでも、必須ヘッダーから推定スパンを作成しますが、オプションヘッダーは無視します。Go、.NET、および PHP トレーサーは、API Gateway に対してこれらのヘッダーを読み取りません。

| ヘッダー | REST API (v1) の値 | HTTP API (v2) の値 | 効果 |
| ------ | ------------------- | ------------------- | ------ |
| `x-dd-proxy-account-id` | `context.accountId` | `$context.accountId` | `account_id` タグを設定します。|
| `x-dd-proxy-api-id` | `context.apiId` | `$context.apiId` | `apiid` タグを設定します。|
| `x-dd-proxy-region` | `'<region>'` (静的値、シングルクォートが必要) | `<region>` (静的値) | `region`タグを設定します。|
| `x-dd-proxy-resource-path` | `context.resourcePath` | 利用不可 | テンプレート化された`http.route`とリソース名を設定します (例: `/users/123`ではなく`/users/{id}`)。|

`x-dd-proxy-api-id` と `x-dd-proxy-region` の両方を送信すると、トレーサーは `dd_resource_key` も API の ARN に設定します。ARN のタイプは API のタイプではなく、`x-dd-proxy` の値によって決まります:

| `x-dd-proxy` 値 | `dd_resource_key` |
| ------------------ | ----------------- |
| `aws-apigateway` | `arn:aws:apigateway:<region>::/restapis/<api-id>` (REST API) |
| `aws-httpapi` | `arn:aws:apigateway:<region>::/apis/<api-id>` (HTTP API) |

HTTP API の背後にあるサービスが `aws-httpapi` をサポートしていないトレーサーを使用している場合、`x-dd-proxy` が `aws-apigateway` に設定されたままになることがあります。その場合、トレーサーは HTTP API と一致しない REST API ARN を構築します。その場合は、`x-dd-proxy-region` を送信しないでください。送信しない場合、トレーサーは `dd_resource_key` も `region` タグも設定しませんが、`apiid` タグと `account_id` タグは引き続き設定します。

**注**: `x-dd-proxy-resource-path` は REST API (v1) でのみサポートされています。HTTP API には `$context.resourcePath` 変数がなく、`$context.routeKey` には HTTP メソッド (例: `GET /items/{id}`) が含まれるか、`$default` であるため、このヘッダーの有効な値ではありません。

## 推論されたスパンのサービス名{#inferred-span-service-name}

推論されたスパンのサービスは、`x-dd-proxy-domain-name` ヘッダーの値です。デフォルトの `execute-api` エンドポイントの場合、値は `<api-id>.execute-api.<region>.amazonaws.com` です。

サービス名は英字で始まる必要があるため、Datadog はサービス名の先頭にある数字を削除します。例えば、`us-east-1` 内の ID が `46j88ntrv6` の API は、サービス `j88ntrv6.execute-api.us-east-1.amazonaws.com` として表示されます。API のスパンを見つけるには、先頭の数字を除いたサービス名で検索します。`x-dd-proxy-api-id` ヘッダーを送信すると、`@apiid` でも検索できます。

推論されたスパンに読みやすいサービス名を付けるには、次のいずれかのオプションを使用します。

- [API Gateway のカスタムドメイン名][14]から API を提供します。カスタムドメインがサービス名になります。
- Go、Java、Python のバックエンドサービスの場合、バックエンドサービスで `DD_SERVICE_MAPPING` を設定し、ドメイン名を任意の名前にマッピングします。

  {{< code-block lang="shell" >}}
  DD_SERVICE_MAPPING=<api-id>.execute-api.<region>.amazonaws.com:<service-name>
  {{< /code-block >}}

  Node.js、.NET、PHP のトレーサーでは、`DD_SERVICE_MAPPING` は推論されたスパンの名前を変更しません。これらのトレーサーについては、カスタムドメイン名を使用してください。

## サンプリングルールの更新{#update-sampling-rules}

API Gateway トレーシングを使用する場合でも、ヘッドベースのサンプリングが適用されます。推論されたスパンが新しいトレースルートになるため、`service` の値が [推論されたスパンのサービス名](#inferred-span-service-name) と一致するようにルールを更新します。これは `x-dd-proxy-domain-name` (`execute-api` ドメインまたはカスタムドメイン) の値、または `DD_SERVICE_MAPPING` で設定した名前です。トレーサーは Datadog が先頭の数字を削除する前にサンプリングルールを評価するため、`execute-api` ドメインの場合は、先頭の数字を含めたドメイン全体を使用します。

例えば、元のサンプリングルールが次のようになっている場合：

{{< code-block lang="shell" >}}
# before: sampled upstream service
DD_TRACE_SAMPLING_RULES='[{"service":"pythonapp","sample_rate":0.5}]'
{{< /code-block >}}

以下のいずれかの方法でルールを更新します:
1. `service` の値を [推論されたスパンのサービス名](#inferred-span-service-name) に一致するように変更します:

   {{< code-block lang="shell" >}}
   # option 1: sample the gateway root span
   DD_TRACE_SAMPLING_RULES='[{"service":"<api-id>.execute-api.<region>.amazonaws.com","sample_rate":0.5}]'
   {{< /code-block >}}

1. `service` キーを削除して、すべてのルートスパンにルールを適用します:
   {{< code-block lang="shell" >}}
   # option 2: apply to all roots
   DD_TRACE_SAMPLING_RULES='[{"sample_rate":0.5}]'
   {{< /code-block >}}

## 関連情報{#further-reading}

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