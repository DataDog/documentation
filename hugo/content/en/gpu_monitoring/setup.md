---
title: Set up GPU Monitoring
further_reading:
- link: "/gpu_monitoring/summary"
  tag: "Documentation"
  text: "GPU Monitoring Summary Page"
- link: "/gpu_monitoring/explorer"
  tag: "Documentation"
  text: "GPU Monitoring Explorer"
- link: "https://www.datadoghq.com/blog/datadog-gpu-monitoring/"
  tag: "Blog"
  text: "Optimize and troubleshoot AI infrastructure with Datadog GPU Monitoring"
---

This page explains how to set up Datadog GPU Monitoring on your infrastructure. Follow the instructions that match your environment. To also trace your GPU workloads, enable [GPU tracing][16] in the same Agent configuration.

## Prerequisites

To begin using Datadog's GPU Monitoring, your environment must meet the following criteria:

- You are running Datadog Agent on your GPU-accelerated hosts that you want to monitor. If not, see the following guides:
  - [Install the Datadog Agent on Kubernetes][1]
  - [Install the Datadog Agent on Docker][7]
  - [Install the Datadog Agent on non-containerized Linux][8]
- The NVIDIA drivers are installed on the hosts. If using Kubernetes, the NVIDIA device plugin for Kubernetes is installed ([directly][3], or through [NVIDIA GPU Operator][4]). If your GPUs are allocated through Dynamic Resource Allocation (DRA) instead, also follow [Set Up GPU Monitoring with Dynamic Resource Allocation][15].

### Minimum version requirements

- **Datadog Agent**: v7.80
  - (Preferred version: the [most recent Agent version][2]). Datadog advises against using v7.82.0 to avoid a bug that causes unexpected kernel panics.
- **Operating system**: Linux
- **Linux kernel**: 5.8 and above
- **NVIDIA driver**: version 450.51

If using Kubernetes, the following additional requirements must be met:

- [**Datadog Operator**][5]: version 1.18, _or_ [**Datadog Helm chart**][6]: version 3.137.3
- **Kubernetes**: 1.22 with PodResources API active

If using Google Kubernetes Engine (GKE) with Container-Optimized OS (COS) nodes, the following additional requirements must be met:

- [**Datadog Operator**][5]: version 1.29, _or_ [**Datadog Helm chart**][6]: version 3.231.4
- The GKE COS [provider][14] is set, as shown in the GKE examples on this page. This setting mounts the NVIDIA driver libraries that GKE installs on COS nodes into the Agent containers.

### Requirements by feature

Some GPU Monitoring features need more recent versions than the minimums above:

| Feature | Datadog Agent | Datadog Cluster Agent | Other requirements |
|---|---|---|---|
| Fleet metrics ([Summary][17], [Explorer][18]) | 7.80 | Not required | |
| [Capacity Planning][19] | 7.84.1 | 7.84.1 | |
| [Inference][20] | 7.85.0 | | |
| [Benchmarks][21] | | 7.85 | |
| [Continuous Tracing][16] | | 7.85.0 | Helm chart 3.281.0 for the `gpuMonitoring.tracing` setting. Datadog C SDK 0.36.0, or 0.46.0 for tracing modes. |
| [Dynamic Resource Allocation][15] | 7.85.4 | 7.85.4 | Datadog Operator 1.33.0, or Helm chart 3.266.0 |

<!-- TODO(eng): confirm Cluster Agent requirements for Inference and Benchmarks, and whether Capacity Planning still needs 7.84.1. -->

## Set up GPU Monitoring

GPU Monitoring does not require DCGM. Enable the collection of GPU Monitoring metrics in the Agent configuration. Setup depends on your environment: non-Kubernetes/uniform, Kubernetes cluster, or mixed cluster.

The core Agent collects standard NVIDIA GPU metrics, such as temperature and memory usage, through NVIDIA Management Library (NVML). The System Probe GPU Monitoring module supports GPU device permission patching on GKE and collects some advanced NVLink metrics.

After you enable the collection of GPU Monitoring metrics, enable the following integrations for more insights:
- For cloud costs and cloud instance-type information: enable the [AWS][9], [Google Cloud][10], [Azure][11], or [Oracle][12] cloud integrations in your Datadog UI.
- For process-level insights, set up Datadog's [Live Processes][13].

### Set up GPU Monitoring on a non-Kubernetes environment or uniform Kubernetes cluster

The following instructions are the basic steps to set up GPU Monitoring in the following environments:
- In a Kubernetes cluster where **all** nodes have GPU devices
- In a non-Kubernetes environment, such as Docker or non-containerized Linux.

