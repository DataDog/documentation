## ユーザー情報を設定する {% #set-user-information %}

| 属性 | 型 | 説明 |
| --- | --- | --- |
| `usr.id` | 文字列 | (必須) 一意のユーザー識別子。|
| `usr.name` | 文字列 | (任意) Datadog UI でデフォルトで表示される、ユーザーフレンドリーな名前。|
| `usr.email` | 文字列 | (任意) ユーザー名が設定されていない場合に UI に表示される、ユーザーのメールアドレス。|

ユーザーセッションを識別するには、コアで `SetUserInfo` を呼び出します。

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

## ユーザープロパティを追加する {% #add-user-properties %}

既存のユーザー情報を置き換えることなく現在のユーザーに追加のプロパティを追加するには、コアで `AddUserExtraInfo` を呼び出します。

## ユーザー情報をクリアする {% #clear-user-information %}

ユーザーがサインアウトする場合など、ユーザー情報をすべて削除するには、コアで `ClearUserInfo` を呼び出します。

## アカウント情報を設定する {% #set-account-information %}

アカウント (組織、ワークスペース、テナントなど) を現在のセッションに関連付けるには、コアで `SetAccountInfo` を呼び出します。

| 属性 | 型 | 説明 |
| --- | --- | --- |
| `account.id` | 文字列 | (必須) 一意のアカウント識別子。|
| `account.name` | 文字列 | (任意) Datadog UI に表示されるアカウント名。|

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

追加のプロパティを現在のアカウントにマージするには、`AddAccountExtraInfo` を呼び出します。

## アカウント情報をクリアする {% #clear-account-information %}

アカウント情報をすべて削除するには、コアで `ClearAccountInfo` を呼び出します。
