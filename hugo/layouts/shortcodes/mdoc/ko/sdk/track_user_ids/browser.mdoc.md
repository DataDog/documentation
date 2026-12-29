{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI의 사용자 API" /%}

| 속성  | 유형 | 필수 |  설명                                                                                              |
|------------|------|------|----------------------------------------------------------------------------------------------------|
| `usr.id`    | 문자열 | 예 | 고유한 사용자 식별자입니다.                                                                                  |
| `usr.name`  | 문자열 | 아니요 | RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다.                                                  |
| `usr.email` | 문자열 | 아니요 | 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. Gravatars를 가져오는 데에도 이것이 사용됩니다. |

**참고**:`usr.name`이 설정되지 않은 경우 RUM UI에는 'Public User'가 표시되며, 이는 `usr.email` 및 `usr.id`가 정의되었더라도 마찬가지입니다.

## 사용자 정보 설정 {% #set-user-information %}

`datadogRum.setUser(<USER_CONFIG_OBJECT>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUser({
    id: '1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
})
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setUser({
        id: '1234',
        name: 'John Doe',
        email: 'john@doe.com',
        plan: 'premium',
        ...
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.setUser({
    id: '1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
})
```

{% /tab %}
{% /tabs %}

### 사용자 정보 액세스 {% #access-user-information %}

`datadogRum.getUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getUser()
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getUser()
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.getUser()
```

{% /tab %}
{% /tabs %}

## 사용자 속성 추가 {% #add-user-properties %}

사용자 속성을 추가하거나 재정의합니다.

`datadogRum.setUserProperty('<USER_KEY>', <USER_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setUserProperty('name', 'John Doe')
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% /tabs %}

### 사용자 속성 제거 {% #remove-a-user-property %}

`datadogRum.removeUserProperty('<USER_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeUserProperty('name')
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeUserProperty('name')
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.removeUserProperty('name')
```

{% /tab %}
{% /tabs %}

## 사용자 정보 지우기 {% #clear-user-information %}

`datadogRum.clearUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearUser()
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearUser()
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.clearUser()
```

{% /tab %}
{% /tabs %}

## 계정 정보 설정 {% #set-account-information %}

사용자를 계정(예: 사용자가 속한 회사 또는 조직)으로 그룹화하려면 계정 API를 사용하세요.

사용할 수 있는 속성은 다음과 같습니다.

| 속성      | 유형   | 필수 | 설명                                                |
|----------------|--------|----------|--------------------------------------------------------------|
| `account.id`   | 문자열 | 예      | 고유한 사용자 식별자입니다.                                 |
| `account.name` | 문자열 | 아니요       | RUM UI에 기본적으로 표시되는 계정 친화적인 이름입니다. |

### 계정 식별 {% #identify-the-account %}

`datadogRum.setAccount(<ACCOUNT_CONFIG_OBJECT>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccount({
    id: '1234',
    name: 'My Company Name',
    ...
})
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setAccount({
        id: '1234',
        name: 'My Company Name',
        ...
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccount({
    id: '1234',
    name: 'My Company Name',
    ...
})
```

{% /tab %}
{% /tabs %}

### 계정 정보 액세스 {% #access-account-information %}

`datadogRum.getAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getAccount()
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getAccount()
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.getAccount()
```

{% /tab %}
{% /tabs %}

### 계정 속성 추가 또는 재정의 {% #add-or-override-an-account-property %}

`datadogRum.setAccountProperty('<ACCOUNT_KEY>', <ACCOUNT_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setAccountProperty('name', 'My Company Name')
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% /tabs %}

### 계정 속성 제거 {% #remove-an-account-property %}

`datadogRum.removeAccountProperty('<ACCOUNT_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeAccountProperty('name')
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeAccountProperty('name')
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.removeAccountProperty('name')
```

{% /tab %}
{% /tabs %}

## 계정 정보 지우기 {% #clear-account-information %}

`datadogRum.clearAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearAccount()
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearAccount()
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.clearAccount()
```

{% /tab %}
{% /tabs %}

## 인증되지 않은 사용자 추적 {% #track-unauthenticated-users %}

인증되지 않은 방문자나 아직 로그인하지 않은 사용자의 경우, RUM SDK는 `usr.anonymous_id`를 사용하여 활동을 자동으로 추적합니다. 이를 통해 인증 없이 사용자 행동을 분석할 수 있습니다.

`usr.anonymous_id` 무작위로 생성된 UUID(v4)입니다. 이는 사용자 PII, IP 주소, 장치 지문 또는 하드웨어 식별자에서 파생되지 않습니다.

ID는 다음과 같은 속성을 가집니다.

- **수명**: Datadog 세션 쿠키(`_dd_s_v2`)를 통해 세션 전반에서 최대 1년 동안 유지됩니다.
- **범위**: 브라우저별 및 도메인별. 시크릿 모드, 쿠키 삭제 또는 브라우저나 장치 전환 시 새로운 `anonymous_id`가 생성됩니다.

사용자가 `setTrackingConsent('not-granted')`을 통해 추적 동의를 철회하거나 쿠키를 삭제하면 ID가 재설정됩니다.

**참고**: `usr.anonymous_id`의 기본 설정은 활성화입니다. 이를 비활성화하려면 `init` 구성에서 [`trackAnonymousUser: false`](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackanonymoususer) 항목을 설정합니다.
