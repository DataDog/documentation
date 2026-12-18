Kotlin Multiplatform SDK에서 자동으로 캡처하는 [기본 RUM 속성][1] 외에도 커스텀 속성과 같은 컨텍스트 정보를 RUM 이벤트에 추가할 수 있습니다. 커스텀 속성을 사용하면 관찰된 사용자 행동(예: 카트 값, 머천트 티어 또는 광고 캠페인)과 코드 수준 정보(예: 백엔드 서비스, 세션 타임라인, 오류 로그, 네트워크 상태)를 함께 필터링하고 그룹화할 수 있습니다.

{% alert level="info" %}
커스텀 속성은 ID, 플래그 또는 짧은 라벨과 같은 작은 범위의 특정 정보에 적합합니다. 전체 HTTP 응답 페이로드와 같이 이벤트 크기를 크게 늘리고 성능에 영향을 줄 수 있는 큰 객체는 첨부하지 마세요.
{% /alert %}

## 전역 속성 추가 {% #add-global-attributes %}

향후 모든 RUM 이벤트에 속성을 추가하거나 제거하려면 `addAttribute`와 `removeAttribute`을 사용합니다.

```kotlin
// Adds an attribute to all future RUM events
GlobalRumMonitor.get().addAttribute(key, value)

// Removes an attribute from all future RUM events
GlobalRumMonitor.get().removeAttribute(key)
```

**참고**: 속성 키 이름에 공백이나 특수 문자를 사용하지 마세요. 예를 들어, `"Account Tier"` 대신 `"account_tier"`를 사용하세요. 공백이나 특수 문자가 포함된 키는 Datadog UI에서 패싯으로 사용할 수 없습니다.

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

단일 뷰, 작업, 리소스 또는 오류에 속성을 추가하려면 해당 이벤트를 추적할 때 속성을 전달합니다. 참조:

- [탐색 추적][2]
- [사용자 상호작용 추적][3]
- [네트워크 요청 추적][4]
- [오류 추적][5]

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform
[3]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform
[4]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=kotlin_multiplatform
