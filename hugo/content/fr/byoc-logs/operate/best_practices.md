---
description: Recommandations pour exécuter BYOC for Logs de manière fiable en production.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: Documentation
  text: Dimensionnement du cluster
- link: /byoc-logs/operate/monitoring/
  tag: Documentation
  text: Surveiller BYOC for Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentation
  text: Dépannage
title: Bonnes pratiques de production pour BYOC for Logs
---
## Présentation {#overview}

Cette page présente les bonnes pratiques opérationnelles pour exécuter BYOC (Bring Your Own Cloud) for Logs en production afin d'aider à réduire les problèmes de déploiement courants.

## Activer la surveillance dès le début {#enable-monitoring-from-the-start}

Configurez la surveillance BYOC avant d'envoyer du trafic de production. Sans surveillance, il est difficile de diagnostiquer les problèmes d'ingestion ou de recherche.

1. Déployez le Datadog Agent (ou DogStatsD autonome) dans le même cluster que BYOC.
2. Vérifiez que les métriques BYOC apparaissent dans le [dashboard prêt à l'emploi][1].
3. Vérifiez que les métriques clés remontent : `indexed_events.count`, `search_requests.count`, `disk.available_space.gauge`.

Consultez [Surveiller BYOC for Logs][2] pour des instructions de configuration détaillées.

## Utiliser le paramètre Helm podSize {#use-the-podsize-helm-parameter}

Utilisez toujours les paramètres `indexer.podSize` et `searcher.podSize` dans le chart Helm au lieu de définir manuellement les limites de ressources CPU et mémoire.

Le paramètre `podSize` configure automatiquement les paramètres spécifiques aux composants (tailles de cache, limites de file d'attente, paramètres de recherche simultanée) qui sont optimisés pour chaque niveau. La définition manuelle des ressources sans ces valeurs optimisées peut entraîner une dégradation des performances.

```yaml
indexer:
  podSize: xlarge   # 4 vCPUs, 16 GB RAM + tuned settings
searcher:
  podSize: 2xlarge  # 8 vCPUs, 32 GB RAM + tuned settings
```

Consultez [Paliers de dimensionnement du chart Helm][3] pour obtenir la liste complète des tailles disponibles et de leurs configurations.

## Configurez le stockage persistant pour les indexeurs {#configure-persistent-storage-for-indexers}

Les indexeurs utilisent un log d'écriture anticipée (WAL) pour mettre temporairement les données en mémoire tampon avant de télécharger les segments vers le stockage objet. Configurez des volumes persistants pour éviter toute perte de données si un pod d'indexeur redémarre.

**Configuration recommandée** :
- **Taille** : au moins 250 GB par pod d'indexeur
- **Classe de stockage** : stockage en bloc attaché au réseau (par exemple, `gp3` sur AWS, Persistent Disk sur GCP, Managed Disks sur Azure)

**Remarque** : les disques SSD locaux ne sont pas recommandés, car le WAL n'est pas répliqué. Les disques éphémères peuvent entraîner une perte de données en cas de défaillance du disque. Utilisez un stockage attaché au réseau pour une redondance intégrée, et activez toujours les volumes persistants pour les déploiements en production.

Exemple de valeurs Helm :
Exemple de valeurs Helm :

```yaml
indexer:
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: gp3
```

## Activer les sauvegardes automatisées sur la base de données du metastore {#enable-automated-backups-on-your-metastore-database}

BYOC stocke les métadonnées dans une base de données PostgreSQL (Amazon RDS, Cloud SQL ou Azure Database for PostgreSQL, selon votre fournisseur cloud). Activez les sauvegardes automatisées sur cette base de données pour la reprise après sinistre.

Par exemple, sur AWS, définissez une valeur non nulle pour `--backup-retention-period` lors de la création de l'instance RDS. Consultez [Créer une base de données RDS][5] pour un exemple de commande.

## Surveiller la capacité disque sur les indexeurs {#monitor-disk-capacity-on-indexers}

L'utilisation du disque par l'indexeur augmente à mesure que le WAL accumule des données et pendant les opérations de fusion. Si l'espace disque est épuisé, les indexeurs cessent d'ingérer les logs.

- Configurez une alerte sur `disk.available_space.gauge` qui vous avertit lorsque l'espace disponible tombe en dessous de 20 % de la capacité totale.
- Surveillez `pending_merge_ops.gauge`. Un arriéré croissant de fusions en attente peut indiquer que les indexeurs prennent du retard.

## Dimensionner les searchers en fonction de vos modèles de requête {#scale-searchers-based-on-your-query-patterns}

Le dimensionnement des searchers dépend davantage des modèles de requêtes que du volume d'ingestion :

- **Recherches de termes** (par exemple, `status:error AND service:web`) : exigences en ressources plus faibles
- **Requêtes d'agrégation** (séries temporelles, classements, centiles) : exigences plus élevées en matière de CPU et de mémoire, en particulier pour les plages temporelles de plusieurs jours

Si vous observez des délais d'attente de recherche ou un chargement lent des dashboards, ajustez la capacité :
1. Augmentez le nombre de pods de searchers.
2. Utilisez un `searcher.podSize` plus grand pour plus de mémoire par pod (surtout pour les charges de travail intensives en agrégation).

## Utiliser le déchargement de recherche Lambda sur AWS {#use-lambda-search-offloading-on-aws}

Sur AWS, BYOC peut décharger les opérations de recherche au niveau des feuilles vers AWS Lambda. Au lieu de provisionner des pods de searchers pour les pics de charge des requêtes, Lambda prend automatiquement le relais en cas de surcharge.

Ceci est utile lorsque :
- Votre charge de requête présente des pics importants (par exemple, pendant des incidents ou les heures de bureau)
- Vous souhaitez éviter le surprovisionnement des searchers pour des requêtes d'agrégation lourdes occasionnelles
- Vous souhaitez effectuer des recherches sur de grandes plages temporelles sans ajouter de capacité permanente aux searchers

Avec le déchargement Lambda activé, vous pouvez exécuter moins de pods de searchers dimensionnés pour votre charge de requêtes de base et laisser Lambda absorber les pics. Consultez [Lambda Search Offloading][4] pour obtenir les instructions de configuration.

## Maintenir votre version du chart Helm à jour {#keep-your-helm-chart-version-up-to-date}

Les améliorations et les correctifs de bugs BYOC sont fournis via les mises à jour des charts Helm.

Actualisez le dépôt Datadog et mettez à niveau vers la dernière version du chart avec votre fichier de valeurs existant :

```shell
helm repo update datadog
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

Pour lister les versions de chart disponibles avant la mise à niveau :

```shell
helm search repo datadog/cloudprem --versions
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1
[2]: /fr/byoc-logs/operate/monitoring/
[3]: /fr/byoc-logs/operate/sizing/#helm-chart-sizing-tiers
[4]: /fr/byoc-logs/configure/lambda/
[5]: /fr/byoc-logs/install/aws_eks/#create-an-rds-database