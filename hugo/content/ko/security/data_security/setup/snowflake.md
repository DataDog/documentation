---
description: Data Observability Snowflake 통합을 사용하여 Data Security로 Snowflake 표에서 민감한
  데이터를 검색하세요.
disable_toc: false
further_reading:
- link: /data_observability/quality_monitoring/data_warehouses/snowflake/
  tag: 설명서
  text: Data Observability를 위한 Snowflake 통합 설정
- link: /security/data_security/findings/
  tag: 설명서
  text: Data Security 결과 조사
title: Snowflake용 Data Security 설정
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

Data Security는 Data Observability를 위해 설정한 Snowflake 통합을 통해 Snowflake 표를 스캔합니다. Datadog 호스팅 스캐너가 각 표에서 행 샘플을 읽습니다. 스캔 중에만 메모리에 행을 보관하며 일치 항목의 메타데이터만 저장합니다. 모든 표는 7일마다 최소 한 번 스캔됩니다.

## 전제 조건 {#prerequisites}

- [Data Observability용 Snowflake 통합][1]이 Snowflake 계정에 설정되어 있습니다.
- 사용자의 Datadog 역할에 스캔을 켤 수 있는 Integrations Manage 권한이 있습니다.
- Datadog을 위해 생성한 Snowflake 역할에 스캔하려는 데이터베이스에 대한 읽기 액세스 권한이 있습니다. 권한을 부여하려면 나열한 각 데이터베이스의 표에 `SELECT`을 부여하는 [Snowflake 통합 설정 지침][1]의 읽기 전용 액세스 단계를 따릅니다.

## 비용 {#costs}

Data Security 스캔은 표에 대해 `SELECT` 쿼리로 실행되며 일반적인 웨어하우스 사용량으로 청구됩니다. 스캔은 Data Observability를 위해 설정한 웨어하우스(기본값 `DATADOG_WH`)에서 실행됩니다.

## 스캔 활성화 {#enable-scanning}

1. [Data Security 구성 페이지][2]로 이동하여 {{< ui >}}Snowflake{{< /ui >}} 탭을 클릭합니다. 목록에는 Data Observability에 연결된 Snowflake 계정이 표시됩니다.
1. 스캔할 계정의 행에서 {{< ui >}}Scanning{{< /ui >}} 토글을 켜고 확인합니다.

스캔을 켠 후 몇 분 이내에 [Data Security 탐색기][3]에 결과가 나타납니다.

스캔은 전체 계정에 적용됩니다. 추가 데이터베이스를 스캔하려면 `DATADOG_ROLE` 역할에 읽기 액세스 권한을 부여합니다.

## 설정 검증 {#verify-the-setup}

{{< ui >}}Snowflake{{< /ui >}} 탭에서 계정을 클릭하여 측면 패널을 연 다음 설정 문제를 확인합니다.

| 설정 문제 | 원인 | 해결 방법 |
|---|---|---|
| 표가 0개인 데이터베이스 발견 | `DATADOG_ROLE` 역할은 이러한 데이터베이스의 표를 나열할 수 없습니다. | [Snowflake 통합 설정][1]에 설명된 대로 `DATADOG_ROLE` 역할에 데이터베이스에 대한 읽기 액세스 권한을 부여합니다. |
| Snowflake 기본 표를 찾을 수 없음 | 데이터베이스에 기본 표가 없거나 `DATADOG_ROLE` 역할이 이를 나열할 수 없습니다. Data Security는 기본 표만 스캔합니다. 뷰, 외부 표, 이벤트 표 및 구체화된 뷰는 카탈로그에 표시되지만 스캔되지는 않습니다. | 데이터베이스에 기본 표가 있으면 `DATADOG_ROLE` 역할의 권한을 확인합니다. |

## Data Observability에서 결과 보기 {#view-findings-in-data-observability}

Snowflake 결과는 Data Observability 카탈로그에도 표시됩니다. 데이터베이스, 스키마 또는 표에서 {{< ui >}}Sensitive Data{{< /ui >}} 행은 결과 수, {{< ui >}}No findings{{< /ui >}} 또는 {{< ui >}}Unscanned{{< /ui >}}를 보여줍니다. {{< ui >}}View Explorer{{< /ui >}}를 클릭하여 Data Security에서 결과를 엽니다. 열 목록은 민감한 데이터를 보유한 열을 표시합니다.

## 스캔 비활성화 {#disable-scanning}

1. [Data Security 구성 페이지][2]로 이동하여 {{< ui >}}Snowflake{{< /ui >}} 탭을 클릭합니다.
1. 계정 행에서 {{< ui >}}Scanning{{< /ui >}} 토글을 끄고 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/data_observability/quality_monitoring/data_warehouses/snowflake/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/snowflake
[3]: https://app.datadoghq.com/sensitive-data-scanner/data-security