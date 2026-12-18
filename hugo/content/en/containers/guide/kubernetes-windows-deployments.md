---
title: Install the Datadog Agent on Kubernetes with Windows Nodes
description: Install and configure the Datadog Agent on Kubernetes clusters with mixed Linux and Windows nodes using the Datadog Operator or Helm.
further_reading:
    - link: '/containers/kubernetes/installation'
      tag: 'Documentation'
      text: 'Install the Datadog Agent on Kubernetes'
    - link: '/containers/datadog_operator/datadog_agent_profiles'
      tag: 'Documentation'
      text: 'Datadog Agent Profiles'
    - link: '/containers/kubernetes/data_collected'
      tag: 'Documentation'
      text: 'Kubernetes data collected'
    - link: '/containers/datadog_operator/config'
      tag: 'Documentation'
      text: 'Datadog Operator configuration options'
    - link: 'https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options'
      tag: 'Source Code'
      text: 'Datadog Helm chart - Configuration options'
---

## Overview

This page provides instructions on installing the Datadog Agent in a mixed-node (Linux and Windows) Kubernetes environment. A traditional setup uses one DaemonSet to deploy the Node Agent once per node in the cluster. A mixed-node cluster requires two DaemonSets, because the Linux and Windows Node Agents need different pod structures.

In this setup, you still need a single Cluster Agent Deployment on the Linux nodes for cluster-level monitoring. Both the Windows and Linux Node Agents communicate with this Cluster Agent. The Datadog Agent container image is a multi-architecture image, so the same image can be deployed on both Linux and Windows nodes. Datadog recommends keeping your Linux Agents, Windows Agents, and Cluster Agents on the same version for optimal compatibility.

The Agent on Windows nodes supports infrastructure monitoring, log collection, and APM. However, APM library injection with Single Step Instrumentation (SSI) is not supported on Windows nodes.

For installation on Linux-only clusters, see [Install the Datadog Agent on Kubernetes][1].

## Installation

Choose one of the following installation methods:

- [Datadog Operator][2] (recommended): A Kubernetes [operator][3] that you can use to deploy the Datadog Agent on Kubernetes. In a mixed node setup, the Operator uses `DatadogAgentProfiles` (DAPs) to manage the resources for each type of node. Requires Operator `1.30.0` or later.
- [Helm][4]: The Helm chart requires two separate Helm releases that coordinate some of their components. The releases rely on the `targetSystem` and `existingClusterAgent` Helm configurations.

### Prerequisites

Requires [Helm][4] and the [kubectl CLI][5].

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. **Add the Datadog Helm repository**

   Run:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Install the Datadog Operator**

   To install the Datadog Operator in your current namespace with `DatadogAgentProfiles` enabled, run:
   ```shell
   helm install datadog-operator datadog/datadog-operator \
     --set datadogAgentProfile.enabled=true \
     --set datadogCRDs.crds.datadogAgentProfiles=true
   ```

3. **Create a Kubernetes Secret**

   Run:
   ```shell
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - Replace `<DATADOG_API_KEY>` with your [Datadog API key][1].

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Helm" %}}

1. **Add the Datadog Helm repository**

   Run:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Create a Kubernetes Secret**

   When you use multiple Helm releases, set and store a 32-character alphanumeric token for the communication between the Agents and the Cluster Agent. Otherwise, the first Helm release generates a random token.

   Run:
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal "api-key=<DATADOG_API_KEY>" \
     --from-literal "token=<32_ALPHANUMERIC_CHARACTERS>"
   ```
   - Replace `<DATADOG_API_KEY>` with your [Datadog API key][1].
   - Replace `<32_ALPHANUMERIC_CHARACTERS>` with a 32-character alphanumeric token of your choice.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

### Deploy the Agent

The following examples use the `datadog-secret` Secret created in the previous section for the API key. In the examples, replace:

