---
description: Modifications par version pour le binaire BYOC for Logs, inclus dans
  le chart Helm datadog/cloudprem.
disable_toc: false
further_reading:
- link: /byoc-logs/operate/updates/
  tag: Documentation
  text: Planifier les mises à jour de BYOC for Logs
- link: /byoc-logs/install/
  tag: Documentation
  text: Installer BYOC for Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentation
  text: Dépanner BYOC for Logs
title: Notes de version de BYOC for Logs
---
## Présentation {#overview}

Cette page suit les versions du **binaire BYOC (Bring Your Own Cloud) for Logs**, distribué sous forme d'image Docker et inclus dans le `datadog/cloudprem` chart Helm. Les nouvelles fonctionnalités et les correctifs sont intégrés dans le binaire ; le chart les regroupe pour le déploiement.

### Vérifiez votre version binaire installée {#check-your-installed-binary-version}

Consultez le champ `image` sur un pod BYOC :

```shell
kubectl get pods -n <BYOC_LOGS_NAMESPACE> \
  -o jsonpath='{range .items[*]}{.spec.containers[*].image}{"\n"}{end}' \
  | sort -u
```

Le tag d'image (par exemple, `:v0.1.26`) correspond à la version du binaire. Pour voir quelle version binaire un chart Helm inclut, exécutez :

```shell
helm show chart datadog/cloudprem --version <CHART_VERSION> | grep appVersion
```

### Mise à niveau {#upgrade}

Les mises à niveau binaires sont fournies via le chart Helm. Consultez [Installer BYOC for Logs][1] pour la commande de mise à niveau du chart pour votre plateforme.

## Versions {#releases}

### v0.1.38 — 2026-12-15 {#v0138-2026-12-15}

*Inclus dans le chart : `0.7.1`.*

#### Modifications {#changed}

<div class="alert alert-warning">
<strong>Modification incompatible (Azure)</strong> : Supprime la prise en charge de inline <code>AZURE_FEDERATED_TOKEN</code> (utilisez <code>AZURE_FEDERATED_TOKEN_FILE</code> à la place), et nécessite de définir <code>AZURE_CREDENTIAL_KIND=azurecli</code> pour l'authentification Azure CLI. Mettez à jour votre configuration avant la mise à niveau si vous utilisez l'une ou l'autre de ces méthodes.
</div>

- Corrige l'expiration du jeton AKS Workload Identity après 24 heures et ajoute des vérifications d'intégrité des téléchargements vers Azure Blob Storage.
- Introduit une nouvelle couche de mise en cache du moteur de recherche qui réduit les temps de réponse aux recherches et les requêtes de lecture du stockage d'objets. Les paramètres de taille de cache existants restent compatibles.
- Améliore la gestion de la mémoire du moteur de recherche et la stabilité sous une charge concurrente grâce au contrôle d'admission des requêtes.
- Protège les moteurs de recherche et le stockage d'objets contre les requêtes coûteuses en plafonnant par défaut les lectures non mises en cache à 2 000 requêtes par split. Configurez cette limite avec `QW_SPLIT_SEARCH_MAX_NUM_STORAGE_REQUESTS`.
- Améliore la stabilité de l'ingestion et l'équilibrage de charge du compacteur lors des pics de trafic et des redémarrages.
- Corrige des cas limites dans le parsing des logs, le remappage d'attributs et les filtres de routage.

#### Modifications du chart Helm {#helm-chart-changes}

- Ajoute le paramètre optionnel `indexer.indexingMode: dedicated` (par défaut `standard`) afin que les flottes d'indexeurs autoscalées réagissent plus rapidement aux changements de charge et réduisent les coûts de stockage d'objets et de compactage.
- Ajuste les politiques de mise à l'échelle HPA par défaut de l'indexeur et du compacteur (lorsque `autoscaling.enabled` est défini) pour un comportement de montée et de descente en charge plus réactif.
- Ajoute un `indexer.serviceTrafficDistribution` optionnel (désactivé par défaut) pour réduire le trafic inter-AZ provenant des workers Observability Pipelines. Utilisez `PreferSameZone` sur Kubernetes 1.34+ (ou 1.33 avec la porte de fonctionnalité `PreferSameTrafficDistribution` activée), ou `PreferClose` sur Kubernetes 1.31 et 1.32.

### v0.1.37 — 2026-11-24 {#v0137-2026-11-24}

*Inclus dans le chart : `0.7.0`.*

#### Modifications {#changed-1}

