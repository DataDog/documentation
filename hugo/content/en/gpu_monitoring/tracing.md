---
title: Continuous Tracing with GPU Monitoring
description: Enable GPU activity tracing for selected Kubernetes workloads and Slurm batch jobs.
further_reading:
- link: "/gpu_monitoring/setup"
  tag: "Documentation"
  text: "Set up GPU Monitoring"
- link: "/gpu_monitoring/training"
  tag: "Documentation"
  text: "Optimize Training Workloads with GPU Monitoring"
- link: "/gpu_monitoring"
  tag: "Documentation"
  text: "Learn more about what GPU Monitoring offers"
---

## Overview

Continuous tracing with GPU Monitoring enables lightweight GPU activity tracing for selected Kubernetes workloads and Slurm batch jobs. Troubleshooting large, distributed workloads can be cumbersome and time-consuming. With this tracing capability in GPU Monitoring, you can identify and investigate bottlenecks using detailed execution traces that tie CUDA and NCCL operations back to your model and PyTorch operations.

{{< img src="gpu_monitoring/gpu-tracing.png" alt="Flame chart view of a torch.step trace, showing CPU spans aligned with GPU stream activity, including NCCL allgather operations and CUDA kernel launches." style="width:100%;" >}}

With continuous tracing, you can increase the throughput of your AI workloads and get more out of every GPU:

- **Speed up training runs**: Find the communication, data loading, and kernel bottlenecks that slow down each training step. Use traces with the [Training page][2] to see how each training run used its GPUs.
- **Serve more requests per GPU**: See where inference requests spend time on the GPU. Use traces with the [Inference page][3] to compare latency and throughput across your model deployments.
- **Improve GPU efficiency**: Spot idle and underused GPU time so you can right-size workloads and reduce wasted GPU hours.

GPU tracing uses the Datadog C SDK, a native SDK that the Datadog Agent injects into the workloads you select. Only the workloads you select are traced. To control the overhead of tracing on each workload, see [Choose a tracing mode](#choose-a-tracing-mode).

## Setup

Select the tab that matches your environment. In both environments, you enable GPU Monitoring and GPU tracing in the same Agent configuration.

{{< tabs >}}
{{% tab "Kubernetes" %}}

### Prerequisites

- Datadog Cluster Agent 7.85.0 or later, with the admission controller enabled (the default).
- If you use Helm: Datadog Helm chart 3.281.0 or later.
- The [GPU Monitoring requirements][1] for your environment.

### 1. Enable GPU Monitoring and GPU tracing

GPU tracing injects the Datadog C SDK only into pods that have the `admission.datadoghq.com/gpu.enabled: "true"` label. It does not enable APM for your other workloads.

**Helm**: Merge the following configuration into your `datadog-values.yaml` file. If you already enabled GPU Monitoring, add only the `tracing` block:

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    tracing:
      enabled: true
```

Upgrade your Helm release and wait for the rollout to complete:

```shell
helm upgrade -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
```

**Datadog Operator**: Merge the following configuration into your `DatadogAgent` resource. If you already enabled GPU Monitoring, add only the `override` block:

```yaml
spec:
  features:
    gpu:
      enabled: true
  override:
    clusterAgent:
      env:
        - name: DD_GPU_TRACING_ENABLED
          value: "true"
```

Apply the configuration and wait for the `DatadogAgent` rollout to complete.

<!-- TODO(eng): replace the Operator override with `features.gpu.tracing.enabled: true` after DataDog/datadog-operator#3907 is released. -->

Keep the other GPU Monitoring settings that your environment needs, such as `privilegedMode` on GKE or the runtime class. See [Set up GPU Monitoring][1].

### 2. Label the GPU workload and choose a tracing mode

Add the label to the controller's pod template, and set the [tracing mode](#choose-a-tracing-mode) on the GPU container. Start with `minimal`, then switch a workload to `sampled` when you need kernel-level detail. For Jobs, use `spec.template`. For KubeRay, update the head and worker pod templates:

```yaml
spec:
  template:
    metadata:
      labels:
        admission.datadoghq.com/gpu.enabled: "true"
    spec:
      containers:
        - name: <CONTAINER_NAME>
          env:
            - name: DD_GPU_TRACING_MODE
              value: "minimal"
```

The workload must run outside the namespace where the Agent is deployed. Apply the resource and wait for the rollout to complete.

### 3. Verify setup

Run the following commands against a GPU pod created after you applied the configuration:

```shell
# Confirm setup containers completed
kubectl get pod <NEW_GPU_POD> -n <GPU_WORKLOAD_NAMESPACE> \
  -o jsonpath='{range .status.initContainerStatuses[*]}{.name}{" exit="}{.state.terminated.exitCode}{"\n"}{end}'

# Confirm the GPU tracing settings
kubectl exec <NEW_GPU_POD> -n <GPU_WORKLOAD_NAMESPACE> -- sh -c \
  'env | grep -E "^(DD_INJECT_NATIVE|DD_GPU_ENABLED|DD_TRACE_HOOK_MODULES|DD_GPU_TRACING_MODE|DD_SERVICE|DD_ENV)="'
```

Depending on the Cluster Agent version, GPU tracing is enabled by `DD_GPU_ENABLED=true` or by its alias `DD_TRACE_HOOK_MODULES=gpu`.

**No setup containers?** Confirm that the label is on the pod template, the pod is new, and the workload runs outside the Agent namespace. Then check the Cluster Agent logs.

### 4. Explore traces

Run the workload, then query [APM Trace Explorer][2] with:

```text
pod_name:<NEW_GPU_POD> kube_namespace:<GPU_WORKLOAD_NAMESPACE>
```

[1]: /gpu_monitoring/setup
[2]: /tracing/trace_explorer/

{{% /tab %}}
{{% tab "Slurm" %}}

### 1. Install the Agent with GPU Monitoring and Single Step Instrumentation

On each Slurm compute node, run the following command. It installs the Datadog Agent with [Single Step Instrumentation][2] and the Datadog C SDK (`c:0`), enables GPU Monitoring, and restarts the Agent:

```shell
DD_API_KEY=<DATADOG_API_KEY> \
DD_SITE="<DATADOG_SITE>" \
DD_APM_INSTRUMENTATION_ENABLED=host \
DD_APM_INSTRUMENTATION_LIBRARIES=c:0 \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)" \
&& (sudo grep -q '^gpu:' /etc/datadog-agent/datadog.yaml \
    || printf 'gpu:\n  enabled: true\n' | sudo tee -a /etc/datadog-agent/datadog.yaml > /dev/null) \
&& sudo systemctl restart datadog-agent
```

Replace `<DATADOG_API_KEY>` with your [Datadog API key][3] and `<DATADOG_SITE>` with your [Datadog site][4]. If `datadog.yaml` already has a `gpu` section, set `gpu.enabled: true` in it manually.

Single Step Instrumentation only installs the C SDK on the host. The SDK traces only the jobs that you configure in step 3.

### 2. Enable the Slurm integration

Set up the [Slurm integration][5] to collect metrics about your Slurm cluster, partitions, nodes, and jobs.

### 3. Configure your batch script

Add the following environment variables to your `sbatch` script:

```shell
export DD_SERVICE=${DD_SERVICE:-slurm-training}
export DD_ENV=${DD_ENV:-dev}
export DD_INJECT_NATIVE=always
export DD_GPU_ENABLED=true
export DD_GPU_TRACING_MODE=minimal
```

`DD_GPU_TRACING_MODE` sets the [tracing mode](#choose-a-tracing-mode). The example script falls back to `slurm-training` and `dev` for `DD_SERVICE` and `DD_ENV`. To use different values, set these variables before you submit the job, or change the fallback values in the script.

For example:

```shell
#!/bin/bash
#SBATCH --job-name=training
#SBATCH --nodes=2
#SBATCH --gpus-per-node=8

