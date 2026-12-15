---
title: Rename a BYOC for Logs Cluster
description: Change the cluster ID of a BYOC for Logs deployment directly or with a rolling migration.
further_reading:
- link: "/byoc-logs/install/"
  tag: "Documentation"
  text: "Install BYOC for Logs"
- link: "/byoc-logs/operate/monitoring/"
  tag: "Documentation"
  text: "Monitor BYOC for Logs"
---

## Overview

The `config.cluster_id` Helm value identifies a BYOC for Logs cluster in Datadog. Changing this value restarts the cluster nodes.

Renaming a cluster changes its BYOC for Logs index names from `byoc--<old_cluster_id>--<index_name>` to `byoc--<new_cluster_id>--<index_name>`. Update monitors and dashboards that use the old index names.

Use the installed chart version throughout the rename so that the operation does not also upgrade your deployment.

## Rename with downtime

Use this procedure when temporary ingestion and search failures are acceptable.

1. Change `config.cluster_id` in the Helm values file:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

2. Upgrade the Helm release:

   ```shell
   helm upgrade <RELEASE_NAME> datadog/cloudprem \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE_NAME> \
     --values datadog-values.yaml
   ```

3. Wait for the rollout to finish. During the rollout, nodes with different cluster IDs cannot communicate, which can interrupt ingestion and search.
4. Verify that all pods are ready and that ingestion and search have recovered.

## Rename without downtime

Use `config.extra_cluster_ids` to allow nodes with the old and new cluster IDs to communicate during the rename. These aliases apply only to communication between nodes; they do not preserve the old Datadog index names. Complete each rollout before starting the next one.

After each change to the Helm values, upgrade the release with the following command:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --version <CHART_VERSION> \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

1. Configure nodes with the old cluster ID to accept the new cluster ID:

   ```yaml
   config:
     cluster_id: <OLD_CLUSTER_ID>
     extra_cluster_ids:
       - <NEW_CLUSTER_ID>
   ```

2. Upgrade the Helm release and wait for the rollout to finish.
3. Change the cluster ID while retaining compatibility with the old cluster ID:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
     extra_cluster_ids:
       - <OLD_CLUSTER_ID>
   ```

4. Upgrade the Helm release and wait for the rollout to finish.
5. Remove `extra_cluster_ids`:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

6. Upgrade the Helm release and wait for the rollout to finish.
7. Verify that all pods are ready and that ingestion and search remain available.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
