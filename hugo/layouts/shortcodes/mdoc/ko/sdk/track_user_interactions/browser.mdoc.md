RUM Browser SDK는 사용자 세션 중에 수행된 사용자 상호작용을 자동으로 감지하며, 애플리케이션의 모든 클릭을 수동으로 계측할 필요 없이 사용자 행동에 대한 인사이트를 제공합니다. 사용자 상호작용 데이터를 사용하여 다음을 수행할 수 있습니다.

* 주요 상호작용의 성능 이해(예: {% ui %}Add to cart{% /ui %} 버튼 클릭)
* 기능 채택 수치화
* 특정 브라우저 오류로 이어진 단계 식별

## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

자동 클릭 추적을 활성화하려면 SDK를 초기화할 때 `trackUserInteractions: true`을 설정하세요.

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
});
```

RUM Browser SDK는 클릭을 자동으로 추적하여 클릭 액션을 생성합니다. 한 번의 클릭 액션은 일반적으로 한 번의 사용자 클릭을 나타내지만, 동일한 요소를 연속으로 여러 번 클릭하는 경우는 단일 액션으로 간주됩니다([레이지 클릭][1] 참조).

SDK는 모든 클릭 후 페이지 활동을 모니터링하여 액션 로딩 시간을 계산합니다. 페이지에 더 이상 활동이 없으면 액션이 완료된 것으로 간주됩니다. 자세한 내용은 [페이지 활동 계산 방법][2]을 참조하세요.

### 클릭 액션 이름 지정 {% #declare-a-name-for-click-actions %}

Datadog Browser SDK for RUM은 클릭 액션의 이름을 가져오기 위해 다양한 전략을 사용합니다. 더 많은 제어가 필요한 경우, 클릭 가능한 요소(또는 해당 부모 요소)에 액션 이름을 지정하는 데 사용되는 `data-dd-action-name` 속성을 정의하세요.

예를 들면 다음과 같습니다.

```html
<a class="btn btn-default" href="#" role="button" data-dd-action-name="Login button">Try it out!</a>

<div class="alert alert-warning" role="alert" data-dd-action-name="Dismiss alert">
    <span class="glyphicon glyphicon-exclamation-sign" aria-hidden="true"></span>
    <span class="visually-hidden">Error:</span>
    Enter a valid email address
</div>
```

[버전 2.16.0][3]부터는 `actionNameAttribute` 초기화 매개변수를 사용하여 액션 이름을 지정하는 데 사용되는 사용자 지정 속성을 지정할 수 있습니다.

예를 들면 다음과 같습니다.

```html
<script>
  window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    actionNameAttribute: 'data-custom-name',
  ...
  })
</script>

<a class="btn btn-default" href="#" role="button" data-custom-name="Login button">Try it out!</a>
```

요소에 두 속성이 모두 있는 경우 `data-dd-action-name` 속성이 우선합니다.

#### 액션 이름 계산 방법 {% #how-action-names-are-computed %}

Datadog Browser SDK는 다음 전략을 사용하여 클릭 액션 이름을 계산합니다.

1. `data-dd-action-name` 속성 또는 사용자 지정 속성(위에서 설명한 대로)이 클릭된 요소(또는 해당 부모 요소 중 하나)에 사용자에 의해 명시적으로 설정된 경우, 해당 값이 액션 이름으로 사용됩니다.
2. 명시적인 액션 이름 속성이 설정되어 있지 않고 `enablePrivacyForActionName` 기능이 활성화된 경우, 액션 이름은 `Masked Element` 값으로 설정됩니다.
3. 그렇지 않은 경우, 요소 유형에 따라 SDK는 요소 또는 해당 부모의 `label`, `placeholder` 또는 `aria-label`와 같은 다른 속성을 사용하여 액션 이름을 구성합니다. 이러한 속성을 찾을 수 없는 경우, SDK는 내부 텍스트를 액션 이름으로 사용합니다.

### 민감한 데이터 유출 방지(PII / PHI / CHD) {% #prevent-sensitive-data-leaks-pii-phi-chd %}

사용자 상호작용 추적이 활성화되면 사용자가 상호작용한 요소를 식별하는 데 페이지에 포함된 민감한 데이터와 개인 데이터가 사용될 수 있습니다.

Datadog으로 전송되는 정보를 제어하려면 [개인정보 보호 옵션으로 액션 이름 마스킹][4], [액션 이름 수동 설정](#declare-a-name-for-click-actions) 또는 Datadog Browser SDK for RUM에서 [전역 스크러빙 규칙 구현][5]을 수행하세요.

#### 모든 액션 이름 마스킹 {% #mask-all-action-names %}

모든 액션 이름을 기본적으로 마스킹하려면 `defaultPrivacyLevel` 값을 `mask` 값으로 설정하세요.

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    defaultPrivacyLevel: 'mask',
});
```

