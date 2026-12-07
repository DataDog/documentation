---
aliases:
- /ko/security/cspm/custom_rules
- /ko/security/misconfigurations/custom_rules
cascade:
  algolia:
    rank: 30
    subcategory: Cloud Security Posture Management
further_reading:
- link: security/cloud_security_management/guide/writing_rego_rules
  tag: 가이드
  text: 나만의 Rego 규칙 작성 시작
- link: security/default_rules
  tag: 설명서
  text: 기본 Cloud Security Misconfigurations 클라우드 구성 규정 준수 규칙 살펴보기
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: 설명서
  text: 프레임워크 및 업계 벤치마크에 대해 알아보기
is_beta: true
title: 사용자 지정 규칙 생성
---
## 개요 {#overview}

보안 태세를 평가하기 위해 환경에 적용되는 규칙을 확장하려면 규정 준수 규칙을 복제하고 복사본을 편집하거나 처음부터 직접 규칙을 생성할 수 있습니다.
사용자 지정 규칙에 사용할 수 있는 리소스 유형 목록을 보려면 [클라우드 리소스 스키마][6]를 참조하세요.

## 규칙 복제 {#cloning-rules}

규칙을 복제하려면 다음 단계를 따르세요.

1. 다음 중 하나를 수행하여 복사하려는 규칙을 찾습니다.
   - [Misconfigurations Rules][1] 페이지로 이동합니다. 복사하려는 규칙을 선택하여 세부 정보 페이지를 엽니다.
   - [잘못된 구성 탐색기][2]로 이동합니다. 잘못된 구성을 선택하여 세부 정보를 연 다음 {{< ui >}}Edit Rule{{< /ui >}}을 선택합니다.
2. 새 규칙을 원하는 대로 변경합니다.
3. 세부 정보 페이지 하단으로 스크롤하고 {{< ui >}}Clone Rule{{< /ui >}}을 클릭합니다.

## 규칙 생성 {#creating-rules}

처음부터 규칙을 생성하려면 다음 단계를 따르세요.

1. [Misconfigurations Rules][1] 페이지로 이동합니다.
2. 오른쪽 상단의 {{< ui >}}New Rule{{< /ui >}}을 클릭합니다.
3. 규칙 유형으로 {{< ui >}}Cloud Configuration{{< /ui >}}을 선택합니다.
4. 규칙을 작성할 클라우드 리소스 유형을 지정합니다.
5. 코드형 정책 언어인 [Rego][3]를 사용하여 규칙 논리를 처음부터 작성하거나 Datadog 템플릿을 사용하여 작성합니다. 자세한 내용은 [Rego를 사용하여 사용자 지정 규칙 작성][4]을 참조하세요. 리소스를 'pass', 'fail' 또는 'skip'으로 표시할 수 있습니다. 리소스를 표시하지 않으면 'skip'으로 해석됩니다.

   {{< img src="security/cspm/custom_rules/custom_rules_first_half.png" alt="사용자 지정 규칙 단계" width="100%">}}

