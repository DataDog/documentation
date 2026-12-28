---
description: Datadog Data Security를 사용하여 Snowflake, PostgreSQL 및 Amazon S3에 저장된 PII,
  금융 데이터, 비밀 정보와 같은 민감한 데이터를 찾으세요.
disable_toc: false
further_reading:
- link: /security/data_security/setup/
  tag: 설명서
  text: Data Security 설정
- link: /security/data_security/findings/
  tag: 설명서
  text: Data Security 결과 조사
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: 설명서
  text: Sensitive Data Scanner 라이브러리 규칙
title: 데이터 보안
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

Data Security는 Datadog의 Data Security Posture Management (DSPM) 제품입니다. 저장된 데이터 저장소를 스캔하여 개인 식별 정보(PII), 금융 데이터, 비밀 정보와 같은 민감한 데이터를 찾고 해당 데이터가 포함된 데이터베이스, 표, 열 및 버킷을 보여줍니다. GDPR 및 CCPA와 같은 규정의 적용을 받는 개인 데이터를 포함하여 데이터 저장소 간에 복사되는 민감한 데이터를 추적하는 데 사용하세요.

Data Security는 이미 실행 중인 Datadog 서비스를 기반으로 구축됩니다. Snowflake에서 Data Observability를 사용하거나, PostgreSQL에서 Database Monitoring을 사용하거나, AWS에서 Agentless Scanning을 사용하는 경우 Data Security에 필요한 통합이 이미 설정되어 있습니다.

## 지원되는 데이터 저장소 {#supported-data-stores}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **필수 Datadog 서비스** | Snowflake 통합이 포함된 [Data Observability][1] | PostgreSQL의 [Database Monitoring][2] | AWS의 [Agentless Scanning][3] |
| **스캔 실행 위치** | Datadog 호스팅 스캐너 | 사용자 환경의 Datadog Agent | AWS 계정의 Agentless 스캐너 |
| **스캔 단위** | 표 | 표 | 파일 |
| **Setup guide** | [Snowflake][4] | [PostgreSQL][5] | [Amazon S3][6] |

## 작동 방식 {#how-it-works}

Data Security는 [Sensitive Data Scanner 라이브러리 규칙][7]을 사용하여 각 리소스의 샘플을 스캔합니다. 라이브러리 규칙은 PII, 금융 데이터, 네트워크 정보 및 비밀 정보와 같은 범주를 다룹니다.

규칙이 일치하면 Data Security는 결과를 생성합니다. 결과는 규칙을 리소스(Snowflake 및 PostgreSQL의 경우 표, Amazon S3의 경우 파일)에 연결합니다. 각 결과는 일치 위치(예: 열), 일치 항목 수 및 스캔된 행 수를 기록합니다. Data Security는 일치하는 값을 저장하지 않습니다.

### 데이터 처리 {#data-handling}

다음 다이어그램은 각 스캔이 실행되는 위치와 Datadog이 수신하는 데이터를 보여줍니다.

{{< img src="security/data_security/how_data_security_scans.png" alt="세 가지 스캔 경로의 다이어그램 Datadog 호스팅 스캐너가 샘플링된 Snowflake 행을 읽고 메모리에서 스캔합니다. Datadog Agent는 PostgreSQL 행을 스캔하고, Agentless 스캐너는 고객 환경의 Amazon S3 파일을 스캔합니다. 결과만 Data Security로 전송됩니다." style="width:100%;" >}}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **스캔된 데이터의 환경 외부 전송** | 예. Datadog 호스팅 스캐너는 샘플링된 행을 읽고 스캔하는 동안에만 메모리에 보관합니다. Datadog은 일치 메타데이터만 저장합니다. | 아니요. Agent가 고객 환경 내에서 데이터를 스캔하고 일치 메타데이터만 Datadog으로 전송합니다. | 아니요. 스캐너가 AWS 계정의 파일을 읽고 일치 메타데이터만 Datadog으로 전송합니다. |
| **샘플 크기** | 표당 행 샘플 | 표당 행 샘플 | 버킷당 최대 1,000개 파일 |
| **스캔 빈도** | 모든 표를 7일마다 최소 한 번 | 한 번에 몇 개의 표씩 지속적으로 | 각 버킷을 7일마다 최대 한 번 |

Data Security는 샘플을 스캔하므로, 결과가 없는 리소스에 민감한 데이터가 없다고 보장할 수는 없습니다.

## 미리 보기 제한 사항 {#preview-limitations}

미리 보기 기간 동안 Data Security에는 다음과 같은 제한 사항이 있습니다.

- 스캔 시 Sensitive Data Scanner 라이브러리 규칙을 사용합니다. 사용자 지정 규칙은 지원되지 않으며, 스캔 그룹 및 규칙은 읽기 전용입니다.
- Data Security는 민감한 데이터를 탐지하지만 이에 대한 조치는 수행하지 않습니다. 액세스 권한을 수정하거나, 데이터를 마스킹하거나, 값을 가리지 않습니다.
- Data Security는 스캔 기록을 보관하지 않습니다. 이후 스캔에서 리소스 내 민감한 데이터가 더 이상 발견되지 않으면 해당 결과는 사라집니다.
- Snowflake 스캔은 기본 표만 대상으로 합니다. 뷰, 외부 표, 이벤트 표 및 구체화된 뷰는 스캔되지 않습니다.
- Amazon S3 스캔은 CSV, JSON, Parquet, 일반 텍스트, Microsoft Office(DOCX, XLSX, PPTX 등), OpenDocument(ODT 등) 및 ZIP 파일을 지원합니다. 이미지, 바이너리 파일 및 기타 형식은 건너뛰어집니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/data_observability/
[2]: /ko/database_monitoring/setup_postgres/
[3]: /ko/security/cloud_security_management/setup/agentless_scanning/enable/
[4]: /ko/security/data_security/setup/snowflake/
[5]: /ko/security/data_security/setup/postgres/
[6]: /ko/security/data_security/setup/amazon_s3/
[7]: /ko/security/sensitive_data_scanner/scanning_rules/library_rules/