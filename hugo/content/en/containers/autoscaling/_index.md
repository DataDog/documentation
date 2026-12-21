---
title: Kubernetes Autoscaling
description: Automatically scale Kubernetes workloads using Datadog metrics and intelligent scaling recommendations
aliases:
- /containers/monitoring/autoscaling
further_reading:
- link: "/containers/autoscaling/manifest/"
  tag: "Documentation"
  text: "DatadogPodAutoscaler manifest reference"
- link: "/infrastructure/containers/kubernetes_resource_utilization"
  tag: "Documentation"
  text: "Kubernetes Resource Utilization"
- link: "/account_management/rbac/permissions"
  tag: "Documentation"
  text: "Datadog Role Permissions"
- link: "/agent/remote_config/"
  tag: "Documentation"
  text: "Remote Configuration"
- link: "https://www.datadoghq.com/blog/autoscaling-custom-metrics"
  tag: "Blog"
  text: "Scaling Kubernetes workloads on custom metrics"
- link: https://www.datadoghq.com/blog/kubernetes-custom-query-autoscaling
  tag: Blog
  text: Optimize Kubernetes workloads with Custom Query Scaling
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: Blog
  text: Centralize and govern your OpenTelemetry pipeline with the DDOT gateway
- link: "https://www.datadoghq.com/blog/datadog-kubernetes-autoscaling/"
  tag: "Blog"
  text: "Rightsize workloads and reduce costs with Datadog Kubernetes Autoscaling"
- link: "https://www.datadoghq.com/blog/deploy-kubernetes-autoscaling-at-scale/"
  tag: "Blog"
  text: "Deploy Datadog Kubernetes Autoscaling at scale"
- link: "https://www.datadoghq.com/blog/how-we-saved-with-kubernetes-autoscaling/"
  tag: "Blog"
  text: "How we saved over $3 million in idle compute costs with Datadog Kubernetes Autoscaling"
- link: "https://www.datadoghq.com/blog/vertical-rightsizing/"
  tag: "Blog"
  text: "Add vertical rightsizing to HPA-scaled Kubernetes workloads"
- link: "https://www.datadoghq.com/architecture/kubernetes-workload-autoscaling-with-datadog/"
  tag: "Architecture Center"
  text: "Kubernetes workload autoscaling with Datadog"
---

Datadog Kubernetes Autoscaling continuously monitors your Kubernetes resources to provide scaling recommendations and multidimensional autoscaling of your Kubernetes workloads. You can deploy autoscaling from the Datadog UI, with a `DatadogPodAutoscaler` custom resource, or by labeling workloads with a cluster profile.

This page covers workload autoscaling. To scale the nodes in a cluster, see [Kubernetes Cluster Autoscaling][21].

## How it works

1. The Datadog Agents in your cluster collect real-time utilization metrics and Kubernetes events for your workloads.
2. Datadog analyzes current and historical usage to produce scaling recommendations for each workload.
3. Datadog delivers the recommendations to the Datadog Cluster Agent through [Remote Configuration][1].
4. The Cluster Agent acts as the controller for `DatadogPodAutoscaler` resources. For each workload with a `DatadogPodAutoscaler`, it applies the recommendations: it changes replica counts directly, and it updates CPU and memory requests and limits through the [Admission Controller][19] or by resizing running pods in place.

### Key concepts

`DatadogPodAutoscaler`
: A custom resource that defines autoscaling behavior for one workload. Each autoscaled workload has exactly one `DatadogPodAutoscaler`. For every field, see the [manifest reference][15].

Recommendations and live autoscaling
: Datadog produces recommendations for your workloads whether or not you autoscale them. A `DatadogPodAutoscaler` in `Apply` mode applies the recommendations continuously. In `Preview` mode, the recommendations are visible in Datadog and in the resource's `.status`, but nothing changes in the cluster.

