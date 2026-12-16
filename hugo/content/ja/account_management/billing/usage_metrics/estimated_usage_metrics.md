---
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: ドキュメント
  text: 使用量メトリクス
- link: /account_management/billing/usage_metrics/finalized_usage_metrics/
  tag: ドキュメント
  text: 確定済み使用量メトリクス
- link: https://www.datadoghq.com/blog/zendesk-cost-optimization/#measuring-the-impact-of-our-optimizations
  tag: ブログ
  text: 'Datadog の大規模最適化: Zendesk におけるコスト効率の高いオブザーバビリティ'
title: 推定使用量メトリクス
---
<style>tbody code {word-break: break-word !important;}</style>

## 概要 {#overview}

Datadog は、現在の推定使用量をほぼリアルタイムで計算します。推定使用量メトリクスを使用すると、次のことが可能になります。

* 推定使用量をグラフ化する
* 任意のしきい値に基づいて、推定使用量に関する[モニター][3]を作成する
* 使用量の急増または急減に関する[モニターアラート][4]を受け取る
* コード変更が使用量に与える潜在的な影響をほぼリアルタイムで評価する

**注**: これらの使用量メトリクスは推定値であり、リアルタイムの性質上、請求対象の使用量と常に一致するとは限りません。推定使用量と請求対象の使用量の間には、平均して 10-20% の差があります。推定の性質上、使用量が少ない場合、誤差の範囲は大きくなります。

{{< img src="account_management/billing/usage-metrics-01.png" alt="ダッシュボードの例" >}}

推定使用量メトリクスをクエリする際は、スペースアグリゲーターとして `sum` (`sum by`) を使用します。これらのメトリクスの多くは、タグ別や子組織別など、複数の時系列に分割されており、`sum` のみがそれらを合計して総使用量を算出します。

## 使用タイプ {#types-of-usage}

推定使用量メトリクスは、一般的に以下の使用タイプで利用可能です。

| 使用タイプ                    | メトリクス                                   | 説明 |
|-------------------------------|------------------------------------------| ----------- |
| インフラストラクチャホスト          | `datadog.estimated_usage.hosts`, `datadog.estimated_usage.hosts.by_tag`          | 過去 1 時間に確認された一意のホスト数。|
| コンテナ                    | `datadog.estimated_usage.containers`, `datadog.estimated_usage.containers.by_tag`     | 過去 1 時間に確認された一意のコンテナ数。|
| Fargate タスク                 | `datadog.estimated_usage.fargate_tasks`, `datadog.estimated_usage.fargate_tasks.by_tag`  | 過去 5 分間に確認された一意の Fargate タスク数。<br/><br/>**注**: このメトリクスは、ECS Fargate と EKS Fargate の両方の使用量を追跡します。|
| インデックス済みカスタムメトリクス        | `datadog.estimated_usage.metrics.custom`, `datadog.estimated_usage.metrics.custom.by_metric`, `datadog.estimated_usage.metrics.custom.by_tag`  | 過去 1 時間に確認された一意のインデックス済みカスタムメトリクス数。|
| インジェストされたカスタムメトリクス       | `datadog.estimated_usage.metrics.custom.ingested`, `datadog.estimated_usage.metrics.custom.ingested.by_metric`, `datadog.estimated_usage.metrics.custom.ingested.by_tag`  | 過去 1 時間に確認された一意のインジェスト済みカスタムメトリクス数。|
| (プレビュー) インデックス済みカスタムメトリクスポイント | `datadog.estimated_usage.metrics.points.indexed`, `datadog.estimated_usage.metrics.points.indexed.by_tag`, `datadog.estimated_usage.metrics.points.indexed.hourly` | カスタムメトリクスの推定インデックス済みポイント数。|
| (プレビュー) インジェストされたカスタムメトリクスポイント | `datadog.estimated_usage.metrics.points.ingested`, `datadog.estimated_usage.metrics.points.ingested.hourly` | カスタムメトリクスの推定インジェストポイント数。|
| (プレビュー) 課金対象メトリクス名 | `datadog.estimated_usage.billable.metrics` | 月初から現在までにインデックス済みポイントが 100 を超えたメトリクス名の数。[メトリクス名の価格設定][7]が適用される組織が対象です。|
| (プレビュー) 課金対象インデックス済みポイント | `datadog.estimated_usage.billable.points` | 月初から現在までに、メトリクス名ごとに料金に含まれる 10M ポイントを超えたインデックス済みポイントの合計。[メトリクス名の価格設定][7]が適用される組織が対象です。|
| (プレビュー) インジェスト済みポイントとインデックス済みポイントの比率 | `datadog.estimated_usage.metrics.points.ratio` | インジェストされたポイントの合計とインデックス済みポイントの合計の比率。[メトリクス名の価格設定][7]が適用される組織が対象です。|
| ログインジェストバイト数 | `datadog.estimated_usage.logs.ingested_bytes` | ログのインジェスト合計（バイト単位）。|
| ログインジェストイベント数 | `datadog.estimated_usage.logs.ingested_events` | 除外されたログを含む、インジェストされたイベントの総数。|
| ログパイプラインバイト数 | `datadog.estimated_usage.logs.pipelines.ingested_bytes` | パイプラインに一致したログの量（バイト単位）。|
| ログパイプラインイベント数 | `datadog.estimated_usage.logs.pipelines.ingested_events` | 除外されたログを含む、パイプラインに一致したイベントの数。|
| ログ破棄数 | `datadog.estimated_usage.logs.drop_count` | インジェスト中に破棄されたイベントの総数。|
| ログ切り捨て数 | `datadog.estimated_usage.logs.truncated_count` | インジェスト時に切り捨てられたイベントの総数。|
| ログ切り捨てバイト数 | `datadog.estimated_usage.logs.truncated_bytes` | 切り捨てられたイベントの量（バイト単位）。|
| Error Tracking ログイベント | `datadog.estimated_usage.error_tracking.logs.events` | Error Tracking に取り込まれたエラーログの量。|
| 分析済みログ(セキュリティ) | `datadog.estimated_usage.security_monitoring.analyzed_bytes` | Cloud SIEM ログのインジェスト総量(バイト単位)。|
| APM ホスト                     | `datadog.estimated_usage.apm_hosts`, `datadog.estimated_usage.apm_hosts.by_tag` | 過去 1 時間に確認された一意の APM ホスト数。Azure App Services ホストは含まれません。|
| APM インデックス済みスパン             | `datadog.estimated_usage.apm.indexed_spans` | タグベースの保持フィルターによってインデックス化されたスパンの総数。|
| APM インジェスト済みバイト数            | `datadog.estimated_usage.apm.ingested_bytes` | インジェストされたスパンの量(バイト単位)。|
| APM インジェスト済みスパン            | `datadog.estimated_usage.apm.ingested_spans` | インジェストされたスパンの総数。|
| APM OTLP パートナーインジェスト済みバイト数 | `datadog.estimated_usage.apm.otlp_partner_ingested_bytes` | 管理対象パートナーによってインジェストされたスパンの量(バイト単位)。|
| APM ホストレスインジェスト済みバイト数   | `datadog.estimated_usage.apm.hostless_ingested_bytes` | ホストレスでインジェストされたスパンの量(バイト単位)。|
| APM Fargate タスク             | `datadog.estimated_usage.apm.fargate_tasks`, `datadog.estimated_usage.apm.fargate_tasks.by_tag` | 過去 5 分間に確認された一意の APM Fargate タスク数。|
| RUM セッション                  | `datadog.estimated_usage.rum.sessions` | RUM セッションの総数。|
| RUM インジェスト済みセッション         | `datadog.estimated_usage.rum.ingested_sessions` | インジェストされた RUM セッションの総数。<br /><br />**注**: RUM without Limits に適用されます。|
| RUM インデックス済みセッション          | `datadog.estimated_usage.rum.indexed_sessions` | 保持フィルターによってインデックス化された RUM セッションの総数。<br /><br />**注**: RUM without Limits に適用されます。|
| サーバーレス Lambda 関数   | `datadog.estimated_usage.serverless.aws_lambda_functions`, `datadog.estimated_usage.serverless.aws_lambda_functions.by_tag` | 過去 1 時間に確認された一意のサーバーレス関数の数。|
| サーバーレス呼び出し        | `datadog.estimated_usage.serverless.invocations`| 過去 1 時間におけるサーバーレス呼び出しの合計。|
| API テスト実行                 | `datadog.estimated_usage.synthetics.api_test_runs` | API テストの推定使用量。|
| ブラウザテスト実行             | `datadog.estimated_usage.synthetics.browser_test_runs`| ブラウザテストの推定使用量。|
| 並列テストスロット        | `datadog.estimated_usage.synthetics.parallel_testing_slots` | 並列テストスロットの推定使用量。|
| ネットワークホスト                 | `datadog.estimated_usage.network.hosts`, `datadog.estimated_usage.network.hosts.by_tag` | 過去 1 時間に確認された一意の CNM ホスト数。|
| ネットワークデバイス               | `datadog.estimated_usage.network.devices`, `datadog.estimated_usage.network.devices.by_tag` | 過去 1 時間に確認された一意の NDM デバイス数。|
| プロファイル済みホスト                | `datadog.estimated_usage.profiling.hosts`, `datadog.estimated_usage.profiling.hosts.by_tag` | 過去 1 時間に確認された一意のプロファイリング対象ホスト数。|
| プロファイル済みコンテナ           | `datadog.estimated_usage.profiling.containers`, `datadog.estimated_usage.profiling.containers.by_tag` | 過去 5 分間に確認された一意のプロファイリング対象コンテナ数。|
| Profiler Fargate タスク        | `datadog.estimated_usage.profiling.fargate_tasks`, `datadog.estimated_usage.profiling.fargate_tasks.by_tag` | 過去 5 分間に確認された一意のプロファイリング対象 Fargate タスク数。|
| CSPM ホスト                    | `datadog.estimated_usage.cspm.hosts`, `datadog.estimated_usage.cspm.hosts.by_tag` | 過去 1 時間に確認された一意の CSPM ホスト数。|
| CSPM コンテナ               | `datadog.estimated_usage.cspm.containers`, `datadog.estimated_usage.cspm.containers.by_tag` | 過去 5 分間に確認された一意の CSPM コンテナ数。|
| CWS ホスト                     | `datadog.estimated_usage.cws.hosts`, `datadog.estimated_usage.cws.hosts.by_tag` | 過去 1 時間に確認された重複のない CWS ホスト。|
| CWS コンテナ                | `datadog.estimated_usage.cws.containers`, `datadog.estimated_usage.cws.containers.by_tag` | 過去 5 分間に確認された重複のない CWS コンテナ。|
| データベースホスト                | `datadog.estimated_usage.dbm.hosts`, `datadog.estimated_usage.dbm.hosts.by_tag` | 過去 1 時間に確認された重複のない DBM ホスト。|
| AAP ホスト                     | `datadog.estimated_usage.asm.hosts`, `datadog.estimated_usage.asm.hosts.by_tag` | 過去 1 時間に確認された重複のない AAP ホスト。|
| AAP タスク                     | `datadog.estimated_usage.asm.tasks`, `datadog.estimated_usage.asm.tasks.by_tag` | 過去 5 分間に確認された重複のない AAP Fargate タスク。|
| CI Visibility パイプラインコミッター | `datadog.estimated_usage.ci_visibility.pipeline.committers` | 暦月の月初から現在までに確認されたパイプラインコミッター。|
| CI Visibility テストコミッター | `datadog.estimated_usage.ci_visibility.test.committers` | 暦月の月初から現在までに確認されたテストコミッター。|
| コードカバレッジコミッター | `datadog.estimated_usage.code_coverage.committers` | 暦月の月初から現在までに確認されたコードカバレッジコミッター。|
| IoT デバイス                   | `datadog.estimated_usage.iot.devices`, `datadog.estimated_usage.iot.devices.by_tag` | 過去 1 時間に確認された重複のない IoT デバイス。|
| Observability Pipelines 取り込みバイト数 | `datadog.estimated_usage.observability_pipelines.ingested_bytes` | Observability Pipelines によって取り込まれたデータ量。|
| カスタムイベント                 | `datadog.estimated_usage.events.custom_events` | 送信されたカスタムイベントの量。|
| 取り込みイベント               | `datadog.estimated_usage.events.ingested_events` | Events によって取り込まれたデータ量。|
| Sensitive Data Scanner のスキャン済みバイト数 | `datadog.estimated_usage.sds.scanned_bytes` | Sensitive Data Scanner によってスキャンされたデータ量(バイト単位)。Logs、APM、RUM、Events に適用されます。[機密データスキャナーの使用状況を監視する][8] を参照します。|
| Code Security SAST コミッター | `datadog.estimated_usage.code_security.sast.committers` | 暦月の月初から現在までに確認された SAST コミッター。|
| Code Security SCA コミッター  | `datadog.estimated_usage.code_security.sca.committers`  | 暦月の月初から現在までに確認された SCA コミッター。 |
| Code Security SCA ホスト       | `datadog.estimated_usage.asm.vulnerability_oss_host`, `datadog.estimated_usage.asm.vulnerability_oss_host.by_tag` | 過去 1 時間に確認された重複のない SCA ホスト。|
| Code Security Secret Scanning コミッター  | `datadog.estimated_usage.code_security.secrets.committers`  | 暦月の月初から現在までに確認された Secret Scanning コミッター。 |
| Code Security IaC コミッター  | `datadog.estimated_usage.code_security.iac.committers`  | 暦月の月初から現在までに確認された Infrastructure as Code (IaC) コミッター。 |
| Incident Management シート  | `datadog.estimated_usage.incident_management.seats`  | スタンドアロンの Incident Management 用ユーザーシート。 |
| Incident Management の月間アクティブユーザー  | `datadog.estimated_usage.incident_management.monthly_active_users`  | 暦月の月初から現在までに確認された Incident Management の重複のないアクティブユーザー(旧課金方式)。  |

