---
aliases:
- /fr/cloudprem/operate/monitoring/
description: Découvrez comment surveiller des métriques spécifiques pour votre déploiement
  BYOC for Logs
title: Surveiller BYOC for Logs
---
## Dashboards {#dashboards}

BYOC (Bring Your Own Cloud) for Logs fournit un dashboard prêt à l'emploi qui surveille les métriques BYOC clés.

### Configuration {#setup}

Ces métriques sont exportées par [DogStatsD][1]. Vous pouvez soit :

- Exécutez DogStatsD en tant que service autonome, ou
- Exécutez le Datadog Agent (qui inclut DogStatsD par défaut)

Configurez l'une ou l'autre option avec la clé d'API de votre organisation pour exporter ces métriques. Dès que votre cluster BYOC est connecté à Datadog, le dashboard prêt à l'emploi est automatiquement créé et vous pouvez y accéder depuis votre [liste des Dashboards][2].

<div class="alert alert-info">Pour afficher les métriques de distribution sur votre dashboard, vous devez <a href="/metrics/distributions/#enabling-advanced-query-functionality">activer la fonctionnalité de requête avancée</a>.</div>

### Données collectées {#data-collected}

| Métrique | Description |
|---|---|
| **indexed_events.count**<br/>(Compteur) | Nombre d'événements indexés |
| **indexed_events_bytes.count**<br/>(Compteur) | Nombre d'octets indexés |
| **ingest_requests.count**<br/>(Compteur) | Nombre de requêtes d'ingestion |
| **ingest_requests.duration_seconds**<br/>(Histogramme) | Latence des requêtes d'ingestion |
| **object_storage_delete_requests.count**<br/>(Compteur) | Nombre de requêtes de suppression sur le stockage d'objets |
| **object_storage_get_requests.count**<br/>(Compteur) | Nombre de requêtes GET sur le stockage d'objets |
| **object_storage_get_requests_bytes.count**<br/>(Compteur) | Nombre total d'octets lus depuis le stockage d'objets via des requêtes GET |
| **object_storage_put_requests.count**<br/>(Compteur) | Nombre de requêtes PUT sur le stockage d'objets |
| **object_storage_put_requests_bytes.count**<br/>(Compteur) | Nombre total d'octets écrits dans le stockage d'objets via des requêtes PUT |
| **pending_merge_ops.gauge**<br/>(Jauge) | Nombre d'opérations de fusion en attente |
| **search_requests.count**<br/>(Compteur) | Nombre de requêtes de recherche |
| **search_requests.duration_seconds**<br/>(Histogramme) | Latence des requêtes de recherche |
| **metastore_requests.count**<br/>(Compteur) | Nombre de requêtes metastore |
| **metastore_requests.duration_seconds**<br/>(Histogramme) | Latence des requêtes metastore |
| **cpu.usage.gauge**<br/>(Jauge) | Pourcentage d'utilisation du processeur |
| **uptime.gauge**<br/>(Jauge) | Temps de fonctionnement du service en secondes |
| **memory.allocated_bytes.gauge**<br/>(Jauge) | Mémoire allouée en octets |
| **disk.bytes_read.counter**<br/>(Compteur) | Nombre total d'octets lus depuis le disque |
| **disk.bytes_written.counter**<br/>(Compteur) | Nombre total d'octets écrits sur le disque |
| **disk.available_space.gauge**<br/>(Jauge) | Espace disque disponible en octets |
| **disk.total_space.gauge**<br/>(Jauge) | Capacité totale du disque en octets |
| **network.bytes_recv.counter**<br/>(Compteur) | Nombre total d'octets reçus sur le réseau |
| **network.bytes_sent.counter**<br/>(Compteur) | Nombre total d'octets envoyés sur le réseau |

<!-- ## Alerts, autoscaling, upgrades

Coming soon. -->

[1]: https://docs.datadoghq.com/fr/extend/dogstatsd/?tab=hostagent
[2]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1