---
title: DatadogPodAutoscaler manifest reference
description: Field reference for the DatadogPodAutoscaler custom resource.
further_reading:
- link: "/containers/autoscaling/"
  tag: "Documentation"
  text: "Kubernetes Autoscaling"
- link: "/containers/guide/manage-datadogpodautoscaler-with-argocd/"
  tag: "Documentation"
  text: "Manage DatadogPodAutoscaler with ArgoCD"
- link: "/containers/guide/manage-datdadogpodautoscaler-with-terraform/"
  tag: "Documentation"
  text: "Manage DatadogPodAutoscaler with Terraform"
- link: "https://www.datadoghq.com/blog/vertical-rightsizing/"
  tag: "Blog"
  text: "Add vertical rightsizing to HPA-scaled Kubernetes workloads"
---

The `DatadogPodAutoscaler` (DPA) custom resource defines autoscaling behavior for a single Kubernetes workload. This page lists every field in the resource. Examples use API version `datadoghq.com/v1alpha2`.

For setup, concepts, and task-based guidance (choosing a scaling mode, rightsizing CPU, excluding sidecars, burstable mode, OOM Kill handling, and more), see [Kubernetes Autoscaling][1]. To generate a manifest from a workload's recommendation, configure the workload in [Datadog][2] and click {{< ui >}}Export Recommendation{{< /ui >}}.

## Anatomy of a manifest

The following annotated skeleton shows the structure of a `DatadogPodAutoscaler`. `targetRef` and `owner` are required.

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
  name: my-app                      # conventionally the workload name
  namespace: my-namespace           # must match the target workload
  annotations:
    ad.datadoghq.com/tags: '{"team": "my-team"}'   # optional: tags on this DPA's telemetry
spec:
  owner: Local                      # required: always Local for manifests you author

  targetRef:                        # required: the workload to autoscale, one DPA per workload
    apiVersion: apps/v1
    kind: Deployment
    name: my-app

  applyPolicy:
    mode: Apply                     # Apply | Preview
    scaleUp:                        # horizontal, upward
      strategy: Max                 # Max | Min | Disabled
      stabilizationWindowSeconds: 600
      rules:
        - type: Percent             # Percent | Pods
          value: 50
          periodSeconds: 120
    scaleDown:                      # horizontal, downward
      strategy: Max
      stabilizationWindowSeconds: 600
      rules:
        - type: Percent
          value: 10
          periodSeconds: 1800
    update:                         # vertical
      strategy: Auto                # Auto | TriggerRollout | Disabled
      resizePendingPeriod: 600
      rolloutFallbackDelay: 900

  constraints:
    minReplicas: 3
    maxReplicas: 100
    containers:                     # per-container vertical configuration
      - name: "*"                   # "*" matches every container without its own entry
        enabled: true
        controlledResources: [cpu, memory]
        controlledValues: RequestsAndLimits   # RequestsAndLimits | RequestsOnly
        minAllowed:
          cpu: "500m"
          memory: 1Gi
        maxAllowed:
          cpu: "4"
          memory: 8Gi

  objectives:                       # horizontal objective, exactly one entry
    - type: ContainerResource       # PodResource | ContainerResource | CustomQuery
      containerResource:
        container: my-app
        name: cpu                   # cpu | memory
        value:
          type: Utilization         # Utilization | AbsoluteValue
          utilization: 65

  fallback:                         # in-cluster horizontal fallback
    horizontal:
      enabled: true
      direction: ScaleUp            # ScaleUp | ScaleDown | All
      triggers:
        staleRecommendationThresholdSeconds: 600

  options:
    burstable: false                # true = remove CPU limits, keep CPU request recommendations
    outOfMemory:
      bumpUpRatio: "1.2"            # memory limit multiplier after an OOM Kill
