---
disable_toc: false
further_reading:
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: 설명서
  text: RUM과 APM 연결
- link: /standard-attributes/
  tag: 설명서
  text: 표준 특성
- link: /product_analytics/profiles/
  tag: 설명서
  text: 사용자 및 계정 프로필
title: 트레이스에서 사용자 및 계정 정보 설정 및 쿼리
---
## 개요 {#overview}

APM에서 사용자와 계정에 대한 가시성을 확보하면 성능 문제나 오류의 영향을 받는 사용자를 파악하는 데 도움이 됩니다. 사용자 및 계정 정보는 [Error Tracking 이슈][9]에 표시됩니다.

트레이스에 사용자 및 계정 식별자로 태그를 지정하면 다음 작업을 수행할 수 있습니다.
- 백엔드 오류나 지연 시간 문제의 영향을 받는 사용자를 추적합니다.
- 사용자 또는 계정 세그먼트별로 성능을 분석합니다.
- 분산 시스템 전반에서 사용자별 동작을 모니터링합니다.

## 스팬에 사용자 및 계정 정보 태그 지정 {#tag-user-and-account-information-in-spans}

### RUM에서 {#from-rum}

이미 Real User Monitoring 데이터를 수집 중이라면 브라우저 또는 모바일 애플리케이션에서 백엔드 트레이스로 사용자 및 계정 정보를 전파할 수 있습니다.

1. 브라우저 애플리케이션에서 [`datadogRum.setUser()`][1] 및 [`datadogRum.setAccount()`][2] API를 사용하여 사용자 및 계정 정보를 설정합니다.

2. RUM SDK 초기화 시 `allowedTracingUrls` 구성을 통해 트레이스 전파를 활성화합니다. 자세한 설정 지침은 [RUM과 트레이스 연결][3]을 참조하세요. 또한 `propagateTraceBaggage` 설정값을 `true` 값으로 지정하면 트레이스 컨텍스트와 함께 [baggage][10]에 포함된 사용자 및 계정 컨텍스트가 백엔드 트레이스로 자동 전파됩니다.

사용자 및 계정 정보는 백엔드에서 [`usr.id` 및 `account.id` 표준 속성][4]으로 자동 재매핑되어 모든 트레이스에서 일관성을 유지합니다. 표준 속성을 사용하면 모든 서비스에서 일관되게 트레이스 데이터를 필터링하고 검색할 수 있습니다.

### Datadog SDK에서 {#from-datadog-sdks}

RUM이 없는 백엔드 서비스나 애플리케이션의 경우 Datadog SDK를 사용하여 스팬에 직접 태그를 지정할 수 있습니다.

1. [스팬 태그 지정 API][5](`set_tag`, `SetTag` 또는 `setTag`, 언어에 따라 다름)를 사용하여 스팬에 `usr.id` 및 `account.id` 속성을 추가합니다.

2. 서비스 경계를 넘어 사용자 및 계정 정보를 전파하려면 [baggage를 사용한 트레이스 컨텍스트 전파][6]를 사용합니다.

**예시(Python):**

```python
from ddtrace import tracer

# Tag the span with user and account information
span = tracer.current_root_span()
span.set_tag("usr.id", "user_123")
span.set_tag("account.id", "account_456")

# Set baggage to propagate across service boundaries
span.context.set_baggage_item("user.id", "user_123")
span.context.set_baggage_item("account.id", "account_456")
```

**참고**: baggage를 통해 사용자 및 계정 정보를 전파할 때 이 정보에 대한 태그는 [서비스 진입 스팬][11]에만 지정됩니다. 즉, `usr.id` 및 `account.id` 속성은 분산 추적에서 각 서비스의 첫 번째 스팬에 나타납니다.

## 사용자 및 계정 정보를 사용한 트레이스 데이터 쿼리 {#query-trace-data-with-user-and-account-information}

