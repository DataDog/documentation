---
title: Amazon ECS Managed Instances
description: Install and configure the Datadog Agent on Amazon Elastic Container Service Managed Instances
further_reading:
    - link: "/agent/amazon_ecs/logs/"
      tag: "Documentation"
      text: "Collect your application logs"
    - link: "/agent/amazon_ecs/apm/"
      tag: "Documentation"
      text: "Collect your application traces"
    - link: "/agent/amazon_ecs/data_collected/#metrics"
      tag: "Documentation"
      text: "Collect ECS metrics"
    - link: "/agent/amazon_ecs/tags/"
      tag: "Documentation"
      text: "Assign tags to all data emitted by a container"
    - link: "https://www.datadoghq.com/blog/ecs-default-monitors/"
      tag: "Blog"
      text: "Catch and remediate ECS issues faster with default monitors and the ECS Explorer"
    - link: "https://www.datadoghq.com/blog/ecs-managed-instances-log-collection/"
      tag: "Blog"
      text: "Collect ECS Managed Instances logs without sidecars using the Datadog Agent"
---

Datadog Container Monitoring enables visibility into applications running on [Amazon ECS Managed Instances][29].

### How it works
To monitor your ECS Managed Instances with Datadog, run the Datadog Agent as a **daemon task**. A daemon task allows ECS to automatically deploy to each host as managed instances join your cluster. This enables full visibility into all containers on the instance without requiring changes to your application task definitions.

## Setup

<div class="alert alert-info">This setup requires Datadog Agent 7.77.0+.</div>

The following instructions assume that you have configured an ECS Managed Instances cluster. See the [Amazon ECS Managed Instances documentation for creating a cluster][1].

1. [Create a daemon task definition file](#create-a-daemon-task-definition-file)
2. [Register the daemon task definition](#register-the-daemon-task-definition)
3. [Create the daemon](#create-the-daemon)

### Create a daemon task definition file

This ECS daemon task definition launches the Datadog Agent container with the necessary configurations.

1. Download [datadog-agent-ecs-managed-instances-daemon.json][7]. This file provides minimal configuration for core infrastructure monitoring. For more sample daemon task definition files with various features enabled, see the [Set up additional Agent features][27] section on this page.
2. Modify the daemon task definition file:
    - Set the `DD_API_KEY` environment variable by replacing `<YOUR_DATADOG_API_KEY>` with the [Datadog API key][5] for your account. Alternatively, you can also [supply the ARN of a secret stored in AWS Secrets Manager][9].
    - Set the `DD_SITE` environment variable to your [Datadog site][10]. Your site is: {{< region-param key="dd_site" code="true" >}}
3. (Optional) To add an Agent health check, add the following to your ECS daemon task definition:
    ```json
    "healthCheck": {
      "retries": 3,
      "command": ["CMD-SHELL","agent health"],
      "timeout": 5,
      "interval": 30,
      "startPeriod": 15
    }
    ```

### Register the daemon task definition

{{< tabs >}}
{{% tab "AWS Console" %}}

1. Log in to your [AWS Console][1] and navigate to the Elastic Container Service section.
2. Select {{< ui >}}Daemon Task Definitions{{< /ui >}} in the navigation pane. On the {{< ui >}}Create new daemon task definition{{< /ui >}} menu, select {{< ui >}}Create new daemon task definition with JSON{{< /ui >}}.
3. In the JSON editor box, paste the contents of your daemon task definition file.
4. Select {{< ui >}}Create{{< /ui >}}.

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
Use the [AWS CLI][1] to execute the following command:

```bash
aws ecs register-daemon-task-definition --cli-input-json file://<path to datadog-agent-ecs-managed-instances-daemon.json>
```
[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}


### Create the daemon

The daemon is attached to a capacity provider and deploys automatically to each managed instance in that capacity provider.

{{< tabs >}}
{{% tab "AWS Console" %}}
1. Log in to your [AWS Web Console][1] and navigate to the Elastic Container Service section.
2. Choose the cluster to run the Datadog Agent on.
3. On the {{< ui >}}Daemons{{< /ui >}} tab, click {{< ui >}}Create{{< /ui >}}.
4. For {{< ui >}}Daemon Task Definition{{< /ui >}}, select the daemon task definition created in the previous steps.
5. Enter a {{< ui >}}Daemon name{{< /ui >}}.
6. For {{< ui >}}Capacity Provider{{< /ui >}}, choose the capacity provider tied to the cluster.
7. Fill in the rest of the optional fields based on your preference.
8. Click {{< ui >}}Create{{< /ui >}}.

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}
Use the [AWS CLI][1] to execute the following command:

```bash
aws ecs create-daemon \
--daemon-name <DAEMON_NAME> \
--daemon-task-definition-arn <DAEMON_TASK_DEFINITION_ARN> \
--cluster-arn <CLUSTER_ARN> \
--capacity-provider-arns <CAPACITY_PROVIDER_ARN>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

## Set up additional Datadog Agent features

### Metrics collection

To enable integrations, add Docker label annotations to your application containers in the ECS task definition.

#### Add an integration

##### Update the task definition

{{< tabs >}}
{{% tab "AWS Console" %}}

1. Log in to your [AWS Web Console][1] and navigate to the ECS section.
2. Choose the cluster your application is running on.
3. Click the {{< ui >}}Tasks{{< /ui >}} tab, then click the {{< ui >}}Task definition{{< /ui >}} for your application.
4. Click the {{< ui >}}Create new revision{{< /ui >}} button.
5. Under the application container, add the following {{< ui >}}Docker labels{{< /ui >}}:

| Key                           | Value                                           |
|-------------------------------|-------------------------------------------------|
| com.datadoghq.ad.instances    | `[{"host": "%%host%%", "port": <PORT_NUMBER>}]` |
| com.datadoghq.ad.check_names  | `["<CHECK_NAME>"]`                              |
| com.datadoghq.ad.init_configs | `[{}]`                                          |

6. Click the {{< ui >}}Update{{< /ui >}} button, then click the {{< ui >}}Create{{< /ui >}} button.

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}

Add `dockerLabels` to your application container in the task definition JSON, then register the new revision using the [AWS CLI][1]:

```json
{
  "containerDefinitions": [
    {
      "name": "<APP_CONTAINER_NAME>",
      "dockerLabels": {
        "com.datadoghq.ad.instances": "[{\"host\": \"%%host%%\", \"port\": <PORT_NUMBER>}]",
        "com.datadoghq.ad.check_names": "[\"<CHECK_NAME>\"]",
        "com.datadoghq.ad.init_configs": "[{}]"
      }
    }
  ]
}
```

```bash
aws ecs register-task-definition --cli-input-json file://<path-to-task-definition.json>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

##### Update the service

{{< tabs >}}
{{% tab "AWS Console" %}}

1. Within the cluster, click the {{< ui >}}Services{{< /ui >}} tab, then click the {{< ui >}}Service Name{{< /ui >}}.
2. Click the {{< ui >}}Update{{< /ui >}} button.
3. For {{< ui >}}Task Definition{{< /ui >}}, choose the latest {{< ui >}}Revision{{< /ui >}} from the dropdown menu.
4. Click the {{< ui >}}Update Service{{< /ui >}} button.

{{% /tab %}}
{{% tab "AWS CLI" %}}

Use the [AWS CLI][1] to update the service with the new task definition revision:

```bash
aws ecs update-service --cluster <CLUSTER_NAME> \
--service <SERVICE_NAME> \
--task-definition <TASK_DEFINITION_ARN>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

#### Examples

{{< tabs >}}
{{% tab "AWS Console" %}}
Use the following table to enter the Docker labels with the [AWS Web Console][1] for a Redis container:

| Key                           | Value                                  |
|-------------------------------|----------------------------------------|
| com.datadoghq.ad.instances    | `[{"host": "%%host%%", "port": 6379}]` |
| com.datadoghq.ad.check_names  | `["redisdb"]`                          |
| com.datadoghq.ad.init_configs | `[{}]`                                 |

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}
Use the following JSON under `containerDefinitions` to configure a Redis container with Docker labels through the [AWS CLI][1]:

```json
{
  "name": "redis",
  "image": "redis:latest",
  "essential": true,
  "dockerLabels": {
    "com.datadoghq.ad.instances": "[{\"host\": \"%%host%%\", \"port\": 6379}]",
    "com.datadoghq.ad.check_names": "[\"redisdb\"]",
    "com.datadoghq.ad.init_configs": "[{}]"
  }
}
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

#### Alternative: Mount a configuration file

To provide a custom integration configuration, you can also mount a configuration file directly onto the Datadog Agent container.

Create the following file structure:
```
|- datadog
  |- Dockerfile
  |- conf.d
    |-redis.yaml
```

The `redis.yaml` file contains the configurations for the [Redis][28] integration.

{{< code-block lang="yaml" filename="redis.yaml" disable_copy="false" collapsible="true" >}}
ad_identifiers:
  - redis

init_config:

instances:
    - host: %%host%%
      port: 6379
{{< /code-block >}}

The `Dockerfile` is used to build a Datadog Agent image and include the `redis.yaml` file at the correct location:

{{< code-block lang="Dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest

COPY conf.d/ /etc/datadog-agent/conf.d/
{{< /code-block >}}

After the image is built and pushed to an image registry, reference the custom image in the ECS daemon task definition:
```
{
    "containerDefinitions": [
        {
            "image": "<registry-domain>/<namespace-or-account>/<repository>:<tag>",
            "name": "datadog-agent",
            ...
        }
    ],
    ...
}
```

### Trace collection (APM)

Instrument your application based on your setup:

| Language                           |
|------------------------------------|
| [Java][17] |
| [Python][18] |
| [Ruby][19] |
| [Go][20] |
| [Node.js][21] |
| [PHP][22] |
| [C++][23] |
| [.NET Core][24] |
| [.NET Framework][25] |

#### UDS

The recommended method is Unix Domain Socket (UDS). The daemon Agent exposes its socket on the host filesystem, which application tasks access by mounting the same host path.

Consult the sample [datadog-agent-ecs-managed-instances-daemon-apm.json][37] file for a complete daemon task definition.

**Update the daemon task definition** to add the `dd-sockets` host volume and mount:

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

The Agent maintains socket files at `/var/run/datadog/apm.socket` and `/var/run/datadog/dsd.socket`.

**Update each application task definition** to mount the same host path and configure the tracer:

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            ...
            "environment": [
                {
                    "name": "DD_TRACE_AGENT_URL",
                    "value": "unix:///var/run/datadog/apm.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": true,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

### Log collection

<div class="alert alert-info">Log collection with the <code>json-file</code> log driver requires Datadog Agent 7.87.0+.</div>

The daemon Agent collects logs from containers that use the `json-file` log driver. ECS writes the logs of each of these containers to a directory on the instance. A log driver volume gives the Agent container read access to these directories.

Consult the sample [datadog-agent-ecs-managed-instances-daemon-logs.json][38] file for a complete daemon task definition.

**Update the daemon task definition** to enable log collection, add a log driver volume, and mount it in the Agent container:

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_LOGS_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                    "value": "true"
                }
            ],
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/log/ecs/json-file",
                    "sourceVolume": "json_file_logs",
                    "readOnly": true
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "name": "json_file_logs",
            "logDriverVolumeConfiguration": {
                "driver": "json-file"
            }
        }
    ]
}
```

The Agent reads the logs from `/var/log/ecs/json-file`, so mount the volume at that path. To register the daemon task definition, use AWS CLI v2.39.4 or later, or an AWS SDK version that supports `logDriverVolumeConfiguration`.

**Update the application task definitions** to use the `json-file` log driver. For each container whose logs you want to collect, set `logConfiguration`:

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            ...
            "logConfiguration": {
                "logDriver": "json-file"
            }
        }
    ]
}
```

Register the updated task definitions, then update the daemon and your services to use the new revisions. For more information, see [Amazon ECS Managed Daemons][41].

<div class="alert alert-warning">Updating a daemon starts a rolling deployment that drains and replaces the container instances.</div>

The Agent applies each container's tags, such as its ECS task, service, and cluster, to that container's logs.

#### Containers that use another log driver

The Agent collects logs only from containers that use the `json-file` log driver. When `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` is `true`, the Agent flags each container that uses another log driver, such as `awslogs`. For each of these containers, the Agent writes a warning to its log and reports an error in the Agent status. To avoid these messages, do one of the following:

- [Exclude those containers from log collection][39].
- Leave `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` unset, and configure logs for individual containers with [Autodiscovery labels][40].

To collect logs from containers that use another log driver, use one of the following alternatives:

- **AWS FireLens**: Configure a Fluent Bit sidecar in your application task definitions. See the [ECS Fargate log collection documentation][14] for setup instructions.
- **`awslogs` log driver**: Route logs to Amazon CloudWatch Logs and forward them to Datadog using the [CloudWatch Logs Lambda forwarder][30] or a subscription filter.

### Process collection

To collect Live Process information for all your containers and send it to Datadog, update the daemon task definition with the `DD_PROCESS_AGENT_ENABLED` environment variable:

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_PROCESS_AGENT_ENABLED",
                    "value": "true"
                }
            ]
        }
    ]
}
```

### Cloud Network Monitoring

<div class="alert alert-danger">
This feature is only available for Linux.
</div>

Consult the sample [datadog-agent-ecs-managed-instances-daemon-sysprobe.json][35] file for a complete daemon task definition.

Update your existing daemon task definition to include the following configuration:

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_SYSTEM_PROBE_NETWORK_ENABLED",
                    "value": "true"
                }
            ],
            "linuxParameters": {
                "capabilities": {
                    "add": [
                        "SYS_ADMIN",
                        "SYS_RESOURCE",
                        "SYS_PTRACE",
                        "NET_ADMIN",
                        "NET_BROADCAST",
                        "NET_RAW",
                        "IPC_LOCK",
                        "CHOWN"
                    ]
                }
            },
            "mountPoints": [
                ...
                {
                    "containerPath": "/sys/kernel/debug",
                    "sourceVolume": "debug",
                    "readOnly": false
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "name": "debug",
            "host": {
                "sourcePath": "/sys/kernel/debug"
            }
        }
    ]
}
```

