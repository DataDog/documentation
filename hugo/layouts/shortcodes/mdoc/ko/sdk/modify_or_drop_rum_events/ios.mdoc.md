## RUM 이벤트 수정 {% #modify-rum-events %}

RUM 이벤트가 Datadog으로 전송되기 전에 해당 속성을 수정하거나 이벤트를 완전히 삭제하려면 iOS RUM SDK를 설정할 때 Event Mappers API를 사용하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    viewEventMapper: { RUMViewEvent in
        return RUMViewEvent
    },
    resourceEventMapper: { RUMResourceEvent in
        return RUMResourceEvent
    },
    actionEventMapper: { RUMActionEvent in
        return RUMActionEvent
    },
    errorEventMapper: { RUMErrorEvent in
        return RUMErrorEvent
    },
    longTaskEventMapper: { RUMLongTaskEvent in
        return RUMLongTaskEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setViewEventMapper:^DDRUMViewEvent * _Nonnull(DDRUMViewEvent * _Nonnull RUMViewEvent) {
    return RUMViewEvent;
}];

[configuration setErrorEventMapper:^DDRUMErrorEvent * _Nullable(DDRUMErrorEvent * _Nonnull RUMErrorEvent) {
    return RUMErrorEvent;
}];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];

[configuration setActionEventMapper:^DDRUMActionEvent * _Nullable(DDRUMActionEvent * _Nonnull RUMActionEvent) {
    return RUMActionEvent;
}];

[configuration setLongTaskEventMapper:^DDRUMLongTaskEvent * _Nullable(DDRUMLongTaskEvent * _Nonnull RUMLongTaskEvent) {
    return RUMLongTaskEvent;
}];
```

{% /tab %}
{% /tabs %}

각 매퍼는 `(T) -> T?` 서명을 가진 Swift 클로저이며, 여기서 `T`는 구체적인 RUM 이벤트 유형입니다. 이를 통해 이벤트가 전송되기 전에 일부 내용을 변경할 수 있습니다.

예를 들어, RUM 리소스의 `url`에서 민감한 정보를 가리려면 사용자 지정 `redacted(_:) -> String` 함수를 구현하고 `resourceEventMapper`에서 사용하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    resourceEventMapper: { RUMResourceEvent in
        var RUMResourceEvent = RUMResourceEvent
        RUMResourceEvent.resource.url = redacted(RUMResourceEvent.resource.url)
        return RUMResourceEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];
```

{% /tab %}
{% /tabs %}

## RUM 이벤트 삭제 {% #drop-rum-events %}

오류, 리소스, 액션 또는 장기 작업 매퍼에서 `nil`를 반환하면 이벤트가 완전히 삭제되어 Datadog으로 전송되지 않습니다.

뷰 이벤트는 삭제할 수 없으므로 뷰 이벤트 매퍼에서 반환되는 값은 `nil`이 아니어야 합니다. 뷰를 삭제하려면 `UIKitRUMViewsPredicate` 구현을 사용자 지정하세요. 자세한 내용은 [뷰 자동 추적](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views)을 참조하세요.

## 수정 가능한 속성 {% #modifiable-attributes %}

이벤트 유형에 따라 일부 특정 속성만 수정할 수 있습니다:

| 이벤트 유형       | 속성 키                        | 설명                                      |
| ---------------- | ------------------------------------- | -------------------------------------------------- |
| RUMActionEvent   | `RUMActionEvent.action.target?.name` | 액션의 이름입니다.                              |
|                  | `RUMActionEvent.view.url`            | 이 액션에 연결된 뷰의 URL입니다.           |
| RUMErrorEvent    | `RUMErrorEvent.error.message`        | 오류 메시지입니다.                                   |
|                  | `RUMErrorEvent.error.stack`          | 오류의 스택 추적입니다.                         |
|                  | `RUMErrorEvent.error.resource?.url`  | 오류가 참조하는 리소스의 URL입니다.         |
|                  | `RUMErrorEvent.view.url`             | 이 오류에 연결된 뷰의 URL입니다.            |
| RUMResourceEvent | `RUMResourceEvent.resource.url`      | 리소스의 URL입니다.                             |
|                  | `RUMResourceEvent.view.url`          | 이 리소스에 연결된 뷰의 URL입니다.         |
| RUMViewEvent     | `RUMViewEvent.view.name`             | 뷰의 이름입니다.                                |
|                  | `RUMViewEvent.view.url`              | 뷰의 URL입니다.                                 |
|                  | `RUMViewEvent.view.referrer`         | 페이지의 초기 뷰로 연결된 URL입니다. |
