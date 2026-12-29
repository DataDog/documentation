**참고**: 이 기능은 Flutter 웹 애플리케이션에서는 사용할 수 없습니다.

## RUM 이벤트 수정 {% #modify-rum-events %}

RUM 이벤트가 Datadog으로 전송되기 전에 해당 속성을 수정하거나 이벤트를 완전히 삭제하려면 Flutter RUM SDK를 설정할 때 Event Mappers API를 사용하세요.

```dart
final config = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        rumViewEventMapper: (event) => event,
        rumActionEventMapper: (event) => event,
        rumResourceEventMapper: (event) => event,
        rumErrorEventMapper: (event) => event,
        rumLongTaskEventMapper: (event) => event,
    ),
);
```

각 매퍼는 `(T) -> T?` 시그니처를 가진 함수이며, 여기서 `T`는 구체적인 RUM 이벤트 유형입니다. 이를 통해 이벤트가 전송되기 전에 이벤트의 일부를 변경하거나 이벤트를 완전히 삭제할 수 있습니다.

예를 들어, RUM 리소스의 `url`에서 민감한 정보를 가리려면 사용자 지정 `redacted` 함수를 구현하고 `rumResourceEventMapper`에서 사용하세요.

```dart
    rumResourceEventMapper: (event) {
        event.resource.url = redacted(event.resource.url);
        return event;
    },
```

## RUM 이벤트 삭제 {% #drop-rum-events %}

오류, 리소스 또는 작업 매퍼에서 `null`을 반환하면 이벤트가 완전히 삭제되며, 해당 이벤트는 Datadog으로 전송되지 않습니다. 뷰 이벤트는 삭제할 수 없으므로 뷰 이벤트 매퍼에서 반환하는 값은 `null`이면 안 됩니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

이벤트 유형에 따라 일부 특정 속성만 수정할 수 있습니다:

| 이벤트 유형       | 속성 키                     | 설명                                 |
| ---------------- | ---------------------------------- | -------------------------------------------- |
| RumViewEvent     | `viewEvent.view.url`              | 뷰의 URL                            |
|                  | `viewEvent.view.referrer`         | 뷰의 리퍼러                       |
| RumActionEvent   | `actionEvent.action.target?.name` | 작업 이름                         |
|                  | `actionEvent.view.referrer`       | 이 작업에 연결된 뷰의 리퍼러 |
|                  | `actionEvent.view.url`            | 이 작업에 연결된 뷰의 URL      |
| RumErrorEvent    | `errorEvent.error.message`        | 오류 메시지                              |
|                  | `errorEvent.error.stack`          | 오류의 스택 트레이스                    |
|                  | `errorEvent.error.resource?.url`  | 오류가 참조하는 리소스의 URL    |
|                  | `errorEvent.view.referrer`        | 이 작업에 연결된 뷰의 리퍼러 |
|                  | `errorEvent.view.url`             | 이 오류와 연결된 뷰의 URL       |
| RumResourceEvent | `resourceEvent.resource.url`      | 리소스의 URL                        |
|                  | `resourceEvent.view.referrer`     | 이 작업과 연결된 뷰의 리퍼러 |
|                  | `resourceEvent.view.url`          | 이 리소스와 연결된 뷰의 URL    |
