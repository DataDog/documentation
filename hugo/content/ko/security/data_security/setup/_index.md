---
description: Snowflake, PostgreSQL 및 Amazon S3 데이터 저장소에서 Data Security 스캔을 활성화하세요.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: 설명서
  text: Data Security 개요
- link: /security/data_security/findings/
  tag: 설명서
  text: Data Security 결과 조사
title: Data Security 설정
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

Data Security는 다른 Datadog 서비스가 이미 모니터링 중인 데이터 저장소를 스캔합니다. 데이터 저장소에서 스캔을 활성화하기 전에 해당 데이터 저장소에 필요한 서비스를 설정하세요.

| 데이터 저장소 | 필수 Datadog 서비스 | 설정 가이드 |
|---|---|---|
| Snowflake | Snowflake 통합을 통한 Data Observability | [Snowflake용 Data Security 설정][1] |
| PostgreSQL | Datadog Agent 7.86.0 이상을 사용한 Database Monitoring | [PostgreSQL용 Data Security 설정][2] |
| Amazon S3 | AWS 계정의 스캐너를 사용하는 AWS의 Agentless Scanning | [Amazon S3용 Data Security 설정][3] |

## 전제 조건 {#prerequisites}

- 사용자의 Datadog 역할에 필요한 [권한][6]이 있습니다.

| 작업 | 권한 |
|---|---|
| 결과 및 구성 페이지 보기 | Data Scanner Read |
| Snowflake 계정 또는 PostgreSQL 호스트에 대한 스캔 켜기 또는 끄기 | Integrations Manage |
| AWS 계정 추가 또는 편집 | Data Scanner Write |

## 구성 페이지 {#configuration-page}

[Data Security 구성 페이지][5]에서 스캔을 관리하세요. 이 페이지에는 데이터 저장소마다 {{< ui >}}Snowflake{{< /ui >}}, {{< ui >}}Postgres{{< /ui >}}, {{< ui >}}AWS{{< /ui >}} 탭이 하나씩 있습니다.

{{< ui >}}Snowflake{{< /ui >}} 및 {{< ui >}}Postgres{{< /ui >}} 탭의 각 행은 Snowflake 계정 또는 PostgreSQL 호스트이며, 다음 열이 포함되어 있습니다.

- {{< ui >}}Findings{{< /ui >}}: 계정 또는 호스트의 결과 수입니다.
- {{< ui >}}Issues{{< /ui >}}: 누락된 권한과 같이 전체 스캔을 방해하는 설정 문제의 수입니다.
- {{< ui >}}Last scanned{{< /ui >}}: Data Security가 계정 또는 호스트를 마지막으로 스캔한 시점입니다.
- {{< ui >}}Scanning{{< /ui >}}: 계정 또는 호스트에 대한 스캔을 활성화하거나 비활성화하는 토글입니다.

행을 클릭하여 측면 패널을 엽니다. 측면 패널에는 각 데이터베이스에 대한 결과와 해결해야 할 설정 문제가 나열됩니다.

### 스캔 그룹 {#scanning-groups}

[Data Security 구성 페이지][5]에서 {{< ui >}}Scanning Groups{{< /ui >}} 섹션은 읽기 전용입니다. Data Security는 각 스캔 그룹에 모든 [라이브러리 규칙][7]을 적용합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/data_security/setup/snowflake/
[2]: /ko/security/data_security/setup/postgres/
[3]: /ko/security/data_security/setup/amazon_s3/
[4]: https://www.datadoghq.com/product-preview/dspm/
[5]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security
[6]: /ko/account_management/rbac/permissions/
[7]: /ko/security/sensitive_data_scanner/scanning_rules/library_rules/