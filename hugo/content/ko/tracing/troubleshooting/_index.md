---
algolia:
  tags:
  - apm issues
  - apm faq
  - tracing troubleshooting
  - apm common issues
aliases:
- /ko/tracing/faq/my-trace-agent-log-renders-empty-service-error/
- /ko/tracing/troubleshooting/faq_apm/
description: 트레이스 보존, 서비스 구성 및 연결 오류를 포함한 APM 문제 해결 가이드
further_reading:
- link: /tracing/troubleshooting/connection_errors
  tag: 설명서
  text: 연결 오류
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: 설명서
  text: Datadog SDK 시작 로그
- link: /tracing/troubleshooting/tracer_debug_logs/
  tag: 설명서
  text: Datadog SDK 디버그 로그
- link: /tracing/troubleshooting/agent_apm_metrics/
  tag: 설명서
  text: Datadog Agent가 전송한 APM 메트릭
- link: /tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
  tag: 설명서
  text: 사용자 지정 보존 필터
- link: /tracing/trace_pipeline/ingestion_mechanisms/?tab=java
  tag: 설명서
  text: 트레이스 수집 샘플링
- link: /tracing/troubleshooting/#data-volume-guidelines
  tag: 설명서
  text: 데이터 볼륨 가이드라인
- link: /integrations/
  tag: 설명서
  text: Datadog의 전체 통합 목록
- link: /tracing/services/inferred_services
  tag: 설명서
  text: 추론된 서비스 종속성
- link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
  tag: 학습 센터
  text: 호스트에서 APM 계측 문제 해결
title: APM 문제 해결
---
Datadog APM 사용 중 예상치 못한 동작이 발생하면 문제 해결에 도움이 되는 이 페이지의 정보를 읽어보세요. Datadog은 각 릴리스에 개선 사항과 수정 사항이 포함되어 있으므로 사용하는 Datadog SDK를 최신 버전으로 정기적으로 업데이트할 것을 권장합니다. 문제가 계속 발생하면 [Datadog 지원][1]팀에 문의하세요.

다음 구성 요소는 APM 데이터를 Datadog으로 전송하는 데 관여합니다.

{{< img src="tracing/troubleshooting/troubleshooting_pipeline_info_1.png" alt="APM 문제 해결 파이프라인">}}

