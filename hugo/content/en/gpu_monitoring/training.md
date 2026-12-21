---
title: Optimize Training Workloads with GPU Monitoring
description: Troubleshoot stalled or failed training runs and maximize the throughput of your training workloads.
further_reading:
- link: "/gpu_monitoring/setup"
  tag: "Documentation"
  text: "Set up GPU Monitoring"
- link: "/gpu_monitoring/tracing"
  tag: "Documentation"
  text: "Continuous Tracing with GPU Monitoring"
- link: "/gpu_monitoring"
  tag: "Documentation"
  text: "Learn more about what GPU Monitoring offers"
---

{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-training-obs/" >}}
Optimizing training workloads with GPU Monitoring is in Early Access Preview. Complete the form to request access.
{{< /callout >}}

## Overview

Training workloads often fail, and each failure wastes expensive GPU time. Debugging large, distributed training workloads can be time-consuming for your MLOps, platform, and ML engineering teams. The Training page in GPU Monitoring helps you troubleshoot stalled and failed workloads and maximize the overall throughput of your training runs. The page ties each training run to the health of the GPU hardware and network interconnect it ran on.

With the Training page, you get:

- **Agentic root-cause analysis for stalled or failed training workloads**: Pinpoint why training workloads are failing or slowing down, whether the cause is unhealthy hardware, communication, memory bandwidth, or scheduling.
- **Training run performance optimization**: Identify the highest-impact opportunities to increase throughput in successful training runs.

{{< img src="gpu_monitoring/training-page.png" alt="Training page in GPU Monitoring showing training run insights, a bar graph of runs over time, and a list of training runs." style="width:100%;" >}}

## Setup

The Training page uses GPU Monitoring metrics and GPU traces from your training workloads. To set it up:

1. Enable GPU Monitoring and GPU tracing, and label your training workloads, by following [Continuous Tracing with GPU Monitoring][1]. Both Kubernetes and Slurm are supported.
2. Tag GPU metrics and traces with your training run and group identifiers by following [Connect training runs to GPU hardware][2]. These identifiers tie each training run to the GPUs it ran on.
3. Go to the [Training page][3] in GPU Monitoring to explore your training jobs.

To limit tracing overhead on large training jobs, start with the `minimal` [tracing mode][4], and switch individual jobs to `sampled` when you investigate a slowdown.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /gpu_monitoring/tracing/
[2]: /gpu_monitoring/tracing/#connect-training-runs-to-gpu-hardware
[3]: https://app.datadoghq.com/gpu-monitoring/training
[4]: /gpu_monitoring/tracing/#choose-a-tracing-mode
