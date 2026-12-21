iOS RUM은 사용자 활동, 화면, 오류 및 네트워크 요청과 같은 속성을 자동으로 추적합니다. RUM 이벤트 및 기본 속성에 대해 알아보려면 [RUM 데이터 수집 설명서][1]를 참조하세요. 커스텀 속성을 추가하면 사용자 세션 정보를 더욱 풍부하게 하고 수집되는 속성을 더 세밀하게 제어할 수 있습니다.

커스텀 속성을 사용하면 관찰된 사용자 행동(예: 카트 값, 머천트 티어 또는 광고 캠페인)과 코드 수준 정보(예: 백엔드 서비스, 세션 타임라인, 오류 로그, 네트워크 상태)를 함께 필터링하고 그룹화할 수 있습니다.

{% alert level="info" %}
커스텀 속성은 작고 특정 목적에 맞는 정보(예: ID, 플래그 또는 짧은 라벨)를 위한 것입니다. 전체 HTTP 응답 페이로드와 같은 큰 객체를 첨부하지 마세요. 이로 인해 이벤트 크기가 크게 증가하고 성능에 영향을 줄 수 있습니다.
{% /alert %}

**참고**: 키 이름에 공백 또는 특수 문자를 사용하면 커스텀 속성에서 패싯을 생성할 수 없습니다. 예를 들어, `forKey: "Store ID"` 대신 `forKey: "store_id"`를 사용하세요.

## 글로벌 속성 추가 {% #add-global-attributes %}

글로벌 속성은 설정 후 수집되는 모든 RUM 이벤트에 첨부됩니다.

* 속성을 추가하려면 `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<VALUE>")`을 사용하세요.
* 값을 업데이트하려면 `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<UPDATED_VALUE>")`를 사용하세요.
* 키를 제거하려면 `RUMMonitor.shared().removeAttribute(forKey: "<KEY_TO_REMOVE>")`를 사용하세요.

대량 작업(여러 속성을 한 번에 수정) 시 성능을 높이려면 `.addAttributes(_:)` 및 `.removeAttributes(forKeys:)`을 사용하세요.

## 뷰 속성 추가 {% #add-view-attributes %}

뷰 속성은 활성 뷰에 첨부되며 리소스, 사용자 액션, 오류 및 긴 태스크를 포함한 모든 하위 이벤트에 자동으로 전파됩니다.

* 속성을 추가하거나 업데이트하려면 `RUMMonitor.shared().addViewAttribute(forKey: "<KEY>", value: "<VALUE>")`을 사용하세요.
* 키를 제거하려면 `RUMMonitor.shared().removeViewAttribute(forKey: "<KEY_TO_REMOVE>")`를 사용하세요.

대량 작업 시 `.addViewAttributes(_:)` 및 `.removeViewAttributes(forKeys:)`를 사용하세요.

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

단일 이벤트에 속성을 첨부하려면 이벤트를 추적할 때 해당 속성을 전달하세요. 자세한 내용은 [탐색 추적][2], [사용자 상호작용 추적][3], [오류 추적][4] 및 [네트워크 요청 추적][5]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios
[3]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios
[4]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios
[5]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios
