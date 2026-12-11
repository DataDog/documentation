| Destination                                | Nombre maximal d'événements | Taille maximale (Mo) | Délai d'attente (secondes)   |
|--------------------------------------------|----------------|-------------------|---------------------|
| Amazon OpenSearch                          | Aucun          | 10                | 1                   |
| Amazon S3 (Datadog Log Archives)           | Aucun          | 100               | 900                 |
| Amazon Security Lake                       | Aucun          | 256               | 300                 |
| Azure Data Explorer (Streaming)            | 1 000          | 2                 | 1                   |
| Azure Data Explorer (Queued)               | Aucun          | 100               | 10                  |
| Azure Storage (Datadog Log Archives)       | Aucun          | 100               | 900                 |
| CrowdStrike                                | Aucun          | 1                 | 1                   |
| Datadog BYOC Logs                          | 1 000          | 4,25              | 5                   |
| Datadog Logs                               | 1 000          | 4,25              | 5                   |
| Datadog Metrics                            | 100 000        | Aucune             | 2                   |
| Elasticsearch                              | Aucun          | 10                | 1                   |
| Google Chronicle                           | Aucun          | 1                 | 15                  |
| Google Cloud Storage (Datadog Log Archives)| Aucun          | 100               | 900                 |
| Google Pub/Sub                             | 1 000          | 10                | 1                   |
| HTTP Client                                | 1 000           | 1                 | 1                   |
| Kafka                                      | 10 000         | 1                 | 1                   |
| Microsoft Sentinel                         | Aucun          | 1                 | 1                   |
| New Relic                                  | 100            | 1                 | 1                   |
| OpenSearch                                 | Aucun          | 10                | 1                   |
| SentinelOne                                | Aucun          | 1                 | 1                   |
| Socket*                                    | N/A            | N/A               | N/A                 |
| Splunk HTTP Event Collector (HEC)          | Aucun          | 1                 | 1                   |
| Sumo Logic Hosted Collector                | Aucun          | 10                | 1                   |
| Syslog*                                    | N/A            | N/A               | N/A                 |

*La destination ne regroupe pas les événements en lots.