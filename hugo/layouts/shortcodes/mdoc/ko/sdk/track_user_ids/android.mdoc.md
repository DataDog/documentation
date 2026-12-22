## 사용자 정보 설정 {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI의 세션 사용자 속성" /%}

| 속성   | 유형   | 설명                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 문자열 | (필수) 고유 사용자 식별자입니다.                                              |
| `usr.name`  | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다.              |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |

사용자 세션을 식별하려면 `setUserInfo` API를 사용합니다. 예:

```kotlin
Datadog.setUserInfo("1234", "John Doe", "john@doe.com")
```

## 사용자 속성 추가 {% #add-user-properties %}

이미 설정한 사용자 정보에 속성을 추가하려면 `addUserProperties` API를 사용합니다.

```kotlin
Datadog.addUserProperties(mapOf("plan" to "premium"))
```

## 사용자 정보 지우기 {% #clear-user-information %}

사용자 정보를 지우려면(예: 사용자가 로그아웃할 때) `clearUserInfo` API를 사용합니다.

```kotlin
Datadog.clearUserInfo()
```

## 계정 정보 설정 {% #set-account-information %}

애플리케이션을 조직, 작업 공간 또는 테넌트에서 사용하는 경우, 다음을 수행할 수 있도록 RUM 세션에 계정 정보를 추가합니다.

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

```kotlin
Datadog.setAccountInfo("acct-1234", "Acme Corp", mapOf("tier" to "enterprise"))
```

`extraInfo`에 전달된 키는 `account` 속성에 추가되므로 `tier` 항목은 `account.tier` 항목으로 보고됩니다.

이미 설정한 계정에 속성을 추가하려면 `addAccountExtraInfo` 메서드를 사용합니다. 먼저 `setAccountInfo` 메서드를 호출합니다. 계정이 없는 상태에서 추가 정보를 입력해도 효과가 없습니다.

```kotlin
Datadog.addAccountExtraInfo(mapOf("seats" to 42))
```

계정 정보는 RUM 이벤트, 로그, 추적 및 충돌 보고서에 첨부됩니다.

## 계정 정보 지우기 {% #clear-account-information %}

계정을 지우려면(예: 사용자가 로그아웃할 때) `clearAccountInfo`을 사용합니다.

```kotlin
Datadog.clearAccountInfo()
```

{% alert level="info" %}
계정을 지우면 활성 세션 및 활성 뷰의 `account` 속성이 비워집니다. 이미 수집된 데이터에 계정 정보를 유지하려면 지우기 전에 `GlobalRumMonitor.get().stopSession()`으로 세션을 중지하거나 `GlobalRumMonitor.get().stopView()`으로 뷰를 중지합니다.
{% /alert %}
