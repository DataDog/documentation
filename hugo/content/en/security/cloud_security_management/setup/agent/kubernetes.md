---
title: Setting up Cloud Security on Kubernetes
code_lang: kubernetes
type: multi-code-lang
code_lang_weight: 60 # a number that represents relative weight.
aliases:
  - /security/cloud_security_management/setup/csm_cloud_workload_security/agent/kubernetes/
  - /security/cloud_security_management/setup/csm_pro/agent/kubernetes/
  - /security/cloud_security_management/setup/csm_enterprise/agent/kubernetes/
---

Use the following instructions to enable Misconfigurations and Vulnerabilities with the Unified Datadog Agent on Kubernetes.

This deployment provides Agent-based workload context. It is distinct from Agentless image discovery, which can use the Datadog Cluster Agent to identify images used by Kubernetes workloads but does not provide full Kubernetes observability. For more information, see [Cloud Security Coverage and Data Collection Methods][12].

{{< partial name="security-platform/CSW-billing-note.html" >}}

## Prerequisites

- Latest Datadog Agent version. For installation instructions, see [Getting Started with the Agent][5] or install the Agent from the [Datadog UI][6].

**Note**: SBOM collection is not compatible with the image streaming feature in Google Kubernetes Engine (GKE). To disable it, see the [Disable Image streaming][7] section of the GKE docs.

## Installation

{{< tabs >}}

{{% tab "Datadog Operator" %}}

1. Add the following to the `spec` section of the `datadog-agent.yaml` file:

    ```yaml
    # datadog-agent.yaml file
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      features:
        # Enables Misconfigurations
        cspm:
          enabled: true
          hostBenchmarks:
            enabled: true

        # Enables Software Bill of Materials (SBOM) collection
        sbom:
          enabled: true

          # Enables container image vulnerability scanning
          containerImage:
            enabled: true
            # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
            analyzers: ["os", "languages"]
            # Uncomment the following line on containerd nodes, such as GKE and EKS nodes
            # uncompressedLayersSupport: true

          # Enables host vulnerability scanning
          host:
            enabled: true
            # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
            analyzers: ["os", "languages"]

          # Enables runtime package prioritization (Agent 7.79+)
          # See Runtime Package Prioritization section below.
          enrichment:
            usage:
              enabled: true
    ```

2. Apply the changes and restart the Agent.

{{% /tab %}}

{{% tab "Helm" %}}

1. Add the following to the `datadog` section of the `datadog-values.yaml` file:

    ```yaml
    # datadog-values.yaml file
    datadog:
      securityAgent:
        # Enables Misconfigurations
        compliance:
          enabled: true
          host_benchmarks:
            enabled: true

      # Enables Software Bill of Materials (SBOM) collection
      sbom:
        # Enables container image vulnerability scanning
        containerImage:
          enabled: true
          # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
          analyzers: ["os", "languages"]

        # Enables host vulnerability scanning
        host:
          enabled: true
          # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
          analyzers: ["os", "languages"]

        # Enables runtime package prioritization (Agent 7.79+)
        # See Runtime Package Prioritization section below.
        enrichment:
          usage:
            enabled: true
    ```

2. Restart the Agent.

{{% /tab %}}

{{% tab "DaemonSet" %}}

1. Add the following environment variables to every Agent container in the `daemonset.yaml` file, including `agent`, `security-agent`, and `system-probe`. These variables enable Misconfigurations, Cloud Security Vulnerabilities, and runtime package prioritization.

    ```yaml
    - name: DD_COMPLIANCE_CONFIG_ENABLED
      value: "true"
    - name: DD_COMPLIANCE_CONFIG_HOST_BENCHMARKS_ENABLED
      value: "true"
    - name: DD_SBOM_ENABLED
      value: "true"
    - name: DD_SBOM_CONTAINER_IMAGE_ENABLED
      value: "true"
    - name: DD_SBOM_HOST_ENABLED
      value: "true"
    - name: DD_SBOM_ENRICHMENT_USAGE_ENABLED
      value: "true"
    - name: HOST_ROOT
      value: /host/root
    ```

   If your DaemonSet mounts the host root at a different path, set `HOST_ROOT` to that mount path in each Agent container.

2. If the `agent` container already mounts the host root, skip this step. Otherwise, mount the host root, read-only, in the `agent` container at the `HOST_ROOT` path. If the pod already has a `hostPath` volume for `/`, mount that volume instead of adding one. The Agent scans host packages from this path, and Agent 7.87 and later also scan container images in place from the container runtime storage under it.

    ```yaml
      # Source: datadog/templates/daemonset.yaml
      apiVersion: apps/v1
      kind: DaemonSet
      [...]
      spec:
        [...]
        template:
          [...]
          spec:
            containers:
            [...]
              - name: agent
                [...]
                volumeMounts:
                  - name: hostroot
                    mountPath: /host/root
                    readOnly: true
            volumes:
              - name: hostroot
                hostPath:
                  path: /
    ```

