---
title: Install the Worker
description: Install and set up the Observability Pipelines Worker on your platform.
disable_toc: false
aliases:
    - /observability_pipelines/install_the_worker/
    - /observability_pipelines/install_the_worker/set_up_the_worker_in_ecs_fargate/
    - /observability_pipelines/guide/set_up_the_worker_in_ecs_fargate/
alias_filters:
  /observability_pipelines/install_the_worker/set_up_the_worker_in_ecs_fargate/:
    platform: ecs_fargate
  /observability_pipelines/guide/set_up_the_worker_in_ecs_fargate/:
    platform: ecs_fargate
further_reading:
- link: "https://www.datadoghq.com/architecture/observability-pipelines-kubernetes-deployment/"
  tag: "Architecture Center"
  text: "Observability Pipelines Kubernetes Deployment"
- link: "https://www.datadoghq.com/architecture/op-vm-deployment/"
  tag: "Architecture Center"
  text: "Observability Pipelines VM Deployment"
- link: "/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/"
  tag: "Documentation"
  text: "Advanced Worker configurations"
- link: "/observability_pipelines/configuration/secrets_management/"
  tag: "Documentation"
  text: "Learn more about Secrets Management in Observability Pipelines"
- link: "/observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/"
  tag: "Documentation"
  text: "Worker CLI commands"
- link: "/observability_pipelines/guide/environment_variables/"
  tag: "Documentation"
  text: "Environment variable for sources, processors, and components"
- link: "/observability_pipelines/configuration/set_up_pipelines/"
  tag: "Documentation"
  text: "Set up pipelines"
content_filters:
  - trait_id: interface
    option_group_id: op_pipelines_setup_method_options
    label: "Pipeline setup method"
    hide_if:
        - platform: ["ecs_fargate"]
  - trait_id: platform
    option_group_id: op_platform_options
    label: "Platform"
  - trait_id: secrets_source
    option_group_id: op_secrets_source_options
    label: "Secrets retrieval method"
---

## Overview

<!-- Linux - Overview -->
{% if equals($platform, "linux") %}

The Observability Pipelines Worker is software that runs in your environment to centrally aggregate, process, and route logs and metrics to different destinations.

The Worker supports major Linux distributions, such as:

- Amazon Linux
- CentOS
- Debian
- Red Hat Enterprise Linux (RHEL)
- Ubuntu

{% alert level="danger" %}
For RHEL and CentOS, the Observability Pipelines Worker supports versions 8.0 or later.
{% /alert %}

{% /if %}

<!-- Kubernetes - Overview -->
{% if equals($platform, "kubernetes") %}
The Observability Pipelines Worker supports all major Kubernetes distributions, such as:

- Amazon Elastic Kubernetes Service (EKS)
- Azure Kubernetes Service (AKS)
- Google Kubernetes Engine (GKE)
- Red Hat OpenShift
- Rancher
{% /if %}

<!-- ECS Fargate - Overview -->
{% if equals($platform, "ecs_fargate") %}

This page describes how you can set up the Observability Pipelines Worker in ECS Fargate.

{% /if %}

**Note**: If you are using a proxy, see the `proxy` option in [Bootstrap options][1].

## Install the Worker

<!-- API or Terraform -->
{% if includes($interface, ["api","terraform"]) %}

<!-- API/TF - Docker -->
{% if equals($platform, "docker") %}

<!-- API/TF - Docker - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}
1. Run the following command to install the Worker:
    ```
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -v /path/to/local/bootstrap.yaml:/etc/observability-pipelines-worker/bootstrap.yaml \
        datadog/observability-pipelines-worker run
    ```

    Replace the placeholders with the following values:
    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.
    - `<DATADOG_SITE>`: The [Datadog site][11].

2. Modify the Worker bootstrap file to connect the Worker to your secrets manager. See [Secrets Management][12] for more information.
3. Restart the Worker to use the updated bootstrap file:
    ```
    sudo systemctl restart observability-pipelines-worker
    ```
{% /if %}

<!-- API/TF - Docker - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

Run the following command to install the Worker:
```shell
docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
    -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
    -e DD_SITE=<DATADOG_SITE> \
    -e <SOURCE_ENV_VARIABLE> \
    -e <DESTINATION_ENV_VARIABLE> \
    -p 8088:8088 \
    datadog/observability-pipelines-worker run
```

Replace the placeholders with these values:
- `<DATADOG_API_KEY>`: Your Datadog API key.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
- `<PIPELINE_ID>`: The ID of your pipeline.
- `<DATADOG_SITE>`: The [Datadog site][11].
- `<SOURCE_ENV_VARIABLE>`: The environment variables required by the source you are using for your pipeline.
    - For example: `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS=0.0.0.0:8282`.
    - See [Environment Variables][7] for a list of source environment variables.
- `<DESTINATION_ENV_VARIABLE>`: The environment variables required by the destinations you are using for your pipeline.
    - For example: `DD_OP_DESTINATION_SPLUNK_HEC_ENDPOINT_URL=https://hec.splunkcloud.com:8088`.
    - See [Environment Variables][7] for a list of destination environment variables.

{% /if %}