- `<CLUSTER_NAME>` with a name for your cluster, or omit it to use [Kubernetes cluster name automatic detection][6].
- `<DATADOG_SITE>` with your [Datadog site][7]. Your site is {{< region-param key="dd_site" code="true" >}}. (Ensure the correct SITE is selected on the right).

{{< tabs >}}
{{% tab "Datadog Operator" %}}

With the Datadog Operator, you use the `DatadogAgentProfile` resource to manage multiple `DaemonSet` configurations for your separate nodes. You manage two files: a `DatadogAgent` base configuration (`datadog-agent.yaml`) for Linux nodes, and a `DatadogAgentProfile` for Windows nodes (`datadog-agent-windows.yaml`).

1. **Configure `datadog-agent.yaml`**

   Create a file, `datadog-agent.yaml`, that contains:
   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     global:
       clusterName: <CLUSTER_NAME>
       site: <DATADOG_SITE>
       credentials:
         apiSecret:
           secretName: datadog-secret
           keyName: api-key
     override:
       clusterAgent:
         nodeSelector:
           kubernetes.io/os: linux
   ```

2. **Deploy the Agent with `datadog-agent.yaml`**

   Run:
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

   This command deploys the `DatadogAgent` configuration, which the Datadog Operator uses to deploy your Cluster Agent, the base Agent, and all their dependencies.

3. **Configure `datadog-agent-windows.yaml`**

   Create a file, `datadog-agent-windows.yaml`, that contains:
   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: datadog-windows
     annotations:
       agent.datadoghq.com/cluster-provider: windows
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: kubernetes.io/os
           operator: In
           values:
             - windows
     config: {}
   ```

   The profile mirrors configurations such as the API key, cluster name, and other global settings, features, and overrides from the base `DatadogAgent`. The profile also sets the [Datadog Operator cluster provider][1] to `windows` to deploy the pods from this profile with the Windows syntax. Lastly, it uses Kubernetes node affinity to target the Windows nodes based on the `kubernetes.io/os: windows` node label.
   
   To provide overrides specific to the Windows Agent, use the `config.override.nodeAgent.*` fields. For the list of options, see [supported settings][2]. Otherwise, leave `config` as an empty object (`{}`).

4. **Deploy the profile with `datadog-agent-windows.yaml`**

   Run:
   ```shell
   kubectl apply -f datadog-agent-windows.yaml
   ```

   This command deploys the `DatadogAgentProfile` configuration, which the Datadog Operator uses to update the node affinity of the previous resources and deploy the Windows Agent with its configuration.

You can make changes to the base `DatadogAgent`, such as adding tagging rules or enabling log collection. The Operator applies these changes to the Windows pods automatically. Make any overrides specific to the Windows pods in the `DatadogAgentProfile`.

[1]: /containers/datadog_operator/providers/
[2]: /containers/datadog_operator/datadog_agent_profiles/#supported-settings
{{% /tab %}}
{{% tab "Helm" %}}

With Helm, you manage two Helm configuration files and two releases. The following steps use the file names `datadog-values-linux.yaml` and `datadog-values-windows.yaml`, and the release names `datadog-agent` and `datadog-windows-agent`.

1. **Configure `datadog-values-linux.yaml`**

   Create a file, `datadog-values-linux.yaml`, that contains:
   ```yaml
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>

   clusterAgent:
     tokenExistingSecret: datadog-secret
   ```

2. **Deploy the Linux Agent with `datadog-values-linux.yaml`**

   Run:
   ```shell
   helm install datadog-agent -f datadog-values-linux.yaml datadog/datadog
   ```

   This command deploys your Agent for the Linux nodes, the Cluster Agent, and any additional Custom Resource Definitions (CRDs) for the Datadog setup.

3. **Configure `datadog-values-windows.yaml`**

   Create a file, `datadog-values-windows.yaml`, that contains:
   ```yaml
   targetSystem: windows
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>
     operator:
       enabled: false
       
   existingClusterAgent:
     join: true
     serviceName: "datadog-agent-cluster-agent"
     tokenSecretName: "datadog-secret"

   datadog-instrumentation-crd:
     crds:
       datadogInstrumentations: false
   ```

   This configuration sets `targetSystem: windows` and uses the `existingClusterAgent` settings to match the same token and Service created by the Linux Helm release. Adjust these values if your token Secret or Helm release name differs. It also disables the Operator and the `DatadogInstrumentation` CRD in the Windows release.