For more information, see the [Cloud Network Monitoring][36] documentation.

## Migrate from sidecar to daemon setup

Follow these steps to migrate from the legacy sidecar deployment to the daemon deployment.

### 1. Set up the daemon

Follow the [Setup](#setup) instructions on this page to create and register a daemon task definition, then create the daemon on your cluster.

### 2. Remove the Datadog Agent sidecar from application task definitions

For each application task definition that includes a `datadog-agent` sidecar container, remove the `datadog-agent` entry from `containerDefinitions`.

### 3. Update APM configuration

The daemon Agent exposes its trace socket on the host filesystem rather than through a shared in-task volume. Update each application task definition to use the host path.

**Remove** the shared empty volume (`"host": {}`) that was used in the sidecar setup and **replace** it with a host path volume:

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            "environment": [
                {
                    "name": "DD_TRACE_AGENT_URL",
                    "value": "unix:///var/run/datadog/apm.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": true,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

If you were previously collecting traces over UDP (using the sidecar's `localhost` address), switch to UDS using the configuration above.

### 4. Update process collection

The sidecar setup used `pidMode: task` to enable process collection. The daemon setup uses the `DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED` environment variable instead.

Remove the `pidMode` parameter from your application task definitions. Then confirm the daemon task definition includes:

```json
{
    "name": "DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED",
    "value": "true"
}
```

### 5. Register and deploy the updated task definitions

After completing the changes above, register each updated application task definition and redeploy the associated services.

{{< tabs >}}
{{% tab "AWS Console" %}}

1. In the AWS Console, navigate to {{< ui >}}Elastic Container Service{{< /ui >}} > {{< ui >}}Task Definitions{{< /ui >}}.
2. Select your application task definition and click {{< ui >}}Create new revision with JSON{{< /ui >}}.
3. Apply your changes and click {{< ui >}}Create{{< /ui >}}.
4. Navigate to the service using this task definition, click {{< ui >}}Update{{< /ui >}}, select the new revision, and click {{< ui >}}Update Service{{< /ui >}}.

{{% /tab %}}
{{% tab "AWS CLI" %}}

```bash
aws ecs register-task-definition --cli-input-json file://<path-to-updated-task-definition.json>
aws ecs update-service --cluster <CLUSTER_NAME> --service <SERVICE_NAME> --task-definition <NEW_TASK_DEFINITION_ARN>
```

{{% /tab %}}
{{< /tabs >}}

## Sidecar setup (legacy)

<div class="alert alert-warning">

Daemon scheduling is the recommended deployment method for ECS Managed Instances. New deployments should use the [daemon setup][34] instead.

</div>

In the sidecar deployment model, the Datadog Agent runs as an additional container within each application task definition.

### Create the task definition file

1. Download [datadog-agent-ecs-managed-instances-sidecar.json][31]. This file provides minimal configuration for core infrastructure monitoring.
2. Modify the task definition file:
    - Set the `DD_API_KEY` environment variable by replacing `<YOUR_API_KEY>` with the [Datadog API key][5] for your account. Alternatively, you can also [supply the ARN of a secret stored in AWS Secrets Manager][9].
    - Set the `DD_SITE` environment variable to your [Datadog site][10]. Your site is: {{< region-param key="dd_site" code="true" >}}

### Register the task definition

{{< tabs >}}
{{% tab "AWS Console" %}}

1. Log in to your [AWS Console][1] and navigate to the Elastic Container Service section.
2. Select {{< ui >}}Task Definitions{{< /ui >}} in the navigation pane. On the {{< ui >}}Create new task definition{{< /ui >}} menu, select {{< ui >}}Create new task definition with JSON{{< /ui >}}.
3. In the JSON editor box, paste the contents of your task definition file.
4. Select {{< ui >}}Create{{< /ui >}}.

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
Use the [AWS CLI][1] to execute the following command:

```bash
aws ecs register-task-definition --cli-input-json file://<path to datadog-agent-ecs-managed-instances-sidecar.json>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

### Run the task as a replica service

{{< tabs >}}
{{% tab "AWS Console" %}}

1. Log in to your [AWS Web Console][1] and navigate to the Elastic Container Service section.
2. Choose the cluster to run the Datadog Agent on.
3. On the {{< ui >}}Services{{< /ui >}} tab, click {{< ui >}}Create{{< /ui >}}.
4. For {{< ui >}}Task Definition{{< /ui >}}, select the task created in the previous steps.
5. Enter a {{< ui >}}Service name{{< /ui >}}.
6. For {{< ui >}}Launch type{{< /ui >}}, choose {{< ui >}}Capacity Provider{{< /ui >}} and select the Managed Instance capacity provider tied to the cluster.
7. For {{< ui >}}Number of tasks{{< /ui >}}, enter `1`. Click {{< ui >}}Next step{{< /ui >}}.
8. Fill in the rest of the optional fields based on your preference.
9. Click {{< ui >}}Create service{{< /ui >}}.

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
Use the [AWS CLI][1] to execute the following command:

```bash
aws ecs create-service --cluster <CLUSTER_NAME> \
--service-name <SERVICE_NAME> \
--task-definition <TASK_DEFINITION_ARN> \
--desired-count 1
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

### Trace collection (APM)

#### UDP

To collect traces over UDP, do not set `DD_AGENT_HOST`. Keep the default `localhost` value.

#### UDS

To collect traces over UDS:
1. Add an empty volume onto the task definition using the `volumes` parameter.
2. Mount the volume onto the agent and application container using the `mountPoints` parameter.
3. Configure the environmental variable `DD_DOGSTATSD_SOCKET` on the application container and set it to `/var/run/datadog/dsd.socket`.

**Example**: Container definitions that configure collecting traces over UDS
```json
{
    "containerDefinitions": [
        {
            "image": "public.ecr.aws/datadog/agent:latest",
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ],
            "name": "datadog-agent",
            ...
        },
        {
            "environment": [
                {
                    "name": "DD_DOGSTATSD_SOCKET",
                    "value": "/var/run/datadog/dsd.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ],
            "name": "app",
            ...
        }
    ],
    "volumes": [
        {
            "host": {},
            "name": "dd-sockets"
        }
    ]
}
```

### Process collection

You can monitor processes in ECS Managed Instances in Datadog by using the [Live Processes page][32]. To enable process collection, add the [`PidMode` parameter][33] in the task definition and set it to `task` as follows:

```json
"pidMode": "task"
```

## Troubleshooting

Need help? Contact [Datadog support][26].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-managed-instances.html
[5]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /resources/json/datadog-agent-ecs-managed-instances-daemon.json
[9]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data-tutorial.html
[10]: /getting_started/site/
[14]: https://docs.datadoghq.com/integrations/ecs_fargate/?tab=awscli#log-collection
[17]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/java?tab=containers#automatic-instrumentation
[18]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/python?tab=containers#instrument-your-application
[19]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/ruby#instrument-your-application
[20]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/go/?tab=containers#activate-go-integrations-to-create-spans
[21]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/nodejs?tab=containers#instrument-your-application
[22]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/php?tab=containers#automatic-instrumentation
[23]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/cpp?tab=containers#instrument-your-application
[24]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/dotnet-core?tab=containers#custom-instrumentation
[25]: https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/dotnet-framework?tab=containers#custom-instrumentation
[26]: https://docs.datadoghq.com/help/
[27]: #set-up-additional-datadog-agent-features
[28]: https://docs.datadoghq.com/integrations/redis/?tab=ecs
[29]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ManagedInstances.html
[30]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/
[31]: /resources/json/datadog-agent-ecs-managed-instances-sidecar.json
[32]: /process
[33]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html#task_definition_pidmode
[34]: #setup
[35]: /resources/json/datadog-agent-ecs-managed-instances-daemon-sysprobe.json
[36]: /network_monitoring/cloud_network_monitoring/
[37]: /resources/json/datadog-agent-ecs-managed-instances-daemon-apm.json
[38]: /resources/json/datadog-agent-ecs-managed-instances-daemon-logs.json
[39]: /containers/guide/container-discovery-management/
[40]: /containers/amazon_ecs/logs/#autodiscovery-labels
[41]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/managed-daemons.html