- Réduit les redémarrages dus à un manque de mémoire lors de recherches coûteuses en imposant des limites de mémoire aux moteurs de recherche.
- Rend les identifiants et les URL longs interrogeables dans les données nouvellement indexées. Les jetons sont tronqués à 1 024 octets ; utilisez des requêtes de préfixe pour les valeurs plus longues.
- **Changement de comportement des requêtes** : les valeurs d'attribut de 255 octets ou plus sont exclues des requêtes d'existence `@attr:*`, des agrégations de termes, des tris et des plages.
- Maintient les index de spans hors des recherches de logs, sauf s'ils sont explicitement sélectionnés.
- Empêche les rejets de documents causés par des champs d'objet vides ou nuls.
- Protège la mémoire d'ingestion en limitant par défaut les corps de requête à 10 MiB avant décompression et à 256 MiB après décompression. Les requêtes trop volumineuses renvoient le code HTTP `413`.
- Applique correctement la rétention après la suppression et la recréation d'un index.
- Ajoute des métriques pour diagnostiquer la pression sur la mémoire de recherche. Supprime `tokio_worker_busy_ratio`.

#### Modifications du chart Helm {#helm-chart-changes-1}

<div class="alert alert-warning">
<strong>Modification incompatible</strong> : supprime les <code>6xlarge</code> et <code>8xlarge</code> tailles d'indexeur. Sélectionnez une taille d'indexeur prise en charge avant la mise à niveau.
</div>