**Notes**:
- By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option in the command:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
- Use the `VECTOR_HOSTNAME` environment variable to assign a unique hostname and help you identify the Worker.
- If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}

<!-- API/TF - Kubernetes -->
{% if equals($platform, "kubernetes") %}

1. Download the [Helm chart values file][14]. See the [full list of available configuration options][15]. If you are not using a managed service, see [Self-hosted and self-managed Kubernetes clusters](#self-hosted-and-self-managed-kubernetes-clusters) before continuing to the next step.
2. Add the Datadog chart repository to Helm:
    ```shell
    helm repo add datadog https://helm.datadoghq.com
    ```
    If you already have the Datadog chart repository, run the following command to ensure it is up to date:
    ```shell
    helm repo update
    ```

<!-- API/TF - Kubernetes - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

3. See [Secrets Management][18] on how to configure your `values.yaml` file for your secrets manager.
4. Set `service.ports` in your `values.yaml` file so the Kubernetes Service exposes the Worker. See [Expose the Worker's ports](#expose-the-worker-s-ports).
5. Run the following command to install the Worker:
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    datadog/observability-pipelines-worker
    ```
    Replace the placeholders with the following values:

    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.

{% /if %}

<!-- API/TF - Kubernetes - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

3. Set `service.ports` in your `values.yaml` file so the Kubernetes Service exposes the Worker. See [Expose the Worker's ports](#expose-the-worker-s-ports).
4. Run the following command to install the Worker:

    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
    Replace the placeholders with the following values:

    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.
    - `<SOURCE_ENV_VARIABLE>`: The environment variables required by the source you are using for your pipeline.
        - For example: `--set env[0].name=DD_OP_SOURCE_DATADOG_AGENT_ADDRESS,env[0].value='0.0.0.0' \`.
        - See [Environment Variables][7] for a list of source environment variables.
    - `<DESTINATION_ENV_VARIABLE>`: The environment variables required by the destinations you are using for your pipeline.
        - For example: `--set env[1].name=DD_OP_DESTINATION_SPLUNK_HEC_ENDPOINT_URL,env[1].value='https://hec.splunkcloud.com:8088' \`.
        - See [Environment Variables][7] for a list of destination environment variables.

{% /if %}
{% /if %}

<!-- API/TF - Linux -->
{% if equals($platform, "linux") %}

Follow these steps if you want to use the one-line installation script to install the Worker. Otherwise, see [Manually install the Worker](#manually-install-the-worker).

<!-- API/TF - Linux - Secrets Management -->

{% if equals($secrets_source, "secrets_management") %}
1. Run this one-step command to install the Worker:
    ```bash
    DD_API_KEY=<DATADOG_API_KEY> DD_OP_PIPELINE_ID=<PIPELINE_ID> DD_SITE=<DATADOG_SITE> bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_op_worker2.sh)"
    ```
    Replace the placeholders with the following values:
    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.
    - `<DATADOG_SITE>`: The [Datadog site][11].
1. Modify the Worker bootstrap file to connect the Worker to your secrets manager. See [Secrets Management][12] for more information.
1. Restart the Worker to use the updated bootstrap file:
    ```
    sudo systemctl restart observability-pipelines-worker
    ```

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}

<!-- API/TF - Linux - Environment variables -->

{% if equals($secrets_source, "environment_variables") %}

Run this one-step command to install the Worker:
```bash
DD_API_KEY=<DATADOG_API_KEY> DD_OP_PIPELINE_ID=<PIPELINE_ID> DD_SITE=<DATADOG_SITE> <SOURCE_ENV_VARIABLE> <DESTINATION_ENV_VARIABLE> bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_op_worker2.sh)"
```
Replace the placeholders with the following values:
- `<DATADOG_API_KEY>`: Your Datadog API key.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
- `<PIPELINE_ID>`: The ID of your pipeline.
- `<DATADOG_SITE>`: The [Datadog site][11].
- `<SOURCE_ENV_VARIABLE>`: The environment variables required by the source you are using for your pipeline.
    - For example: `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS=0.0.0.0:8282`.
    - See [Environment Variables][7] for a list of source environment variables.
- `<DESTINATION_ENV_VARIABLE>`: The environment variables required by the destinations you are using for your pipeline.
    - For example: `DD_OP_DESTINATION_SPLUNK_HEC_ENDPOINT_URL=https://hec.splunkcloud.com:8088`.
    - See [Environment Variables][7] for a list of destination environment variables.

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}
{% /if %}

<!-- API/TF - Cloudformation -->
{% if equals($platform, "cloudformation") %}

1. Select one of the options in the dropdown to provide the expected log or metrics volume for the pipeline:
    |   Option   | Description |
    | ---------- | ----------- |
    | Unsure | Use this option if you are not able to project the data volume or you want to test the Worker. This option provisions the EC2 Auto Scaling group with a maximum of 2 general purpose `t4g.large` instances. |
    | 1-5 TB/day | This option provisions the EC2 Auto Scaling group with a maximum of 2 compute optimized instances `c6g.large`. |
    | 5-10 TB/day | This option provisions the EC2 Auto Scaling group with a minimum of 2 and a maximum of 5 compute optimized `c6g.large` instances. |
    | >10 TB/day | Datadog recommends this option for large-scale production deployments. It provisions the EC2 Auto Scaling group with a minimum of 2 and a maximum of 10 compute optimized `c6g.xlarge` instances. |

    **Note**: All other parameters are set to reasonable defaults for a Worker deployment, but you can adjust them for your use case as needed in the AWS Console before creating the stack.
