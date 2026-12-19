---
title: Troubleshooting Cloud Security Vulnerabilities
aliases:
  - /security/vulnerabilities/troubleshooting/
further_reading:
- link: "/containers/monitoring/container_images/#enable-sbom-collection"
  tag: "Documentation"
  text: "Enable SBOM collection in Cloud Security Vulnerabilities"
- link: "/security/cloud_security_management/setup/agent/"
  tag: "Documentation"
  text: "Setting up host vulnerabilities"
- link: "https://www.datadoghq.com/blog/datadog-container-image-view/"
  tag: "Blog"
  text: "Enhance your troubleshooting workflow with Container Images in Datadog Container Monitoring"
---

## Overview

If you experience issues with Cloud Security Vulnerabilities, use the following troubleshooting guidelines. If you need further assistance, contact [Datadog support][1].

## Error messages

### Disk space requirements

Before scanning a container image, the Datadog Agent checks that the disk has at least the minimum free space set by `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK`. The default is 10 MB in Agent 7.82 and later, and 1 GB in earlier versions. An image export also needs free disk space of at least 120% of the image size. Agent 7.87 and later scan containerd, CRI-O, and Docker overlay2 images in place. They export a containerd or Docker overlay2 image only when they can't read its layers. They also export every other Docker image, such as those in Docker's containerd image store. Earlier versions export Docker and containerd images by default.

The resulting error appears as:
```sh
Error: failed to check current disk usage: not enough disk space to safely collect sbom, 5242880 available, 10485760 required
```

Or, for an image export with Agent 7.87 and later:
```sh
not enough disk space to export the image, 524288000 available, 1258291200 required
```

Workaround:

- Increase the available disk space to at least the `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK` value. For image exports, also increase it to at least 120% of the size of your largest container image.
- If your disk has less free space than the minimum but enough for your images, decrease the minimum with the `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK` environment variable.

### Uncompressed container image layers

Certain Kubernetes distributions (such as Amazon EKS, minikube, and kind) configure containerd to discard the compressed layers of an image after unpacking them. The Agent can't export these images to scan them.

Agent 7.87 and later scan images in place from the unpacked layers in the container runtime storage, which the Agent container must mount. When the Agent can't read the layers of an image there, it exports the image. Before the first such export, the Agent logs a warning that starts with:

```sh
Exporting containerd images for SBOM scans, since the Agent cannot read their layers in place
```

Docker hosts log the same warning for Docker images, starting with `Exporting Docker images for SBOM scans`. Docker exports succeed, at the disk cost described in [Disk space requirements](#disk-space-requirements).

When the warning ends with `image is not unpacked for snapshotter overlayfs`, another snapshotter holds the image, as with [GKE image streaming](#gke-image-streaming).

The export fails for an image whose compressed layers are gone. Agent 7.82 and later log a message that contains:

```sh
layer <LAYER_DIGEST> not in content store
```

Agent 7.71 to 7.81 log a message that starts with `SBOM generation failed for image:`. Earlier versions report errors such as:

```sh
ERROR | (pkg/workloadmeta/collectors/internal/containerd/image_sbom_trivy.go:80 in func2) | Failed to generate SBOM for containerd image: unable to marshal report to sbom format, err: analyze error: failed to analyze layer:  : unable to get uncompressed layer
```

The workaround for this issue is one of the following:
- For Helm: set `datadog.sbom.containerImage.uncompressedLayersSupport` to `true`, its default from chart 3.76.0. It mounts the container runtime storage in the Agent container.
- For Datadog Operator: set `features.sbom.containerImage.uncompressedLayersSupport` to `true` in your DatadogAgent CRD.
- For a DaemonSet: mount the host root in the `agent` container at the `HOST_ROOT` path, as the [Kubernetes setup][6] shows. Agent 7.86 and earlier also need the mount scan settings that the setup page lists for them.
- For containerd: set `discard_unpacked_layers=false` in the containerd configuration file, so that containerd keeps the compressed layers it downloads. Apply the setting to new nodes: containerd skips the download of a layer that it already unpacked.

### Packages from replaced directories

An image layer can replace a directory of the layers below it. On containerd, Agent 7.87 and later need the `SYS_ADMIN` capability to find these directories when they scan images in place. Without it, the SBOM of an image can list the packages of a replaced directory, and the Agent logs once:

```sh
SBOMs of images scanned in place can list packages from directories that a later image layer replaced: reading the opaque markers of containerd layers needs the SYS_ADMIN capability in the host user namespace
```

Agent 7.62 to 7.86 list these packages in images that they scan in place: CRI-O images, and Docker and containerd images with `DD_SBOM_CONTAINER_IMAGE_OVERLAYFS_DIRECT_SCAN` (`overlayFSDirectScan` in Helm and the Operator). Upgrade to Agent 7.87 or later.

To grant the capability on containerd nodes:
- For Helm: set `datadog.sbom.containerImage.uncompressedLayersSupport` to `true`, its default from chart 3.76.0, and leave `overlayFSDirectScan` at `false`.
- For Datadog Operator: set `features.sbom.containerImage.uncompressedLayersSupport` to `true` in your DatadogAgent CRD, and leave `overlayFSDirectScan` at `false`.
- For a DaemonSet: add `SYS_ADMIN` to the capabilities of the `agent` container, as the [Kubernetes setup][6] shows.

With `uncompressedLayersSupport`, Datadog Operator versions before 1.34 and Helm chart versions before 3.283.1 also set `DD_SBOM_CONTAINER_IMAGE_USE_MOUNT` and run the Agent container unconfined. Chart 3.283.1 and later do so only for an Agent they read as older than 7.87.0, such as the tags `7` and `latest` while the chart's default Agent is older. Agent 7.87 and later ignore that variable and scan in place. While it is set, they log at startup a warning that begins with `sbom.container_image.use_mount is deprecated`. To clear it with Helm, upgrade the chart to 3.283.1 or later and set `agents.image.tag` to a full version, such as `7.87.0`.

### GKE image streaming

Datadog doesn't support image streaming with Google Kubernetes Engine (GKE). If you have that option enabled in GKE, your Agent can't generate container SBOMs.

The Agent logs a message that contains:

```sh
unable to scan image named: <IMAGE_NAME>, image is not unpacked
```

Agent 7.87 and later log it at most once. It ends the warning that starts with `Exporting containerd images for SBOM scans` when the first image they export is a streamed one. Earlier versions log it for each image that they scan through a mount, or in place with `DD_SBOM_CONTAINER_IMAGE_OVERLAYFS_DIRECT_SCAN`.

The workaround for this issue is to disable image streaming in GKE. For more information, see the [Disable Image streaming][5] section of the GKE docs.

## Disable Cloud Security Vulnerabilities

In the `datadog-values.yaml` file for the Agent, set the following configuration settings to `false`:

```
# datadog-values.yaml file
datadog:
  sbom:
    # Disables Cloud Security Vulnerabilities for container images
    containerImage:
      enabled: false

    # Disables Cloud Security Vulnerabilities for hosts
    host:
      enabled: false

  # Disables container image collection
  # Datadog Helm chart 3.46.0 and later enables image collection by default
  containerImageCollection:
    enabled: false
```

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /help/
[5]: https://cloud.google.com/kubernetes-engine/docs/how-to/image-streaming#disable
[6]: /security/cloud_security_management/setup/agent/kubernetes/?tab=daemonset