자세한 내용은 [추가 지원](#additional-support)을 참조하세요.

## 트레이스 보존 {#trace-retention}

이 섹션에서는 Datadog 전반의 트레이스 데이터 보존 및 필터링과 관련된 문제를 다룹니다.

{{% collapse-content title="Trace Explorer에 표시되는 스팬이 Monitors 페이지보다 많음" level="h3" %}}

[사용자 지정 보존 필터][19]를 설정하지 않은 경우 이는 예상된 동작입니다. 이유는 다음과 같습니다.

[Trace Explorer][20] 페이지에서는 원하는 태그를 사용하여 수집되거나 인덱싱된 모든 스팬을 검색할 수 있습니다. 여기에서 모든 트레이스를 쿼리할 수 있습니다.

기본적으로 스팬이 수집된 후에는 [Datadog 지능형 필터][21]에 의해 보존됩니다. Datadog에는 서비스, 엔드포인트, 오류 및 고지연 트레이스에 대한 가시성을 제공하기 위해 기본적으로 활성화되는 다른 [보존 필터][22]도 있습니다.

그러나 이러한 트레이스를 모니터에서 사용하려면 [사용자 지정 보존 필터][19]를 설정해야 합니다.

사용자 지정 보존 필터를 사용하면 태그를 기반으로 추가 필터를 생성, 수정 및 비활성화하여 어떤 스팬을 인덱싱하고 [보존][23]할지 결정할 수 있습니다. 각 필터와 일치하는 스팬 중 보존할 비율을 설정할 수도 있습니다. 이렇게 인덱싱된 트레이스는 모니터에서 사용할 수 있습니다.

| 제품                                                | 스팬 소스                                                      |
|--------------------------------------------------------|------------------------------------------------------------------|
| 모니터                                               | 사용자 지정 보존 필터의 스팬                              |
| 기타 제품 <br> <i> (Dashboard, 노트북 등)</i> | 사용자 지정 보존 필터 + Datadog 지능형 필터의 스팬 |

{{% /collapse-content %}}

## 트레이스 메트릭 {#trace-metrics}

이 섹션에서는 트레이스 메트릭의 불일치 및 비일관성 문제를 해결하는 방법을 다룹니다.

{{% collapse-content title="트레이스 메트릭과 사용자 지정 스팬 기반 메트릭의 값이 다름" level="h3" %}}

트레이스 메트릭과 사용자 지정 스팬 기반 메트릭은 서로 다른 데이터 세트를 기반으로 계산되므로 값이 다를 수 있습니다.

- [트레이스 메트릭][24]은 [트레이스 수집 샘플링][25] 구성 여부와 관계없이 애플리케이션 트래픽의 100%를 기반으로 계산됩니다. 트레이스 메트릭 네임스페이스는 `trace.<SPAN_NAME>.<METRIC_SUFFIX>` 형식을 따릅니다.
- [사용자 지정 스팬 기반 메트릭][26]은 [트레이스 수집 샘플링][25]에 따라 달라지는 수집된 스팬을 기반으로 생성됩니다. 예를 들어, 트레이스의 50%를 수집하는 경우 사용자 지정 스팬 기반 메트릭은 수집된 50%의 스팬을 기반으로 합니다.

트레이스 메트릭과 사용자 지정 스팬 기반 메트릭의 값이 동일하도록 하려면 애플리케이션 또는 서비스의 수집률을 100%로 구성합니다.

<div class="alert alert-info">메트릭 이름은 <a href="/metrics/custom_metrics/#naming-custom-metrics">메트릭 명명 규칙</a>을 따라야 합니다. 다음으로 시작하는 메트릭 이름은 <code>trace.*</code> 허용되지 않으며 저장되지 않습니다.</div>

{{% /collapse-content %}}

## 서비스 {#services}

이 섹션에서는 서비스 관련 문제를 해결하기 위한 전략을 다룹니다.

{{% collapse-content title="하나의 서비스가 Datadog에서 여러 서비스로 표시됨" level="h3" %}}

이는 모든 스팬에서 서비스 이름이 일관되지 않을 때 발생할 수 있습니다.

예를 들어, `service:test`과 같은 단일 서비스가 Datadog에서 여러 서비스로 표시될 수 있습니다.
- `service:test`
- `service:test-mongodb`
- `service:test-postgresdb`

[추론된 서비스 종속성(미리 보기)][30]을 사용할 수 있습니다. 추론된 외부 API는 기본 명명 체계 `net.peer.name`를 사용합니다. 예시: `api.stripe.com`, `api.twilio.com`, `us6.api.mailchimp.com`. 추론된 데이터베이스는 기본 명명 `scheme db.instance`를 사용합니다.

또는 언어에 따라 `DD_SERVICE_MAPPING` 또는 `DD_TRACE_SERVICE_MAPPING`과 같은 환경 변수를 사용하여 서비스 이름을 병합할 수 있습니다. 

자세한 내용은 [Datadog SDK 구성][27]을 참조하거나 여기에서 언어를 선택하세요.

{{< tabs >}}
{{% tab "Java" %}}

`dd.service.mapping`
: **환경 변수**: `DD_SERVICE_MAPPING`<br>
**기본값**: `null`<br>
**예시**: `mysql:my-mysql-service-name-db, postgresql:my-postgres-service-name-db`<br>
구성을 통해 서비스 이름을 동적으로 변경합니다. 다양한 서비스에서 데이터베이스에 고유한 이름을 부여하는 데 유용합니다.

{{% /tab %}}

{{% tab "Python" %}}

`DD_SERVICE_MAPPING`
: 트레이스에서 서비스 이름을 바꿀 수 있도록 서비스 이름 매핑을 정의합니다(예: `postgres:postgresql,defaultdb:postgresql`). 버전 0.47+에서 사용 가능합니다.

{{% /tab %}}
{{% tab "Go" %}}

`DD_SERVICE_MAPPING`
: **기본값**: `null` <br>
구성을 통해 서비스 이름을 동적으로 변경합니다. 서비스는 쉼표나 공백으로 구분할 수 있습니다(예: `mysql:mysql-service-name,postgres:postgres-service-name`, `mysql:mysql-service-name postgres:postgres-service-name`).

{{% /tab %}}
{{% tab "Node.js" %}}

`DD_SERVICE_MAPPING`
: **구성**: `serviceMapping`<br>
**기본값**: 해당 없음<br>
**예시**: `mysql:my-mysql-service-name-db,pg:my-pg-service-name-db`<br>
각 플러그인의 서비스 이름을 제공합니다. 공백 유무와 관계없이 쉼표로 구분된 `plugin:service-name` 쌍을 허용합니다.

{{% /tab %}}
{{% tab ".NET" %}}

`DD_TRACE_SERVICE_MAPPING`
: 구성을 사용하여 서비스 이름을 바꿉니다. 이름을 바꿀 서비스 이름 키와 대신 사용할 이름의 쉼표로 구분된 키-값 쌍 목록을 `[from-key]:[to-name]` 형식으로 허용합니다. <br>
**예시**: `mysql:main-mysql-db, mongodb:offsite-mongodb-service`<br>
`from-key` 값은 통합 유형에 따라 다르며 애플리케이션 이름 접두사를 제외해야 합니다. 예를 들어, `my-application-sql-server`에서 `main-db`로 이름을 바꾸려면 `sql-server:main-db`을 사용하세요. 버전 1.23.0에 추가됨

{{% /tab %}}
{{% tab "PHP" %}}

`DD_SERVICE_MAPPING`
: **INI**: `datadog.service_mapping`<br>
**기본값**: `null`<br>
APM 통합의 기본 이름을 변경합니다. 한 번에 하나 이상의 통합 이름을 바꿉니다(예: `DD_SERVICE_MAPPING=pdo:payments-db,mysqli:orders-db`, [통합 이름][1000] 참조).

[1000]: https://docs.datadoghq.com/ko/tracing/trace_collection/library_config/php#integration-names

{{% /tab %}}
{{% tab "Ruby" %}}

Ruby에서는 `DD_SERVICE_MAPPING` 또는 `DD_TRACE_SERVICE_MAPPING`를 지원하지 않습니다. 서비스 이름을 변경하는 코드 옵션에 대해서는 [추가 Ruby 구성][2000]을 참조하세요.

[2000]: https://docs.datadoghq.com/ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#advanced-configuration

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="Plan and Usage 페이지에서 수집/인덱싱된 스팬의 예기치 않은 증가" level="h3" %}}

