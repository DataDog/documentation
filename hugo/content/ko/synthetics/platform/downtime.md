---
description: 계획된 유지 관리 기간 동안 Synthetic 테스트 실행을 일시 중지하여 가용성 메트릭을 정확하게 유지하고 불필요한 테스트
  실행을 줄이세요.
further_reading:
- link: /synthetics/platform/settings/
  tag: Documentation
  text: Synthetic Monitoring 설정
- link: /synthetics/browser_tests/
  tag: Documentation
  text: 브라우저 테스트 설정하기
- link: /synthetics/api_tests/
  tag: Documentation
  text: API 테스트 설정하기
- link: /synthetics/test_suites/
  tag: Documentation
  text: 테스트 모음
- link: /api/latest/synthetics/#list-synthetics-downtimes
  tag: API
  text: Synthetics 가동 중지 API
title: 예정된 가동 중지
---
## Overview {#overview}

Synthetic Monitoring 예약된 가동 중지를 사용하면 계획된 유지 관리 기간 동안 Synthetic 테스트 실행을 일시 중지할 수 있습니다. 알림을 음소거하지만 테스트가 계속 실행되도록 허용하는 [모니터용 가동 중지 기능][1]과 달리, Synthetic Monitoring 예약된 가동 중지는 테스트 실행을 완전히 중지합니다. 이렇게 하면 가용성 및 성능 메트릭을 정확하게 유지하고 예상되는 중단 기간 동안 불필요한 테스트 실행 및 관련 비용을 방지할 수 있습니다.

**참고**: 이 페이지의 모든 가동 중지 참조는 Synthetic Monitoring에만 적용됩니다. 모니터 수준의 가동 중지 동작은 [가동 중지][1]를 참조하세요.

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="왼쪽에 구성된 가동 중지 목록이 표시되고 오른쪽에 예약된 시간 슬롯의 월별 달력 보기가 표시된 Synthetic Monitoring Settings의 Downtimes 페이지" style="width:100%;" >}}

Synthetic Monitoring 예약된 가동 중지를 통해 다음을 수행할 수 있습니다.

- 배포, 인프라 업데이트 또는 타사 중단 중에 테스트를 일시 중지합니다.
- 계획된 유지 관리로 인해 가용성 및 성능 메트릭이 왜곡되는 것을 방지합니다.
- 알려진 가동 중지 기간 동안 테스트 실행을 중지하여 비용을 절감합니다.
- 개별 테스트, 여러 테스트 또는 테스트 제품군에 가동 중지를 일괄 적용합니다.
- 가동 중지 기간이 끝나면 테스트를 자동으로 재개합니다.

## 가동 중지 생성 {#create-a-downtime}

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2]로 이동하여 왼쪽 사이드바에서 {{< ui >}}Downtimes{{< /ui >}}를 클릭합니다.
2. {{< ui >}}\+ New Downtime{{< /ui >}}를 클릭합니다.
3. 가동 중지 이름을 입력합니다.
4. 반복 또는 다중 기간 일정을 지원하도록 하나 이상의 시간 슬롯을 정의합니다.
5. 가동 중지가 적용될 Synthetic 테스트를 선택합니다.
6. 선택적으로 태그, 환경 또는 팀 메타데이터를 할당합니다.
7. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

가동 중지는 활성화 또는 비활성화 상태로 저장할 수 있으며 언제든지 수정할 수 있습니다.

## 가동 중지 관리 {#manage-downtimes}

{{< ui >}}Downtimes{{< /ui >}} 페이지는 구성된 모든 가동 중지의 목록 및 달력 보기를 제공합니다. 달력을 사용하여 예약된 시간 슬롯이 한 달 동안 어떻게 분산되어 있는지 확인하세요.

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="왼쪽에 구성된 가동 중지 목록이 표시되고 오른쪽에 예약된 시간 슬롯의 월별 달력 보기가 표시된 Synthetic Monitoring Settings의 Downtimes 페이지" style="width:90%;" >}}

페이지 상단의 필터를 사용하여 특정 가동 중지를 찾으세요.

- {{< ui >}}Tag{{< /ui >}}: 연결된 태그로 필터링합니다.
- {{< ui >}}Environment{{< /ui >}}: 환경별로 필터링합니다.
- {{< ui >}}Team{{< /ui >}}: 팀별로 필터링합니다.
- {{< ui >}}Status{{< /ui >}}: 활성화 또는 비활성화 상태별로 필터링합니다.

