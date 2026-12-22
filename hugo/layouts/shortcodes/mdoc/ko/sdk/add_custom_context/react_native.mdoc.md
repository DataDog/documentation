{% alert level="info" %}
커스텀 속성은 ID, 플래그 또는 짧은 라벨과 같이 작고 목적이 분명한 정보에 적합합니다. 전체 HTTP 응답 페이로드와 같이 이벤트 크기를 크게 늘리고 성능에 영향을 줄 수 있는 대형 객체를 첨부하지 마세요.
{% /alert %}

## 글로벌 속성 추가 {% #add-global-attributes %}

A/B 테스트 구성, 광고 캠페인 출처 또는 장바구니 상태와 같은 특정 세션에 대한 정보를 추적하기 위해 글로벌 속성을 유지할 수 있습니다. 이러한 속성은 향후 모든 로그, 스팬 및 RUM 이벤트에 첨부됩니다.

### 여러 글로벌 속성 추가 {% #add-multiple-global-attributes %}

`addAttributes`을 사용하여 여러 속성을 한 번에 추가하거나 업데이트합니다.

```js
DdSdkReactNative.addAttributes({
    profile_mode: 'wall',
    chat_enabled: true,
    campaign_origin: 'example_ad_network'
});
```

### 단일 글로벌 속성 추가 {% #add-a-single-global-attribute %}

단일 속성을 추가하거나 업데이트하려면 `addAttribute`을 사용합니다.

```js
DdSdkReactNative.addAttribute('profile_mode', 'wall');
DdSdkReactNative.addAttribute('chat_enabled', true);
```

속성이 이미 존재하는 경우 해당 값을 덮어씁니다.

### 단일 글로벌 속성 제거 {% #remove-a-single-global-attribute %}

`removeAttribute`을 사용하여 글로벌 컨텍스트에서 특정 속성을 제거합니다.

```js
DdSdkReactNative.removeAttribute('campaign_origin');
```

제거 후에는 해당 속성이 향후 로그, 스팬 또는 RUM 이벤트에 더 이상 첨부되지 않습니다.

### 여러 글로벌 속성 제거 {% #remove-multiple-global-attributes %}

`removeAttributes`을 사용하여 여러 속성을 한 번에 제거합니다.

```js
DdSdkReactNative.removeAttributes([
    'profile_mode',
    'chat_enabled'
]);
```

이는 사용자가 로그아웃하거나 기능 흐름을 종료할 때와 같이 세션별 데이터를 정리할 때 유용합니다.

**참고**: 속성 키 이름에 공백이나 특수 문자를 사용하지 마세요. 예를 들어, `"Account Tier"` 대신 `"account_tier"`를 사용합니다. 공백이나 특수 문자가 포함된 키는 Datadog UI에서 패싯으로 사용할 수 없습니다.

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

단일 뷰, 작업, 오류 또는 리소스에 속성을 추가하려면 해당 이벤트를 추적할 때 속성을 전달합니다. 자세한 내용은 다음을 참조하세요.

- [탐색 추적][1]
- [사용자 상호작용 추적][2]
- [오류 추적][3]
- [네트워크 요청 추적][4]

[1]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[2]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[3]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[4]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
