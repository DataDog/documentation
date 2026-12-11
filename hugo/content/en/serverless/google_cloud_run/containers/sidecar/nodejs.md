---
title: Instrumenting a Node.js Cloud Run Container with Sidecar
code_lang: nodejs
type: multi-code-lang
code_lang_weight: 20
further_reading:
- link: '/tracing/trace_collection/single-step-apm/'
  tag: 'Documentation'
  text: 'Single Step APM Instrumentation'
- link: '/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/'
  tag: 'Documentation'
  text: 'Tracing Node.js Applications'
- link: '/tracing/other_telemetry/connect_logs_and_traces/nodejs/'
  tag: 'Documentation'
  text: 'Correlating Node.js Logs and Traces'
---

<div class="alert alert-info">A sample application is <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/node">available on GitHub</a>.</div>

## Setup

### Instrumentation

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="nodejs" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="js" %}}
   {{% /tab %}}

   {{% tab "YAML Deploy" %}}
   {{% gcr-install-sidecar-yaml language="nodejs" %}}
   {{% /tab %}}

   {{% tab "Other" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### Set up APM tracing

   **Note**: If you enabled Single Step Instrumentation (Preview) in the [Datadog CLI or Terraform tab](#instrumentation), skip this section.

   1. In your main application, install the `dd-trace` package.

      {{< code-block lang="shell" disable_copy="false" >}}
npm install dd-trace
{{< /code-block >}}

   2. Initialize the Node.js tracer with the `NODE_OPTIONS` environment variable:
   {{< code-block lang="dockerfile" disable_copy="false" >}}
ENV NODE_OPTIONS="--require dd-trace/init"
{{< /code-block >}}

   For more information, see [Tracing Node.js applications][1].

### Set up logs

   In the [Instrumentation](#instrumentation) step, you created a shared volume. You may have also set the `DD_SERVERLESS_LOG_PATH` environment variable, which defaults to `/shared-volume/logs/app.log`.

   Configure your logging library to write logs to the file set in `DD_SERVERLESS_LOG_PATH`. In Node.js, Datadog recommends writing logs in a JSON format. For example, you can use a third-party logging library such as `winston`:

   {{< code-block lang="javascript" disable_copy="false" >}}
const { createLogger, format, transports } = require('winston');

const LOG_FILE = "/shared-volume/logs/app.log"

const logger = createLogger({
  level: 'info',
  exitOnError: false,
  format: format.json(),
  transports: [
    new transports.File({ filename: LOG_FILE }),
    new transports.Console()
  ],
});

logger.info('Hello world!');
{{< /code-block >}}

   Datadog recommends setting the environment variables `DD_LOGS_INJECTION=true` (in your main container) and `DD_SOURCE=nodejs` (in your sidecar container) to enable advanced Datadog log parsing.

   For more information, see [Correlating Node.js Logs and Traces][2].

### Send custom metrics

   To send custom metrics, [view code examples][3]. In serverless, only the *distribution* metric type is supported.

### Enable profiling (preview)

   To enable the [Continuous Profiler][6], set the environment variable `DD_PROFILING_ENABLED=true` in your application container.

   <div class="alert alert-info">Datadog's Continuous Profiler is available in preview for Google Cloud Run services.</div>

### Redeploy your application

   If you changed your application code or Dockerfile in the previous sections, rebuild your container image and redeploy your Cloud Run service. If you instrumented with the Datadog CLI and your deployment replaces the Cloud Run service configuration, run the `datadog-ci cloud-run instrument` command again after redeploying.

{{% serverless-init-env-vars-sidecar language="nodejs" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Distributed tracing with Pub/Sub

{{% gcr-pubsub-push-tracing %}}

## Troubleshooting

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/
[2]: /tracing/other_telemetry/connect_logs_and_traces/nodejs/
[3]: /metrics/custom_metrics/dogstatsd_metrics_submission/?tab=nodejs#code-examples-5
[6]: /profiler/