```

## `spec`

| Field | Type | Required | Description |
|---|---|---|---|
| `owner` | enum: `Local`, `Remote` | Yes | Where the DPA is managed. Set `Local` on every DPA you author. Datadog sets `Remote` on DPAs deployed from the Datadog UI; do not set it yourself. See [Ownership][3]. |
| `targetRef` | object | Yes | The workload to autoscale: `apiVersion`, `kind`, and `name`. Must be in the same namespace as the DPA. See [Supported workloads][4]. |
| `applyPolicy` | object | No | How and whether recommendations are applied. See [applyPolicy](#applypolicy). |
| `constraints` | object | No | Replica bounds and per-container vertical configuration. See [constraints](#constraints). |
| `objectives` | list | No | The horizontal objective. Exactly one entry. Omit it for vertical-only scaling. See [objectives](#objectives). |
| `fallback` | object | No | In-cluster horizontal fallback. See [fallback](#fallback). |
| `options` | object | No | Burstable mode and OOM Kill behavior. See [options](#options). |

For an Argo Rollout, point `targetRef` at the `Rollout` itself, not at a `ReplicaSet` it manages:

```yaml
spec:
  targetRef:
    apiVersion: argoproj.io/v1alpha1
    kind: Rollout
    name: my-app
```

## `applyPolicy`

| Field | Type | Default | Description |
|---|---|---|---|
| `mode` | enum: `Apply`, `Preview` | `Apply` | `Preview` computes recommendations and shows them in `.status`, but applies nothing. See [Pause autoscaling][5]. |
| `scaleUp` | [scaling policy](#scaling-policy) | - | Policy for increasing the replica count. |
| `scaleDown` | [scaling policy](#scaling-policy) | - | Policy for decreasing the replica count. |
| `update` | [update policy](#update-policy) | - | Policy for vertical changes. |

### Scaling policy

Applies to `applyPolicy.scaleUp` and `applyPolicy.scaleDown`. See [Control the rate of scaling][6].

| Field | Type | Description |
|---|---|---|
| `strategy` | enum: `Max`, `Min`, `Disabled` | Which rule wins when several apply. `Disabled` turns off scaling in this direction. |
| `stabilizationWindowSeconds` | integer | How long a recommendation must hold before it is applied. |
| `rules[].type` | enum: `Percent`, `Pods` | Whether `value` is a percentage of current replicas or a pod count. |
| `rules[].value` | integer | The maximum change allowed per period. |
| `rules[].periodSeconds` | integer, 1 to 3600 | The period that `value` applies to. |

### Update policy

Applies to `applyPolicy.update`. See [In-place resizing][7].

| Field | Type | Default | Description |
|---|---|---|---|
| `strategy` | enum: `Auto`, `TriggerRollout`, `Disabled` | `Auto` | `Auto` resizes pods in place where the cluster supports it and uses a rollout otherwise. `TriggerRollout` always uses a rollout. `Disabled` turns off vertical scaling. |
| `resizePendingPeriod` | integer, 1 to 3600 seconds | Built-in default | How long to wait before evicting a pod when the kubelet reports its resize as pending. |
| `rolloutFallbackDelay` | integer, 1 to 3600 seconds | Built-in default | How long to wait before falling back to a rollout when evictions are blocked, typically by a PodDisruptionBudget. |

## `constraints`

| Field | Type | Description |
|---|---|---|
| `minReplicas` | integer | Lower bound for the replica count. |
| `maxReplicas` | integer | Upper bound for the replica count. |
| `containers` | list | Per-container vertical configuration. If omitted, vertical scaling applies to all containers, with no bounds. |

### `constraints.containers[]`

| Field | Type | Default | Description |
|---|---|---|---|
| `name` | string, required | - | Container name, or `"*"` for every container that has no entry of its own. Named entries are not merged with `"*"`. See [Exclude a container][8]. |
| `enabled` | Boolean | `true` | `false` disables vertical scaling for this container. |
| `controlledResources` | list of `cpu`, `memory` | See description | Resources that receive vertical recommendations. When unset, CPU and memory in vertical-only mode, and memory only in multidimensional mode. An empty list is equivalent to `enabled: false`. Requires Cluster Agent 7.78+. See [Choose which resources are rightsized][9]. |
| `controlledValues` | enum: `RequestsAndLimits`, `RequestsOnly` | `RequestsAndLimits` | Whether recommendations change requests and limits, or requests only. See [Rightsize requests only][10]. |
| `minAllowed` | resource map | - | Lower bound for the container's requests. |
| `maxAllowed` | resource map | - | Upper bound for the container's requests. |

## `objectives`

`objectives` holds exactly one entry. See [Choose an objective][11].

| Field | Type | Description |
|---|---|---|
| `type` | enum: `PodResource`, `ContainerResource`, `CustomQuery` | The kind of objective. |
| `podResource.name` | enum: `cpu`, `memory` | Resource measured across all containers in the pod. |
| `containerResource.container` | string | Container whose resource is measured. |
| `containerResource.name` | enum: `cpu`, `memory` | Resource measured on that container. |
| `customQuery.request` | object | A Datadog query: `formula` and `queries[]`. Each query has a `name` and a `source` of `Metrics` (with `metrics.query`) or `ApmMetrics` (with fields such as `service`, `resourceName`, `operationName`, and `stat`). |
| `customQuery.window` | duration | Time window the query is evaluated over, for example `5m`. |
| `<type>.value.type` | enum: `Utilization`, `AbsoluteValue` | Whether the target is a percentage of requests or an absolute quantity. `CustomQuery` objectives use `AbsoluteValue`. |
| `<type>.value.utilization` | integer | Target utilization percentage. |
| `<type>.value.absoluteValue` | quantity | Target absolute value, for example `"1.5"` cores per pod. |

`CustomQuery` objectives support horizontal scaling only. Set `applyPolicy.update.strategy: Disabled` when you use one.

## `fallback`

See [Local fallback][12]. Fallback also requires [cluster-side setup][13].

| Field | Type | Default | Description |
|---|---|---|---|
| `horizontal.enabled` | Boolean | `true` | Whether the Cluster Agent can apply locally computed horizontal recommendations. |
| `horizontal.direction` | enum: `ScaleUp`, `ScaleDown`, `All` | `ScaleUp` | Which scaling directions fallback can apply. |
| `horizontal.triggers.staleRecommendationThresholdSeconds` | integer, 100 to 3600 | `600` | How long without a recommendation from Datadog before fallback starts. |
| `horizontal.objectives` | list | Regular `objectives` | Objective to use in fallback. Required when the regular objective is a `CustomQuery`; use a CPU or memory objective. |

## `options`

| Field | Type | Default | Description |
|---|---|---|---|
| `burstable` | Boolean | `false` | `true` removes CPU limits while still applying CPU request recommendations. Overrides `controlledValues` for CPU limits. See [Remove CPU limits with burstable mode][14]. |
| `outOfMemory.bumpUpRatio` | quantity (quoted string) | `"1.2"` | Multiplier applied to the memory limit after each OOM Kill. See [OOM Kill handling][15]. |

## `metadata.annotations`

| Annotation | Description |
|---|---|
| `ad.datadoghq.com/tags` | JSON map of tags to add to the autoscaling telemetry for this DPA. For the list of metrics, see the [Datadog Cluster Agent integration][16]. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /containers/autoscaling/
[2]: https://app.datadoghq.com/orchestration/scaling/workload
[3]: /containers/autoscaling/#ownership
[4]: /containers/autoscaling/#supported-workloads
[5]: /containers/autoscaling/#pause-autoscaling
[6]: /containers/autoscaling/#control-the-rate-of-scaling
[7]: /containers/autoscaling/#in-place-resizing
[8]: /containers/autoscaling/#exclude-a-container
[9]: /containers/autoscaling/#choose-which-resources-are-rightsized
[10]: /containers/autoscaling/#rightsize-requests-only
[11]: /containers/autoscaling/#choose-an-objective
[12]: /containers/autoscaling/#local-fallback
[13]: /containers/autoscaling/#enable-local-fallback-optional
[14]: /containers/autoscaling/#remove-cpu-limits-with-burstable-mode
[15]: /containers/autoscaling/#oom-kill-handling
[16]: /integrations/datadog-cluster-agent/#metrics
