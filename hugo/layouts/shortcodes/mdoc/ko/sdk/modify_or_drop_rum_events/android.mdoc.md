## RUM 이벤트 수정 {% #modify-rum-events %}

RUM 이벤트가 일괄 처리되기 전에 속성을 수정하려면 RUM Android SDK를 초기화할 때 각 이벤트 유형에 대한 `EventMapper<T>` 구현을 제공합니다.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build();
```

{% /tab %}
{% /tabs %}

각 매퍼는 이벤트를 수신하고 변경 사항이 적용된 이벤트를 반환합니다. 변경할 수 있는 속성은 [수정 가능한 속성](#modifiable-attributes)을 참조하세요.

## RUM 이벤트 삭제 {% #drop-rum-events %}

액션, 오류, 리소스 또는 긴 작업 이벤트를 삭제하려면 일치하는 `EventMapper<T>` 구현에서 `null`을 반환합니다. 이 이벤트는 Datadog으로 전송되지 않습니다.

**참고**: 뷰 이벤트는 삭제할 수 없습니다. 뷰 이벤트 매퍼는 null이 아닌 이벤트를 반환해야 합니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

`EventMapper<T>` 인터페이스를 구현할 때 각 이벤트 유형에 대해 다음 속성만 수정할 수 있습니다.

| 이벤트 유형    | 속성 키        | 설명                                      |
| ------------- | --------------------- | ------------------------------------------------ |
| ViewEvent     | `view.referrer`      | 페이지의 초기 뷰로 연결된 URL입니다. |
|               | `view.url`           | 뷰의 URL입니다.                                 |
|               | `view.name`          | 뷰의 이름입니다.                                |
| ActionEvent   |                       |                                                   |
|               | `action.target.name` | 타겟 이름입니다.                                     |
|               | `view.referrer`      | 페이지의 초기 뷰로 연결된 URL입니다. |
|               | `view.url`           | 뷰의 URL입니다.                                 |
|               | `view.name`          | 뷰 이름입니다.                                |
| ErrorEvent    |                       |                                                   |
|               | `error.message`      | 오류 메시지입니다.                                   |
|               | `error.stack`        | 오류의 스택 추적입니다.                         |
|               | `error.resource.url` | 리소스의 URL입니다.                             |
|               | `view.referrer`      | 페이지의 초기 뷰로 연결된 URL입니다. |
|               | `view.url`           | 뷰의 URL입니다.                                 |
|               | `view.name`          | 뷰 이름입니다.                                |
| ResourceEvent |                       |                                                   |
|               | `resource.url`       | 리소스의 URL입니다.                             |
|               | `view.referrer`      | 페이지의 초기 뷰로 연결된 URL입니다. |
|               | `view.url`           | 뷰의 URL입니다.                                 |
|               | `view.name`          | 뷰 이름입니다.                                |
| LongTaskEvent |                       |                                                   |
|               | `view.referrer`      | 페이지의 초기 뷰로 연결된 URL입니다. |
|               | `view.url`           | 뷰의 URL입니다.                                 |
|               | `view.name`          | 뷰의 이름입니다.                                |
