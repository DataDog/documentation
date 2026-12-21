---
title: Model Lab
description: Compare training runs and connect model metrics to the GPUs, traces, and logs of the jobs that produced them.
further_reading:
- link: "/gpu_monitoring/tracing"
  tag: "Documentation"
  text: "Continuous Tracing with GPU Monitoring"
- link: "/gpu_monitoring/training"
  tag: "Documentation"
  text: "Optimize Training Workloads with GPU Monitoring"
- link: "/gpu_monitoring/setup"
  tag: "Documentation"
  text: "Set up GPU Monitoring"
---

{{< callout btn_hidden="true" >}}
Model Lab is in Preview. To request access, contact your account team or Customer Success Manager.
{{< /callout >}}

<!-- TODO(eng): preview form URL -->

## Overview

Training a model means running many jobs with different hyperparameters, datasets, and code versions, then deciding which run to keep. Model metrics such as loss and accuracy usually live in a separate experiment tracker, away from the GPU metrics, traces, and logs that explain why a run was slow, stalled, or failed.

Model Lab collects the metrics your training code already logs, and the parameters of supported frameworks, and organizes them into projects and runs in Datadog. You don't run a separate experiment tracking server, and you don't change your training code: the Datadog C SDK that powers [Continuous Tracing][1] reads the values your training framework logs and sends them to Datadog.

With Model Lab, you can:

- **Compare training runs**: Chart model metrics for several runs side by side, and see which parameters differ between them.
- **Connect model metrics to GPU hardware**: See SM activity, memory, power usage, and temperature for the GPUs a run used, next to its loss curve.
- **Investigate a run in context**: Open the APM traces and logs of a run from its metrics.

<!-- TODO: screenshot of a project page with the run table and metric charts -->

## Key concepts

Project
: A group of related runs, such as the runs of one experiment or hyperparameter sweep. A project has a name, tags, and an owner.

Run
: One execution of a training job. A run has a name, an owner, a status, start and end times, a duration, tags, parameters, and metrics. A run can have a parent run in the same project.

Parameter
: A configuration value of a run, such as a learning rate or batch size.

Metric
: A numeric value that your training code logs during a run, such as `train/loss`. Each metric point has a key, a value, a step, and a timestamp. Model Lab summarizes each metric with its minimum, maximum, mean, and latest values.

### Run statuses

| Status | Description |
|---|---|
| `pending` | The run is created but has not started. |
| `running` | The run is in progress. |
| `completed` | The run finished successfully. |
| `failed` | The run ended with an error. |
| `killed` | The run was canceled, for example when the job was interrupted. |
| `unknown` | Model Lab received no update for the run for 20 minutes. |

## Prerequisites

Before you set up Model Lab, make sure you have the following:

- **GPU Monitoring**: [Set up GPU Monitoring][2] on the hosts that run your training jobs.
- **Continuous Tracing**: [Enable Continuous Tracing][1] for your training workloads, with Datadog C SDK version 0.46.0 or later.
- **Python training jobs**: The C SDK reads training metrics from Python processes only.
- **Preview enrollment**: Your Datadog organization must be enrolled in the Model Lab Preview. Runs are not created for organizations that are not enrolled.
- **Permissions**: To view Model Lab, your role needs the `llm_observability_read` or `apm_read` permission. To delete runs, your role needs the `llm_observability_write` permission. See [Datadog role permissions][3].

## Set up

### 1. Enable tracing for your training workload

Follow the [Continuous Tracing setup][1] for your environment, and apply it to your training workloads:

- **Kubernetes**: Add the `admission.datadoghq.com/gpu.enabled: "true"` label to the pod template of your training job.
- **Slurm**: Add the GPU tracing environment variables to your `sbatch` script.

The training framework integrations of the C SDK are on by default when GPU tracing is enabled. No change to your training code is required.

