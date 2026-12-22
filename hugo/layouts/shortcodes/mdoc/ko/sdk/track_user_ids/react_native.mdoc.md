{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI의 사용자 API" /%}

## 사용자 정보 설정 {% #set-user-information %}

| 속성   | 유형   | 설명                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 문자열 | (필수) 고유 사용자 식별자입니다.                                              |
| `usr.name`  | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다.              |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |
| `usr.extraInfo` | 객체 | (선택 사항) 구독 유형 등 RUM 세션에서 사용자 컨텍스트를 풍부하게 하는 사용자별 정보를 사용자 지정 속성으로 포함합니다. |

사용자 세션을 식별하려면 다음 예와 같이 `setUserInfo` API를 사용합니다.

```js
DdSdkReactNative.setUserInfo({
    id: '1337',
    name: 'John Smith',
    email: 'john@example.com',
    extraInfo: {
        type: 'premium'
    }
});
```

## 사용자 속성 추가 {% #add-user-properties %}

사용자 정보를 추가하거나 업데이트하려면 `addUserExtraInfo`을 사용하여 기존 사용자의 세부 정보를 수정합니다.

```js
DdSdkReactNative.addUserExtraInfo({
    hasPaid: 'true'
});
```

## 사용자 정보 지우기 {% #clear-user-information %}

사용자 정보를 지우려면(예: 사용자가 로그아웃할 때) `clearUserInfo` API를 호출합니다.

```js
DdSdkReactNative.clearUserInfo();
```

## 계정 정보 설정 {% #set-account-information %}

애플리케이션을 조직, 작업 공간 또는 테넌트가 사용하는 경우, 다음 작업을 위해 RUM 세션에 계정 정보를 추가합니다.

* 계정별 성능 및 오류 분석
* 문제의 영향을 가장 많이 받는 계정 파악
* 계정 가치에 따른 수정 우선순위 지정

사용자 정보 외에 계정 정보를 추가합니다. 사용자 정보를 대체하지 않습니다.

SDK는 다음 속성을 보고합니다.

| 속성      | 유형   | 설명                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 문자열 | (필수) 고유 계정 식별자입니다.                       |
| `account.name` | 문자열 | (선택 사항) RUM UI에 표시되는 계정의 친숙한 이름입니다.  |

계정을 식별하려면 `setAccountInfo` API를 사용합니다. 예를 들면 다음과 같습니다.

```js
DdSdkReactNative.setAccountInfo({
    id: 'acct-1234',
    name: 'Acme Corp',
    extraInfo: {
        tier: 'enterprise'
    }
});
```

`extraInfo`에 전달된 키는 `account` 속성에 추가되므로 `tier`은 `account.tier`로 보고됩니다.

이미 설정한 계정에 속성을 추가하려면 `addAccountExtraInfo`을 사용합니다. 먼저 `setAccountInfo`을 호출합니다. 계정이 설정되지 않은 경우 SDK는 추가 계정 정보를 무시하고 경고를 로그에 기록합니다.

```js
DdSdkReactNative.addAccountExtraInfo({
    seats: 42
});
```

계정 정보는 RUM 이벤트, 로그 및 추적에 첨부됩니다.

## 계정 정보 지우기 {% #clear-account-information %}

계정 정보를 지우려면(예: 사용자가 로그아웃할 때) `clearAccountInfo`을 사용합니다.

```js
DdSdkReactNative.clearAccountInfo();
```

{% alert level="info" %}
계정 정보를 지우면 활성 세션 및 활성 뷰의 `account` 속성이 비워집니다. 이미 수집된 데이터에 연결된 계정 정보를 유지하려면 계정 정보를 지우기 전에 세션이나 뷰를 중지합니다.
{% /alert %}
