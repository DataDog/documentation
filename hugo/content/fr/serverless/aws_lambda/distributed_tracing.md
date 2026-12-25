---
aliases:
- /fr/tracing/serverless_functions
- /fr/tracing/setup_overview/serverless_functions/
- /fr/serverless/troubleshooting/serverless_apm_metrics/
- /fr/serverless/distributed_tracing/serverless_trace_merging
- /fr/serverless/distributed_tracing/serverless_trace_propagation
- /fr/serverless/distributed_tracing
further_reading:
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: Centre d'apprentissage
  text: Configurer AWS Lambda pour Serverless Monitoring avec Datadog
- link: /tracing/
  tag: Documentation
  text: Découvrez Datadog APM
- link: /tracing/trace_search_and_analytics/#live-search-for-15-minutes
  tag: Documentation
  text: Recherche en direct
- link: https://www.datadoghq.com/blog/aws-lambda-tracing-go-java-functions/
  tag: Blog
  text: Traçage distribué en temps réel pour les fonctions Lambda Go et Java
- link: https://www.datadoghq.com/blog/datadog-serverless-view/
  tag: Blog
  text: Surveillez votre stack Serverless dans la vue Serverless
- link: https://www.datadoghq.com/blog/monitor-aws-fully-managed-services-datadog-serverless-monitoring/
  tag: Blog
  text: Datadog Serverless Monitoring pour les services AWS entièrement gérés
- link: https://www.datadoghq.com/blog/dotnet-lambda-functions-distributed-tracing/
  tag: Blog
  text: Traçage distribué en temps réel pour les fonctions Lambda .NET
title: Traçage distribué avec les applications Serverless AWS Lambda
---
{{< img src="tracing/serverless_functions/ServerlessDistributedTrace.png" alt="Tracer les fonctions Serverless" style="width:100%;">}}

En reliant les traces de vos applications Serverless aux métriques, Datadog vous donne une vue contextualisée des performances de votre application. Vous pouvez ainsi mieux diagnostiquer les problèmes de performance liés à la nature distribuée des applications Serverless.

Les SDK Datadog pour Python, Node.js, Ruby, Go, Java et .NET prennent en charge le distributed tracing pour AWS Lambda.

## Envoyez des traces depuis votre application Serverless {#send-traces-from-your-serverless-application}

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Schéma d'architecture pour le traçage d'AWS Lambda avec Datadog" >}}

Les SDK Datadog pour Python, Node.js, Ruby, Go, Java et .NET prennent en charge le distributed tracing pour AWS Lambda. Vous pouvez installer le SDK en suivant les [instructions d'installation][5].

### Recommandations par environnement d'exécution {#runtime-recommendations}

{{< card-grid card_width="30%" image_width="200">}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/distributed_tracing#ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/distributed_tracing#java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/distributed_tracing#go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/distributed_tracing#net" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

#### Python et Node.js {#python-and-nodejs}

La bibliothèque Datadog Lambda et les SDK pour Python et Node.js prennent en charge :
- Corrélation automatique des logs et des traces Lambda avec injection d'ID de trace et de tag.
- Installation sans aucune modification de code via les intégrations Serverless Framework, AWS SAM et AWS CDK.
- Traçage des requêtes HTTP invoquant des fonctions Lambda ou des conteneurs en aval.
- Traçage des invocations Lambda consécutives effectuées via le SDK AWS.
- Traçage des démarrages à froid
- Traçage des invocations Lambda asynchrones via les services gérés AWS
  - API Gateway
  - SQS
  - SNS
  - Intégration directe SNS et SQS
  - Kinesis
  - EventBridge
  - DynamoDB
  - S3
  - Step Functions
- Traçage de dizaines de bibliothèques [Python][3] et [Node.js][4] supplémentaires prêtes à l'emploi.

Pour les applications Serverless Python et Node.js, Datadog vous recommande d'[installer les SDK Datadog][5].

*Vous souhaitez effectuer un traçage via des ressources Serverless non répertoriées ci-dessus ? [Ouvrez une demande de fonctionnalité][7].*

#### Ruby {#ruby}

La bibliothèque Datadog Lambda et les SDK pour Ruby prennent en charge :
- Corrélation automatique des logs et des traces Lambda avec injection d'ID de trace et de tag.
- Traçage des requêtes HTTP appelant des fonctions Lambda ou des conteneurs en aval.
- Traçage de dizaines de bibliothèques [Ruby][8] supplémentaires prêtes à l'emploi.

Vous pouvez tracer vos fonctions Serverless dans Datadog avec les [SDK Datadog][5].

*Vous souhaitez suivre les traces dans des ressources Serverless non répertoriées ci-dessus ? [Ouvrez une demande de fonctionnalité][7].*

#### Go {#go}

La bibliothèque Datadog Lambda et les SDK pour Go prennent en charge :
- Corrélation manuelle des logs et des traces Lambda avec injection d'ID de trace et de tag.
- Traçage des requêtes HTTP invoquant des fonctions Lambda ou des conteneurs en aval.
- Traçage de dizaines de bibliothèques [Go][9] supplémentaires prêtes à l'emploi.

Pour les applications Serverless Go, Datadog recommande d'installer les [SDK Datadog][5].

*Vous souhaitez suivre les traces dans des ressources Serverless non répertoriées ci-dessus ? [Ouvrez une demande de fonctionnalité][7].*

#### Java {#java}

La bibliothèque Datadog Lambda et les SDK pour Java prennent en charge :
- Corrélation des logs et des traces Lambda avec injection d'ID de trace et de tag. Consultez [Connexion des logs et des traces Java][10] pour plus de détails.
- Traçage des requêtes HTTP invoquant des fonctions Lambda ou des conteneurs en aval.
- Traçage de dizaines de bibliothèques [Java][11] supplémentaires prêtes à l'emploi.

Pour les applications Serverless Java, Datadog recommande d'[installer les SDK Datadog][5].

*Vous avez des commentaires sur les SDK Datadog pour les fonctions Lambda Java ? Consultez les discussions en cours sur le canal [#serverless][12] de la [communauté Slack Datadog][13].*

#### .NET {#net}

Le SDK pour .NET prend en charge :
- Traçage des requêtes HTTP invoquant des fonctions Lambda ou des conteneurs en aval.
- Traçage de dizaines de bibliothèques [.NET][14] supplémentaires prêtes à l'emploi.

Pour les applications Serverless .NET, Datadog recommande d'[installer les SDK Datadog][5].

En savoir plus sur le [traçage des applications Serverless Azure .NET][15].

## Liaison automatique des spans {#span-auto-linking}
{{< img src="serverless/lambda/tracing/autolink.png" alt="Dans Datadog, une trace DynamoDB. En haut, un message indique « Cette trace est liée à d'autres traces ». L'onglet Span Links est ouvert et affiche un lien cliquable vers une autre trace DynamoDB." style="width:100%;" >}}

Datadog détecte automatiquement les spans liés lorsque des segments de vos requêtes asynchrones ne peuvent pas propager le contexte de trace. Par exemple, cela peut se produire lorsqu'une requête déclenche des [événements de modification S3][28] ou des [flux DynamoDB][29]. Vous pouvez voir les spans liés automatiquement apparaître dans l'onglet [{{< ui >}}Span Links{{< /ui >}}][30]. Ils apparaissent sous la forme de {{< ui >}}Backward{{< /ui >}} ou de {{< ui >}}Forward{{< /ui >}}.

_Backward_ : le span lié a été causé par la trace que vous consultez.

_Forward_ : le span lié a causé la trace que vous consultez.


<div class="alert alert-info">L'échantillonnage et les <a href="/tracing/trace_pipeline/trace_retention/">filtres de rétention de traces</a> peuvent interférer avec la liaison automatique. Pour augmenter vos chances de voir des spans liés automatiquement, augmentez votre taux d'échantillonnage ou ajustez vos filtres de rétention.</div>

### Technologies prises en charge {#supported-technologies}

La liaison automatique des spans est disponible pour :
- Les fonctions AWS Lambda Python instrumentées avec la couche [`datadog-lambda-python`][33] v101+
- Les applications Python instrumentées avec [`dd-trace-py`][31] v2.16+
- Les fonctions AWS Lambda Node.js instrumentées avec la couche [`datadog-lambda-js`][34] 118+
- Les applications Node.js instrumentées avec [`dd-trace-js`][32] v4.53.0+ ou v5.29.0+

### Liaison automatique des flux de modification DynamoDB {#dynamodb-change-stream-auto-linking}

Pour les [flux de modification DynamoDB][29], la liaison automatique des spans prend en charge les opérations suivantes :

- `PutItem`
- `UpdateItem`
- `DeleteItem`
- `BatchWriteItem`
- `TransactWriteItems`

<div class="alert alert-info">Le <code>PutItem</code> l'opération nécessite une configuration supplémentaire. Pour plus d'informations, consultez <a href="/serverless/aws_lambda/installation/python/#span-auto-linking">Instrumenter les applications Serverless Python</a> ou <a href="/serverless/aws_lambda/installation/nodejs/#span-auto-linking">Instrumenter les applications Serverless Node.js</a>.</div>

### Liaison automatique des notifications de modification S3 {#s3-change-notification-auto-linking}

Pour les [notifications de modification S3][28], la liaison automatique des spans prend en charge les opérations suivantes :

- `PutObject`
- `CompleteMultipartUpload`
- `CopyObject`


## Environnements hybrides {#hybrid-environments}

Pour une visibilité de bout en bout sur les fonctions Lambda, les hosts, les conteneurs et les services gérés, installez les SDK Datadog (`dd-trace`) à la fois sur vos fonctions Lambda et sur vos hosts. Vos traces affichent alors une image complète des requêtes qui traversent les limites de l'infrastructure.

Sur Lambda, installez `dd-trace` avec la [Datadog Lambda Extension][35], qui exécute le Datadog Agent au sein de l'environnement d'exécution Lambda et envoie les traces directement à Datadog avec un impact minimal. La Lambda Extension est la méthode d'installation recommandée pour les applications Serverless nouvelles et existantes.

Consultez la [documentation Datadog APM][16] pour la configuration du traçage dans les environnements reposant sur des conteneurs et des hosts.

## Profilage de vos fonctions Lambda {#profiling-your-lambda-functions}

Le [Continuous Profiler][27] de Datadog est disponible en préversion pour Python à partir de la version 4.62.0 et pour les couches de version 62 ou ultérieure. Cette fonctionnalité optionnelle est activée en définissant la variable d'environnement `DD_PROFILING_ENABLED` sur `true`.

Le Continuous Profiler fonctionne en lançant un thread qui se réveille périodiquement et prend un instantané du processeur et du tas pour l'ensemble du code Python en cours d'exécution. Cela peut inclure le profileur lui-même. Si vous souhaitez que le profileur s'ignore lui-même, définissez `DD_PROFILING_IGNORE_PROFILER` sur `true`.

## Fusion de traces {#trace-merging}

### Cas d'utilisation {#use-cases}

Datadog recommande d'utiliser uniquement la bibliothèque de traces Datadog APM (`dd-trace`), mais dans certaines situations avancées, les utilisateurs peuvent combiner le traçage Datadog et AWS X-Ray en utilisant la fusion de traces. La fusion de traces est disponible pour les fonctions AWS Lambda Node.js et Python. Si vous ne savez pas quel SDK utiliser, lisez la section sur le [choix de votre SDK][17].

<div class="alert alert-info">Le traçage AWS Step Functions est pris en charge nativement par Datadog et ne nécessite plus X-Ray. Consultez <a href="/serverless/step_functions/">Serverless Monitoring pour AWS Step Functions</a> et <a href="/serverless/step_functions/merge-step-functions-lambda/">Fusionner les traces Step Functions et Lambda</a>.</div>

Il existe deux raisons principales pour instrumenter à la fois `dd-trace` et les bibliothèques de traçage AWS X-Ray :
- Dans un environnement AWS serverless, vous tracez déjà vos fonctions Lambda avec `dd-trace`, vous avez besoin du traçage actif AWS X-Ray pour un service géré AWS que Datadog APM n'instrumente pas encore (tel qu'AppSync), et vous souhaitez visualiser les spans `dd-trace` et AWS X-Ray dans une seule trace.
- Dans un environnement hybride comprenant à la fois des fonctions Lambda et des hosts, `dd-trace` instrumente vos hosts, AWS X-Ray instrumente vos fonctions Lambda et vous souhaitez visualiser les traces connectées des transactions entre les fonctions Lambda et les hosts.

**Remarque :** Cela peut entraîner des factures plus élevées. Les spans X-Ray continuent d'être disponibles dans vos traces fusionnées après 2 à 5 minutes. Dans de nombreux cas, Datadog recommande d'utiliser un seul SDK. En savoir plus sur le [choix de votre SDK][17].

Vous trouverez ci-dessous les instructions de configuration pour chacun des cas d'utilisation ci-dessus :

- [Fusion de traces dans un environnement axé sur le serverless](#trace-merging-in-an-AWS-serverless-environment)
- [Fusion de traces entre AWS Lambda et des hosts](#tracing-across-aws-lambda-and-hosts)

### Fusion de traces dans un environnement AWS serverless {#trace-merging-in-an-aws-serverless-environment}

AWS X-Ray fournit à la fois un service AWS côté serveur (traçage actif AWS X-Ray) et un ensemble de bibliothèques clientes. [L'activation du seul service AWS côté serveur dans la console Lambda][18] vous donne des spans `Initialization` et `Invocation` pour vos fonctions AWS Lambda. Vous pouvez également activer le traçage actif AWS X-Ray depuis les consoles API Gateway et Step Function.

Le SDK AWS X-Ray et les bibliothèques clientes Datadog APM (`dd-trace`) ajoutent des métadonnées et des spans pour les appels en aval en accédant directement à la fonction. En supposant que vous utilisiez `dd-trace` pour tracer au niveau du gestionnaire, votre configuration devrait être similaire à ce qui suit :

1. Vous avez activé le [traçage actif AWS X-Ray][18] sur vos fonctions Lambda depuis la console AWS Lambda et notre [intégration AWS X-Ray au sein de Datadog][19].
2. Vous avez instrumenté vos fonctions Lambda avec Datadog APM (`dd-trace`) en suivant les [instructions d'installation pour votre environnement d'exécution Lambda][5].
3. Les bibliothèques tierces sont automatiquement patchées par `dd-trace` ; il n'est donc pas nécessaire d'installer les bibliothèques clientes AWS X-Ray.
4. Définissez la variable d'environnement `DD_MERGE_XRAY_TRACES` sur `true` sur vos fonctions Lambda pour fusionner les traces X-Ray et `dd-trace` (`DD_MERGE_DATADOG_XRAY_TRACES` en Ruby).

<div class="alert alert-warning">Si le traçage actif X-Ray est désactivé pour la première fonction Lambda d'une requête, telle qu'un autorisateur API Gateway, et que celle-ci ne dispose d'aucun contexte X-Ray en amont, laissez <code>DD_MERGE_XRAY_TRACES</code> non défini ou défini sur <code>false</code> sur cette fonction. En <a href="https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html#services-xray-default">mode PassThrough</a>, Lambda peut générer un en-tête X-Ray non échantillonné (<code>Sampled=0</code>). Avec la fusion activée, la trace Datadog hérite de cette décision d'échantillonnage et peut être abandonnée. Les fonctions en aval avec le traçage actif activé peuvent toujours activer la fusion, et elles poursuivent la trace Datadog propagée depuis la première fonction.</div>

### Traçage entre AWS Lambda et les hosts {#tracing-across-aws-lambda-and-hosts}

#### Propagation de contexte avec les SDK Datadog (recommandée) {#context-propagation-with-the-datadog-sdks-recommended}
Installez les SDK Datadog (`dd-trace`) sur vos fonctions Lambda et vos hosts. Vos traces affichent alors automatiquement une image complète des requêtes qui traversent les limites de l'infrastructure, qu'il s'agisse d'AWS Lambda, de conteneurs, de hosts sur site ou de services gérés.

{{< img src="integrations/amazon_lambda/lambda_host_trace.png" alt="trace d'une requête depuis un host vers une fonction Lambda" >}}

## Propagation de trace {#trace-propagation}
{{< img src="serverless/lambda-non-http-trace.png" alt="Trace distribuée non HTTP Serverless" style="width:100%;" >}}

### Configuration requise {#required-setup}

Une instrumentation supplémentaire est parfois nécessaire pour voir une trace unique et connectée dans les applications serverless Node et Python déclenchant de manière asynchrone des fonctions Lambda. Si vous débutez avec la surveillance des applications serverless dans Datadog, [suivez nos étapes d'installation principales][21] et [lisez cette page sur le choix de votre SDK][22]. Une fois que vous envoyez des traces depuis vos fonctions Lambda vers Datadog en utilisant la [bibliothèque Datadog Lambda][23], vous souhaiterez peut-être suivre ces étapes pour connecter les traces entre deux fonctions Lambda dans des cas tels que :
- Déclenchement de fonctions Lambda via Step Functions
- Appel de fonctions Lambda via des protocoles non HTTP tels que MQTT

Le traçage de nombreux services gérés AWS (listés [ici][24]) est pris en charge nativement et ne nécessite pas de suivre les étapes décrites sur cette page.

Pour connecter le contexte de trace entre les ressources qui envoient des traces, vous devez :
- Incluez le contexte de trace Datadog dans les événements sortants. L'événement sortant peut provenir d'un host ou d'une fonction Lambda où `dd-trace` est installé.
- Extrayez le contexte de trace dans la fonction Lambda consommatrice.

### Transmission du contexte de trace {#passing-trace-context}

Les exemples de code suivants décrivent comment transmettre le contexte de trace dans les charges utiles sortantes vers des services qui ne prennent pas en charge les en-têtes HTTP, ou des services gérés non pris en charge [nativement][24] par Datadog en Node et Python :

{{< tabs >}}
{{% tab "Python" %}}

En Python, vous pouvez utiliser la fonction d'assistance `get_dd_trace_context` pour transmettre le contexte de traçage aux événements sortants dans une fonction Lambda :

```py
import json
import boto3
import os

from datadog_lambda.tracing import get_dd_trace_context  # Datadog tracing helper function

def handler(event, context):
    my_custom_client.sendRequest(
        {
          'myCustom': 'data',
          '_datadog': {
              'DataType': 'String',
              'StringValue': json.dumps(get_dd_trace_context()) # Includes trace context in outgoing payload.
          },
        },
    )
```

{{% /tab %}}
{{% tab "Node.js" %}}

En Node, vous pouvez utiliser la fonction d'assistance `getTraceHeaders` pour transmettre le contexte de traçage aux événements sortants dans une fonction Lambda :

```js
const { getTraceHeaders } = require("datadog-lambda-js"); // Datadog tracing helper function

module.exports.handler = async event => {
  const _datadog = getTraceHeaders(); // Captures current Datadog trace context.

  var payload = JSON.stringify({ data: 'sns', _datadog });
  await myCustomClient.sendRequest(payload)
```

{{% /tab %}}
{{< /tabs >}}

#### Depuis des hosts{#from-hosts}

Si vous ne transmettez pas le contexte de trace depuis vos fonctions Lambda, vous pouvez utiliser le modèle de code suivant à la place des fonctions d'assistance `getTraceHeaders` et `get_dd_trace_context` pour obtenir le contexte de span actuel. Les instructions sur la façon de procéder dans chaque environnement d'exécution sont décrites [ici][25].

```js
const tracer = require("dd-trace");

exports.handler = async event => {
  const span = tracer.scope().active();
  const _datadog = {}
  tracer.inject(span, 'text_map', _datadog)

  // ...
```

### Extraction du contexte de trace {#extracting-trace-context}

Pour extraire le contexte de trace ci-dessus de la fonction Lambda consommatrice, vous devez définir une fonction d'extraction qui capture le contexte de trace avant l'exécution du gestionnaire de votre fonction Lambda. Pour ce faire, configurez la variable d'environnement `DD_TRACE_EXTRACTOR` pour qu'elle pointe vers l'emplacement de votre fonction d'extraction. Le format pour cela est `<FILE NAME>.<FUNCTION NAME>`. Par exemple, `extractors.json` si l'extracteur `json` se trouve dans le fichier `extractors.js`. Datadog vous recommande de placer toutes vos méthodes d'extraction dans un seul fichier, car les extracteurs peuvent être réutilisés dans plusieurs fonctions Lambda. Ces extracteurs sont entièrement personnalisables pour s'adapter à tout cas d'utilisation.

**Remarques** :
- Si vous utilisez TypeScript ou un bundler comme webpack, vous devez `import` ou `require` votre module Node.js où les extracteurs sont définis. Cela garantit que le module est compilé et intégré dans votre package de déploiement Lambda.
- Si votre fonction Lambda Node.js s'exécute sur `arm64`, vous devez [définir l'extracteur dans le code de votre fonction][26] au lieu d'utiliser la variable d'environnement `DD_TRACE_EXTRACTOR`.

#### Exemples d'extracteurs {#sample-extractors}

Les exemples de code suivants présentent des extracteurs que vous pouvez utiliser pour propager le contexte de trace via un système tiers ou une API qui ne prend pas en charge les en-têtes HTTP standard.

{{< tabs >}}
{{% tab "Python" %}}

```py
def extractor(payload):
    trace_headers = json.loads(payload["_datadog"]);
    trace_id = trace_headers["x-datadog-trace-id"];
    parent_id = trace_headers["x-datadog-parent-id"];
    sampling_priority = trace_headers["x-datadog-sampling-priority"];
    return trace_id, parent_id, sampling_priority
```
{{% /tab %}}
{{% tab "Node.js" %}}

```js
exports.json = (payload) => {
    const traceData = payload._datadog
    const traceID = traceData["x-datadog-trace-id"];
    const parentID = traceData["x-datadog-parent-id"];
    const sampledHeader = traceData["x-datadog-sampling-priority"];
    const sampleMode = parseInt(sampledHeader, 10);

    return {
      parentID,
      sampleMode,
      source: 'event',
      traceID,
    };
};
```
{{% /tab %}}
{{% tab "Go" %}}

```go
var exampleSQSExtractor = func(ctx context.Context, ev json.RawMessage) map[string]string {
	eh := events.SQSEvent{}

	headers := map[string]string{}

	if err := json.Unmarshal(ev, &eh); err != nil {
		return headers
	}

	// Using SQS as a trigger with a batchSize=1 so it's important we check
  // for this as a single SQS message will drive the execution of the handler.
	if len(eh.Records) != 1 {
		return headers
	}

	record := eh.Records[0]

	lowercaseHeaders := map[string]string{}
	for k, v := range record.MessageAttributes {
		if v.StringValue != nil {
			lowercaseHeaders[strings.ToLower(k)] = *v.StringValue
		}
	}

	return lowercaseHeaders
}

cfg := &ddlambda.Config{
    TraceContextExtractor: exampleSQSExtractor,
}
ddlambda.WrapFunction(handler, cfg)
```
{{% /tab %}}
{{< /tabs >}}

## Envoi de traces à Datadog avec l'intégration X-Ray {#sending-traces-to-datadog-with-the-x-ray-integration}

Si vous disposez déjà d'une instrumentation X-Ray et que vous souhaitez continuer à l'utiliser, [installez l'intégration AWS X-Ray][2] pour envoyer des traces de X-Ray vers Datadog. Pour les nouvelles applications serverless, Datadog recommande plutôt d'instrumenter les fonctions Lambda avec [Datadog Lambda Extension][35].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/serverless/distributed_tracing#distributed-tracing-with-datadog-apm
[2]: /fr/integrations/amazon_xray/#overview
[3]: /fr/tracing/trace_collection/compatibility/python
[4]: /fr/tracing/trace_collection/compatibility/nodejs
[5]: /fr/serverless/installation/
[6]: /fr/serverless/distributed_tracing/#trace-merging
[7]: https://docs.datadoghq.com/fr/help/
[8]: /fr/tracing/trace_collection/compatibility/ruby
[9]: /fr/tracing/trace_collection/compatibility/go
[10]: /fr/tracing/other_telemetry/connect_logs_and_traces/java/
[11]: /fr/tracing/trace_collection/compatibility/java
[12]: https://datadoghq.slack.com/archives/CFDPB83M4
[13]: https://chat.datadoghq.com/
[14]: /fr/tracing/trace_collection/compatibility/dotnet-core
[15]: /fr/serverless/azure_app_services
[16]: /fr/tracing/trace_collection/
[17]: /fr/serverless/distributed_tracing/
[18]: https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html
[19]: https://app.datadoghq.com/account/settings#integrations/amazon_xray
[20]: /fr/tracing/send_traces/
[21]: /fr/serverless/installation
[22]: /fr/serverless/distributed_tracing
[23]: /fr/serverless/datadog_lambda_library
[24]: /fr/serverless/distributed_tracing#runtime-recommendations
[25]: /fr/tracing/trace_collection/custom_instrumentation/
[26]: /fr/serverless/guide/handler_wrapper/
[27]: /fr/profiler/
[28]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
[29]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
[30]: https://docs.datadoghq.com/fr/tracing/trace_explorer/trace_view/?tab=spanlinksbeta
[31]: https://github.com/DataDog/dd-trace-py/
[32]: https://github.com/DataDog/dd-trace-js/
[33]: https://github.com/DataDog/datadog-lambda-python
[34]: https://github.com/DataDog/datadog-lambda-js
[35]: /fr/serverless/libraries_integrations/extension/