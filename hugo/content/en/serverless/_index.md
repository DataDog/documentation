---
title: Serverless
aliases:
  - /graphing/infrastructure/cloudfunctions
  - /graphing/infrastructure/serverless_functions
  - /graphing/infrastructure/serverless/
  - /infrastructure/serverless/
  - /tracing/serverless_functions/datadog_apm
  - /integrations/amazon_lambda/docs.datadoghq.com/serverless/
further_reading:
- link: "/serverless/installation/"
  tag: "Documentation"
  text: "Installing Serverless monitoring"
- link: "https://dtdg.co/fe"
  tag: "Foundation Enablement"
  text: "Join an interactive session to learn more about serverless monitoring"
- link: "https://www.datadoghq.com/state-of-serverless"
  tag: "Blog"
  text: "The State of Serverless"
- link: "https://www.datadoghq.com/blog/azure-container-apps/"
  tag: "Blog"
  text: "Monitor Azure Container Apps with Datadog"
- link: "https://app.datadoghq.com/release-notes?category=Serverless"
  tag: "Release Notes"
  text: "Check out the latest Serverless releases! (App login required)."
cascade:
    algolia:
        rank: 70
---

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/543362476/rendition/1080p/file.mp4?loc=external&signature=4927d13b131aea1e3b4f77efca5af49bb509f5e7f1d6ca06a5267ba02a8c194a" poster="/images/poster/serverless.png" >}}

<br/>

<div class="alert alert-info">Make sure to check out discussions going on in the <a href="https://datadoghq.slack.com/archives/CFDPB83M4">#serverless</a> channel in the <a href="https://chat.datadoghq.com/">Datadog Slack community</a>.</div>

