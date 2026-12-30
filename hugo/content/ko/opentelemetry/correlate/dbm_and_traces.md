---
further_reading:
- link: /opentelemetry/setup/
  tag: 설명서
  text: OpenTelemetry 데이터를 Datadog으로 전송하기
title: OpenTelemetry 트레이스와 DBM의 상관관계 분석
---
## 개요 {#overview}

Datadog Database Monitoring(DBM)은 OpenTelemetry로 계측된 애플리케이션의 백엔드 트레이스와 상세한 데이터베이스 성능 데이터 간의 상관관계를 분석합니다. 이를 통해 애플리케이션의 스팬을 관련 쿼리 메트릭 및 실행 계획에 연결하여 서비스 속도를 저하시키는 쿼리가 정확히 무엇인지 식별할 수 있습니다.

## 요구 사항 {#requirements}

시작하기 전에 [unified service tagging][1]이 구성되었는지 확인하세요. 이는 Datadog의 모든 데이터 상관관계 분석에 필요합니다.

## 설정 {#setup}

트레이스와 메트릭 간의 상관관계를 분석하려면 다음을 수행해야 합니다.

1. **데이터베이스 스팬 계측**: DBM과의 상관관계를 분석할 수 있도록 데이터베이스 스팬에 특정 OpenTelemetry 속성을 추가합니다.

2. **트레이스 수집 경로 구성**: DBM에서 데이터베이스 스팬이 올바르게 처리되도록 Collector 또는 Agent에서 적절한 기능 게이트를 활성화합니다.

### 1단계: 데이터베이스 스팬 계측 {#step-1-instrument-your-database-spans}

DBM 상관관계 분석이 제대로 이루어지려면 데이터베이스 스팬에 다음 속성이 포함되어야 합니다.


| 속성      | 필수 여부 | 설명                                                                                                       | 예시                                 |
|----------------|-----------|:------------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| `db.system`    | 예       | 데이터베이스 기술.                                                                                          | `postgres`, `mysql`, `sqlserver`        |
| `db.statement` | 예       | 원시 SQL 쿼리 텍스트. Datadog은 이를 사용하여 난독화 및 정규화 후 스팬의 리소스 이름을 설정합니다.    | `SELECT * FROM users WHERE id = ?`      |
| `span.type`    | 예*      | **(Datadog 전용)** 데이터베이스 스팬을 식별합니다. *[스팬 유형 매핑 규칙][6]에 따라 다른 OpenTelemetry 속성에서 자동으로 파생됩니다. SDK로 직접 스팬을 생성할 때만 수동으로 설정합니다. | `sql`, `postgres`, `mysql`, `sql.query` |
| `db.name`      | 아니요        | 쿼리 대상인 논리적 데이터베이스 또는 스키마의 이름.                                                                | `user_accounts`                         |

<div class="alert alert-info">
여기에서 <code>span.type</code> 속성은 데이터베이스 스팬을 식별하고 처리하기 위한 Datadog 전용 규칙입니다.
OpenTelemetry 자동 계측 또는 Datadog Agent를 사용하는 경우 이 속성은 자동으로 설정됩니다.
SDK로 직접 스팬을 계측하는 경우에만 수동으로 추가하십시오.
</div>

#### 자동 계측 사용 {#using-auto-instrumentation}

시작하려면 언어에 적합한 OpenTelemetry 자동 계측 라이브러리를 사용하여 애플리케이션을 계측합니다. 설정 지침은 공식 [OpenTelemetry 계측 설명서][4]를 참조하세요.

이 라이브러리는 필요한 `db.system` 및 `db.statement` 속성을 자동으로 추가합니다. 그러면 Datadog Agent 또는 SDK가 `span.type`를 자동으로 도출하므로 수동 속성 구성이 필요하지 않습니다.

