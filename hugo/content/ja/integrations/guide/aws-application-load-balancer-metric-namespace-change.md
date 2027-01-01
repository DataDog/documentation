---
description: 'aws.elb.* 名前空間における AWS Application Load Balancer メトリクスの廃止: 影響を受けるメトリクス、スケジュール、移行手順'
further_reading:
- link: /integrations/amazon_elb/
  tag: ドキュメント
  text: Amazon ELB インテグレーション
- link: /integrations/amazon_web_services/
  tag: ドキュメント
  text: AWS インテグレーション
private: true
title: aws.elb 名前空間における Application Load Balancer メトリクスの廃止
---
## 概要 {#overview}

このガイドは、Datadog AWS インテグレーションにおけるレガシーな動作について [Datadog サポート][2] から連絡を受けた Datadog のお客様にのみ適用されます。お客様のアカウントでは、AWS Application Load Balancer (ALB) メトリクスが `aws.applicationelb.*` と `aws.elb.*` の両方の名前空間で報告されていました。2026 年 6 月、Datadog はこのレガシーな二重報告を削除し、ALB メトリクスが本来の正しい名前空間である `aws.applicationelb.*` のみで報告されるようにしました。

**Classic ELB メトリクスは影響を受けません。**これらは引き続き `aws.elb.*` で報告されます。

`aws.elb.*` 名前空間を参照するモニター、ダッシュボード、またはノートブックで ALB メトリクスを使用している場合は、クエリを更新して `aws.applicationelb.*` を使用します。

## この変更の理由{#why-this-change}

AWS が 2016 年に Application Load Balancer を導入した際、Datadog は Classic ELB から ALB への移行を支援するため、ALB メトリクスを `aws.applicationelb.*` と `aws.elb.*` の両方で報告し始めました。この二重報告は、2018 年以降、新規のお客様に対しては有効になっていません。

Classic ELB と ALB は、一部が重複する、それぞれ異なるメトリクス群を報告します。同じメトリクス名が 2 つの名前空間に表示されることで、各メトリクスが何を表しているのかについて混乱が生じていました。レガシーな二重報告を削除することで、監視がより明確かつ一貫したものになりました。

## スケジュール {#timeline}

Datadog は 2026 年 6 月に `aws.elb.*` 名前空間からレガシーな ALB メトリクスを削除しました。まだ対応していない場合は、影響を受けるモニター、ダッシュボード、ノートブックを確認して更新します。

## 影響を受けるお客様{#who-is-affected}

以下のすべてに該当する場合、影響を受けます。

- Datadog AWS インテグレーションがインストールされている。
- `AWS/ApplicationELB`名前空間からメトリクスを収集している。
- 1 つ以上の連携済み AWS アカウントで Application Load Balancer を使用している。
- 組織が Datadog の US1 サイトに属している。

**注**: Datadog Support は、影響を受けるすべてのお客様に直接連絡します。連絡を受けていない場合、この廃止措置はお客様のアカウントには適用されません。

## 影響を受けるクエリを特定する方法 {#how-to-identify-affected-queries}

`aws.elb.*` 配下のメトリクスは、Classic ELB または Application Load Balancer のいずれかから取得されます。各メトリクスのタグを使用して、取得元を特定します:

- `loadbalancer:app/*` でタグ付けされたメトリクスは、Application Load Balancer から取得されます。**これらは影響を受けます。**変更後、これらは `aws.elb.*` 配下では報告されなくなりました。同等のメトリクスは `aws.applicationelb.*` 配下で利用できます。
- `loadbalancername:*` でタグ付けされたメトリクスは、Classic ELB から取得されます。**これらは影響を受けません。**

**注**: Classic ELB と ALB はどちらも、ロードバランサー名を値とする `name:` タグを使用します。`name` だけでは取得元を区別できません。

## 影響を受けるモニター、ダッシュボード、ノートブックの検索 {#find-affected-monitors-dashboards-and-notebooks}

影響を受けるメトリクスを参照しているモニター、ダッシュボード、ノートブックを探すには:

1. Datadog の [Metrics Catalog](メトリクスカタログ) ページに移動します。
2. 以下の [更新対象メトリクス](#metrics-to-update-application-load-balancer) の表から、`aws.elb.peak_lcus` などのメトリクスを検索します。
3. メトリクスの詳細パネルで、[**Related Assets**](関連アセット) を開きます。
4. そのメトリクスを使用しているモニター、ダッシュボード、ノートブックのリストを確認します。
5. [対処方法](#what-to-do) の説明に従って、各アセットを更新します。

組織全体で影響を受けるアセットを特定する際にサポートが必要な場合は、[Datadog Support][2] にお問い合わせください。

## 対処方法 {#what-to-do}

`aws.elb.*` 名前空間を参照するクエリがないか、モニター、ダッシュボード、ノートブックを確認します。各クエリの目的に応じて、次の操作を行います:

| クエリの意図 | アクション |
| --- | --- |
| Classic ELB のみを監視 | 変更は不要です。Classic ELB メトリクスは引き続き `aws.elb.*` で報告されます。|
| Application Load Balancer を監視 | クエリを更新して、`aws.elb.*` ではなく `aws.applicationelb.*` 名前空間を使用します。|
| Classic ELB と Application Load Balancer の両方を監視 | クエリを分けます。Classic ELB には `aws.elb.*` を使い続け、Application Load Balancer には `aws.applicationelb.*` を使用する新しいクエリを作成します。|

**注**: `aws.applicationelb.*` の代替メトリクス名は、表に記載された 2 つの JWT メトリクスを除き、従来の `aws.elb.*` の名前と完全に一致します。これらのメトリクスの新しい名前では、`jwt` と `validation` の間にアンダースコアが追加されています。

## 影響を受けるメトリクス {#affected-metrics}

以下のセクションに `aws.elb.*` 配下のすべてのメトリクスを示します: 更新対象が 68 個、確認対象が 9 個、影響を受けないものが 24 個です。

### 更新するメトリクス（Application Load Balancer） {#metrics-to-update-application-load-balancer}

これらのメトリクスは常に Application Load Balancer から取得され、Classic Load Balancer から取得されることはありません。これらは `aws.applicationelb.*` でも報告されていたメトリクスの重複でした。現在は `aws.applicationelb.*` でのみ報告されます。同等の `aws.applicationelb.*` メトリクスを使用するようクエリを更新します。

{{% collapse-content title="68個のメトリクスをすべて表示" level="h4" expanded=false %}}

| 以前のメトリクス (`aws.elb.*`) | 現在のメトリクス (`aws.applicationelb.*`) |
| --- | --- |
| `aws.elb.active_connection_count` | `aws.applicationelb.active_connection_count` |
| `aws.elb.active_zonal_shift_host_count` | `aws.applicationelb.active_zonal_shift_host_count` |
| `aws.elb.anomalous_host_count` | `aws.applicationelb.anomalous_host_count` |
| `aws.elb.app_cookie_non_stickiness_count` | `aws.applicationelb.app_cookie_non_stickiness_count` |
| `aws.elb.byoip_util_percentage` | `aws.applicationelb.byoip_util_percentage` |
| `aws.elb.client_tlsnegotiation_error_count` | `aws.applicationelb.client_tlsnegotiation_error_count` |
| `aws.elb.consumed_lcus` | `aws.applicationelb.consumed_lcus` |
| `aws.elb.desync_mitigation_mode_non_compliant_request` | `aws.applicationelb.desync_mitigation_mode_non_compliant_request` |
| `aws.elb.dropped_invalid_header_request_count` | `aws.applicationelb.dropped_invalid_header_request_count` |
| `aws.elb.elbauth_error` | `aws.applicationelb.elbauth_error` |
| `aws.elb.elbauth_failure` | `aws.applicationelb.elbauth_failure` |
| `aws.elb.elbauth_latency` | `aws.applicationelb.elbauth_latency` |
| `aws.elb.elbauth_refresh_token_success` | `aws.applicationelb.elbauth_refresh_token_success` |
| `aws.elb.elbauth_success` | `aws.applicationelb.elbauth_success` |
| `aws.elb.elbauth_user_claims_size_exceeded` | `aws.applicationelb.elbauth_user_claims_size_exceeded` |
| `aws.elb.excessive_low_reputation_packets` | `aws.applicationelb.excessive_low_reputation_packets` |
| `aws.elb.forwarded_invalid_header_request_count` | `aws.applicationelb.forwarded_invalid_header_request_count` |
| `aws.elb.grpc_request_count` | `aws.applicationelb.grpc_request_count` |
| `aws.elb.healthy_state_dns` | `aws.applicationelb.healthy_state_dns` |
| `aws.elb.healthy_state_routing` | `aws.applicationelb.healthy_state_routing` |
| `aws.elb.httpcode_elb_3xx` | `aws.applicationelb.httpcode_elb_3xx` |
| `aws.elb.httpcode_elb_5_0_0` | `aws.applicationelb.httpcode_elb_5_0_0` |
| `aws.elb.httpcode_elb_5_0_2` | `aws.applicationelb.httpcode_elb_5_0_2` |
| `aws.elb.httpcode_elb_5_0_3` | `aws.applicationelb.httpcode_elb_5_0_3` |
| `aws.elb.httpcode_elb_5_0_4` | `aws.applicationelb.httpcode_elb_5_0_4` |
| `aws.elb.httpcode_target_2xx` | `aws.applicationelb.httpcode_target_2xx` |
| `aws.elb.httpcode_target_3xx` | `aws.applicationelb.httpcode_target_3xx` |
| `aws.elb.httpcode_target_4xx` | `aws.applicationelb.httpcode_target_4xx` |
| `aws.elb.httpcode_target_5xx` | `aws.applicationelb.httpcode_target_5xx` |
| `aws.elb.httpfixed_response` | `aws.applicationelb.httpfixed_response` |
| `aws.elb.httpredirect` | `aws.applicationelb.httpredirect` |
| `aws.elb.httpredirect_url_limit_exceeded` | `aws.applicationelb.httpredirect_url_limit_exceeded` |
| `aws.elb.ipv_6processed_bytes` | `aws.applicationelb.ipv_6processed_bytes` |
| `aws.elb.ipv_6request_count` | `aws.applicationelb.ipv_6request_count` |
| `aws.elb.jwtvalidation_failure_count` | `aws.applicationelb.jwt_validation_failure_count` |
| `aws.elb.jwtvalidation_success_count` | `aws.applicationelb.jwt_validation_success_count` |
| `aws.elb.lambda_internal_error` | `aws.applicationelb.lambda_internal_error` |
| `aws.elb.lambda_target_processed_bytes` | `aws.applicationelb.lambda_target_processed_bytes` |
| `aws.elb.lambda_user_error` | `aws.applicationelb.lambda_user_error` |
| `aws.elb.low_reputation_packets_dropped` | `aws.applicationelb.low_reputation_packets_dropped` |
| `aws.elb.low_reputation_requests_denied` | `aws.applicationelb.low_reputation_requests_denied` |
| `aws.elb.mitigated_host_count` | `aws.applicationelb.mitigated_host_count` |
| `aws.elb.new_connection_count` | `aws.applicationelb.new_connection_count` |
| `aws.elb.non_sticky_request_count` | `aws.applicationelb.non_sticky_request_count` |
| `aws.elb.peak_lcus` | `aws.applicationelb.peak_lcus` |
| `aws.elb.peak_lcus.maximum` | `aws.applicationelb.peak_lcus.maximum` |
| `aws.elb.peak_lcus.samplecount` | `aws.applicationelb.peak_lcus.samplecount` |
| `aws.elb.peak_lcus.sum` | `aws.applicationelb.peak_lcus.sum` |
| `aws.elb.processed_bytes` | `aws.applicationelb.processed_bytes` |
| `aws.elb.rejected_connection_count` | `aws.applicationelb.rejected_connection_count` |
| `aws.elb.request_count_per_target` | `aws.applicationelb.request_count_per_target` |
| `aws.elb.reserved_lcus` | `aws.applicationelb.reserved_lcus` |
| `aws.elb.rule_evaluations` | `aws.applicationelb.rule_evaluations` |
| `aws.elb.target_connection_error_count` | `aws.applicationelb.target_connection_error_count` |
| `aws.elb.target_control_active_channel_count` | `aws.applicationelb.target_control_active_channel_count` |
| `aws.elb.target_control_channel_error_count` | `aws.applicationelb.target_control_channel_error_count` |
| `aws.elb.target_control_new_channel_count` | `aws.applicationelb.target_control_new_channel_count` |
| `aws.elb.target_control_processed_bytes` | `aws.applicationelb.target_control_processed_bytes` |
| `aws.elb.target_control_request_count` | `aws.applicationelb.target_control_request_count` |
| `aws.elb.target_control_request_reject_count` | `aws.applicationelb.target_control_request_reject_count` |
| `aws.elb.target_control_work_queue_length` | `aws.applicationelb.target_control_work_queue_length` |
| `aws.elb.target_response_time.average` | `aws.applicationelb.target_response_time.average` |
| `aws.elb.target_response_time.maximum` | `aws.applicationelb.target_response_time.maximum` |
| `aws.elb.target_response_time.p50` | `aws.applicationelb.target_response_time.p50` |
| `aws.elb.target_response_time.p90` | `aws.applicationelb.target_response_time.p90` |
| `aws.elb.target_response_time.p95` | `aws.applicationelb.target_response_time.p95` |
| `aws.elb.target_response_time.p99` | `aws.applicationelb.target_response_time.p99` |
| `aws.elb.target_tlsnegotiation_error_count` | `aws.applicationelb.target_tlsnegotiation_error_count` |
| `aws.elb.unhealthy_routing_request_count` | `aws.applicationelb.unhealthy_routing_request_count` |
| `aws.elb.unhealthy_state_dns` | `aws.applicationelb.unhealthy_state_dns` |
| `aws.elb.unhealthy_state_routing` | `aws.applicationelb.unhealthy_state_routing` |

{{% /collapse-content %}}

### 確認が必要なメトリクス (影響を受ける可能性あり) {#metrics-to-verify-may-be-affected}

これらのメトリクス名は Classic ELB と Application Load Balancer の両方に存在します。影響を受けるかどうかは、それらがどのタイプのロードバランサーから発生したかによって異なりました。[影響を受けるクエリを特定する方法](#how-to-identify-affected-queries) のタグによる判別方法を使用して、取得元を特定します。

**注**: 重複するメトリクスのうち 3 つは、移行時に名前空間の変更に加えて動作も変わりました:

- **`aws.elb.request_count`** → `aws.applicationelb.request_count`: レガシーメトリクスはレート (60 で除算) ですが、代替メトリクスはカウントです。移行後は `.as_rate()` を追加するか、メトリクスをカウントとして扱うようにクエリを調整します。
- **`aws.elb.httpcode_elb_4xx`**また、**`aws.elb.httpcode_elb_5xx`** → `aws.applicationelb.httpcode_elb_4xx` と `aws.applicationelb.httpcode_elb_5xx`: ALB から取得した場合、レガシーメトリクスは実際のレートの 60 倍の値を報告していました。Datadog は Classic ELB に対してのみ 60 で除算します。置換後のメトリクスはカウントとして正しく報告されます。移行後は数値が異なることを想定します。`.as_rate()` を追加するか、クエリをカウントのまま維持します。

| メトリクス名 | ソースが次の場合に影響を受ける |
| --- | --- |
| `aws.elb.healthy_host_count` | Application Load Balancer |
| `aws.elb.healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.healthy_host_count.minimum` | Application Load Balancer |
| `aws.elb.httpcode_elb_4xx` | Application Load Balancer |
| `aws.elb.httpcode_elb_5xx` | Application Load Balancer |
| `aws.elb.request_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.minimum` | Application Load Balancer |

### 影響を受けないメトリクス (Classic ELB) {#metrics-not-affected-classic-elb}

これらの Classic ELB メトリクスは、変更不要で引き続き `aws.elb.*` で報告されます。

{{% collapse-content title="影響を受けない 24 件のメトリクスをすべて表示" level="h4" expanded=false %}}

- `aws.elb.backend_connection_errors`
- `aws.elb.consumed_lbcapacity_units`
- `aws.elb.desync_mitigation_mode_non_compliant_request_count`
- `aws.elb.estimated_albactive_connection_count`
- `aws.elb.estimated_albactive_connection_count.average`
- `aws.elb.estimated_albconsumed_lcus`
- `aws.elb.estimated_albnew_connection_count`
- `aws.elb.estimated_processed_bytes`
- `aws.elb.healthy_host_count_deduped`
- `aws.elb.httpcode_backend_2xx`
- `aws.elb.httpcode_backend_3xx`
- `aws.elb.httpcode_backend_4xx`
- `aws.elb.httpcode_backend_5xx`
- `aws.elb.latency`
- `aws.elb.latency.maximum`
- `aws.elb.latency.minimum`
- `aws.elb.latency.p50`
- `aws.elb.latency.p95`
- `aws.elb.latency.p99`
- `aws.elb.spillover_count`
- `aws.elb.spillover_count.maximum`
- `aws.elb.surge_queue_length`
- `aws.elb.surge_queue_length.average`
- `aws.elb.un_healthy_host_count_deduped`

{{% /collapse-content %}}

## サポートの利用 {#get-help}

どのモニター、ダッシュボード、またはノートブックがこの変更の影響を受けるかを判断する際にサポートが必要な場合は、[Datadog Support][2] にお問い合わせください。サポートチームは、組織内で影響を受ける資産の特定を支援し、クエリの移行方法を案内します。

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/catalog
[2]: /ja/help/