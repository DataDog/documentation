| Destino                                | Máximo de eventos | Tamaño máximo (MB) | Tiempo de espera (segundos)   |
|--------------------------------------------|----------------|-------------------|---------------------|
| Amazon OpenSearch                          | Ninguno           | 10                | 1                   |
| Amazon S3 (Datadog Log Archives)           | Ninguno           | 100               | 900                 |
| Amazon Security Lake                       | Ninguno           | 256               | 300                 |
| Azure Data Explorer (Streaming)            | 1.000          | 2                 | 1                   |
| Azure Data Explorer (Queued)               | Ninguno           | 100               | 10                  |
| Azure Storage (Datadog Log Archives)       | Ninguno           | 100               | 900                 |
| CrowdStrike                                | Ninguno           | 1                 | 1                   |
| Datadog BYOC Logs                          | 1.000          | 4.25              | 5                   |
| Datadog Logs                               | 1.000          | 4.25              | 5                   |
| Datadog Metrics                            | 100.000        | Ninguno           | 2                   |
| Elasticsearch                              | Ninguno           | 10                | 1                   |
| Google Chronicle                           | Ninguno           | 1                 | 15                  |
| Google Cloud Storage (Datadog Log Archives)| Ninguno           | 100               | 900                 |
| Google Pub/Sub                             | 1.000          | 10                | 1                   |
| HTTP Client                                | 1.000           | 1                 | 1                   |
| Kafka                                      | 10.000         | 1                 | 1                   |
| Microsoft Sentinel                         | Ninguno           | 1                 | 1                   |
| New Relic                                  | 100            | 1                 | 1                   |
| OpenSearch                                 | Ninguno          | 10                | 1                   |
| SentinelOne                                | Ninguno          | 1                 | 1                   |
| Socket*                                    | N/A            | N/A               | N/A                 |
| Splunk HTTP Event Collector (HEC)          | Ninguno          | 1                 | 1                   |
| Sumo Logic Hosted Collector                | Ninguno          | 10                | 1                   |
| Syslog*                                    | N/A            | N/A               | N/A                 |

*El destino no procesa eventos por lotes.