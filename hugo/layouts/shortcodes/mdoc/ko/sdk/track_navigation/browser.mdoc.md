## 뷰 자동 추적 {% #automatically-track-views %}

기본적으로 Browser SDK는 페이지 URL 경로가 변경될 때마다 새 뷰를 추적합니다. 대부분의 사이트에서 이는 각 페이지 로드가 별도의 설정 없이 자동으로 추적됨을 의미합니다.

RUM Browser SDK는 사용자가 새 페이지를 방문하거나 페이지 URL이 변경될 때(단일 페이지 애플리케이션의 경우)마다 [뷰 이벤트][1]를 생성합니다. 조회 이름은 현재 페이지 URL에서 계산되며, 여기에서 변수 ID는 자동으로 제거됩니다. 하나 이상의 숫자를 포함하는 경로 세그먼트는 변수 ID로 간주됩니다. 예를 들어 `/dashboard/1234` 및 `/dashboard/9a`는 `/dashboard/?`가 됩니다.

## 뷰 수동 추적 {% #manually-track-views %}

화면 간에 URL이 항상 변경되지 않는 단일 페이지 애플리케이션이나 자체 뷰 이름을 사용하려는 경우 뷰를 수동으로 추적하세요. [버전 2.17.0][2]부터는 기본 RUM 뷰 이름을 재정의하고 팀이 소유한 전용 서비스에 뷰를 할당할 수 있습니다.

1. RUM Browser SDK를 초기화할 때 `trackViewsManually`를 `true`로 설정합니다.

   {% tabs %}
   {% tab label="NPM" %}

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
         ...,
         trackViewsManually: true,
         ...
   });
   ```

   {% /tab %}
   {% tab label="CDN async" %}

   ```javascript
   window.DD_RUM.onReady(function() {
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         })
   })
   ```

   {% /tab %}
   {% tab label="CDN sync" %}

   ```javascript
   window.DD_RUM &&
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         });
   ```

   {% /tab %}
   {% /tabs %}

2. 새 페이지가 열리거나 경로가 변경될 때마다 `startView()`로 뷰를 시작합니다. 조회 시작 시 RUM 데이터가 수집됩니다.

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.startView('checkout')
   ```

React, Angular, Vue 또는 기타 프런트엔드 프레임워크를 사용하는 경우, Datadog은 뷰가 경로 변경과 일치하도록 프레임워크의 라우터에서 `startView()`을 호출할 것을 권장합니다.

### 뷰 서비스, 버전 및 컨텍스트 정의 {% #define-the-view-service-version-and-context %}

[버전 4.13.0][3]부터는 `startView()`에 객체를 전달하여 뷰 이름과 선택적으로 관련 서비스 및 버전을 정의할 수 있습니다.

- **View Name**: 페이지 URL 경로로 기본 설정됩니다.
- **Service**: RUM 애플리케이션을 생성할 때 지정한 기본 서비스로 기본 설정됩니다.
- **Version**: RUM 애플리케이션을 생성할 때 지정한 기본 버전으로 기본 설정됩니다.

```javascript
datadogRum.startView({
  name: 'checkout',
  service: 'purchase',
  version: '1.2.3'
})
```

[버전 5.28.0][4]부터는 `startView()`에 `context` 객체를 전달할 수도 있습니다. 컨텍스트는 뷰 및 해당 하위 이벤트(액션, 오류, 타이밍 등)에 추가됩니다. 뷰가 시작된 후 뷰 컨텍스트를 추가하거나 바꾸려면 [뷰 속성 추가][5]를 참조하세요.

수집된 속성에 대해서는 [수집된 데이터](/real_user_monitoring/setup/data_collected/?platform=browser#view-timing-attributes)를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2170
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4130
[4]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[5]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes
