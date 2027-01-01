## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

C++ SDK는 사용자 상호작용을 자동으로 추적하지 않습니다. 다음 섹션에 설명된 대로 액션을 수동으로 추적합니다.

## 액션 수동 추적 및 사용자 지정 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

액션은 현재 뷰의 컨텍스트에서 사용자 상호작용을 기록합니다. SDK는 두 가지 종류를 지원합니다.

- **단발성 액션** (`AddAction`): 버튼 누름과 같은 순간적인 이벤트입니다. 명시적인 중지는 필요하지 않습니다.
- **연속 액션** (`StartAction` / `StopAction`): 드래그나 스크롤과 같이 최대 10초 동안 지속되는 이벤트입니다.

사용 가능한 액션 유형은 `Tap`, `Click`, `Scroll`, `Swipe` 및 `Custom`입니다. `Custom` 이외의 액션은 한 번에 하나만 활성화할 수 있으며, `Custom` 유형의 `AddAction`은 다른 활성 액션과 관계없이 항상 허용됩니다.

{% tabs %}
{% tab label="C++" %}

```cpp
// Record a discrete button tap
rum->AddAction(datadog::RumActionType::Tap, "confirm_button");

// Record the start and end of a scroll
rum->StartAction(datadog::RumActionType::Scroll, "item_list");
// ... user scrolls ...
rum->StopAction(datadog::RumActionType::Scroll);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record a discrete button tap */
dd_rum_add_action(rum, DD_RUM_ACTION_TYPE_TAP, "confirm_button", NULL);

/* Record the start and end of a scroll */
dd_rum_start_action(rum, DD_RUM_ACTION_TYPE_SCROLL, "item_list", NULL);
/* ... user scrolls ... */
dd_rum_stop_action(rum, DD_RUM_ACTION_TYPE_SCROLL, NULL, NULL);
```

{% /tab %}
{% /tabs %}

수집되는 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=cpp#action
