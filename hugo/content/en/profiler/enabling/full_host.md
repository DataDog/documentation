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

- **Get fleet-wide CPU visibility**: Profile every process across a cluster without instrumenting each service.
- **Profile native and third-party workloads**: Profile C, C++, and Rust services, plus third-party or open source components like proxies and databases.
- **Debug across runtime boundaries**: Follow CPU usage from Python, Java, or Node.js into native libraries and the kernel.
- **Use OpenTelemetry-based profiling**: Export profiles over OTLP alongside the Datadog Agent or standalone with OpenTelemetry Helm or Operator.

## Supported environments

| Requirement | Supported |
|---|---|
| Operating system | Linux |
| Kernel | 5.10 or later |
| CPU architecture | `amd64` or `arm64` |
| Kubernetes workload | Host-level DaemonSet with `hostPID: true` (self-managed Kubernetes, EKS on EC2, GKE Standard, AKS VM node pools) |
| Kubernetes version | 1.30 or later for standalone OpenTelemetry examples |

**Not supported**: Direct host or VM installations, Docker without Kubernetes, serverless runtimes, and Kubernetes modes without host-level DaemonSets (such as EKS on Fargate, GKE Autopilot, and AKS virtual nodes).

### Supported languages and runtimes

The Full-Host Profiler profiles compiled binaries and managed or interpreted runtimes out of the box, without code changes or compiler flags:

- **Compiled and native**: C, C++, Rust, Go, and Zig, plus Linux kernel and system libraries (see [Debug symbols](#debug-symbols)).
- **Managed and interpreted**: JVM (HotSpot), Python, Ruby, PHP, Node.js (V8), .NET, Perl, and Erlang.

## Deployment

Choose the deployment path that matches your Kubernetes cluster:

{{< tabs >}}
{{% tab "Datadog Agent" %}}

Use this path if your cluster already runs the Datadog Agent (including with the Agent's Collector). The Full-Host Profiler runs as a sidecar in the Agent DaemonSet so the Agent enriches profiles with infrastructure metadata.

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md" tag="GitHub" >}}Datadog Helm chart guide{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md" tag="GitHub" >}}Datadog Operator guide{{< /nextlink >}}
{{< /whatsnext >}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

Use this path to deploy with OpenTelemetry tooling, with no Datadog Agent required. The Full-Host Profiler runs as its own OpenTelemetry Collector DaemonSet and can run alongside other Collector distributions. The examples require Kubernetes 1.30 or later.

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md" tag="GitHub" >}}OpenTelemetry Helm chart guide{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md" tag="GitHub" >}}OpenTelemetry Operator guide{{< /nextlink >}}
{{< /whatsnext >}}

{{% /tab %}}
{{< /tabs >}}

### Resource usage

In Datadog testing across dense Kubernetes clusters, the Full-Host Profiler averages about `15m` CPU and `350 MB` memory per node (actual usage depends on node density, process churn, and debug symbol processing). The deployment examples set default container limits of `500m` CPU and `1Gi` memory; see [What overhead should I expect?][2] for tuning guidance.

## Service naming

<div class="alert alert-info">Set <b>OTEL_SERVICE_NAME</b> or <b>DD_SERVICE</b> on each workload you want to identify separately. If both are set, Datadog uses <b>DD_SERVICE</b>.</div>

If you don't set a service name, the profiler falls back to the binary name. For interpreted languages, this is the interpreter name (such as `java` or `python`), so multiple services using the same runtime are grouped together.

You can also set `DD_ENV` and `DD_VERSION`, or `deployment.environment.name` and `service.version` in `OTEL_RESOURCE_ATTRIBUTES`, to filter profiles by environment and version.

For full precedence details, see [How does the Full-Host Profiler name services?][3].

## Debug symbols

For compiled languages such as C, C++, Rust, and Go, debug symbols are required for function names to appear in profiles.

The Full-Host Profiler uploads debug symbols to Datadog when they are available locally. If your production binaries are stripped, see [Uploading debug symbols][4].

## Security

To profile every process on a node, the Full-Host Profiler needs host-level process visibility, but it does not run as a privileged container. The deployment guides limit its access with:

- **Minimal privileges**: Runs with `hostPID: true`, drops default Linux capabilities, and adds only what is needed for eBPF profiling (no `CAP_SYS_ADMIN`).
- **Hardened container**: Uses a read-only root filesystem, applies a deny-by-default seccomp profile, and runs as a non-root user in the deployment examples.
- **Optional AppArmor**: Provides a profile to restrict binary execution.

For the full list of Linux capabilities, SELinux notes, and network policies, see [What security privileges does the Full-Host Profiler require?][5].

## Relationship to OpenTelemetry

The Full-Host Profiler is an OpenTelemetry Collector distribution that uses the [OpenTelemetry eBPF Profiler][1] to collect host-wide profiles. It sends profiles to Datadog using the OpenTelemetry Protocol (OTLP) Profiles signal.

### OpenTelemetry profiling status

The OpenTelemetry Profiles signal and the OpenTelemetry eBPF Profiler are both in active development. The Profiles signal is in [Alpha][6]. As the signal and profiler evolve, new upstream releases can introduce breaking changes or affect performance.

Datadog contributes to the signal, the OpenTelemetry eBPF Profiler, and OpenTelemetry specifications for [process][7] and [thread][8] context sharing. These specifications lay the groundwork for trace-to-profile correlation.

### The Datadog distribution

The Datadog Full-Host Profiler distribution packages upstream OpenTelemetry profiling components.

This includes:

- **Defaults tested at scale**: Datadog tests the bundled eBPF Profiler and its curated default configuration for overhead and stability across thousands of hosts.
- **Automatic debug symbol upload**: When symbols are available locally, the profiler uploads them to Datadog. Native frames in languages such as C, C++, Go, and Rust are symbolized without a separate CI upload step. For stripped binaries, see [Debug symbols](#debug-symbols).
- **Hardened container setup**: Ships with non-root support, a seccomp profile, and an optional AppArmor profile. See [Security](#security).

The long-term goal is to make these features available with upstream OpenTelemetry distributions directly.

## What's next?

Profiles appear on the [Datadog Profiler][9] page within a few minutes after deployment. Otherwise, see [Troubleshooting][10]. If you have any questions, check out the [FAQ page][11].

After deploying the Full-Host Profiler, see [Getting Started with Profiler][12] to learn how to use Continuous Profiler to identify and fix performance problems.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[4]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[6]: https://opentelemetry.io/blog/2026/profiles-alpha/
[7]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[8]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947
[9]: https://app.datadoghq.com/profiling
[10]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/troubleshooting.md
[11]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md
[12]: /getting_started/profiler/
