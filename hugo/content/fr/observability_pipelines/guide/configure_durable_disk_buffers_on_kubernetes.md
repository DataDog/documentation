---
description: Configurez les tampons disque, les volumes persistants et l'arrêt progressif
  afin que les Observability Pipelines Workers sur Kubernetes conservent les événements
  mis en tampon lors des redémarrages, des replanifications et de la mise à l'échelle.
disable_toc: false
further_reading:
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: Documentation
  text: Mise en tampon et contre-pression
- link: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes
  tag: Documentation
  text: Installer le Worker sur Kubernetes
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation du pipeline
- link: /byoc-logs/operate/disk_buffer_durability/
  tag: Documentation
  text: Configurer les tampons disque pour une ingestion durable des BYOC Logs
title: Configurer des tampons disque durables sur Kubernetes
---
{{< jqmath-vanilla >}}

## Présentation {#overview}

L'Observability Pipelines Worker s'exécute sur Kubernetes en tant que [StatefulSet][1]. Lorsque vous configurez un [tampon disque][2] sur une destination, le Worker stocke les événements mis en tampon sur un volume persistant. Avec des tampons disque durables, ces événements sont conservés lorsqu'un pod Worker redémarre, est replanifié sur un autre nœud ou est supprimé lors d'une réduction d'échelle.

{{< img src="observability_pipelines/guide/durable_disk_buffers_kubernetes.png" alt="Le flux d'événements passe par un tampon disque de destination qui écrit sur une demande de volume persistant (PVC) sur un stockage réseau avec une politique de rétention." style="width:75%;" >}}

Ce guide couvre les étapes suivantes :

