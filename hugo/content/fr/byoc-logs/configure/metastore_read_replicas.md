---
description: Apprenez à configurer un metastore en lecture seule reposant sur une
  réplique en lecture de la base de données pour augmenter la capacité de recherche
  dans BYOC for Logs
further_reading:
- link: /byoc-logs/configure/
  tag: Documentation
  text: Configurer BYOC for Logs
- link: /byoc-logs/operate/sizing/
  tag: Documentation
  text: Dimensionnez votre cluster
- link: /byoc-logs/operate/best_practices/
  tag: Documentation
  text: Bonnes pratiques
title: Répliques en lecture du metastore
---
## Présentation {#overview}

Par défaut, les indexeurs et les moteurs de recherche d'un cluster BYOC (Bring Your Own Cloud) for Logs lisent toutes les métadonnées des index dans la même base de données du metastore. Vous pouvez déployer un metastore en lecture seule reposant sur une réplique en lecture de la base de données afin que les moteurs de recherche interrogent cette réplique à la place. Cela permet d'augmenter la capacité de traitement des requêtes de recherche indépendamment de l'indexation et d'isoler le circuit de recherche de celui de l'indexation.

## Prérequis : une réplique en lecture de la base de données {#prerequisite-a-read-replica-database}

Préparez une ou plusieurs instances de réplique en lecture pour la base de données PostgreSQL de votre metastore.

<div class="alert alert-info">Si vous utilisez Amazon Aurora, utilisez un endpoint de lecture plutôt que l'endpoint d'une réplique en lecture individuelle. Un endpoint de lecture répartit la charge entre les répliques disponibles et offre une meilleure disponibilité.</div>

## Créer un secret Kubernetes pour la réplique en lecture {#create-a-kubernetes-secret-for-the-read-replica}

Le metastore en lecture seule nécessite une variable d'environnement nommée `QW_METASTORE_READ_REPLICA_URI`. Attribuez-lui l'URI de connexion de votre ou de vos instances de réplique en lecture, comme pour `QW_METASTORE_URI` du metastore principal. Stockez cette URI dans un secret Kubernetes de votre espace de noms BYOC :

```shell
kubectl create secret generic byoclogs-metastore-read-replica-uri \
-n <NAMESPACE_NAME> \
--from-literal QW_METASTORE_READ_REPLICA_URI="postgres://<USERNAME>:<PASSWORD>@<READ_REPLICA_ENDPOINT>:<PORT>/<DATABASE>"
```

## Déployer le metastore en lecture seule {#deploy-the-read-only-metastore}

Ajoutez une section `metastore_ro` à votre fichier `datadog-values.yaml` pour déployer le metastore en lecture seule. Au minimum, définissez `metastore_ro.enabled` sur `true` et configurez `extraEnvFrom` pour qu'il fasse référence au secret que vous avez créé :

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
metastore_ro:
  enabled: true
  extraEnvFrom:
    - secretRef:
        name: byoclogs-metastore-read-replica-uri
{{< /code-block >}}

<div class="alert alert-info">Définissez les éléments restants <code>metastore_ro</code> paramètres (tels que <code>podSize</code>, les demandes et limites de ressources, ainsi que le placement des nœuds) pour qu’ils correspondent à la <code>metastore</code> configuration.</div>

Mettez à niveau votre version du chart Helm pour appliquer la modification :

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

Une fois la mise à niveau terminée, les moteurs de recherche utilisent le metastore en lecture seule pour traiter les requêtes de recherche, tandis que les indexeurs continuent d'utiliser le metastore principal.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}