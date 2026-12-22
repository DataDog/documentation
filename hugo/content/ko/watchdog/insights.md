---
description: Watchdog Insights를 사용하여 검색 쿼리와 일치하는 이상 징후 및 이상치를 확인하세요.
further_reading:
- link: /logs/explorer/watchdog_insights/
  tag: 설명서
  text: Watchdog Insights for Logs
- link: /real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/
  tag: 설명서
  text: Watchdog Insights for RUM
- link: https://www.datadoghq.com/blog/datadog-watchdog-insights-log-management/
  tag: 블로그
  text: Watchdog Insights를 활용한 문제 해결 강화
- link: https://www.datadoghq.com/blog/watchdog-insights-apm/
  tag: 블로그
  text: APM용 Watchdog Insights로 오류 및 지연 시간 패턴을 자동으로 감지하세요.
title: Watchdog Insights
---
## 개요 {#overview}

인시던트를 조사하려면 시행착오가 필요합니다. 경험을 바탕으로 특정 영역에 익숙한 엔지니어는 잠재적인 문제를 어디서 먼저 찾아야 할지 알고 있습니다. Watchdog Insights를 사용하면 경험이 적은 엔지니어를 포함한 모든 엔지니어가 가장 중요한 데이터에 주의를 기울이고 인시던트 조사를 가속화할 수 있습니다.

Datadog의 대부분의 영역에서 Watchdog은 두 가지 유형의 인사이트를 반환합니다.

- **이상 징후**: Watchdog이 조직의 데이터를 스캔하여 찾은, 활성 검색 쿼리와 일치하는 사전 계산된 모든 [Watchdog 경보][11]. [Watchdog 경보 탐색기][12]에서 전체 목록에 액세스하세요.
- **이상치**: 일부 이벤트 유형(예: 오류)에서 너무 자주 나타나거나 일부 연속 메트릭(예: 지연 시간)을 상승시키는 태그입니다.  이상치는 활성 쿼리 및 시간 범위와 일치하는 데이터를 기반으로 동적으로 계산됩니다.

{{< img src="logs/explorer/watchdog_insights/insights-for-log-explorer.png" alt="5개의 로그 이상 징후가 있는 Watchdog Insights 배너를 보여주는 Log Explorer" style="width:100%;" >}}

## 인사이트 탐색 {#explore-insights}

Watchdog Insights 캐러셀은 다음 제품 페이지 상단 근처에 위치합니다.

- [Log Explorer][1]
- Infrastructure:
    - [Processes Explorer][3]
    - [Serverless Explorer][4]
    - [Kubernetes Explorer][5]
- APM:
    - [Service Page][6]
    - [Resource Page][7]
    - [Profile Explorer][8]
- [Database Explorer][9]
- [Real User Monitoring (RUM) Explorer][10]
- [Synthetic Monitoring & Testing Explorer][15]
- [Error Tracking 이슈 사이드 패널][13]

캐러셀을 확장하여 개요를 확인하세요. 가장 우선순위가 높은 인사이트(`Insight type`, `State`, `Status`, `Start time`, `Anomaly type` 기준)가 왼쪽에 나타납니다.

{{< img src="watchdog/log_explorer_watchdog_insights.png" alt="Log Explorer의 Watchdog Insights 캐러셀에 표시된 세 가지 이상 징후: 웹 스토어 서비스의 새로운 오류 로그, 제품 추천 서비스의 오류 로그 급증, 제품 추천 서비스의 또 다른 오류 로그 급증" style="width:100%;">}}

{{< ui >}}View all{{< /ui >}}을 클릭하여 패널을 확장합니다. 오른쪽에서 사이드 패널이 열리며, Watchdog Insights의 세로 목록이 포함되어 있습니다. 각 항목은 요약 카드보다 더 많은 정보를 포함한 상세 보기를 보여줍니다.

모든 이상치에는 내장된 상호 작용과 문제 해결 정보가 포함된 사이드 패널이 제공됩니다. 각 인사이트의 상호 작용과 사이드 패널은 Watchdog Insights 유형에 따라 다릅니다.

### 인사이트 쿼리로 필터링 {#filter-on-insight-query}

현재 보기를 Watchdog 인사이트와 일치하도록 구체화하려면 인사이트 요약 카드의 오른쪽 상단 모서리에 마우스를 올리세요. 두 개의 아이콘이 나타납니다. 도구 설명 {{< ui >}}Filter on Insight{{< /ui >}}이 표시되는 역삼각형 아이콘을 클릭하세요. 페이지가 새로 고침되어 인사이트에 해당하는 항목 목록이 표시됩니다.
**참고**: Watchdog Insights를 필터링하면 보고 있는 범위가 자동으로 변경됩니다. 결과적으로 이상치 인사이트를 선택하면 기준선으로 처리되어 더 이상 표시되지 않습니다.