가동 중지를 삭제하지 않고 수정하거나 비활성화하려면 가동 중지 행 옆의 점 3개 메뉴를 클릭합니다.

## 테스트에 가동 중지 적용 {#apply-downtime-to-tests}

### 테스트 생성 중 {#during-test-creation}

새 Synthetic 테스트를 생성할 때 테스트 구성 양식에서 기존 가동 중지를 연결할 수 있습니다.

1. 테스트 생성 양식에서 {{< ui >}}Downtimes{{< /ui >}} 섹션으로 이동합니다.
2. {{< ui >}}Select downtimes{{< /ui >}}를 클릭하고 기존 가동 중지를 선택합니다.

테스트는 가동 중지의 예약된 시간 슬롯 동안 자동으로 일시 중지됩니다.

**참고**: 테스트 생성 양식에서는 가동 중지를 생성할 수 없습니다. 생성하려면 [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Downtimes{{< /ui >}}][2]로 이동합니다.

{{< img src="synthetics/settings/add_downtime_to_test_2.png" alt="테스트 생성 양식의 Downtimes 섹션으로, 사용 가능한 가동 중지가 나열된 Select downtimes 드롭다운이 펼쳐져 있고 Manage downtimes 링크가 표시되어 있습니다." style="width:90%;" >}}

### Tests 또는 Test Suites 페이지에서의 적용 {#from-the-tests-or-test-suites-page}

기존 가동 중지를 여러 테스트 또는 테스트 제품군에 한 번에 적용하려면 다음 단계를 따릅니다.

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}}][3]로 이동합니다.
2. 확인란을 사용하여 하나 이상의 테스트 또는 테스트 제품군을 선택합니다.
3. 대량 작업 표시줄에서 {{< ui >}}Add to Downtime{{< /ui >}}을 클릭합니다.
4. 목록에서 기존 가동 중지를 선택합니다.

{{< img src="synthetics/settings/bulk_add_downtimes.png" alt="두 개의 테스트가 선택되어 있고 대량 작업 표시줄에서 Add to Downtime 버튼이 강조 표시된 Synthetic Monitoring Tests 페이지" style="width:90%;" >}}

## Permissions {#permissions}

<!-- vale Datadog.words_case_sensitive = NO -->

가동 중지에는 Synthetic 테스트 및 기본 설정과 별도로 자체 권한이 있습니다.

- **Synthetics Downtime Read** (`synthetics_downtime_read`): 가동 중지를 조회합니다.
- **Synthetics Downtime Write** (`synthetics_downtime_write`): 가동 중지를 생성, 편집 및 삭제합니다.

[Datadog 관리 역할][5]에는 다음 가동 중지 권한이 포함되어 있습니다.

| 역할 | Synthetics Downtime Read | Synthetics Downtime Write |
|------|--------------------------|---------------------------|
| Datadog Admin Role | {{< X >}} | {{< X >}} |
| Datadog Standard Role | {{< X >}} | {{< X >}} |
| Datadog Read Only Role | {{< X >}} | |

[사용자 지정 역할][6]을 사용하는 경우, 가동 중지에 대한 액세스 권한이 필요한 역할에 **Synthetics Downtime Read** 및 **Synthetics Downtime Write**를 추가하세요.

**Synthetics Downtime Read** 권한은 가동 중지를 관리하는 Synthetic Monitoring {{< ui >}}Settings{{< /ui >}} 페이지에 대한 액세스 권한도 부여합니다.

<div class="alert alert-warning">2027-01-31부터는 <strong>Synthetics Downtime Read</strong> 및 <strong>Synthetics Downtime Write</strong> 권한만 가동 중지에 대한 액세스 권한을 부여합니다. 그때까지는 <strong>Synthetics Read</strong> 및 <strong>Synthetics Write</strong> 권한으로도 액세스할 수 있습니다. 조직에서 사용자 지정 역할을 사용하는 경우, 2027-01-31 이전에 가동 중지 권한을 추가하여 가동 중지에 대한 액세스 권한을 유지하세요.</div>

<!-- vale Datadog.words_case_sensitive = YES -->

### 액세스 제한 {#restrict-access}

[세분화된 액세스 제어][7]를 사용하여 역할, 팀 또는 개별 사용자를 기반으로 가동 중지를 보거나 편집할 수 있는 사용자를 제한하세요. 가동 중지는 두 가지 액세스 수준을 지원합니다.

- {{< ui >}}Viewer{{< /ui >}}: 가동 중지를 보고 편집할 수 있는 테스트에 해당 가동 중지를 추가합니다.
- {{< ui >}}Editor{{< /ui >}}: 가동 중지를 편집 또는 삭제하고, 가동 중지에 테스트를 추가하거나 가동 중지에서 테스트를 제거합니다. 이러한 작업에는 가동 중지와 연결된 모든 테스트에 대한 {{< ui >}}Editor{{< /ui >}} 액세스 권한도 필요합니다.

{{< ui >}}Viewer{{< /ui >}} 액세스 권한이 없는 가동 중지는 숨겨집니다.

가동 중지에 대한 액세스를 제한하려면 다음 단계를 따릅니다.

1. 가동 중지 양식의 권한 섹션을 엽니다.
2. {{< ui >}}Edit Access{{< /ui >}}를 클릭합니다.
  {{< img src="synthetics/settings/grace_2.png" alt="Unrestricted access가 표시되고 Everyone in my org has full access라는 설명과 Edit Access 버튼이 있는 양식의 Permissions 섹션" style="width:100%;" >}}
3. {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
4. 팀, 역할 또는 사용자를 선택합니다.
5. {{< ui >}}Add{{< /ui >}}를 클릭합니다.
6. 각 항목에 연결하려는 액세스 수준을 선택합니다.
7. {{< ui >}}Done{{< /ui >}}을 클릭합니다.

### 각 작업에 필요한 액세스 권한 {#access-required-for-each-action}

가동 중지와 테스트는 각각 고유한 액세스 설정을 가집니다. 다음 표에는 위의 RBAC 권한 외에 각 작업에 필요한 액세스 권한이 나열되어 있습니다.

| 작업 | 가동 중지 액세스 | 테스트 액세스 |
|--------|-----------------|-------------|
| 가동 중지 보기 | 뷰어 | 없음 |
| 테스트가 포함된 가동 중지 생성 | 없음(`synthetics_downtime_write` 필요) | 선택한 각 테스트에 대한 편집자 |
| 가동 중지 편집 또는 삭제 | 편집자 | 연결된 모든 테스트에 대한 편집자 |
| 가동 중지 양식에서 테스트 추가 | 편집자 | 추가하는 테스트 및 연결된 모든 테스트에 대한 편집자 |
| 가동 중지 양식에서 테스트 제거 | 편집자 | 연결된 모든 테스트에 대한 편집자 |
| 테스트 양식에서 가동 중지 추가 | 뷰어 | 편집자 |
| 테스트 양식에서 가동 중지 제거 | 없음 | 편집자 |

테스트에 가동 중지를 추가할 때 해당 가동 중지와 이미 연결된 다른 테스트에 대한 액세스 권한은 필요하지 않습니다.

**참고**: 가동 중지를 편집하면 연결된 테스트가 실행되는 시점이 변경됩니다. 연결된 테스트 중 하나를 편집할 수 없는 경우, 가동 중지를 편집하거나 삭제할 수 없습니다. 해당 테스트에 대한 {{< ui >}}Editor{{< /ui >}} 액세스 권한이 있는 사용자에게 가동 중지에서 테스트를 제거해 달라고 요청한 다음 변경하세요.

## Best practices {#best-practices}

- 일관된 태그 지정을 사용하여 테스트 그룹 전체에 가동 중지를 쉽게 적용하세요.
- 여러 가동 중지가 구성된 달력을 볼 때는 화면이 복잡해지지 않도록 특정 가동 중지로 필터링하세요.
- 복잡한 반복 패턴의 경우 요구 사항을 동일한 가동 중지 내의 여러 시간 슬롯으로 나누세요.

## 프로그래밍 방식으로 가동 중지 관리 {#manage-downtimes-programmatically}

[Synthetics API][4]를 통해 Synthetic Monitoring 가동 중지를 생성, 업데이트, 나열 및 삭제할 수 있습니다. API를 사용하여 배포 파이프라인이나 자동화 스크립트에 가동 중지 관리를 통합하세요.

가동 중지에 대한 액세스를 프로그래밍 방식으로 관리하려면 `synthetics-downtime` 리소스 유형과 함께 [Restriction Policies API][8]를 사용하세요.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/downtimes/
[2]: https://app.datadoghq.com/synthetics/settings/downtimes
[3]: https://app.datadoghq.com/synthetics/tests
[4]: /ko/api/latest/synthetics/#list-synthetics-downtimes
[5]: /ko/account_management/rbac/#datadog-default-roles
[6]: /ko/account_management/rbac/#custom-roles
[7]: /ko/account_management/rbac/granular_access/
[8]: /ko/api/latest/restriction-policies/