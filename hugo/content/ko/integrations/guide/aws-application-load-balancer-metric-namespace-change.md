---
description: 'aws.elb.* 네임스페이스의 AWS Application Load Balancer 메트릭 지원 중단: 영향받는 메트릭,
  일정 및 마이그레이션 단계'
further_reading:
- link: /integrations/amazon_elb/
  tag: 설명서
  text: Amazon ELB 통합
- link: /integrations/amazon_web_services/
  tag: 설명서
  text: AWS 통합
private: true
title: aws.elb 네임스페이스 하위의 Application Load Balancer 메트릭 지원 중단
---
## 개요 {#overview}

이 가이드는 Datadog AWS 통합의 레거시 동작과 관련하여 [Datadog 지원팀][2]으로부터 연락을 받은 Datadog 고객에게만 적용됩니다. 귀하의 계정에서 AWS Application Load Balancer(ALB) 메트릭이 `aws.applicationelb.*` 및 `aws.elb.*` 네임스페이스 모두에서 보고되었습니다. 2026년 6월, Datadog은 이 레거시 이중 보고를 제거하여 ALB 메트릭이 올바르고 의도된 네임스페이스인 `aws.applicationelb.*`에서만 보고되도록 했습니다.

**Classic ELB 메트릭은 영향을 받지 않습니다.** 해당 메트릭은 계속해서 `aws.elb.*`에서 보고됩니다.

`aws.elb.*` 네임스페이스를 참조하는 모니터, 대시보드 또는 노트북에 ALB 메트릭이 있는 경우, 해당 쿼리를 업데이트하여 대신 `aws.applicationelb.*`을 사용합니다.

## 이 변경 사항이 필요한 이유{#why-this-change}

AWS가 2016년에 Application Load Balancer를 도입했을 때, Datadog은 Classic ELB에서 ALB로 마이그레이션하는 고객을 돕기 위해 `aws.applicationelb.*` 및 `aws.elb.*` 모두에서 ALB 메트릭을 보고하기 시작했습니다. 이 이중 보고 기능은 2018년부터 신규 고객에게는 활성화되지 않았습니다.

Classic ELB와 ALB는 서로 다르면서도 중복되는 메트릭 세트를 보고합니다. 동일한 메트릭 이름이 두 네임스페이스 아래에 나타나면서 각 메트릭이 무엇을 나타내는지에 대한 혼란이 발생했습니다. 레거시 이중 보고를 제거함으로써 모니터링이 더 명확해지고 일관성이 높아졌습니다.

## 타임라인 {#timeline}

Datadog은 2026년 6월에 `aws.elb.*` 네임스페이스에서 레거시 ALB 메트릭을 제거했습니다. 아직 수행하지 않았다면 영향을 받는 모니터, 대시보드 또는 노트북을 검토하고 업데이트합니다.

## 영향을 받는 대상{#who-is-affected}

다음 사항이 모두 해당되는 경우 영향을 받습니다.

- Datadog AWS 통합이 설치되어 있습니다.
- `AWS/ApplicationELB` 네임스페이스에서 메트릭을 수집합니다.
- 하나 이상의 통합 AWS 계정에서 Application Load Balancer를 사용합니다.
- 귀하의 조직은 US1 Datadog 사이트에 있습니다.

**참고**: Datadog 지원팀은 영향을 받는 모든 고객에게 직접 연락합니다. 연락을 받지 않으셨다면 이 지원 중단은 귀하의 계정에 적용되지 않습니다.

## 영향을 받는 쿼리 식별 방법 {#how-to-identify-affected-queries}

`aws.elb.*` 아래의 메트릭은 Classic ELB 또는 Application Load Balancer에서 가져올 수 있습니다. 각 메트릭의 태그를 사용하여 소스를 확인합니다.

- 태그가 `loadbalancer:app/*`인 메트릭은 Application Load Balancer에서 생성됩니다. **이 메트릭은 영향을 받습니다.** 변경 후에는 더 이상 `aws.elb.*`에서 보고되지 않습니다. 상응하는 메트릭을 `aws.applicationelb.*`에서 사용할 수 있습니다.
- 태그가 `loadbalancername:*`인 메트릭은 Classic ELB에서 생성됩니다. **이 메트릭은 영향을 받지 않습니다.**

**참고**: Classic ELB와 ALB 모두 로드 밸런서 이름을 값으로 하는 `name:` 태그를 사용합니다. `name`만 사용하여 소스를 구분할 수는 없습니다.

## 영향을 받는 모니터, 대시보드 및 노트북 찾기 {#find-affected-monitors-dashboards-and-notebooks}

영향을 받는 메트릭을 참조하는 모니터, 대시보드 및 노트북을 찾으려면 다음을 수행합니다.