데이터 수집 및 인덱싱의 급증은 다양한 요인으로 인해 발생할 수 있습니다. 증가 원인을 조사하려면 [APM 트레이스 예상 사용량 메트릭][31]을 사용합니다.

| 사용량 유형 | 메트릭 | 설명 |
| ------- | ------------ |------------ |
| APM Indexed Spans     | `datadog.estimated_usage.apm.indexed_spans` | 태그 기반 보존 필터에 의해 인덱싱된 스팬 총 수.|
| APM Ingested Spans     | `datadog.estimated_usage.apm.ingested_spans`| 수집된 스팬 총 수. |

[APM Traces Usage 대시보드][28]에는 상위 수준 KPI와 추가 사용 정보를 표시하는 여러 위젯 그룹이 포함되어 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="오류 메시지 및 스택 트레이스 누락" level="h3" %}}

오류 상태인 일부 트레이스에서 {{< ui >}}Errors{{< /ui >}} 탭은 예외 세부 정보 대신 `Missing error message and stack trace`를 표시합니다. 

스팬에 이 메시지가 표시되는 이유는 두 가지일 수 있습니다.
- 스팬에 처리되지 않은 예외가 포함되어 있습니다.
- 스팬 내의 HTTP 응답이 400에서 599 사이의 HTTP 상태 코드를 반환했습니다.

try/catch 블록에서 예외가 처리되면 `error.message`, `error.type`, `error.stack` 스팬 태그가 채워지지 않습니다. 상세 오류 스팬 태그를 채우려면 [사용자 지정 계측][18] 코드를 사용합니다.

{{% /collapse-content %}}

## 데이터 볼륨 가이드라인 {#data-volume-guidelines}

다음 문제 중 하나라도 발생하는 경우 [Datadog의 볼륨 가이드라인][29]을 초과했을 수 있습니다.

- 트레이스 메트릭이 Datadog 플랫폼에서 예상대로 보고되지 않습니다.
- Datadog 플랫폼에서 볼 수 있을 것으로 예상했던 일부 리소스가 누락되었습니다.
- 서비스의 트레이스는 보이지만 [Catalog 페이지][32]에서 해당 서비스를 찾을 수 없습니다.
- 추론된 엔티티(예: 데이터베이스 또는 외부 API)가 Catalog에서 누락되었거나 서비스 맵 통계가 올바르지 않게 보입니다.

{{% collapse-content title="데이터 볼륨 가이드라인" level="h3" %}}

