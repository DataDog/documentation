---
description: 재사용 가능한 타겟팅 규칙 및 목록을 저장된 필터로 생성하고 여러 기능 플래그에 적용하는 방법을 알아보세요.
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

**저장된 필터**는 한 번 정의하고 여러 기능 플래그의 타겟팅 규칙에 적용할 수 있는 재사용 가능한 타겟팅 조건 세트입니다. 각 플래그에 동일한 조건을 다시 만드는 대신, 한 곳에서 로직을 유지 관리하고 필요할 때마다 참조할 수 있습니다.

저장된 필터를 업데이트하면 변경 사항이 이를 사용하는 모든 플래그에 전파됩니다. 이로 인해 저장된 필터는 내부 사용자 목록, 베타 계정 세트 또는 지역별 롤아웃 대상과 같이 시간이 지남에 따라 변경되거나 팀 간에 공유할 것으로 예상되는 타겟팅 로직에 유용합니다.

## 저장된 필터 유형 {#saved-filter-types}

Datadog은 다음과 같은 유형의 저장된 필터를 지원합니다.

| 유형 | 설명 |
|------|-------------|
| **Saved Rule** | 하나 이상의 조건으로 구성되고 `AND` 또는 `OR` 로직으로 결합된 재사용 가능한 타겟팅 규칙입니다. `country` **is one of** `US`, `CA` **and** `tier` **equals** `premium`와 같은 다중 속성 타겟팅에 사용하세요. |
| **Saved List** | 단일 속성에 대한 재사용 가능한 값 목록으로, **is one of** 또는 **is not one of**로 평가됩니다. 사용자 ID 목록이나 이메일 주소와 같은 멤버십 스타일 타겟팅에 사용하세요. CSV 파일에서 값을 가져올 수 있습니다. |

저장된 필터는 속성 조건만 포함하며 중첩하거나 다른 저장된 필터를 참조할 수 없습니다.

{{< img src="feature_flags/saved_filters/saved-filters-list.png" alt="Feature Flags 설정의 Saved Filters 목록 페이지입니다." style="width:100%;" >}}

## 저장된 필터 생성 {#create-a-saved-filter}

1. **Feature Flags**에서 **Settings > Saved Filters**로 이동한 다음 **New Saved Filter**를 클릭합니다.
2. **Name**과 선택 사항인 **Description**을 입력합니다.
3. **Filter type**을 선택합니다.
   - **Saved Rule**: 규칙 편집기에서 조건을 작성합니다. 각 조건은 사용 중인 SDK의 [평가 컨텍스트][1]에서 가져온 속성, 연산자, 하나 이상의 값을 사용합니다.
   - **Saved List**: 속성과 해당 값을 입력합니다. 값을 직접 입력하거나 CSV 파일에서 가져올 수 있습니다.
4. **Save**를 클릭합니다.

{{< img src="feature_flags/saved_filters/create-saved-filter.png" alt="Filter type 전환 버튼과 규칙 편집기가 표시된 New Saved Filter 모달입니다." style="width:60%;" >}}

저장된 필터는 조직의 모든 플래그에 적용할 수 있습니다.

## API로 저장된 필터 관리 {#manage-saved-filters-with-the-api}

API를 통해 저장된 필터를 만들고 관리할 수도 있습니다. 이는 다른 기능 플래그 지정 또는 원격 구성 시스템에서 많은 수의 기존 조건을 마이그레이션할 때 유용하며, 각 필터를 수동으로 다시 만드는 것은 비실용적입니다.

| 작업 | 요청 |
|-----------|---------|
| 저장된 필터 생성 | `POST /api/v2/feature-flags/saved-filters` |
| 저장된 필터 목록 | `GET /api/v2/feature-flags/saved-filters` |
| 저장된 필터 가져오기 | `GET /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| 저장된 필터 업데이트 | `PATCH /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| 저장된 필터 보관 | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/archive` |
| 저장된 필터 보관 해제 | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/unarchive` |

모든 요청은 API 키와 애플리케이션 키로 인증됩니다. 쓰기 작업에는 기능 플래그 쓰기 권한이 필요합니다. 요청 및 응답 본문은 JSON:API 문서 형식을 사용하며, 필터의 필드는 `data.attributes` 아래에 있습니다. 전체 스키마는 [Feature Flags API 참조][4]를 확인하세요.

저장된 규칙을 만들려면:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/feature-flags/saved-filters" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "type": "saved-filters",
      "attributes": {
        "name": "Premium users",
        "description": "Accounts on the premium tier",
        "creation_type": "RULES",
        "targeting_rules": [
          {
            "conditions": [
              {
                "operator": "ONE_OF",
                "attribute": "user.tier",
                "value": ["premium"]
              }
            ]
          }
        ]
      }
    }
  }'
