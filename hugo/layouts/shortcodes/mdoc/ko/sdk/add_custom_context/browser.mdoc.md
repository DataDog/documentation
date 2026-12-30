<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->

## 글로벌 속성 추가 {% #add-global-attributes %}

글로벌 속성(글로벌 컨텍스트)은 애플리케이션에서 수집된 모든 RUM 이벤트에 추가됩니다.

{% alert level="info" %}
커스텀 속성은 ID, 플래그 또는 짧은 라벨과 같은 작은 범위의 특정 정보를 위한 것입니다. 전체 HTTP 응답 페이로드와 같이 이벤트 크기를 크게 늘리고 성능에 영향을 줄 수 있는 큰 객체는 첨부하지 마세요.
{% /alert %}

### 글로벌 속성 추가 또는 업데이트 {% #add-or-update-a-global-attribute %}

RUM이 초기화된 이후 애플리케이션에서 수집된 모든 RUM 이벤트에 추가 컨텍스트를 추가하려면`setGlobalContextProperty(key: string, value: any)` API를 사용합니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setGlobalContextProperty('<CONTEXT_KEY>', <CONTEXT_VALUE>);

// Code example
datadogRum.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```

{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### 글로벌 속성 제거 {% #remove-a-global-attribute %}

이전에 정의된 글로벌 컨텍스트 속성을 제거할 수 있습니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
datadogRum.removeGlobalContextProperty('codeVersion');
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
```
{% /if %}

### 모든 글로벌 속성 교체 {% #replace-all-global-attributes %}

모든 RUM 이벤트의 기본 컨텍스트를 `setGlobalContext(context: Context)` API로 교체합니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setGlobalContext({
    codeVersion: 34,
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    });
```
{% /if %}

### 모든 글로벌 속성 삭제 {% #clear-all-global-attributes %}

`clearGlobalContext`를 사용하여 글로벌 컨텍스트를 지울 수 있습니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.clearGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  window.DD_RUM.clearGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.clearGlobalContext();
```
{% /if %}

### 글로벌 속성 읽기 {% #read-global-attributes %}

RUM이 초기화된 이후, `getGlobalContext()` API를 사용하여 글로벌 컨텍스트를 읽습니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const context = datadogRum.getGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  const context = window.DD_RUM.getGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const context = window.DD_RUM && window.DD_RUM.getGlobalContext();
```
{% /if %}

**참고**: 속성 키 이름에 공백이나 특수 문자를 사용하지 마세요. 예를 들어, `"Account Tier"` 대신 `"account_tier"`를 사용합니다. 공백이나 특수 문자가 포함된 키는 Datadog UI에서 패싯으로 사용할 수 없습니다.

### 컨텍스트 수명 주기 {% #contexts-life-cycle %}

기본적으로 글로벌 컨텍스트 및 사용자 컨텍스트는 현재 페이지 메모리에 저장되는데 이는 다음을 의미합니다.

- 페이지를 완전히 다시 로드한 이후 유지되지 않음
- 동일한 세션의 다른 탭이나 창에서 공유되지 않음

컨텍스트를 세션의 모든 이벤트에 추가하려면 모든 페이지에 연결해야 합니다.

[버전 4.49.0][3]부터 `storeContextsAcrossPages` 구성 옵션을 설정하여 해당 컨텍스트를 [`localStorage`][4]에 저장할 수 있으며, 이를 통해 다음과 같은 동작이 가능합니다.

- 전체 다시 로드 이후에도 컨텍스트가 보존됨
- 동일한 출처에서 열린 여러 탭 간에 컨텍스트가 동기화됨

단, 이 기능에는 몇 가지 **제한 사항**이 있습니다.

- `localStorage`가 사용자 세션보다 수명이 길기 때문에 그러한 컨텍스트에 개인 식별 정보(PII)를 설정하는 것은 권장되지 않음
- `localStorage` 데이터는 동일한 출처에서만 공유되므로(login.site.com ≠ app.site.com) 이 기능은 `trackSessionAcrossSubdomains` 옵션과 호환되지 않음
- `localStorage`는 출처별로 5MiB로 제한되므로, 로컬 스토리지에 저장된 애플리케이션별 데이터, Datadog 컨텍스트 및 기타 타사 데이터는 이 한도 이내여야만 문제 발생을 방지할 수 있음

## 뷰 속성 추가 {% #add-view-attributes %}

[버전 5.28.0][5]부터 뷰 이벤트의 컨텍스트를 수정할 수 있습니다. 컨텍스트는 현재 조회에만 추가할 수 있고, 현재 조회의 하위 이벤트(예 `action`, `error`, `timing`)를 `startView`, `setViewContext`, `setViewContextProperty` 함수로 채웁니다.

### 컨텍스트를 포함하여 뷰 시작 {% #start-a-view-with-context %}

선택 사항으로, [`startView` 옵션][6]을 사용하여 뷰를 시작할 때 컨텍스트를 정의할 수 있습니다.

### 뷰 속성 추가 또는 업데이트 {% #add-or-update-a-view-attribute %}

`setViewContextProperty(key: string, value: any)` API.를 사용하여 RUM 조회 이벤트 및 해당 하위 이벤트의 컨텍스트를 강화하거나 수정합니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
datadogRum.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### 뷰 속성 교체 {% #replace-view-attributes %}

`setViewContext(context: Context)` API를 사용하여 RUM 조회 이벤트 및 해당 하위 이벤트의 컨텍스트를 교체합니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setViewContext({
    originalUrl: 'shopist.io/department/chairs',
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({
      originalUrl: 'shopist.io/department/chairs',
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setViewContext({
        originalUrl: 'shopist.io/department/chairs',
    });
```
{% /if %}

## 개별 이벤트에 속성 추가 {% #add-attributes-to-individual-events %}

개별 이벤트에 대한 속성은 각 추적 페이지([views][7], [actions][8], [errors][9], [resources][10])에서 다룹니다.

전역 및 뷰 속성이나 [기능 플래그 데이터][2]와 함께 `beforeSend` 콜백을 사용하여 개별 이벤트에 컨텍스트 속성을 추가할 수 있습니다. 예를 들어, 요청이 중단될 때 RUM 리소스 이벤트에 태그를 지정하세요.
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event, context) => {
         if (event.type === 'resource' && context.isAborted) {
               event.context.aborted = true
         }
         return true
      },
      ...
   });
   ```
   {% /if %}

   <!-- CDN async -->
   {% if equals($lib_src, "cdn_async") %}
   ```javascript
   window.DD_RUM.onReady(function() {
      window.DD_RUM.init({
         ...,
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
         },
         ...
      })
   })
   ```
   {% /if %}

   <!-- CDN sync -->
   {% if equals($lib_src, "cdn_sync") %}
   ```javascript
   window.DD_RUM &&
      window.DD_RUM.init({
         ...,
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
         },
         ...
      });
   ```   
   {% /if %}

RUM Browser SDK는 `event.context` 외부에서 추가된 속성을 무시합니다.

[2]: /ko/real_user_monitoring/enrich_rum_data/track_feature_flags/
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4490
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
[5]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[6]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#define-the-view-service-version-and-context
[7]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[8]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[9]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[10]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