계측된 애플리케이션은 현재 시점을 기준으로 최대 18시간 전부터 2시간 후까지의 타임스탬프가 포함된 스팬을 제출할 수 있습니다.

Datadog은 주어진 40분 간격에 대해 다음 조합을 허용합니다.

- 5000개의 고유한 `environments` 및 `service` 조합
- 추가 기본 태그당 100개의 고유한 `primary tag values`
- 환경 및 서비스당 100개의 고유 `operation names`
- 환경, 서비스 및 작업 이름당 1000개의 고유 `resources`
- 환경 및 서비스당 30개의 고유 `versions`
- 환경, 서비스 및 작업 이름당 100개의 고유 `inferred entities` (피어 태그 조합)

더 큰 볼륨을 수용해야 하는 경우, 사용 사례와 함께 [Datadog 지원팀][1]에 문의하세요.

Datadog은 다음 문자열이 지정된 문자 수를 초과하면 이를 자릅니다.

| 이름            | 문자 수 |
|-----------------|------------|
| [service][6]    |  100       |
| operation       |  100       |
| type            |  100       |
| [resource][7]   |  5000      |
| [tag key][8]    |  200       |
| [tag value][8]  |  25000     |

또한, 각 스팬에 있는 [스팬 태그][8]의 수는 1024개를 초과할 수 없습니다.

{{% /collapse-content %}}

{{% collapse-content title="데이터 볼륨 가이드라인에 명시된 범위를 초과하는 서비스 수" level="h3" %}}