```

저장된 규칙 대신 `"creation_type": "LIST"`을 사용하여 저장된 목록을 만듭니다. 성공한 요청은 새 필터와 함께 `201`를 반환하며, 여기에는 플래그의 타겟팅 규칙에서 참조하는 `id`이 포함됩니다.

### 필터 대량 가져오기 {#import-filters-in-bulk}

여러 필터의 가져오기를 스크립트로 작성할 때는 다음 사항을 고려합니다.

- **필터 이름은 고유해야 합니다.** 이미 사용 중인 이름으로 필터를 만들면 `409`이 반환됩니다. 가져오기가 도중에 실패하면 모든 요청을 재시도하는 대신 기존 필터 목록을 조회하고 이미 생성된 필터는 건너뜁니다.
- **`migration_metadata`을 사용하여 가져오기를 반복할 수 있도록 합니다.** 이 선택적 속성은 임의의 JSON을 허용하며 생성 및 목록 작업 모두에서 반환됩니다. 소스 시스템에서 각 조건에 사용하는 식별자를 저장한 다음, 해당 식별자를 대조하여 이미 가져온 항목을 확인합니다.
- **저장된 필터는 다른 저장된 필터를 참조할 수 없습니다.** 다른 필터의 조건 내에 저장된 필터 참조를 포함하면 `400`가 반환됩니다. 소스 시스템에서 다른 조건을 조합해 조건을 구성하는 경우, 가져오기 전에 이를 속성 조건으로 평면화합니다. 저장된 필터는 기능 플래그의 타겟팅 규칙 및 실험 프로토콜 타겟팅 규칙에서 참조할 수 있습니다.

## 타겟팅 규칙에서 저장된 필터 재사용 {#reuse-a-saved-filter-in-a-targeting-rule}

저장된 필터를 만든 후 플래그의 타겟팅 규칙을 구성할 때 이를 참조합니다.

1. **Feature Flags**로 이동하여 플래그를 선택합니다.
2. 규칙을 수정할 환경을 선택합니다.
3. 타겟팅 규칙을 추가하거나 편집한 다음 **Add > Add Saved Filter**를 클릭합니다.
4. 적용할 저장된 필터를 선택합니다.

{{< img src="feature_flags/saved_filters/add-saved-filter-to-rule-2.png" alt="타겟팅 규칙의 Add 메뉴에 Add Saved Filter 옵션이 표시됩니다." style="width:75%;" >}}

동일한 규칙 내에서 저장된 필터를 다른 조건과 결합할 수 있습니다. 타겟팅 규칙의 평가 방식에 관한 자세한 내용은 [Targeting Rules and Filters][2]를 참조하세요.

## 저장된 필터 편집 및 변경 사항 적용 {#edit-a-saved-filter-and-apply-changes}

저장된 필터를 편집하려면 **Settings > Saved Filters**에서 해당 필터를 열고 이름, 설명 또는 조건을 업데이트합니다.

필터의 조건을 변경하여 저장하면 해당 필터를 사용하는 모든 활성화된 플래그에 업데이트가 적용됩니다. 해당 플래그는 즉시 업데이트된 로직에 따라 평가를 시작합니다. 영향을 받는 플래그를 확인하려면 저장하기 전에 필터 패널의 **Flags** 목록을 검토합니다.

{{< img src="feature_flags/saved_filters/saved-filter-panel.png" alt="조건과 해당 필터를 사용하는 플래그 목록을 보여주는 저장된 필터 측면 패널입니다." style="width:85%;" >}}

<div class="alert alert-info">
단 한 번의 편집으로 여러 플래그의 타겟팅 동작을 동시에 변경할 수 있습니다.
</div>

## 권한 및 승인 {#permissions-and-approvals}

저장된 필터를 편집하려면 기능 플래그 쓰기 권한이 필요합니다. 필터를 사용하는 플래그의 거버넌스 설정으로 인해 일부 변경 사항이 차단될 수 있습니다.

- **다운스트림 플래그 및 환경에 대한 권한 제한**: 저장된 필터의 조건을 편집하려면 보관된 플래그를 포함하여 해당 필터를 사용하는 모든 플래그에 대한 Editor 권한이 필요합니다. 또한 해당 플래그가 필터를 사용하는 모든 환경에 대한 Editor 권한도 필요합니다. 자세한 내용은 [환경 권한][3]을 참조하세요.
- **다운스트림 플래그에 대한 변경 승인**: 저장된 필터가 변경 승인이 필요한 플래그에 의해 사용되는 경우, 해당 요구 사항이 충족될 때까지 필터 편집이 차단됩니다. 이는 업스트림 필터 변경이 해당 필터에 의존하는 플래그의 승인을 우회하는 것을 방지하는 데 도움이 됩니다.

## 저장된 필터 보관 {#archive-a-saved-filter}

저장된 필터가 더 이상 필요하지 않으면 해당 필터의 패널에서 보관합니다. 보관된 필터:

- 기본 Saved Filters 목록에서 숨겨집니다.
- 더 이상 편집할 수 없습니다.
- 추가 플래그에 할당할 수 없습니다.

이미 필터를 사용하는 플래그는 계속 작동합니다. 언제든지 필터의 보관을 해제하여 편집하거나 재사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/targeting_rules/#filters-and-evaluation-context
[2]: /ko/feature_flags/concepts/targeting_rules/
[3]: /ko/feature_flags/concepts/permissions/#environment-permissions
[4]: /ko/api/latest/feature-flags/