이 설정을 적용하면 모든 액션 이름이 `Masked Element` 값으로 대체됩니다. `data-dd-action-name` 속성으로 명시적으로 설정된 액션 이름은 계속 표시되므로, 다른 이름은 마스킹된 상태로 유지하면서 특정 액션 이름만 선택적으로 노출할 수 있습니다.

RUM Browser SDK v5 및 v6에서는 기본적으로 액션 이름에 대한 개인정보 보호 기능이 활성화되지 않았습니다. 이전 SDK에서 액션 이름 개인정보 보호 기능을 활성화하려면 `enablePrivacyForActionName` 값을 `true` 값으로 설정하세요. [Browser SDK 업그레이드 가이드][6]를 참조하세요.

{% alert level="info" %}
애플리케이션에서 JavaScript 번들러를 사용하는 경우, [privacy 플러그인][7]이 빌드 시점에 안전한 문자열의 허용 목록을 생성하여 RUM Browser SDK가 민감한 데이터를 마스킹하면서 유용한 액션 이름을 유지할 수 있도록 합니다.
{% /alert %}

## 액션 수동 추적 및 커스텀 이벤트 전송{% #manually-track-actions-and-send-custom-events %}

사용자 상호작용 수집을 확장하려면 `addAction` API를 사용하여 커스텀 액션을 전송하세요. 이러한 커스텀 액션은 사용자 세션 중에 발생하는 이벤트와 관련된 정보를 전송합니다.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.addAction('checkout', {
        cart: {
            amount: 42,
            currency: 'USD',
        },
    });
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% /tabs %}

자세한 내용은 [커스텀 액션 전송][8]을 참조하세요.

## 액션 제한 및 샘플링 {% #action-limits-and-sampling %}

Datadog RUM Browser SDK가 세션 또는 페이지당 추적할 수 있는 클릭이나 커스텀 액션과 같은 사용자 액션 수에는 엄격한 제한이 없습니다. 그러나 개별 이벤트 크기와 전송되는 페이로드에는 기술적인 제한이 있습니다. 자세한 내용은 [문제 해결][9]을 참조하세요. 다음 사항도 고려하세요.

* **샘플링** - SDK는 개별 액션을 샘플링하지 않습니다. Datadog으로 전송되는 데이터 양을 제어하려면 `sessionSampleRate`을 설정하여 세션의 일정 비율을 수집하거나, `trackUserInteractions`을 `false`로 설정하여 자동 클릭 추적을 끄세요. 자세한 내용은 [세션 관리][10]를 참조하세요.
* **성능** - SDK는 이벤트를 주기적으로 일괄 처리하여 전송합니다. 반복 클릭과 같이 액션이 자주 발생하는 경우, SDK는 데이터 과다 전송을 방지하기 위해 레이지 클릭 감지 등을 통해 액션의 중복을 제거하거나 액션을 그룹화할 수 있습니다.

사용자 액션이 많이 발생할 것으로 예상되는 경우, 모범 사례로서 세션 샘플링 비율을 조정하고 Datadog 이벤트 사용량을 모니터링하는 방안을 고려하세요.

액션에 대해 수집되는 속성과 타이밍 텔레메트리에 대한 자세한 내용은 [수집 데이터][11]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[2]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#how-page-activity-is-calculated
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2160
[4]: /ko/data_security/real_user_monitoring/#mask-action-names
[5]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[6]: /ko/real_user_monitoring/guide/browser-sdk-upgrade/#new-default-for-defaultprivacylevel
[7]: /ko/real_user_monitoring/setup/additional_plugins/?platform=browser#privacy-plugin
[8]: /ko/real_user_monitoring/guide/send-rum-custom-actions
[9]: /ko/real_user_monitoring/reference/troubleshooting/?platform=browser
[10]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser#configure-the-session-sample-rate
[11]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#action-attributes