- [Dimensionner le tampon disque](#size-the-disk-buffer) pour le backlog que vous souhaitez conserver
- [Configurer un volume persistant](#configure-persistent-volumes) pour chaque Worker, dimensionné de manière à être plus grand que son tampon
- [Configurer le tampon disque](#configure-the-destination-buffer) sur vos destinations
- [Définir la limite de temps d'arrêt](#set-the-shutdown-time-limit) afin que les Workers en cours de terminaison puissent vider leurs tampons
- [Surveiller vos tampons](#monitor-your-buffers) et [récupérer les événements](#recover-events-left-on-a-retained-volume) laissés sur les volumes après une réduction d'échelle

## Prérequis {#prerequisites}

Pour configurer des tampons disque de destination durables sur Kubernetes, vous devez répondre aux exigences suivantes :

- Le Worker est :
   - Installé avec le [chart Helm][3] Observability Pipelines. Voir [Installer le Worker sur Kubernetes][4].
   - Version 2.19.0 ou ultérieure, qui prend en charge la limite de temps d'arrêt progressif.
- Votre cluster dispose d'une [StorageClass][5] capable de provisionner des volumes persistants.
   - **Remarque**: Certains services Kubernetes gérés n'incluent pas de StorageClass par défaut. Par exemple, Amazon EKS 1.30 et versions ultérieures ne définissent pas de StorageClass par défaut. Consultez [Amazon EKS storage][6] pour plus d'informations.
- Un [pilote Container Storage Interface (CSI)][7] est installé pour votre backend de stockage.

## Dimensionner le tampon disque {#size-the-disk-buffer}

Dimensionnez le tampon disque en fonction de la durée pendant laquelle vous souhaitez que les Workers conservent les événements lorsqu'une destination est indisponible :

1. Calculez le backlog total pour la fenêtre de panne que vous souhaitez couvrir :

   $$\text"total backlog" = \text"daily ingest volume" × {\text"outage hours"} / 24$$

1. Divisez le backlog total par le nombre minimal de Workers qui restent en cours d'exécution :

   $$\text"buffer size per Worker" = {\text"total backlog"} / {\text"minimum number of Workers"}$$

1. Arrondissez à la valeur supérieure pour conserver de la capacité pour une panne plus longue ou un taux d'ingestion plus élevé.

### Exemple de dimensionnement de tampon {#buffer-sizing-example}

Dans cet exemple, un pipeline ingère 50 To/jour et fonctionne avec un minimum de 25 Workers. Les tampons doivent conserver les événements pendant une panne d'une heure.

1. Calculez le backlog total pour une panne d'une heure :

   $$\text"50 TB" × 1 / 24 ≈ \text"2.08 TB"$$

1. Divisez le backlog total par les 25 Workers :

   $$\text"2.08 TB" / 25 ≈ \text"83 GB per Worker"$$

1. Arrondissez à un tampon de 100 Go sur chaque Worker. La capacité totale des tampons sur l'ensemble des Workers est :

   $$\text"100 GB" × 25 = \text"2.5 TB"$$

   À 50 To/jour, le backlog augmente d'environ 2,08 To par heure ; les tampons conservent donc environ 1,2 heure d'événements :

   $$\text"2.5 TB" / {\text"2.08 TB per hour"} ≈ \text"1.2 hours"$$

**Remarque**: La taille maximale du tampon disque est de 5 To par Worker. Pour les versions 2.20.x et antérieures du Worker, le maximum est de 500 Go par Worker.

## Configurer les volumes persistants {#configure-persistent-volumes}

La taille du tampon sur la destination et la taille du volume persistant sont configurées séparément. La configuration d'un volume persistant n'active pas la mise en tampon sur disque sur une destination, et la configuration d'un tampon disque ne provisionne pas de volume.

Dans le fichier `values.yaml` du chart Helm, activez la persistance et définissez la taille du volume. Cet exemple provisionne un volume de 120 Gio pour chaque Worker afin de contenir un tampon de 100 Go :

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

### Dimensionner le volume {#size-the-volume}

Faites en sorte que le volume soit au moins 20 % plus grand que la taille du tampon afin que celui-ci dispose d'espace pour la surcharge du système de fichiers. La taille du tampon de la destination utilise des gigaoctets décimaux (Go), tandis que la taille du volume utilise des gibioctets binaires (Gio). Par exemple, pour dimensionner le volume pour un tampon de 100 Go :

1. Convertissez la taille du tampon en Gio. Un Go équivaut à 10<sup>9</sup> octets et un Gio équivaut à 2<sup>30</sup> octets ; multipliez donc par environ 0,931 :

   $$\text"100 GB" × 0.931 ≈ \text"93 GiB"$$

1. Ajoutez 20 % pour la surcharge du système de fichiers :

   $$\text"93 GiB" × 1.2 ≈ \text"112 GiB"$$

Le volume de 120 Gio dans l'exemple `values.yaml` respecte ce minimum.

### Choisir une StorageClass {#choose-a-storageclass}

Utilisez une StorageClass basée sur un stockage réseau, tel qu'Amazon Elastic Block Store (EBS), Google Compute Engine Persistent Disk ou Azure Disk. Un volume persistant basé sur le réseau n'est pas lié à un nœud spécifique, il persiste donc lorsqu'un nœud est supprimé. Lorsque Kubernetes replanifie le pod Worker, le volume se rattache au nouveau pod et les événements mis en tampon sont conservés.

### Définir la politique de rétention {#set-the-retention-policy}

Le paramètre `persistence.retentionPolicy` contrôle ce qu'il advient de la demande de volume persistant (PVC) d'un Worker lorsque le StatefulSet est réduit ou supprimé. Par défaut, Kubernetes conserve les PVC.

`whenScaled: Retain`
: Conserve le PVC d'un Worker et tous les événements qui y sont mis en tampon lorsque ce Worker est retiré lors d'une réduction d'échelle.

`whenScaled: Delete`
: Supprime le PVC d'un Worker et tous les événements qui y sont mis en tampon lorsque ce Worker est retiré lors d'une réduction d'échelle.

`whenDeleted: Retain`
: Conserve tous les PVC des Workers et tous les événements mis en tampon dessus lorsque le StatefulSet est supprimé.

`whenDeleted: Delete`
: Supprime tous les PVC des Workers et tous les événements mis en tampon dessus lorsque le StatefulSet est supprimé.

Consultez la section [Mise à l'échelle et données mises en tampon](#scaling-and-buffered-data) pour savoir ce qu'il advient des événements sur un PVC conservé après une réduction d'échelle.

Ce paramètre n'affecte pas ce qu'il advient d'un volume persistant lorsqu'un nœud est supprimé. Consultez [Conservation des demandes de volume persistant][9] pour plus d'informations.

### Conserver la politique de gestion des pods par défaut {#keep-the-default-pod-management-policy}

Datadog recommande de conserver le paramètre par défaut `podManagementPolicy: Parallel` du chart Helm lorsque vous utilisez des volumes persistants.

Définir `podManagementPolicy` sur `OrderedReady` réduit la fréquence à laquelle un pod Worker affiche une erreur de multi-attachement de volume. Cependant, cela empêche également le StatefulSet de monter en charge tant que les réplicas en cours de terminaison n'ont pas achevé leur arrêt progressif, ce qui ralentit la réponse de votre pipeline à une rafale d'événements.

Avec le paramètre `Parallel`, un pod Worker replanifié peut afficher une erreur transitoire de multi-attachement de volume si Kubernetes l'assigne à un nouveau nœud avant que son volume persistant ne se détache du nœud précédent. Le pod se rétablit de lui-même. Consultez [Erreur de multi-attachement lors de l'utilisation de la persistance sur Kubernetes][10] pour plus d'informations.

## Configurer le tampon de destination {#configure-the-destination-buffer}

Configurez le tampon disque sur chaque destination nécessitant une mise en tampon durable. Dans l'interface utilisateur d'Observability Pipelines, activez **Buffering Options** sur la destination et définissez :

- **Buffer type** : Disk
- **Buffer size** : la taille par Worker issue de votre calcul
- **Behavior on full buffer** : Block

Si vous gérez des pipelines avec l'API ou Terraform, la configuration du tampon de la destination pour un tampon de 100 Go utilise ce format :

{{< tabs >}}
{{% tab "API" %}}

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

{{% /tab %}}
{{% tab "Terraform" %}}

```hcl
buffer {
  disk {
    max_size  = 100000000000
    when_full = "block"
  }
}
```

{{% /tab %}}
{{< /tabs >}}

La valeur `max_size` est exprimée en octets. Avec `when_full` défini sur `block`, un tampon plein propage la contre-pression en amont au lieu de supprimer les événements. Consultez [Choisir le comportement du tampon lorsqu'il est plein][8] pour connaître les compromis entre `block` et `drop_newest`.

## Définir le délai maximal d'arrêt {#set-the-shutdown-time-limit}

Lorsqu'un pod Worker est arrêté, par exemple lors d'un déploiement ou d'une réduction d'échelle, le Worker cesse d'accepter de nouveaux événements et transmet les événements de son tampon à la destination. Consultez [Arrêt progressif et vidage][11] pour connaître la séquence d'arrêt complète.

Le paramètre `terminationGracePeriodSeconds` du pod contrôle la durée pendant laquelle Kubernetes attend avant d'arrêter le pod. Si le Worker n'a pas fini de vider son tampon à la fin de cette période, Kubernetes arrête le pod et les événements restants demeurent sur le volume persistant.

Définissez `terminationGracePeriodSeconds` dans le fichier `values.yaml` du chart. La valeur par défaut est de 70 secondes. Le chart définit la limite de vidage du Worker, `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS`, à 10 secondes de moins que `terminationGracePeriodSeconds`. Vous n'avez pas besoin de définir la variable d'environnement séparément. Avec le paramètre par défaut, le Worker dispose de 60 secondes pour se vider.

Les grands tampons disque peuvent mettre plus de 60 secondes à se vider. Pour estimer le temps dont le Worker a besoin, mesurez le débit de vidage dans votre environnement, puis calculez :

$$\text"drain time (seconds)" = {\text"buffer size (MB)"} / {\text"drain throughput (MB/s)"}$$

$$\text"terminationGracePeriodSeconds" = \text"drain time" × \text"safety factor" + \text"10 seconds"$$

Le facteur de sécurité, par exemple 1,2, ajoute une marge au cas où le vidage serait plus lent que ce que vous avez mesuré. Les 10 secondes supplémentaires tiennent compte de l'écart entre `terminationGracePeriodSeconds` et la limite de vidage du Worker, afin que le Worker dispose de la totalité du temps de vidage.

### Exemple de délai maximal d'arrêt {#shutdown-time-limit-example}

Dans cet exemple, un Worker vide un tampon de 100 Go (100 000 Mo) à 120 Mo/s, avec un facteur de sécurité de 1,2 :

1. Calculez le temps de vidage :

   $$\text"100,000 MB" / {\text"120 MB/s"} ≈ \text"833 seconds"$$

1. Multipliez le temps de vidage par le facteur de sécurité, puis ajoutez 10 secondes :

   $$\text"833 seconds" × 1.2 + 10 ≈ \text"1,010 seconds"$$

1. Définissez `terminationGracePeriodSeconds` sur au moins 1 010 secondes :

   ```yaml
   terminationGracePeriodSeconds: 1010
   ```

   Cela donne au Worker 1 000 secondes pour se vider.

## Mise à l'échelle et données mises en tampon {#scaling-and-buffered-data}

Kubernetes attribue à chaque pod d'un StatefulSet un [index ordinal][12] fixe, qui fait partie du nom du pod. Par exemple, un StatefulSet avec trois réplicas possède des pods nommés `opw-observability-pipelines-worker-0`, `opw-observability-pipelines-worker-1` et `opw-observability-pipelines-worker-2`. Chaque pod possède son propre PVC.

- **Mise à l'échelle ascendante** : Kubernetes crée des pods avec les ordinaux suivants et attache un PVC à chaque nouveau pod.
- **Mise à l'échelle descendante** : Kubernetes supprime d'abord les pods ayant les ordinaux les plus élevés. Leurs PVC sont conservés à moins que `persistence.retentionPolicy.whenScaled` ne soit défini sur `Delete`.

Si un pod est supprimé avant que son tampon disque ne soit complètement vidé, les événements restants demeurent sur son PVC conservé. Ces événements ne sont pas envoyés tant que le StatefulSet n'a pas de nouveau atteint cet ordinal. Kubernetes rattache ensuite le même PVC au nouveau pod, et le Worker vide le tampon.

**Remarque** : Si le StatefulSet ne revient jamais à cet ordinal, par exemple après un pic de volume ponctuel, les événements restent indéfiniment sur le volume.

{{< img src="observability_pipelines/guide/draining_worker_scale_down.png" alt="Organigramme d'un Worker vidant son tampon lors d'une réduction d'échelle. Les événements laissés sur le PVC sont envoyés après le retour à une échelle supérieure." style="width:75%;" >}}

Pour réduire le risque que des événements soient laissés pour compte, définissez un délai maximal d'arrêt suffisamment long pour que les Workers puissent vider leurs tampons. Voir la section [Définir le délai maximal d'arrêt](#set-the-shutdown-time-limit).

## Surveiller vos tampons {#monitor-your-buffers}

Utilisez ces [métriques d'utilisation du pipeline][13] pour surveiller les tampons disque :

`pipelines.data_dir_available_bytes`
: L'espace libre sur le volume où le Worker stocke son tampon.

`pipelines.data_dir_capacity_bytes`
: Espace total sur le volume où le Worker stocke son tampon.

`pipelines.buffer_size_events`
: Nombre d'événements dans le tampon d'une destination.

`pipelines.buffer_size_bytes`
: Nombre d'octets dans le tampon d'une destination.

Voir [Métriques de tampon][14] pour plus d'informations sur les métriques de taille de tampon.

Si le volume stockant un tampon disque manque d'espace, des écritures partielles corrompent le tampon. Le Worker tente à plusieurs reprises de se rétablir et journalise `Disk buffer writer has encountered an unrecoverable error`, et le pod finit par entrer dans `CrashLoopBackOff`. La récupération nécessite la suppression manuelle du PVC, ce qui entraîne la perte de tous les événements mis en tampon sur celui-ci.

Pour éviter que le volume ne manque d'espace, dimensionnez-le de manière à ce qu'il soit au moins 20 % plus grand que la taille du tampon, en tenant compte de la conversion des unités. Voir [Dimensionner le volume](#size-the-volume) pour plus de détails. Configurez également [un moniteur][15] qui vous alerte lorsque `pipelines.data_dir_available_bytes` tombe en dessous de 20 % de `pipelines.data_dir_capacity_bytes`.

## Récupérer les événements laissés sur un volume conservé {#recover-events-left-on-a-retained-volume}

Pour vérifier si un Worker a laissé des événements dans son tampon lors d'une réduction d'échelle, représentez graphiquement `pipelines.buffer_size_events` par `host`. Le tag `host` correspond au nom du pod. Si la métrique indiquait `0` avant que le host ne cesse de transmettre des données, le tampon était vide lorsque le pod s'est arrêté.

Si le tampon n'était pas vide, envoyez les événements restants vers la destination :

1. Augmentez à nouveau le StatefulSet pour inclure l'ordinal de ce pod. Par exemple, si vous utilisez la mise à l'échelle automatique du chart Helm, augmentez temporairement `autoscaling.minReplicas`.
1. Attendez que `pipelines.buffer_size_events` atteigne `0` pour ce host.
1. Réduisez l'échelle du StatefulSet.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[2]: /fr/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /fr/observability_pipelines/configuration/install_the_worker/?platform=kubernetes
[5]: https://kubernetes.io/docs/concepts/storage/storage-classes/
[6]: https://docs.aws.amazon.com/eks/latest/userguide/storage.html
[7]: https://kubernetes-csi.github.io/docs/drivers.html
[8]: /fr/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[9]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention
[10]: /fr/observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
[11]: /fr/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining
[12]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#ordinal-index
[13]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics
[14]: /fr/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[15]: /fr/monitors/types/metric/