iOS SDK는 먼저 이벤트를 로컬에 저장하고 [인테이크 사양](/real_user_monitoring/setup/install/?platform=ios)의 조건이 충족될 때만 이벤트를 업로드합니다.

추적 동의를 구성하려면 [Datadog SDK 설치](/real_user_monitoring/setup/install/?platform=ios)의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

### 모든 데이터 삭제 {% #clear-all-data %}

`Datadog.clearAllData()` API를 사용하여 SDK에 저장된 모든 미전송 데이터를 삭제할 수 있습니다.

```swift
import DatadogCore

Datadog.clearAllData()
```

### 데이터 수집 중지 {% #stop-data-collection %}

`Datadog.stopInstance()` API를 사용하여 SDK 인스턴스의 추가 데이터 수집 및 업로드를 중지할 수 있습니다. 인스턴스 이름을 전달하면 이름이 지정된 인스턴스를 중지하고, 인스턴스 이름을 생략하면 기본 인스턴스를 중지할 수 있습니다. Objective-C에서는 `nil`를 전달하여 기본 인스턴스를 중지합니다.

```swift
import DatadogCore

Datadog.stopInstance()
```

이 메서드를 호출하면 SDK와 모든 활성 기능(예: RUM)이 비활성화됩니다. 데이터 수집을 재개하려면 SDK를 다시 초기화해야 합니다. 이 API는 구성을 동적으로 변경하고자 할 때 사용할 수 있습니다.