{{< tabs >}}
{{% tab "Datadog Operator" %}}
1. Make sure that the [latest version of the Datadog Agent][2] is [installed and deployed][1] on every GPU host you wish to monitor.
2. Modify your `DatadogAgent` resource with the following parameters:

   `gpu.enabled: true`
   : Enables GPU Monitoring.

   `gpu.privilegedMode: true`
   : _Required for GKE_. Enables the GPU Monitoring module in `system-probe`. Required by `gpu.patchCgroupPermissions`.

   `gpu.patchCgroupPermissions: true`
   : _Only for GKE_. Enables a code path in `system-probe` that helps the Agent access GPU devices.

   `gpu.requiredRuntimeClassName:<runtime-name>`
   : _Optional_. Specifies the container runtime for pods that need access to GPU devices, for example: `nvidia`, `nvidia-cdi`, `nvidia-legacy`. The default value is `nvidia`, as that is the default runtime defined by the NVIDIA GPU Operator. In EKS, Oracle Cloud, and GKE with GKE-managed GPU drivers, this value should be set to the empty string as the default runtime class already allows GPU device access.

   `override.clusterAgent.env` with `DD_GPU_TRACING_ENABLED: "true"`
   : _Optional_. Enables [GPU tracing][4] for the workloads you label, in the same configuration. Requires Cluster Agent 7.85.0 or later.

   If the GKE nodes use Container-Optimized OS, also add the following [provider][3] annotation to the `DatadogAgent` metadata:

   `agent.datadoghq.com/cluster-provider: gke-cos`
   : Mounts the NVIDIA driver libraries from the COS host into the Agent containers.

   Example `datadog-agent.yaml`, running on GKE:

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     annotations:
       agent.datadoghq.com/cluster-provider: gke-cos # Only for GKE with Container-Optimized OS nodes
   spec:
     features:
       gpu:
         enabled: true
         privilegedMode: true # Required for GKE
         patchCgroupPermissions: true # Only for GKE
         requiredRuntimeClassName: "" # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers
     override:
       clusterAgent:
         env:
           - name: DD_GPU_TRACING_ENABLED # Optional: GPU tracing
             value: "true"
   ```

3. Apply your changes and restart the Datadog Agent.

[1]: /containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: /containers/datadog_operator/providers/#on-a-datadogagent
[4]: /gpu_monitoring/tracing/

{{% /tab %}}

{{% tab "Helm" %}}
1. Make sure that the [latest version of the Datadog Agent][2] is [installed and deployed][1] on every GPU host you wish to monitor.

2. Modify your `datadog-values.yaml` configuration file with the following parameters:

   `gpuMonitoring.enabled: true`
   : Enables GPU Monitoring.

   `gpuMonitoring.privilegedMode: true`
   : _Required for GKE_. Enables the GPU Monitoring module in `system-probe`. Required by `gpuMonitoring.configureCgroupPerms`.

   `gpuMonitoring.configureCgroupPerms: true`
   : _Only for GKE_. Enables a code path in `system-probe` that helps the Agent access GPU devices.

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _Optional_. Specifies the container runtime for pods that need access to GPU devices, for example: `nvidia`, `nvidia-cdi`, `nvidia-legacy`. The default value is `nvidia`, as that is the default runtime defined by the NVIDIA GPU Operator. In EKS, Oracle Cloud, and GKE with GKE-managed GPU drivers, this value should be set to the empty string as the default runtime class already allows GPU device access.

   `gpuMonitoring.tracing.enabled: true`
   : _Optional_. Enables [GPU tracing][3] for the workloads you label, in the same configuration. Requires Helm chart 3.281.0 and Cluster Agent 7.85.0 or later.

   `providers.gke.cos: true`
   : _Only for GKE with Container-Optimized OS nodes_. Mounts the NVIDIA driver libraries from the COS host into the Agent containers.

   Example `datadog-values.yaml`, running on GKE:

   ```yaml
   datadog:
     gpuMonitoring:
       enabled: true
       privilegedMode: true        # Required for GKE
       configureCgroupPerms: true  # Only for GKE
       runtimeClassName: ""        # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers
       tracing:
         enabled: true             # Optional: GPU tracing

   providers:
     gke:
       cos: true                   # Only for GKE with Container-Optimized OS nodes
   ```

3. Upgrade your Helm chart and restart the Datadog Agent.

[1]: /containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: /gpu_monitoring/tracing/

{{% /tab %}}

{{% tab "Docker" %}}

To enable GPU Monitoring in Docker, use the following configuration when starting the container Agent:

```shell
docker run \
--pid host \
--gpus all \
-e DD_API_KEY="<DATADOG_API_KEY>" \
-e DD_GPU_ENABLED=true \
-v /var/run/docker.sock:/var/run/docker.sock:ro \
-v /proc/:/host/proc/:ro \
-v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
registry.datadoghq.com/agent:latest
```

Replace `<DATADOG_API_KEY>` with your [Datadog API key][1].

[1]: https://app.datadoghq.com/organization-settings/api-keys

{{% /tab %}}
{{% tab "Docker Compose" %}}

If using `docker-compose`, make the following additions to the Datadog Agent service.

```yaml
version: '3'
services:
  datadog:
    image: "registry.datadoghq.com/agent:latest"
    environment:
      - DD_GPU_ENABLED=true
      - DD_API_KEY=<DATADOG_API_KEY>
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
    deploy:
      resources:
        reservations:
          devices:
          - driver: nvidia
            count: all
            capabilities: [gpu]
```

{{% /tab %}}
{{% tab "Linux (non-containerized)" %}}

Enable the GPU check in the core Agent to collect standard NVIDIA GPU metrics on a Linux host.

1. Set `gpu.enabled: true` in `/etc/datadog-agent/datadog.yaml`:

    ```yaml
    gpu:
      enabled: true
    ```

2. Restart the Agent and check its status:

    ```shell
    sudo systemctl restart datadog-agent
    sudo datadog-agent status
    ```

    Under **Running Checks**, confirm the `gpu` check reports metric samples.

3. In [Metrics Explorer][16], filter to the host and confirm that a standard GPU metric, such as `gpu.device.total`, has recent datapoints.

To install the Agent, enable GPU Monitoring, and enable GPU tracing with one command on Slurm or other Linux hosts, see [Continuous Tracing][17].

[16]: /metrics/explorer/
[17]: /gpu_monitoring/tracing/?tab=slurm

{{% /tab %}}

{{< /tabs >}}

### Set up GPU Monitoring on a mixed Kubernetes cluster

In a mixed Kubernetes cluster, some nodes have GPU devices while others do not. Two separate DaemonSets are required: one for the runtime class in GPU nodes, and another for non-GPU nodes. This split is due to runtime class requirements for the NVIDIA device plugin for Kubernetes.

The recommended method is the Datadog Operator, version 1.20 or later. For compatibility, instructions are also provided for Helm installations and older Datadog Operator versions.

To enable [GPU tracing][16] on a mixed cluster, set it where the Cluster Agent is configured: in the `DatadogAgent` resource (not in the Datadog Agent Profile), or in the Helm release that deploys the Cluster Agent (`datadog-values.yaml`).

{{< tabs >}}
{{% tab "Datadog Operator (1.20 or greater)" %}}

To set up GPU Monitoring on a mixed cluster, use the Operator's [Agent Profiles][2] feature. This selectively enables GPU Monitoring only on nodes with GPUs.

1. Configure the Datadog Operator to enable the Datadog Agent Profile feature in the DatadogAgentInternal mode.

   If the Datadog Operator was deployed with Helm directly without a values file, the configuration can be toggled from the command line:

   ```shell
   helm upgrade --set datadogAgentProfile.enabled=true --set datadogAgentInternal.enabled=true --set datadogCRDs.crds.datadogAgentProfiles=true --set datadogCRDs.crds.datadogAgentInternal=true <release-name> datadog/datadog-operator
   ```

   If the Datadog Operator was deployed with a values file, the configuration can be toggled by adding the following settings to the values file:

   ```yaml
   datadogAgentProfile:
     enabled: true

   datadogAgentInternal:
     enabled: true

   datadogCRDs:
     crds:
       datadogAgentProfiles: true
       datadogAgentInternal: true
   ```

   Then re-deploy the Datadog Operator with: `helm upgrade --install <release-name> datadog/datadog-operator -f datadog-operator.yaml`.

2. Modify your `DatadogAgent` resource by adding the `agent.datadoghq.com/update-metadata` annotation to the `DatadogAgent` resource.

   If all nodes in the cluster use GKE Container-Optimized OS, also add the `agent.datadoghq.com/cluster-provider: gke-cos` [provider][5] annotation. If only some nodes use Container-Optimized OS, set the annotation on a [Datadog Agent Profile that targets those nodes][6] instead.

   The additions to the `datadog-agent.yaml` file should look like this:

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     annotations:
       agent.datadoghq.com/update-metadata: "true"  # Required for the Datadog Agent Internal mode to work.
       agent.datadoghq.com/cluster-provider: gke-cos # Only when every node in the cluster uses Container-Optimized OS
   ```