{{< img src="account_management/billing/usage-metrics-02.png" alt="メトリクス名" >}}

## by_tag 推定使用量メトリクスのタグ設定 {#setting-tags-for-your-by-tag-estimated-usage-metrics}
by_tag 推定使用量メトリクスでタグ別の内訳を設定するには、[Usage Attribution](使用量のアトリビューション) ページで team や env などのタグを設定します(PRO プランをご利用の場合は、[Customer Success Manager](カスタマーサクセスマネージャー) を通じてこの機能へのアクセスをリクエストできます)。変更は次の 00:00 UTC に有効になります。

{{< img src="account_management/billing/setting-eum-tags-in-ua.png" alt="Usage Attribution での by_tag EUM タグの設定" >}}

## [Dashboards](ダッシュボード) {#dashboards}

すぐに使える推定使用量ダッシュボードが用意されており、これらのメトリクスを使用した便利なクエリを提供しています。これらのダッシュボードを複製して、使用量メトリクスの利用を開始することができます。これらのダッシュボードを探すには、[Dashboards preset lists](ダッシュボードのプリセットリスト) に移動し、「Estimated Usage」を検索します。

## マルチ組織の使用量 {#multi-org-usage}

複数の組織を持つアカウントでは、`from` フィールドを使用して子組織の推定使用量を集計し、アカウント全体の使用量を監視できます。

{{< img src="account_management/billing/usage-metrics-03.png" alt="マルチ組織の使用量" >}}

## トラブルシューティング {#troubleshooting}

技術的なご質問は、[Datadog support][1] までお問い合わせください。

請求に関するご質問は、担当の [Customer Success][2] Manager までお問い合わせください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: mailto:success@datadoghq.com
[3]: /ja/monitors/types/metric/?tab=threshold
[4]: /ja/logs/guide/best-practices-for-log-management/#alert-on-indexed-logs-volume-since-the-beginning-of-the-month
[5]: https://app.datadoghq.com/dashboard/lists/preset/3?q=estimated%20usage
[6]: /ja/account_management/billing/usage_attribution/
[7]: /ja/account_management/billing/metric_name_pricing/
[8]: /ja/security/sensitive_data_scanner/guide/monitor-sds-usage/