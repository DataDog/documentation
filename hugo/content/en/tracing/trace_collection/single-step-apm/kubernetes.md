---
title: Single Step APM Instrumentation on Kubernetes
code_lang: kubernetes
type: multi-code-lang
code_lang_weight: 20
aliases:
- /tracing/trace_collection/automatic_instrumentation/single-step-apm/kubernetes
further_reading:
  - link: /tracing/metrics/runtime_metrics/
    tag: Documentation
    text: Enable Runtime Metrics
  - link: /tracing/guide/init_resource_calc/
    tag: Documentation
    text: Learn about init container resource usage
  - link: /tracing/guide/local_sdk_injection
    tag: Documentation
    text: Instrument your applications using local SDK injection
  - link: "https://learn.datadoghq.com/courses/configuring-ssi-k8s"
    tag: "Learning Center"
    text: "Configuring Single Step Instrumentation on Kubernetes"

---

## Overview

Use Single Step Instrumentation (SSI) for APM to install the Datadog Agent and [instrument][3] your Kubernetes applications with the Datadog SDKs.

{{< skill-callout
    title="Set up APM with an agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Requirements

- Kubernetes v1.20+.
- [`Helm`][1] for deploying the Datadog Operator.
- [`Kubectl` CLI][2] for installing the Datadog Agent.
- Confirmed environment compatibility per the [Single Step Instrumentation compatibility guide][36].


## Enable APM on your applications

<div class="alert alert-info">Single Step Instrumentation does not instrument applications in the namespace where the Datadog Agent is installed. Install the Agent in a separate namespace where you do not run your applications.</div>

Enabling Single Step Instrumentation across your cluster automatically sends traces from all applications written in supported languages.

**Note:** To instrument only specific namespaces or pods, see workload targeting in [Advanced options](#advanced-options).

Use the following commands to enable SSI, replacing:

- `<YOUR_DD_API_KEY>` with your [Datadog API key][40]
- `<YOUR_CLUSTER_NAME>` with your cluster name
- `<DATADOG_SITE>` with your [Datadog site][43]: {{< region-param key="dd_site" code="true" >}}

The examples enable SSI with `apm.instrumentation.enabled: true` and use the `datadog` namespace. Replace the namespace if your Agent is installed elsewhere.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Install the Datadog Operator and create a secret that holds your API key:

   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   helm install datadog-operator datadog/datadog-operator --namespace datadog --create-namespace
   kubectl create secret generic datadog-secret --from-literal api-key=<YOUR_DD_API_KEY> -n datadog
   ```

1. Create a `datadog-agent.yaml` file that enables APM instrumentation:

   ```yaml
   kind: "DatadogAgent"
   apiVersion: "datadoghq.com/v2alpha1"
   metadata:
     name: "datadog"
     namespace: "datadog"
   spec:
     global:
       clusterName: "<YOUR_CLUSTER_NAME>"
       site: "<DATADOG_SITE>"
       credentials:
         apiSecret:
           secretName: "datadog-secret"
           keyName: "api-key"
     features:
       apm:
         instrumentation:
           enabled: true
   ```

   To pin specific SDK versions instead of installing the latest, add a `targets` block with `ddTraceVersions`. See [Target specific workloads](#target-specific-workloads) for the full schema.

1. Deploy the Agent:

   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

To update an existing Operator installation, add the SSI configuration to your `datadog-agent.yaml` and reapply it with `kubectl -n datadog apply -f datadog-agent.yaml`.

{{% /tab %}}
{{% tab "Helm" %}}

1. Add the Datadog Helm repository, create the `datadog` namespace, and create a secret that holds your API key:

   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   kubectl create namespace datadog
   kubectl -n datadog create secret generic datadog-secret --from-literal api-key=<YOUR_DD_API_KEY>
   ```

1. Create a `datadog-values.yaml` file that enables APM instrumentation:

   ```yaml
   datadog:
     site: "<DATADOG_SITE>"
     clusterName: "<YOUR_CLUSTER_NAME>"
     apiKeyExistingSecret: "datadog-secret"
     apm:
       instrumentation:
         enabled: true
   ```

   To pin specific SDK versions instead of installing the latest, add a `targets` block with `ddTraceVersions`. See [Target specific workloads](#target-specific-workloads) for the full schema.

1. Deploy the Agent:

   ```shell
   helm install datadog-agent -f datadog-values.yaml datadog/datadog --namespace datadog
   ```

To update an existing Helm installation, add the SSI configuration to your `datadog-values.yaml` and run `helm upgrade -n datadog -f datadog-values.yaml <RELEASE_NAME> datadog/datadog`.

{{% /tab %}}
{{< /tabs >}}

After you deploy the Agent, restart your applications.

<div class="alert alert-info">SSI adds a small amount of startup time to instrumented applications. If this overhead is not acceptable for your use case, contact <a href="/help/">Datadog Support</a>.</div>

### Generate the configuration from Datadog

To generate the configuration through the UI, go to the [Install the Datadog Agent on Kubernetes][11] page and follow the on-screen instructions to choose your installation method and API key. In the {{< ui >}}Configure `datadog-agent.yaml`{{< /ui >}} section, go to {{< ui >}}Additional configuration{{< /ui >}} > {{< ui >}}Application Observability{{< /ui >}}, and turn on {{< ui >}}APM Instrumentation{{< /ui >}}. Then deploy the Agent using the generated configuration file.

{{< img src="tracing/trace_collection/k8s-apm-instrumentation-toggle.jpg" alt="The configuration block for installing the Datadog Agent on Kubernetes through the Datadog app" style="width:100%;" >}}

## Verify the installation

1. Confirm the Agent pods are running:

   ```shell
   kubectl get pods -n datadog
   ```

1. Confirm the Agent is healthy and the APM Agent is running. Replace `<AGENT_POD>` with the name of a node Agent pod:

   ```shell
   kubectl exec <AGENT_POD> -n datadog -- agent status
   ```

   Check the **APM Agent** section of the output.

1. Confirm that injection reached an instrumented application pod. Replace `<APP_POD>` and `<APP_NAMESPACE>` with one of your application pods and its namespace:

   ```shell
   kubectl get pod <APP_POD> -n <APP_NAMESPACE> -o jsonpath='{.spec.initContainers[*].name}'
   ```

   The output includes `datadog-init-apm-inject` and a `datadog-lib-<language>-init` container for each instrumented language.

1. After your applications receive traffic, confirm your services appear on the [APM Services page][42]. If they do not appear within a few minutes, go to {{< ui >}}APM{{< /ui >}} > {{< ui >}}Instrument a Service{{< /ui >}} > {{< ui >}}Instrumentation Errors{{< /ui >}}. The Instrumentation Errors page lists processes that SSI could not instrument and the steps to fix them. For more help, follow the [SSI troubleshooting guide][35].

## Configure Unified Service Tags

Unified Service Tags (USTs) apply consistent tags across traces, metrics, and logs, making it easier to navigate and correlate your observability data. You can configure USTs through automatic label extraction (recommended), through explicit configuration with `ddTraceConfigs`, or in deployment manifests.

<div class="alert alert-warning">
If you are using <a href="/agent/remote_config/">Remote Configuration</a>, <a href="#recommended-configure-usts-through-automatic-label-extraction">automatic label extraction</a> is not compatible. You must <a href="#configure-usts-explicitly-with-ddtraceconfigs">configure USTs explicitly</a> using <code>ddTraceConfigs</code>.
</div>

### (Recommended) Configure USTs through automatic label extraction

With SSI, you can automatically extract UST values from pod labels and metadata without modifying individual deployments. To do this, configure `kubernetesResourcesLabelsAsTags` to map your existing Kubernetes labels to Datadog service tags.

**Note:** This method is not compatible with Remote Configuration. If you're using Remote Configuration, see [Configure USTs explicitly with ddTraceConfigs](#configure-usts-explicitly-with-ddtraceconfigs).

#### Prerequisites

| Component | Minimum version  |
|-----------|------------------|
| `datadog-agent` | 7.69        |
| `datadog-operator` | 1.16.0   |
| `datadog-helm-chart` | 3.120.0 |

#### Configuration

Replace `app.kubernetes.io/name` in the following example with any label that contains your service name (for example, `service.kubernetes.io/name` or `component`). You can configure multiple labels this way.

```yaml
datadog:
  # Automatically extract service names from Kubernetes labels
  kubernetesResourcesLabelsAsTags:
    pods:
      app.kubernetes.io/name: service     # Modern Kubernetes label
    deployments.apps:
      app.kubernetes.io/name: service
    replicasets.apps:
      app.kubernetes.io/name: service

  # Set environment globally for the entire cluster
  tags:
    - "env:production"

  apm:
    instrumentation:
      enabled: true
```

With this configuration, Datadog automatically sets the `service` tag using the value of the `app.kubernetes.io/name` label for any instrumented workload that includes this label.

### Configure USTs explicitly with ddTraceConfigs

In most cases, automatic configuration is sufficient. However, if you need granular control over settings for specific workloads, use `ddTraceConfigs` to explicitly map labels to service configurations:

```yaml
datadog:
  kubernetesResourcesLabelsAsTags:
    pods:
      app.kubernetes.io/name: service
    deployments.apps:
      app.kubernetes.io/name: service

  # Set environment globally for the entire cluster
  tags:
    - "env:production"

  apm:
    instrumentation:
      enabled: true
      targets:
        - name: frontend-services
          podSelector:
            matchLabels:
              tier: frontend
          ddTraceConfigs:
            - name: DD_SERVICE       # Explicitly override service name
              valueFrom:
                fieldRef:
                  fieldPath: metadata.labels['app.kubernetes.io/name']
            # DD_ENV inherited from cluster-level tags above
            # DD_VERSION automatically extracted from image tags
```


### Configure USTs in deployment manifests

If your setup doesn't use labels suitable for UST extraction, you can set USTs directly in your deployment manifests using environment variables. This approach requires modifying each deployment individually, but offers precise control.

For complete instructions, see [setting USTs for Kubernetes services][5].

## Enable SDK-dependent products and features

After SSI loads the Datadog SDK into your applications and enables distributed tracing, you can configure additional products that rely on the SDK:

{{< ssi-products >}}

Use one of the following setup methods:

- **[Configure with Agent targeting rules](?tab=targetingrulesv764#target-specific-workloads)**:

  Use `ddTraceConfigs` in Agent-configured targets to enable products for groups of namespaces or pods.

- **[Set environment variables][7]**:

  Enable products by setting environment variables directly in your application configuration.

## Advanced options

Use the following advanced options to customize how Single Step Instrumentation behaves in your environment. These settings are optional and typically only needed in specialized setups.

### Configure injection modes

SSI supports multiple injection modes, which control how the injector and APM library files are delivered to your application containers. You typically do not need to configure this setting manually. Consider adjusting it if you notice significant pod startup delays or higher-than-expected resource usage (CPU, memory) during pod initialization. For more on how the injector works, see [Injector Behavior with Single Step Instrumentation][41].


| Mode | Description | Requirements |
|------|-------------|--------------|
| `auto` | **Default.** The Cluster Agent selects the best injection mode for your cluster and workloads. The selection logic can change between Agent versions. | Agent 7.76.0+ |
| `init_container` | Uses init containers to copy injector and APM library files into application containers. | Agent deployed with Helm Chart or Datadog Operator |
| `csi` | Mounts injector and APM library files using the [Datadog CSI driver][37]. Reduces pod startup time compared to init container mode. | Agent 7.76.0+, CSI driver 1.2.0+, Helm Chart 3.178.1+ or Datadog Operator 1.25.0+ |
| `image_volume` | **In Preview.** Mounts the injector and APM library images directly into application containers as Kubernetes [image volumes][44]. An init container writes the `/etc/ld.so.preload` file. Doesn't require the CSI driver. | Agent 7.77.0+, Kubernetes 1.33+ (on Kubernetes 1.33 and 1.34, enable the `ImageVolume` feature gate), a container runtime that supports image volumes, Helm Chart 3.176.0+ or Datadog Operator 1.25.0+ |

Before using `csi` mode, install and activate the Datadog CSI driver. If you are deploying with Helm, also set `datadog.csi.enabled: true` in your `datadog-values.yaml`. If you are deploying with the Datadog Operator, set `spec.global.csi.enabled: true` in your `datadog-agent.yaml`. See the [CSI driver documentation][37] for installation steps and environment-specific requirements such as GKE Autopilot. In `auto` mode, the Cluster Agent selects the CSI driver only when it is installed and safe to use in your cluster.

`auto` mode doesn't select `image_volume`. To use `image_volume`, set it explicitly. If the cluster runs a Kubernetes version earlier than 1.33, the Cluster Agent doesn't instrument pods that use `image_volume` mode.

#### Configure injection mode globally

{{< tabs >}}
{{% tab "Helm" %}}

To set the injection mode cluster-wide, add `injectionMode` to your `datadog-values.yaml`:

```yaml
datadog:
  apm:
    instrumentation:
      injectionMode: <mode>
```

Supported values: `auto` (default), `init_container`, `csi`, `image_volume`.

{{% /tab %}}
{{% tab "Datadog Operator" %}}

To set the injection mode cluster-wide, add `injectionMode` to your `datadog-agent.yaml`:

```yaml
spec:
  features:
    apm:
      instrumentation:
        injectionMode: <mode>
```

Supported values: `auto` (default), `init_container`, `csi`, `image_volume`.

If you are using Datadog Operator earlier than 1.25.0, use the [pod annotation](#configure-injection-mode-per-pod) to override the injection mode for specific pods.

{{% /tab %}}
{{< /tabs >}}

#### Configure injection mode per pod

To override the injection mode for a specific pod, add the following annotation to the pod spec:

```yaml
metadata:
  annotations:
    admission.datadoghq.com/apm-inject.injection-mode: "<mode>"
```

Supported values: `auto`, `init_container`, `csi`, `image_volume`.

### Target specific workloads

By default, SSI instruments all services in all namespaces in your cluster. To refine which workloads are instrumented, define instrumentation rules in Datadog, or configure targeting in your Agent configuration or with a `DatadogInstrumentation` resource. Instrumentation rules in Datadog allow or block instrumentation for matching pods without changes to your Agent configuration. The methods available to you depend on your Agent or Cluster Agent version.

{{< tabs >}}
{{% tab "Instrumentation rules in Datadog (v7.84.2+)" %}}

<div class="alert alert-info">Instrumentation rules for Kubernetes are in Preview. <a href="https://www.datadoghq.com/product-preview/instrumentation-rules-kubernetes/">Sign up for access.</a></div>

{{< site-region region="gov" >}}
<div class="alert alert-warning">Instrumentation rules are not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Each instrumentation rule matches namespace or pod attributes, then allows or blocks instrumentation for matching pods. You can deploy a rule to all eligible clusters, or scope it to one or more [cluster groups](#create-cluster-groups) to limit where it applies.

To view and manage instrumentation rules, go to {{< ui >}}APM{{< /ui >}} > {{< ui >}}Instrument a Service{{< /ui >}} > [{{< ui >}}Instrumentation Rules{{< /ui >}}][102], then select {{< ui >}}Kubernetes{{< /ui >}} from the dropdown in the page title.

{{< img src="tracing/trace_collection/apm-instrumentation-rules-for-kubernetes.png" alt="The APM Instrumentation Rules page with Kubernetes selected, showing the Default Behavior, Clusters in Scope, and Deployment Status cards above an empty list of instrumentation rules" style="width:100%;" >}}

#### Prerequisites for instrumentation rules

- **Cluster Agent**: v7.84.2 or later on each cluster, with [Remote Configuration][101] enabled. Clusters that meet these requirements are eligible for instrumentation rules.
- **Permissions**: The **APM Workload Selection Write** [permission][103], which is required to create and manage instrumentation rules and cluster groups.

#### Set the default behavior

The default behavior controls whether the workload targeting in your Agent configuration (`targets` and `enabledNamespaces`) still applies when you use instrumentation rules in Datadog. Regardless of the default behavior, some pods are excluded from instrumentation, and other targeting methods can take precedence over instrumentation rules. See the [Exceptions to instrumentation rules](#exceptions-to-instrumentation-rules) and [Configuration precedence](#configuration-precedence) sections.

<div class="alert alert-warning">If SSI is enabled cluster-wide without <code>targets</code>, set the default behavior to <strong>Allow everything else</strong> before you create rules. Otherwise, your first rule turns off cluster-wide instrumentation, so pods that do not match a rule are no longer instrumented.</div>

1. On the [Instrumentation Rules][102] page, go to the {{< ui >}}Default Behavior{{< /ui >}} card and click {{< ui >}}Edit{{< /ui >}}.
1. Select one of the following options:
   - {{< ui >}}No default{{< /ui >}} (initial setting): Workload targeting in your Agent configuration still applies, but a rule defined in Datadog can override it. Pods that match neither a rule nor your Agent configuration are not instrumented.
   - {{< ui >}}Block everything else{{< /ui >}}: Workload targeting in your Agent configuration is ignored. Pods that do not match an allow rule are not instrumented.
   - {{< ui >}}Allow everything else{{< /ui >}}: Workload targeting in your Agent configuration is ignored. Pods that do not match a block rule are instrumented.
1. Click {{< ui >}}Save{{< /ui >}}.

{{< img src="tracing/trace_collection/k8s-default-behavior.png" alt="The Kubernetes Default Behavior options: No default, Block everything else, and Allow everything else" style="width:50%;" >}}

#### Create cluster groups

Cluster groups are reusable collections of Kubernetes clusters that you can target with instrumentation rules.

To create a cluster group:

1. On the [Instrumentation Rules][102] page, go to the {{< ui >}}Clusters in Scope{{< /ui >}} card and click {{< ui >}}Manage cluster groups{{< /ui >}}.
1. Click {{< ui >}}New Cluster Group{{< /ui >}} and enter a name for the group.
1. Click {{< ui >}}Add Clusters{{< /ui >}}, then search for and select the clusters to add.

   <div class="alert alert-info">Cluster groups are static. New clusters are not added to existing groups automatically. Instead, they appear in the <strong>All clusters</strong> group until you add them to a group. A cluster can belong to more than one group.</div>

   {{< img src="tracing/trace_collection/k8s-add-clusters.png" alt="The new cluster group form, with two of four clusters selected in the Add Clusters list" style="width:80%;" >}}

1. Click {{< ui >}}Save Group{{< /ui >}}.

Datadog maintains an {{< ui >}}All clusters{{< /ui >}} group automatically. It lists the eligible clusters that do not belong to any other group, so you can see which clusters are left to group. You cannot edit its cluster list.

If you delete a cluster group, Datadog removes the group's rules, and the Cluster Agent stops applying them the next time it polls Remote Configuration.

To change the order of cluster groups, drag a group by its handle in the group list. Group order affects [how instrumentation rules are evaluated](#how-instrumentation-rules-are-evaluated).

{{< img src="tracing/trace_collection/k8s-cluster-groups.png" alt="The Cluster Groups page for Kubernetes, showing a Canary group ordered above the All clusters group, with the clusters in the All clusters group listed" style="width:100%;" >}}

#### Create instrumentation rules

**Note**: You can use Bits AI to create instrumentation rules with natural language. In the Create instrumentation rule window, click {{< ui >}}Generate with Bits{{< /ui >}} and describe which pods to instrument. Bits AI generates the corresponding rule.

To create an instrumentation rule:

1. On the [Instrumentation Rules][102] page, click {{< ui >}}New Rule{{< /ui >}}. Alternatively, on the Cluster Groups page, select a group, open its {{< ui >}}Rules{{< /ui >}} tab, and click {{< ui >}}Create a new rule{{< /ui >}}.
1. Define one or more conditions, then select {{< ui >}}Block Instrumentation{{< /ui >}} or {{< ui >}}Allow Instrumentation{{< /ui >}}. See the [Supported Kubernetes attributes](#supported-kubernetes-attributes) section.
1. Under {{< ui >}}Set cluster targeting{{< /ui >}}, select {{< ui >}}All clusters{{< /ui >}} or {{< ui >}}Select cluster groups{{< /ui >}}.

   If you select more than one group, the groups share a single rule, and editing it later updates every selected group.

   {{< img src="tracing/trace_collection/k8s-create-rule.png" alt="The Create instrumentation rule window for Kubernetes, with a condition of Namespace Name equals default, the Allow Instrumentation action, and Select cluster groups chosen with the Canary group selected" style="width:100%;" >}}

1. Name the rule, then click {{< ui >}}Next{{< /ui >}}.
1. Review the rule. Datadog adds new rules to the end of each targeted group's rule list. Optionally, under {{< ui >}}Set evaluation order{{< /ui >}}, drag rules to change their order in each group. See the [How instrumentation rules are evaluated](#how-instrumentation-rules-are-evaluated) section.
1. Click {{< ui >}}Create Rule{{< /ui >}}.

Datadog deploys rules to eligible clusters through Remote Configuration within 50 seconds. After the rules are deployed, restart the affected workloads for the changes to take effect. The {{< ui >}}Deployment Status{{< /ui >}} card on the [Instrumentation Rules][102] page shows the rollout status of the current rules.

#### How instrumentation rules are evaluated

For each pod, Datadog evaluates instrumentation rules in the following order and applies the first rule that matches:

1. Rules from the groups that the pod's cluster belongs to, in group order from top to bottom. Within each group, rules are evaluated in the order set under {{< ui >}}Set evaluation order{{< /ui >}}.
1. Rules that use the {{< ui >}}All clusters{{< /ui >}} targeting option. These rules apply to every eligible cluster, including clusters in cluster groups.

If no rule matches, the [default behavior](#set-the-default-behavior) applies.

<div class="alert alert-info">Pod SDK annotations and <code>DatadogInstrumentation</code> resources take precedence over instrumentation rules, regardless of the default behavior. For the full order, see the <a href="#configuration-precedence">Configuration precedence</a> section.</div>

#### Exceptions to instrumentation rules

The following pods are not instrumented, regardless of instrumentation rules or the default behavior:

- Pods in the `kube-system` namespace
- Pods in the namespace where the Datadog Agent is installed
- Pods in namespaces listed in `disabledNamespaces`
- Pods labeled `admission.datadoghq.com/enabled: "false"`

#### Supported Kubernetes attributes

Instrumentation rules for Kubernetes support the following attributes. A pod must match all of a rule's conditions for the rule to apply. For label attributes, specify a label key and the value to match.

| Attribute | Description | Operators | Example |
| --------- | ----------- | --------- | ------- |
| Namespace Name | The name of the pod's namespace. | `equals`, `not equals`, `prefix`, `contains` | `default`, `production` |
| Namespace Label | A label on the pod's namespace. | `equals`, `not equals`, `prefix` | Label key `team`, value `checkout` |
| Pod Label | A label on the pod. | `equals`, `not equals`, `prefix` | Label key `app`, value `web` |

[101]: /remote_configuration/
[102]: https://app.datadoghq.com/apm/service-setup/workload-selection
[103]: /account_management/rbac/permissions/

{{% /tab %}}

{{% tab "Targeting Rules (v7.64+)" %}}

Create targeting blocks with the `targets` label to specify which workloads to instrument and what configurations to apply.

Each target block has the following keys:

| Key             | Description |
|------------------|-------------|
| `name`            | The name of the target block. This has no effect on monitoring state and is used only as metadata. |
| `namespaceSelector` | The namespace(s) to instrument. Specify using one or more of:<br> - `matchNames`: A list of one or more namespace name(s). <br> - `matchLabels`: A list of one or more label(s) defined in `{key,value}` pairs. <br> - `matchExpressions`: A list of namespace selector requirements. <br><br> Namespaces must meet all criteria to match. For more details, see the [Kubernetes selector documentation][10].|
| `podSelector`     | The pod(s) to instrument. Specify using one or more of: <br> - `matchLabels`: A list of one or more label(s) defined in `{key,value}` pairs. <br> - `matchExpressions`: A list of pod selector requirements. <br><br> Pods must meet all criteria to match. For more details, see the [Kubernetes selector documentation][10]. |
| `ddTraceVersions` | The [Datadog APM SDK][9] version to use for each language. |
| `ddTraceConfigs`  | APM SDK configs that allow setting [Unified Service Tags][8], enabling [SDK-dependent products](#enable-sdk-dependent-products-and-features) beyond tracing, and customizing other [APM settings][14]. |

The file you need to configure depends on how you enabled Single Step Instrumentation:
- If you enabled SSI with Datadog Operator, edit `datadog-agent.yaml`.
- If you enabled SSI with Helm, edit `datadog-values.yaml`.

**Note**: Targets are evaluated in order; the first match takes precedence.

#### Example configurations

Review the following examples demonstrating how to select specific services:

{{< collapse-content title="Example 1: Enable all namespaces except one" level="h5" >}}

This configuration:
- enables APM for all namespaces except the `jenkins` namespace.
  - **Note**: use `enabledNamespaces` to disable for all namespaces except those listed.
- instructs Datadog to instrument the Java applications with the default Java SDK and Python applications with `v.3.1.0` of the Python SDK.

{{< highlight yaml "hl_lines=4-10" >}}
   apm:
     instrumentation:
       enabled: true
       disabledNamespaces:
         - "jenkins"
       targets:
         - name: "all-remaining-services"
           ddTraceVersions:
             java: "default"
             python: "3.1.0"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Example 2: Instrument a subset of namespaces, matching on names and labels" level="h5" >}}

This configuration creates two targets blocks:

- The first block (named `login-service_namespace`):
  - enables APM for services in the namespace `login-service`.
  - instructs Datadog to instrument services in this namespace with the default version of the Java SDK.
  - sets environment variable `DD_PROFILING_ENABLED` for this target group
- The second block (named `billing-service_apps`)
  - enables APM for services in the namespace(s) with label `app:billing-service`.
  - instructs Datadog to instrument this set of services with `v3.1.0` of the Python SDK.

{{< highlight yaml "hl_lines=4-28" >}}
  apm:
    instrumentation:
      enabled: true
      targets:
        - name: "login-service_namespace"
          namespaceSelector:
            matchNames:
              - "login-service"
          ddTraceVersions:
            java: "default"
          ddTraceConfigs:
            - name: "DD_PROFILING_ENABLED"  ## profiling is enabled for all services in this namespace
              value: "auto"
        - name: "billing-service_apps"
          namespaceSelector:
            matchLabels:
              app: "billing-service"
          ddTraceVersions:
            python: "3.1.0"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Example 3: Instrument different workloads with different tracers" level="h5" >}}

This configuration does the following:
- enables APM for pods with the following labels:
  - `app:db-user`, which marks pods running the `db-user` application.
  - `webserver:routing`, which marks pods running the `request-router` application.
- instructs Datadog to use the default versions of the Datadog Tracer SDKs.
- sets Datadog environment variables to apply to each target group and configure the SDKs.

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "db-user"
           podSelector:
             matchLabels:
               app: "db-user"
           ddTraceVersions:
             java: "default"
           ddTraceConfigs:   ## trace configs set for services in matching pods
             - name: "DD_DATA_STREAMS_ENABLED"
               value: "true"
         - name: "user-request-router"
           podSelector:
             matchLabels:
               webserver: "user"
           ddTraceVersions:
             php: "default"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Example 4: Instrument a pod within a namespace" level="h5" >}}

This configuration:
- enables APM for pods labeled `app:password-resolver` inside the `login-service` namespace.
- instructs Datadog to use the default version of the Datadog Java Tracer SDK.
- sets Datadog environment variables to apply to this target.

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "login-service-namespace"
           namespaceSelector:
             matchNames:
               - "login-service"
           podSelector:
             matchLabels:
               app: "password-resolver"
           ddTraceVersions:
             java: "default"
           ddTraceConfigs:
             - name: "DD_PROFILING_ENABLED"
               value: "auto"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Example 5: Instrument a subset of pods using <code>matchExpressions</code>" level="h5" >}}

This configuration enables APM for all pods except those that have either of the labels `app=app1` or `app=app2`.

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "default-target"
           podSelector:
               matchExpressions:
                 - key: app
                   operator: NotIn
                   values:
                   - app1
                   - app2
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Example 6: Enable additional products with <code>ddTraceConfigs</code>" level="h5" >}}

This configuration enables [App and API Protection (AAP)][12] and [Continuous Profiler][11] for services in the `web-apps` namespace, using `ddTraceConfigs` to set the required environment variables:

{{< highlight yaml "hl_lines=4-20" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "web-apps-with-security"
           namespaceSelector:
             matchNames:
               - "web-apps"
           ddTraceVersions:
             java: "default"
             python: "default"
           ddTraceConfigs:
             - name: "DD_APPSEC_ENABLED"
               value: "true"
             - name: "DD_PROFILING_ENABLED"
               value: "auto"
{{< /highlight >}}

For a full list of products you can enable through SSI, see [Enable SDK-dependent products and features](#enable-sdk-dependent-products-and-features).

{{< /collapse-content >}}

[8]: /getting_started/tagging/unified_service_tagging/?tab=kubernetes
[9]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/#tracer-libraries
[10]: https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/#resources-that-support-set-based-requirements
[11]: /profiler/
[12]: /security/application_security/
[14]: /tracing/trace_collection/library_config/

{{% /tab %}}

{{% tab "DatadogInstrumentation CRD (v7.85+)" %}}

Use a `DatadogInstrumentation` custom resource to enable SSI and configure SDKs for a specific set of workloads.

This method requires Datadog Agent and Cluster Agent **v7.85.0 or later**, with the `DatadogInstrumentation` CRD installed using either:

- Datadog Operator **v1.31.0 or later**.
- Datadog Helm chart **v3.255.0 or later**.

##### Create a resource targeting your workload {#enable-apm-with-datadoginstrumentation}

Create and apply a `DatadogInstrumentation` resource in the same namespace of the workload you wish to target. This example instruments the `checkout` Deployment in the `apps` namespace with the default Java SDK:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: checkout-apm
  namespace: apps
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  config:
    apm:
      ddTraceVersions:
        java: "default"
      ddTraceConfigs:
        - name: DD_SERVICE
          value: checkout
        - name: DD_ENV
          value: production
```

Replace the workload name, namespace, tracer language, and service tags with the correct values for your application. `targetRef` identifies the workload by its API version, kind, and name. Only one `DatadogInstrumentation` custom resource can target a given workload at a time. If a resource already exists for that workload, add `config.apm` to that resource.
Once applied, new pods part of the targeted workload will be instrumented with the tracer and config defined in your resource.

Supported target kinds are `Deployment`, `StatefulSet`, `DaemonSet`, `Job`, `CronJob`, and Argo `Rollout`.

##### Configuration settings

Set the following fields under `spec.config.apm`:

| Field | Description |
|-------|-------------|
| `enabled` | Set to `false` to [disable instrumentation for the workload](#disable-instrumentation-with-datadoginstrumentation). |
| `ddTraceVersions` | Maps SDK language identifiers to versions. Specify `java`, `js` (Node.js), `python`, `dotnet`, `ruby`, `php`, or `c`, subject to [SSI compatibility requirements][36]. Only the listed SDKs are injected. Use `"default"` for the Agent's default SDK version, or pin a specific version. If omitted, the Agent uses its default set of supported SDKs. |
| `ddTraceConfigs` | A list of SDK environment variables. Each `name` must start with `DD_`. Use `value` for a literal string or `valueFrom` for a Kubernetes environment variable reference. |

For example, add these entries to `ddTraceConfigs` to enable Continuous Profiler and read the service name from a pod label:

```yaml
ddTraceConfigs:
  - name: DD_PROFILING_ENABLED
    value: "auto"
  - name: DD_SERVICE
    valueFrom:
      fieldRef:
        fieldPath: metadata.labels['app.kubernetes.io/name']
```

The referenced label must exist on the application pods. For more SDK options, see [Library configuration][7].

##### Precedence over other targeting methods

A matching DDI configuration takes precedence over lower-priority sources, including when `spec.config.apm.enabled` is `false`. Pod SDK annotations can override it. To manage a workload only with DDI, remove conflicting annotations from the pod spec. For the full order, see the [Configuration precedence](#configuration-precedence) section.

[7]: /tracing/trace_collection/library_config/
[36]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/

{{% /tab %}}

{{% tab "Legacy (<=v7.63)" %}}

#### Enable or disable instrumentation for namespaces

You can choose to enable or disable instrumentation for applications in specific namespaces. You can only set enabledNamespaces or disabledNamespaces, not both.

The file you need to configure depends on if you enabled Single Step Instrumentation with Datadog Operator or Helm:

{{< collapse-content title="Datadog Operator" level="h5" >}}

To enable instrumentation for specific namespaces, add `enabledNamespaces` configuration to `datadog-agent.yaml`:

{{< highlight yaml "hl_lines=5-7" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         enabledNamespaces: # Add namespaces to instrument
           - default
           - applications
{{< /highlight >}}

To disable instrumentation for specific namespaces, add `disabledNamespaces` configuration to `datadog-agent.yaml`:

{{< highlight yaml "hl_lines=5-7" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         disabledNamespaces: # Add namespaces to not instrument
           - default
           - applications
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Helm" level="h5" >}}

To enable instrumentation for specific namespaces, add `enabledNamespaces` configuration to `datadog-values.yaml`:

{{< highlight yaml "hl_lines=5-7" >}}
   datadog:
      apm:
        instrumentation:
          enabled: true
          enabledNamespaces: # Add namespaces to instrument
             - namespace_1
             - namespace_2
{{< /highlight >}}

To disable instrumentation for specific namespaces, add `disabledNamespaces` configuration to `datadog-values.yaml`:

{{< highlight yaml "hl_lines=5-7" >}}
   datadog:
      apm:
        instrumentation:
          enabled: true
          disabledNamespaces: # Add namespaces to not instrument
            - namespace_1
            - namespace_2
{{< /highlight >}}

{{< /collapse-content >}}

#### Specify SDK versions

<div class="alert alert-info">Starting with Datadog Cluster Agent v7.52.0+, you can automatically instrument a subset of your applications, based on the SDKs you specify.</div>

Specify Datadog SDKs and their versions to automatically instrument applications written in those languages. You can configure this in two ways, which are applied in the following order of precedence:

1. [Specify at the service level](#specify-at-the-service-level), or
2. [Specify at the cluster level](#specify-at-the-cluster-level).

**Default**: If you don't specify any library versions, applications written in supported languages are automatically instrumented using the latest SDK versions.

##### Specify at the service level

To automatically instrument applications in specific pods, add the appropriate language annotation and library version for your application in your pod spec:

| Language   | Pod annotation                                                        |
|------------|-----------------------------------------------------------------------|
| Java       | `admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"`   |
| Node.js    | `admission.datadoghq.com/js-lib.version: "<CONTAINER IMAGE TAG>"`     |
| Python     | `admission.datadoghq.com/python-lib.version: "<CONTAINER IMAGE TAG>"` |
| .NET       | `admission.datadoghq.com/dotnet-lib.version: "<CONTAINER IMAGE TAG>"` |
| Ruby       | `admission.datadoghq.com/ruby-lib.version: "<CONTAINER IMAGE TAG>"`   |
| PHP        | `admission.datadoghq.com/php-lib.version: "<CONTAINER IMAGE TAG>"`   |

Replace `<CONTAINER IMAGE TAG>` with the desired library version. Available versions are listed in the [Datadog container registries](#change-the-default-image-registry) and tracer source repositories for each language:

- [Java][34]
- [Node.js][35]
- [Python][36]
- [.NET][37]
- [Ruby][38]
- [PHP][39]

<div class="alert alert-danger">Exercise caution when using the <code>latest</code> tag, as major library releases may introduce breaking changes.</div>

For example, to automatically instrument Java applications:

{{< highlight yaml "hl_lines=10" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    # ...
spec:
  template:
    metadata:
      annotations:
        admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"
    spec:
      containers:
        - # ...
{{< /highlight >}}

##### Specify at the cluster level

If you don't enable automatic instrumentation for specific pods using annotations, you can specify which languages to instrument across the entire cluster using the SSI configuration. When `apm.instrumentation.libVersions` is set, only applications written in the specified languages are instrumented, using the specified library versions.

The file you need to configure depends on if you enabled Single Step Instrumentation with Datadog Operator or Helm:

{{< collapse-content title="Datadog Operator" level="h6" >}}

For example, to instrument .NET, Python, and Node.js applications, add the following configuration to your `datadog-agent.yaml` file:

{{< highlight yaml "hl_lines=5-8" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         libVersions: # Add any libraries and versions you want to set
            dotnet: "x.x.x"
            python: "x.x.x"
            js: "x.x.x"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Helm" level="h6" >}}

For example, to instrument .NET, Python, and Node.js applications, add the following configuration to your `datadog-values.yaml` file:

{{< highlight yaml "hl_lines=5-8" >}}
   datadog:
     apm:
       instrumentation:
         enabled: true
         libVersions: # Add any libraries and versions you want to set
            dotnet: "x.x.x"
            python: "x.x.x"
            js: "x.x.x"
{{< /highlight >}}

{{< /collapse-content >}}


[34]: https://github.com/DataDog/dd-trace-java/releases
[35]: https://github.com/DataDog/dd-trace-js/releases
[36]: https://github.com/DataDog/dd-trace-py/releases
[37]: https://github.com/DataDog/dd-trace-dotnet/releases
[38]: https://github.com/DataDog/dd-trace-rb/releases
[39]: https://github.com/DataDog/dd-trace-php/releases


{{% /tab %}}
{{< /tabs >}}

#### Configuration precedence

For pods eligible for admission, the Cluster Agent selects APM configuration in this order, from highest to lowest precedence:

1. Pod annotations such as `admission.datadoghq.com/java-lib.version`.
1. The workload's `DatadogInstrumentation` APM configuration.
1. [Instrumentation rules defined in Datadog](?tab=instrumentationrulesindatadogv7842#target-specific-workloads), if enabled.
1. Agent-configured `apm.instrumentation.targets` or `enabledNamespaces`. These settings are ignored if the [default behavior](?tab=instrumentationrulesindatadogv7842#set-the-default-behavior) for instrumentation rules is {{< ui >}}Block everything else{{< /ui >}} or {{< ui >}}Allow everything else{{< /ui >}}.
1. Cluster-wide instrumentation, when enabled without `apm.instrumentation.targets` and without instrumentation rules in Datadog.

### Change the default image registry

Datadog publishes instrumentation libraries images on gcr.io, Docker Hub, and Amazon ECR:

| Language   | gcr.io                              | hub.docker.com                              | gallery.ecr.aws                            |
|------------|-------------------------------------|---------------------------------------------|-------------------------------------------|
| Java       | [gcr.io/datadoghq/dd-lib-java-init][15]   | [hub.docker.com/r/datadog/dd-lib-java-init][16]   | [gallery.ecr.aws/datadog/dd-lib-java-init][17]   |
| Node.js    | [gcr.io/datadoghq/dd-lib-js-init][18]     | [hub.docker.com/r/datadog/dd-lib-js-init][19]     | [gallery.ecr.aws/datadog/dd-lib-js-init][20]     |
| Python     | [gcr.io/datadoghq/dd-lib-python-init][21] | [hub.docker.com/r/datadog/dd-lib-python-init][22] | [gallery.ecr.aws/datadog/dd-lib-python-init][23] |
| .NET       | [gcr.io/datadoghq/dd-lib-dotnet-init][24] | [hub.docker.com/r/datadog/dd-lib-dotnet-init][25] | [gallery.ecr.aws/datadog/dd-lib-dotnet-init][26] |
| Ruby       | [gcr.io/datadoghq/dd-lib-ruby-init][27] | [hub.docker.com/r/datadog/dd-lib-ruby-init][28] | [gallery.ecr.aws/datadog/dd-lib-ruby-init][29] |
| PHP        | [gcr.io/datadoghq/dd-lib-php-init][30] | [hub.docker.com/r/datadog/dd-lib-php-init][31] | [gallery.ecr.aws/datadog/dd-lib-php-init][32] |

The `DD_ADMISSION_CONTROLLER_AUTO_INSTRUMENTATION_CONTAINER_REGISTRY` environment variable in the Datadog Cluster Agent configuration specifies the registry used by the Admission Controller. The default value is `gcr.io/datadoghq`.

You can pull the SDK from a different registry by changing it to `docker.io/datadog`, `public.ecr.aws/datadog`, or another URL if you are hosting the images in a local container registry.

For instructions on changing your container registry, see [Changing Your Container Registry][33].

### Use a private container registry

If your organization does not allow direct pulls from public registries (such as `gcr.io`, `docker.io`, or `public.ecr.aws`), you can host the required Datadog images internally and configure the Admission Controller to use them.

To use SSI with a private container registry:

1. Follow [these instructions][34] to mirror Datadog's container images to your private registry.

   You only need the images for the languages you are instrumenting. If you're not sure which ones you need, here's a baseline that covers most use cases:

   - `apm-inject`
   - `dd-lib-java-init`
   - `dd-lib-python-init`
   - `dd-lib-dotnet-init`
   - `dd-lib-php-init`
   - `dd-lib-ruby-init`
   - `dd-lib-js-init`

   You can find these images on [gcr.io][12], [Docker Hub][13], or [Amazon ECR Public Gallery][14].

2. Tag the images according to your configuration.

   The versions you mirror must match the versions configured in your workloads, which might be set in one of the following ways:
   - per-workload in `spec.config.apm.ddTraceVersions` in a DDI resource,
   - in Agent-configured targets using `ddTraceVersions`, or
   - per-pod using annotations like `admission.datadoghq.com/java-lib.version`.

   If no version is explicitly configured, the default version (`0`) is used.

   For example:

   ```
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "default-target"
           ddTraceVersions:
             java: "1"
             python: "3"
   ```

   This configuration requires the following image tags:
   - `apm-inject:0`
   - `dd-lib-java-init:1`
   - `dd-lib-python-init:3`

3. Update the Cluster Agent configuration to use your private registry.

   Set the `DD_ADMISSION_CONTROLLER_AUTO_INSTRUMENTATION_CONTAINER_REGISTRY` environment variable in your Cluster Agent config to use your private registry.

For more details on changing your container registry, see [Changing Your Container Registry][33].

### Using a Container Network Interface on EKS

When using a CNI like Calico, the control plane nodes are not able to initiate network connections to Datadog's Admission Controller and report an "Address is not allowed" error.
To use Single Step instrumentation, modify Datadog's Cluster Agent with the `useHostNetwork: true` parameter.

```
datadog:
  ...

clusterAgent:
  useHostNetwork: true

  admissionController:
    ...
```

## Remove Single Step APM instrumentation from your Agent

If you don't want to collect trace data for a particular service, host, VM, or container, complete the following steps:

### Remove instrumentation for specific services

To remove APM instrumentation and stop sending traces from a specific service, you can do one of the following:

#### Disable instrumentation with DatadogInstrumentation

Set `spec.config.apm.enabled` to `false` in the workload's DDI resource, keeping its `targetRef` and any checks or logs configuration:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: checkout-apm
  namespace: apps
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  config:
    apm:
      enabled: false
```

Apply the resource, confirm its status reflects the change, and restart the workload. Existing pods remain instrumented until replaced.

#### Use targeting rules to target specific workloads

With targeting rules (available for Agent v7.64+), you can enable and disable tracing for specific applications. For configuration details, see the [Advanced options](#advanced-options) section.

#### Use the Datadog Admission Controller

As an alternative, or for a version of the agent that does not support instrumentation rules, you can also disable pod mutation by adding a label to your pod.

<div class="alert alert-danger">In addition to disabling SSI, the following steps disable other mutating webhooks. Use with caution.</div>

1. Set the `admission.datadoghq.com/enabled:` label to `"false"` for the pod spec:
   ```yaml
   spec:
     template:
       metadata:
         labels:
           admission.datadoghq.com/enabled: "false"
   ```
2. Apply the configuration:
   ```shell
   kubectl apply -f /path/to/your/deployment.yaml
   ```
3. Restart the services you want to remove instrumentation for.

### Remove APM for all services on the infrastructure

To stop SSI across the cluster:

1. Set `spec.config.apm.enabled: false` in each DDI resource, or remove its APM section.
1. Remove pod SDK-selection annotations and disable any Remote Configuration instrumentation policies.
1. Disable Agent-configured instrumentation as shown below.
1. Replace the application pods after applying the configuration changes.

The file you need to configure depends on if you enabled Single Step Instrumentation with Datadog Operator or Helm:

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Set `instrumentation.enabled=false` in `datadog-agent.yaml`:
   ```yaml
   features:
     apm:
       instrumentation:
         enabled: false
   ```

2. Deploy the Datadog Agent with the updated configuration file:
   ```shell
   kubectl apply -f /path/to/your/datadog-agent.yaml
   ```
{{% /tab %}}

{{% tab "Helm" %}}

1. Set `instrumentation.enabled=false` in `datadog-values.yaml`:
   ```yaml
   datadog:
     apm:
       instrumentation:
         enabled: false
   ```

2. Run the following command:
   ```shell
   helm upgrade datadog-agent -f datadog-values.yaml datadog/datadog
   ```
{{% /tab %}}
{{< /tabs >}}

## Best practices

For precise control over APM enablement, use [DatadogInstrumentation (DDI)](#target-specific-workloads) to instrument specific workloads. Start with a few workloads, verify traces, then expand to additional workloads.

If you use Agent-configured targeting rules, the following examples show how to control instrumentation with labels and namespace selectors.

{{% collapse-content title="Use opt-in labels for controlled APM rollout" level="h3" expanded=false id="opt-in-labels-controlled-apm-rollout" %}}

#### Default vs. opt-in instrumentation
| Mode    | Behavior    | When to use |
| ---  | ----------- | ----------- |
| Default | All supported processes in the cluster are instrumented. | Small clusters or prototypes. |
| Opt-in | Use [instrumentation rules][4] to restrict instrumentation to specific namespaces or pods. | Production clusters, staged rollouts, or cost‑sensitive use cases. |

#### Example: Enable instrumentation for specific pods

1. Add a meaningful label (for example, `datadoghq.com/apm-instrumentation: "enabled"`) to both the deployment metadata and the pod template.

   ```
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: checkout-api
     labels:
       app: checkout-api
       datadoghq.com/apm-instrumentation: "enabled"   # opt-in label (cluster-wide)
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: checkout-api
     template:
       metadata:
         labels:
           app: checkout-api
           datadoghq.com/apm-instrumentation: "enabled"   # opt-in label must be on *template*, too
           # Unified Service Tags (recommended)
           tags.datadoghq.com/service: "checkout-api"
           tags.datadoghq.com/env:     "prod"
           tags.datadoghq.com/version: "2025-06-10"
       spec:
         containers:
           - name: api
             image: my-registry/checkout:latest
             ports:
               - containerPort: 8080
   ```

2. In your Datadog Agent Helm config, enable SSI and use `podSelector` to inject only into pods with the matching opt-in label.

   ```
     apm:
       instrumentation:
         enabled: true
         targets:
           - name: apm-instrumented
             podSelector:
               matchLabels:
                 datadoghq.com/apm-instrumentation: "enabled"
   ```

See [instrumentation rules][4] for additional examples.

{{% /collapse-content %}}


{{% collapse-content title="Control which Datadog SDKs are loaded" level="h3" expanded=false id="control-loaded-datadog-sdks" %}}

Use `ddTraceVersions` in your Agent Helm config to control both the language and the version of the Datadog SDK. This prevents unnecessary SDKs from being downloaded, which minimizes init-container footprint, reduces image size, and allows for more deliberate tracer upgrades (for example, to meet compliance requirements or simplify debugging).

#### Example: Specify a Java SDK for a namespace

Only Java applications run in the `login-service` namespace. To avoid downloading other SDKs, configure the Agent to target that namespace and inject only the Java SDK version 1.48.2.


```
targets:
  - name: login-service
    namespaceSelector:
      matchNames: ["login-service"]
    ddTraceVersions:
      java: "1.48.2"    # pin version
```

#### Default configuration

If a pod doesn't match any `ddTraceVersions` rule, the default target applies.

```
targets:
  - name: default-target          # tag any pod *without* an override
    ddTraceVersions:
      java:   "1"   # stay on latest v1.x
      python: "3"   # stay on latest v3.x
      js:     "5"   # NodeJS
      php:    "1"
      dotnet: "3"
```

{{% /collapse-content %}}

## Troubleshooting

If you encounter problems enabling APM with SSI, see the [SSI troubleshooting guide][35].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://v3.helm.sh/docs/intro/install/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /tracing/glossary/#instrumentation
[4]: /tracing/trace_collection/single-step-apm/kubernetes/#target-specific-workloads
[5]: /getting_started/tagging/unified_service_tagging/?tab=kubernetes#containerized-environment
[7]: /tracing/trace_collection/library_config/
[11]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[12]: https://gcr.io/datadoghq
[13]: https://hub.docker.com/u/datadog
[14]: https://gallery.ecr.aws/datadog
[15]: http://gcr.io/datadoghq/dd-lib-java-init
[16]: http://hub.docker.com/r/datadog/dd-lib-java-init
[17]: http://gallery.ecr.aws/datadog/dd-lib-java-init
[18]: http://gcr.io/datadoghq/dd-lib-js-init
[19]: http://hub.docker.com/r/datadog/dd-lib-js-init
[20]: http://gallery.ecr.aws/datadog/dd-lib-js-init
[21]: http://gcr.io/datadoghq/dd-lib-python-init
[22]: http://hub.docker.com/r/datadog/dd-lib-python-init
[23]: http://gallery.ecr.aws/datadog/dd-lib-python-init
[24]: http://gcr.io/datadoghq/dd-lib-dotnet-init
[25]: http://hub.docker.com/r/datadog/dd-lib-dotnet-init
[26]: http://gallery.ecr.aws/datadog/dd-lib-dotnet-init
[27]: http://gcr.io/datadoghq/dd-lib-ruby-init
[28]: http://hub.docker.com/r/datadog/dd-lib-ruby-init
[29]: http://gallery.ecr.aws/datadog/dd-lib-ruby-init
[30]: http://gcr.io/datadoghq/dd-lib-php-init
[31]: http://hub.docker.com/r/datadog/dd-lib-php-init
[32]: http://gallery.ecr.aws/datadog/dd-lib-php-init
[33]: /containers/guide/changing_container_registry/
[34]: /containers/guide/sync_container_images/#copy-an-image-to-another-registry-using-crane
[35]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[36]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
[37]: /containers/kubernetes/csi_driver/
[40]: https://app.datadoghq.com/organization-settings/api-keys
[42]: https://app.datadoghq.com/apm/services
[41]: /tracing/guide/injectors/
[43]: /getting_started/site/
[44]: https://kubernetes.io/docs/concepts/storage/volumes/#image