3. Apply your changes to the `DatadogAgent` resource. These changes are safe to apply to all Datadog Agents, regardless of whether they run on GPU nodes.

4. Create a [Datadog Agent Profile][2] that targets GPU nodes and enables GPU Monitoring on these targeted nodes.

   In the following example, the `profileNodeAffinity` selector is targeting nodes with the label `nvidia.com/gpu.present=true`, because this label is commonly present on nodes with the NVIDIA GPU Operator. You can use another label.

   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: gpu-nodes
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: nvidia.com/gpu.present
           operator: In
           values:
             - "true"
     config:
       features:
         gpu:
           enabled: true
           privilegedMode: true # Required for GKE
           patchCgroupPermissions: true # Only for GKE
   ```

5. After you apply this new [Datadog Agent Profile][2], the Datadog Operator creates a new DaemonSet, `gpu-nodes-agent`.

[1]: /containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases
[5]: /containers/datadog_operator/providers/#on-a-datadogagent
[6]: /containers/datadog_operator/providers/#on-a-datadogagentprofile

{{% /tab %}}
{{% tab "Datadog Operator (1.18 or 1.19)" %}}
To set up GPU Monitoring on a mixed cluster, use the Operator's [Agent Profiles][2] feature. This selectively enables GPU Monitoring only on nodes with GPUs.

1. Make sure that the [latest version of the Datadog Agent][4] is [installed and deployed][1] on every GPU host you wish to monitor.

2. Add the following overrides under `spec` in your `DatadogAgent` resource:

   ```yaml
   spec:
     override:
       nodeAgent:
         volumes:
           - name: nvidia-devices
             hostPath:
               path: /dev/null
           - name: pod-resources
             hostPath:
               path: /var/lib/kubelet/pod-resources
         containers:
           agent:
             env:
               - name: NVIDIA_VISIBLE_DEVICES
                 value: "all"
             volumeMounts:
               - name: nvidia-devices
                 mountPath: /dev/nvidia-visible-devices
               - name: pod-resources
                 mountPath: /var/lib/kubelet/pod-resources
   ```

   On GKE, also add the following container override to give System Probe access to the GPU devices. If no other enabled feature starts the System Probe container, set `spec.features.oomKill.enabled: true` in the same resource.

   ```yaml
   spec:
     override:
       nodeAgent:
         containers:
           system-probe:
             env:
               - name: NVIDIA_VISIBLE_DEVICES
                 value: "all"
             volumeMounts:
               - name: nvidia-devices
                 mountPath: /dev/nvidia-visible-devices
               - name: pod-resources
                 mountPath: /var/lib/kubelet/pod-resources
   ```

   Apply your changes to the `DatadogAgent` resource. These changes are safe to apply to all Datadog Agents, regardless of whether they run on GPU nodes.

3. Create a [Datadog Agent Profile][2] that targets GPU nodes and enables GPU Monitoring on these targeted nodes.

   In the following example, the `profileNodeAffinity` selector is targeting nodes with the label `nvidia.com/gpu.present=true`, because this label is commonly present on nodes with the NVIDIA GPU Operator. You can use another label.

   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: gpu-nodes
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: nvidia.com/gpu.present
           operator: In
           values:
             - "true"
     config:
       override:
         nodeAgent:
           runtimeClassName: nvidia  # Only if not in AWS EKS or Oracle Cloud
           containers:
             agent:
               env:
                 - name: DD_GPU_ENABLED
                   value: "true"
   ```

   On GKE, also add these environment variables to `config.override.nodeAgent.containers.system-probe.env` in the profile to enable GPU device permission patching:

   ```yaml
   - name: DD_GPU_MONITORING_ENABLED
     value: "true"
   - name: DD_GPU_MONITORING_CONFIGURE_CGROUP_PERMS
     value: "true"
   ```

4. After you apply this new Datadog Agent Profile, the Datadog Operator creates a new DaemonSet, `datadog-agent-with-profile-<namespace>-gpu-nodes`.

[1]: /containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}

{{% tab "Helm" %}}

To set up GPU Monitoring on a mixed cluster with Helm, create two Helm deployments. One deployment targets GPU nodes, and the other targets non-GPU nodes.

1. Make sure that the [latest version of the Datadog Agent][3] is [installed and deployed][1] on every GPU host you wish to monitor.

