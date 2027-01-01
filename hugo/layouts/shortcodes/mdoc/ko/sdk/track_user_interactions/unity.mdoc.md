## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

Unity SDK는 사용자 상호작용을 자동으로 추적하지 않습니다. 다음 섹션에 설명된 대로 액션을 수동으로 추적하세요.

## 액션 수동 추적 및 커스텀 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

탭, 클릭, 스크롤과 같은 특정 사용자 액션을 추적할 수 있습니다.

`RumActionType.Tap`와 같은 순간적인 RUM 액션을 등록하려면 `AddAction`을 사용하세요. `RumActionType.Scroll`와 같은 지속적인 RUM 액션에는 `StartAction` 및 `StopAction`를 사용하세요.

예를 들면 다음과 같습니다.

```csharp
void DownloadResourceTapped(string resourceName) {
    DatadogSdk.Instance.Rum.AddAction(
        RumActionType.Tap,
        resourceName
    );
}
```

`StartAction` 및 `StopAction` 사용 시 Datadog Unity SDK가 액션의 시작과 완료를 연결할 수 있도록 액션 `type` 값이 같아야 합니다.

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=unity