1. Datadog에서 [Metrics Catalog 페이지][1]로 이동합니다.
2. 아래 [업데이트할 메트릭](#metrics-to-update-application-load-balancer) 표에서 `aws.elb.peak_lcus`와 같은 메트릭을 검색합니다.
3. 메트릭 세부 정보 패널에서 **Related Assets**를 엽니다.
4. 해당 메트릭을 사용하는 모니터, 대시보드 및 노트북 목록을 검토합니다.
5. [수행할 작업](#what-to-do)에 설명된 대로 각 자산을 업데이트합니다.

조직 전체에서 영향을 받는 자산을 식별하는 데 도움이 필요하면 [Datadog 지원팀][2]에 문의합니다.

## 수행할 작업 {#what-to-do}

`aws.elb.*` 네임스페이스를 참조하는 쿼리가 있는지 모니터, 대시보드 및 노트북을 검토합니다. 각 쿼리의 의도에 따라 해당하는 조치를 취합니다.

| 쿼리 의도 | 조치 |
| --- | --- |
| Classic ELB만 모니터링 | 변경 불필요 Classic ELB 메트릭은 계속 `aws.elb.*`에서 보고됩니다. |
| Application Load Balancer 모니터링 | 쿼리를 업데이트하여 `aws.elb.*` 대신 `aws.applicationelb.*` 네임스페이스를 사용합니다. |
| Classic ELB 및 Application Load Balancer 모두 모니터링 | 쿼리를 분리합니다. Classic ELB에는 `aws.elb.*`을 유지하고, Application Load Balancer에는 `aws.applicationelb.*`을 사용하는 새 쿼리를 만듭니다. |

**참고**: `aws.applicationelb.*` 하위의 대체 메트릭 이름은 표에 나열된 두 개의 JWT 메트릭을 제외하고 기존 `aws.elb.*` 이름과 정확히 일치합니다. 해당 메트릭의 새 이름에는 `jwt`와 `validation` 사이에 밑줄이 추가되었습니다.

## 영향을 받는 메트릭 {#affected-metrics}

아래 섹션에는 `aws.elb.*` 하위의 모든 메트릭이 나열되어 있습니다(업데이트할 항목 68개, 확인할 항목 9개, 영향받지 않는 항목 24개).

### 업데이트할 메트릭(Application Load Balancer) {#metrics-to-update-application-load-balancer}

이 메트릭은 항상 Application Load Balancer에서 발생하며 Classic Load Balancer에서는 발생하지 않습니다. 이 메트릭은 `aws.applicationelb.*` 하위에서도 보고되는 메트릭의 중복이었습니다. 이제 `aws.applicationelb.*` 하위에서만 보고됩니다. 동등한 `aws.applicationelb.*` 메트릭을 사용하도록 쿼리를 업데이트합니다.

{{% collapse-content title="68개의 메트릭 모두 보기" level="h4" expanded=false %}}

| 이전 메트릭(`aws.elb.*`) | 현재 메트릭(`aws.applicationelb.*`) |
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

### 확인할 메트릭(영향을 받을 수 있음) {#metrics-to-verify-may-be-affected}

이 메트릭 이름은 Classic ELB와 Application Load Balancer 모두에 존재합니다. 영향을 받았는지 여부는 해당 메트릭이 어떤 유형의 로드 밸런서에서 생성되었는지에 따라 다릅니다. [영향을 받는 쿼리 식별 방법](#how-to-identify-affected-queries)의 태그를 사용하여 소스를 확인합니다.

**참고**: 중복되는 메트릭 중 3개는 네임스페이스 교체 외에도 마이그레이션 시 동작이 변경되었습니다.

- **`aws.elb.request_count`** → `aws.applicationelb.request_count`: 레거시 메트릭은 비율(60으로 나눔)이며, 대체 메트릭은 카운트입니다. 마이그레이션 후 `.as_rate()`를 추가하거나 메트릭을 카운트로 처리하도록 쿼리를 조정합니다.
- **`aws.elb.httpcode_elb_4xx`** 및 **`aws.elb.httpcode_elb_5xx`** → `aws.applicationelb.httpcode_elb_4xx` 및 `aws.applicationelb.httpcode_elb_5xx`: ALB에서 가져온 경우, 레거시 메트릭은 실제 비율보다 60배 높은 값을 보고했습니다. Datadog은 Classic ELB에 대해서만 60으로 나눕니다. 대체 메트릭은 카운트로 올바르게 보고됩니다. 마이그레이션 후에는 수치가 달라질 수 있으므로 `.as_rate()`를 추가하거나 쿼리를 카운트로 유지하세요.

| 메트릭 이름 | 소스가 |일 때 영향받음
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

### 영향을 받지 않는 메트릭(Classic ELB) {#metrics-not-affected-classic-elb}

이러한 Classic ELB 메트릭은 별도의 변경 없이 `aws.elb.*`에서 계속 보고됩니다.

{{% collapse-content title="영향을 받지 않는 24개 메트릭 모두 보기" level="h4" expanded=false %}}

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

## 도움/도움말 받기 {#get-help}

이 변경 사항으로 인해 영향을 받는 모니터, 대시보드 또는 노트북을 확인하는 데 도움이 필요하면 [Datadog 지원팀][2]에 문의하세요. 지원팀에서 조직 내 영향을 받는 자산을 식별하고 쿼리 마이그레이션을 안내해 드릴 수 있습니다.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/catalog
[2]: /ko/help/