export DD_SERVICE=${DD_SERVICE:-slurm-training}
export DD_ENV=${DD_ENV:-dev}
export DD_INJECT_NATIVE=always
export DD_GPU_ENABLED=true
export DD_GPU_TRACING_MODE=minimal

srun python train.py
```

### 4. Explore traces

Submit the job with `sbatch`, then query [APM Trace Explorer][6] with the service and environment you configured:

```text
service:slurm-training env:dev
```

[2]: /tracing/trace_collection/single-step-apm/
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /getting_started/site/
[5]: /integrations/slurm/
[6]: /tracing/trace_explorer/

{{% /tab %}}
{{< /tabs >}}

## Choose a tracing mode

GPU tracing adds overhead to the traced workload. The tracing mode controls how much detail the C SDK collects, and how much overhead it adds. Set the mode with the `DD_GPU_TRACING_MODE` environment variable on each workload. Tracing modes require Datadog C SDK 0.46.0 or later. The `c: "0"` setting installs the latest 0.x version.

| Mode | What GPU tracing collects | When to use it |
|---|---|---|
| `minimal` | Workload boundaries (training steps and inference requests), framework metrics, and GPU summaries. No kernel, CUDA, PyTorch operator, or NCCL timing. | Start here, and for overhead-sensitive production workloads. |
| `sampled` | Everything in `minimal`, plus kernel, PyTorch operator, cuBLAS, and NCCL timing for a sample of steps or requests. Detailed collection is capped at 250 detailed spans per second per process. This is the default when `DD_GPU_TRACING_MODE` is not set. | Investigating a bottleneck, or optimizing a workload. |
| `off` | No GPU tracing. The C SDK stays loaded. | Pausing GPU tracing without removing the label or the configuration. |

<!-- TODO(eng): add measured overhead figures per mode (step time, TTFT) once GPUM eng validates numbers to publish. -->

To switch a workload from `minimal` to `sampled`, change `DD_GPU_TRACING_MODE` in its pod template or batch script, and restart the workload.

To turn off a single integration in any mode, set its variable to `false`. For example, `DD_GPU_NCCL_ENABLED=false` removes NCCL spans and the overhead that comes with them.

To set one tracing mode for every traced workload in a Kubernetes cluster, use an [explicit instrumentation target](#customize-gpu-tracing-targets) and add `DD_GPU_TRACING_MODE` to its `ddTraceConfigs`. A value set on the workload takes precedence over the value from the target.

## Customize GPU tracing targets

The `gpuMonitoring.tracing.enabled` setting (Helm) and the `DD_GPU_TRACING_ENABLED` variable (Datadog Operator) create a built-in instrumentation target for labeled pods. To set the tracing mode or other C SDK settings for every traced workload, pin the C SDK version, or select workloads by namespace instead of by label, define the target yourself. Use this configuration instead of the built-in setting; leave GPU tracing disabled.

The `ddTraceVersions.c` setting installs the Datadog C SDK. GPU tracing requires C SDK version 0.36.0 or later; `c: "0"` installs the latest 0.x version.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Merge the following configuration into the existing `DatadogAgent` resource:

```yaml
spec:
  features:
    apm:
      enabled: true
      instrumentation:
        enabled: true
        targets:
          - name: gpu-monitoring
            podSelector:
              matchLabels:
                admission.datadoghq.com/gpu.enabled: "true"
            ddTraceVersions:
              c: "0"
            ddTraceConfigs:
              - name: DD_INJECT_NATIVE
                value: "always"
              - name: DD_GPU_ENABLED
                value: "true"
              - name: DD_GPU_TRACING_MODE
                value: "minimal"
