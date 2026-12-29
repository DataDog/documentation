---
description: Modifiez l'ID de cluster d'un déploiement BYOC Logs directement ou via
  une migration progressive.
further_reading:
- link: /byoc-logs/install/
  tag: Documentation
  text: Installer BYOC Logs
- link: /byoc-logs/operate/monitoring/
  tag: Documentation
  text: Surveiller les BYOC Logs
title: Renommer un cluster BYOC Logs
---
## Présentation {#overview}

La valeur Helm `config.cluster_id` identifie un cluster BYOC Logs dans Datadog. La modification de cette valeur redémarre les nœuds du cluster.

Le renommage d'un cluster modifie ses noms d'index BYOC Logs de `byoc--<old_cluster_id>--<index_name>` à `byoc--<new_cluster_id>--<index_name>`. Mettez à jour les moniteurs et les dashboards qui utilisent les anciens noms d'index.

Utilisez la version du chart installé tout au long du renommage afin que l'opération ne mette pas également à niveau votre déploiement.

## Renommer avec downtime {#rename-with-downtime}

Utilisez cette procédure lorsque des échecs temporaires d'ingestion et de recherche sont acceptables.

1. Modifiez `config.cluster_id` dans le fichier de valeurs Helm :

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

2. Mettez à niveau la release Helm :

   ```shell
   helm upgrade <RELEASE_NAME> datadog/cloudprem \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE_NAME> \
     --values datadog-values.yaml
   ```

3. Attendez la fin du déploiement. Pendant le déploiement, les nœuds ayant des ID de cluster différents ne peuvent pas communiquer, ce qui peut interrompre l'ingestion et la recherche.
4. Vérifiez que tous les pods sont prêts et que l'ingestion et la recherche ont repris.

## Renommer sans downtime {#rename-without-downtime}

Utilisez `config.extra_cluster_ids` pour permettre aux nœuds utilisant les anciens et les nouveaux ID de cluster de communiquer pendant le renommage. Ces alias s'appliquent uniquement à la communication entre les nœuds ; ils ne conservent pas les anciens noms d'index Datadog. Terminez chaque déploiement avant de commencer le suivant.

Après chaque modification des valeurs Helm, mettez à niveau la release Helm avec la commande suivante :

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --version <CHART_VERSION> \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

1. Configurez les nœuds avec l'ancien ID de cluster pour accepter le nouvel ID de cluster :

   ```yaml
   config:
     cluster_id: <OLD_CLUSTER_ID>
     extra_cluster_ids:
       - <NEW_CLUSTER_ID>
   ```

2. Mettez à niveau la release Helm et attendez que le déploiement se termine.
3. Modifiez l'ID de cluster tout en conservant la compatibilité avec l'ancien ID de cluster :

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
     extra_cluster_ids:
       - <OLD_CLUSTER_ID>
   ```

4. Mettez à niveau la release Helm et attendez que le déploiement se termine.
5. Supprimez `extra_cluster_ids` :

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

6. Mettez à niveau la release Helm et attendez que le déploiement se termine.
7. Vérifiez que tous les pods sont prêts et que l'ingestion et la recherche restent disponibles.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}