## 뷰 자동 추적 {% #automatically-track-views %}

기본적으로 SDK는 `Application.PageAppearing` (Shell 경로 변경, `Navigation.PushAsync`, 모달을 포괄하는 앱 수준 이벤트 하나)을 통해 MAUI 페이지 탐색을 뷰로 추적합니다. Shell 앱의 경우 대상 경로는 `Shell.Navigating` 시점에 확인되며 뷰 이름으로 사용됩니다(예: `MainPage/DetailPage`).

자동 뷰 추적을 사용자 지정하거나 비활성화하려면 `DdRumConfiguration`을 구성합니다.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic view tracking
    AutomaticViewTracking = false,

    // Or customize the view name
    ViewNamePredicate = (page) => page switch
    {
        MainPage => "Home",
        _ => null  // use the default name
    },

    // Skip specific pages from view tracking
    ViewTrackingPredicate = (page) => page is not SplashPage,
});
```

### 뷰 이름 지정 우선순위 {% #view-naming-priority %}

뷰 이름은 다음 순서로 확인됩니다.

1. 사용자 지정 `ViewNamePredicate` (설정되어 있고 null이 아닌 값을 반환하는 경우).
2. 확인된 Shell 경로(앞으로 및 뒤로 탐색 모두 `MainPage/DetailPage` 같은 절대 경로를 생성함).
3. 페이지 클래스 이름

`Navigation.PushAsync`로 푸시된 페이지(Shell이 내부적으로 합성 `D_FAULT_…` 경로를 할당함)는 페이지 클래스 이름을 사용합니다.

## 뷰 수동 추적 {% #manually-track-views %}

뷰를 자동으로 추적하는 것 외에도 특정 뷰를 수동으로 추적할 수 있습니다. 뷰가 더 이상 표시되지 않으면 추적을 중지합니다.

```csharp
// Start a view
DdRum.StartView("home_screen", "Home");

// Stop the view
DdRum.StopView("home_screen");
```

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=maui
