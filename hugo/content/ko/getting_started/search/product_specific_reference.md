---
description: 다양한 Datadog 제품 전반의 검색 기능에 대해 알아보세요
further_reading:
- link: /getting_started/search/
  tag: 설명서
  text: 검색 시작하기
title: 제품별 검색
---
## 개요 {#overview}

각 Datadog 제품은 사용 사례에 최적화된 고유한 검색 기능을 제공합니다. 이 페이지는 사용자의 필요에 맞는 올바른 문서를 찾을 수 있도록 제품별 검색 구문 리소스의 포괄적인 색인을 제공합니다.

## 검색 구문 제품군 {#search-syntax-families}

Datadog 제품 전반에는 두 가지 주요 검색 구문 제품군이 있습니다.

**메트릭 기반 구문**: 태그 기반 필터링 및 집계를 사용하는 시계열 데이터 쿼리를 위해 메트릭 및 Cloud Cost Management에서 사용됩니다.

**이벤트 기반 구문**: Log Management에서 사용되며 트레이스, RUM, CI/CD, Observability Pipelines 등을 포함한 대부분의 다른 Datadog 제품에서 채택되었습니다. 이 구문은 부울 연산자와 패턴 매칭을 사용한 유연한 패싯 검색을 제공합니다.

## 메트릭 {#metrics}

메트릭은 시계열 데이터를 필터링하고 집계하기 위해 특화된 메트릭 기반 구문을 사용합니다.

자세한 내용은 [고급 필터링][1]을 참조하세요.

### 주요 기능 {#key-capabilities}
* 부울 논리(`AND`, `OR`, `NOT`) 또는 기호 연산자(`&&`, `||`, `!`)를 사용한 태그 기반 필터링
* 메트릭 이름 및 태그 값에 대한 Wildcard 매칭
* 다중 태그 차원별 집계
* 동적 대시보드를 위한 템플릿 변수 필터링
* 체계적인 쿼리를 위한 메트릭 네임스페이스 필터링
* **대소문자 구분 매칭**을 메트릭 이름에 적용

{{% collapse-content title="구문 예시" level="h3" expanded=false %}}

```text
# Filter metrics by tag
system.cpu.idle{host:prod-*}

# Boolean operators for tag filtering
avg:system.cpu.user{env:staging AND (availability-zone:us-east-1a OR availability-zone:us-east-1c)} by {availability-zone}

# Combine multiple tag filters
system.disk.used{env:production,datacenter:us-east-1}

# Wildcard filtered query
avg:system.disk.in_use{!device:/dev/loop*} by {device}

# Wildcard matching on tags
aws.ec2.cpuutilization{instance-type:t3.*}

# Exclude specific tags
system.mem.used{env:production AND NOT service:test}
```
{{% /collapse-content %}}


## Logs {#logs}

Log Management는 이벤트 기반 검색 구문을 사용하며, 이는 다른 많은 제품의 검색 기능을 위한 기반 역할을 합니다.

로그 검색 연산자, Wildcard, 패싯 및 고급 쿼리에 대한 전체 참조는 [Log Search Syntax][2]를 참조하세요.

### 주요 기능 {#key-capabilities-1}
* Wildcard 및 구문 일치를 사용한 로그 메시지 전체 텍스트 검색
* 속성(태그, 사용자 지정 필드, 표준 속성)에 대한 구조화된 패싯 검색
* 구문 분석 패턴을 사용한 패턴 감지 및 추출
* 고급 부울 연산자(AND, OR, NOT) 및 그룹화
* 숫자 값 및 타임스탬프에 대한 범위 쿼리

{{% collapse-content title="구문 예시" level="h3" expanded=false %}}

```text
# Search for error messages containing "timeout"
status:error "timeout"

# Query HTTP errors with status codes 500-599
@http.status_code:[500 TO 599]

# Combine multiple conditions
service:web-api env:(production OR dev) AND @duration:>1000

# Wildcard search for specific services
service:payment-* AND status:error

# Exclude specific values
env:production NOT service:background-worker
```
{{% /collapse-content %}}