서비스 수가 [데이터 볼륨 가이드라인](#data-volume-guidelines)에 명시된 범위를 초과하는 경우, 다음 서비스 명명 규칙 모범 사례를 따라 보세요.

### 서비스 이름에서 환경 태그 값 제외 {#exclude-environment-tag-values-from-service-names}

기본적으로 환경(`env`)은 [Datadog APM][17]의 기본 태그입니다.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-3.png" alt="기본 태그로 설정된 환경" style="width:100%;" >}}

서비스는 일반적으로 `prod`, `staging`, `dev`과 같은 여러 환경에 배포됩니다. 요청 수, 지연 시간, 오류율과 같은 성능 메트릭은 환경마다 다릅니다. Catalog의 환경 드롭다운을 사용하면 {{< ui >}}Performance{{< /ui >}} 탭의 데이터 범위를 특정 환경으로 좁힐 수 있습니다.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-2.png" alt="Catalog의 `env` 드롭다운을 사용한 특정 환경 선택" style="width:100%;" >}}

서비스 수가 과도하게 많아지는 문제를 자주 일으키는 패턴 중 하나는 서비스 이름에 환경 값을 포함하는 것입니다. 예를 들어, 두 개의 서로 다른 환경인 `prod-web-store` 및 `dev-web-store`에서 실행 중이기 때문에 하나의 서비스 대신 두 개의 고유한 서비스를 가질 수 있습니다.

Datadog은 서비스 이름을 변경하여 계측을 조정할 것을 권장합니다.

트레이스 메트릭은 샘플링되지 않으므로 계측된 애플리케이션은 데이터의 일부가 아닌 모든 데이터를 보여줍니다. [볼륨 가이드라인](#data-volume-guidelines)도 적용됩니다.

### 메트릭 파티션이나 그룹화 변수를 서비스 이름에 넣는 대신 추가 기본 태그 사용 {#use-additional-primary-tags-instead-of-putting-metric-partitions-or-grouping-variables-into-service-names}

추가 기본 태그를 사용하여 트레이스 메트릭을 그룹화하고 집계할 수 있습니다. 드롭다운을 사용하여 성능 데이터의 범위를 특정 클러스터 이름이나 데이터 센터 값으로 지정하세요.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-1.png" alt="드롭다운 메뉴를 사용한 특정 클러스터 또는 데이터 센터 값 선택" style="width:100%;" >}}

추가 기본 태그를 적용하는 대신 서비스 이름에 메트릭 파티션이나 그룹화 변수를 포함하면 계정의 고유 서비스 수가 불필요하게 늘어나 지연이나 데이터 손실이 발생할 수 있습니다.

예를 들어, 서비스 `web-store` 대신 서비스의 서로 다른 인스턴스를 `web-store-us-1`, `web-store-eu-1`, `web-store-eu-2`로 명명하여 이러한 파티션에 대한 성능 메트릭을 나란히 비교해 볼 수 있습니다. Datadog은 **리전 값**(`us-1`, `eu-1`, `eu-2`)을 기본 태그로 구현할 것을 권장합니다.

{{% /collapse-content %}}

## 연결 오류 {#connection-errors}

이 섹션에서는 애플리케이션과 Datadog Agent 간의 연결 및 통신 문제를 진단하고 해결하는 방법에 대한 지침을 제공합니다.

{{% collapse-content title="계측된 애플리케이션과 Datadog Agent 간 통신 실패" level="h3" %}}

이러한 문제를 찾고 해결하는 방법에 대한 자세한 내용은 [연결 오류][4]를 참조하세요.

{{% /collapse-content %}}

## 리소스 사용량 {#resource-usage}

이 섹션에는 리소스 활용도와 관련된 성능 문제 해결에 대한 정보가 포함되어 있습니다.

{{% collapse-content title="메모리 부족 오류" level="h3" %}}

트레이스 수집 시 CPU 사용량을 감지하는 방법과 Agent에 적절한 리소스 제한을 계산하는 방법에 대한 자세한 내용은 [Agent 리소스 사용량][10]을 참조하세요.

{{% /collapse-content %}}

{{% collapse-content title="속도 제한 또는 최대 이벤트 오류 메시지" level="h3" %}}

Datadog Agent 로그에서 속도 제한 또는 초당 최대 이벤트 수에 관한 오류 메시지가 표시되면 [이 지침][9]에 따라 이러한 제한을 변경할 수 있습니다. 질문이 있는 경우 제한을 변경하기 전에 Datadog [지원 팀][1]에 문의하세요.

{{% /collapse-content %}}

## Security {#security}

이 섹션에서는 민감한 데이터 보호 및 트래픽 관리를 포함하여 APM의 보안 문제를 해결하기 위한 접근 방식을 다룹니다.

{{% collapse-content title="스팬 수정, 폐기 또는 난독화" level="h3" %}}

Datadog Agent 또는 일부 언어의 트레이싱 클라이언트에서 구성할 수 있는 여러 옵션을 사용하여 민감한 데이터를 제거하거나 상태 확인 및 기타 원치 않는 트래픽에 해당하는 트레이스를 폐기할 수 있습니다. 사용 가능한 옵션에 대한 자세한 내용은 [Security 및 Agent 사용자 지정][11]을 참조하세요. 이 내용은 대표적인 예시를 제공하지만, 환경에 이러한 옵션을 적용하는 데 도움이 필요한 경우 [Datadog 지원팀][1]에 문의하세요.

{{% /collapse-content %}}

## 디버깅 및 로깅 {#debugging-and-logging}

이 섹션에서는 디버그 및 시작 로그를 사용하여 Datadog SDK 관련 문제를 식별하고 해결하는 방법을 설명합니다.

{{% collapse-content title="디버그 로그" level="h3" %}}

Datadog SDK에 대한 전체 세부 정보를 캡처하려면 `DD_TRACE_DEBUG` 환경 변수를 사용하여 SDK에서 디버그 모드를 활성화하세요.

이러한 로그는 계측 오류나 통합 관련 오류를 나타낼 수 있습니다. 이러한 디버그 로그를 활성화하고 캡처하는 방법에 대한 자세한 내용은 [디버그 모드 문제 해결 페이지][5]를 참조하세요.

{{% /collapse-content %}}

{{% collapse-content title="시작 로그" level="h3" %}}

시작 시 Datadog SDK는 적용된 구성이 담긴 JSON 객체와 발생한 오류를 보여주는 로그를 내보내며, 지원되는 언어에서는 Agent에 연결할 수 있는지 여부도 이 로그에 포함됩니다. 일부 언어에서는 이러한 시작 로그를 환경 변수 `DD_TRACE_STARTUP_LOGS=true`로 활성화해야 합니다. 자세한 내용은 [시작 로그][3]를 참조하세요.

{{% /collapse-content %}}

{{% collapse-content title="SDK 구성" level="h3" %}}

구성 값은 SDK에 의해 자동으로 보고되며 UI에서 확인할 수 있습니다. 이는 잘못된 구성으로 인해 발생하는 계측 문제를 해결하는 데 사용할 수 있습니다. 자세한 내용은 [SDK 구성 페이지][33]를 참조하세요.

{{% /collapse-content %}}

## 추가 지원 {#additional-support}

여전히 추가 지원이 필요한 경우 Datadog 지원팀에 티켓을 제출하세요.

{{% collapse-content title="Datadog 지원 티켓 개설" level="h3" %}}

[지원 티켓][1]을 열면 Datadog 지원팀에서 다음과 같은 정보를 요청할 수 있습니다.

1. **트레이스 링크 또는 문제 스크린샷**: 이는 문제 해결을 위해 문제를 재현하는 데 도움이 됩니다.

2. **SDK 시작 로그**: 시작 로그는 트레이서 구성 오류나 SDK와 Datadog Agent 간의 통신 문제를 식별하는 데 도움이 됩니다. SDK의 구성과 애플리케이션 또는 컨테이너 설정을 비교하여 지원 팀은 잘못 적용된 설정을 정확히 찾아낼 수 있습니다.

3. **SDK 디버그 로그**: SDK 디버그 로그는 시작 로그보다 더 깊은 통찰력을 제공하며 다음을 보여줍니다.
   - 애플리케이션 트래픽 흐름 중 적절한 통합 계측
   - SDK에 의해 생성된 스팬의 내용
   - 스팬을 Agent로 전송할 때 발생하는 연결 오류

4. **Datadog Agent 플레어**: [Datadog Agent 플레어][12]를 사용하면 트레이스가 거부되거나 형식이 잘못되었는지 등 Datadog Agent 내부에서 무슨 일이 일어나고 있는지 확인할 수 있습니다. 이는 트레이스가 Datadog Agent에 도달하지 않는 경우에는 도움이 되지 않지만, 문제의 원인이나 메트릭 불일치를 식별하는 데는 도움이 됩니다.

5. **환경에 대한 설명**: 애플리케이션의 배포 구성을 이해하면 지원 팀이 잠재적인 트레이서-Agent 통신 문제를 식별하고 잘못된 구성을 찾아내는 데 도움이 됩니다. 복잡한 문제의 경우, 지원 팀은 Kubernetes 매니페스트, ECS 작업 정의 또는 유사한 배포 구성 파일을 요청할 수 있습니다.

6. **사용자 지정 트레이싱 코드**: 사용자 지정 계측, 구성 및 스팬 태그 추가는 Datadog의 트레이스 시각화에 상당한 영향을 미칠 수 있습니다.

7. **버전 정보**: 사용 중인 언어, 프레임워크, Datadog Agent 및 Datadog SDK 버전을 알면 지원 팀이 [호환성 요구 사항][15]을 확인하고, 알려진 문제를 검토하거나, 버전 업그레이드를 권장할 수 있습니다. 예를 들면 다음과 같습니다.
    
{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/
[2]: /ko/tracing/metrics/metrics_namespace/
[3]: /ko/tracing/troubleshooting/tracer_startup_logs/
[4]: /ko/tracing/troubleshooting/connection_errors/
[5]: /ko/tracing/troubleshooting/tracer_debug_logs/
[6]: /ko/tracing/glossary/#services
[7]: /ko/tracing/glossary/#resources
[8]: /ko/glossary/#span-tag
[9]: /ko/tracing/troubleshooting/agent_rate_limits
[10]: /ko/tracing/troubleshooting/agent_apm_resource_usage/
[11]: /ko/tracing/custom_instrumentation/agent_customization
[12]: /ko/agent/troubleshooting/send_a_flare/?tab=agentv6v7
[13]: /ko/agent/troubleshooting/debug_mode/?tab=agentv6v7
[14]: /ko/tracing/custom_instrumentation/
[15]: /ko/tracing/compatibility_requirements/
[16]: /ko/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[17]: /ko/tracing/guide/setting_primary_tags_to_scope/
[18]: /ko/tracing/trace_collection/custom_instrumentation/?tab=datadogapi
[19]: /ko/tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
[20]: https://app.datadoghq.com/apm/traces
[21]: /ko/tracing/trace_pipeline/trace_retention/#datadog-intelligent-retention-filter
[22]: /ko/tracing/trace_pipeline/trace_retention/#retention-filters
[23]: /ko/data_security/data_retention_periods/
[24]: /ko/tracing/metrics/metrics_namespace/
[25]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[26]: /ko/tracing/trace_pipeline/generate_metrics/
[27]: /ko/tracing/trace_collection/library_config/
[28]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[29]: /ko/tracing/troubleshooting/#data-volume-guidelines
[30]: /ko/tracing/services/inferred_services
[31]: /ko/tracing/trace_pipeline/metrics/#apm-traces-estimated-usage-dashboard
[32]: https://app.datadoghq.com/services
[33]: /ko/tracing/troubleshooting/sdk_configurations/