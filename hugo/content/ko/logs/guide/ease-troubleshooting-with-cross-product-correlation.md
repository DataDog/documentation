---
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: 설명서
  text: Unified Service Tagging에 대해 알아보기
- link: /tracing/other_telemetry/connect_logs_and_traces
  tag: 설명서
  text: 로그 및 트레이스 연결
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: 설명서
  text: RUM 및 Session Replay와 트레이스 연결
- link: /synthetics/apm/
  tag: 설명서
  text: Synthetic 테스트와 트레이스 연결
title: 제품 간 상관관계를 통한 손쉬운 문제 해결
---
## 개요 {#overview}

[Unified Service Tagging][1]은 높은 수준의 상관관계 분석 기능을 제공합니다. 조사의 시작점이 단일 로그, 트레이스, 뷰 또는 Synthetic 테스트인 경우가 있을 수 있습니다. 로그, 트레이스 및 뷰를 다른 데이터와 연관 지으면 비즈니스 영향을 추정하고 문제의 근본 원인을 신속하게 파악하는 데 유용한 맥락을 얻을 수 있습니다.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/full-stack-cover.png" alt="풀 스택 상관관계 분석" style="width:100%;" >}}

이 가이드는 풀 스택 데이터의 상관관계를 분석하는 방법을 안내합니다. 사용 사례에 따라 아래의 특정 단계를 건너뛸 수 있습니다. 다른 단계에 의존하는 단계는 명확히 표시되어 있습니다.

