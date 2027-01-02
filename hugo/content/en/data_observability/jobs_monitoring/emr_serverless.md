---
title: "Enable Data Observability: Jobs Monitoring for Amazon EMR Serverless"
description: "Collect Amazon EMR Serverless job runs through the Datadog AWS integration, and send Spark traces with the Datadog Java agent in a custom image."
further_reading:
    - link: '/data_observability/jobs_monitoring/'
      tag: 'Documentation'
      text: 'Data Observability: Jobs Monitoring'
    - link: '/integrations/amazon-web-services/'
      tag: 'Documentation'
      text: 'AWS Integration'
    - link: '/monitors/types/data_observability/'
      tag: 'Documentation'
      text: 'Data Observability Monitor'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability: Jobs Monitoring for Amazon EMR Serverless is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

[Data Observability: Jobs Monitoring][1] gives visibility into the performance and reliability of Apache Spark applications on Amazon EMR Serverless. For Amazon EMR on EC2, see [Jobs Monitoring for Spark on Amazon EMR][2].

The setup has two independent parts:

| Part | What Datadog collects | What you set up |
|------|-----------------------|-----------------|
| [Job run collection](#collect-job-runs) | EMR Serverless applications, job runs, and job run attempts, read from AWS APIs | IAM permissions and a setting in Datadog. No custom image is required. |
| [Spark traces](#send-spark-traces) | Spark application, job, and stage spans, sent by the Datadog Java agent in the Spark driver | A custom image that you build and own, a Datadog Agent, and Spark properties |

Set up both parts to link each Spark trace to its AWS job run.

## Prerequisites

For job run collection:

- The [Datadog AWS integration][3] configured for the AWS account that runs your EMR Serverless applications.
- Permission to modify the policies of the Datadog integration IAM role.

For Spark traces:

- A Datadog Agent that your EMR Serverless workers can reach on TCP port 8126. The Agent must [accept traces from other hosts][4] (`apm_non_local_traffic: true`).
- An EMR Serverless application [attached to a VPC][5], with subnets and security groups that allow outbound traffic to the Agent. The Agent's security group must allow inbound traffic on TCP port 8126 from the application's security group.
- A private Amazon ECR repository in the same AWS Region as the application.
- Docker with Buildx, and the AWS CLI.

If you cannot run a Datadog Agent, see [Send traces without a Datadog Agent](#send-traces-without-a-datadog-agent).

## Required policies

Each policy in this setup belongs to a different principal:

| Principal | Required for | Permissions |
|-----------|--------------|-------------|
| Datadog integration IAM role | Job run collection | [Read access to EMR Serverless](#grant-permissions-to-the-datadog-integration-role) |
| Amazon ECR repository | Spark traces | [Image access for the EMR Serverless service](#allow-emr-serverless-to-pull-the-image) |
| User or role that creates or updates the application | Spark traces | `ecr:BatchGetImage`, `ecr:DescribeImages`, and `ecr:GetDownloadUrlForLayer` on the repository |

The job runtime role (execution role) does not need additional permissions, unless you [send traces without a Datadog Agent](#send-traces-without-a-datadog-agent).

## Collect job runs

### Grant permissions to the Datadog integration role

Attach the following policy to the Datadog IAM role configured for your AWS integration:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EmrServerlessJobRuns",
      "Effect": "Allow",
      "Action": [
        "emr-serverless:ListApplications",
        "emr-serverless:GetApplication",
        "emr-serverless:ListJobRuns",
        "emr-serverless:ListJobRunAttempts",
        "emr-serverless:GetJobRun"
      ],
      "Resource": "*"
    }
  ]
}
```

### Enable EMR Serverless in Datadog

1. In Datadog, go to [{{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][6].
1. Next to {{< ui >}}Amazon EMR Serverless{{< /ui >}}, click {{< ui >}}Configure{{< /ui >}}.
1. Select the AWS account that runs your EMR Serverless applications, then click {{< ui >}}Next{{< /ui >}}.
1. Turn on {{< ui >}}EMR Serverless job monitoring{{< /ui >}}.
1. Under {{< ui >}}AWS Regions{{< /ui >}}, select at least one Region.
1. (Optional) Under {{< ui >}}Environment{{< /ui >}}, enter a value for the `env` tag. Datadog adds this tag to every job run from the account.
1. Click {{< ui >}}Add Account{{< /ui >}}.

### Test the connection

1. On the {{< ui >}}Integrations{{< /ui >}} page, open the actions menu for the AWS account under {{< ui >}}Amazon EMR Serverless{{< /ui >}}.
1. Click {{< ui >}}Test connection{{< /ui >}}.

The test checks the permissions in every selected Region. A check that has nothing to read, such as job run details in a Region without job runs, is reported as {{< ui >}}not tested{{< /ui >}}.

**Note**: If you select several Regions, {{< ui >}}Latest crawl{{< /ui >}} shows the status of the last Region crawled only. To check every Region, test the connection.

## Send Spark traces

### Build a custom image

EMR Serverless loads the Datadog Java agent from a [custom image][7]. You build the image from an AWS base image, and store it in your own Amazon ECR repository.

The base image must match the release label of your application:

| Release label | Base image |
|---------------|------------|
| `emr-7.12.0` | `public.ecr.aws/emr-serverless/spark/emr-7.12.0:latest` |
| `emr-spark-8.2.0` | `public.ecr.aws/emr-serverless/spark4/emr-spark-8.2.0:latest` |

If your application already uses a custom image, only one extra step is required: add the `USER root`, `ARG`, `RUN`, and `USER hadoop:hadoop` lines from the following Dockerfile to the end of your own Dockerfile. Then rebuild and push your image, and [set the new image on your application](#set-the-image-on-your-application).

To build a new image:

1. In an empty directory, create a file named `Dockerfile`. Replace `<VERSION>` with the version of the Datadog Java agent. Version 1.71.0 or later is required to link Spark traces to AWS job runs:

   ```dockerfile
   FROM public.ecr.aws/emr-serverless/spark/emr-7.12.0:latest

   USER root
   ARG DD_JAVA_AGENT_VERSION=<VERSION>
   RUN mkdir -p /opt/datadog \
     && curl -fL -o /opt/datadog/dd-java-agent.jar "https://github.com/DataDog/dd-trace-java/releases/download/v${DD_JAVA_AGENT_VERSION}/dd-java-agent-${DD_JAVA_AGENT_VERSION}.jar" \
     && chmod 0644 /opt/datadog/dd-java-agent.jar

   # EMR Serverless runs the image as the hadoop user
   USER hadoop:hadoop
   ```

   For repeatable builds, replace `:latest` with the digest of the base image (`@sha256:<DIGEST>`).

1. Log in to your Amazon ECR registry:

   ```shell
   aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
   ```

1. Build and push the image. The platform must match the architecture of your application: `linux/arm64` for `ARM64`, or `linux/amd64` for `X86_64`:

   ```shell
   docker buildx build \
     --platform linux/arm64 \
     --provenance=false \
     --sbom=false \
     --tag <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/<REPOSITORY>:<TAG> \
     --push .
   ```

Do not add a Datadog API key to the image. The Datadog Agent holds the key and forwards the traces.

### Allow EMR Serverless to pull the image

Add the following repository policy to your Amazon ECR repository. The condition limits access to EMR Serverless applications in your AWS account:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EmrServerlessCustomImageSupport",
      "Effect": "Allow",
      "Principal": {
        "Service": "emr-serverless.amazonaws.com"
      },
      "Action": [
        "ecr:BatchGetImage",
        "ecr:DescribeImages",
        "ecr:GetDownloadUrlForLayer"
      ],
      "Condition": {
        "ArnLike": {
          "aws:SourceArn": "arn:aws:emr-serverless:*:<AWS_ACCOUNT_ID>:/applications/*"
        }
      }
    }
  ]
}
```

### Set the image on your application

An application must be in the `CREATED` or `STOPPED` state before you can update it.

1. If the application is running, wait for its job runs to finish, then stop it:

   ```shell
   aws emr-serverless stop-application --application-id <APPLICATION_ID>
   ```

1. Set the custom image:

   ```shell
   aws emr-serverless update-application \
     --application-id <APPLICATION_ID> \
     --image-configuration '{"imageUri": "<AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/<REPOSITORY>:<TAG>"}'
   ```

### Turn on the Java agent

The Java agent runs in the Spark driver and is turned on with Spark properties. Set the properties for one job run, or as defaults for every job run in an application.

{{< tabs >}}
{{% tab "One job run" %}}

Add the properties to the `spark-defaults` classification when you start the job run:

```shell
aws emr-serverless start-job-run \
  --application-id <APPLICATION_ID> \
  --execution-role-arn <JOB_RUNTIME_ROLE_ARN> \
  --name <JOB_NAME> \
  --job-driver '{
    "sparkSubmit": {
      "entryPoint": "s3://<BUCKET>/<SCRIPT>.py"
    }
  }' \
  --configuration-overrides '{
    "applicationConfiguration": [
      {
        "classification": "spark-defaults",
        "properties": {
          "spark.app.name": "<JOB_NAME>",
          "spark.driver.extraJavaOptions": "-javaagent:/opt/datadog/dd-java-agent.jar",
          "spark.emr-serverless.driverEnv.DD_TRACE_AGENT_URL": "http://<AGENT_HOST>:8126",
          "spark.emr-serverless.driverEnv.DD_DATA_JOBS_ENABLED": "true",
          "spark.emr-serverless.driverEnv.DD_DATA_JOBS_SPARK_SPAN_LINKS_ENABLED": "true",
          "spark.emr-serverless.driverEnv.DD_ENV": "<ENV>",
          "spark.emr-serverless.driverEnv.DD_SERVICE": "<JOB_NAME>"
        }
      }
    ]
  }'
```

{{% /tab %}}
{{% tab "Application defaults" %}}

While the application is in the `CREATED` or `STOPPED` state, add the properties to its runtime configuration. If the application already has a runtime configuration, include your existing classifications and properties in the command:

```shell
aws emr-serverless update-application \
  --application-id <APPLICATION_ID> \
  --runtime-configuration '[
    {
      "classification": "spark-defaults",
      "properties": {
        "spark.driver.extraJavaOptions": "-javaagent:/opt/datadog/dd-java-agent.jar",
        "spark.emr-serverless.driverEnv.DD_TRACE_AGENT_URL": "http://<AGENT_HOST>:8126",
        "spark.emr-serverless.driverEnv.DD_DATA_JOBS_ENABLED": "true",
        "spark.emr-serverless.driverEnv.DD_DATA_JOBS_SPARK_SPAN_LINKS_ENABLED": "true",
        "spark.emr-serverless.driverEnv.DD_ENV": "<ENV>"
      }
    }
  ]'
```

Set the service name for each job run in `sparkSubmitParameters`:

```text
--conf spark.emr-serverless.driverEnv.DD_SERVICE=<JOB_NAME>
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">A job run can override these properties and turn off the Java agent:
<ul>
<li>If a job run sets its own <code>spark.driver.extraJavaOptions</code>, include <code>-javaagent:/opt/datadog/dd-java-agent.jar</code> in that value.</li>
<li>If a job run includes the <code>spark-defaults</code> classification, it replaces the application's <code>spark-defaults</code> properties. Include all of the Datadog properties in the job run.</li>
</ul>
</div>

| Property | Description |
|----------|-------------|
| `spark.driver.extraJavaOptions` | Loads the Java agent from the custom image. |
| `DD_TRACE_AGENT_URL` | The URL of the Datadog Agent that receives the traces. |
| `DD_DATA_JOBS_ENABLED` | Turns on Data Observability: Jobs Monitoring in the Java agent. |
| `DD_DATA_JOBS_SPARK_SPAN_LINKS_ENABLED` | Links each Spark trace to its AWS job run. |
| `DD_ENV` | The `env` tag on the Spark traces. Use the same value as {{< ui >}}Environment{{< /ui >}} in the Datadog settings. |
| `DD_SERVICE` | The job name in Datadog. Use the same value as the name of the AWS job run. |

To set an environment variable on the Spark driver, prefix its name with `spark.emr-serverless.driverEnv.`.

### Send traces without a Datadog Agent

<div class="alert alert-danger"><strong>TODO</strong>: This configuration is not tested on EMR Serverless yet. Test it, then update or remove this section before publishing.</div>

Instead of sending traces to a Datadog Agent, the Java agent can export them in OpenTelemetry (OTLP) format directly to the [Datadog OTLP traces intake endpoint][8]. The custom image is the same, but the application needs outbound internet access to the endpoint instead of access to an Agent.

In the Spark properties, remove `DD_TRACE_AGENT_URL` and set these environment variables on the driver:

| Environment variable | Value |
|----------------------|-------|
| `OTEL_TRACES_EXPORTER` | `otlp` |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL` | `http/protobuf` |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | {{< region-param key="otlp_trace_endpoint" code="true" >}} |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` | `EMR.secret@<SECRET_NAME>` |

The headers contain your Datadog API key. To keep the key out of the job settings, store the full header value, `dd-api-key=<DATADOG_API_KEY>,compute_stats=true`, as a plaintext secret in AWS Secrets Manager, and [reference the secret][9] by name. The job runtime role needs permission to read the secret.

## Validation

1. Start a job run in your EMR Serverless application, and wait for it to finish.
1. In Datadog, open [Data Observability: Jobs Monitoring][1] and search for the job name.
1. Open the job run. If you set up both parts, the setup works if you see an `emr_serverless.job` span for the AWS job run, with the Spark spans below it. The Spark spans contain the details of the Spark application, jobs, and stages.

## Troubleshooting

### Job runs do not appear

1. [Test the connection](#test-the-connection). If a check fails, compare the Datadog integration role with the [required policy](#grant-permissions-to-the-datadog-integration-role).
1. Confirm that the Region of the application is selected under {{< ui >}}AWS Regions{{< /ui >}}.

### Spark traces do not appear

1. In the job run details in AWS, confirm that the Spark properties include `-javaagent:/opt/datadog/dd-java-agent.jar` and the `DD_` variables.
1. Open the driver's `stderr` log, and look for messages from the Java agent. Connection errors mean that the driver cannot reach the Datadog Agent on TCP port 8126. Check the subnets, routes, and security groups.
1. On the Datadog Agent host, confirm that the Agent [accepts traces from other hosts][4].

### The application or job run fails to start

1. Confirm that the base image matches the release label of the application, and that the image platform matches its architecture.
1. Confirm that the image is in the same Region as the application, and that the [repository policy](#allow-emr-serverless-to-pull-the-image) is attached.

### Spark traces are not linked to AWS job runs

1. Confirm that the image contains version 1.71.0 or later of the Java agent.
1. Confirm that `DD_DATA_JOBS_SPARK_SPAN_LINKS_ENABLED` is set to `true` on the driver.
1. Confirm that [job run collection](#collect-job-runs) is enabled for the same AWS account and Region.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /data_observability/jobs_monitoring/emr/
[3]: /integrations/amazon-web-services/
[4]: /tracing/trace_collection/dd_libraries/
[5]: https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/vpc-access.html
[6]: https://app.datadoghq.com/data-obs/settings/integrations
[7]: https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/application-custom-image.html
[8]: /opentelemetry/setup/otlp_ingest/traces/
[9]: https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/secrets-manager.html
