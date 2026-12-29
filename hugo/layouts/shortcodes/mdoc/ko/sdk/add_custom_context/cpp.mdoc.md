커스텀 속성은 RUM 이벤트에 첨부하여 애플리케이션별 컨텍스트를 보강하는 키-값 쌍입니다. 이 속성은 전역 또는 보기별로 범위를 지정할 수 있으며, 개별 작업, 리소스, 오류 또는 연산에도 적용할 수 있습니다.

## 전역 속성 추가 {% #add-global-attributes %}

{% alert level="info" %}
커스텀 속성은 ID, 플래그 또는 짧은 라벨과 같이 작고 구체적인 정보에 적합합니다. 전체 HTTP 응답 페이로드와 같은 큰 객체는 이벤트 크기를 크게 늘리고 성능에 영향을 줄 수 있으므로 첨부하지 마세요.
{% /alert %}

해당 시점 이후 전송되는 모든 RUM 이벤트에 커스텀 속성을 적용하려면 `AddAttribute`를 사용합니다. 속성 하나를 제거하려면 `RemoveAttribute`을 사용합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddAttribute("account.tier", datadog::Attribute::String("premium"));
rum->AddAttribute("feature.new_ui", datadog::Attribute::Bool(true));

// Remove a global attribute
rum->RemoveAttribute("feature.new_ui");
```
{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t tier_attr = dd_attribute_string("premium");
dd_rum_add_attribute(rum, "account.tier", &tier_attr);
dd_attribute_free(&tier_attr);

/* Remove a global attribute */
dd_rum_remove_attribute(rum, "feature.new_ui");
```
{% /tab %}
{% /tabs %}

**참고**: 속성 키 이름에 공백이나 특수 문자를 사용하지 마세요. 예를 들어, `"Account Tier"` 대신 `"account_tier"`를 사용하세요. 공백이나 특수 문자가 포함된 키는 Datadog UI에서 패싯으로 사용할 수 없습니다.

## 보기 속성 추가 {% #add-view-attributes %}

보기 속성은 현재 보기에만 첨부되며 이후 보기에는 유지되지 않습니다. 보기 속성과 전역 속성이 동일한 키를 공유하는 경우, 보기 속성이 우선합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddViewAttribute("ui.variant", datadog::Attribute::String("A"));

// Remove a view attribute
rum->RemoveViewAttribute("ui.variant");
```

{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t variant_attr = dd_attribute_string("A");
dd_rum_add_view_attribute(rum, "ui.variant", &variant_attr);
dd_attribute_free(&variant_attr);

/* Remove a view attribute */
dd_rum_remove_view_attribute(rum, "ui.variant");
```

{% /tab %}
{% /tabs %}

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

단일 보기, 작업, 리소스 또는 오류에 속성을 첨부하려면 해당 추적 호출에 속성을 전달합니다. [탐색 추적][1], [사용자 상호작용 추적][2], [오류 추적][3] 및 [네트워크 요청 추적][4]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=cpp
[2]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=cpp
[3]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp
[4]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=cpp
