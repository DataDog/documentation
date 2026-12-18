---
aliases:
- /fr/cloudprem/troubleshooting/
- /fr/cloudprem/operate/troubleshooting/
further_reading:
- link: /byoc-logs/architecture/
  tag: Documentation
  text: Architecture BYOC pour les logs
- link: /observability_pipelines/scaling_and_performance/
  tag: Documentation
  text: Mise à l'échelle et performances d'Observability Pipelines
title: Dépannage
---
## Présentation {#overview}

Cette page fournit des conseils de dépannage pour les problèmes courants que vous pourriez rencontrer lors du déploiement ou de l'exploitation de Datadog BYOC (Bring Your Own Cloud) pour les logs. Elle inclut des messages d'erreur types, des étapes de diagnostic et des conseils pour résoudre les problèmes liés aux autorisations d'accès, à la configuration du stockage et à l'état de santé des composants. Utilisez ce guide pour diagnostiquer des problèmes ou pour recueillir du contexte avant de contacter le [support Datadog][1].


## État de santé des composants {#component-health}

### Pods ne démarrant pas {#pods-not-starting}

**Vérifiez les événements des pods :**

```bash
kubectl describe pod -n datadog-byoc-logs <pod-name>
```

**Problèmes courants :**
- Ressources insuffisantes : vérifiez la capacité des nœuds avec `kubectl describe nodes`
- Erreurs d'extraction d'image : vérifiez la connectivité réseau et la disponibilité de l'image
- Secret introuvable : vérifiez que les secrets existent avec `kubectl get secrets -n datadog-byoc-logs`

## Autorisations d'accès {#access-permissions}

Les erreurs les plus courantes proviennent des autorisations d'accès au stockage d'objets ou au metastore. Pour résoudre les problèmes, utilisez `kubectl` et vérifiez les logs des composants BYOC : pods indexer, pods metastore et pods searcher.

## Erreurs du metastore {#metastore-errors}

### Le metastore ne peut pas se connecter à PostgreSQL {#metastore-cannot-connect-to-postgresql}

**Erreur** : `failed to connect to metastore: connection error: pool timed out`

**Solution** : vérifiez que PostgreSQL est accessible depuis le cluster :

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

Causes courantes :
- PostgreSQL n'est pas accessible depuis le réseau du cluster
- Les règles du pare-feu bloquent la connexion
- Host, port ou identifiants incorrects dans le secret `byoc-logs-metastore-uri`

**Erreur** : `failed to connect to metastore: invalid port number`

**Solution** : vérifiez que le mot de passe dans l'URI du metastore est encodé pour une URL. Les caractères spéciaux doivent être échappés :

```
# Correct format
postgresql://user:abc%2Fdef%2Bghi%3D@host:5432/byoc-logs

# Incorrect format (fails)
postgresql://user:abc/def+ghi=@host:5432/byoc-logs
```

### Index introuvable ou clusters multiples dans la console {#index-not-found-or-multiple-clusters-in-the-console}

**Symptôme :** Les logs de l'indexeur affichent de manière répétée :

```
ERROR quickwit: command failed error=metastore error `index `datadog` not found`
```

Le cluster finit par tomber en panne et la console BYOC affiche plusieurs clusters alors que vous n'en attendez qu'un.

**Cause :** L'URI du metastore n'est pas définie correctement, le metastore revient donc à un stockage local basé sur des fichiers. Chaque fois que le pod du metastore redémarre, le fichier est effacé et un nouveau metastore est créé ; toutes les métadonnées de l'index sont perdues. Une erreur antérieure dans les logs indique souvent la mauvaise configuration :

```
ERROR quickwit: command failed error=failed to resolve metastore uri postgresql://user:***redacted***@<host>/<database>
```

**Solution :** Vérifiez que l'URI du metastore est correctement définie. Effectuez un transfert de port vers le pod du metastore et inspectez la configuration en cours d'exécution :

```bash
kubectl port-forward -n datadog-byoc-logs <pod-name> 7280:7280
curl -s http://localhost:7280/api/v1/config
```

Confirmez que `metastore_uri` pointe vers votre instance PostgreSQL. Si le mot de passe contient des caractères spéciaux, vérifiez qu'il est encodé en URL (voir [Le metastore ne peut pas se connecter à PostgreSQL](#metastore-cannot-connect-to-postgresql)).