1. [서버 측 로그와 트레이스의 상관관계 분석](#correlate-server-side-logs-with-traces)
   * [애플리케이션 로그의 상관관계 분석](#correlate-application-logs)
   * [프록시 로그의 상관관계 분석](#correlate-proxy-logs)
   * [데이터베이스 로그의 상관관계 분석](#correlate-database-logs)
2. [프런트엔드 제품의 상관관계 분석](#correlate-frontend-products)
   * [브라우저 로그와 RUM의 상관관계 분석](#correlate-browser-logs-with-rum)
3. [사용자 경험과 서버 동작의 상관관계 분석](#correlate-user-experience-with-server-behavior)
   * [RUM 뷰와 트레이스의 상관관계 분석](#correlate-rum-views-with-traces)
   * [트레이스 상관관계를 활용하여 Synthetic 테스트 문제 해결](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

## 서버 측 로그와 트레이스 상관관계 분석 {#correlate-server-side-logs-with-traces}

사용자가 애플리케이션에서 오류나 높은 지연 시간을 경험할 때 문제가 있는 요청의 특정 로그를 확인하면 무엇이 잘못되었는지 정확히 파악할 수 있습니다. 특정 요청과 관련된 모든 로그를 취합하면 요청이 처음부터 끝까지 어떻게 처리되었는지 자세히 확인할 수 있어 문제를 신속하게 진단할 수 있습니다.

로그와 트레이스의 상관관계를 분석하면 `trace_id`을 사용하여 [엔티티 수준의 일관성을 잃지 않으면서 공격적인 샘플링 전략][2]을 더 쉽게 구현할 수 있습니다. 트레이스와 로그는 독립적으로 샘플링되므로, 로그에 보존되지 않은 트레이스를 참조하는 트레이스 ID가 포함될 수 있습니다. 자세한 정보는 [로그에 트레이스 ID가 있지만 연결된 트레이스가 누락됨][21]을 참조하세요.

[애플리케이션 로그 상관관계 분석](#correlate-application-logs)은 스택 전반에 걸쳐 광범위한 가시성을 제공하지만, 일부 특정 사용 사례에서는 스택에 대한 더 깊은 상관관계 분석이 필요합니다. 사용 사례별 설정을 완료하려면 링크를 따르세요:

* [프록시 로그 상관관계 분석](#correlate-proxy-logs)
* [데이터베이스 로그 상관관계 분석](#correlate-database-logs)

### 애플리케이션 로그 상관관계 분석 {#correlate-application-logs}

#### 이유 {#why}

애플리케이션 로그는 대부분의 코드 및 비즈니스 로직 문제에 대한 가장 많은 컨텍스트를 제공합니다. 심지어 다른 서비스 문제를 해결하는 데도 도움이 될 수 있습니다. 예를 들어, 대부분의 ORM은 데이터베이스 오류를 기록합니다.

#### 방법 {#how}

[다양한 OOTB 상관관계][3] 중 하나를 사용하세요. 사용자 지정 트레이서를 사용하거나 문제가 있는 경우, [상관관계 FAQ][4]를 참조하세요.

### 프록시 로그 상관관계 분석 {#correlate-proxy-logs}

#### 이유 {#why-1}

프록시 로그는 더 많은 진입점을 다루고 정적 콘텐츠 및 리디렉션에 대한 정보를 제공하므로 애플리케이션 로그보다 더 많은 정보를 제공합니다.

#### 방법 {#how-1}

애플리케이션 트레이서는 기본적으로 트레이스 ID를 생성합니다. HTTP 요청 헤더에 `x-datadog-trace-id`을 삽입하여 이를 변경할 수 있습니다.

#### NGINX {#nginx}

NGINX 로그를 트레이스와 연관시키려면 트레이스 ID를 포함하도록 NGINX `log_format`을 구성한 다음, 로그에서 해당 ID를 구문 분석하도록 Datadog 파이프라인을 구성해야 합니다.

전체적인 엔드투엔드 설정 지침은 [NGINX 계측][20]을 참조하세요.

### 데이터베이스 로그 상관관계 분석 {#correlate-database-logs}

#### 이유 {#why-2}

데이터베이스 로그는 쿼리 유사성, 변수 익명화 및 높은 사용량으로 인해 맥락을 파악하기 어려운 경우가 많습니다.

예를 들어, 프로덕션 환경의 느린 쿼리는 많은 시간과 리소스를 투자하지 않으면 재현하고 분석하기 어렵습니다. 다음은 느린 쿼리 분석을 트레이스와 연관시키는 방법의 예입니다.

#### 방법 {#how-2}

#### PostgreSQL {#postgresql}

##### 데이터베이스 로그 보강 {#enrich-your-database-logs}

PostgreSQL 기본 로그는 상세하지 않습니다. [이 통합 가이드][8]를 따라 로그를 보강하세요.

느린 쿼리 모범 사례에서는 느린 문의 실행 계획을 자동으로 기록하여 `EXPLAIN`를 수동으로 실행할 필요가 없도록 제안하기도 합니다. `EXPLAIN`를 자동으로 실행하려면 `/etc/postgresql/<VERSION>/main/postgresql.conf`을 다음과 같이 업데이트하세요.

```conf
session_preload_libraries = 'auto_explain'
auto_explain.log_min_duration = '500ms'
```

500ms보다 긴 쿼리는 실행 계획을 기록합니다.

**참고**: `auto_explain.log_analyze = 'true'`는 훨씬 더 많은 정보를 제공하지만 성능에 큰 영향을 미칩니다. 자세한 내용은 [공식 문서][9]를 참조하세요.

##### 데이터베이스 로그에 trace_id 주입 {#inject-trace-id-into-your-database-logs}

[SQL 주석][10]을 사용하여 대부분의 데이터베이스 로그에 `trace_id`을 주입하세요. 다음은 Flask 및 SQLAlchemy를 사용한 예입니다:

```python
if os.environ.get('DD_LOGS_INJECTION') == 'true':
    from ddtrace import tracer
    from sqlalchemy.engine import Engine
    from sqlalchemy import event

    @event.listens_for(Engine, "before_cursor_execute", retval=True)
    def comment_sql_calls(conn, cursor, statement, parameters, context, executemany):
        trace_ctx = tracer.get_log_correlation_context()
        statement = f"{statement} -- dd.trace_id=<{trace_ctx['trace_id']}>"
        return statement, parameters
```

**참고**: 이는 쿼리 문이 포함된 로그만 연관시킵니다. `ERROR:  duplicate key value violates unique constraint "<TABLE_KEY>"` 같은 오류 로그는 관련 맥락과 연결되지 않습니다. 대부분의 경우 애플리케이션 로그를 통해 여전히 오류 정보를 얻을 수 있습니다.

PostgreSQL 파이프라인을 복제하고 사용자 지정하세요.

1. 새 [grok 파서][6] 추가:
   ```text
   extract_trace %{data}\s+--\s+dd.trace_id=<%{notSpace:dd.trace_id}>\s+%{data}
   ```

2. `dd.trace_id` 속성에 [트레이스 ID 리매퍼][7]를 추가하세요.

다음은 느린 트레이스에서 발생한 느린 쿼리 실행 계획의 예입니다.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/slow-query-root-cause.png" alt="느린 쿼리 로그 상관관계" style="width:100%;" >}}

## 프런트엔드 제품 상관관계 분석 {#correlate-frontend-products}

### 브라우저 로그와 RUM 및 Session Replay 상관관계 분석 {#correlate-browser-logs-with-rum-session-replay}

#### 이유 {#why-3}

RUM 이벤트 내의 [브라우저 로그][11]는 문제에 대한 맥락과 통찰력을 제공합니다. 다음 예에서 브라우저 로그는 잘못된 쿼리의 근본 원인이 잘못된 사용자 ID임을 나타냅니다.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/browser-logs-in-rum.png" alt="RUM 작업 내 브라우저 로그" style="width:100%;" >}}

브라우저 로그와 RUM을 연관시키면 `session_id` 및 `view.id`와 같은 속성을 사용하여 [엔티티 수준의 일관성을 잃지 않으면서 공격적인 샘플링 전략][2]을 더 쉽게 수행할 수 있습니다.

#### 방법 {#how-3}

브라우저 로그와 RUM 이벤트는 자동으로 연관됩니다. 자세한 내용은 [RUM & Session Replay 청구][12]를 참조하세요. [RUM Browser SDK와 Logs SDK 간의 구성을 일치][13]시켜야 합니다.

## 사용자 경험과 서버 동작 상관관계 분석 {#correlate-user-experience-with-server-behavior}

기존의 백엔드 및 프런트엔드 모니터링은 분리되어 있어 스택 전체에서 문제를 해결하려면 별도의 워크플로가 필요할 수 있습니다. Datadog의 풀 스택 상관관계 분석을 사용하면 브라우저 문제든 데이터베이스 가동 중지든 근본 원인을 파악하고 사용자에게 미치는 영향을 추정할 수 있습니다.

이 섹션에서는 이러한 상관관계를 활성화하는 방법을 안내합니다.

* [RUM 뷰와 트레이스 상관관계 분석](#correlate-rum-views-with-traces)
* [트레이스 상관관계를 활용하여 Synthetic 테스트 문제 해결](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

### RUM 뷰와 트레이스 상관관계 분석 {#correlate-rum-views-with-traces}

#### 이유 {#why-4}

RUM 및 Session Replay와 APM을 통합하면 프런트엔드와 백엔드 데이터를 한곳에서 볼 수 있을 뿐만 아니라 다음 작업도 할 수 있습니다.

* 프런트엔드를 포함하여 스택 어디에서나 문제를 신속하게 파악할 수 있습니다.
* 사용자가 무엇을 경험하는지 완전히 파악할 수 있습니다.

#### 방법 {#how-4}

[Trace Explorer][14]에서 RUM 뷰에 액세스하고 [RUM Explorer][15]에서 APM 트레이스에 액세스할 수 있습니다. 자세한 내용은 [RUM과 트레이스 연결][16]을 참조하세요. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/trace-details-rum.png" alt="트레이스의 RUM 정보" style="width:100%;" >}}

RUM 뷰와 서버 로그 간에는 직접적인 상관관계가 없습니다. 로그에서 RUM 이벤트를 확인하고 RUM 이벤트에서 로그를 확인하려면 {{< ui >}}Traces{{< /ui >}} 탭을 클릭하세요. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/rum-action-server-logs.png" alt="RUM 작업 트레이스 미리보기의 로그" style="width:100%;" >}}

### 트레이스 상관관계를 활용하여 Synthetic 테스트 문제 해결 {#leverage-trace-correlation-to-troubleshoot-synthetic-tests}

#### 이유 {#why-5}

APM과 Synthetic Monitoring을 통합하면 테스트에서 생성된 트레이스를 통해 실패한 테스트 실행에서 문제의 근본 원인까지 추적할 수 있습니다.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/synthetic-trace-root-cause.png" alt="Synthetic 테스트 실패의 근본 원인" style="width:100%;" >}}

테스트에서 얻은 네트워크 관련 세부 정보와 트레이스의 백엔드, 인프라, 로그 정보, 그리고 RUM 이벤트([브라우저 테스트][17]의 경우에만 해당)를 함께 활용하면 애플리케이션 동작 및 사용자 경험에 대한 추가 세부 정보에 액세스할 수 있습니다.

#### 방법 {#how-5}

애플리케이션 엔드포인트에서 APM을 활성화한 후 [Synthetic Monitoring & Continuous Testing 페이지][18]에서 APM 트레이스에 액세스할 수 있습니다. 

자세한 내용을 확인하려면 [Synthetic 테스트 및 트레이스 연결][19]을 참고하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/tagging/unified_service_tagging
[2]: /ko/logs/indexes/#sampling-consistently-with-higher-level-entities
[3]: /ko/tracing/other_telemetry/connect_logs_and_traces
[4]: /ko/tracing/faq/why-cant-i-see-my-correlated-logs-in-the-trace-id-panel
[5]: /ko/tracing/trace_collection/proxy_setup/?tab=nginx
[6]: /ko/logs/log_configuration/processors/grok_parser/
[7]: /ko/logs/log_configuration/processors/trace_remapper/
[8]: /ko/integrations/postgres/?tab=host#log-collection
[9]: https://www.postgresql.org/docs/13/auto-explain.html
[10]: https://www.postgresql.org/docs/13/sql-syntax-lexical.html#SQL-SYNTAX-COMMENTS
[11]: /ko/logs/log_collection/javascript/
[12]: /ko/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[13]: /ko/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/rum/explorer
[16]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[17]: /ko/synthetics/browser_tests/
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /ko/synthetics/apm
[20]: /ko/tracing/trace_collection/proxy_setup/nginx
[21]: /ko/logs/troubleshooting/#log-has-a-trace-id-but-the-associated-trace-is-missing