{{< learning-center-callout header="Join an enablement webinar session" hide_image="true" btn_title="Sign Up" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Serverless">}}
Learn how serverless monitoring enables your teams to stay agile and focus their time on building revenue-generating applications while reducing operational overhead.
{{< /learning-center-callout >}}

[Datadog Serverless Monitoring][1] provides full visibility into all of the managed services that power your serverless applications by bringing together real-time metrics, logs and traces from your serverless compute as well as related fully-managed APIs, queues, streams and data stores.

Datadog provides solutions for monitoring [AWS Lambda](#aws-lambda), [Azure App Service](#azure-app-service), [Azure Container Apps](#azure-container-apps), [Azure Functions](#azure-functions), [Google Cloud Run](#google-cloud-run), and [Vercel](#vercel).

### AWS Lambda

[Serverless Monitoring for AWS Lambda][2] enables you to correlate high-level metrics from AWS resources with those of Lambda functions, so you can quickly spot issues and start your investigation.

[Enhanced Lambda metrics][3], which appear in Datadog with the prefix `aws.lambda.enhanced`, are available at second granularity and in near real time. You can use enhanced Lambda metrics for alerts or SLOs on cold starts, estimated AWS costs, timeouts, out-of-memory errors, and memory usage across all of your Lambda functions.

You can send [custom metrics][4] from a Lambda function by generating metrics from logs and traces, using the Datadog Lambda Extension, or using the Datadog Forwarder Lambda.

With [Distributed Tracing][5], you can connect your serverless traces to metrics for a context-rich picture of your application's performance. The Datadog Python, Node.js, Ruby, Go, Java, and .NET SDKs support distributed tracing for AWS Lambda.

[Deployment Tracking][6] helps you to correlate serverless code, configuration, and deployment changes with metrics, traces, and logs from your functions for real-time insight into how these changes may affect the health and performance of your applications.

### AWS Step Functions

AWS Step Functions is a serverless orchestration service that lets developers create and manage multi-step application workflows in AWS.

Monitor metrics and logs from the [AWS Step Functions Integration][13] to view cloud-native telemetry within the {{< ui >}}Serverless{{< /ui >}} app view.

Identify bugs and bottlenecks with [execution traces][14]. Traces for step functions can be generated from Step Function logs and provide granular execution information, including the state machine execution path, inputs and outputs for each step, and step execution length.

Enhanced Step Function metrics, which appear in Datadog with the prefix `aws.states.enhanced`, are available at second granularity and generated directly within Datadog.

### Azure App Service

The [Datadog extension for Azure App Service][7] provides tracing capabilities for Azure Web Apps.

Use the [{{< ui >}}Azure App Service{{< /ui >}} view][8] to:

- Quickly identify apps with high latency or errors

- Track the utilization of your Web Apps, Function Apps, and App Service Plans

- Get insights into the costs of your App Service Plans by visualizing the number of active instances and seeing which are running apps that are submitting traces or logs to Datadog

- Map the apps running on your App Service Plans to identify apps that may be impacting costs or performance

The Datadog extension for Azure App Service provides tracing capabilities for Azure Web Apps. For more information about setting up tracing in Azure, see [Azure App Service][7].

### Azure Container Apps

Azure Container Apps is a fully managed serverless platform for deploying and scaling container-based applications. Datadog provides monitoring and log collection for Container Apps through the [Azure integration][9].

Datadog also provides a solution for [instrumenting your Container Apps applications][10] with a Serverless Agent to enable tracing, custom metrics, and direct log collection.

### Azure Functions

Azure Functions is an event-driven serverless compute service that runs your code in response to triggers such as HTTP requests, queue messages, and timers. Datadog collects Azure Functions metrics through the [Azure integration][20].

Datadog also provides a solution for [instrumenting your Azure Functions][21] to enable tracing, enhanced metrics, and custom metrics. Instrumentation supports .NET, Node.js, Python, and Java functions on Windows and Linux, across the Dedicated, Premium, Consumption, and Flex Consumption hosting plans.

### Google Cloud Run

Google Cloud Run is a lightweight, event-based, asynchronous compute solution that allows you to create small, single-purpose functions. To monitor serverless functions running on Google Cloud, enable the [Google Cloud integration][11].

Datadog also provides a solution for [instrumenting your Cloud Run applications][12] with a Serverless Agent to enable tracing, custom metrics, and direct log collection.

### Vercel

Vercel is a platform for deploying frontend frameworks and serverless functions, such as Next.js applications. The [Vercel integration][15] collects logs, metrics, and traces through Vercel's Log Drains and Trace Drains. It requires no Datadog library or code changes. The {{< ui >}}Serverless{{< /ui >}} app view shows each Vercel project's requests, errors, and logs.

Errors in Vercel Functions logs are grouped into issues in [Error Tracking][16]. This includes `console.error` output, errors logged with Pino or Winston, uncaught exceptions, and function crashes. Error Tracking works from logs alone, without traces, but Error Tracking for logs must be enabled in your organization. Issues use the Vercel project name as the `service` and appear on each project's page in the {{< ui >}}Serverless{{< /ui >}} app view. See [Vercel Error Tracking][17] for what the integration's log pipeline extracts.

To get started, install [Datadog from the Vercel Marketplace][18], then follow the [Vercel integration setup][19].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: http://app.datadoghq.com/functions
[2]: /serverless/aws_lambda
[3]: /serverless/enhanced_lambda_metrics
[4]: /serverless/custom_metrics
[5]: /serverless/distributed_tracing
[6]: /serverless/deployment_tracking
[7]: /serverless/azure_app_service/#overview
[8]: https://app.datadoghq.com/functions?cloud=azure&config_serverless-azure-app=true&group=service
[9]: /integrations/azure/#log-collection
[10]: /serverless/azure_container_apps
[11]: /integrations/google_cloud_platform/
[12]: /serverless/google_cloud_run
[13]: /integrations/amazon_step_functions
[14]: /serverless/step_functions/installation
[15]: /integrations/vercel/
[16]: /error_tracking/backend/logs/
[17]: /integrations/vercel/#error-tracking
[18]: https://vercel.com/marketplace/datadog
[19]: /integrations/vercel/#setup
[20]: /integrations/azure_functions/
[21]: /serverless/azure_functions/
