---
title: Enabling the Full Host Profiler
further_reading:
    - link: 'https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy'
      tag: 'Source Code'
      text: 'Full Host Profiler deployment instructions'
    - link: 'profiler/profiler_troubleshooting/full_host'
      tag: 'Documentation'
      text: 'Full Host Profiler Troubleshooting'
    - link: 'getting_started/profiler'
      tag: 'Documentation'
      text: 'Getting Started with Profiler'
---

The Full Host Profiler collects CPU profiles across all processes on a host, regardless of language or runtime. It runs as a DaemonSet on your Kubernetes nodes and is built on the [OpenTelemetry eBPF Profiler][1].

### Use cases

The Full Host Profiler is valuable for:

- Profiling software that doesn't use Datadog SDKs, such as open source components and third-party binaries.
- Analyzing performance across multi-language processes and runtimes.

## Supported environments

The Full Host Profiler is supported in Kubernetes environments that meet these requirements:

| Requirement              | Supported values                          |
|---------------------------|--------------------------------------------|
| Operating system          | Linux                                      |
| Kernel                    | 5.10 or later                              |
| CPU architecture          | `amd64` or `arm64`                         |
| Kubernetes workload type  | Host-level DaemonSet with `hostPID: true`  |

Common supported setups include self-managed Kubernetes clusters, Amazon EKS with EC2 nodes, GKE Standard, and AKS VM node pools.

The standalone OpenTelemetry Helm and Operator examples require Kubernetes 1.30 or later.

The Full Host Profiler does not support direct host or VM installation, Docker without Kubernetes, or serverless runtimes. It also does not support Kubernetes modes that can't run host-level DaemonSets. Examples of these modes include Amazon EKS on Fargate, GKE Autopilot, and AKS virtual nodes.

## Deployment

Choose a deployment path based on how your Kubernetes cluster is managed:

| If your cluster...                                                                    | Deploys the profiler as... |
|-----------------------------------------------------------------------------------------|----------------------------|
| Already runs the Datadog Agent with Helm, including with the Agent's Collector          | A sidecar in the Agent DaemonSet. See the [Datadog Helm chart guide](https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/bundled/helm.md). |
| Already runs the Datadog Agent with the Datadog Operator, including with the Agent's Collector | A sidecar in the Agent DaemonSet. See the [Datadog Operator guide](https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/bundled/operator.md). |
| Doesn't run the Datadog Agent, and you use Helm                                        | Its own OpenTelemetry Collector DaemonSet. See the [OpenTelemetry Helm chart guide](https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm.md). |
| Doesn't run the Datadog Agent, and you use the OpenTelemetry Operator                  | Its own OpenTelemetry Collector DaemonSet. See the [OpenTelemetry Operator guide](https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator.md). |

If the Datadog Agent is already installed, use one of the Datadog Agent deployment paths so the Agent can enrich profiles with infrastructure metadata.

The OpenTelemetry paths deploy the Full Host Profiler as its own OpenTelemetry Collector DaemonSet. They don't require any pre-existing Datadog component on the host, and you can run the DaemonSet alongside other Collector distributions.

## Relationship to OpenTelemetry

The Full Host Profiler is an OpenTelemetry Collector distribution that uses the [OpenTelemetry eBPF Profiler][1] to collect host-wide profiles. It sends profiles to Datadog using the OpenTelemetry Protocol (OTLP) Profiles signal.

### OpenTelemetry profiling status

The OpenTelemetry Profiles signal and the OpenTelemetry eBPF Profiler are both in active development. The Profiles signal is in [Alpha][5]. As the signal and profiler evolve, new upstream releases can introduce breaking changes or affect performance.

Datadog contributes to the signal, the OpenTelemetry eBPF Profiler, and OpenTelemetry specifications for [process][7] and [thread][8] context sharing. These specifications lay the groundwork for trace-to-profile correlation.

### The Datadog distribution

The Datadog Full Host Profiler distribution packages upstream OpenTelemetry profiling components.

This includes:
- **Defaults tested at scale**: Datadog tests the bundled eBPF Profiler and its curated default configuration for overhead and stability across thousands of hosts.
- **Uploading debug symbols automatically**: When symbols are available locally, the profiler uploads them to Datadog. Native frames in languages such as C, C++, Go, and Rust are symbolized without a separate CI upload step. For stripped binaries, see [Debug symbols](#debug-symbols).

The long-term goal is to make these features available with upstream OpenTelemetry distributions directly.

## Service naming

<div class="alert alert-info">Set <b>OTEL_SERVICE_NAME</b> or <b>DD_SERVICE</b> for each service you want to profile and identify separately. This gives you accurate attribution and more actionable profiling data.</div>

The Full Host Profiler determines each process's service name from the `OTEL_SERVICE_NAME` or `DD_SERVICE` environment variable:

```yaml
env:
  - name: OTEL_SERVICE_NAME
    value: my-service
```

If neither variable is set, the profiler infers the service name from the binary name. For interpreted languages, this is the interpreter name, such as `java` or `python`.

{{< img src="profiler/inferred_service_example.png" alt="Example of an inferred service within Profiling." style="width:50%;">}}

If multiple services share the same interpreter and don't set a service name, their profiles are grouped under the same inferred name. Datadog can't distinguish between them unless you provide a unique service name.

Set `DD_ENV` and `DD_VERSION` on your workloads for richer filtering in the [Datadog Profiler][3] UI.

## Debug symbols

For compiled languages such as C, C++, Rust, and Go, debug symbols are required for function names to appear in profiles.

The Full Host Profiler uploads debug symbols to Datadog when they are available locally. If your production binaries are stripped, upload symbols from your build artifacts separately:

1. Install the [datadog-ci][4] CLI.
2. Set your API key and site:

   ```shell
   export DD_API_KEY=<DATADOG_API_KEY>
   export DD_SITE=<DATADOG_SITE>
   ```

3. Upload symbols:

   ```shell
   DD_BETA_COMMANDS_ENABLED=1 datadog-ci elf-symbols upload /path/to/build/symbols/
   ```

## Security privileges

The Full Host Profiler doesn't run as a privileged container. In Kubernetes, it runs as a host-level DaemonSet with `hostPID: true` so it can observe processes on the node. The deployment manifests add only the Linux capabilities required for eBPF-based host profiling.

- **SELinux** is configured with the `spc_t` super-privileged container type so that SELinux doesn't block the host and process access the Full Host Profiler requires. This type doesn't provide additional SELinux confinement. If `spc_t` isn't available, replace it with an equivalent type supported by your distribution and security policy.
- **Seccomp** restricts the syscalls the container can make beyond what those capabilities allow. The seccomp profile ships at `/etc/dd-host-profiler/seccomp.json` inside the image and is applied automatically in the Helm-based paths and the OpenTelemetry Operator path. In the Datadog Operator preview path, seccomp is optional and must be provisioned manually.
- **AppArmor** is optional where available. The provided profile restricts which binaries the profiler can run: only `objcopy`, used for symbol extraction, is permitted.

See [Full Host Profiler deployment instructions][2] for the settings that apply to each deployment path.

## What's next?

After deploying the Full Host Profiler, see [Getting Started with Profiler][9] to learn how to use Continuous Profiler to identify and fix performance problems.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
[3]: https://app.datadoghq.com/profiling
[4]: https://github.com/DataDog/datadog-ci?tab=readme-ov-file#how-to-install-the-cli
[5]: https://opentelemetry.io/blog/2026/profiles-alpha/
[7]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[8]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947
[9]: /getting_started/profiler/