## Erreurs de stockage {#storage-errors}

Si vous avez défini des identifiants ou une région AWS/GKE/Azure incorrects, vous verrez ce message d'erreur avec le type `Unauthorized` ou `Internal` dans les logs de vos indexeurs :

```
Command failed: Another error occurred. `Metastore error`. Cause: `StorageError(kind=Unauthorized, source=failed to fetch object: s3://my-bucket/datadog-index/some-id.split)`
```

Action : Vérifiez si votre pod a accès au bucket.

## Problèmes d'ingestion {#ingestion-issues}

### Erreurs d'ingestion sur les indexeurs BYOC {#ingest-errors-on-byoc-logs-indexers}

**Symptôme :** Les logs de l'indexeur indiquent des erreurs d'ingestion, ou la métrique `ingest_requests.count` montre des échecs dans le dashboard standard.

**Causes courantes :**
- **Indexeurs sous-dimensionnés :** Vérifiez l'utilisation du processeur et la métrique `pending_merge_ops.gauge`. Si les opérations de fusion s'accumulent, les indexeurs ont besoin de plus de CPU ou de pods supplémentaires.
- **Disque plein :** Vérifiez `disk.available_space.gauge`. Si le log de pré-écriture (WAL) est plein, les indexeurs cessent d'accepter de nouvelles données. Augmentez la taille du volume persistant ou ajoutez plus de pods d'indexeur.

Si vous utilisez Observability Pipelines devant BYOC, consultez la page [Mise à l'échelle et performances][2] d'Observability Pipelines.

### Erreurs 429 (Too Many Requests) occasionnelles {#occasional-429-too-many-requests-errors}

Un faible taux d'erreurs 429 n'est pas un problème en soi. Le Datadog Agent ou Observability Pipelines mettent en mémoire tampon les charges utiles et relancent la requête automatiquement.

Les erreurs 429 signifient généralement que le cluster manque temporairement de shards. Déclencheurs courants :

- Lors du déploiement initial ou après un redémarrage, pendant que le cluster se stabilise
- Le débit d'ingestion a augmenté rapidement
- Un pod d'indexeur est tombé en panne
- L'ingestion a été suspendue pendant un certain temps et le nombre de shards a diminué

La véritable préoccupation concerne les erreurs 429 persistantes qui saturent la mémoire tampon du client. Si les erreurs 429 persistent, le cluster est probablement sous-dimensionné : ajoutez des pods d'indexeur ou augmentez `indexer.podSize`.

**Surveillez la perte de logs côté client :** Surveillez les métriques suivantes du Datadog Agent pour détecter les logs perdus :

| Métrique | Ce qu'elle mesure |
|--------|------------------|
| `datadog.logs.bytes_missed` | Octets provenant de logs qui n'ont pas pu être suivis après une rotation de fichier (l'Agent n'avait pas fini de lire le fichier précédent). |
| `datadog.logs_client_http_destination.payloads_dropped` | Charges utiles de logs abandonnées en raison d'erreurs HTTP. L'Agent effectue de nouvelles tentatives sur presque toutes les erreurs, donc une valeur non nulle indique un problème réel. |

Si l'une ou l'autre de ces métriques augmente, contactez le support Datadog.

## Performances de recherche {#search-performance}

### Requêtes dépassant le délai d'attente {#queries-timing-out}

**Symptôme :** Les requêtes de recherche dans Log Explorer renvoient des erreurs ou prennent plus de temps que prévu. Les widgets du Dashboard affichent No Data ou des icônes de chargement.

**Causes courantes :**
- **Nombre insuffisant de pods searcher :** Vérifiez l'utilisation du processeur des searchers. Si les pods ont une utilisation élevée du processeur, ajoutez plus de réplicas ou augmentez `searcher.podSize`.
- **Requêtes Wildcard avec recherche dans l'événement complet :** Les requêtes comme `*:*abcd*`) sont nettement plus coûteuses que les requêtes de préfixe ou de terme ciblant un seul champ. Envisagez d'utiliser des champs et des termes de requête plus spécifiques.
- **Plages temporelles étendues avec agrégations :** Les requêtes d'agrégation (séries temporelles, classements, centiles) sur des plages de plusieurs jours analysent de grandes quantités de données. Réduisez la plage temporelle ou augmentez les ressources des searchers.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: /fr/observability_pipelines/scaling_and_performance/