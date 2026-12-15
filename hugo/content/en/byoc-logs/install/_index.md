---
title: Install BYOC for Logs
description: Learn how to deploy BYOC for Logs on various platforms and environments
aliases:
  - /cloudprem/install/
---

## Overview

BYOC (Bring Your Own Cloud) for Logs requires **Kubernetes** for production deployments. It is supported on Amazon EKS, Google GKE, and Azure AKS. A [Docker installation][2] is also available for local evaluation and testing only.

<div class="alert alert-warning">
<strong>Docker is for evaluation only.</strong> The Docker installation method is designed for exploring BYOC for Logs features locally. For production workloads, deploy on a supported Kubernetes platform.
</div>

## Prerequisites

Choose a deployment method before preparing your environment:

| Method | Platforms | Connection to Datadog | Scope |
|---|---|---|---|
| [Datadog Operator][3] | AWS EKS | Reverse connection | New deployments with Operator v1.33.0 or later. Manages the engine and Workers for existing Observability Pipelines. |
| [BYOC and Worker Helm charts][4] | Amazon EKS, Google GKE, Azure AKS | Reverse connection; Ingress where supported by the platform guide | Install and configure the engine and Workers separately. |
| [Docker][2] | Local environment | Reverse connection | Evaluation only. |

The Operator does not provision object storage, PostgreSQL, IAM roles, or Observability Pipeline definitions. The Operator supports only Amazon EKS. The following platform requirements apply to all deployment methods.

<div class="alert alert-info">
If you don't see the BYOC for Logs entry in the Logs menu, contact your Datadog account team to activate BYOC for Logs on your account.
</div>

### Cluster ID

Set `config.cluster_id` in the BYOC for Logs Helm values to a meaningful, stable identifier for the cluster. The cluster ID forms part of each BYOC for Logs index name:

```
byoc--<cluster_id>--<index_name>
```

These index names appear under {{< ui >}}BYOC INDEXES{{< /ui >}} in Log Explorer and can be used in monitor and dashboard queries.

Configure the cluster ID in the Helm values:

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

Changing the cluster ID after installation changes the BYOC for Logs index names and can interrupt ingestion and search. To change it, follow [Rename a BYOC for Logs cluster][5].

### Kubernetes cluster requirements

| Requirement            | Details                                                                                  |
|------------------------|------------------------------------------------------------------------------------------|
| **Kubernetes Version** | 1.25 or higher                                                                           |
| **Supported Platforms** | - AWS EKS<br>- Google GKE<br>- Azure AKS |
| **Metadata Storage**   | PostgreSQL database                                                                      |
| **Recommended PostgreSQL Options** | - AWS: RDS PostgreSQL<br>- GCP: Cloud SQL for PostgreSQL<br>- Azure: Azure Database for PostgreSQL<br>- Self-hosted: PostgreSQL with persistent storage |

### Object storage
BYOC for Logs supports the following object storage types:
- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

## Cloud-managed Kubernetes

{{< whatsnext desc="Select the installation guide that matches your environment:">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Install on AWS EKS with the Datadog Operator{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}Install on AWS EKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Install on Azure AKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}Install on GCP GKE{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}Install locally with Docker for testing{{< /nextlink >}}
{{< /whatsnext >}}

[2]: /byoc-logs/install/docker/
[3]: /byoc-logs/install/datadog_operator/
[4]: /byoc-logs/install/aws_eks/
[5]: /byoc-logs/operate/rename_cluster/