4. **Deploy the Windows Agent with `datadog-values-windows.yaml`**

   Run:
   ```shell
   helm install datadog-windows-agent -f datadog-values-windows.yaml datadog/datadog
   ```

   This command deploys your Agent for the Windows nodes and links it with the existing Helm release.

Make any further changes in the respective Helm configuration file, and upgrade the corresponding Helm release.

{{% /tab %}}
{{< /tabs >}}

#### Confirm Agent installation

Verify that the correct Agent pods appear on your respective nodes. For example:

```shell
kubectl get pods -o wide
NAME                                           READY   STATUS    RESTARTS   AGE   IP               NODE
datadog-agent-48fls                            3/3     Running   0          5m    192.168.83.3     example-linux-0001
datadog-agent-9nxzl                            3/3     Running   0          5m    192.168.49.126   example-linux-0002
datadog-agent-cluster-agent-7c65cf7744-vfghx   1/1     Running   0          5m    192.168.91.210   example-linux-0001
datadog-agent-operator-85c6899c5c-mpfhr        1/1     Running   0          5m    192.168.73.108   example-linux-0002
datadog-windows-agent-5pl4c                    2/2     Running   0          4m    192.168.159.24   example-windows-0001
```

Run `kubectl exec <AGENT_POD> -- agent status` to print the diagnostic information for your Linux and Windows pods. In the output, confirm the following:
- The `kubelet` and `orchestrator_pod` Collector checks show `[OK]`.
- The connection to the `Datadog Cluster Agent` is successful.
- The Forwarder `API Keys status` is valid.

You can also verify that the Agent pods appear on the [Containers][9] page in Datadog.

### Uninstall

{{< tabs >}}
{{% tab "Datadog Operator" %}}
```shell
kubectl delete datadogagentprofile datadog-windows
kubectl delete datadogagent datadog
helm delete datadog-operator
```