- Ajuste les [budgets de mémoire WAL de l'indexeur][2] par défaut pour réduire le risque de redémarrages dus à un manque de mémoire.
- Ajoute des limites de CPU pour maintenir les pods d'indexeur standard dans leurs ressources allouées. Les remplacements explicites `indexer.resources` restent inchangés.
- Met à jour le regroupement des logs par défaut pour distinguer les services, y compris lorsque `source` est absent.

### v0.1.36 — 2026-11-03 {#v0136-2026-11-03}

*Inclus dans le chart : `0.6.0`.*

#### Modifié {#changed-2}

- Protège les moteurs de recherche contre une utilisation excessive de la mémoire lors des recherches avec caractères génériques et rend les filtres sur les champs à valeurs multiples plus efficaces.
- Réduit la rétention de mémoire d'indexation et la surcharge de traitement des logs.
- Améliore la fiabilité de l'ingestion en empêchant la perte de logs récemment acquittés après un redémarrage inattendu de l'indexeur.

#### Modifications du chart Helm {#helm-chart-changes-2}

<div class="alert alert-warning">
<strong>Modification incompatible</strong> : définit par défaut <code>indexer.podManagementPolicy</code> par <code>Parallel</code>, de sorte que les indexeurs démarrent simultanément lors d'une montée en charge au lieu d'un par un. Kubernetes ne permet pas de modifier ce champ sur un StatefulSet existant. Avant la mise à niveau, définissez soit <code>indexer.podManagementPolicy: OrderedReady</code> pour conserver la politique actuelle, ou migrez le StatefulSet de l'indexeur en suivant <a href="https://github.com/DataDog/helm-charts/tree/main/charts/cloudprem#upgrading-indexers-to-parallel">Mise à niveau des indexeurs vers <code>Parallel</code></a>.
</div>

- Active la compression des messages gossip par défaut avec `config.gossip_protocol_version: 1`. Si un nœud exécute une version binaire antérieure à v0.1.33, conservez `config.gossip_protocol_version: 0` jusqu'à ce que tous les nœuds exécutent la version v0.1.33 ou ultérieure. Ensuite, définissez-le sur `1`.

### v0.1.35 — 2026-10-20 {#v0135-2026-10-20}

*Inclus dans le chart : `0.5.6`.*

#### Modifications {#changed-3}

- Met à jour les autorités de certification racines de confiance et supprime `emSign ECC Root CA - G3` des racines de confiance.

#### Modifications du chart Helm {#helm-chart-changes-3}

- Exporte `QW_CLUSTER_ID` vers tous les pods BYOC, en utilisant `config.cluster_id` lorsqu'il est défini.
- Signale le nom du nœud Kubernetes en tant qu'attribut de ressource OpenTelemetry `kube_node` au lieu de `host.name`. Les noms de nœuds EC2 par défaut ne sont uniques qu'au sein d'un VPC, donc les signaler en tant que `host.name` pourrait associer la télémétrie BYOC à un host sans rapport.

### v0.1.34 — 2026-09-23 {#v0134-2026-09-23}

*Inclus dans le chart : `0.5.5`.*

#### Modifié {#changed-4}

- Accélère le déclassement de l'indexeur lors des mises à jour progressives et des réductions d'échelle.
- Donne la priorité aux requêtes des moniteurs par rapport aux autres recherches et met en cache les filtres de requête afin que les moniteurs s'exécutent plus rapidement sur des fenêtres temporelles glissantes.
- Accélère les requêtes d'existence `field:*` jusqu'à 10 fois et améliore les performances pour les agrégations de termes et d'histogrammes.
- Ajoute la prise en charge des requêtes de regroupement par histogramme numérique.
- Améliore la fiabilité de Google Cloud Storage grâce à des délais d'expiration des requêtes, à de nouvelles tentatives et à la mise en cache des informations d'identification.
- Supprime les interfaces utilisateur Web intégrées.

#### Modifications du chart Helm {#helm-chart-changes-4}

- Active par défaut la planification tenant compte des zones de disponibilité et renseigne la zone de disponibilité à partir des étiquettes de pod sur toutes les versions de Kubernetes.
- Définit `QW_ENABLE_IN_MEMORY_INDEXING=true` sur les indexeurs par défaut, et définit `QW_INDEXING_MAX_WRITE_THROUGHPUT` en fonction de `indexer.podSize` sauf si `indexer.resources` est défini. Les valeurs dans `indexer.extraEnv` ou `environment` sont prioritaires.
- Corrige la configuration d'estimation de charge dans le chart `0.5.5` : définit `QW_DISABLE_LOAD_ESTIMATION=true` sur les searchers par défaut et le supprime des valeurs par défaut des indexeurs. Cela désactive l'estimation de la charge de recherche afin de réduire la latence des recherches en cas de forte charge ; définir la variable sur les indexeurs n'avait aucun effet. Les valeurs explicites dans `searcher.extraEnv` ou `environment` sont prioritaires.
- Utilise l'endpoint de préparation pour les sondes de démarrage, supprime les sondes de préparation par défaut et définit les délais d'expiration des sondes de vivacité à 5 secondes.
- Augmente le délai de grâce avant l'arrêt du compacteur à 300 secondes.

### v0.1.33 — 18/08/2026 {#v0133-2026-08-18}

*Inclus dans le chart : `0.5.2`.*
*Validé avec Observability Pipelines Worker : `2.20.x`.*

#### Modifié {#changed-5}

- Ajoute le clustering de documents pour regrouper les logs similaires et réduire l'empreinte de stockage de 10 % à 20 %. Pour désactiver le clustering de documents, définissez `QW_DISABLE_DOCS_CLUSTERING=true`.
- Ajoute la prise en charge des requêtes group-by d'attributs plats.
- Ajoute des métriques opérationnelles pour l'utilisation des ressources système, la mise hors service, les échecs de PUT S3, l'utilisation du WAL, la capacité du metastore et les résultats des recherches fractionnées.

#### Modifications du chart Helm {#helm-chart-changes-5}

- **Changement incompatible** : Supprime la taille de pod `medium`. `indexer.podSize` et `searcher.podSize` acceptent `large`, `xlarge`, `2xlarge`, `4xlarge`, `6xlarge` et `8xlarge`.
- Ajuste les demandes et les limites de CPU et de mémoire du pod afin de tenir compte des réservations de nœuds et des modules complémentaires. Cela redimensionne les caches, les files d'attente d'ingestion et les recherches fractionnées simultanées en conséquence.
- Active le clustering de documents par défaut avec `config.docs_clustering`.
- Définit les délais de mise hors service de l'indexeur et du compacteur autonome à 90 % du `terminationGracePeriodSeconds` de chaque charge de travail.
- Ajoute un metastore par défaut `PodDisruptionBudget` et un paramètre DNS global `ndots: 1`.
- Réduit la cible CPU HPA de l'indexeur à 70 % et supprime la fenêtre de stabilisation lors de l'augmentation de l'échelle, afin que les indexeurs puissent être redimensionnés horizontalement sous la charge.

### v0.1.32 — 21/07/2026 {#v0132-2026-07-21}

*Inclus dans le chart : `0.4.6`.*
*Validé avec Observability Pipelines Worker : `2.20.0` (`datadog/observability-pipelines-worker` Helm chart `2.20.0`).*

#### Modifié {#changed-6}

- Ajoute la prise en charge optionnelle des réplicas de lecture du metastore PostgreSQL pour les chemins de lecture de recherche et d'analyse.
- Ajoute un service de compacteur autonome optionnel pour exécuter le travail de fusion en dehors des nœuds d'indexation.
- Réduit le nombre de requêtes DNS inutiles pour S3 en mettant en cache la résolution DNS pour les clients S3.
- Améliore la stabilité du plan de contrôle après les redémarrages d'acteurs et les réponses de surcharge du metastore.

#### Modifications du chart Helm {#helm-chart-changes-6}

- Ajoute les valeurs `metastore_ro` pour déployer un pool de réplicas de metastore en lecture seule afin de mettre à l'échelle les lectures du metastore indépendamment de l'écriture.
- Ajoute `enableStandaloneCompactors` pour exécuter le compactage sur des workers dédiés au lieu des nœuds d'indexation.
- Désactive ingest v1 par défaut avec `QW_DISABLE_INGEST_V1=true` ; remplacez-le par `environment`.
- Achemine les traces du service BYOC vers l'ingestion de télémétrie Datadog lorsque `datadog.byocTelemetry.enabled` est activé.
- Utilise le port dédié `health` pour les sondes de vivacité et de démarrage.

### v0.1.31 — 2026-07-08 {#v0131-2026-07-08}

*Inclus dans le chart : `0.4.5`.*

#### Modifié {#changed-7}

- Corrige les requêtes de préfixe d'expression à jeton unique sur les champs bruts afin que les recherches `match_phrase_prefix` renvoient tous les termes de préfixe correspondants au lieu d'être limitées par `max_expansions`.
- Intersection jusqu'à 3 fois plus rapide pour les requêtes de termes sélectifs avec plage temporelle.

#### Modifications du chart Helm {#helm-chart-changes-7}

- Ajoute les valeurs `indexer.volumeAttributesClass` et `searcher.volumeAttributesClass` pour provisionner les ressources Kubernetes `VolumeAttributesClass` pour les volumes persistants de l'indexeur et du searcher. Utilisez ces valeurs pour ajuster les attributs de volume tels que les IOPS et le débit. Cette fonctionnalité est désactivée par défaut, nécessite Kubernetes 1.31 ou version ultérieure, et nécessite `driverName` lorsqu'elle est activée.
- Corrige l'adresse d'annonce Kubernetes en définissant `KUBERNETES_POD_IP` à partir de l'IP du pod au lieu du nom du pod.
- Désactive `serviceAccount.automountServiceAccountToken` par défaut pour réduire l'exposition des jetons sur les pods qui n'ont pas besoin d'accès à l'API Kubernetes.
- Active `securityContext.readOnlyRootFilesystem` par défaut sur les charges de travail pour un renforcement de la défense en profondeur.

### v0.1.30 — 2026-06-30 {#v0130-2026-06-30}

*Inclus dans le chart : `0.4.3`.*

#### Modifié {#changed-8}

- Réduit le temps CPU de recherche pour les requêtes d'histogramme de date imbriquées jusqu'à 20 %, avec les gains les plus importants sur les fenêtres de sept jours.
- Ajoute un écouteur pour vérifier l'état dédié sur le port `7284` pour les sondes de vivacité et de readiness des composants CloudPrem.

#### Modifications du chart Helm {#helm-chart-changes-8}

- Ajoute des valeurs globales `volumes` et `volumeMounts` qui s'appliquent à tous les composants CloudPrem et fusionnent avec les `extraVolumes` et `extraVolumeMounts` existants par composant.
- Ajoute un support global `topologySpreadConstraints`, fusionné avec les contraintes par composant, pour répartir les pods de charge de travail CloudPrem sur les domaines de topologie.
- Met à jour les services CloudPrem et les checks de l'état de l'entrée interne AWS ALB pour utiliser le endpoint d'état dédié.

### v0.1.29 — 2026-06-05 {#v0129-2026-06-05}

*Inclus dans le chart : `0.4.2`.*

#### Modifié {#changed-9}

- Exécution plus rapide pour les requêtes d'analyse de logs courantes, incluant des requêtes de plage 2x plus rapides, des agrégations de cardinalité 1,6x plus rapides et des intersections avec des requêtes de plage jusqu'à 6x plus rapides.
- Traite les filtres `field:*` comme des requêtes d'existence et corrige le tri par agrégations de centiles.
- Réduit l'utilisation de la mémoire pour les téléchargements vers Google Cloud Storage afin d'améliorer la stabilité de l'indexation.

#### Modifications du chart Helm {#helm-chart-changes-9}

- Active la télémétrie du service BYOC par défaut avec `datadog.byocTelemetry.enabled` ; cela exporte uniquement les logs et les métriques du service BYOC, et non les logs, métriques ou traces ingérés par le client.
- Obsolète et ignore `cloudprem.index.retention`, et ne définit plus `CP_RETENTION_PERIOD`.

### v0.1.26 — 2026-05-05 {#v0126-2026-05-05}

*Inclus dans le chart : `0.4.0`.*

#### Modifié {#changed-10}

- Agrégations de termes jusqu'à 4 fois plus rapides avec tri par sous-agrégation et agrégations de cardinalité jusqu'à 1,5 fois plus rapides.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/byoc-logs/install/
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/CHANGELOG.md#070