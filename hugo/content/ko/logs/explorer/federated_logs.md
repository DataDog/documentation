---
description: Datadog으로 수집하지 않고도 Log Explorer에서 자체 데이터 플랫폼에 저장된 로그를 검색할 수 있습니다.
further_reading:
- link: /logs/log_configuration/external_sources/
  tag: 설명서
  text: 외부 소스 연결
- link: /logs/explorer/archive_search/
  tag: 설명서
  text: Archive Search를 사용한 아카이브의 로그 검색
title: Federated Logs
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Federated Logs는 미리 보기 상태입니다. 지금 바로 이 양식을 사용하여 요청을 제출하세요.
{{< /callout >}}

## Overview {#overview}

Federated Logs를 사용하면 Datadog으로 수집하지 않고도 [Log Explorer][1]에서 Databricks와 같은 자체 데이터 플랫폼에 저장된 로그를 검색할 수 있습니다. Datadog은 Log Explorer 쿼리를 소스의 쿼리 언어로 변환하여 사용자의 표에 대해 실행합니다. 데이터는 데이터 플랫폼에 그대로 유지됩니다.

Federated Logs를 사용하여 규정 준수나 분석을 위해 보관 중인 로그와 같이 데이터 플랫폼에 유지하는 로그를 조사하세요.

외부 소스를 사용하면 다음을 수행할 수 있습니다.

- [Log Explorer 검색 구문][2]을 사용하여 로그를 검색하고 필터링할 수 있습니다.
- 목록 보기와 상태별로 그룹화된 타임라인 히스토그램에서 결과를 확인할 수 있습니다.
- 측면 패널에서 로그를 열고 해당 링크를 공유할 수 있습니다.
- 열을 추가하거나 제거하고 결과를 CSV로 내보낼 수 있습니다.

## 전제 조건 {#prerequisites}

- Federated Logs 미리 보기에 대한 액세스 권한 액세스를 요청하려면 [미리 보기 양식][3]을 작성합니다.
- 최소 하나의 외부 소스 [외부 소스][4]를 참조하세요.
- Log Explorer에서 외부 소스를 검색할 수 있게 해주는 Logs Federated Query Read (`logs_federated_query_read`) 권한 자세한 내용은 [역할 기반 액세스 제어][5]를 참조하세요.

## 연합 로그 검색 {#search-federated-logs}

1. [Log Explorer][1]로 이동합니다.
2. 검색창 옆에 있으며 기본값이 {{< ui >}}Indexes{{< /ui >}}인 데이터 소스 드롭다운을 클릭합니다.
3. {{< ui >}}External Sources{{< /ui >}}에서 소스 유형을 선택한 다음 외부 소스를 선택합니다.
4. 시간 범위를 선택하고 `service:web status:error`과 같은 쿼리를 입력합니다.

## 검색 구문 {#search-syntax}

Federated Logs는 [Log Explorer 검색 구문][2]을 사용합니다. 쿼리의 각 용어는 표의 열을 검색합니다.

`service:web`
: [스키마 매핑][6]에서 Datadog 필드에 매핑된 열을 검색합니다. `host`, `service`, `source`, `status`, `message` 및 `_id`에 적용됩니다.

`@http_status_code:500`
: 해당 이름의 최상위 열을 검색합니다. 열을 매핑할 필요는 없습니다.

`env:prod`
: 스키마 매핑에서 Tags 필드로 선택한 태그 열에서 `env:prod` 값을 검색합니다. Tags 필드를 매핑하지 않은 경우, Datadog은 `tags`이라는 이름의 열을 검색합니다. 표에 `tags` 열이 없으면 쿼리에서 오류가 반환됩니다.

표의 열을 검색하려면 열 이름 앞에 `@`를 붙입니다. `@`이 없는 `key:value` 용어는 태그 열을 검색합니다.

## 제한 사항 {#limitations}

- 전체 텍스트 검색, CIDR 쿼리, 중첩된 JSON 또는 STRUCT 필드에 대한 필터는 지원되지 않습니다.
- 태그에 대한 와일드카드 및 범위는 지원되지 않습니다.
- Datadog 필드에 매핑되지 않은 열은 측면 패널에 속성으로 표시되지 않습니다.
- 그룹화 및 시계열과 같은 분석 뷰는 사용할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /ko/logs/explorer/search_syntax/
[3]: https://www.datadoghq.com/product-preview/federated-search/
[4]: /ko/logs/log_configuration/external_sources/
[5]: /ko/account_management/rbac/
[6]: /ko/logs/log_configuration/external_sources/#schema-mapping