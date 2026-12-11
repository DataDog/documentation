| 送信先                                | 最大イベント数 | 最大サイズ (MB) | タイムアウト (秒)   |
|--------------------------------------------|----------------|-------------------|---------------------|
| Amazon OpenSearch                          | なし           | 10                | 1                   |
| Amazon S3 (Datadog Log Archives)           | なし           | 100               | 900                 |
| Amazon Security Lake                       | なし           | 256               | 300                 |
| Azure Data Explorer (Streaming)            | 1,000          | 2                 | 1                   |
| Azure Data Explorer (Queued)               | なし           | 100               | 10                  |
| Azure Storage (Datadog Log Archives)       | なし           | 100               | 900                 |
| CrowdStrike                                | なし           | 1                 | 1                   |
| Datadog BYOC Logs                          | 1,000          | 4.25              | 5                   |
| Datadog Logs                               | 1,000          | 4.25              | 5                   |
| Datadog Metrics                            | 100,000        | なし              | 2                   |
| Elasticsearch                              | なし           | 10                | 1                   |
| Google Chronicle                           | なし           | 1                 | 15                  |
| Google Cloud Storage (Datadog Log Archives)| なし           | 100               | 900                 |
| Google Pub/Sub                             | 1,000          | 10                | 1                   |
| HTTP Client                                | 1000           | 1                 | 1                   |
| Kafka                                      | 10,000         | 1                 | 1                   |
| Microsoft Sentinel                         | なし           | 1                 | 1                   |
| New Relic                                  | 100            | 1                 | 1                   |
| OpenSearch                                 | なし           | 10                | 1                   |
| SentinelOne                                | なし           | 1                 | 1                   |
| Socket*                                    | N/A            | N/A               | N/A                 |
| Splunk HTTP Event Collector (HEC)          | なし           | 1                 | 1                   |
| Sumo Logic Hosted Collector                | なし           | 10                | 1                   |
| Syslog*                                    | N/A            | N/A               | N/A                 |

*送信先はイベントをバッチ処理しません。