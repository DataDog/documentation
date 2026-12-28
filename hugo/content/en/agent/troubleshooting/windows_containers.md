---
title: Windows Containers Issues
further_reading:
- link: "/containers/docker/?tab=windows"
  tag: "Documentation"
  text: Docker Agent
- link: "/containers/kubernetes/"
  tag: "Documentation"
  text: Kubernetes Agent
- link: "/agent/troubleshooting/"
  tag: "Documentation"
  text: "Agent Troubleshooting"
- link: "/containers/guide/kubernetes-windows-deployments"
  tag: Documentation
  text: Install the Datadog Agent on Kubernetes with Windows Nodes
---

This page describes known and open issues for Containerized Windows Applications Monitoring. For initial setup on mixed-node Kubernetes clusters, see [Install the Datadog Agent on Kubernetes with Windows nodes][1].

## Common issues

Containerized Windows Applications Monitoring requires Datadog Agent 7.19+.

The supported OS versions are:
- Windows Server 2019 (LTSC / 1809)
- Windows Server 2019 1909 (until Agent 7.39, no longer supported by Microsoft)
- Windows Server 2019 2004 or 20H1 (until Agent 7.39, no longer supported by Microsoft)
- Windows Server 2019 20H2 (Agent 7.33 to 7.39, no longer supported by Microsoft)
- Windows Server 2022 LTSC (Agent >=7.34)

Hyper-V isolation mode is not supported.

Host metrics for disk, IO, and network are disabled. They are not supported by Windows Server, hence the Agent Checks are disabled by default.

## Docker issues

Live processes do not appear in containers (except for the Datadog Agent).

## Kubernetes issues

Live processes do not appear in containers (except for the Datadog Agent).

### Mixed clusters (Linux + Windows)

For the recommended way to deploy the Datadog Agent on mixed-node clusters, see [Install the Datadog Agent on Kubernetes with Windows Nodes][1]. This setup deploys one Cluster Agent Deployment for cluster-level monitoring and two DaemonSets: one for Linux nodes and one for Windows nodes. Each Agent pod monitors its own node. The DaemonSets use `nodeSelector` and `nodeAffinity` rules to schedule pods on the correct nodes.

If your nodes do not have the default `kubernetes.io/os: linux` and `kubernetes.io/os: windows` labels, the default DaemonSet setup fails. Add the matching label to each node.

### Limited configuration options for Windows deployments

<div class="alert alert-info">Deploying the Agent on Windows nodes with the <code>DatadogAgent</code> resource alone is not supported.</div>

Some features are not available on Windows Kubernetes nodes. For the list, see [Limited configuration options for Windows deployments][2].

### Limited metrics for Windows deployments

Because of platform limitations, Agent pods on Windows nodes report a subset of the standard metrics. For the list, see [Data collected][3].

### HostPort for APM or DogStatsD

`HostPort` is partially supported on Kubernetes, depending on the underlying OS version and CNI plugin.
Requirements to have `HostPort` working are the following:

* Windows Server version must be >= 1909
* CNI plugin must support `portMappings` capability

The following CNI plugins support this capability:

* Official `win-bridge` plugin (version >= 0.8.6) - used by GKE
* Azure CNI Plugin - used by AKS
* `vpc-bridge` plugin (Kubernetes 1.27.1 and later) - used by EKS

If your setup does not meet these requirements, APM and DogStatsD will only work when pod-to-pod networking is configured between the Tracer and the Agent. To set up pod-to-pod networking, use [Kubernetes Service-based communication][4].

### Kubelet check

Depending on your Kubernetes version, some Kubelet metrics might not be available (or Kubelet check might timeout).
For optimal experience, please use any of the following with Datadog Agent v7.19.2+:

* Kubelet v1.16.13+ (v1.16.11+ on GKE)
* Kubelet v1.17.9+ (v1.17.6+ on GKE)
* Kubelet v1.18.6+
* Kubelet v1.19+

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /containers/guide/kubernetes-windows-deployments
[2]: /containers/guide/kubernetes-windows-deployments#limited-configuration-options-for-windows-deployments
[3]: /containers/guide/kubernetes-windows-deployments#data-collected
[4]: /tracing/guide/setting_up_apm_with_kubernetes_service