{{< img src="watchdog/filter_on_insight.png" alt="인사이트 컨텍스트에서 탐색기 필터링" style="width:70%;">}}

### 이상치 공유 {#share-an-outlier}

특정 이상치를 공유하려면 인사이트 패널에서 해당 이상치를 클릭하여 세부 정보 사이드 패널을 엽니다. 세부 정보 패널 상단에 있는 {{< ui >}}Copy Link{{< /ui >}} 버튼을 클릭합니다.

{{< img src="watchdog/share-outlier.png" alt="링크 복사 방법을 보여주는 이상치 사이드 패널" style="width:80%;">}}

이상치에 대한 링크는 기본 데이터의 보존 기간에 따라 만료됩니다. 예를 들어, 이상치를 생성하는 데 사용된 로그가 15일 동안 보존되는 경우, 이상치에 대한 링크는 15일 후 로그와 함께 만료됩니다.

## Watchdog Explains로 그래프 인사이트 탐색 {#explore-graph-insights-with-watchdog-explains}
{{< img src="dashboards/graph_insights/watchdog_explains/graph_filter_tag.png" alt="문제가 되는 태그(이 경우 researcher-query)를 필터링하여 원본 그래프와 해당 태그가 없을 때의 그래프 비교" style="width:90%;" >}}

Datadog은 애플리케이션 성능에 대한 인사이트를 제공하기 위해 메트릭, 트레이스, 로그를 포함한 다양한 유형의 데이터를 수집하며, 이를 통해 어떤 일이 어떻게, 왜 발생하고 있는지 알려줍니다. Watchdog Explains는 지연 시간, 오류율, 요청 수 변화와 같은 상위 수준의 추세를 분석하여 중요한 신호를 탐지합니다. 이러한 그래프에서 급증 현상이 관찰되면 Watchdog Explains는 우선 확인해야 할 다음과 같은 질문을 조사하는 데 도움이 됩니다.
- 급증이 발생한 출처가 무엇입니까?
- 이 이상 현상은 모든 사용자에게 영향을 미칩니까, 아니면 일부에만 국한된 인시던트입니까?

자세한 내용은 [Watchdog Explains][14] 설명서를 참조하세요.

## 이상치 유형 {#outlier-types}

{{< tabs >}}
{{% tab "Log Management" %}}

### 오류 이상치 {#error-outliers}

오류 이상치는 현재 쿼리와 일치하는 오류의 특성을 포함하는 [패싯 태그 또는 속성][1]과 같은 필드를 표시합니다. 오류 중에서 통계적으로 과도하게 나타나는 `key:value` 쌍은 문제의 근본 원인에 대한 힌트를 제공합니다.

오류 이상치의 일반적인 예로는 `env:staging`, `docker_image:acme:3.1`, `http.useragent_details.browser.family:curl`이 있습니다.

배너 카드 보기에서 다음을 확인할 수 있습니다.

  * 필드 이름
  * 필드가 전체 오류 및 전체 로그에서 차지하는 비율

{{< img src="logs/explorer/watchdog_insights/error_outlier_s_card.png" alt="전체 오류의 73.3%를 나타내는 빨간색 막대와 전체 오류의 8.31%를 나타내는 파란색 막대가 표시된 오류 이상치 카드" style="width:50%;" >}}

전체 사이드 패널 보기에서 다음을 확인할 수 있습니다.

  * 해당 필드를 포함하는 오류 로그의 시계열
  * 오류 로그와 자주 연관되는 태그
  * [로그 패턴][2]의 포괄적인 목록

{{< img src="logs/explorer/watchdog_insights/error_outlier_side_panel.png" alt="오류 이상치 사이드 패널" style="width:100%;" >}}

[1]: /ko/logs/explorer/facets/
[2]: /ko/logs/explorer/analytics/patterns
{{% /tab %}}
{{% tab "APM" %}}

APM 이상치는 다음 페이지에서 사용할 수 있습니다.
 - [Trace Explorer](/tracing/trace_explorer/?tab=listview)
 - [Service Page](/tracing/services/service_page/)
 - [Resource Page](/tracing/services/resource_page/)

Trace Explorer에서 APM 이상치는 Tag Analysis를 통해 직접 통합되어 조사 워크플로를 개선합니다.