3. Set `hostPID: true` in the pod spec for Misconfigurations and runtime package prioritization, and add the following `securityContext` to the `agent` container. Agent 7.86 and earlier use the `SYS_ADMIN` capability to mount containerd images. Agent 7.87 and later use it to find the directories that a later layer of a containerd image replaced.

    ```yaml
      # Source: datadog/templates/daemonset.yaml
      apiVersion: apps/v1
      kind: DaemonSet
      [...]
      spec:
        [...]
        template:
          [...]
          spec:
            hostPID: true
            containers:
            [...]
              - name: agent
                [...]
                securityContext:
                  capabilities:
                    add:
                      - SYS_ADMIN
                  readOnlyRootFilesystem: true
    ```

   For Agent 7.86 and earlier versions, also configure the `agent` container as follows:
   - On containerd nodes that discard compressed layers, such as GKE and EKS nodes, the image export of these versions fails. To scan images through a mount instead, set `DD_SBOM_CONTAINER_IMAGE_USE_MOUNT` to `"true"`, and set `appArmorProfile` to `type: Unconfined` in the `securityContext`.
   - On CRI-O nodes, set `DD_SBOM_CONTAINER_IMAGE_OVERLAYFS_DIRECT_SCAN` to `"true"`. Agent 7.65 to 7.86 scan CRI-O images only with it.

   Agent 7.87 and later ignore `DD_SBOM_CONTAINER_IMAGE_USE_MOUNT`, log a warning while it is set, and scan under the default AppArmor profile. After you upgrade, remove the variable and the unconfined profile.

4. Restart the Agent.

{{% /tab %}}

{{< /tabs >}}

**Note**: On containerd nodes, Agent 7.87 and later need the `SYS_ADMIN` capability to find the directories that a later image layer replaced. Helm chart 3.76.0 and later grant it by default. With the Datadog Operator, set `features.sbom.containerImage.uncompressedLayersSupport` to `true`, and leave `overlayFSDirectScan` at `false`. For more information, see [Packages from replaced directories][13].

**Note**: `enrichment.usage.enabled: true` requires Datadog Agent **7.79.0 or later**. See the [Runtime Package Prioritization](#runtime-package-prioritization) section for requirements.

**Note**: The `languages` analyzer requires Datadog Agent **7.70 or later**. When enabled, it detects vulnerabilities in application libraries managed by the package managers below, in addition to OS packages. When the `analyzers` field is omitted, Datadog only scans OS packages for container images.

### Supported application library package managers

{{% csm-language-package-managers %}}

## Runtime Package Prioritization

{{% csm-runtime-package-prioritization %}}
- Datadog Agent **7.81.0 or later** is recommended for the most complete signal coverage.
- On Bottlerocket nodes, the `spc_t` SELinux type for `system-probe`. Bottlerocket's SELinux policy limits an unprivileged container to the files of its own pod. Without this type, only the Agent's own image receives runtime signals. The tabs below show how to set it.

{{< tabs >}}

{{% tab "Datadog Operator" %}}

Add the `enrichment` block to the `sbom` section of your `datadog-agent.yaml` file:

```yaml
spec:
  features:
    sbom:
      enabled: true
      containerImage:
        enabled: true
      # Enables runtime package prioritization (Agent 7.79+)
      enrichment:
        usage:
          enabled: true
```

If your nodes run Bottlerocket, also set the SELinux type of the node Agent pod. This override replaces the security context of the pod, so keep `runAsUser: 0`:

```yaml
spec:
  override:
    nodeAgent:
      securityContext:
        runAsUser: 0
        seLinuxOptions:
          user: system_u
          role: system_r
          type: spc_t
          level: s0
```

Apply the changes and restart the Agent.

{{% /tab %}}

{{% tab "Helm" %}}

Add the `enrichment` block to the `sbom` section of your `datadog-values.yaml` file:

```yaml
datadog:
  sbom:
    containerImage:
      enabled: true
    # Enables runtime package prioritization (Agent 7.79+)
    enrichment:
      usage:
        enabled: true
```

If your nodes run Bottlerocket, also add the following to your `datadog-values.yaml` file:

```yaml
agents:
  containers:
    systemProbe:
      securityContext:
        seLinuxOptions:
          user: system_u
          role: system_r
          type: spc_t
          level: s0
```

Restart the Agent.

{{% /tab %}}

{{% tab "DaemonSet" %}}

Set `hostPID: true` in the pod spec, and add the following environment variables to every Agent container in your `daemonset.yaml` file, including `agent`, `security-agent`, and `system-probe`:

```yaml
# Pod spec
hostPID: true

# Add to each Agent container's env section.
- name: DD_SBOM_ENABLED
  value: "true"
- name: DD_SBOM_CONTAINER_IMAGE_ENABLED
  value: "true"
- name: DD_SBOM_ENRICHMENT_USAGE_ENABLED
  value: "true"
```

If your nodes run Bottlerocket, also add `seLinuxOptions` to the security context of the `system-probe` container:

```yaml
# system-probe container
securityContext:
  seLinuxOptions:
    user: system_u
    role: system_r
    type: spc_t
    level: s0
```

Restart the Agent.

{{% /tab %}}

{{< /tabs >}}

To verify the setup, filter vulnerability findings by [runtime signals][10].

[5]: /getting_started/agent
[6]: https://app.datadoghq.com/account/settings/agent/latest
[7]: https://cloud.google.com/kubernetes-engine/docs/how-to/image-streaming#disable
[10]: /security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/#filter-findings-by-runtime-signals
[12]: /security/cloud_security_management/setup/coverage_data_collection_methods/
[13]: /security/cloud_security_management/troubleshooting/vulnerabilities/#packages-from-replaced-directories
