## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

기본적으로 SDK는 버튼, 스위치, 체크박스, 피커 및 제스처 인식기와의 사용자 상호작용을 추적합니다. `Button` 및 `ImageButton` 탭은 `Pressed`에서 발생하며(`Clicked` 아님), 따라서 액션은 `Clicked` 핸들러에 의해 트리거된 탐색이 활성 뷰를 전환하기 전에 소스 뷰를 기준으로 기록됩니다. 결과적으로 누르기를 중단해도(손가락을 떼기 전에 버튼 밖으로 드래그해도) 탭으로 기록됩니다.

자동 액션 추적을 비활성화하거나 자동으로 추적된 액션을 필터링 또는 수정하려면 `DdRumConfiguration`을 구성합니다.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic action tracking
    AutomaticActionTracking = false,

    // Or filter or modify auto-tracked actions
    ActionEventMapper = (action) =>
    {
        if (action.Name.Contains("Debug")) return null;  // drop
        return action;
    },
});
```

### 액션 타겟 명명 우선순위 {% #action-target-naming-priority %}

액션 타겟 이름은 다음 순서로 확인됩니다:

1. `AutomationId`
2. `StyleId` (`x:Name` 속성)
3. 컨트롤의 유형 이름

`ActionEventMapper`을 사용하여 확인된 이름을 추가로 재정의하세요.

### 알려진 제한 사항: 제스처 기반 탐색 {% #known-limitation-gesture-driven-navigation %}

`TapGestureRecognizer.Tapped` 및 `SwipeGestureRecognizer.Swiped`은 완료 시에만 발생합니다. 탭 또는 스와이프 핸들러가 탐색을 트리거하는 경우, 결과 액션은 소스 뷰가 아닌 대상 뷰로 분류됩니다. 이는 명시적 제스처 인식기가 있는 `View`들에만 적용되며, `Button` 및 `ImageButton` 탭에는 영향을 주지 않습니다.

## 액션 수동 추적 및 사용자 지정 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

`DdRum.AddAction`을 사용하여 특정 사용자 지정 액션(탭, 클릭, 스크롤 등)을 추적할 수 있습니다. 연속적인 액션 추적(예: 사용자가 목록을 스크롤하는 경우)에는 `StartAction` 및 `StopAction`를 사용하세요.

```csharp
// Single-shot action
DdRum.AddAction(RumActionType.Tap, "Login Button");

// Continuous action
DdRum.StartAction(RumActionType.Scroll, "Feed Scroll");
// ... user scrolling ...
DdRum.StopAction(RumActionType.Scroll, "Feed Scroll");
```

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=maui
