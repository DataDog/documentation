---
title: Enabling the Full-Host Profiler
further_reading:
    - link: 'https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md'
      tag: 'GitHub'
      text: 'Full-Host Profiler FAQ'
    - link: 'https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/troubleshooting.md'
      tag: 'GitHub'
      text: 'Full-Host Profiler Troubleshooting'
    - link: 'getting_started/profiler'
      tag: 'Documentation'
      text: 'Getting Started with Profiler'
---

{{< callout url="#" btn_hidden="true" header="Limited Availability" >}}
Full-Host Profiler is in Limited Availability. Try it free for 14 days, starting when the profiler first sends data. To keep using it after the trial ends, contact your Datadog account team.
{{< /callout >}}

The Full-Host Profiler collects CPU profiles across all processes on a Kubernetes node without modifying or restarting your applications. It runs as a DaemonSet and is built on the [OpenTelemetry eBPF Profiler][1].

## Use cases

Use the Full-Host Profiler to:

- **Get fleet-wide CPU visibility**: Deploy once per cluster to profile every running process, without instrumenting each service individually.
- **Profile native and third-party workloads**: Profile C, C++, and Rust services, as well as third-party or open source components (such as proxies, databases, or sidecars) that you can't easily instrument.
- **Debug across runtime boundaries**: Follow CPU usage from managed or interpreted code (such as Python, Java, or Node.js) into native libraries and the Linux kernel.
- **Use OpenTelemetry-based profiling**: Collect and export profiles over OTLP, either alongside an existing Datadog Agent or standalone with the OpenTelemetry Helm chart or Operator.

## Supported environments

The Full-Host Profiler is supported in Kubernetes environments that meet these requirements:

| Requirement              | Supported values                          |
|---------------------------|--------------------------------------------|
| Operating system          | Linux                                      |
| Kernel                    | 5.10 or later                              |
| CPU architecture          | `amd64` or `arm64`                         |
| Kubernetes workload type  | Host-level DaemonSet with `hostPID: true`  |

Common supported setups include self-managed Kubernetes clusters, Amazon EKS with EC2 nodes, GKE Standard, and AKS VM node pools.

The standalone OpenTelemetry Helm and Operator examples require Kubernetes 1.30 or later.

The Full-Host Profiler does not support direct host or VM installation, Docker without Kubernetes, or serverless runtimes. It also does not support Kubernetes modes that can't run host-level DaemonSets. Examples of these modes include Amazon EKS on Fargate, GKE Autopilot, and AKS virtual nodes.

### Supported languages and runtimes

The Full-Host Profiler profiles compiled binaries and managed or interpreted runtimes out of the box, without changing application code, runtime configuration, or compiler flags:

- **Compiled and native**: C, C++, Rust, Go, and Zig, plus Linux kernel and system libraries. See [Debug symbols](#debug-symbols) for readable function names.
- **Managed and interpreted**: JVM (HotSpot), Python, Ruby, PHP, Node.js (V8), .NET, Perl, and Erlang.

## Deployment

Choose a deployment path based on how your Kubernetes cluster is managed:

| If your cluster...                                                                    | Deploys the profiler as... |
|-----------------------------------------------------------------------------------------|----------------------------|
| Already runs the Datadog Agent with Helm, including with the Agent's Collector          | A sidecar in the Agent DaemonSet. See the [Datadog Helm chart guide][2]. |
| Already runs the Datadog Agent with the Datadog Operator, including with the Agent's Collector | A sidecar in the Agent DaemonSet. See the [Datadog Operator guide][3]. |
| Doesn't run the Datadog Agent, and you use Helm                                        | Its own OpenTelemetry Collector DaemonSet. See the [OpenTelemetry Helm chart guide][4]. |
| Doesn't run the Datadog Agent, and you use the OpenTelemetry Operator                  | Its own OpenTelemetry Collector DaemonSet. See the [OpenTelemetry Operator guide][5]. |

If the Datadog Agent is already installed, use one of the Datadog Agent deployment paths so the Agent can enrich profiles with infrastructure metadata.

The OpenTelemetry paths deploy the Full-Host Profiler as its own OpenTelemetry Collector DaemonSet. They don't require any pre-existing Datadog component on the host, and you can run the DaemonSet alongside other Collector distributions.

### Resource usage

In Datadog testing across dense Kubernetes clusters, the Full-Host Profiler averages about `15m` CPU and `350 MB` memory per node. Actual usage depends on node density, process churn, and debug symbol processing.

The deployment examples set default container limits of `500m` CPU and `1Gi` memory to cap usage while leaving headroom for spikes. For tuning guidance, see [What overhead should I expect?][6].

## Service naming

<div class="alert alert-info">Set <b>OTEL_SERVICE_NAME</b> or <b>DD_SERVICE</b> on each workload you want to identify separately. If both are set, Datadog uses <b>DD_SERVICE</b>.</div>

If you don't set a service name, the profiler falls back to the binary name. For interpreted languages, this is the interpreter name (such as `java` or `python`), so multiple services using the same runtime are grouped together.

You can also set `DD_ENV` and `DD_VERSION`, or `deployment.environment.name` and `service.version` in `OTEL_RESOURCE_ATTRIBUTES`, to filter profiles by environment and version.

For full precedence details, see [How does the Full-Host Profiler name services?][7].

## Debug symbols

For compiled languages such as C, C++, Rust, and Go, debug symbols are required for function names to appear in profiles.

The Full-Host Profiler uploads debug symbols to Datadog when they are available locally. If your production binaries are stripped, see [Uploading debug symbols][8].

## Security

To profile every process on a node, the Full-Host Profiler needs host-level process visibility, but it does not run as a privileged container. The deployment guides limit its access with:

- **Minimal privileges**: Runs with `hostPID: true`, drops default Linux capabilities, and adds only what is needed for eBPF profiling (no `CAP_SYS_ADMIN`).
- **Hardened container**: Uses a read-only root filesystem, applies a deny-by-default seccomp profile, and runs as a non-root user in the deployment examples.
- **Optional AppArmor**: Provides a profile to restrict binary execution.

For the full list of Linux capabilities, SELinux notes, and network policies, see [What security privileges does the Full-Host Profiler require?][9].

## Relationship to OpenTelemetry

The Full-Host Profiler is an OpenTelemetry Collector distribution that uses the [OpenTelemetry eBPF Profiler][1] to collect host-wide profiles. It sends profiles to Datadog using the OpenTelemetry Protocol (OTLP) Profiles signal.

### OpenTelemetry profiling status

The OpenTelemetry Profiles signal and the OpenTelemetry eBPF Profiler are both in active development. The Profiles signal is in [Alpha][10]. As the signal and profiler evolve, new upstream releases can introduce breaking changes or affect performance.

Datadog contributes to the signal, the OpenTelemetry eBPF Profiler, and OpenTelemetry specifications for [process][11] and [thread][12] context sharing. These specifications lay the groundwork for trace-to-profile correlation.

### The Datadog distribution

The Datadog Full-Host Profiler distribution packages upstream OpenTelemetry profiling components.

This includes:

- **Defaults tested at scale**: Datadog tests the bundled eBPF Profiler and its curated default configuration for overhead and stability across thousands of hosts.
- **Automatic debug symbol upload**: When symbols are available locally, the profiler uploads them to Datadog. Native frames in languages such as C, C++, Go, and Rust are symbolized without a separate CI upload step. For stripped binaries, see [Debug symbols](#debug-symbols).
- **Hardened container setup**: Ships with non-root support, a seccomp profile, and an optional AppArmor profile. See [Security](#security).

The long-term goal is to make these features available with upstream OpenTelemetry distributions directly.

## What's next?

Profiles appear on the [Datadog Profiler][13] page within a few minutes after deployment. Otherwise, see [Troubleshooting][14]. If you have any questions, check out the [FAQ page][15].

After deploying the Full-Host Profiler, see [Getting Started with Profiler][16] to learn how to use Continuous Profiler to identify and fix performance problems.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md
[3]: https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md
[4]: https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md
[5]: https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[10]: https://opentelemetry.io/blog/2026/profiles-alpha/
[11]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[12]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947
[13]: https://app.datadoghq.com/profiling
[14]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/troubleshooting.md
[15]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md
[16]: /getting_started/profiler/
