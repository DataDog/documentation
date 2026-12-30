## 백그라운드 이벤트 추적 활성화 {% #enable-background-event-tracking %}

애플리케이션이 백그라운드에 있을 때(예를 들어 활성 조회를 사용할 수 없을 때) 충돌 및 네트워크 요청과 같은 이벤트를 추적할 수 있습니다.

RUM 구성에 다음 스니펫을 추가하세요.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build();
```

{% /tab %}
{% /tabs %}

기본적으로 백그라운드 이벤트는 추적되지 않습니다.

{% alert level="info" %}
백그라운드 이벤트를 추적하면 추가 세션이 발생할 수 있으며, 이는 청구에 영향을 줄 수 있습니다. 질문이 있는 경우, [Datadog 지원팀에 문의하세요](https://docs.datadoghq.com/ko/help/).
{% /alert %}