<div class="alert alert-info">Start with the <code>minimal</code> <a href="/gpu_monitoring/tracing/#choose-a-tracing-mode">tracing mode</a> (<code>DD_GPU_TRACING_MODE=minimal</code>). It collects training metrics, parameters, and run metadata for Model Lab, without detailed kernel, CUDA, or PyTorch timing. Switch a job to <code>sampled</code> when you also need detailed GPU timing.</div>

<!-- TODO(eng): confirm that framework metrics and params reach Model Lab with DD_GPU_TRACING_MODE=minimal (framework hooks are enabled in minimal mode in dd-trace-c v0.46.0 enablement.c; end-to-end not tested). -->

### 2. Identify your runs and projects

Model Lab creates a run for each training run ID, and groups runs into a project named after the training group ID. The C SDK reads both identifiers from the following sources, in order of precedence:

| Source | Run ID | Group ID (project name) |
|---|---|---|
| Environment variables | `DD_TRAINING_RUN_ID` | `DD_TRAINING_GROUP_ID` |
| MLflow | Active run ID | Experiment ID |
| Ray | Job submission ID | Cluster name |
| Slurm | `<SLURM_CLUSTER_NAME>/<SLURM_JOB_ID>` | `<SLURM_CLUSTER_NAME>/<SLURM_ARRAY_JOB_ID>` for job arrays, otherwise `SLURM_JOB_NAME` |

A training job without a run ID or a group ID does not create a run in Model Lab.

Datadog recommends that you set `DD_TRAINING_RUN_ID` and `DD_TRAINING_GROUP_ID` explicitly, so that each run has a stable ID and each project has a readable name. Use a run ID that is unique to each run, and a group ID that is shared by related runs, such as an experiment name.

To give a run a display name, set `DD_TRAINING_RUN_NAME`. Otherwise, Model Lab uses the run name from your training framework, such as the MLflow or Weights & Biases run name, the Hugging Face `TrainingArguments.run_name`, the Ray Train `RunConfig.name`, or the TensorBoard log directory name. If no name is available, Model Lab displays the run ID.

{{< tabs >}}
{{% tab "Kubernetes" %}}

**Set the identifiers for every traced workload**

If your training workloads already carry the run and group identifiers in a pod label, a pod annotation, or an environment variable, configure the Cluster Agent to read them. The Cluster Agent then sets `DD_TRAINING_RUN_ID` and `DD_TRAINING_GROUP_ID` on every pod it injects GPU tracing into. This configuration requires Datadog Cluster Agent 7.85.0 or later, with GPU tracing enabled through the Agent's built-in GPU tracing setting.

| Cluster Agent environment variable | Agent configuration key | Description |
|---|---|---|
| `DD_GPU_JOBS_RUN_KEY` | `gpu.jobs.run.key` | Name of the label, annotation, or environment variable that holds the run ID. |
| `DD_GPU_JOBS_RUN_TYPE` | `gpu.jobs.run.type` | Where to read the run ID from: `label` (default), `annotation`, or `env`. |
| `DD_GPU_JOBS_GROUP_KEY` | `gpu.jobs.group.key` | Name of the label, annotation, or environment variable that holds the group ID. |
| `DD_GPU_JOBS_GROUP_TYPE` | `gpu.jobs.group.type` | Where to read the group ID from: `label` (default), `annotation`, or `env`. |

For example, with Helm, to read the identifiers from the `<RUN_ID_ANNOTATION>` and `<GROUP_ID_ANNOTATION>` pod annotations, merge the following configuration into your `datadog-values.yaml` file:

```yaml
clusterAgent:
  env:
    - name: DD_GPU_JOBS_RUN_TYPE
      value: "annotation"
    - name: DD_GPU_JOBS_RUN_KEY
      value: "<RUN_ID_ANNOTATION>"
    - name: DD_GPU_JOBS_GROUP_TYPE
      value: "annotation"
    - name: DD_GPU_JOBS_GROUP_KEY
      value: "<GROUP_ID_ANNOTATION>"
```

