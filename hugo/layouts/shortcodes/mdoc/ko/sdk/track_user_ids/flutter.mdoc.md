{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI의 사용자 API" style="width:90%" /%}

## 사용자 정보 설정 {% #set-user-information %}

| 속성   | 유형   | 설명                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 문자열 | (필수) 고유 사용자 식별자입니다.                                              |
| `usr.name`  | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다.              |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |

사용자 세션을 식별하려면 `DatadogSdk.setUserInfo` 기능을 사용하세요.

예를 들면 다음과 같습니다.

```dart
DatadogSdk.instance.setUserInfo("1234", "John Doe", "john@doe.com");
```

## 사용자 속성 추가 {% #add-user-properties %}

사용자 세션에 사용자 지정 속성을 추가할 수 있습니다. 이 추가 정보는 로그, 추적 및 RUM 이벤트에 자동으로 적용됩니다.

기존 속성을 제거하려면 `null` 값으로 설정하세요.

예를 들면 다음과 같습니다.

```dart
DatadogSdk.instance.addUserExtraInfo({
 'attribute_1': 'foo',
 'attribute_2': null,
});
```

## 사용자 정보 지우기 {% #clear-user-information %}

사용자 정보를 지우려면(예: 사용자가 로그아웃할 때) `clearUserInfo` API를 사용하세요(Flutter SDK v2.12.0 이상 필요).

```dart
DatadogSdk.instance.clearUserInfo();
```

## 계정 정보 설정 {% #set-account-information %}

애플리케이션이 조직, 작업 공간 또는 테넌트에서 사용되는 경우 RUM 세션에 계정 정보를 추가하면 다음 작업을 수행할 수 있습니다.

* 계정별 성능 및 오류 분석
* 문제의 영향을 가장 많이 받는 계정 파악
* 계정 가치에 따른 수정 우선순위 지정

사용자 정보 외에 계정 정보를 추가하세요. 사용자 정보를 대체하지 않습니다.

SDK가 보고하는 속성:

| 속성      | 유형   | 설명                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 문자열 | (필수) 고유 계정 식별자입니다.                       |
| `account.name` | 문자열 | (선택 사항) RUM UI에 표시되는 계정의 친숙한 이름입니다.  |

계정을 식별하려면 `DatadogSdk.setAccountInfo` 기능을 사용하세요.

예를 들면 다음과 같습니다.

```dart
DatadogSdk.instance.setAccountInfo(
  id: 'acct-1234',
  name: 'Acme Corp',
  extraInfo: {'tier': 'enterprise'},
);
```

`extraInfo`에 전달된 키는 `account` 속성에 추가되므로 `tier` 항목이 `account.tier` 항목으로 보고됩니다.

이미 설정한 계정에 속성을 추가하려면 `addAccountExtraInfo` 기능을 사용하세요. 먼저 `setAccountInfo` 메서드를 호출하세요. 계정이 존재하기 전에 추가 정보를 추가해도 아무런 효과가 없습니다. 기존 속성을 제거하려면 `null` 값으로 설정하십시오.

```dart
DatadogSdk.instance.addAccountExtraInfo({
  'seats': 42,
});
```

계정 정보는 RUM 이벤트, 로그 및 추적에 첨부됩니다.

## 계정 정보 지우기 {% #clear-account-information %}

계정을 지우려면(예: 사용자가 로그아웃할 때) `clearAccountInfo` 기능을 사용하세요.

```dart
DatadogSdk.instance.clearAccountInfo();
```

{% alert level="info" %}
계정을 지우면 활성 세션 및 활성 뷰의 `account` 속성이 비워집니다. 이미 수집된 데이터에 계정 정보를 유지하려면 계정을 지우기 전에 `DatadogRum.stopSession` 호출로 세션을 중지하거나 `DatadogRum.stopView` 호출로 뷰를 중지하세요.
{% /alert %}