- **관련 작업 강조 표시**: Watchdog이 중요한 이상치를 감지하면 RED 메트릭의 Analyze 버튼이 강조 표시됩니다.
- **검색 제안 제공**: 이상치 태그는 오류 또는 지연 시간 상관관계를 나타내는 표시기와 함께 검색창에 제안으로 나타납니다.
- **패싯 우선순위 지정**: 이상치 태그는 패싯 사이드바 상단의 OUTLIERS 섹션으로 승격됩니다.


{{< img src="tracing/trace_explorer/visualize/trace_explorer_outliers.mp4" alt="통합 인사이트를 사용하여 이상 분석" video="true" >}}

### 오류 이상치 {#error-outliers-1}

오류 이상치는 현재 쿼리와 일치하는 오류의 특성을 포함하는 태그와 같은 필드를 표시합니다. 오류 중에서 통계적으로 과도하게 나타나는 `key:value` 쌍은 문제의 근본 원인에 대한 힌트를 제공합니다.

오류 이상치의 일반적인 예로는 `env:staging`, `availability_zone:us-east-1a`, `cluster_name:chinook` 및 `version:v123456`이 있습니다.

배너 카드 보기에서 다음을 확인할 수 있습니다.

  * 필드 이름
  * 해당 필드가 전체 오류 및 전체 트레이스에서 차지하는 비율

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_s_card.png" alt="전체 오류의 24.2%를 나타내는 빨간색 막대와 전체 오류의 12.1%를 나타내는 파란색 막대가 표시된 오류 이상치 카드" style="width:30%;" >}}

전체 사이드 패널 보기에서 다음을 확인할 수 있습니다.

  * 해당 필드를 포함하는 오류 트레이스의 시계열
  * 오류 트레이스와 자주 연관되는 태그
  * 관련 Error Tracking 이슈 및 실패한 스팬의 포괄적인 목록

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_side_panel.png" alt="오류 이상치 사이드 패널" style="width:100%;" >}}

### 지연 시간 이상치 {#latency-outliers}

지연 시간 이상치는 현재 검색 쿼리와 일치하는 성능 병목 현상과 관련된 태그와 같은 필드를 표시합니다.  기준선보다 성능이 저조한 `key:value`쌍은 APM 스팬의 하위 집합 중에서 성능 병목 현상에 대한 힌트를 제공할 수 있습니다.

지연 시간 이상치는 스팬 지속 시간을 기준으로 계산됩니다.

배너 카드 보기에서 다음을 확인할 수 있습니다.

* 필드 이름
* 태그를 포함하는 스팬에 대한 지연 시간 분포와 나머지 데이터에 대한 기준선
* 이상치 태그에 대한 관심 지연 시간 값의 백분위수와 나머지 데이터에 대한 기준선과의 차이

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outliers_s_card.png" alt="지연 시간 이상치 배너 카드" style="width:30%;" >}}

전체 사이드 패널에서 태그와 기준선에 대한 지연 시간 분포 그래프를 확인할 수 있습니다. X축에는 `p50`, `p75`, `p99`, `max` 간격의 눈금이 있으며, 해당 필드를 포함하는 APM 이벤트 목록도 확인할 수 있습니다.

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outlier_side_panel.png" alt="지연 시간 이상치 전체 사이드 패널 보기" style="width:100%;" >}}

{{% /tab %}}
{{% tab "프로파일링" %}}

### 잠금 경합 이상치 {#lock-contention-outlier}

배너 카드 보기에서 다음을 확인할 수 있습니다.

  * 영향을 받는 서비스 이름
  * 영향을 받는 스레드 수
  * 잠재적으로 절약할 수 있는 CPU 시간(및 예상 비용 절감액)

{{< img src="watchdog/small_card_profiling_lock_pressure.png" alt="잠금 경합에 대한 프로파일링 인사이트" style="width:50%;">}}

전체 사이드 패널에서 잠금 경합을 해결하는 방법에 대한 지침을 확인할 수 있습니다.

{{< img src="watchdog/side_panel_profiling_lock_pressure.png" alt="잠금 경합 이상치를 해결하는 방법에 대한 모든 정보가 포함된 사이드 패널" style="width:100%;">}}

### 가비지 컬렉션 이상치 {#garbage-collection-outlier}

배너 카드 보기에서 다음을 확인할 수 있습니다.

  * 영향을 받는 서비스 이름
  * 가비지 컬렉션을 수행하는 데 사용된 CPU 시간의 양