1. Select the AWS region you want to use to install the Worker.
1. Click {% ui %}Select API key{% /ui %} to choose the Datadog API key you want to use.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
1. Click {% ui %}Launch CloudFormation Template{% /ui %} to navigate to the AWS Console to review the stack configuration and then launch it. Make sure the CloudFormation parameters are as expected.
1. Select the VPC and subnet you want to use to install the Worker.
1. Review and check the necessary permissions checkboxes for IAM. Click {% ui %}Submit{% /ui %} to create the stack. CloudFormation handles the installation at this point; the Worker instances are launched, the necessary software is downloaded, and the Worker starts automatically.

**Note**: If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}
{% /if %}

<!-- UI -->

{% if equals($interface, "ui") %}

<!-- UI - Docker -->
{% if equals($platform, "docker") %}

{% partial file="observability_pipelines/install_the_worker/ui-intro.mdoc.md" /%}

1. Select {% ui %}Docker{% /ui %} as your installation platform.

<!-- UI - Docker - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

2. In {% ui %}Review your secrets management{% /ui %}, ensure that your secrets are configured in your secrets manager.
3. Click {% ui %}Select API key{% /ui %} to choose the Datadog API key you want to use.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
4. Run the command provided in the UI to install the Worker. The command points to the Worker bootstrap file that you configure to resolve secrets using your secrets manager.

5. Modify the Worker bootstrap file to connect the Worker to your secrets manager. See [Secrets Management][12] for more information.

6. Restart the Worker to use the updated bootstrap file:
    ```
    sudo systemctl restart observability-pipelines-worker
    ```

7. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% /if %}

<!-- UI - Docker - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

2. In {% ui %}Review your secrets management{% /ui %}, enter the [environment variables][7] for your sources and destinations, if applicable.
3. Click {% ui %}Select API key{% /ui %} to choose the Datadog API key you want to use.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
4. Run the command provided in the UI to install the Worker. The command is automatically populated with the environment variables you entered in {% ui %}Review your secrets management{% /ui %}.

5. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% /if %}

**Notes**:
- By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option in the command:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
- Use the `VECTOR_HOSTNAME` environment variable to assign a unique hostname and help you identify the Worker.
- If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.
{% /if %}

<!-- UI - Kubernetes -->

{% if equals($platform, "kubernetes") %}

{% partial file="observability_pipelines/install_the_worker/ui-intro.mdoc.md" /%}

1. Select {% ui %}Kubernetes{% /ui %} as your installation platform.

<!-- UI - Kubernetes - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}
2. In {% ui %}Review your secrets management{% /ui %}, ensure that your secrets are configured in your secrets manager.
{% partial file="observability_pipelines/install_the_worker/ui-kubernetes.mdoc.md" /%}
6. Configure your `values.yaml` file for your secrets manager. See [Secrets Management][18].
7. Set `service.ports` in your `values.yaml` file. If you don't set `service.ports`, the Kubernetes Service doesn't expose the Worker. See [Expose the Worker's ports](#expose-the-worker-s-ports).
8. Run the command provided in the UI to install the Worker.
9. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% /if %}

<!-- UI - Kubernetes - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

2. In {% ui %}Review your secrets management{% /ui %}, enter the [environment variables][7] for your sources and destinations, if applicable.
{% partial file="observability_pipelines/install_the_worker/ui-kubernetes.mdoc.md" /%}
6. Set `service.ports` in your `values.yaml` file. If you don't set `service.ports`, the Kubernetes Service doesn't expose the Worker. See [Expose the Worker's ports](#expose-the-worker-s-ports).
7. Run the command provided in the UI to install the Worker. The command is automatically populated with the environment variables you entered earlier.
8. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% /if %}
{% /if %}

<!-- UI - Linux -->
{% if equals($platform, "linux") %}

{% partial file="observability_pipelines/install_the_worker/ui-intro.mdoc.md" /%}

1. Select {% ui %}Linux{% /ui %} as your installation platform.

<!-- UI - Linux - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

2. In {% ui %}Review your secrets management{% /ui %}, ensure that your secrets are configured in your secrets manager.
{% partial file="observability_pipelines/install_the_worker/ui-linux.mdoc.md" /%}
5. Modify the Worker bootstrap file to connect the Worker to your secrets manager. See [Secrets Management][12] for more information.
6. Restart the Worker to use the updated bootstrap file:
    ```
    sudo systemctl restart observability-pipelines-worker
    ```
7. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

**Note**: If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

{% /if %}

<!-- UI - Linux - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

2. In {% ui %}Review your secrets management{% /ui %}, enter the [environment variables][7] for your sources and destinations, if applicable.
{% partial file="observability_pipelines/install_the_worker/ui-linux.mdoc.md" /%}
5. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

{% /if %}

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}

<!-- UI - Cloudformation -->
{% if equals($platform, "cloudformation") %}

{% partial file="observability_pipelines/install_the_worker/ui-intro.mdoc.md" /%}

1. Select {% ui %}CloudFormation{% /ui %} as your installation platform.

<!-- UI - Cloudformation - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

2. In {% ui %}Review your secrets management{% /ui %}, ensure that your secrets are configured in your secrets manager.

{% /if %}

<!-- UI - CloudFormation - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

2. In {% ui %}Review your secrets management{% /ui %}, enter the [environment variables][7] for your sources and destinations, if applicable.

{% /if %}

3. Select one of the options in the dropdown to provide the expected log or metrics volume for the pipeline:

    |   Option   | Description |
    | ---------- | ----------- |
    | Unsure | Use this option if you are not able to project the data volume or you want to test the Worker. This option provisions the EC2 Auto Scaling group with a maximum of 2 general purpose `t4g.large` instances. |
    | 1-5 TB/day | This option provisions the EC2 Auto Scaling group with a maximum of 2 compute optimized instances `c6g.large`. |
    | 5-10 TB/day | This option provisions the EC2 Auto Scaling group with a minimum of 2 and a maximum of 5 compute optimized `c6g.large` instances. |
    | >10 TB/day | Datadog recommends this option for large-scale production deployments. It provisions the EC2 Auto Scaling group with a minimum of 2 and a maximum of 10 compute optimized `c6g.xlarge` instances. |

    **Note**: All other parameters are set to reasonable defaults for a Worker deployment, but you can adjust them for your use case as needed in the AWS Console before creating the stack.

4. Select the AWS region you want to use to install the Worker.
5. Click {% ui %}Select API key{% /ui %} to choose the Datadog API key you want to use.
    - **Note**: The API key must be [enabled for Remote Configuration][10].
6. Click {% ui %}Launch CloudFormation Template{% /ui %} to navigate to the AWS Console to review the stack configuration and then launch it. Make sure the CloudFormation parameters are as expected.
7. Select the VPC and subnet you want to use to install the Worker.
8. Review and check the necessary permissions checkboxes for IAM. Click {% ui %}Submit{% /ui %} to create the stack. CloudFormation handles the installation at this point; the Worker instances are launched, the necessary software is downloaded, and the Worker starts automatically.
9. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

**Note**: If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

{% /if %}
{% /if %}

<!-- UI, API, Terraform - ECS Fargate -->
{% if equals($platform, "ecs_fargate") %}

### Configuration setup

In the following example, the setup configuration consists of a Fargate task, Fargate service, and a load balancer.

{% img src="observability_pipelines/worker_fargate_architecture.png" alt="An architecture diagram with logs going to an application load balancer, a OP Worker task, and the Fargate service" style="width:100%;" /%}

### Configure the task definition

[Create a task definition][20]. The task definition describes which containers to run, the configuration (such as the environment variables and ports), and the CPU and memory resources allocated for the task.

The tasks should be deployed as a replica with auto scaling enabled, where the minimum number of containers should be based on your log volume and the maximum number of containers should be able to absorb any spikes or growth in log volume. See [Best Practices for Scaling Observability Pipelines][24] to help determine how much CPU and memory resources to allocate.

**Notes**:
- The guidance for CPU and memory allocation is not for a single instance of the task, but for the total number of tasks. For example, if you want to send 3 TB of logs to the Worker, you could either deploy three replicas with one vCPU each or deploy one replica with three vCPUs.
- Datadog recommends enabling load balancers for the pool of replica tasks.

In the task definition, set the `DD_OP_SOURCE_*` environment variable according to the configuration of the pipeline and port mappings. `DD_OP_API_ENABLED` and `DD_OP_API_ADDRESS` allow the load balancer to perform health checks on the Observability Pipelines Worker.

{% if equals($secrets_source, "secrets_management") %}

Also, configure your task definition to point to your [Secrets Manager][18]. For example for AWS Secrets Manager or AWS Systems Manager Parameter Store, specify the ARNs that point to the stored secrets. See [Specifying sensitive data using Secrets Manager secrets in Amazon ECS][25] for details.

An example task definition using AWS Secrets Manager:

```json
{
  "family": "my-opw",
  "containerDefinitions": [
    {
      "name": "my-opw",
      "image": "datadog/observability-pipelines-worker",
      "cpu": 0,
      "portMappings": [
        {
          "name": "my-opw-80-tcp",
          "containerPort": 80,
          "hostPort": 80,
          "protocol": "tcp"
        }
      ],
      "essential": true,
      "command": [
        "run"
      ],
      "environment": [
        {
          "name": "DD_OP_API_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_API_KEY",
          "value": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
        },
        {
          "name": "DD_SITE",
          "value": "datadoghq.com"
        },
        {
          "name": "DD_OP_API_ADDRESS",
          "value": "0.0.0.0:8181"
        },
        {
          "name": "DD_OP_PIPELINE_ID",
          "value": "xxxxxxx-xxxx-xxxx-xxxx-xxxx"
        }
      ],
      "secrets": [
                {
                    "valueFrom": "arn:aws:secretsmanager:region:aws_account_id:secret:username_value",
                    "name": "username_value"
                }
            ],
      "mountPoints": [],
      "volumesFrom": [],
      "systemControls": []
    }
  ],
  "tags": [
    {
      "key": "PrincipalId",
      "value": "AROAYYB64AB3JW3TEST"
    },
    {
      "key": "User",
      "value": "username@test.com"
    }
  ],
  "executionRoleArn": "arn:aws:iam::60142xxxxxx:role/ecsTaskExecutionRole",
  "networkMode": "awsvpc",
  "volumes": [],
  "placementConstraints": [],
  "requiresCompatibilities": [
    "FARGATE"
  ],
  "cpu": "xxx",
  "memory": "xxx"
}
```

