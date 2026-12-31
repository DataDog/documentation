---
description: 민감한 데이터가 포함된 데이터베이스, 표, 열, 버킷을 찾고 일치하는 규칙을 검토하세요.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: 설명서
  text: Data Security 개요
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: 설명서
  text: Sensitive Data Scanner 라이브러리 규칙
title: Data Security 발견 사항 조사
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

[Data Security 탐색기][1]를 사용하여 Snowflake, PostgreSQL 및 Amazon S3 데이터 저장소 전반에서 민감한 데이터가 어디에 있는지 확인하세요. 계정 수준에서 시작한 다음 데이터베이스, 스키마, 표, 열(또는 버킷 및 파일)로 이동하여 일치하는 규칙을 확인하세요.

## 민감한 데이터가 있는 계정 찾기 {#find-accounts-with-sensitive-data}

기본적으로 탐색기는 마지막 스캔 날짜를 기준으로 계정을 정렬하며 Data Security에서 민감한 데이터를 찾은 계정만 표시합니다. {{< ui >}}Sensitive Data Only{{< /ui >}} 토글을 끄면 민감한 데이터가 없는 계정을 포함하여 스캔된 모든 계정을 볼 수 있습니다.

### 발견 사항 필터링{#filter-findings}

검색창이나 패싯을 사용하여 결과를 필터링하세요. 검색창은 패싯 이름과 값을 자동 완성합니다. 사용 가능한 패싯은 다음과 같습니다.

- 민감한 데이터 범주 및 일치하는 규칙
- 리소스 유형: Snowflake, PostgreSQL 또는 Amazon S3
- 계정 이름

목록에서 직접 필터링하려면 행의 태그나 범주를 클릭하고 해당 값을 포함할지 제외할지 선택하세요.

## 계정 탐색 {#explore-an-account}

계정을 클릭하여 리소스를 검사하세요. 왼쪽 트리는 계정의 데이터베이스, 스키마 및 표(또는 버킷 및 폴더)를 표시하며 민감한 데이터가 포함된 리소스를 강조 표시합니다. 폴더를 클릭하여 목록을 필터링하거나 표 또는 파일을 클릭하여 측면 패널을 여세요.

## 리소스 검토 {#review-a-resource}

표 또는 파일의 측면 패널에는 다음이 표시됩니다.

- 일치하는 규칙 및 해당 설명
- 영향을 받는 열(표의 경우)
- 일치하는 규칙에 따른 심각도
- 영향을 받는 규정 준수 프레임워크
- 일치 항목 수
- 전체 중 스캔된 행 수(예: {{< ui >}}Scanned rows: 100 out of 50,000{{< /ui >}})
- 발견 사항이 처음 감지된 시점

발견 사항을 열 또는 규칙별로 그룹화하고 {{< ui >}}All scanned columns{{< /ui >}} 기능을 켜서 일치 항목이 없는 열을 포함하세요. Snowflake 표의 경우 {{< ui >}}View in Data Observability{{< /ui >}}을 클릭하여 Data Observability 카탈로그에서 표를 여세요.

<div class="alert alert-info">Data Security는 일치하는 값이 아닌 일치 항목이 발생하는 위치를 기록합니다.</div>

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/data-security