## Traces {#traces}

APM 및 분산 트레이싱은 스팬 및 트레이스 쿼리에 이벤트 기반 검색 구문을 사용합니다.

서비스, 리소스 및 태그 필터를 사용하여 스팬 및 트레이스를 쿼리하는 방법에 대한 자세한 내용은 [Trace Query Syntax][3]를 참조하세요.

### 주요 기능 {#key-capabilities-2}
* 서비스, 작업 및 리소스 이름별 스팬 쿼리
* 트레이스 수준 및 스팬 수준 태그별 필터링
* 여러 서비스에 걸친 분산 트레이스 검색
* 성능 분석을 위한 소요 시간 기반 쿼리
* 상태 코드 및 오류 메시지를 사용한 오류 추적

{{% collapse-content title="구문 예시" level="h3" expanded=false %}}

```text
# Find errors in a specific service
service:payment-api status:error

# Query by resource and HTTP method
resource_name:"/api/v1/checkout" @http.method:POST

# Search for slow traces
service:web-api* @duration:>1s

# Trace queries across service dependencies
@span.parent.service:frontend service:backend

# Filter by custom span tags
service:database @db.statement:"SELECT *" @db.row_count:>1000
```
{{% /collapse-content %}}

## 추가 제품별 리소스 {#additional-product-specific-resources}

{{< whatsnext desc="추가 Datadog 제품에 대한 제품별 검색 구문 문서:" >}}
  {{< nextlink href="/continuous_integration/explorer/search_syntax" >}}CI Visibility Explorer: 파이프라인, 테스트 및 CI/CD 이벤트 쿼리{{< /nextlink >}}
  {{< nextlink href="/continuous_delivery/explorer/search_syntax" >}}CD Visibility Explorer: 배포 이벤트 및 실행 검색 및 필터링{{< /nextlink >}}
  {{< nextlink href="/monitors/manage/search" >}}Monitor Search: 상태, 유형, 태그 및 경보 조건별 모니터 찾기 및 필터링{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/processors/filter" >}}Observability Pipelines Filter Processor: 파이프라인 데이터 필터링을 위한 쿼리 구문{{< /nextlink >}}
  {{< nextlink href="/product_analytics/analytics_explorer/search_syntax" >}}Product Analytics Explorer 검색: 사용자 상호작용 및 제품 분석 이벤트 검색{{< /nextlink >}}
  {{< nextlink href="/quality_gates/explorer/search_syntax" >}}Quality Gates Explorer 구문: Quality Gates 규칙 및 평가 결과 쿼리{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}RUM Explorer 검색: 사용자 세션, 뷰, 작업 및 오류 검색{{< /nextlink >}}
  {{< nextlink href="/security/sensitive_data_scanner/scanning_rules/custom_rules" >}}Sensitive Data Scanner 사용자 지정 규칙: 민감한 데이터 스캔을 위한 정규식 패턴 및 일치 구문{{< /nextlink >}}
  {{< nextlink href="/events/explorer/searching" >}}Service Management 이벤트 검색: 서비스 관리 이벤트 쿼리 및 필터링{{< /nextlink >}}
  {{< nextlink href="/ddsql_reference" >}}로그용 SQL 참조: 고급 로그 분석을 위한 SQL 구문{{< /nextlink >}}
  {{< nextlink href="/tests/explorer/search_syntax" >}}Test Optimization Explorer 검색 구문: 테스트 실행 데이터 검색 및 분석{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/search_syntax/logs" >}}Observability Pipelines 검색 구문: 프로세서용 로그 필터링{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/metrics/advanced-filtering
[2]: /ko/logs/explorer/search_syntax
[3]: /ko/tracing/trace_explorer/query_syntax