{{% collapse-content title="속성 수동 설정(고급)" level="h5" %}}
환경에 사용자 지정 데이터베이스 클라이언트가 포함되어 있거나 라이브러리에서 인식하지 못하는 스팬이 있는 경우 OpenTelemetry Collector의 `attributes` 프로세서를 사용하여 이를 보강할 수 있습니다.

예를 들어 `db.system` 속성이 있는 모든 스팬에 `span.type: sql`를 추가할 수 있습니다.

```yaml
processors:
  attributes/add_span_type:
    actions:
      - key: span.type
        value: "sql"
        action: insert
        # Apply this action only to spans that have the db.system attribute
        from_context: span
        when:
          - span.attributes["db.system"] != nil

service:
  pipelines:
    traces:
      # Add the processor to your traces pipeline
      processors: [..., attributes/add_span_type, ...]
```
{{% /collapse-content %}}

#### 수동 계측 사용 {#using-manual-instrumentation}

OpenTelemetry SDK를 사용하여 스팬을 수동으로 생성하는 경우 코드에서 직접 속성을 설정할 수 있습니다. 자세한 내용은 [OpenTelemetry 설명서][4]를 참조하세요.

다음은 Python의 OpenTelemetry SDK를 사용한 수동 계측의 개념적 예시입니다.

```python
from opentelemetry import trace

tracer = trace.get_tracer("my-app.instrumentation")

# When making a database call, create a span and set attributes
with tracer.start_as_current_span("postgres.query") as span:
    # Set attributes required for DBM correlation
    span.set_attribute("span.type", "sql")
    span.set_attribute("db.system", "postgres")
    span.set_attribute("db.statement", "SELECT * FROM users WHERE id = ?")
    span.set_attribute("db.name", "user_accounts")

    # Your actual database call would go here
    # db_cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
```

### 2단계: 수집 경로 구성 {#step-2-configure-your-ingest-path}

Datadog으로 트레이스를 보내는 방식에 따라 데이터베이스 스팬이 올바르게 처리되도록 특정 기능 게이트를 활성화해야 할 수도 있습니다.

{{< tabs >}}
{{% tab "Datadog Agent(Agent의 Collector)" %}}


Datadog Helm 차트(v3.107.0 이상)를 사용하는 경우 `values.yaml`에 기능 게이트를 설정합니다.

```yaml
datadog:
  otelCollector:
    featureGates: "datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2"
```

{{% /tab %}}
{{% tab "OTel Collector" %}}

Collector를 시작할 때 버전에 맞는 올바른 기능 게이트를 활성화해야 합니다.

#### Collector v0.124.0 이상 {#collector-v01240-and-later}