{{< img src="watchdog/small_card_profiling_garbage_collection.png" alt="가비지 컬렉션에 대한 프로파일링 인사이트" style="width:30%;">}}

전체 사이드 패널에서 CPU 시간을 확보하도록 가비지 컬렉션을 더 잘 구성하는 방법에 대한 지침을 확인할 수 있습니다.

{{< img src="watchdog/side_panel_profiling_garbage_collection.png" alt="가비지 컬렉션 이상치를 해결하는 방법에 대한 모든 정보가 포함된 사이드 패널" style="width:100%;">}}

### 정규식 컴파일 이상치 {#regex-compilation-outlier}

배너 카드 보기에서 다음을 확인할 수 있습니다.

  * 영향을 받는 서비스 이름
  * 정규식 컴파일에 소요된 CPU 시간의 양

{{< img src="watchdog/small_card_profiling_regex_compilation.png" alt="정규식 컴파일에 대한 프로파일링 인사이트" style="width:30%;">}}

전체 사이드 패널에서 정규식 컴파일 시간을 개선하는 방법에 대한 지침과 개선할 수 있는 코드 내 함수 예시를 확인할 수 있습니다.

{{< img src="watchdog/side_panel_profiling_regex_compilation.png" alt="정규식 컴파일 이상치를 해결하는 방법에 대한 모든 정보가 포함된 사이드 패널" style="width:100%;">}}

{{% /tab %}}
{{% tab "데이터베이스" %}}

Database Monitoring의 경우, Watchdog은 다음 메트릭에 대한 인사이트를 제공합니다.

- `CPU`
- `Commits `
- `IO`
- `Background`
- `Concurrency`
- `Idle`

인사이트 캐러셀을 사용하여 하나 이상의 이상치에 영향을 받는 데이터베이스를 찾으세요.

{{< img src="watchdog/side_panel_dbm_insights.png" alt="인사이트가 있는 데이터베이스를 필터링하기 위한 캐러셀" style="width:100%;">}}

그런 다음 데이터베이스에 오버레이가 설정되며, 분홍색 알약 모양 아이콘이 다양한 인사이트를 강조 표시하고 발생한 상황에 대한 추가 정보를 제공합니다.

{{< img src="watchdog/overlay_database_insight.png" alt="무슨 일이 일어나고 있는지 강조하기 위한 데이터베이스의 Watchdog 인사이트 오버레이" style="width:100%;">}}

{{% /tab %}}
{{% tab "RUM" %}}

### 오류 이상치 {#error-outlier}

오류 이상치는 현재 검색 쿼리와 일치하는 오류의 특성을 포함하는 [패싯 태그 또는 속성][3]과 같은 필드를 표시합니다. 오류 중에서 통계적으로 과도하게 나타나는 `key:value` 쌍은 문제의 근본 원인에 대한 힌트를 제공할 수 있습니다. 오류 이상치의 일반적인 예로는 `env:staging`, `version:1234`, `browser.name:Chrome`이 있습니다.

배너 카드 보기에서 다음을 확인할 수 있습니다.

* 필드 이름
* 전체 오류 및 전체 RUM 이벤트 중 해당 필드가 차지하는 비율
* 관련 태그

전체 사이드 패널에서 해당 필드가 포함된 RUM 오류의 총 수에 대한 시계열 그래프와 영향 파이 차트, 그리고 해당 필드가 포함된 RUM 이벤트 목록을 볼 수 있습니다.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="오류 이상치 전체 사이드 패널" style="width:100%;" >}}

### 지연 시간 이상치 {#latency-outlier}

지연 시간 이상치는 현재 검색 쿼리와 일치하는 성능 병목 현상과 관련된 [패싯 태그 또는 속성][1]과 같은 필드를 표시합니다. 기준선보다 성능이 저조한 `key:value` 쌍은 실제 사용자 일부에서 발생하는 성능 병목 현상의 원인을 파악하는 데 단서를 제공할 수 있습니다.

지연 시간 이상치는 First Contentful Paint, First Input Delay, Cumulative Layout Shift와 같은 [Core Web Vitals][2] 및 [Loading Time][3]에 대해 계산됩니다. 자세한 내용은 [페이지 성능 모니터링][2]을 참조하세요.

배너 카드 보기에서 다음을 확인할 수 있습니다.

* 필드 이름
* 해당 필드를 포함하는 성능 메트릭 값과 나머지 데이터에 대한 기준선