These commands delete all Kubernetes resources created by installing the Datadog Operator and deploying the Datadog Agent.
{{% /tab %}}
{{% tab "Helm" %}}
```shell
helm uninstall datadog-agent
helm uninstall datadog-windows-agent
{{% /tab %}}
{{< /tabs >}}

## Limited configuration options for Windows deployments

Deploying the Agent on Windows nodes with the `DatadogAgent` resource alone is not supported.

Some configuration options are not available on Windows. The following options are unsupported:

| Feature | Reason |
| ------- | ------ |
| Host PID in the Node Agent | Windows containers do not support host PID. |
| Host networking in the Node Agent | Windows containers do not support host networking. |
| Unix Domain Sockets (UDS) for DogStatsD and APM | Windows does not support Unix sockets. Use host ports instead. |
| Live process collection | The Agent cannot access processes of the host or other containers. |
| System Probe features, such as setting seccomp profiles, OOM Kill, Universal Service Monitoring, and eBPF-based checks | System Probe is not available for Windows. |
| Admission Controller and library injection (SSI) | Single Step Instrumentation and the APM Admission Controller are not supported on Windows pods. For APM-enabled Windows pods, install the tracer and [configure it manually over TCP or the host IP][10], or use [Kubernetes Service-based communication][11]. |

## Data collected

On Windows nodes, the Agent reports a subset of Kubernetes and container metrics. For the full list of Kubernetes metrics and generic container metrics, see [Kubernetes data collected][12] and [Container metrics][13]. The Agent reports the following metrics for Windows containers.

### Container metrics

- `container.cpu.limit`
- `container.cpu.system`
- `container.cpu.usage`
- `container.cpu.user`
- `container.io.read`
- `container.io.read.operations`
- `container.io.write`
- `container.io.write.operations`
- `container.memory.commit`
- `container.memory.commit.peak`
- `container.memory.limit`
- `container.memory.usage`
- `container.memory.working_set`
- `container.net.rcvd`
- `container.net.sent`
- `container.uptime`

### Kubelet metrics

- `kubernetes.apiserver.certificate.expiration.count`
- `kubernetes.apiserver.certificate.expiration.sum`
- `kubernetes.containers.restarts`
- `kubernetes.containers.running`
- `kubernetes.cpu.requests`
- `kubernetes.ephemeral_storage.usage`
- `kubernetes.filesystem.usage`
- `kubernetes.filesystem.usage_pct`
- `kubernetes.go_goroutines`
- `kubernetes.go_threads`
- `kubernetes.kubelet.check`
- `kubernetes.kubelet.check.device-plugin`
- `kubernetes.kubelet.check.log`
- `kubernetes.kubelet.check.ping`
- `kubernetes.kubelet.check.syncloop`
- `kubernetes.kubelet.container.log_filesystem.used_bytes`
- `kubernetes.kubelet.containers_per_pod.count`
- `kubernetes.kubelet.containers_per_pod.sum`
- `kubernetes.kubelet.cpu_manager.pinning_errors_total`
- `kubernetes.kubelet.cpu_manager.pinning_requests_total`
- `kubernetes.kubelet.pleg.discard_events`
- `kubernetes.kubelet.pleg.last_seen`
- `kubernetes.kubelet.pleg.relist_duration.count`
- `kubernetes.kubelet.pleg.relist_duration.sum`
- `kubernetes.kubelet.pleg.relist_interval.count`
- `kubernetes.kubelet.pleg.relist_interval.sum`
- `kubernetes.kubelet.pod.start.duration.count`
- `kubernetes.kubelet.pod.start.duration.sum`
- `kubernetes.kubelet.pod.worker.duration.count`
- `kubernetes.kubelet.pod.worker.duration.sum`
- `kubernetes.kubelet.pod.worker.start.duration.count`
- `kubernetes.kubelet.pod.worker.start.duration.sum`
- `kubernetes.kubelet.runtime.errors`
- `kubernetes.kubelet.runtime.operations`
- `kubernetes.kubelet.runtime.operations.duration.count`
- `kubernetes.kubelet.runtime.operations.duration.sum`
- `kubernetes.liveness_probe.failure.total`
- `kubernetes.liveness_probe.success.total`
- `kubernetes.memory.limits`
- `kubernetes.memory.requests`
- `kubernetes.memory.working_set`
- `kubernetes.node.filesystem.usage`
- `kubernetes.node.filesystem.usage_pct`
- `kubernetes.node.image.filesystem.usage`
- `kubernetes.node.image.filesystem.usage_pct`
- `kubernetes.pod.scheduled_time_to_ready`
- `kubernetes.pod.scheduled_time_to_running`
- `kubernetes.pods.expired`
- `kubernetes.pods.running`
- `kubernetes.readiness_probe.failure.total`
- `kubernetes.readiness_probe.success.total`
- `kubernetes.rest.client.latency.count`
- `kubernetes.rest.client.latency.sum`
- `kubernetes.rest.client.requests`
- `kubernetes.slis.kubernetes_healthcheck`
- `kubernetes.slis.kubernetes_healthchecks_total`
- `kubernetes.startup_probe.failure.total`
- `kubernetes.startup_probe.success.total`

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /containers/kubernetes/installation
[2]: /containers/datadog_operator
[3]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[4]: https://helm.sh
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: /containers/guide/kubernetes-cluster-name-detection
[7]: /getting_started/site
[9]: https://app.datadoghq.com/containers
[10]: /containers/kubernetes/apm/?tab=tcp#configure-your-application-pods-to-submit-traces-to-datadog-agent
[11]: /tracing/guide/setting_up_apm_with_kubernetes_service/
[12]: /containers/kubernetes/data_collected/
[13]: /integrations/container/#data-collected