{% /if %}

{% if equals($secrets_source, "environment_variables") %}

An example task definition:

```json
{
  "family": "my-opw",
  "containerDefinitions": [
    {
      "name": "my-opw",
      "image": "datadog/observability-pipelines-worker",
      "cpu": 0,
      "portMappings": [
        {
          "name": "my-opw-80-tcp",
          "containerPort": 80,
          "hostPort": 80,
          "protocol": "tcp"
        }
      ],
      "essential": true,
      "command": [
        "run"
      ],
      "environment": [
        {
          "name": "DD_OP_API_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_API_KEY",
          "value": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
        },
        {
          "name": "DD_SITE",
          "value": "datadoghq.com"
        },
        {
          "name": "DD_OP_API_ADDRESS",
          "value": "0.0.0.0:8181"
        },
        {
          "name": "DD_OP_SOURCE_HTTP_SERVER_ADDRESS",
          "value": "0.0.0.0:80"
        },
        {
          "name": "DD_OP_PIPELINE_ID",
          "value": "xxxxxxx-xxxx-xxxx-xxxx-xxxx"
        }
      ],
      "mountPoints": [],
      "volumesFrom": [],
      "systemControls": []
    }
  ],
  "tags": [
    {
      "key": "PrincipalId",
      "value": "AROAYYB64AB3JW3TEST"
    },
    {
      "key": "User",
      "value": "username@test.com"
    }
  ],
  "executionRoleArn": "arn:aws:iam::60142xxxxxx:role/ecsTaskExecutionRole",
  "networkMode": "awsvpc",
  "volumes": [],
  "placementConstraints": [],
  "requiresCompatibilities": [
    "FARGATE"
  ],
  "cpu": "xxx",
  "memory": "xxx"
}
```

{% /if %}

### Configure the ECS service

[Create an ECS service][21]. The service configuration sets the number of Worker replicas to run and the scaling policy. In this example, the scaling policy is set to target an average CPU utilization of 70% with a minimum of two replicas and a maximum of five replicas.

### Set up load balancing

Depending on your use case, configure either an [Application Load Balancer][22] or a [Network Load Balancer][23] to target the group of Fargate tasks you defined earlier. Configure the health check against the Observability Pipelines' API port that was set in the task definition.

## Upgrade the Worker

To upgrade the Worker, update the `image` field in your container definition, replacing `<WORKER_VERSION>` with the version you want to use, such as `2.17.0`:

```json
"image": "datadog/observability-pipelines-worker:<WORKER_VERSION>"
```

Restart the ECS tasks to use the updated image.

**Note**: If your container definition doesn't specify a version, restarting the ECS tasks automatically upgrades the Worker to the latest available version.

{% /if %}

<!-- Docker - Upgrade Worker -->
{% if equals($platform, "docker") %}

## Upgrade the Worker

To upgrade the Worker:

1. Run the following command, replacing `<WORKER_VERSION>` with the version you want to use, such as `2.17.0`:
    ```
    docker pull datadog/observability-pipelines-worker:<WORKER_VERSION>
    ```
2. Run the following commands to stop and remove the container:
    ```
    docker stop <CONTAINER_NAME>
    ```
    ```
    docker rm <CONTAINER_NAME>
    ```

<!-- Docker - Upgrade Worker - Secrets Management -->
{% if equals($secrets_source, "environment_variables") %}

3. Run the following command to install the updated Worker:
    ```
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -e <SOURCE_ENV_VARIABLE> \
        -e <DESTINATION_ENV_VARIABLE> \
        -p 8088:8088 \
        datadog/observability-pipelines-worker run
    ```

    Replace the placeholders with the following values:
    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.
    - `<DATADOG_SITE>`: The [Datadog site][11].
    - `<SOURCE_ENV_VARIABLE>`: The environment variables required by the source you are using for your pipeline.
        - For example: `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS=0.0.0.0:8282`.
        - See [Environment Variables][7] for a list of source environment variables.
    - `<DESTINATION_ENV_VARIABLE>`: The environment variables required by the destinations you are using for your pipeline.
        - For example: `DD_OP_DESTINATION_SPLUNK_HEC_ENDPOINT_URL=https://hec.splunkcloud.com:8088`.
        - See [Environment Variables][7] for a list of destination environment variables.
{% /if %}

<!-- Docker - Upgrade Worker - Environment variables -->
{% if equals($secrets_source, "secrets_management") %}

