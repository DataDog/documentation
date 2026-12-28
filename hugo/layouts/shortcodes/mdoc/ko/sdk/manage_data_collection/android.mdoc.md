추적 동의를 구성하려면 [Datadog SDK 설치](/real_user_monitoring/setup/install/?platform=android)의 **추적 동의 구성(GDPR 준수)** 단계를 참조하세요.

Android SDK는 먼저 이벤트를 저장하고 [수집 사양](/real_user_monitoring/setup/install/?platform=android)의 조건이 충족될 때만 이벤트를 업로드합니다.

### 모든 데이터 삭제 {% #clear-all-data %}

SDK에 저장된 전송되지 않은 모든 데이터를 삭제하려면 `Datadog.clearAllData()`를 호출하세요.

```kotlin
Datadog.clearAllData()
```

### 데이터 수집 중지 {% #stop-data-collection %}

SDK 인스턴스가 더 이상 데이터를 수집하고 업로드하지 않도록 하려면 `Datadog.stopInstance()`을 호출하세요. 이름이 지정된 인스턴스를 중지하려면 인스턴스 이름을 전달하고, 기본 인스턴스를 중지하려면 생략하세요.

```kotlin
Datadog.stopInstance()
```

### 이벤트 축적 제어 {% #control-event-buildup %}

데이터 처리 및 이벤트 I/O와 같은 많은 작업은 큐가 너무 커져 처리 지연, 높은 메모리 사용량 또는 애플리케이션 응답 없음(ANR) 오류가 발생할 수 있는 예외 상황을 처리하기 위해 백그라운드 스레드에서 큐에 대기됩니다.

`setBackpressureStrategy` API를 사용하여 SDK의 이벤트 축적을 제어할 수 있습니다. 이 API는 큐가 1024개 항목에 도달하면 새로운 작업을 무시합니다.

```kotlin
fun setBackpressureStrategy(backpressureStrategy: BackPressureStrategy): Builder {
    coreConfig = coreConfig.copy(backpressureStrategy = backpressureStrategy)
    return this
}
```

이 API가 사용되는 [예시](https://github.com/DataDog/dd-sdk-android/blob/eaa15cd344d1723fafaf179fcebf800d6030c6bb/sample/kotlin/src/main/kotlin/com/datadog/android/sample/SampleApplication.kt#L279)를 참조하세요.
