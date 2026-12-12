| 대상                                | 최대 이벤트 수 | 최대 크기(MB) | 시간 초과(초)   |
|--------------------------------------------|----------------|-------------------|---------------------|
| Amazon OpenSearch                          | 없음           | 10                | 1                   |
| Amazon S3 (Datadog Log Archives)           | 없음           | 100               | 900                 |
| Amazon Security Lake                       | 없음           | 256               | 300                 |
| Azure Data Explorer (Streaming)            | 1,000          | 2                 | 1                   |
| Azure Data Explorer (Queued)               | 없음           | 100               | 10                  |
| Azure Storage (Datadog Log Archives)       | 없음           | 100               | 900                 |
| CrowdStrike                                | 없음           | 1                 | 1                   |
| Datadog BYOC Logs                          | 1,000          | 4.25              | 5                   |
| Datadog Logs                               | 1,000          | 4.25              | 5                   |
| Datadog Metrics                            | 100,000        | 없음              | 2                   |
| Elasticsearch                              | 없음           | 10                | 1                   |
| Google Chronicle                           | 없음           | 1                 | 15                  |
| Google Cloud Storage (Datadog Log Archives)| 없음           | 100               | 900                 |
| Google Pub/Sub                             | 1,000          | 10                | 1                   |
| HTTP Client                                | 1000           | 1                 | 1                   |
| Kafka                                      | 10,000         | 1                 | 1                   |
| Microsoft Sentinel                         | 없음           | 1                 | 1                   |
| New Relic                                  | 100            | 1                 | 1                   |
| OpenSearch                                 | 없음           | 10                | 1                   |
| SentinelOne                                | 없음           | 1                 | 1                   |
| Socket*                                    | 해당 없음            | 해당 없음               | 해당 없음                 |
| Splunk HTTP Event Collector (HEC)          | 없음           | 1                 | 1                   |
| Sumo Logic Hosted Collector                | 없음           | 10                | 1                   |
| Syslog*                                    | 해당 없음            | 해당 없음               | 해당 없음                 |

*대상은 이벤트를 배치 처리하지 않습니다.