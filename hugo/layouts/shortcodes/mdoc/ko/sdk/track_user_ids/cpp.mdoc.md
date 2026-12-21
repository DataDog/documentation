## 사용자 정보 설정 {% #set-user-information %}

| 속성 | 유형 | 설명 |
| --- | --- | --- |
| `usr.id` | 문자열 | (필수) 고유 사용자 식별자입니다. |
| `usr.name` | 문자열 | (선택 사항) Datadog UI에 기본적으로 표시되는 사용자 친화적인 이름입니다. |
| `usr.email` | 문자열 | (선택 사항) 사용자 이름이 없는 경우 UI에 표시되는 사용자 이메일입니다. |

사용자 세션을 식별하려면 코어에서 `SetUserInfo`을 호출합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetUserInfo("1234", "John Doe", "john@doe.com");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_user_info(core, "1234", "John Doe", "john@doe.com", NULL);
```

{% /tab %}
{% /tabs %}

## 사용자 속성 추가 {% #add-user-properties %}

기존 사용자 정보를 대체하지 않고 현재 사용자에게 속성을 추가하려면 코어에서 `AddUserExtraInfo`를 호출합니다.

## 사용자 정보 삭제 {% #clear-user-information %}

사용자가 로그아웃할 때와 같이 모든 사용자 정보를 제거하려면 코어에서 `ClearUserInfo`을 호출합니다.

## 계정 정보 설정 {% #set-account-information %}

현재 세션에 계정(조직, 작업 공간 또는 테넌트 등)을 연결하려면 코어에서 `SetAccountInfo`을 호출합니다.

| 속성 | 유형 | 설명 |
| --- | --- | --- |
| `account.id` | 문자열 | (필수) 고유 계정 식별자입니다. |
| `account.name` | 문자열 | (선택 사항) Datadog UI에 표시되는 계정 이름입니다. |

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetAccountInfo("org-456", "Acme Corp");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_account_info(core, "org-456", "Acme Corp", NULL);
```

{% /tab %}
{% /tabs %}

현재 계정에 추가 속성을 병합하려면 `AddAccountExtraInfo`을 호출합니다.

## 계정 정보 삭제 {% #clear-account-information %}

모든 계정 정보를 제거하려면 코어에서 `ClearAccountInfo`을 호출합니다.