사용자 및 계정 ID로 스팬에 태그를 지정하면 강력한 분석이 가능하며, 백엔드 오류와 지연 시간이 최종 사용자에게 어떤 영향을 미치는지 파악할 수 있습니다.

<div class="alert alert-info">
<a href="/product_analytics/profiles/">Product Analytics User and Account Profiles</a>의 속성으로 스팬 데이터를 쿼리하여 트레이스 분석을 강화합니다. 이 향후 기능에 관심이 있다면 <a href="/help/">Support에 문의하세요</a>.
</div>

#### APM Trace Explorer에서 사용자 또는 계정별로 트레이스 필터링{#filter-traces-by-user-or-account-in-the-apm-trace-explorer}

`usr.id` 또는 `account.id` 속성을 사용하여 트레이스를 쿼리합니다.

- 특정 사용자 또는 계정의 모든 트레이스 검색: `@usr.id:user_123` 또는 `@account.id:account_456`.
- 다른 필터와 결합: `@usr.id:user_123 service:checkout status:error`.

이를 통해 특정 사용자나 계정에 영향을 미치는 문제를 조사하고 분산 시스템 전반에서 이들의 엔드투엔드 경험을 이해할 수 있습니다.

#### 오류나 지연 시간에 가장 큰 영향을 받는 사용자 또는 계정 식별{#identify-which-users-or-accounts-are-most-affected-by-errors-or-latency}

사용자 기반 전반의 오류 패턴과 지연 시간 문제를 분석하여 비즈니스 영향에 따라 수정 우선순위를 지정합니다.

- [Tag Analysis][17]를 사용하여 백엔드 서비스의 오류나 높은 지연 시간으로 인해 불균형적으로 영향을 받는 사용자 또는 계정을 식별합니다.
- `usr.id` 또는 `account.id`별로 [쿼리를 그룹화][18]하여 사용자 또는 계정별 오류율이나 지연 시간 백분위수를 분석합니다.
- [Error Tracking issues][9]에서 사용자 및 계정 영향을 직접 확인하여 프로덕션 문제의 범위를 파악합니다.

이를 통해 영향을 받는 사용자 수나 계정의 중요도에 따라 인시던트 대응 우선순위를 지정할 수 있습니다.

#### 사용자 또는 계정 세그먼트를 기반으로 모니터 및 경보 생성 {#create-monitors-and-alerts-based-on-user-or-account-segments}

특정 사용자 세그먼트에서 성능 저하가 발생할 때 경고하는 [APM 모니터][19]를 설정합니다.

- 프리미엄 계정 등급으로 필터링한 오류율 모니터를 생성합니다. `@account.id:premium_* status:error`.
- 중요 사용자의 지연 시간이 급증하면 경보를 울리도록 설정합니다. `@usr.id:vip_user_* @duration:>5s`.
- 특정 계정 ID에 모니터를 설정하여 엔터프라이즈 계정의 SLA 준수 여부를 모니터링합니다.

이를 통해 선제적인 모니터링이 가능하며, 가치가 높은 사용자나 계정에 문제가 발생할 때 신속하게 대응할 수 있습니다.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[2]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-account-information
[3]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /ko/standard-attributes/?search=usr.id
[5]: /ko/tracing/trace_collection/custom_instrumentation/
[6]: /ko/tracing/trace_collection/trace_context_propagation/#baggage
[7]: /ko/product_analytics/profiles/
[9]: /ko/error_tracking/explorer/
[10]: /ko/tracing/glossary/#baggage
[11]: /ko/glossary/#service-entry-span
[12]: /ko/help/
[13]: /ko/tracing/services/service_page/
[14]: /ko/tracing/services/resource_page/
[15]: /ko/tracing/trace_explorer/trace_view/
[16]: /ko/tracing/trace_explorer/
[17]: /ko/tracing/trace_explorer/tag_analysis/
[18]: /ko/tracing/trace_explorer/query_syntax/#trace-groups
[19]: /ko/monitors/types/apm/