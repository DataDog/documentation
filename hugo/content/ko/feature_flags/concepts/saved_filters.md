---
description: 저장된 필터를 사용하여 재사용 가능한 타겟팅 규칙 및 목록을 만들고 이를 여러 기능 플래그에 적용하는 방법을 알아보세요.
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: 설명서
  text: 타겟팅 규칙 및 필터
- link: /feature_flags/concepts/traffic_splitting
  tag: 설명서
  text: 트래픽 분할 및 무작위화
- link: /feature_flags/concepts/environments
  tag: 설명서
  text: 환경
title: 저장된 필터
---
## 개요 {#overview}

**저장된 필터**는 한 번 정의하고 여러 기능 플래그의 타겟팅 규칙에 적용할 수 있는 재사용 가능한 타겟팅 조건 세트입니다. 각 플래그에 동일한 조건을 다시 만드는 대신 한 곳에서 로직을 유지 관리하고 필요할 때마다 참조합니다.

저장된 필터를 업데이트하면 변경 사항이 이를 사용하는 모든 플래그에 전파됩니다. 이로 인해 저장된 필터는 내부 사용자 목록, 베타 계정 세트 또는 지역별 롤아웃 대상과 같이 시간이 지남에 따라 변경되거나 팀 간에 공유될 것으로 예상되는 타겟팅 로직에 유용합니다.

## 저장된 필터 유형 {#saved-filter-types}

Datadog에서 지원하는 저장된 필터 유형:

| 유형 | 설명 |
|------|-------------|
| **Saved Rule** | 하나 이상의 조건을 `AND` 또는 `OR` 로직으로 결합하여 만든 재사용 가능한 타겟팅 규칙입니다. `country` **is one of** `US`, `CA` **and** `tier` **equals** `premium`와 같은 다중 속성 타겟팅에 사용하세요. |
| **Saved List** | 단일 속성의 재사용 가능한 값 목록으로, **is one of** 또는 **is not one of**로 평가됩니다. 사용자 ID 또는 이메일 주소 목록과 같은 멤버십 스타일 타겟팅에 사용하세요. CSV 파일에서 값을 가져올 수 있습니다. |

저장된 필터는 속성 조건만 포함하며 중첩하거나 다른 저장된 필터를 참조할 수 없습니다.

{{< img src="feature_flags/saved_filters/saved-filters-list.png" alt="Feature Flags 설정의 Saved Filters 목록 페이지" style="width:100%;" >}}

## 저장된 필터 만들기 {#create-a-saved-filter}

1. **Feature Flags**에서 **Settings > Saved Filters**로 이동한 다음 **New Saved Filter**를 클릭합니다.
2. **Name**과 선택 사항인 **Description**을 입력합니다.
3. **Filter type**을 선택합니다.
   - **Saved Rule**: 규칙 편집기에서 조건을 작성합니다. 각 조건에는 SDK의 [평가 컨텍스트][1]에 있는 속성, 연산자, 하나 이상의 값이 사용됩니다.
   - **Saved List**: 속성과 해당 값을 입력합니다. 값을 직접 입력하거나 CSV 파일에서 가져올 수 있습니다.
4. **Save**를 클릭합니다.

{{< img src="feature_flags/saved_filters/create-saved-filter.png" alt="필터 유형 토글과 규칙 편집기가 표시된 New Saved Filter 모달" style="width:60%;" >}}

저장된 필터는 조직의 모든 플래그에 적용할 수 있습니다.

## 타겟팅 규칙에서 저장된 필터 재사용 {#reuse-a-saved-filter-in-a-targeting-rule}

저장된 필터를 만든 후 플래그의 타겟팅 규칙을 구성할 때 해당 필터를 참조합니다.

1. **Feature Flags**로 이동하여 플래그를 선택합니다.
2. 규칙을 수정할 환경을 선택합니다.
3. 타겟팅 규칙을 추가하거나 편집한 다음 **Add > Add Saved Filter**를 클릭합니다.
4. 적용할 저장된 필터를 선택합니다.

{{< img src="feature_flags/saved_filters/add-saved-filter-to-rule-2.png" alt="Add Saved Filter 옵션이 표시된 타겟팅 규칙의 Add 메뉴" style="width:75%;" >}}

저장된 필터를 동일한 규칙 내의 다른 조건과 결합할 수 있습니다. 타겟팅 규칙이 평가되는 방식에 대한 자세한 내용은 [타겟팅 규칙 및 필터][2]를 참조하세요.

## 저장된 필터 편집 및 변경 사항 적용 {#edit-a-saved-filter-and-apply-changes}

저장된 필터를 편집하려면 **Settings > Saved Filters**에서 해당 필터를 열고 이름, 설명 또는 조건을 업데이트합니다.

필터의 조건을 변경하고 저장하면, 해당 필터를 사용하는 모든 활성화된 플래그에 업데이트가 적용됩니다. 해당 플래그는 즉시 업데이트된 로직에 따라 평가를 시작합니다. 영향을 받는 플래그를 확인하려면 저장하기 전에 필터 패널의 **Flags** 목록을 검토하세요.

{{< img src="feature_flags/saved_filters/saved-filter-panel.png" alt="조건과 해당 필터를 사용하는 플래그 목록이 표시된 저장된 필터 측면 패널" style="width:85%;" >}}

<div class="alert alert-info">
단 한 번의 편집으로 여러 플래그의 타겟팅 동작을 동시에 변경할 수 있습니다.
</div>

## 권한 및 승인 {#permissions-and-approvals}

저장된 필터를 편집하려면 기능 플래그 쓰기 권한이 필요합니다. 필터를 사용하는 플래그의 거버넌스 설정으로 인해 일부 변경이 차단될 수 있습니다.

- **다운스트림 플래그 및 환경에 대한 권한 제한**: 저장된 필터의 조건을 편집하려면 보관된 플래그를 포함하여 해당 필터를 사용하는 모든 플래그에 대한 Editor 권한이 필요합니다. 또한 해당 플래그가 필터를 사용하는 모든 환경에 대한 Editor 권한이 필요합니다. 자세한 내용은 [환경 권한][3]을 참조하세요.
- **다운스트림 플래그에 대한 변경 승인**: 저장된 필터가 변경 시 승인이 필요한 플래그에 의해 사용되는 경우, 해당 요구 사항이 충족될 때까지 필터 편집이 차단됩니다. 이는 업스트림 필터 변경이 해당 필터에 의존하는 플래그의 승인을 우회하는 것을 방지하는 데 도움이 됩니다.

## 저장된 필터 보관{#archive-a-saved-filter}

저장된 필터가 더 이상 필요하지 않으면 해당 패널에서 보관하세요. 보관된 필터의 특징:

- 기본 Saved Filters 목록에서 숨겨집니다.
- 더 이상 편집할 수 없습니다.
- 추가 플래그에 할당할 수 없습니다.

이미 해당 필터를 사용하는 플래그는 계속 작동합니다. 언제든지 필터 보관을 해제하여 편집하거나 재사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/targeting_rules/#filters-and-evaluation-context
[2]: /ko/feature_flags/concepts/targeting_rules/
[3]: /ko/feature_flags/concepts/permissions/#environment-permissions