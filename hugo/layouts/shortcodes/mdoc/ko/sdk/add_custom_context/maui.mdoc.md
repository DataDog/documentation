.NET MAUI SDK에서 캡처하는 [기본 RUM 속성][1] 외에도 기능 플래그, 실험 ID, 플랜 등급 또는 기타 비즈니스 속성과 같은 컨텍스트 정보를 SDK가 전송하는 이벤트에 첨부할 수 있습니다.

{% alert level="info" %}
커스텀 속성은 ID, 플래그 또는 짧은 라벨과 같은 작은 범위의 특정 정보에 적합합니다. 전체 HTTP 응답 페이로드와 같이 이벤트 크기를 크게 늘리고 성능에 영향을 줄 수 있는 큰 객체는 첨부하지 마세요.
{% /alert %}

## 전역 속성 추가 {% #add-global-attributes %}

전역 속성은 SDK가 내보내는 모든 RUM, 로그 및 추적 이벤트에 첨부됩니다.

```csharp
// Add one attribute
DdSdk.AddAttribute("plan", "premium");

// Add several at once
DdSdk.AddAttributes(new Dictionary<string, object>
{
    { "plan", "premium" },
    { "experiment", "new-checkout-flow" }
});

// Remove one
DdSdk.RemoveAttribute("experiment");

// Remove several
DdSdk.RemoveAttributes(new List<string> { "plan", "experiment" });
```

**참고**: 속성 키 이름에 공백이나 특수 문자를 사용하지 마세요. 예를 들어, `"Account Tier"` 대신 `"account_tier"`를 사용하세요. 공백이나 특수 문자가 포함된 키는 Datadog UI에서 패싯으로 사용할 수 없습니다.

## 보기 속성 추가 {% #add-view-attributes %}

`AddViewAttribute` 및 `RemoveViewAttribute`은 활성 보기 이벤트에 키-값 쌍을 첨부합니다. `AddViewAttribute`은 SDK가 보기를 시작한 **후에** 호출하세요. 자동 보기 추적을 사용하는 경우 페이지에서 `OnNavigatedTo`을 재정의하세요(생성자나 `OnAppearing`가 아님). `OnNavigatedTo`이 실행될 때쯤이면 SDK가 이미 대상에 대해 `StartView`을 호출했으므로 속성이 올바른 보기에 첨부됩니다.

```csharp
protected override void OnNavigatedTo(NavigatedToEventArgs args)
{
    base.OnNavigatedTo(args);
    DdRum.AddViewAttribute("screen_variant", "A");
}

// Later, to remove it:
DdRum.RemoveViewAttribute("screen_variant");
```

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

사용자 지정 보기, 작업, 리소스, 오류 및 타이밍을 추적하려면 [탐색 추적][2], [사용자 상호 작용 추적][3], [네트워크 요청 추적][4], [오류 추적][5] 및 [UI 지연 시간 추적][6]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[3]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[4]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[6]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui
