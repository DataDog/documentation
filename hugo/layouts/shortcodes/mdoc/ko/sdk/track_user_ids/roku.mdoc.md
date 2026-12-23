## 사용자 정보 설정 {% #set-user-information %}

| 속성   | 유형   | 설명                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 문자열 | (필수) 고유 사용자 식별자입니다.                                              |
| `usr.name`  | 문자열 | (선택 사항) RUM UI에 기본적으로 표시되는, 사용자가 알아보기 쉬운 이름입니다.              |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 RUM UI에 표시되는 사용자 이메일입니다. |

사용자 세션을 식별하려면 SDK를 초기화한 후 `datadogUserInfo` 전역 필드를 설정합니다. 예를 들면 다음과 같습니다.

```text
    m.global.setField("datadogUserInfo", { id: 42, name: "Abcd Efg", email: "abcd.efg@example.com"})
```

## 사용자 속성 추가 {% #add-user-properties %}

Roku SDK는 사용자 속성을 추가하는 별도의 API를 제공하지 않습니다. 사용자 정보를 업데이트하려면 모든 값을 포함하여 `datadogUserInfo` 필드를 다시 설정합니다.

## 사용자 정보 지우기 {% #clear-user-information %}

Roku SDK는 사용자 정보를 지우는 API를 제공하지 않습니다.