최신 버전의 Collector에서는 `datadog.EnableOperationAndResourceNameV2` 기능 게이트를 활성화합니다.

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableOperationAndResourceNameV2
```
#### Collector v0.118.0 - v0.123.0 {#collector-v01180-v01230}

이전 버전의 Collector를 사용하는 경우 다음 두 가지 기능 게이트가 모두 필요합니다.

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}

{{% tab "Datadog Agent (OTLP Ingest)" %}}

Datadog Agent 구성에서 `DD_APM_FEATURES` 환경 변수에 `enable_operation_and_resource_name_logic_v2`가 포함되어 있는지 확인합니다.

{{% /tab %}}

{{< /tabs >}}

### Datadog에서 상관관계가 있는 데이터 보기 {#view-correlated-data-in-datadog}

애플리케이션이 트레이스를 전송한 후, APM 트레이스 뷰에서 상관관계를 확인할 수 있습니다.

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3]로 이동하세요.
2. 계측된 서비스에서 트레이스를 찾아 클릭하세요.
3. 트레이스의 플레임 그래프에서 데이터베이스 스팬을 선택합니다(예: `span.type: sql`이 포함된 스팬).
4. 세부 정보 패널에서 {{< ui >}}SQL Queries{{< /ui >}} 탭을 클릭합니다. 쿼리에 대한 성능 메트릭과 실행 계획이 표시되어야 합니다.

## 상관관계 수준 {#correlation-levels}

OpenTelemetry 트레이스에 대한 DBM 상관관계는 두 가지 수준에서 작동합니다.

- **문 수준 상관관계**: 쿼리 샘플 또는 실행 계획을 `db.statement`에서 계산된 쿼리 서명에 연결합니다. 위의 설정 단계를 완료하면 자동으로 작동합니다.
- **서비스 수준 상관관계**: 데이터베이스 인스턴스 페이지의 {{< ui >}}Databases{{< /ui >}} 탭과 {{< ui >}}Calling Services{{< /ui >}} 목록을 채워 쿼리를 해당 쿼리를 실행한 서비스에 연결합니다. 이를 위해서는 쿼리에 서비스 메타데이터가 포함된 SQL 주석이 필요합니다.

Datadog SDK는 이 주석을 자동으로 추가합니다. OpenTelemetry 자동 계측은 그렇지 않으므로, 서비스 수준 상관관계를 사용하려면 주석을 수동으로 추가해야 합니다.

```sql
/*dddbs='<service>',dde='<env>',ddps='<service>',ddpv='<version>'*/ SELECT * FROM users WHERE id = ?
```

| 필드   | 설명                       |
|---------|------------------------------------|
| `dddbs` | 쿼리를 실행하는 서비스의 이름입니다. |
| `dde`   | 서비스의 환경입니다.    |
| `ddps`  | 상위 서비스 이름입니다.           |
| `ddpv`  | 서비스 버전입니다.        |

이 주석이 없으면 데이터베이스 인스턴스에 호출 서비스가 표시되지 않습니다. 문 수준 상관관계가 작동 중일 때도 APM 서비스 페이지에 데이터베이스 섹션이 표시되지 않습니다.

### 저장 프로시저 {#stored-procedures}

저장 프로시저 호출(예: `CALL my_procedure()`)에 대해서는 상관관계가 지원되지 않습니다. 스팬은 프로시저 호출 자체를 기록하고, DBM은 프로시저가 내부적으로 실행하는 개별 SQL 문을 캡처합니다. 이 두 표현은 일치하지 않으므로 DBM은 스팬을 프로시저가 실행하는 문에 연결할 수 없습니다.

## 문제 해결 {#troubleshooting}

APM 트레이스와 DBM 간에 예상되는 상관관계가 보이지 않는다면, 일반적으로 구성이 누락되었거나 잘못되었기 때문입니다. 다음과 같은 일반적인 원인을 확인하세요.

- **누락된 속성**: 데이터베이스 스팬에는 `db.system`과 `db.statement`이 포함되어야 합니다. `span.type` 속성도 필요하지만 일반적으로 Datadog에서 자동으로 파생됩니다.
- **잘못된 통합 서비스 태깅**: 데이터베이스 스팬의 `service` 태그가 설정되어 있어야 합니다. [통합 서비스 태깅][1]이 올바르게 구성되었는지 확인하세요.
- **SQL 쿼리를 구문 분석할 수 없을 수 있음**: 상관관계는 `db.statement` 속성에서 SQL 쿼리를 구문 분석하는 Datadog의 기능에 의존합니다. 쿼리가 비표준 또는 복잡한 구문을 사용하는 경우 구문 분석이 실패할 수 있습니다. 이 경우라고 의심되면 [Datadog 지원팀][5]에 문의하여 도움을 받으세요.
설정 단계에 설명된 대로 특정 추적 수집 경로에 대해 - **올바른 기능 게이트가 활성화되어야 합니다**.
- **APM 서비스 페이지에 호출 서비스가 없거나 데이터베이스 섹션이 비어 있음**: OpenTelemetry는 SQL 주석을 자동으로 삽입하지 않습니다. 수동으로 추가하려면 [상관 관계 수준](#correlation-levels)을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /ko/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces
[4]: https://opentelemetry.io/docs/languages/
[5]: /ko/help
[6]: /ko/opentelemetry/mapping/semantic_mapping/#span-type-mapping