---
title: Install BYOC for Logs
description: Learn how to deploy BYOC for Logs on various platforms and environments
aliases:
  - /cloudprem/install/
---

<!--
DRAFT NOTES (delete before merge)
- "TBD" marks facts that the BYOC team must fill in from test results.
- TODO comments and Lorem ipsum text mark content that is still missing.
-->

## Overview

BYOC (Bring Your Own Cloud) for Logs requires **Kubernetes** for production deployments. Datadog tested BYOC on three cloud-managed and three on-premises Kubernetes distributions. See [Tested Kubernetes distributions](#tested-kubernetes-distributions) for the full list.

A [Docker installation][2] is also available for local evaluation and testing only.

<div class="alert alert-warning">
<strong>Docker is for evaluation only.</strong> The Docker installation method is designed for exploring BYOC features locally. For production workloads, deploy on a tested Kubernetes distribution.
</div>

## Tested Kubernetes distributions {#tested-kubernetes-distributions}

Datadog tested BYOC on the following Kubernetes distributions. Each distribution works with the BYOC and Worker Helm charts. Amazon EKS also works with the Datadog Operator.

### Cloud-managed Kubernetes {#tested-cloud-managed}

| Distribution | Tested Kubernetes versions | Datadog Operator | Helm charts |
|---|---|---|---|
| Amazon Elastic Kubernetes Service (EKS) | TBD | Supported | Supported |
| Azure Kubernetes Service (AKS) | TBD | Not supported | Supported |
| Google Kubernetes Engine (GKE) | TBD | Not supported | Supported |

### On-premises Kubernetes {#tested-on-premises}

| Distribution | Tested Kubernetes versions | Datadog Operator | Helm charts |
|---|---|---|---|
| Red Hat OpenShift | TBD | Not supported | Supported |
| SUSE Rancher Prime RKE2 and K3s | TBD | Not supported | Supported |
| VMware vSphere Kubernetes Service (VKS) | TBD | Not supported | Supported |

<div class="alert alert-info">
<strong>Version support.</strong> Datadog actively supports the versions of each on-premises distribution that the vendor has not declared end of life (EOL). Older versions can work, but Datadog does not support them. For example, Red Hat OpenShift 4.2 can work, but it is not supported.
</div>

Red Hat OpenShift needs custom Helm parameters. See [Red Hat OpenShift](#openshift).

On-premises clusters have no managed object storage or managed PostgreSQL service. Provide both before you install BYOC. See [Kubernetes cluster requirements](#kubernetes-cluster-requirements) and [Object storage](#object-storage).

## Prerequisites

Choose a deployment method before you prepare your environment:

| Method | Platforms | Connection to Datadog | Scope |
|---|---|---|---|
| [Datadog Operator][3] | Amazon EKS | Reverse connection | New deployments with Operator v1.33.0 or later. Manages the engine and Workers for existing Observability Pipelines. |
| [BYOC and Worker Helm charts][4] | All tested Kubernetes distributions | Reverse connection; Ingress where supported by the platform guide | Install and configure the engine and Workers separately. |
| [Docker][2] | Local environment | Reverse connection | Evaluation only. |

The Operator does not provision object storage, PostgreSQL, IAM roles, or Observability Pipeline definitions. The Operator supports only Amazon EKS. The following platform requirements apply to all deployment methods.

<div class="alert alert-info">
If you don't see the BYOC entry in the Logs menu, contact your Datadog account team to activate BYOC on your account.
</div>

### Cluster ID

Set `config.cluster_id` in the BYOC Helm values to a meaningful, stable identifier for the cluster. The cluster ID forms part of each BYOC index name:

```
byoc--<cluster_id>--<index_name>
```

These index names appear under {{< ui >}}BYOC INDEXES{{< /ui >}} in Log Explorer. You can use them in monitor and dashboard queries.

Configure the cluster ID in the Helm values:

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

Changing the cluster ID after installation changes the BYOC index names. This change can interrupt ingestion and search. To change the cluster ID, follow [Rename a BYOC for Logs cluster][5].

### Kubernetes cluster requirements {#kubernetes-cluster-requirements}

| Requirement | Details |
|---|---|
| **Kubernetes Version** | 1.25 or higher |
| **Supported Platforms** | See [Tested Kubernetes distributions](#tested-kubernetes-distributions). |
| **Metadata Storage** | PostgreSQL database |
| **Recommended PostgreSQL Options** | - AWS: RDS PostgreSQL<br>- GCP: Cloud SQL for PostgreSQL<br>- Azure: Azure Database for PostgreSQL<br>- Self-hosted: PostgreSQL with persistent storage |

### Object storage {#object-storage}

BYOC supports the following object storage types:

- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

Datadog also tested the following on-premises object storage systems. These systems use the S3 (Simple Storage Service) API.

| Object storage | Tested versions | Helm charts |
|---|---|---|
| MinIO AIStor | TBD | Supported |
| Scality RING | TBD | Supported |
| NetApp StorageGRID | TBD | Supported |

<div class="alert alert-info">
<strong>Version support.</strong> Datadog actively supports the versions of each storage system that the vendor has not declared EOL. Older versions can work, but Datadog does not support them.
</div>

### MinIO AIStor {#minio-aistor}

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

#### Requirements {#minio-aistor-requirements}

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.

#### Helm values {#minio-aistor-helm-values}

```yaml
# Lorem ipsum dolor sit amet, consectetur adipiscing elit.
# TODO: Add the object storage parameters for MinIO AIStor.
```

#### Validation {#minio-aistor-validation}

Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

### Scality RING {#scality-ring}

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

#### Requirements {#scality-ring-requirements}

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.

#### Helm values {#scality-ring-helm-values}

```yaml
# Lorem ipsum dolor sit amet, consectetur adipiscing elit.
# TODO: Add the object storage parameters for Scality RING.
```

#### Validation {#scality-ring-validation}

Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

### NetApp StorageGRID {#netapp-storagegrid}

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

#### Requirements {#netapp-storagegrid-requirements}

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.

#### Helm values {#netapp-storagegrid-helm-values}

```yaml
# Lorem ipsum dolor sit amet, consectetur adipiscing elit.
# TODO: Add the object storage parameters for NetApp StorageGRID.
```

#### Validation {#netapp-storagegrid-validation}

Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

## Install on cloud-managed Kubernetes {#cloud-managed-kubernetes}

{{< whatsnext desc="Select the installation guide that matches your environment:">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Install on Amazon EKS with the Datadog Operator{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}Install on Amazon EKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Install on Azure AKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}Install on GCP GKE{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}Install locally with Docker for testing{{< /nextlink >}}
{{< /whatsnext >}}

## Install on on-premises Kubernetes {#on-premises-kubernetes}

Install BYOC on an on-premises distribution with the BYOC and Worker Helm charts. Apply the settings for your distribution before you install.

<!-- TODO: Confirm the install steps for on-premises clusters. Candidate guide: /byoc-logs/install/custom_k8s/. Confirm it applies, then link it here. -->

### Red Hat OpenShift {#openshift}

BYOC needs custom parameters in the Helm values to run correctly on OpenShift. Add these parameters to your Helm values file before you install.

<!-- TODO: Describe why OpenShift needs these parameters (one or two sentences). -->

#### Helm values for OpenShift {#openshift-helm-values}

Add the following parameters to the BYOC Helm values:

```yaml
# TODO: Add the OpenShift parameters for the BYOC chart.
```

If you also install the Observability Pipelines Worker chart, add the following parameters to its values:

```yaml
# TODO: Add the OpenShift parameters for the Worker chart. Remove this block if none are needed.
```

<!-- TODO: Explain each parameter in a short list or table (name, purpose, default). -->
<!-- TODO: Add the OpenShift versions where these parameters were tested. -->
<!-- TODO: Add the install command that uses the values file. -->

### SUSE Rancher Prime RKE2 and K3s {#suse-rancher-prime}

<!-- TODO: Add BYOC settings for SUSE Rancher Prime RKE2 and K3s. Say if RKE2 and K3s need different settings. -->

### VMware vSphere Kubernetes Service (VKS) {#vks}

<!-- TODO: Add BYOC settings for VKS. -->

[2]: /byoc-logs/install/docker/
[3]: /byoc-logs/install/datadog_operator/
[4]: /byoc-logs/install/aws_eks/
[5]: /byoc-logs/operate/rename_cluster/
