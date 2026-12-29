추적 동의를 구성하려면 [Datadog SDK 설치][1]의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

### 모든 데이터 삭제 {% #clear-all-data %}

`clearAllData`을 사용하여 Datadog으로 전송되지 않은 모든 데이터를 삭제합니다.

```dart
DatadogSdk.instance.clearAllData();
```

[1]: /ko/real_user_monitoring/setup/install/?platform=flutter