2. Modify your `datadog-values.yaml` configuration file to target non-GPU nodes.

   The following example targets nodes that do **not** have the label `nvidia.com/gpu.present=true`, because this label is commonly present on nodes with the NVIDIA GPU Operator. You can use another label to exclude GPU nodes.

   ```yaml
   agents:
     affinity:
       nodeAffinity:
         requiredDuringSchedulingIgnoredDuringExecution:
           nodeSelectorTerms:
           - matchExpressions:
             - key: nvidia.com/gpu.present
               operator: NotIn
               values:
                 - "true"
   ```

3. Create a values file, `datadog-gpu-values.yaml`. Configure this file to:
   - Target only GPU nodes
   - [Join existing Datadog Cluster Agents][2]
   - Enable GPU Monitoring with the following parameters:

   `gpuMonitoring.enabled: true`
   : Enables GPU Monitoring.

   `gpuMonitoring.privilegedMode: true`
   : _Required for GKE_. Enables the GPU Monitoring module in `system-probe`. Required by `gpuMonitoring.configureCgroupPerms`.

   `gpuMonitoring.configureCgroupPerms: true`
   : _Only for GKE_. Enables a code path in `system-probe` that helps the Agent access GPU devices.

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _Optional_. Specifies the container runtime for pods that need access to GPU devices, for example: `nvidia`, `nvidia-cdi`, `nvidia-legacy`. The default value is `nvidia`, as that is the default runtime defined by the NVIDIA GPU Operator. In EKS, Oracle Cloud, and GKE with GKE-managed GPU drivers, this value should be set to the empty string as the default runtime class already allows GPU device access.

   `providers.gke.cos: true`
   : _Only for GKE with Container-Optimized OS nodes_. Mounts the NVIDIA driver libraries from the COS host into the Agent containers.

   Example `datadog-gpu-values.yaml`:

   ```yaml
   # GPU-specific datadog-gpu-values.yaml (for GPU nodes)
   datadog:
     kubeStateMetricsEnabled: false # Disabled, as you're joining an existing Cluster Agent
     gpuMonitoring:
       enabled: true
       privilegedMode: true        # Required for GKE
       configureCgroupPerms: true  # Only for GKE
       runtimeClassName: ""        # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers

   providers:
     gke:
       cos: true                   # Only for GKE with Container-Optimized OS nodes

   agents:
     affinity:
       nodeAffinity:
         requiredDuringSchedulingIgnoredDuringExecution:
           nodeSelectorTerms:
           - matchExpressions:
             - key: nvidia.com/gpu.present
               operator: In
               values:
                 - "true"

   # Join with existing Cluster Agent
   existingClusterAgent:
     join: true

   # Disabled datadogMetrics deployment, since it should have been already deployed with the other chart release.
   datadog-crds:
     crds:
       datadogMetrics: false
   ```

4. Upgrade your existing Helm release with the modified `datadog-values.yaml`.

   ```shell
   helm upgrade -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
   ```

5. Install a second Helm release for GPU nodes, with GPU-specific overrides.

   ```shell
   helm install -f datadog-values.yaml -f datadog-gpu-values.yaml datadog-gpu datadog/datadog
   ```
[1]: /containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog#how-to-join-a-cluster-agent-from-another-helm-chart-deployment-linux
[3]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}
{{< /tabs >}}

## Next steps

1. Open the [GPU Monitoring Summary page][17] and confirm that your GPU devices appear. Metrics can take a few minutes to arrive after the Agent restarts.
2. To find bottlenecks in your training and inference workloads, enable [Continuous Tracing][16].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: https://github.com/NVIDIA/k8s-device-plugin
[4]: https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/getting-started.html
[5]: https://github.com/DataDog/datadog-operator
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[7]: /containers/docker/
[8]: /agent/supported_platforms/linux/
[9]: /getting_started/integrations/aws/
[10]: /getting_started/integrations/google_cloud/?tab=orglevel
[11]: /getting_started/integrations/azure/?tab=createanappregistration
[12]: /getting_started/integrations/oci/
[13]: /infrastructure/process?tab=linuxwindows#installation
[14]: /containers/datadog_operator/providers/
[15]: /gpu_monitoring/dra/
[16]: /gpu_monitoring/tracing/
[17]: /gpu_monitoring/summary/
[18]: /gpu_monitoring/explorer/
[19]: /gpu_monitoring/capacity_planning/
[20]: /gpu_monitoring/inference/
[21]: /gpu_monitoring/benchmarks/