For the Datadog Operator configuration, and to also tag GPU metrics with these identifiers, see [Connect training runs to GPU hardware][1].

**Set the identifiers on one workload**

To set the identifiers for a single training job, add the environment variables to the GPU container in its pod template:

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
            - name: DD_TRAINING_GROUP_ID
              value: "<EXPERIMENT_NAME>"
            - name: DD_TRAINING_RUN_ID
              value: "<UNIQUE_RUN_ID>"
            - name: DD_TRAINING_RUN_NAME
              value: "<RUN_DISPLAY_NAME>"
```

[1]: /gpu_monitoring/tracing/#connect-training-runs-to-gpu-hardware

{{% /tab %}}
{{% tab "Slurm" %}}

Slurm jobs get a run ID and a group ID from the Slurm job by default. To use your own values, export the identifiers in your `sbatch` script, next to the GPU tracing variables:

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

export DD_TRAINING_GROUP_ID=<EXPERIMENT_NAME>
export DD_TRAINING_RUN_ID=$SLURM_JOB_ID
export DD_TRAINING_RUN_NAME="<RUN_DISPLAY_NAME>"

srun python train.py
```

`DD_TRAINING_RUN_ID=$SLURM_JOB_ID` gives each submitted job its own run. A requeued job keeps its Slurm job ID, so it continues the same run.

{{% /tab %}}
{{< /tabs >}}

### 3. Run your training job

Start your training job and log metrics as you normally do with your training framework. Runs appear in Model Lab while the job runs.

### Supported frameworks

The C SDK collects training data from the following Python frameworks. Each integration is on by default when GPU tracing is enabled. To turn off one integration, set its environment variable to `false`.

| Framework | Data collected for Model Lab | Environment variable |
|---|---|---|
| MLflow | Metrics logged with `log_metric`, `log_metrics`, or `log_batch` (except MLflow system metrics, `system/*`), run ID, run name, and experiment ID | `DD_GPU_MLFLOW_ENABLED` |
| Weights & Biases | Metrics logged with `wandb.log`, and the run name | `DD_GPU_WANDB_ENABLED` |
| TensorBoard | Scalars logged with `SummaryWriter.add_scalar` or `add_scalars` (`torch.utils.tensorboard` and `tensorboardX`), and the log directory name as the run name | `DD_GPU_TENSORBOARD_ENABLED` |
| Hugging Face Trainer | Metrics that pass through `Trainer.log`, such as training loss, learning rate, and evaluation metrics, at each optimizer step, and `TrainingArguments.run_name` | `DD_GPU_HF_TRAINER_ENABLED` |
| PyTorch Lightning | Logged metrics, hyperparameters logged with `log_hyperparams`, and the logger's run name | `DD_GPU_LIGHTNING_ENABLED` |
| Ray Train | Run lifecycle, and `RunConfig.name` as the run name | `DD_GPU_RAY_TRAIN_ENABLED` |
| Megatron-LM | Training step boundaries. Megatron metrics logged to TensorBoard are collected by the TensorBoard integration. | `DD_GPU_MEGATRON_ENABLED` |

The C SDK sends only plain numbers that are logged at an integer step. Tensor values and metrics logged without a step are skipped, so collection never forces a GPU synchronization. Nested metric dictionaries are flattened with `/`: for example, `{"train": {"loss": 0.9}}` becomes `train/loss`.

When the same value is logged by two frameworks, for example a Hugging Face Trainer that reports to MLflow, Model Lab keeps one series per metric key.

## Explore runs

To open Model Lab, go to **Model Lab** in the AI Observability menu. If your organization uses the GPU Monitoring Training page with Model Lab, open the **Training** tab in [GPU Monitoring][4].

<!-- TODO(eng): confirm the navigation entry for Preview customers (AI Observability > Model Lab, or GPU Monitoring > Training). -->

### Projects

The projects list shows each project with its author, last modified time, and tags. From the list, you can:

- Star projects to find them later.
- Turn on **My projects** to show only your projects.
- Filter projects by tag.
- Search runs across all projects by name, by regular expression (enclosed in slashes, such as `/lr-0\.0[0-9]+/`), or by a list of up to 100 run IDs.
- Select two or more runs, then click **Compare runs** to compare runs from different projects.

### Runs

Click a project to open its run table. The table shows each run's status, author, duration, and one column per parameter. From the run table, you can:

- Show or hide runs in the charts, and assign a color to each run.
- Pin runs.
- Filter runs by **Author**, **Status**, **Parameters**, or **Tags**.
- Click a run to open its side panel.

The **Comparisons** table lists the parameters and metric summaries of the selected runs. Turn on **Diff Only** to show only the rows where the runs differ.

### Charts

Model Lab charts each metric of the selected runs. Metrics are grouped into sections by the prefix of their name, before the first `/`: for example, `train/loss` and `train/accuracy` appear in the `train` section. For runs collected by the C SDK, a chart can show one line per rank of a distributed training job.

Use the chart controls to:

- Set the x-axis to **Step**, **Wall clock**, or **Relative time**.
- Turn on **Log scale**.
- Smooth noisy series with **Smoothing**, an exponential moving average with a weight from 0 to 0.99. Smoothing changes only the display, not the stored values.
- Drag across a chart to zoom in, or open a chart in full screen.
- Search charts by metric name. Separate several terms with `|`, such as `loss|accuracy`.
- Add charts to **Favorites** to keep them at the top.

## Correlate with GPU metrics, traces, and logs

Runs that the C SDK collects carry the `training.run_id` tag on their spans. Model Lab uses this tag to connect each run to the rest of your telemetry:

- **APM Traces**: The run side panel lists the traces of the run, queried with `@training.run_id:<RUN_ID>`. Use them to find slow training steps, communication bottlenecks, and data loading stalls. For detailed GPU timing, run the job with the `sampled` tracing mode.
- **Logs**: The run side panel lists the logs tagged with the run's `training_run_id`.
- **GPU metrics**: In the GPU Monitoring **Training** tab, a run shows the SM activity, memory, power usage, and temperature of the GPUs it used, per run or per GPU, next to its model metrics.

To also tag the GPU metrics that the Datadog Agent collects with the run and group identifiers, see [Connect training runs to GPU hardware][5].

<!-- TODO: screenshot of a run side panel with model metrics and GPU metrics -->

## Delete runs

To delete a run, open the run's action menu in the run table, click **Delete**, and confirm. Deleting a run requires the `llm_observability_write` permission.

<div class="alert alert-warning">Deleting a run cannot be undone. After you delete a run, Model Lab drops any new data that the C SDK sends for the same run ID.</div>

## Limits

The C SDK applies the following limits when it sends training data:

| Limit | Value |
|---|---|
| Metric keys per logging call | 200. Additional keys in the same call are dropped. |
| Metric and parameter key length | 256 characters. Longer keys are dropped. |
| Metric values | Finite numbers only. `NaN` and infinite values are dropped. |
| Parameters per report | 256 |
| Parameter value length | 1024 characters. Longer values are truncated. |

Model Lab also applies the following rules:

- A parameter keeps the first value that Model Lab receives for it. Parameters are read from rank 0.
- A run that receives no update for 20 minutes changes to the `unknown` status.
- Charts display at most 20 runs at a time.

<!-- TODO(eng): data retention for metric points, run metadata, and deleted runs. -->
<!-- TODO(eng): billing during the Preview. -->
<!-- TODO(eng): Datadog sites where Model Lab is available. -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /gpu_monitoring/tracing
[2]: /gpu_monitoring/setup
[3]: /account_management/rbac/permissions/
[4]: https://app.datadoghq.com/gpu-monitoring
[5]: /gpu_monitoring/tracing/#connect-training-runs-to-gpu-hardware