전체 사이드 패널에서 성능 메트릭에 대한 시계열 그래프를 볼 수 있습니다. X축은 `p50`, `p75`, `p99`, `max` 단위로 증가하며, 해당 필드를 포함하는 RUM 이벤트 목록이 함께 표시됩니다.

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="지연 시간 이상치 전체 사이드 패널 보기" style="width:100%;" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[2]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[3]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time
{{% /tab %}}
{{% tab "Synthetic Monitoring" %}}

### 오류 이상치 {#error-outliers-2}

Synthetic Monitoring의 오류 이상치는 예상치 못한 동작과 성능 편차를 표시합니다. 이러한 이상 현상은 [Synthetic Browser Tests][101]의 안정성 문제에 대한 통찰력을 제공합니다. 이러한 오류 이상치를 식별하면 실패한 테스트 실행의 오류를 해결하여 디버깅을 개선하고 평균 해결 시간(MTTR)을 단축할 수 있습니다.

실패한 테스트 실행을 검토할 때 실패한 테스트에서 오류 이상치 수를 확인할 수 있습니다.

{{< img src="watchdog/synthetics_watchdog_outlier.png" alt="테스트 단계 세부 정보와 Watchdog이 실패한 테스트 단계에 대한 오류 이상치로 식별한 오류 메시지가 포함된 실패한 브라우저 테스트 실행 개요" style="width:100%;" >}}

오류 이상치 메시지를 보려면 이상치를 클릭하세요. 그런 다음 테스트 단계 사이드 패널에서 {{< ui >}}Errors & Warnings{{< /ui >}} 탭을 클릭하세요.

{{< img src="watchdog/outlier_step_error_2.png" alt="Watchdog이 실패한 테스트 단계에 대한 오류 이상치로 식별한 오류 메시지" style="width:100%;" >}}

[101]: /ko/synthetics/browser_tests

{{% /tab %}}
{{% tab "Serverless" %}}

Serverless 인프라의 경우 Watchdog은 다음과 같은 인사이트를 보여줍니다.

- `Cold Start Ratio Up/Down`
- `Error Invocation Ratio Up/Down`
- `Memory Usage Up/Down`
- `OOM Ratio Up/Down`
- `Estimated Cost Up/Down`
- `Init Duration Up/Down`
- `Runtime Duration Up/Down`

인사이트 캐러셀을 사용하여 하나 이상의 이상치에 영향을 받은 Serverless 함수를 찾으세요.

{{< img src="watchdog/side_panel_serverless_facet_insights.png" alt="인사이트가 있는 Serverless 함수를 필터링하기 위한 패싯" style="width:30%;">}}

그런 다음 함수에 오버레이가 설정되며, 분홍색 알약 모양 아이콘이 다양한 인사이트를 강조 표시하고 발생한 상황에 대한 추가 정보를 제공합니다.

{{< img src="watchdog/overlay_serverless_insight.png" alt="무슨 일이 일어나고 있는지 강조하기 위한 함수상의 Watchdog 인사이트 오버레이" style="width:100%;">}}

[1]: /ko/serverless/guide/serverless_warnings/#errors
{{% /tab %}}
{{% tab "프로세스" %}}

Process Explorer의 경우, Watchdog 인사이트 캐러셀은 Process Explorer의 현재 컨텍스트에 대한 [모든 프로세스 이상 징후][1]를 반영합니다.

[1]: https://app.datadoghq.com/process
{{% /tab %}}
{{% tab "Kubernetes" %}}

Kubernetes Explorer의 경우, Watchdog 인사이트 캐러셀은 Kubernetes Explorer의 현재 컨텍스트에 대한 [모든 Kubernetes 이상 징후][1]를 반영합니다.

[1]: https://app.datadoghq.com/orchestration/overview/pod
{{% /tab %}}
{{< /tabs >}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: https://app.datadoghq.com/apm/traces
[3]: https://app.datadoghq.com/process
[4]: https://app.datadoghq.com/functions
[5]: https://app.datadoghq.com/orchestration/overview/pod
[6]: /ko/tracing/services/service_page/
[7]: /ko/tracing/services/resource_page/
[8]: https://app.datadoghq.com/profiling/explorer
[9]: https://app.datadoghq.com/databases/list
[10]: https://app.datadoghq.com/rum/sessions?query=%40type%3Aview
[11]: /ko/watchdog/#overview
[12]: https://app.datadoghq.com/watchdog
[13]: https://app.datadoghq.com/rum/error-tracking
[14]: /ko/dashboards/graph_insights/watchdog_explains
[15]: https://app.datadoghq.com/synthetics/explorer