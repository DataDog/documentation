## 사용자 정보 설정 {% #set-user-information %}

| 속성 | 유형 | 설명 |
|---|---|---|
| `usr.id` | 문자열 | (필수) 고유 사용자 식별자입니다. |
| `usr.name` | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다. |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |

```csharp
// Set the user (id is required)
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

## 사용자 속성 추가 {% #add-user-properties %}

현재 사용자에게 추가 필드를 첨부하려면 `AddUserExtraInfo`을 사용하세요. 필드는 기존 사용자 정보와 병합됩니다.

```csharp
DdSdk.AddUserExtraInfo(new Dictionary<string, object> { { "subscription", "annual" } });
```

## 사용자 정보 지우기 {% #clear-user-information %}

예를 들어 로그아웃 시 사용자 정보를 지우려면 `ClearUserInfo`을 사용하세요.

```csharp
DdSdk.ClearUserInfo();
```

## 계정 정보 설정 {% #set-account-information %}

B2B 애플리케이션의 경우, `DdSdk.SetAccountInfo`는 모든 이벤트에 계정 식별 정보를 첨부합니다. 사용자 정보 대신 사용하지 말고 사용자 정보와 함께 사용하세요.

| 속성      | 유형   | 설명                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 문자열 | (필수) 고유 계정 식별자입니다.                       |
| `account.name` | 문자열 | (선택 사항) RUM UI에 표시되는 계정의 알아보기 쉬운 이름입니다.  |

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });

DdSdk.AddAccountExtraInfo(new Dictionary<string, object> { { "region", "us-east" } });
```

추가 정보 사전에 전달된 키는 `account` 속성에 추가되므로, `tier`는 `account.tier`로 보고됩니다. `AddAccountExtraInfo` 전에 `SetAccountInfo`을 호출하세요. 계정이 존재하기 전에 추가 정보를 추가해도 아무런 효과가 없습니다.

## 계정 정보 지우기 {% #clear-account-information %}

계정 정보를 제거하려면 `ClearAccountInfo`을 사용하세요.

```csharp
DdSdk.ClearAccountInfo();
```
