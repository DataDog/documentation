---
aliases:
- /fr/cloudprem/operate/durable_autoscaling/
- /fr/byoc-logs/operate/durable_autoscaling/
description: Configurez des tampons disque persistants pour conserver les logs lorsque
  le moteur BYOC Logs est indisponible ou ne peut pas accepter les logs assez rapidement.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: Documentation
  text: Dimensionnement du cluster
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: Documentation
  text: Mise en tampon et contre-pression d'Observability Pipelines
- link: /byoc-logs/operate/monitoring/
  tag: Documentation
  text: Surveiller les BYOC Logs
title: Configurer des tampons disque pour une ingestion durable des logs BYOC Logs
---
{{< jqmath-vanilla >}}

{{< img src="cloudprem/operate/disk-buffer-durability.svg" alt="Schéma de l'ingestion durable des logs BYOC Logs utilisant les tampons disque d'Observability Pipelines et le moteur BYOC Logs." style="width:100%;" >}}

## Présentation {#overview}

BYOC Logs combine Observability Pipelines avec le moteur BYOC Logs. Les Workers d'Observability Pipelines peuvent stocker les logs dans des tampons disque persistants lorsque le moteur BYOC Logs est indisponible ou ne peut pas suivre le débit entrant. Cela donne au chemin d'ingestion le temps de récupérer sans supprimer immédiatement les logs.

Une configuration durable comprend quatre parties :

- Une capacité de tampon suffisante pour le backlog que vous souhaitez conserver
- Mise en tampon sur disque pour la destination BYOC Logs
- Un volume persistant pour le tampon de chaque Worker
- Suffisamment de temps pour qu'un Worker en cours d'arrêt puisse vider son tampon

## Avant de commencer {#before-you-begin}

Ce guide suppose que vous disposez d'un déploiement BYOC Logs avec :

- Observability Pipelines configuré avec une [destination BYOC Logs][1]
- Un [déploiement du moteur BYOC Logs][2]

## Dimensionner le tampon disque {#size-the-disk-buffer}

Un point de départ utile consiste à décider combien de temps les Workers doivent conserver les logs si le moteur BYOC Logs est indisponible. Le backlog attendu peut ensuite être réparti entre le nombre minimal de Workers restant actifs.

Par exemple, considérez une entrée totale de 50 To/jour, 25 Workers et une panne du moteur BYOC Logs d'une heure :

1. **Backlog total :** `50 TB × 1 hour ÷ 24 hours = 2.08 TB`
2. **Tampon par Worker :** `2.08 TB ÷ 25 Workers ≈ 83 GB`

L'arrondi au nombre supérieur laisse de la capacité pour un incident plus long ou un taux d'entrée plus élevé. Avec un tampon de 100 Go sur chaque Worker, les 25 Workers fournissent une capacité de tampon totale de 2,5 To. Cela permet de conserver environ 1,2 heure de logs à 50 To/jour.

## Configuration du tampon disque {#disk-buffer-configuration}

Les options de mise en tampon suivantes sont disponibles lors de la modification de la destination BYOC Logs dans l'interface utilisateur d'Observability Pipelines ou via l'API :

- **Buffer type** : Disk
- **Buffer size** : La capacité par Worker issue de votre calcul
- **Behavior on full buffer** : Block

Pour l'exemple avec 25 Workers, la configuration de la destination ressemble à ceci :

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

La valeur `max_size` est exprimée en octets (100 Go = 100 000 000 000 octets). Lorsque le tampon est plein, `block` empêche le Worker de supprimer les logs et permet à la contre-pression de se propager aux applications en amont.

## Stockage persistant pour le tampon {#persistent-storage-for-the-buffer}

Choisissez la configuration pour votre méthode de déploiement. Configurez la taille du tampon dans l'Observability Pipeline indépendamment de la taille du volume du Worker.

### Helm {#helm}

La mise en tampon sur disque n'est durable que si le stockage survit au pod Worker. Dans l'exemple du tampon de 100 Go, les valeurs Helm suivantes attribuent un volume persistant de 120 Gio (environ 129 Go) à chaque Worker. La capacité supplémentaire laisse une marge au-dessus de la taille du tampon :

```yaml
persistence:
  enabled: true
  storageClassName: "<STORAGE_CLASS>"
  accessModes:
    - ReadWriteOnce
  size: 120Gi
  retentionPolicy:
    whenScaled: Retain
    whenDeleted: Retain
```

Le volume persistant conserve les logs mis en tampon si un pod Worker redémarre. Les politiques `Retain` conservent également le volume lorsque le nombre de Workers est réduit ou que le StatefulSet est supprimé.

### Datadog Operator {#datadog-operator}

Pour un `DatadogBYOCCluster`, configurez le stockage sur l'entrée correspondante dans `spec.components.pipelines`. Pour le même tampon de 100 Go, l'entrée suivante demande 120 Gio de stockage persistant et autorise 3 600 secondes pour l'arrêt :

```yaml
spec:
  components:
    pipelines:
      - name: default
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: otlp-grpc
            port: 4317
        terminationGracePeriodSeconds: 3600
        storage:
          volumeClaimTemplate:
            spec:
              accessModes:
                - ReadWriteOnce
              storageClassName: "<STORAGE_CLASS>"
              resources:
                requests:
                  storage: 120Gi
```

Fusionnez ces paramètres dans l'entrée existante, en préservant son nom, son ID de pipeline, ses ports source, ses autres paramètres et toute autre entrée de pipeline. Choisissez les exigences de stockage avant de créer le Worker. Appliquez le manifeste `byoc-cluster.yaml` complet et vérifiez que ses PVC sont liés. Configurez séparément le tampon disque du pipeline dans Datadog ; la création d'un PVC n'active pas la mise en tampon de destination.

## Vidage des Workers avant l'arrêt {#draining-workers-before-shutdown}

Pour les déploiements d'Operator, définissez `terminationGracePeriodSeconds` sur l'entrée correspondante dans `spec.components.pipelines`. Pour les déploiements Helm Worker autonomes, définissez-le dans le fichier values du Worker.

Lors d'une réduction d'échelle ou d'un déploiement, un Worker cesse d'accepter de nouveaux logs et envoie ses logs mis en tampon vers le moteur BYOC Logs. Si le Worker s'arrête avant que le tampon ne soit vide, les logs restent sur son volume persistant jusqu'à ce qu'un Worker de remplacement rattache ce volume.

Le paramètre `terminationGracePeriodSeconds` contrôle la durée pendant laquelle Kubernetes attend avant de terminer le pod. Cela donne au Worker le temps de vider son tampon avant de s'arrêter.

Cette limite détermine la durée dont dispose le tampon pour se vider. Vous pouvez estimer le temps requis à partir du débit de vidage mesuré dans votre environnement :

$$\text"drain time" = {\text"buffer size (MB)"} / {\text"drain throughput (MB/s)"}$$

$$\text"termination grace period" = \text"drain time" × \text"safety factor"$$

Pour un Worker vidant un tampon de 100 Go à 120 Mo/s, un facteur de sécurité de `1.2` donne :

1. **Temps de vidage :** `100,000 MB ÷ 120 MB/s ≈ 833 seconds`
2. **Délai de grâce de terminaison :** `833 seconds × 1.2 ≈ 1000 seconds`

Bien que l'estimation soit d'environ 1 000 secondes, cet exemple définit la limite d'arrêt à 3 600 secondes pour fournir une marge supplémentaire :

```yaml
terminationGracePeriodSeconds: 3600
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/observability_pipelines/destinations/datadog_byoc_logs/
[2]: /fr/byoc-logs/install/