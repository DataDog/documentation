---
title: Instrumenting a Python Cloud Run Container with Sidecar
code_lang: python
type: multi-code-lang
code_lang_weight: 10
further_reading:
  - link: '/tracing/trace_collection/automatic_instrumentation/dd_libraries/python/'
    tag: 'Documentation'
    text: 'Tracing Python Applications'
  - link: '/tracing/other_telemetry/connect_logs_and_traces/python/'
    tag: 'Documentation'
    text: 'Correlating Python Logs and Traces'
---

<div class="alert alert-info">A sample application is <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/python">available on GitHub</a>.</div>

## Setup
1. **Install the Datadog agent and Python SDK**.

{{< tabs >}}

{{% tab "Single Step Instrumentation (Preview)" %}}

Using Single Step Instrumentation (SSI), you can automate instrumentation setup using one command. See [Single Step Instrumentation compatibility](/tracing/trace_collection/single-step-apm/compatibility/) for supported runtimes.

{{< tabs >}}

{{% tab "Datadog CLI" %}}
{{% gcr-ssi-datadog-ci language="python" %}}
{{% /tab %}}

{{% tab "Terraform" %}}
{{% gcr-ssi-Terraform language="python" %}}
{{% /tab %}}

{{< /tabs >}}

{{% /tab %}}

{{< tab "Manual" >}}
<ol>
<li>
<p><strong>Install the Datadog Python SDK</strong>.</p>
<p>Add <code>ddtrace</code> to your <code>requirements.txt</code> or <code>pyproject.toml</code>. You can find the latest version on <a href="https://pypi.org/project/ddtrace/">PyPI</a>:</p>
{{< code-block lang="text" filename="requirements.txt" disable_copy="false" collapsible="true" >}}
ddtrace==<VERSION>
{{< /code-block >}}
<p>Alternatively, you can install the SDK in your Dockerfile:</p>
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
RUN pip install ddtrace
{{< /code-block >}}
<p>Then, wrap your start command with <code>ddtrace-run</code>:</p>
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
CMD ["ddtrace-run", "python", "app.py"]
{{< /code-block >}}
<p>For more information, see <a href="/tracing/trace_collection/automatic_instrumentation/dd_libraries/python">Tracing Python applications</a>.</p>
</li>
<li>
<p><strong>Install serverless-init as a sidecar</strong>.</p>
{{% serverless-init-install mode="sidecar" %}}
{{< tabs >}}
{{% tab "Datadog CLI" %}}
{{% gcr-install-sidecar-datadog-ci %}}
{{% /tab %}}
{{% tab "Terraform" %}}
{{% gcr-install-sidecar-terraform %}}
{{% /tab %}}
{{% tab "YAML Deploy" %}}
{{% gcr-install-sidecar-yaml language="python" %}}
{{% /tab %}}
{{% tab "Other" %}}
{{% gcr-install-sidecar-other %}}
{{% /tab %}}
{{< /tabs >}}
</li>
</ol>
{{< /tab >}}

{{< /tabs >}}

2. **Set up logs**.

   In the previous step, you created a shared volume. You may have also set the `DD_SERVERLESS_LOG_PATH` environment variable, which defaults to `/shared-volume/logs/app.log`.

   In this step, configure your logging library to write logs to the file set in `DD_SERVERLESS_LOG_PATH`. You can also set a custom format for log/trace correlation and other features. Datadog recommends setting the following environment variables:
   - `ENV PYTHONUNBUFFERED=1`: In your main container. Ensure Python outputs appear immediately in container logs instead of being buffered.
   - `ENV DD_LOGS_INJECTION=true`: In your main container. Enable log/trace correlation for supported loggers.
   - `DD_SOURCE=python`: In your sidecar container. Enable advanced Datadog log parsing.

   Then, update your logging library. For example, you can use Python's native `logging` library:
   {{< code-block lang="python" disable_copy="false" >}}
LOG_FILE = "/shared-logs/logs/app.log"
os.makedirs(os.path.dirname(LOG_FILE), exist_ok=True)

FORMAT = ('%(asctime)s %(levelname)s [%(name)s] [%(filename)s:%(lineno)d] '
        '[dd.service=%(dd.service)s dd.env=%(dd.env)s dd.version=%(dd.version)s dd.trace_id=%(dd.trace_id)s dd.span_id=%(dd.span_id)s] '
        '- %(message)s')

logging.basicConfig(
    level=logging.INFO,
    format=FORMAT,
    handlers=[
        logging.FileHandler(LOG_FILE),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)
logger.level = logging.INFO

logger.info('Hello world!')
{{< /code-block >}}

   For more information, see [Correlating Python Logs and Traces][3].

4. {{% gcr-service-label %}}

5. **Send custom metrics**.

   To send custom metrics, [install the DogStatsD client][4] and [view code examples][5]. In serverless, only the *distribution* metric type is supported.

6. **Enable profiling (preview)**.

   To enable the [Continuous Profiler][6], set the environment variable `DD_PROFILING_ENABLED=true` in your application container.

   <div class="alert alert-info">Datadog's Continuous Profiler is available in preview for Google Cloud Run services.</div>

{{% serverless-init-env-vars-sidecar language="python" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## Distributed tracing with Pub/Sub

Set `DD_TRACE_INFERRED_PROXY_SERVICES_ENABLED=true` in the application container. This creates an inferred `gcp.pubsub.receive` span for the push request.

Google Cloud Pub/Sub push subscription tracing requires `ddtrace` version 4.8.0 or later.

{{% gcr-pubsub-push-tracing %}}

## Troubleshooting

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[3]: /tracing/other_telemetry/connect_logs_and_traces/python/
[4]: /extend/dogstatsd/?tab=python#install-the-dogstatsd-client
[5]: /metrics/custom_metrics/dogstatsd_metrics_submission/?tab=python#code-examples-5
[6]: /profiler/
