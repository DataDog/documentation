## 뷰 자동 추적 {% #automatically-track-views %}

씬을 뷰로 자동 추적하려면 {% ui %}Project Settings{% /ui %}의 Datadog 섹션에서 {% ui %}Enable Automatic Scene Tracking{% /ui %}을 선택하세요. Datadog은 Unity의 `SceneManager.activeSceneChanged` 이벤트에 연결하여 씬 로드 및 언로드를 감지하고 그에 따라 RUM 뷰를 시작합니다.

## 뷰 수동 추적 {% #manually-track-views %}

`SceneManager` 없이 씬 간을 이동하거나 씬 내에서 발생하는 뷰 변경 사항을 추적하려면 `StartView` 및 `StopView` 메서드를 사용하여 뷰를 수동으로 추적하세요.

```csharp
public void Start()
{
    DatadogSdk.Instance.Rum.StartView("My View", new()
    {
        { "view_attribute", "active" }
    });
}

public void OnDestroy()
{
    DatadogSdk.Instance.Rum.StopView("My View");
}
```

새 뷰를 시작하면 이전 뷰가 자동으로 종료됩니다.

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=unity