Scaling modes
: A `DatadogPodAutoscaler` can scale a workload horizontally (changing the replica count), vertically (changing container CPU and memory), or both. When it scales in both dimensions, it is _multidimensional_. See [Choose a scaling mode](#choose-a-scaling-mode).

Ownership
: The `spec.owner` field records where a `DatadogPodAutoscaler` is managed. Datadog sets `Remote` on resources that you deploy from the Datadog UI; those resources are managed from Datadog. Resources that you author yourself use `Local`, which makes your manifest the source of truth. See [Ownership](#ownership).

Cluster profiles
: A cluster-scoped template that creates and manages a `DatadogPodAutoscaler` for every workload or namespace that carries a matching label. See [Cluster profiles](#cluster-profiles).

Local fallback
: If the Cluster Agent stops receiving recommendations from Datadog, it can compute horizontal recommendations inside the cluster from Agent-collected metrics. See [Local fallback](#local-fallback).

### Supported workloads

| Workload kind | `apiVersion` | Supported |
|---|---|---|
| `Deployment` | `apps/v1` | Yes |
| `Rollout` (Argo Rollouts) | `argoproj.io/v1alpha1` | Yes (Agent 7.71+) |
| `StatefulSet` | `apps/v1` | No |

Each cluster can have a maximum of 1000 workloads optimized with Datadog Kubernetes Autoscaling. Datadog Kubernetes Autoscaling is compatible with all of Datadog's [supported Kubernetes distributions][5].

### Compatibility with HPA and VPA

Datadog Kubernetes Autoscaling replaces the Horizontal Pod Autoscaler (HPA) and Vertical Pod Autoscaler (VPA). Do not let an HPA or VPA and a `DatadogPodAutoscaler` in `Apply` mode act on the same workload. Datadog identifies workloads that have an HPA or VPA in the Autoscaling pages. To move a workload from an HPA or VPA to Datadog, see [Migrate from HPA or VPA](#migrate-from-hpa-or-vpa).

## Requirements

- [Remote Configuration][1] enabled at the organization level and on the Agents in your target cluster. See [Enabling Remote Configuration][2].
- The [Kubernetes State Core][9] integration enabled. Scaling recommendations depend on it.
- [Helm][3] or the [Datadog Operator][22] (v1.16.0+, with the [`kubectl` CLI][4]) to update the Datadog Agent.
- The following Datadog user permissions:
   - Org Management (required for Remote Configuration)
   - API Keys Write (required for Remote Configuration)
   - Workload Scaling Write
   - Autoscaling Manage
- (Recommended) Linux kernel v5.19+ and cgroup v2.
- The Datadog Agent version that supports the features you use. Datadog recommends the latest Agent version.

   | Feature | Minimum Agent version |
   |---------|----------------------|
   | In-app workload scaling recommendations | 7.50+ |
   | Live workload scaling | 7.66.1+ |
   | Argo Rollout recommendations and autoscaling | 7.71+ |
   | [Cluster autoscaling][21] (Limited Availability) | 7.75+ |
   | In-place vertical pod resize (opt-in) | 7.78+ |
   | CPU rightsizing in multidimensional mode (`controlledResources`) | 7.78+ |
   | Cluster profile activation, workload label | 7.78+ |
   | Cluster profile activation, namespace label | 7.79+ |
   | Cluster profile activation, Argo Rollout workloads | 7.80+ |
   | OOM Kill check reports with `orchestrator` cardinality by default | 7.86+ |

<div class="alert alert-warning">Do not exclude the containers of an autoscaled workload from Agent collection. Datadog can only rightsize containers that the Agent collects metrics for. For how inclusion and exclusion rules work, see <a href="/containers/guide/container-discovery-management/">Container Discovery Management</a>.</div>

## Setup

### Enable workload autoscaling

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Confirm that you are using Datadog Operator v1.16.0+. To upgrade the Datadog Operator:

   ```shell
   helm upgrade datadog-operator datadog/datadog-operator
   ```

2. Add the following to your `datadog-agent.yaml` configuration file:

   ```yaml
   spec:
     global:
       checksTagCardinality: orchestrator
       #(...)
     features:
       autoscaling:
         workload:
           enabled: true
       eventCollection:
         unbundleEvents: true
       oomKill:
         enabled: true
   ```

3. The [Admission Controller][1] is enabled by default with the Datadog Operator. If you disabled it, re-enable it by adding the following highlighted lines to `datadog-agent.yaml`:

   {{< highlight yaml "hl_lines=4-5" >}}
#(...)
spec:
  features:
    admissionController:
      enabled: true
#(...)
{{< /highlight >}}

4. {{% k8s-operator-redeploy %}}

[1]: /containers/cluster_agent/admission_controller/

{{% /tab %}}
{{% tab "Helm" %}}

1. Confirm that you are using Agent and Cluster Agent v7.66.1+. Add the following to your `datadog-values.yaml` configuration file:

   ```yaml
   datadog:
     #(...)
     autoscaling:
       workload:
         enabled: true
     kubernetesEvents:
       unbundleEvents: true
     tagCardinality: orchestrator
     systemProbe:
       enableOOMKill: true
   ```

2. The [Admission Controller][1] is enabled by default in the Datadog Helm chart. If you disabled it, re-enable it by adding the following highlighted lines to `datadog-values.yaml`:

   {{< highlight yaml "hl_lines=3-4" >}}
#(...)
clusterAgent:
  admissionController:
    enabled: true
#(...)
{{< /highlight >}}

3. Update your Helm repositories:

   ```shell
   helm repo update
   ```

4. {{% k8s-helm-redeploy %}}

[1]: /containers/cluster_agent/admission_controller/

{{% /tab %}}
{{< /tabs >}}

The settings in the configuration above do the following:

| Setting | Required | Purpose |
|---|---|---|
| Workload autoscaling `enabled` | Yes | Turns on the `DatadogPodAutoscaler` controller in the Cluster Agent. |
| Admission Controller | For vertical scaling | Applies vertical recommendations to new pods through a mutating webhook. If it is disabled, horizontal scaling continues to work, but vertical scaling has no effect. |
| OOM Kill check | Recommended | Reports out-of-memory kills per pod so that Datadog can increase memory limits after an OOM Kill. See [OOM Kill handling](#oom-kill-handling). |
| Tag cardinality `orchestrator` | Recommended on Agent versions earlier than 7.86 | Lets the OOM Kill check attribute events to pods. Agent 7.86+ uses this cardinality for the OOM Kill check by default. |
| Unbundled events | Recommended | Reports Kubernetes events for your pods and autoscalers individually instead of bundling similar events. The Autoscaling pages use these events to show scaling activity next to usage. |

### Enable in-place vertical scaling (optional)

By default, a vertical change requires a pod rollout: the pod template is updated, Kubernetes recreates the pods, and the new resources take effect as the pods are admitted. For slow-starting or latency-sensitive services, this is a meaningful disruption.

With in-place vertical scaling, the Cluster Agent updates container resources on running pods through the Kubernetes [pod resize subresource][16], so most resizes happen without a restart. Requirements:

- Kubernetes 1.33+, where the `InPlacePodVerticalScaling` feature gate is enabled by default.
- Datadog Cluster Agent 7.78+.

Enable the feature on the Cluster Agent. This also grants the Cluster Agent the permissions it needs to resize and, where necessary, evict pods.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    autoscaling:
      workload:
        enabled: true
        inPlaceVerticalScaling:
          enabled: true
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
datadog:
  autoscaling:
    workload:
      enabled: true
      inPlaceVerticalScaling:
        enabled: true
```

{{% /tab %}}
{{< /tabs >}}

For how resizes behave after you enable the feature, see [In-place resizing](#in-place-resizing).

### Enable local fallback (optional)

To let the Cluster Agent compute horizontal recommendations in the cluster when recommendations from Datadog are unavailable, set the `DD_AUTOSCALING_FAILOVER_ENABLED` environment variable to `true` on both the Cluster Agent and the node Agents.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  override:
    clusterAgent:
      env:
        - name: DD_AUTOSCALING_FAILOVER_ENABLED
          value: "true"
    nodeAgent:
      env:
        - name: DD_AUTOSCALING_FAILOVER_ENABLED
          value: "true"
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
datadog:
  env:
    - name: DD_AUTOSCALING_FAILOVER_ENABLED
      value: "true"
clusterAgent:
  env:
    - name: DD_AUTOSCALING_FAILOVER_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

To configure fallback behavior for a workload, see [Local fallback](#local-fallback).

## Find workloads to optimize

The [Autoscaling Summary page][6] shows the total Kubernetes resource savings opportunities across your organization. Filter it down to key clusters and namespaces.

The [Cluster Scaling view][7] shows total idle CPU, total idle memory, and costs for each cluster. Click a cluster to see its workloads sorted by estimated savings.

If you own an application or service, filter by your team or service name in the [Workload Scaling list view][8].

From any of these views, click {{< ui >}}Optimize{{< /ui >}} on a workload to see its scaling recommendation, then [enable autoscaling for the workload](#enable-autoscaling-for-a-workload).

### Idle cost and savings estimates

{{< tabs >}}
{{% tab "With Cloud Cost Management" %}}
If [Cloud Cost Management][1] is enabled in your organization, Datadog Kubernetes Autoscaling shows idle cost and savings estimates based on the billed cost of the underlying monitored instances.

See the Cloud Cost Management setup instructions for [AWS][2], [Azure][3], or [Google Cloud][4].

Cloud Cost Management is not required. All of Datadog's workload recommendations and autoscaling decisions work without it.

[1]: /cloud_cost_management
[2]: /cloud_cost_management/aws
[3]: /cloud_cost_management/azure
[4]: /cloud_cost_management/google_cloud
{{% /tab %}}

{{% tab "Default" %}}
If Cloud Cost Management is **not** enabled, Datadog Kubernetes Autoscaling shows idle cost and savings estimates using the following formulas and fixed values:

**Cluster idle**:
```
  (cpu_capacity - max(cpu_usage, cpu_requests)) * core_rate_per_hour
+ (mem_capacity - max(mem_usage, mem_requests)) * memory_rate_per_hour
```

**Workload idle**:
```
  (max(cpu_usage, cpu_requests) - cpu_usage) * core_rate_per_hour
+ (max(mem_usage, mem_requests) - mem_usage) * memory_rate_per_hour
```

**Fixed values**:
- `core_rate_per_hour` = $0.0295 per CPU core hour
- `memory_rate_per_hour` = $0.0053 per memory GB hour

_Fixed cost values are subject to refinement over time._
{{% /tab %}}
{{< /tabs >}}

## Enable autoscaling for a workload

Before you enable autoscaling, inspect the workload's {{< ui >}}Scaling Recommendation{{< /ui >}}. Click {{< ui >}}Configure Recommendation{{< /ui >}} to add constraints or adjust target utilization levels.

Choose the path that matches how you deploy workloads:

| Path | Best for | Where you start | Ongoing management |
|------|----------|-----------------|--------------------|
| [Datadog UI](#from-the-datadog-ui) | Getting started, iterating on settings with visual feedback, or letting application teams choose their own scaling settings | [Setup page][11] in Datadog | Datadog UI |
| [`DatadogPodAutoscaler` manifest](#with-a-datadogpodautoscaler-manifest) | Teams that ship Kubernetes manifests with `kubectl`, Helm, Argo CD, Terraform, or other GitOps tools | YAML applied through your existing tooling | Edit the manifest and reapply it |
| [Cluster profile label](#cluster-profiles) | Activating autoscaling across many workloads or namespaces with one shared policy | The `autoscaling.datadoghq.com/profile` label on a workload or namespace | Edit the profile, or move workloads between profiles by changing the label |

### From the Datadog UI

The [Setup page][11] walks you through five steps: select a cluster, verify Agent and permission requirements, choose an install method, pick a scaling template, and deploy. The templates are:

| Template | CPU target | Min replicas | Behavior | Best for |
|---|---|---|---|---|
| Optimize cost | 85% | 1 | Aggressive scale-down | Stateless, cost-sensitive workloads |
| Optimize balance | 70% | 2 | Fast scale-up, conservative scale-down | Most stateless workloads |
| Optimize performance | 60% | 3 | Fast scale-up, slow scale-down | Critical services |
| Customize | - | - | Start from any template and tune the CPU target, replicas, and stabilization windows | Workloads with specific requirements |

You can also select multiple workloads on the Setup page to onboard them in batches. Deploying from the UI requires the `Workload Scaling Write` and `Autoscaling Manage` permissions.

### With a DatadogPodAutoscaler manifest

Define a `DatadogPodAutoscaler` that targets your workload, and apply it with the tooling you already use to ship Kubernetes manifests. The manifest is the same regardless of delivery mechanism.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
  name: <WORKLOAD_NAME>
  namespace: <NAMESPACE>
spec:
  owner: Local
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: <WORKLOAD_NAME>
  applyPolicy:
    mode: Apply
  constraints:
    minReplicas: 2
    maxReplicas: 100
  objectives:
    - type: PodResource
      podResource:
        name: cpu
        value:
          type: Utilization
          utilization: 70
```

To get a manifest that matches a workload's recommendation, configure the workload in Datadog and click {{< ui >}}Export Recommendation{{< /ui >}}. For ready-to-edit starting points, see [Example configurations](#example-configurations). To tune scaling behavior, see [Configure scaling behavior](#configure-scaling-behavior).

For tool-specific guides, see:

- [Manage DatadogPodAutoscaler with ArgoCD][12]
- [Manage DatadogPodAutoscaler with Terraform][13]

#### Ownership

Set `spec.owner: Local` on every `DatadogPodAutoscaler` you author. Do not set `owner: Remote` yourself. Datadog sets `Remote` on resources that you deploy from the Datadog UI, and expects to manage those resources from Datadog. A manually authored resource marked `Remote` has two sources of truth, which causes unexpected changes to its configuration.

### Cluster profiles

A `DatadogPodAutoscalerClusterProfile` is a cluster-scoped resource that holds a `DatadogPodAutoscaler` template. The Cluster Agent watches `Deployment` and Argo `Rollout` resources, and the namespaces that contain them, for the `autoscaling.datadoghq.com/profile` label. It creates a managed `DatadogPodAutoscaler` for every matching workload. One profile applies to many workloads; each workload still maps to one `DatadogPodAutoscaler`.

Older Cluster Agents ignore the profile label. See [Requirements](#requirements) for the minimum version of each activation method.

#### Built-in profiles

The Cluster Agent ships three built-in profiles and recreates them on startup, so you do not need to commit any YAML to use them. The names are reserved. Their settings match the templates of the same name in the [Datadog UI](#from-the-datadog-ui) and in [Example configurations](#example-configurations).

| Profile | CPU target | Min replicas |
|---|---|---|
| `datadog-optimize-cost` | 85% | 1 |
| `datadog-optimize-balance` | 70% | 2 |
| `datadog-optimize-performance` | 60% | 3 |

#### Activate a profile

To activate a profile on a single workload, add the label to the workload's `metadata.labels`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
  namespace: production
  labels:
    autoscaling.datadoghq.com/profile: datadog-optimize-balance
spec:
  # ...rest of the Deployment spec
```

For an Argo Rollout, put the same label on the `Rollout` resource itself.

To activate a profile on every supported workload in a namespace, label the namespace instead (Cluster Agent 7.79+):

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: production
  labels:
    autoscaling.datadoghq.com/profile: datadog-optimize-balance
```

#### Create a custom profile

Author a `DatadogPodAutoscalerClusterProfile` when no built-in profile matches your scaling policy. Profiles are cluster-scoped, so apply them without a `--namespace` flag, or place them in the cluster-level layer of your configuration repository.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscalerClusterProfile
metadata:
  name: balance-memory-floor
spec:
  template:
    applyPolicy:
      mode: Apply
      update:
        strategy: Auto
    constraints:
      minReplicas: 2
      containers:
        - name: "*"
          minAllowed:
            memory: 512Mi
    objectives:
      - type: PodResource
        podResource:
          name: cpu
          value:
            type: Utilization
            utilization: 70
```

Reference the custom profile from a workload or namespace with the same label:

```yaml
metadata:
  labels:
    autoscaling.datadoghq.com/profile: balance-memory-floor
```

The template accepts the same fields as a `DatadogPodAutoscaler` spec, except `targetRef` and `owner`, which the Cluster Agent sets for each matching workload.

#### Activation rules

Namespace-level activation and the `excluded` value require Cluster Agent 7.79+. Cluster Agent 7.78 reads only the workload-level label.

- **Workload labels take precedence over namespace labels.** If a namespace is labeled `autoscaling.datadoghq.com/profile=ns-profile` and a workload inside it is labeled `autoscaling.datadoghq.com/profile=workload-profile`, the workload uses `workload-profile`.
- **Opt out with `excluded`.** Set `autoscaling.datadoghq.com/profile: excluded` on a workload to exempt it when its namespace is labeled.

  ```yaml
  apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: payments-ledger
    namespace: production
    labels:
      autoscaling.datadoghq.com/profile: excluded
  ```

- **Unknown profile names are ignored silently.** If a workload or namespace references a profile that does not exist, the Cluster Agent does not create a `DatadogPodAutoscaler` and does not report an error. The assignment takes effect as soon as a profile with that name is created.
- **Changes apply automatically.** Adding, changing, or removing the label updates the managed `DatadogPodAutoscaler` within seconds.
- **Unsupported kinds need a manifest.** For workload kinds that profiles do not support, author a [`DatadogPodAutoscaler` manifest](#with-a-datadogpodautoscaler-manifest).

<div class="alert alert-info">For Argo Rollouts, install the Argo Rollouts CRD before you start the Cluster Agent. The Cluster Agent detects the CRD at startup; if you install it afterward, restart the Cluster Agent.</div>

### Migrate from HPA or VPA

1. Create a `DatadogPodAutoscaler` for the workload with `applyPolicy.mode: Preview`. The HPA or VPA keeps scaling the workload, and Datadog shows its recommendations without changing anything.
2. Compare Datadog's recommendations with the current behavior in the [Workload Scaling list view][8].
3. Delete the HPA or VPA.
4. Set `applyPolicy.mode: Apply` on the `DatadogPodAutoscaler`.

## Example configurations

The following examples are starting points for common scaling strategies. Adjust the values to match your workload. For every field, see the [manifest reference][15].

{{< tabs >}}
{{% tab "Optimize Cost" %}}

Use this configuration for a stateless, cost-sensitive workload where capacity should be removed fast when load drops. It combines a high CPU utilization target (85%), an aggressive scale-down rule, and a one-replica minimum.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                # Aggressive: allow 50% reduction every 2 minutes
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 300
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 190
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
        # Allow scaling down to 1 replica for maximum savings
        minReplicas: 1
    objectives:
        # High utilization target to maximize cost efficiency
        - type: PodResource
          podResource:
            name: cpu
            value:
                type: Utilization
                utilization: 85
```

{{% /tab %}}
{{% tab "Optimize Balance" %}}

Use this configuration when you want savings without trading off availability. It is a sensible default for most stateless workloads. It combines a moderate CPU utilization target (70%), a conservative scale-down rule, and a two-replica minimum, so capacity is added fast and removed slowly.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                # Conservative: allow only 20% reduction every 20 minutes
                - periodSeconds: 1200
                  type: Percent
                  value: 20
            stabilizationWindowSeconds: 600
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 130
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
        # Maintain at least 2 replicas for availability
        minReplicas: 2
    objectives:
        # Moderate utilization target balances cost and performance
        - type: PodResource
          podResource:
            name: cpu
            value:
                type: Utilization
                utilization: 70
```

{{% /tab %}}
{{% tab "Optimize Performance" %}}

Use this configuration for critical services where headroom matters more than savings. It combines a conservative CPU utilization target (60%), fast scale-up, slow scale-down, and a three-replica minimum.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                # Slow: allow only 10% reduction every 30 minutes
                - periodSeconds: 1800
                  type: Percent
                  value: 10
            stabilizationWindowSeconds: 900
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 70
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
        # Keep at least 3 replicas for availability
        minReplicas: 3
    objectives:
        # Conservative utilization target leaves headroom for spikes
        - type: PodResource
          podResource:
            name: cpu
            value:
                type: Utilization
                utilization: 60
```

{{% /tab %}}
{{% tab "Vertical CPU and Memory" %}}

Use this configuration when a workload can't be scaled horizontally, or when you want rightsizing without changing replica counts; for example, singleton services and leader-elected components. Without `objectives`, the autoscaler scales only vertically.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        # Vertical only: no objectives, so the replica count is not changed
        update:
            strategy: Auto
```

{{% /tab %}}
{{% tab "Horizontal Custom Query" %}}

Use this configuration when CPU and memory aren't the right scaling signal; for example, a queue worker that should scale on backlog depth, or an API service that should scale on request latency. The `objectives` block references a Datadog metric query and an `AbsoluteValue` target instead of a utilization percentage. Replace the example query with one that matches your workload.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                - periodSeconds: 1200
                  type: Percent
                  value: 20
            stabilizationWindowSeconds: 600
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 130
        # Custom queries support horizontal scaling only
        update:
            strategy: Disabled
    constraints:
        maxReplicas: 100
        minReplicas: 2
    objectives:
        - type: CustomQuery
          customQuery:
            # Replace with your own Datadog metric query
            request:
                formula: usage
                queries:
                    - name: usage
                      source: Metrics
                      metrics:
                        query: avg:redis.info.latency_ms{kube_cluster_name:<CLUSTER_NAME>,kube_namespace:<NAMESPACE>,kube_deployment:<WORKLOAD_NAME>}
            value:
                type: AbsoluteValue
                absoluteValue: 500M
            window: 5m0s
    fallback:
        horizontal:
            # Local fallback for a custom query requires a CPU or memory fallback objective.
            # Set enabled to true to use it.
            enabled: false
            # Direction can be ScaleUp, ScaleDown, or All
            direction: ScaleUp
            objectives:
                - type: PodResource
                  podResource:
                    name: cpu
                    value:
                        type: Utilization
                        utilization: 70
            triggers:
                staleRecommendationThresholdSeconds: 600
```

{{% /tab %}}
{{< /tabs >}}

## Configure scaling behavior

This section describes the most common ways to tune a `DatadogPodAutoscaler`. Field types, defaults, and allowed values are in the [manifest reference][15].

### Choose a scaling mode

The combination of `objectives` and `applyPolicy.update.strategy` determines how a `DatadogPodAutoscaler` scales:

| `objectives` | `applyPolicy.update.strategy` | Scaling mode |
|---|---|---|
| Set | `Disabled` | Horizontal only |
| Not set | `Auto` (default) or `TriggerRollout` | Vertical only |
| Set | `Auto` (default) or `TriggerRollout` | Multidimensional |

To stop scaling in only one horizontal direction, set the `strategy` of `applyPolicy.scaleUp` or `applyPolicy.scaleDown` to `Disabled`:

```yaml
spec:
  applyPolicy:
    scaleDown:
      strategy: Disabled     # never scale down
```

### Horizontal scaling

#### Choose an objective

A `DatadogPodAutoscaler` has exactly one horizontal objective:

| Objective type | Scales on | Use when |
|---|---|---|
| `PodResource` | CPU or memory utilization across all containers in the pod | The pod has a single container |
| `ContainerResource` | CPU or memory utilization of one named container | The pod has sidecars |
| `CustomQuery` | Any Datadog metric query | CPU and memory are not the right signal |

With sidecars present, pod-level utilization is diluted by the sidecars' requests, so a busy application container can appear idle. If the pod has any sidecar, scope the objective to the main container:

```yaml
spec:
  objectives:
    - type: ContainerResource
      containerResource:
        container: my-app
        name: cpu
        value:
          type: Utilization
          utilization: 65
```

`PodResource` and `ContainerResource` objectives accept a `Utilization` percentage or an `AbsoluteValue` (for example, `absoluteValue: "1.5"` cores per pod).

Custom queries support **horizontal scaling only**. You cannot combine a `CustomQuery` objective with vertical scaling, because Datadog cannot infer which resource an arbitrary query should act on. Besides `Metrics`, a query `source` can be `ApmMetrics`, with fields such as `service`, `resourceName`, `operationName`, and `stat`.

#### Control the rate of scaling

`applyPolicy.scaleUp` and `applyPolicy.scaleDown` control how fast the replica count can change:

- `rules` limit each change to a `Percent` or a count of `Pods` per `periodSeconds`.
- `stabilizationWindowSeconds` sets how long a recommendation must hold before it is applied, which prevents flapping.
- `strategy` selects which rule wins when several apply (`Max` or `Min`), or turns the direction off (`Disabled`).

`constraints.minReplicas` and `constraints.maxReplicas` bound the replica count.

#### Local fallback

Local fallback keeps horizontal scaling working if the Cluster Agent does not receive a recommendation from Datadog within `staleRecommendationThresholdSeconds` (100 to 3600, default 600). The Cluster Agent then computes recommendations from Agent-collected metrics. Local fallback requires [cluster-side setup](#enable-local-fallback-optional).

```yaml
spec:
  fallback:
    horizontal:
      enabled: true
      direction: ScaleUp          # default; use All to allow fallback scale-in as well
      triggers:
        staleRecommendationThresholdSeconds: 600
```

Fallback uses the regular `objectives` unless you set `fallback.horizontal.objectives`. A `CustomQuery` objective can't be computed in the cluster, so a workload that scales on a custom query needs a CPU or memory fallback objective, as in the [Horizontal Custom Query example](#example-configurations).

### Vertical scaling

#### Choose which resources are rightsized

`constraints.containers[].controlledResources` sets which resources receive vertical recommendations.

- In **vertical-only** mode, Datadog rightsizes CPU and memory by default.
- In **multidimensional** mode, Datadog rightsizes **memory only** by default, because the horizontal objective already responds to CPU. CPU requests and limits are left untouched, and the `VerticalAbleToRecommend` condition may show as `Unknown`. To rightsize CPU too, list it explicitly (Cluster Agent 7.78+):

```yaml
spec:
  constraints:
    containers:
      - name: "*"
        controlledResources: [cpu, memory]
```

#### Rightsize requests only

If you deliberately tuned limits (for burst headroom, a platform requirement, or a QoS guarantee), use `controlledValues: RequestsOnly` so that Datadog rightsizes only requests:

```yaml
spec:
  constraints:
    containers:
      - name: my-app
        controlledValues: RequestsOnly     # limits are not rightsized
```

Interactions to be aware of:

- On a container where the request equals the limit, lowering the request breaks the Guaranteed QoS class. If you need Guaranteed QoS, keep the default `RequestsAndLimits`.
- [Burstable mode](#remove-cpu-limits-with-burstable-mode) overrides `controlledValues` for CPU limits.
- [OOM Kill handling](#oom-kill-handling) still increases the memory limit, and the request with it if needed, because Kubernetes rejects a pod whose request exceeds its limit. `RequestsOnly` means "limits are not rightsized", not "limits are never modified".

#### Remove CPU limits with burstable mode

CPU limit recommendations come from sustained usage percentiles over several days. A short spike, such as JVM warm-up, barely moves those percentiles, so the recommended CPU limit can be low enough to throttle the application when it matters. Burstable mode **removes CPU limits** while still applying CPU _request_ recommendations:

```yaml
spec:
  options:
    burstable: true
```

| | Before | After |
|---|---|---|
| CPU request | `1` | `400m` (recommendation) |
| CPU limit | `2` | **removed** |
| Memory request | `500Mi` | `450Mi` (recommendation) |
| Memory limit | `2Gi` | `2Gi`, preserved |

Before you enable it:

- Pods with Guaranteed QoS become Burstable QoS, which changes their eviction priority under node pressure.
- Without a CPU limit, a container can consume available node CPU. Kernel CPU shares still apply.
- Removing a limit requires a pod rollout, even with [in-place resizing](#in-place-resizing) enabled.

#### Set per-container bounds

`minAllowed` and `maxAllowed` bound the requests that Datadog can recommend. Use them for latency-sensitive workloads, and when you increase the [OOM bump ratio](#oom-kill-handling):

```yaml
spec:
  constraints:
    containers:
      - name: api
        minAllowed:
          cpu: "1"
          memory: 1Gi
        maxAllowed:
          cpu: "4"
          memory: 5Gi
```

#### Exclude a container

To exclude a container from vertical recommendations, set `enabled: false` on its entry. A common pattern is to rightsize every container except a known sidecar:

```yaml
spec:
  constraints:
    containers:
      - name: "*"
        controlledResources: [cpu, memory]
      - name: istio-proxy
        enabled: false          # this container's resources are never modified
```

The `"*"` entry applies only to containers that do **not** have a named entry. A named entry is **not merged** with the wildcard. In the example above, `istio-proxy` is governed only by `enabled: false`. If you add a named entry only to set a bound, repeat any wildcard settings you still want for that container.

`enabled: false` affects vertical scaling only. To keep a sidecar out of horizontal decisions, use a [`ContainerResource` objective](#choose-an-objective).

#### Sidecars

- **Ordinary sidecars** (in `spec.containers`) behave like any other container: you can bound, exclude, or target them.
- **Native sidecars** (in `spec.initContainers` with `restartPolicy: Always`, Kubernetes 1.29+) are fully supported. Reference them in `constraints.containers[]` by name; there is no separate `initContainers` block, and a `"*"` entry covers them. Ordinary init containers, which run to completion before the application starts, are not managed.
- **Injected sidecars**, such as Istio's, are added by a mutating admission webhook and never appear in the workload manifest. Datadog still manages them, because it reads the container list from running pods.

Cost and savings figures can under-count native sidecars, because their requests are reported separately. This affects the cost display only; recommendations are unaffected.

#### In-place resizing

With [in-place vertical scaling enabled](#enable-in-place-vertical-scaling-optional) and `applyPolicy.update.strategy: Auto` (the default), the Cluster Agent resizes pods in place wherever the cluster supports it and falls back to a rollout otherwise. To always apply vertical changes with a rollout, set `applyPolicy.update.strategy: TriggerRollout`.

A resize takes effect on the running container without restarting the application process. Applications that read their CPU or memory requests and limits only at startup do not see the new values until they restart, and environment variables populated from resource fields through the [downward API][17] are not refreshed. Keep this in mind for workloads that size thread pools, heaps, or caches from their resources.

Behavior and limitations:

- **`resizePolicy` stays under your control.** Datadog never sets or overrides the container-level `resizePolicy`. When it is unset, Kubernetes defaults to `NotRequired` for CPU and memory, which resizes without a restart. Set `RestartContainer` per resource on containers that cannot absorb a live change.
- **[Kubernetes limitations][18] apply.** Only CPU and memory can be resized, the QoS class cannot change, requests and limits can be changed but not removed, and Windows pods and pods under static CPU or memory manager policies are excluded.
- **Stalled resizes escalate.** If a resize cannot be completed or remains pending, the pod is evicted through the Kubernetes Eviction API, which respects PodDisruptionBudgets. If evictions stay blocked, the Cluster Agent falls back to a rollout.

Two fields control how long the Cluster Agent waits at each step. Both accept 1 to 3600 seconds; when unset, built-in defaults apply.

```yaml
spec:
  applyPolicy:
    update:
      strategy: Auto
      resizePendingPeriod: 600      # wait before evicting a pod whose resize is pending
      rolloutFallbackDelay: 900     # wait before falling back to a rollout when evictions are blocked
```

- Increase `resizePendingPeriod` where eviction is expensive (long warm-up, large caches, slow drain).
- Increase `rolloutFallbackDelay` on workloads with a tight PodDisruptionBudget.
- Lower either where restarts are cheap and you want recommendations to take effect faster.

#### OOM Kill handling

When an out-of-memory kill (OOM Kill) occurs in a pod managed by vertical autoscaling, Datadog increases the container's memory limit by 20%, relative to the limit in force at the time. The change is applied with a rollout or [in-place resize](#in-place-resizing), and repeated after each later OOM Kill until the workload stabilizes.

To change the ratio, set `options.outOfMemory.bumpUpRatio`. Quote the value; it is a Kubernetes quantity, not a floating-point number.

```yaml
spec:
  options:
    outOfMemory:
      bumpUpRatio: "1.5"      # 1.2 = +20% (default), 1.5 = +50%
```

Increase the ratio for workloads whose memory can peak sharply above previous peaks, so the limit reaches a safe value in fewer steps. When you increase it, also set a `minAllowed` memory floor so that the limit cannot fall back below a safe value between recommendation cycles.

For the most reliable detection, enable the [OOM Kill][20] check as shown in [Setup](#setup). Without it, the Agent must observe the container in its terminated state, and Kubernetes may restart the container before the Agent sees it.

## Manage autoscaled workloads

### Check autoscaler status

List the autoscalers in a namespace:

```shell
kubectl get datadogpodautoscalers -n <NAMESPACE>
```

The output shows each autoscaler's apply mode, whether it is active or in error, its desired replica count and when that recommendation was generated, whether it is able to scale, and its last scaling action. For details, including status conditions such as `VerticalAbleToRecommend`, run `kubectl describe datadogpodautoscaler <NAME> -n <NAMESPACE>`.

In Datadog, the [Workload Scaling list view][8] shows each workload's recommendation, last applied action, and any errors.

### Pause autoscaling

Set `applyPolicy.mode: Preview` to stop applying recommendations without deleting the resource. Recommendations stay visible in Datadog and in `.status`. Use Preview as a temporary stop switch: if a horizontal configuration is invalid, vertical rightsizing continues to run, and Preview freezes both while you correct it.

To stop only vertical changes, set `applyPolicy.update.strategy: Disabled`.

### Change scaling settings

Edit the `DatadogPodAutoscaler` spec (CPU target, replica bounds, scale-up and scale-down rules) and reapply it, or pick a different template in the [Workload Scaling list view][8] for autoscalers deployed from Datadog. For workloads managed by a cluster profile, edit the profile or change the workload's label. Changes take effect on the next reconcile.

### Tag autoscaler telemetry

To add tags to the autoscaling telemetry that the Cluster Agent emits for an autoscaler, annotate the `DatadogPodAutoscaler`:

```yaml
metadata:
  annotations:
    ad.datadoghq.com/tags: '{"team": "my-team", "tier": "critical"}'
```

For the list of metrics, see the [Datadog Cluster Agent integration][23].

### Remove autoscaling

Delete the `DatadogPodAutoscaler` resource, or remove the profile label from the workload. Existing pod resources keep their last applied values until the next rollout, when the workload reverts to its own pod template.

## Troubleshooting

CPU is not rightsized
: In multidimensional mode, Datadog rightsizes memory only by default. Add `cpu` to `controlledResources`. See [Choose which resources are rightsized](#choose-which-resources-are-rightsized).

Vertical recommendations are not applied
: Check that the Admission Controller is enabled, that `applyPolicy.update.strategy` is not `Disabled`, and that `applyPolicy.mode` is `Apply`.

A container is not rightsized
: Check that the container is not excluded from Agent collection, and that its `constraints.containers[]` entry does not set `enabled: false` or an empty `controlledResources` list.

A profile label has no effect
: Check that the profile name exists (unknown names are ignored silently), that your Cluster Agent version supports the activation method, and that the workload kind is supported. For Argo Rollouts, restart the Cluster Agent if you installed the Argo Rollouts CRD after it started.

A resize still restarts pods
: Burstable mode and changes to a pod's QoS class require a rollout. Containers with `resizePolicy: RestartContainer` restart on resize.

## How recommendations are calculated

Datadog computes vertical recommendations for CPU and memory from container usage over the last 8 days. The method for each resource depends on whether the resource's request equals its limit, mirroring the [Kubernetes Quality of Service (QoS) class][14] concept. CPU and memory are evaluated independently: a workload can use the Burstable method for CPU and the Guaranteed method for memory.

### Memory recommendations

**Burstable** (memory request is lower than memory limit):

| | How it's computed |
|---|---|
| **Request recommendation** | **p95** of memory usage over the last 8 days, with decaying weights so that recent usage counts more, plus a **10% safety margin**. |
| **Limit recommendation** | **Maximum peak** memory usage over the last 8 days, plus a **5% safety margin**. |

**Guaranteed** (memory request equals memory limit):

| | How it's computed |
|---|---|
| **Request and limit recommendation** | **Maximum peak** memory usage over the last 8 days, plus a **5% safety margin**. |

Peak memory tracking includes the highest usage recorded by any container that existed within the 8-day window, even if the container started before the window. For example, a startup peak is still counted. [OOM Kill handling](#oom-kill-handling) applies on top of these recommendations.

### CPU recommendations

**Burstable** (CPU request is lower than CPU limit):

| | How it's computed |
|---|---|
| **Request recommendation** | **p90** of CPU usage relative to the current request over the last 8 days, with decaying weights so that recent usage counts more, plus a **10% safety margin**. |
| **Limit recommendation** | **p95** of CPU usage relative to the current request over the last 8 days, plus a **5% safety margin**. If the request recommendation exceeds the limit recommendation, the request value is used for both. |

**Guaranteed** (CPU request equals CPU limit):

| | How it's computed |
|---|---|
| **Request and limit recommendation** | **p95** of CPU usage relative to the current request over the last 8 days, plus a **5% safety margin**. |

### Design principles

- **8-day lookback window**: captures weekly traffic patterns while staying responsive to change.
- **Decaying weights**: Burstable-class request recommendations adapt faster to recent usage shifts.
- **Safety margins**: every recommendation includes a 5 to 10% buffer above observed usage.
- **Guaranteed-class preservation**: when a resource's request equals its limit, Datadog uses the limit-level computation for both, so recommendations do not introduce a gap between request and limit.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/remote_config
[2]: /agent/remote_config/?tab=configurationyamlfile#enable-remote-configuration
[3]: https://helm.sh/
[4]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[5]: /containers/kubernetes/distributions
[6]: https://app.datadoghq.com/orchestration/scaling/summary
[7]: https://app.datadoghq.com/orchestration/scaling/cluster
[8]: https://app.datadoghq.com/orchestration/scaling/workload
[9]: /integrations/kubernetes_state_core/
[11]: https://app.datadoghq.com/orchestration/scaling/setup
[12]: /containers/guide/manage-datadogpodautoscaler-with-argocd/
[13]: /containers/guide/manage-datdadogpodautoscaler-with-terraform/
[14]: https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/
[15]: /containers/autoscaling/manifest/
[16]: https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/
[17]: https://kubernetes.io/docs/tasks/inject-data-application/environment-variable-expose-pod-information/
[18]: https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/#limitations
[19]: /containers/cluster_agent/admission_controller/
[20]: /integrations/oom_kill
[21]: /containers/autoscaling/cluster/
[22]: /containers/datadog_operator/
[23]: /integrations/datadog-cluster-agent/#metrics