```

{{% /tab %}}
{{% tab "Helm" %}}

Merge the following configuration into your existing `datadog-values.yaml` file:

```yaml
datadog:
  apm:
    instrumentation:
      enabled: true
      targets:
        - name: gpu-monitoring
          podSelector:
            matchLabels:
              admission.datadoghq.com/gpu.enabled: "true"
          ddTraceVersions:
            c: "0"
          ddTraceConfigs:
            - name: DD_INJECT_NATIVE
              value: "always"
            - name: DD_GPU_ENABLED
              value: "true"
            - name: DD_GPU_TRACING_MODE
              value: "minimal"
```

{{% /tab %}}
{{< /tabs >}}

To select every pod in a namespace instead of labeled pods, replace `podSelector` with `namespaceSelector.matchNames: [<GPU_WORKLOAD_NAMESPACE>]`. Every pod in that namespace receives the C SDK, including pods that don't use GPUs.

## Connect training runs to GPU hardware

If your Kubernetes workloads use labels or annotations to identify a training run or a group of runs, you can add those identifiers as tags on GPU metrics and spans. These tags tie training run data directly to the GPU hardware it ran on.

The following examples use the `company.name/run-id` and `company.name/group-id` pod annotations. Replace them with the annotations your workloads use.

For metrics, use [tag extraction][1] to map the annotations to tags. For traces, tell the Cluster Agent which annotations hold the run and group identifiers. The Cluster Agent then sets `DD_TRAINING_RUN_ID` and `DD_TRAINING_GROUP_ID` on every traced pod.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Merge the following configuration into the existing `DatadogAgent` resource:

```yaml
spec:
  global:
    kubernetesResourcesAnnotationsAsTags:
      pods:
        company.name/run-id: training_run_id
        company.name/group-id: training_group_id
  override:
    clusterAgent:
      env:
        - name: DD_GPU_JOBS_RUN_TYPE
          value: "annotation"
        - name: DD_GPU_JOBS_RUN_KEY
          value: "company.name/run-id"
        - name: DD_GPU_JOBS_GROUP_TYPE
          value: "annotation"
        - name: DD_GPU_JOBS_GROUP_KEY
          value: "company.name/group-id"
```

{{% /tab %}}
{{% tab "Helm" %}}

Merge the following configuration into your existing `datadog-values.yaml` file:

```yaml
datadog:
  kubernetesResourcesAnnotationsAsTags:
    pods:
      company.name/run-id: training_run_id
      company.name/group-id: training_group_id

clusterAgent:
  env:
    - name: DD_GPU_JOBS_RUN_TYPE
      value: "annotation"
    - name: DD_GPU_JOBS_RUN_KEY
      value: "company.name/run-id"
    - name: DD_GPU_JOBS_GROUP_TYPE
      value: "annotation"
    - name: DD_GPU_JOBS_GROUP_KEY
      value: "company.name/group-id"
```

{{% /tab %}}
{{< /tabs >}}

To use pod labels instead of annotations, set `kubernetesResourcesLabelsAsTags` for metrics, and set the `DD_GPU_JOBS_*_TYPE` variables to `label`.

If you use an [explicit instrumentation target](#customize-gpu-tracing-targets), add `DD_TRAINING_RUN_ID` and `DD_TRAINING_GROUP_ID` to its `ddTraceConfigs` instead, with `valueFrom.fieldRef.fieldPath` set to `metadata.annotations['<ANNOTATION_KEY>']`.

For Slurm jobs, export the identifiers in your batch script. For example, `export DD_TRAINING_RUN_ID=$SLURM_JOB_ID`.

After you apply the configuration, GPU metrics are tagged with `training_run_id` and `training_group_id`, and spans are tagged with `training.run_id` and `training.group_id`. Use these tags to filter GPU metrics and traces for the same training run.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /containers/kubernetes/tag/#tag-extraction
[2]: /gpu_monitoring/training
[3]: /gpu_monitoring/inference
