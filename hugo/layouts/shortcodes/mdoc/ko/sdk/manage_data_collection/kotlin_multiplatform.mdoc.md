추적 동의를 구성하려면 [Datadog SDK 설치](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform)의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

Kotlin Multiplatform SDK는 먼저 이벤트를 저장합니다. 이 이벤트는 [인테이크 사양](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform) 조건이 충족될 때만 업로드됩니다.

### 모든 데이터 삭제 {% #clear-all-data %}

`clearAllData` API로 SDK에 저장된 모든 미전송 데이터를 삭제할 수 있습니다.

```kotlin
Datadog.clearAllData()
```

### 데이터 수집 중지 {% #stop-data-collection %}

`stopInstance` API를 사용하여 SDK 인스턴스가 더 이상 데이터를 수집하거나 업로드하지 않도록 할 수 있습니다.

```kotlin
Datadog.stopInstance()
```
