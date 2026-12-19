---
title: Migrate to the DDOT Collector
description: Switch an upstream OpenTelemetry Collector on Kubernetes to the DDOT Collector by changing its container image, and switch back the same way.
further_reading:
- link: "/opentelemetry/setup/ddot_collector/"
  tag: "Documentation"
  text: "DDOT Collector"
- link: "/opentelemetry/setup/ddot_collector/kubernetes/"
  tag: "Documentation"
  text: "Install the DDOT Collector on Kubernetes"
---

{{< callout header="false" btn_hidden="true" >}}
The DDOT Collector is in Preview.
{{< /callout >}}

## Overview

Switch an upstream OpenTelemetry Collector on Kubernetes to the [DDOT Collector][1] by changing its container image. You keep your pipeline configuration. To switch back, restore the original image.

Your exporter stays the same. Pipelines that use the OTLP HTTP exporter keep working after the switch, and moving to the Datadog Exporter, which Datadog recommends for the DDOT Collector, is optional.

To set up a new Collector instead, see [Install the DDOT Collector on Kubernetes][2]. To run your pipeline alongside the Datadog Agent, see [Migrate to the Agent's Collector][3].

## Before you switch

1. Check that the DDOT Collector includes every component your configuration uses. Compare the receivers, processors, exporters, connectors, and extensions in your configuration with the [included components][4]. If your configuration uses a component that the DDOT Collector doesn't include, the Collector doesn't start.
1. Store your Datadog API key in a Kubernetes secret, as described in [Store your Datadog API key][5]. The DDOT Collector sends data about itself and its host to Datadog, so it needs the API key even if your pipelines don't use the Datadog Exporter.
1. Add these variables to the Collector's environment: `spec.env` for the Operator, `extraEnvs` for the Collector Helm chart, or `collectors.<COLLECTOR_NAME>.env` for kube-stack. You don't need to change your pipelines:

   ```yaml
   - name: DD_API_KEY
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: api-key
   - name: DD_SITE
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: site
   - name: K8S_NODE_NAME
     valueFrom:
       fieldRef:
         fieldPath: spec.nodeName
   - name: K8S_CLUSTER_NAME
     value: <CLUSTER_NAME>
   ```

   Replace `<CLUSTER_NAME>` with your cluster's name. With either Helm chart (Collector or kube-stack), leave out `K8S_NODE_NAME`. Both charts define `OTEL_K8S_NODE_NAME`, which the DDOT Collector also reads.

1. Add the cluster name to the `service.telemetry.resource` section of your Collector configuration:

   ```yaml
   service:
     telemetry:
       resource:
         k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
   ```

   The DDOT Collector names each node's host `<NODE_NAME>-<CLUSTER_NAME>`, so each node appears in Datadog as one host. With kube-stack, you can set the chart's `clusterName` value instead of `K8S_CLUSTER_NAME` and this section.

   On Amazon EKS, Google Kubernetes Engine (GKE), and Azure Kubernetes Service (AKS), the DDOT Collector can detect the cluster name from the cloud provider. There, you can skip `K8S_CLUSTER_NAME` and this section. To also add the detected cluster name to your telemetry, add the `resource_detection` processor to your pipelines. Keep the detector for your cloud provider:

   ```yaml
   processors:
     resource_detection:
       detectors: [eks] # or gcp, or aks
       eks:
         resource_attributes:
           k8s.cluster.name:
             enabled: true
       aks:
         resource_attributes:
           k8s.cluster.name:
             enabled: true
   ```

   On EKS, the detector needs the `ec2:DescribeInstances` permission. On AKS, it can't detect cluster names that contain underscores, or clusters with a custom infrastructure resource group. With the Collector Helm chart, you can enable the `resourceDetection` preset instead, for example with `presets.resourceDetection.eks.enabled: true`.

1. Choose an image tag, then replace `<DDOT_VERSION>` with it in the next steps. For available tags, see [datadog/ddot-collector][6] on Docker Hub.

   The latest release is `{{% version key="ddot_version" %}}`, which is based on OpenTelemetry Collector `v{{% version key="collector_version" %}}`. To keep the OpenTelemetry Collector version you already run, choose the matching DDOT version in [OpenTelemetry Collector versions][8].

   Use version 7.86.0 or later. Earlier versions can't build the host name from the variables above, and can exit when they can't detect a hostname.

## Change the image

{{< tabs >}}
{{% tab "Operator" %}}
In your `OpenTelemetryCollector` resource, set `spec.image`. This changes only this Collector:

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: <COLLECTOR_NAME>
spec:
  image: datadog/ddot-collector:<DDOT_VERSION>
```

Apply the change:

```shell
kubectl apply -f <COLLECTOR_FILE>
```
{{% /tab %}}
{{% tab "Helm" %}}
1. In your Collector chart values file, set `image.repository` and `image.tag`:

   ```yaml
   image:
     repository: datadog/ddot-collector
     tag: <DDOT_VERSION>
   ```

1. If your values file sets `command.name`, remove it. The DDOT Collector image doesn't include the upstream binaries, such as `otelcol-contrib`.
1. Find your release name and chart version. The `CHART` column shows the version, such as `opentelemetry-collector-{{% version key="otel_collector_chart_version" %}}`:

   ```shell
   helm list
   ```

1. Upgrade the release. Set `--version` to the chart version you already run, so the upgrade changes only the image:

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-collector \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```
{{% /tab %}}
{{% tab "Kube-stack" %}}
1. In your `opentelemetry-kube-stack` values file, set the Operator's default Collector image:

   ```yaml
   opentelemetry-operator:
     manager:
       collectorImage:
         repository: datadog/ddot-collector
         tag: <DDOT_VERSION>
   ```

   This image applies to every Collector in the release that doesn't set its own `image`.

1. Find your release name and chart version. The `CHART` column shows the version:

   ```shell
   helm list
   ```

1. Upgrade the release. Set `--version` to the chart version you already run, so the upgrade changes only the image:

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-kube-stack \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```

The Operator restarts, then updates each Collector. This can take a minute.
{{% /tab %}}
{{< /tabs >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">For FED, use the tag <code>&lt;DDOT_VERSION&gt;-fips</code> for the FIPS-compliant DDOT image. See <a href="/agent/configuration/fips-compliance/">FIPS compliance</a>.</div>
{{% /site-region %}}

## Check the switch

1. Wait for the new pods to run. Replace `<DAEMONSET_NAME>` with the name of your Collector's DaemonSet:
   - Operator: `<COLLECTOR_NAME>-collector`
   - Collector Helm chart: `<RELEASE_NAME>-opentelemetry-collector-agent`
   - Kube-stack: `<RELEASE_NAME>-<COLLECTOR_NAME>-collector`

   ```shell
   kubectl rollout status daemonset/<DAEMONSET_NAME> --timeout=5m
   ```

1. Check that the pods run the DDOT Collector image:

   ```shell
   kubectl get daemonset <DAEMONSET_NAME> -o jsonpath='{.spec.template.spec.containers[0].image}'
   ```

1. Check that your data reaches Datadog, as described in [Verify the setup][7]. If the pods don't start, see [Troubleshooting](#troubleshooting).

## Switch back

Restore the image you used before, and apply the change the same way: with `kubectl apply` for the Operator, or `helm upgrade` for a Helm chart. For the Operator, you can also remove `spec.image` to use the Operator's default image. If you removed `command.name` from Collector chart values, restore it.

The variables and the `k8s.cluster.name` telemetry resource attribute you added for the DDOT Collector can stay. The upstream Collector ignores the variables and adds the attribute to its own telemetry.

## Troubleshooting

Check the Collector's logs for these errors:

```shell
kubectl logs daemonset/<DAEMONSET_NAME>
```

`'receivers' unknown type: "<NAME>"`
: Your configuration uses a component that the DDOT Collector doesn't include. The error names the component type, such as `receivers` or `exporters`. Remove the component, or switch back.

`panic: config was not properly validated`
: The Collector can't find its API key. Check that `DD_API_KEY` is set from your secret, and that the secret is in the Collector's namespace.

`unable to reliably determine the host name`
: Check that the image tag is 7.86.0 or later, and that the Collector reads the node name, as described in [Before you switch](#before-you-switch). With the Operator, set `K8S_NODE_NAME` from `spec.nodeName`.

`exec: "/otelcol-contrib": stat /otelcol-contrib: no such file or directory`
: Your Collector chart values set `command.name`. Remove it.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/ddot_collector/
[2]: /opentelemetry/setup/ddot_collector/kubernetes/
[3]: /opentelemetry/migrate/ddot_collector/
[4]: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
[5]: /opentelemetry/setup/ddot_collector/kubernetes/#store-your-datadog-api-key
[6]: https://hub.docker.com/r/datadog/ddot-collector/tags
[7]: /opentelemetry/setup/ddot_collector/kubernetes/#verify-the-setup
[8]: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-versions
