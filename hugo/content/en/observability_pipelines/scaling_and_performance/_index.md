---
title: Scaling and Performance
description: Find documentation links to topics such as running multiple pipelines on a host, buffering and backpressure, and best practices for scaling Observability Pipelines Workers.
disable_toc: false
---

As you scale your Observability Pipelines architecture to cover your different use cases:

- If you want to run multiple pipelines on a host so that you can send data from different sources, follow the instructions in [Run Multiple Pipelines on a Host][1].
- Observability Pipelines uses backpressure signals and buffering to handle situations where the system cannot process events immediately upon receiving them. See [Buffering and Backpressure][2] for more information.
- If you run the Worker on Kubernetes with disk buffers, see [Durable Disk Buffering on Kubernetes][4] to size persistent volumes, configure graceful shutdown, and handle buffered events when Workers scale down.
- When you scale Observability Pipelines Workers, each Worker operates independently. See [Best Practices for Scaling Pipelines][3] for the recommended aggregator architecture.

[1]: /observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
[2]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
[3]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[4]: /observability_pipelines/scaling_and_performance/durable_disk_buffering_on_kubernetes/