3. Run the following command to install the updated Worker:
    ```
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -v /path/to/local/bootstrap.yaml:/etc/observability-pipelines-worker/bootstrap.yaml \
        datadog/observability-pipelines-worker run
    ```

    Replace the placeholders with the following values:
    - `<DATADOG_API_KEY>`: Your Datadog API key.
        - **Note**: The API key must be [enabled for Remote Configuration][10].
    - `<PIPELINE_ID>`: The ID of your pipeline.
    - `<DATADOG_SITE>`: The [Datadog site][11].

{% /if %}

{% /if %}

<!-- CloudFormation - Upgrade Worker -->
{% if equals($platform, "cloudformation") %}

## Upgrade the Worker

To upgrade the Worker, update the Worker image version in your CloudFormation stack and redeploy it.

{% /if %}

<!-- UI, API, Terraform - Kubernetes -->
{% if equals($platform, "kubernetes") %}

**Notes**:
- The Helm chart's `service.ports` field is empty by default. Set `service.ports` so the Kubernetes Service exposes the Worker. See [Expose the Worker's ports](#expose-the-worker-s-ports).
- If you enable [disk buffering][16] for destinations, you must enable Kubernetes [persistent volumes][17] in the Observability Pipelines Helm chart. See also [Persistence and pod scheduling](#persistence-and-pod-scheduling) for more information.
- If you are using a firewall, see [Add domains to firewall allowlist](#add-domains-to-firewall-allowlist).

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

### Self-hosted and self-managed Kubernetes clusters

If you are running a self-hosted and self-managed Kubernetes cluster, and defined zones with node labels using `topology.kubernetes.io/zone`, then you can use the Helm chart values file as is. However, if you are not using the label `topology.kubernetes.io/zone`, you need to update the `topologyKey` in the `values.yaml` file to match the key you are using. Or if you run your Kubernetes install without zones, remove the entire `topology.kubernetes.io/zone` section.

### Kubernetes services created

When you install the Observability Pipelines Worker on Kubernetes, the Helm chart creates:

- A headless Service (`clusterIP: None`) that exposes the individual Worker Pods using DNS.
  This allows direct Pod-to-Pod communication and stable network identities for peer discovery or direct Pod addressing.
- A ClusterIP service that provides a single virtual IP and DNS name for the Worker.
  This enables load balancing across Worker Pods for internal cluster traffic.

### Expose the Worker's ports

The Helm chart's `service.ports` field is empty by default. If you don't set it, the Kubernetes Service doesn't expose any ports and your sources can't reach the Worker.

Datadog recommends setting `service.ports` in your `values.yaml` file so the configuration persists when you upgrade or redeploy the Worker. For example:

```yaml
service:
  enabled: true
  type: "ClusterIP"
  ports:
    - name: <PORT_NAME>
      protocol: TCP
      port: <SERVICE_PORT>
      targetPort: <TARGET_PORT>
```

Replace the placeholders with the following values:

- `<PORT_NAME>`: A name for the port, such as `datadog-agent`.
- `<SERVICE_PORT>`: The port the Kubernetes Service exposes to clients, such as `8088`.

<!-- UI, API, Terraform - Kubernetes - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

- `<TARGET_PORT>`: The port the Worker listens on, such as `8282`. This port must match the port in the source's address stored in your secrets manager. For example, the Datadog Agent address or HTTP Server address. The address is stored in your secrets manager.

{% /if %}

<!-- UI, API, Terraform - Kubernetes - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

- `<TARGET_PORT>`: The port the Worker listens on, such as `8282`. This port must match the port in the environment variable with the source's address. For example, the Datadog Agent address or HTTP Server address.

{% /if %}

`<SERVICE_PORT>` and `<TARGET_PORT>` can be the same port. Set them to different values if you want to map the Worker's pod port to a different incoming port on the Kubernetes Service.

Alternatively, set the ports in the `helm upgrade --install` command with the `--set` flag. For example:

```shell
--set service.ports[0].protocol=TCP,service.ports[0].port=8088,service.ports[0].targetPort=8282
```

**Note**: If you set ports with `--set`, you must include the flag each time you run `helm upgrade`.

### Persistence and pod scheduling

The Worker runs as a Kubernetes StatefulSet. When you enable persistent volumes for [disk buffering][16], Datadog recommends keeping the Helm chart's default `podManagementPolicy: Parallel` setting.

Setting `podManagementPolicy` to `OrderedReady` reduces how often a Worker pod shows a volume multi-attach error. But it also blocks the StatefulSet from scaling up while terminating replicas finish their graceful shutdown, which slows your pipeline's response to a burst of events.

With the `Parallel` setting, a rescheduled Worker pod can show a transient volume multi-attach error if Kubernetes assigns it to a new node before its persistent volume detaches from the previous node. The pod recovers on its own.

See [Multi-attach error when using persistence on Kubernetes][27] for more information.

### LoadBalancer service

If you set `service.type: LoadBalancer` in the Helm chart, Kubernetes provisions a load balancer in supported environments and exposes the Worker Service with an external IP/DNS name. For example, Amazon EKS with the [AWS Load Balancer Controller][19] installed. Use this `LoadBalancer` service when traffic originates outside the cluster.

### Set the Worker name using the Pod and cluster name

By default, a Worker's hostname is the machine's hostname, such as `COMP-JLXPKWTGJF`. If you run your pipeline across multiple clusters or containers, assign each Worker a unique hostname based on the Pod name and cluster name to make them easier to identify.

In the Helm chart [`values.yaml`][15]:

1. Configure the environment variable `POD_NAME` to be automatically set to the Pod's name.
In the Helm chart:
    ```yaml
    env:
      - name: POD_NAME
        valueFrom:
         fieldRef:
            fieldPath: metadata.name
    ```
1. Set the `CLUSTER_NAME` environment variable in the Helm chart.
    ```
    env:
      - name: CLUSTER_NAME
        value: "<MY_CLUSTER_NAME>"
    ```
1. Set the `VECTOR_HOSTNAME` to the `POD_NAME` and `CLUSTER_NAME`.
    ```yaml
    env:
      - name: POD_NAME
        valueFrom:
          fieldRef:
            fieldPath: metadata.name

      - name: CLUSTER_NAME
        value: "<MY_CLUSTER_NAME>"

      - name: VECTOR_HOSTNAME
        value: "$(CLUSTER_NAME)_$(POD_NAME)"
    ```

## Upgrade the Worker

To upgrade the Worker, you can either [upgrade with a pinned image tag](#upgrade-with-a-pinned-image-tag) or [upgrade with the chart's default image tag](#upgrade-with-the-chart-s-default-image-tag).

After you update the `values.yaml` file with the new Worker version, new Worker pods are created with the updated image. Old pods are terminated only after the replacements are `Ready`. The update is a rolling update by default, so one pod is upgraded at a time. To change the default values, see the `updateStrategy` options in the `values.yaml` file:

```yaml
updateStrategy: {}
#   type: RollingUpdate
#   rollingUpdate:
#     maxUnavailable: 1

# terminationGracePeriodSeconds -- Override terminationGracePeriodSeconds.
```

### Upgrade with a pinned image tag

Update the `image.tag` in your `values.yaml` file, replacing `<WORKER_VERSION>` with the Worker version you want to use (such as `2.15.0`):
```yaml
image:
    # image.name -- Specify the image name to use (relative to `image.repository`).
    name: observability-pipelines-worker
    # image.tag -- Specify the image tag to use.
    tag: <WORKER_VERSION>
```
**Note**: Your deployment continues using that image tag until you set `image.tag` in your `values.yaml` file to another version.

### Upgrade with the chart's default image tag

Run the following commands to update the Helm repo and upgrade the release to the chart's default image, applying any overrides you previously set. Replace `<YOUR_VALUES_FILE>` with the name of your `values.yaml` file:

```shell
helm repo update
helm upgrade --install opw datadog/observability-pipelines-worker -f <YOUR_VALUES_FILE>.yaml
```

**Note**: Keep all custom settings in your `values.yaml` file and override only the values you need. You can then re-run `helm upgrade` without reapplying manual overrides.

{% /if %}

<!-- UI, API, Terraform - Linux -->
{% if equals($platform, "linux") %}

### Manually install the Worker

Follow these steps to manually install the Worker, instead of running the one-line installation script.

{% tabs %}
{% tab label="APT" %}

1. Set up APT transport for downloading using HTTPS:
    ```shell
    sudo apt-get update
    sudo apt-get install apt-transport-https curl gnupg
    ```
1. Run the following commands to set up the Datadog `deb` repo on your system and create a Datadog archive keyring:
    ```shell
    sudo sh -c "echo 'deb [signed-by=/usr/share/keyrings/datadog-archive-keyring.gpg] https://apt.datadoghq.com/ stable observability-pipelines-worker-2' > /etc/apt/sources.list.d/datadog-observability-pipelines-worker.list"
    sudo touch /usr/share/keyrings/datadog-archive-keyring.gpg
    sudo chmod a+r /usr/share/keyrings/datadog-archive-keyring.gpg
    curl https://keys.datadoghq.com/DATADOG_APT_KEY_CURRENT.public | sudo gpg --no-default-keyring --keyring /usr/share/keyrings/datadog-archive-keyring.gpg --import --batch
    curl https://keys.datadoghq.com/DATADOG_APT_KEY_06462314.public | sudo gpg --no-default-keyring --keyring /usr/share/keyrings/datadog-archive-keyring.gpg --import --batch
    curl https://keys.datadoghq.com/DATADOG_APT_KEY_F14F620E.public | sudo gpg --no-default-keyring --keyring /usr/share/keyrings/datadog-archive-keyring.gpg --import --batch
    curl https://keys.datadoghq.com/DATADOG_APT_KEY_C0962C7D.public | sudo gpg --no-default-keyring --keyring /usr/share/keyrings/datadog-archive-keyring.gpg --import --batch
    ```
1. Run the following commands to update your local `apt` repo and install the Worker:
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
<!-- UI, API, Terraform - Linux - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

3. Add your Datadog API key, site (for example, `datadoghq.com` for US1), and pipeline ID to the Worker's environment file:
    ```
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    EOF
    ```
{% /if %}

<!-- UI, API, Terraform - Linux - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

3. Add your Datadog API key, site (for example, `datadoghq.com` for US1), and source and destination [environment variables][7] to the Worker's environment file:
    ```
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
{% /if %}

4. Start the Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```

<!-- UI - Linux APT -->
{% if equals($interface, "ui") %}

5. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

{% /if %}

{% /tab %}
{% tab label="RPM" %}

1. Set up the Datadog `rpm` repo on your system with the following command.

    **Note**: If you are running RHEL 8.1 or CentOS 8.1, use `repo_gpgcheck=0` instead of `repo_gpgcheck=1` in the configuration below.
    ```
    cat <<EOF > /etc/yum.repos.d/datadog-observability-pipelines-worker.repo
    [observability-pipelines-worker]
    name = Observability Pipelines Worker
    baseurl = https://yum.datadoghq.com/stable/observability-pipelines-worker-2/\$basearch/
    enabled=1
    gpgcheck=1
    repo_gpgcheck=1
    gpgkey=https://keys.datadoghq.com/DATADOG_RPM_KEY_CURRENT.public
        https://keys.datadoghq.com/DATADOG_RPM_KEY_B01082D3.public
    EOF
    ```
2. Update your packages and install the Worker:
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```

<!-- UI, API, Terraform - Linux - Secrets Management -->
{% if equals($secrets_source, "secrets_management") %}

3. Add your Datadog API key, site (for example, `datadoghq.com` for US1), and pipeline ID to the Worker's environment file:
    ```
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<SITE>
    EOF
    ```
4. Start the Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```

{% /if %}

<!-- UI, API, Terraform - Linux - Environment variables -->
{% if equals($secrets_source, "environment_variables") %}

3. Add your Datadog API key, site (for example, `datadoghq.com` for US1), and source and destination [environment variables][7] to the Worker's environment file:
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
4. Start the Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```

{% /if %}

<!-- UI - Linux RPM -->
{% if equals($interface, "ui") %}

5. Navigate back to the Observability Pipelines installation page and click {% ui %}Deploy{% /ui %}.

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

{% /if %}

{% /tab %}
{% /tabs %}

<!-- API/TF - Linux RPM -->
{% if includes($interface, ["api","terraform"]) %}

{% partial file="observability_pipelines/install_the_worker/install-script-notes.mdoc.md" /%}

{% /if %}

See [Update Existing Pipelines][13] if you want to make changes to your pipeline's configuration.

## Upgrade the Worker

To upgrade the Worker to the latest version, run the following command:

{% tabs %}
{% tab label="APT" %}

```
sudo apt-get install --only-upgrade observability-pipelines-worker
```

{% /tab %}
{% tab label="RPM" %}

```
sudo yum install --only-upgrade observability-pipelines-worker
```

{% /tab %}
{% /tabs %}

## Uninstall the Worker

If you want to uninstall the Worker, run the following commands:

{% tabs %}
{% tab label="APT" %}

```
sudo apt-get remove --purge observability-pipelines-worker
```

{% /tab %}
{% tab label="RPM" %}

1.
    ```
    yum remove observability-pipelines-worker
    ```
1.
    ```
    rpm -q --configfiles observability-pipelines-worker
    ```

{% /tab %}
{% /tabs %}

{% /if %}

## Add domains to firewall allowlist

If you are using a firewall, these domains must be added to the allowlist, replacing `<DD_SITE>` with {% region-param key="dd_site" code=true /%}:

{% if includes($platform, ["docker","kubernetes","cloudformation","ecs_fargate"]) %}

- `api.<DD_SITE>:443`
- `config.<DD_SITE>:443`
- `http-intake.logs.<DD_SITE>:443`
- `*.agent.<DD_SITE>:443`

{% /if %}

{% if equals($platform, "linux") %}

- `api.<DD_SITE>:443`
- `config.<DD_SITE>:443`
- `http-intake.logs.<DD_SITE>:443`
- `keys.datadoghq.com:443`
- `install.datadoghq.com:443`
- `yum.datadoghq.com:443`
- `apt.datadoghq.com:443`
- `*.agent.<DD_SITE>:443`

{% /if %}

See [Network Traffic][26] for more information.

## Index your Worker logs

Make sure your Worker logs are [indexed][9] in Log Management for optimal functionality. The logs provide deployment information, such as Worker status, version, and any errors, that is shown in the UI. The logs are also helpful for troubleshooting Worker or pipelines issues. All Worker logs have the tag `source:op_worker`.

[1]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[7]: /observability_pipelines/guide/environment_variables/
[9]: /logs/log_configuration/indexes/
[10]: https://app.datadoghq.com/organization-settings/remote-config/setup
[11]: /getting_started/site/
[12]: /observability_pipelines/configuration/secrets_management/
[13]: /observability_pipelines/configuration/update_existing_pipelines/
[14]: /resources/yaml/observability_pipelines/v2/setup/values.yaml
[15]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[16]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[17]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L278
[18]: /observability_pipelines/configuration/secrets_management/?tab=kubernetes#configure-the-worker-to-retrieve-secrets
[19]: https://docs.aws.amazon.com/eks/latest/userguide/aws-load-balancer-controller.html
[20]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-task-definition.html
[21]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-service-console-v2.html
[22]: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-application-load-balancer.html
[23]: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/create-network-load-balancer.html
[24]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[25]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data-tutorial.html
[26]: /observability_pipelines/configuration/network_traffic/
[27]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
