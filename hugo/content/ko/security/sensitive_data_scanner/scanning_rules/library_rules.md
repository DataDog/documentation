---
aliases:
- /ko/sensitive_data_scanner/library_rules/
- /ko/sensitive_data_scanner/scanning_rules/library_rules
description: 로그, APM, RUM 및 클라우드 스토리지 전반에서 이메일 주소, 신용카드 번호, API 키, 자격 증명, IP 주소 및
  기타 민감한 패턴을 탐지하기 위해 Sensitive Data Scanner의 사전 정의된 규칙 라이브러리를 탐색하세요.
further_reading:
- link: /security/sensitive_data_scanner/
  tag: 설명서
  text: Sensitive Data Scanner 설정하기
title: Sensitive Data Scanner 라이브러리 규칙
---
## 개요 {#overview}
Scanning Rule Library는 이메일 주소, 신용카드 번호, API 키, 인증 토큰 등과 같은 일반적인 패턴을 탐지하기 위해 미리 정의된 규칙 모음입니다. 라이브러리 규칙을 생성하면 기본적으로 권장 키워드가 사용됩니다.

이러한 규칙은 Datadog에서도 확인할 수 있습니다.

1. [Sensitive Data Scanner][1]로 이동합니다.
1. 페이지 오른쪽 상단에 있는 {{< ui >}}Scanning Rules Library{{< /ui >}}를 클릭합니다.
1. 다음 단계를 따라 라이브러리의 규칙을 스캔 그룹에 추가합니다.<br />
   1. 추가하려는 규칙을 선택합니다.<br />
   1. {{< ui >}}Add Rules to Scanning Group{{< /ui >}}을 클릭합니다.<br />
   1. [Sensitive Data Scanner 설정][2]의 단계에 따라 설정을 완료합니다.

<div class="alert alert-info">대부분의 라이브러리 규칙은 모든 데이터 소스(로그, APM, RUM, Agent Observability, Observability Pipelines, Secret Scanning 및 클라우드 스토리지)에서 사용할 수 있습니다. <b>Available For</b> 열을 검사하여 각 규칙이 지원하는 데이터 소스를 확인하세요.</div>

{{< multifilter-search resource="sds_rules" >}}

## ID로 라이브러리 규칙 참조 {#reference-library-rules-by-id}

각 라이브러리 규칙에는 라이브러리 규칙 표에 표시되는 **Rule ID**가 있습니다(표준 패턴 ID라고도 함). Datadog은 라이브러리 규칙을 수정하거나 명확하게 하기 위해 이름을 변경할 수 있지만, 규칙 ID는 절대 변경되지 않습니다. Terraform 또는 API로 스캔 규칙을 관리할 때는 이름 변경으로 인해 구성이 중단되지 않도록 이름 대신 규칙 ID로 라이브러리 규칙을 참조합니다.

### Terraform {#terraform}

[`datadog_sensitive_data_scanner_standard_pattern`][3] 데이터 소스에서 `filter` 대신 `standard_pattern_id`을 설정합니다. 이 작업에는 Datadog Terraform 공급자 v4.5.0 이상이 필요합니다.

```terraform
data "datadog_sensitive_data_scanner_standard_pattern" "aws_access_key" {
  # AWS Access Key ID Scanner
  standard_pattern_id = "OfGqX8R9TRqAcorxenl2fQ"
}

resource "datadog_sensitive_data_scanner_rule" "aws_access_key" {
  name                = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.name
  group_id            = datadog_sensitive_data_scanner_group.mygroup.id
  standard_pattern_id = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.id
  
  is_enabled          = true
  tags                = datadog_sensitive_data_scanner_group.mygroup.tags
}
```

### API {#api}

라이브러리 규칙에서 [스캔 규칙을 생성][4]할 때 `relationships.standard_pattern.data.id`에 규칙 ID를 설정합니다. 모든 라이브러리 규칙과 해당 ID를 나열하려면 [List standard patterns][5] 엔드포인트를 사용합니다.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/sensitive-data-scanner/
[2]: /ko/security/sensitive_data_scanner/?#add-scanning-rules
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/data-sources/sensitive_data_scanner_standard_pattern
[4]: /ko/api/latest/sensitive-data-scanner/#create-scanning-rule
[5]: /ko/api/latest/sensitive-data-scanner/#list-standard-patterns