6. 잘못된 구성에서 특정 리소스를 포함하거나 제거하는 쿼리를 지정하여 정상 활동을 제외합니다.
7. 리소스를 선택하고 {{< ui >}}Test Rule{{< /ui >}}을 클릭하여 규칙 논리를 검증합니다. 통과하거나 실패한 리소스와 해당하는 리소스 태그를 확인합니다.
8. 규칙의 심각도(`Critical`, `High`, `Medium`, `Low` 또는 `Info`)를 지정합니다.
9. {{< ui >}}Say what's happening{{< /ui >}}에서 발견 결과를 조사하고 수정하기 위한 설명과 지침을 작성합니다.
10. 결과로 생성되는 잘못된 구성에 적용할 태그를 지정합니다. 자세한 내용은 [잘못된 구성에 태그 지정](#tagging-misconfigurations)을 참조하세요.
11. {{< ui >}}Save Rule{{< /ui >}}을 클릭합니다.

    {{< img src="security/cspm/custom_rules/custom_rules_second_half.png" alt="사용자 지정 규칙 단계" width="100%">}}

## 발견 결과 설명 서식 지정 {#formatting-the-finding-description}

{{< ui >}}Say what's happening{{< /ui >}}에 입력하는 텍스트는 발견 결과 사이드 패널에 표시됩니다. 다음 섹션 헤더를 사용하여 Markdown으로 텍스트를 작성하면 각 섹션이 발견 결과의 전용 영역에 표시됩니다.

| 헤더        | 발견 결과에 표시되는 위치 |
|---------------|---------------------------------|
| `Description` | **What Happened**               |
| `Remediation` | **Remediation** 섹션         |

예를 들면 다음과 같습니다.

```markdown
## Description
Explain what the misconfiguration is.

## Remediation
Describe how to remediate it.
```

다음에 유의하세요.

- 모든 섹션은 선택 사항이며 순서에 상관없이 표시될 수 있습니다. 일반적인 메시지는 `## Description` 및 `## Remediation`만 사용합니다.
- `## Rationale` 섹션도 포함할 수 있습니다. 해당 콘텐츠는 **What Happened** 내에서 설명 뒤에 표시됩니다.
- 각 섹션에 레벨 2(`##`) 헤더를 사용하세요. 더 깊은 헤더(예: `###`)는 새 섹션이 아닌 섹션 내의 하위 항목으로 처리됩니다.
- 헤더 일치는 대소문자를 구분하지 않지만 섹션 이름은 정확히 일치해야 합니다(예: `Fix`가 아닌 `Remediation`).
- 각 섹션에 콘텐츠를 제공하세요. 헤더 바로 뒤에 다른 헤더가 오면 예상대로 렌더링되지 않을 수 있습니다.
- 이러한 헤더가 없으면 전체 메시지가 설명으로 표시됩니다.

이 서식은 [`datadog_cloud_configuration_rule`][7] Terraform 리소스로 생성된 규칙에도 적용되며, 동일한 콘텐츠가 리소스의 `message` 속성을 통해 설정됩니다.

## 잘못된 구성에 태그 지정 {#tagging-misconfigurations}

Cloud Security Misconfigurations 규정 준수 규칙을 생성, 복제 또는 수정할 때 잘못된 구성에 적용할 태그를 지정하여 해당 태그로 잘못된 구성을 그룹화, 필터링 및 검색할 수 있습니다. 규칙을 복제하면 일부 태그는 새 규칙으로 전달되지만 나머지 태그는 전달되지 않습니다(아래 표 참조).

거의 모든 키-값을 태그로 할당할 수 있습니다. 다음 표에서는 일반적인 보안 시나리오에서 유용한 태그를 보여줍니다.

| 키              | 유효한 값                                                                                                             | 설명                                                                                                                                          |
|------------------|--------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `scored`         | `true`, `false`                                                                                                          | 조직의 전반적인 보안 태세 점수를 계산할 때 규칙을 포함할지 여부를 나타냅니다. 복제된 규칙에 자동으로 추가됩니다.                    |
| `security`       | `compliance`                                                                                                             | [Security Signals 페이지][5]에서 잘못된 구성을 분류합니다. 제거할 수 없습니다.                                                                   |
| `requirement`    | 문자열                                                                                                                   | 사용자 지정 규칙에 허용되지 않습니다. 규정 준수 프레임워크와 관련된 요구 사항을 나타냅니다. 규정 준수 프레임워크의 일부가 아닌 규칙에는 이를 추가하지 마세요. |
| `cloud_provider` | `aws`, `gcp`, `azure`                                                                                                    | 제거할 수 없습니다. 리소스 유형에 따라 자동으로 설정됩니다.                                                                                      |
| `control`        | 문자열                                                                                                                   | 사용자 지정 규칙에 허용되지 않습니다. 규정 준수 프레임워크와 관련된 통제를 나타냅니다. 규정 준수 프레임워크의 일부가 아닌 규칙에는 이를 추가하지 마세요.     |
| `source`         | 클라우드 공급자가 제공하며 [잘못된 구성 탐색기의 소스 패싯][2]에 나열되는 정의된 세트의 문자열입니다. | 제거할 수 없습니다. 복제된 규칙에 자동으로 추가됩니다. 클라우드 공급자별 규칙 그룹화를 지원합니다.                                                |
| `framework`      | 문자열                                                                                                                   | 사용자 지정 규칙에 허용되지 않습니다. 규칙이 속한 규정 준수 프레임워크를 나타냅니다. 복제된 규칙에 자동으로 추가되지 않습니다.                       |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/compliance/rules
[2]: https://app.datadoghq.com/security/compliance
[3]: https://www.openpolicyagent.org/docs/latest/
[4]: /ko/security/cloud_security_management/guide/writing_rego_rules/
[5]: https://app.datadoghq.com/security/
[6]: /ko/infrastructure/resource_catalog/schema/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/cloud_configuration_rule