{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI의 사용자 API" style="width:90%" /%}

## 사용자 정보 설정 {% #set-user-information %}

| 속성       | 유형   | 설명                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 문자열 | (필수) 고유 사용자 식별자입니다.                                              |
| `usr.name`  | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는 사용자 친화적인 이름입니다.              |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |

사용자 세션을 식별하려면 `SetUserInfo`을 사용하세요. 예를 들면 다음과 같습니다.

```csharp
DatadogSdk.Instance.SetUserInfo("1234", "John Doe", "john@doe.com");
```

## 사용자 속성 추가 {% #add-user-properties %}

현재 사용자에게 사용자 지정 속성을 추가하려면 `AddUserExtraInfo`을 사용하세요. 이 추가 정보는 로그, 추적 및 RUM 이벤트에 자동으로 적용됩니다. 기존 속성을 제거하려면 `null`로 설정하세요.

```csharp
DatadogSdk.Instance.AddUserExtraInfo(new ()
{
 { "attribute_1", "foo" },
 { "attribute_2", null },
});
```

## 사용자 정보 지우기 {% #clear-user-information %}

Unity SDK에는 사용자 정보를 지우기 위한 전용 API가 문서화되어 있지 않습니다. 개별 사용자 속성을 제거하려면 `AddUserExtraInfo`을 사용하여 `null`로 설정하세요.
