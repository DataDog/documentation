---
title: Distributed Tracing with AWS Lambda Serverless Applications
aliases:
  - /tracing/serverless_functions
  - /tracing/setup_overview/serverless_functions/
  - /serverless/troubleshooting/serverless_apm_metrics/
  - /serverless/distributed_tracing/serverless_trace_merging
  - /serverless/distributed_tracing/serverless_trace_propagation
  - /serverless/distributed_tracing
further_reading:
- link: "https://learn.datadoghq.com/courses/visibility-aws-lambda"
  tag: "Learning Center"
  text: "Configure AWS Lambda for Serverless Monitoring with Datadog"
- link: "/tracing/"
  tag: "Documentation"
  text: "Explore Datadog APM"
- link: "/tracing/trace_search_and_analytics/#live-search-for-15-minutes"
  tag: "Documentation"
  text: "Live Search"
- link: "https://www.datadoghq.com/blog/aws-lambda-tracing-go-java-functions/"
  tag: "Blog"
  text: "Real-time distributed tracing for Go and Java Lambda Functions"
- link: "https://www.datadoghq.com/blog/datadog-serverless-view/"
  tag: "Blog"
  text: "Monitor your serverless stack in the Serverless view"
- link: "https://www.datadoghq.com/blog/monitor-aws-fully-managed-services-datadog-serverless-monitoring/"
  tag: "Blog"
  text: "Datadog Serverless Monitoring for AWS fully managed services"
- link: "https://www.datadoghq.com/blog/dotnet-lambda-functions-distributed-tracing/"
  tag: "Blog"
  text: "Real-time distributed tracing for .NET Lambda functions"
---

{{< img src="tracing/serverless_functions/ServerlessDistributedTrace.png" alt="Trace Serverless Functions" style="width:100%;">}}

By connecting your serverless traces to metrics, Datadog provides a context-rich picture of your application's performance, allowing you to better troubleshoot performance issues given the distributed nature of serverless applications.

The Datadog Python, Node.js, Ruby, Go, Java, and .NET SDKs support distributed tracing for AWS Lambda.

## Send traces from your serverless application

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Architecture diagram for tracing AWS Lambda with Datadog" >}}

The Datadog Python, Node.js, Ruby, Go, Java, and .NET SDKs support distributed tracing for AWS Lambda. You can install the SDK using the [installation instructions][5].

### Runtime recommendations

{{< card-grid card_width="30%" image_width="200">}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/distributed_tracing#ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/distributed_tracing#java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/distributed_tracing#go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/distributed_tracing#net" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

#### Python and Node.js

The Datadog Lambda Library and SDKs for Python and Node.js support:
- Automatic correlation of Lambda logs and traces with trace ID and tag injection.
- Installation without any code changes using Serverless Framework, AWS SAM and AWS CDK integrations.
- Tracing HTTP requests invoking downstream Lambda functions or containers.
- Tracing consecutive Lambda invocations made via the AWS SDK.
- Cold start tracing
- Tracing asynchronous Lambda invocations through AWS Managed Services
  - API Gateway
  - SQS
  - SNS
  - SNS and SQS direct integration
  - Kinesis
  - EventBridge
  - DynamoDB
  - S3
  - Step Functions
- Tracing dozens of additional out-of-the-box [Python][3] and [Node.js][4] libraries.

For Python and Node.js serverless applications, Datadog recommends you [install Datadog SDKs][5].

*Looking to trace through serverless resources not listed above? [Open a feature request][7].*

#### Ruby

The Datadog Lambda Library and SDKs for Ruby support:
- Automatic correlation of Lambda logs and traces with trace ID and tag injection.
- Tracing HTTP requests invoking downstream Lambda functions or containers.
- Tracing dozens of additional out-of-the-box [Ruby][8] libraries.

You can trace your serverless functions in Datadog with [Datadog SDKs][5].

*Looking to trace through serverless resources not listed above? [Open a feature request][7].*

#### Go

The Datadog Lambda Library and SDKs for Go support:
- Manual correlation of Lambda logs and traces with trace ID and tag injection.
- Tracing HTTP requests invoking downstream Lambda functions or containers.
- Tracing dozens of additional out-of-the-box [Go][9] libraries.

For Go serverless applications, Datadog recommends installing [Datadog SDKs][5].

*Looking to trace through serverless resources not listed above? [Open a feature request][7].*

#### Java

The Datadog Lambda Library and SDKs for Java support:
- Correlation of Lambda logs and traces with trace ID and tag injection. See [Connecting Java logs and traces][10] for more details.
- Tracing HTTP requests invoking downstream Lambda functions or containers.
- Tracing dozens of additional out-of-the-box [Java][11] libraries.

For Java serverless applications, Datadog recommends [installing Datadog SDKs][5].

*Have feedback on the Datadog SDKs for Java Lambda functions? Make sure to check out discussions going on in the [#serverless][12] channel in the [Datadog Slack community][13].*

#### .NET

The SDK for .NET supports:
- Tracing HTTP requests invoking downstream Lambda functions or containers.
- Tracing dozens of additional out-of-the-box [.NET][14] libraries.

For .NET serverless applications, Datadog recommends [installing Datadog SDKs][5].

Learn more about [tracing through .NET Azure serverless applications][15].

## Span Auto-linking
{{< img src="serverless/lambda/tracing/autolink.png" alt="In Datadog, a DynamoDB trace. At the top, a message reads 'This trace is linked to other traces'. The Span Links tab is open and displays a clickable link to another DynamoDB trace." style="width:100%;" >}}

Datadog automatically detects linked spans when segments of your asynchronous requests cannot propagate trace context. For example, this may occur when a request triggers an [S3 Change Events][28], or [DynamoDB Streams][29]. You can see Auto-linked spans appear in the [{{< ui >}}Span Links{{< /ui >}} tab][30]. These appear as {{< ui >}}Backward{{< /ui >}} or {{< ui >}}Forward{{< /ui >}}.

_Backward_: The linked span was caused by the trace you are viewing.

_Forward_: The linked span caused the trace you are viewing.


<div class="alert alert-info">Sampling and <a href="/tracing/trace_pipeline/trace_retention/">trace retention filters</a> can interfere with Auto-linking. To improve your chances of seeing Auto-linked spans, increase your sample rate or adjust your retention filters.</div>

### Supported technologies

Span Auto-linking is available for:
- Python AWS Lambda functions instrumented with [`datadog-lambda-python`][33] layer v101+
- Python applications instrumented with [`dd-trace-py`][31] v2.16+
- Node.js AWS Lambda functions instrumented with [`datadog-lambda-js`][34] layer 118+
- Node.js applications instrumented with [`dd-trace-js`][32] v4.53.0+ or v5.29.0+

### DynamoDB Change Stream Auto-linking

For [DynamoDB Change Streams][29], Span Auto-linking supports the following operations:

- `PutItem`
- `UpdateItem`
- `DeleteItem`
- `BatchWriteItem`
- `TransactWriteItems`

<div class="alert alert-info">The <code>PutItem</code> operation requires additional configuration. For more information, see <a href="/serverless/aws_lambda/installation/python/#span-auto-linking">Instrumenting Python Serverless Applications</a> or <a href="/serverless/aws_lambda/installation/nodejs/#span-auto-linking">Instrumenting Node.js Serverless Applications</a>.</div>

### S3 Change Notification Auto-linking

For [S3 Change Notifications][28], Span Auto-linking supports the following operations:

- `PutObject`
- `CompleteMultipartUpload`
- `CopyObject`


## Hybrid environments

For end-to-end visibility across Lambda functions, hosts, containers, and managed services, install the Datadog SDKs (`dd-trace`) on both your Lambda functions and your hosts. Your traces then show a complete picture of requests that cross infrastructure boundaries.

On Lambda, install `dd-trace` with the [Datadog Lambda Extension][35], which runs the Datadog Agent inside the Lambda execution environment and ships traces directly to Datadog with minimal overhead. The Lambda Extension is the recommended installation method for new and existing serverless applications.

See the [Datadog APM documentation][16] for tracing setup in container and host-based environments.

## Profiling your Lambda Functions

Datadog's [Continuous Profiler][27] is available in Preview for Python in version 4.62.0 and layer version 62 and above. This optional feature is enabled by setting the `DD_PROFILING_ENABLED` environment variable to `true`.

The Continuous Profiler works by spawning a thread that periodically wakes up and takes a snapshot of the CPU and heap of all running Python code. This can include the profiler itself. If you want the profiler to ignore itself, set `DD_PROFILING_IGNORE_PROFILER` to `true`.

## Trace Merging

### Use cases

Datadog recommends using only the Datadog APM trace library (`dd-trace`), but in some advanced situations users can combine Datadog tracing and AWS X-Ray using trace merging. Trace merging is available for Node.js and Python AWS Lambda functions. If you aren't sure which SDK to use, read about [choosing your SDK][17].

<div class="alert alert-info">AWS Step Functions tracing is supported natively by Datadog and no longer requires X-Ray. See <a href="/serverless/step_functions/">Serverless Monitoring for AWS Step Functions</a> and <a href="/serverless/step_functions/merge-step-functions-lambda/">Merge Step Functions and Lambda Traces</a>.</div>

There are two primary reasons for instrumenting both `dd-trace` and AWS X-Ray tracing libraries:
- In an AWS serverless environment, you are already tracing your Lambda functions with `dd-trace`, you require AWS X-Ray active tracing for an AWS managed service that Datadog APM doesn't yet instrument (such as AppSync), and you want to visualize the `dd-trace` and AWS X-Ray spans in one single trace.
- In a hybrid environment with both Lambda functions and hosts, `dd-trace` instruments your hosts, AWS X-Ray instruments your Lambda functions, and you want to visualize connected traces for transactions across Lambda functions and hosts.

**Note:** This may result in higher usage bills. X-Ray spans continue to be available in your merged traces after 2-5 minutes. In many cases, Datadog recommends only using a single SDK. Learn more about [choosing your SDK][17].

You can find setup instructions for each of the above use cases below:

- [Trace merging in a serverless-first environment](#trace-merging-in-an-AWS-serverless-environment)
- [Trace merging across AWS Lambda and hosts](#tracing-across-aws-lambda-and-hosts)

### Trace merging in an AWS serverless environment

AWS X-Ray provides both a backend AWS service (AWS X-Ray active tracing) and a set of client libraries. [Enabling the backend AWS service alone in the Lambda console][18] gives you `Initialization` and `Invocation` spans for your AWS Lambda functions. You can also enable AWS X-Ray active tracing from the API Gateway and Step Function consoles.

Both the AWS X-Ray SDK and Datadog APM client libraries (`dd-trace`) add metadata and spans for downstream calls by accessing the function directly. Assuming you are using `dd-trace` to trace at the handler level, your setup should be similar to the following:

1. You have enabled [AWS X-Ray active tracing][18] on your Lambda functions from the AWS Lambda console and our [AWS X-Ray integration within Datadog][19].
2. You have instrumented your Lambda functions with Datadog APM (`dd-trace`) by following the [installation instructions for your Lambda runtime][5].
3. Third-party libraries are automatically patched by `dd-trace`, so the AWS X-Ray client libraries do not need to be installed.
4. Set the `DD_MERGE_XRAY_TRACES` environment variable to `true` on your Lambda functions to merge the X-Ray and `dd-trace` traces (`DD_MERGE_DATADOG_XRAY_TRACES` in Ruby).

<div class="alert alert-warning">
<p><strong>Check the first Lambda's tracing mode before enabling merging.</strong> Without incoming Datadog trace context, enabling merging makes the Datadog trace inherit X-Ray's sampling decision. In <a href="https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html#services-xray-default">PassThrough mode</a>, Lambda does not record X-Ray traces automatically. If there is no upstream X-Ray context, Lambda can generate an unsampled header (<code>Sampled=0</code>), which can cause Datadog traces to be dropped when merging is enabled.</p>
<p>Therefore, if the first Lambda in a request, such as an API Gateway authorizer, has no upstream X-Ray context and X-Ray tracing is disabled for it, leave <code>DD_MERGE_XRAY_TRACES</code> unset or set it to <code>false</code> (the default). Keep Datadog tracing and trace context propagation enabled on that function.</p>
<p>You can enable <code>DD_MERGE_XRAY_TRACES=true</code> on downstream Lambdas with X-Ray active tracing enabled. When they receive Datadog trace context from the first Lambda, they continue that trace and its sampling decision. Enabling merging downstream does not require enabling it on the first Lambda.</p>
</div>

### Tracing across AWS Lambda and hosts

#### Context propagation with the Datadog SDKs (recommended)
Install Datadog SDKs (`dd-trace`) on both your Lambda functions and hosts. Your traces then automatically show a complete picture of requests that cross infrastructure boundaries, whether it be AWS Lambda, containers, on-prem hosts, or managed services.

{{< img src="integrations/amazon_lambda/lambda_host_trace.png" alt="trace of a request from a host to a Lambda function" >}}

## Trace Propagation
{{< img src="serverless/lambda-non-http-trace.png" alt="Serverless Distributed Non-HTTP Trace" style="width:100%;" >}}

### Required setup

Additional instrumentation is sometimes required to see a single, connected trace in Node and Python serverless applications asynchronously triggering Lambda functions. If you are just getting started with monitoring serverless applications in Datadog, [follow our main installation steps][21] and [read this page on choosing your SDK][22]. Once you are sending traces from your Lambda functions to Datadog using the [Datadog Lambda Library][23], you may want to follow these steps to connect traces between two Lambda functions in cases such as:
- Triggering Lambda functions via Step Functions
- Invoking Lambda functions via non-HTTP protocols such as MQTT

Tracing many AWS Managed services (listed [here][24]) is supported out-of-the-box and does not require following the steps outlined on this page.

To successfully connect trace context between resources sending traces, you need to:
- Include Datadog trace context in outgoing events. The outgoing event can originate from a host or Lambda function with `dd-trace` installed.
- Extract the trace context in the consumer Lambda function.

### Passing trace context

The following code samples outline how to pass trace context in outgoing payloads to services which do not support HTTP headers, or managed services not supported [natively][24] by Datadog in Node and Python:

{{< tabs >}}
{{% tab "Python" %}}

In Python, you can use the `get_dd_trace_context` helper function to pass tracing context to outgoing events in a Lambda functions:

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

In Node, you can use the `getTraceHeaders` helper function to pass tracing context to outgoing events in a Lambda function:

```js
const { getTraceHeaders } = require("datadog-lambda-js"); // Datadog tracing helper function

module.exports.handler = async event => {
  const _datadog = getTraceHeaders(); // Captures current Datadog trace context.

  var payload = JSON.stringify({ data: 'sns', _datadog });
  await myCustomClient.sendRequest(payload)
```

{{% /tab %}}
{{< /tabs >}}

#### From hosts

If you aren't passing trace context from your Lambda functions, you can use the following code template in place of the `getTraceHeaders` and `get_dd_trace_context` helper functions to get the current span context. Instructions on how to do this in every runtime are outlined [here][25].

```js
const tracer = require("dd-trace");

exports.handler = async event => {
  const span = tracer.scope().active();
  const _datadog = {}
  tracer.inject(span, 'text_map', _datadog)

  // ...
```

### Extracting trace context

To extract the above trace context from the consumer Lambda function, you need to define an extractor function that captures trace context before the execution of your Lambda function handler. To do this, configure the `DD_TRACE_EXTRACTOR` environment variable to point to the location of your extractor function. The format for this is `<FILE NAME>.<FUNCTION NAME>`. For example, `extractors.json` if the `json` extractor is in the `extractors.js` file. Datadog recommends you place your extractor methods all in one file, as extractors can be re-used across multiple Lambda functions. These extractors are completely customizable to fit any use case.

**Notes**:
- If you are using TypeScript or a bundler like webpack, you must `import` or `require` your Node.js module where the extractors are defined. This ensures the module gets compiled and bundled into your Lambda deployment package.
- If your Node.js Lambda function runs on `arm64`, you must [define the extractor in your function code][26] instead of using the `DD_TRACE_EXTRACTOR` environment variable.

#### Sample extractors

The following code samples outline sample extractors you might use for propagating trace context across a third party system, or an API which does not support standard HTTP headers.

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

## Sending traces to Datadog with the X-Ray Integration

If you have existing X-Ray instrumentation and want to keep using it, [install the AWS X-Ray integration][2] to send traces from X-Ray to Datadog. For new serverless applications, Datadog recommends instrumenting Lambda functions with the [Datadog Lambda Extension][35] instead.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /serverless/distributed_tracing#distributed-tracing-with-datadog-apm
[2]: /integrations/amazon_xray/#overview
[3]: /tracing/trace_collection/compatibility/python
[4]: /tracing/trace_collection/compatibility/nodejs
[5]: /serverless/installation/
[6]: /serverless/distributed_tracing/#trace-merging
[7]: https://docs.datadoghq.com/help/
[8]: /tracing/trace_collection/compatibility/ruby
[9]: /tracing/trace_collection/compatibility/go
[10]: /tracing/other_telemetry/connect_logs_and_traces/java/
[11]: /tracing/trace_collection/compatibility/java
[12]: https://datadoghq.slack.com/archives/CFDPB83M4
[13]: https://chat.datadoghq.com/
[14]: /tracing/trace_collection/compatibility/dotnet-core
[15]: /serverless/azure_app_services
[16]: /tracing/trace_collection/
[17]: /serverless/distributed_tracing/
[18]: https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html
[19]: https://app.datadoghq.com/account/settings#integrations/amazon_xray
[20]: /tracing/send_traces/
[21]: /serverless/installation
[22]: /serverless/distributed_tracing
[23]: /serverless/datadog_lambda_library
[24]: /serverless/distributed_tracing#runtime-recommendations
[25]: /tracing/trace_collection/custom_instrumentation/
[26]: /serverless/guide/handler_wrapper/
[27]: /profiler/
[28]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
[29]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
[30]: https://docs.datadoghq.com/tracing/trace_explorer/trace_view/?tab=spanlinksbeta
[31]: https://github.com/DataDog/dd-trace-py/
[32]: https://github.com/DataDog/dd-trace-js/
[33]: https://github.com/DataDog/datadog-lambda-python
[34]: https://github.com/DataDog/datadog-lambda-js
[35]: /serverless/libraries_integrations/extension/
