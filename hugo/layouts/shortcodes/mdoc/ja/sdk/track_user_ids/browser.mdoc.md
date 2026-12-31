{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI のユーザー API" /%}

| 属性  | 型 | 必須 |  説明                                                                                              |
|------------|------|------|----------------------------------------------------------------------------------------------------|
| `usr.id`    | 文字列 | はい | 一意のユーザー識別子。                                                                                 |
| `usr.name`  | 文字列 | いいえ | RUM UI にデフォルトで表示される、ユーザーにわかりやすい名前。                                                 |
| `usr.email` | 文字列 | いいえ | ユーザー名が設定されていない場合に RUM UI に表示される、ユーザーのメールアドレス。これは Gravatar の取得にも使用されます。|

**注**: `usr.email` と `usr.id` が定義されている場合でも、`usr.name` が設定されていないときは RUM UI に「Public User」と表示されます。

## ユーザー情報の設定 {% #set-user-information %}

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
{% tab label="CDN 非同期" %}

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

### ユーザー情報へのアクセス {% #access-user-information %}

`datadogRum.getUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getUser()
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

## ユーザープロパティの追加 {% #add-user-properties %}

ユーザープロパティを追加または上書きします:

`datadogRum.setUserProperty('<USER_KEY>', <USER_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

### ユーザープロパティの削除 {% #remove-a-user-property %}

`datadogRum.removeUserProperty('<USER_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeUserProperty('name')
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

## ユーザー情報のクリア {% #clear-user-information %}

`datadogRum.clearUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearUser()
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

## アカウント情報の設定 {% #set-account-information %}

ユーザーをアカウント(ユーザーが所属する企業や組織など)にグループ化するには、アカウント API を使用します。

以下の属性を使用できます:

| 属性      | 型   | 必須 | 説明                                                |
|----------------|--------|----------|--------------------------------------------------------------|
| `account.id`   | 文字列 | はい      | 一意のアカウント識別子。                                |
| `account.name` | 文字列 | いいえ       | RUM UI にデフォルトで表示される、アカウントのわかりやすい名前。|

### アカウントの識別 {% #identify-the-account %}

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
{% tab label="CDN 非同期" %}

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

### アカウント情報へのアクセス {% #access-account-information %}

`datadogRum.getAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getAccount()
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

### アカウントプロパティの追加または上書き {% #add-or-override-an-account-property %}

`datadogRum.setAccountProperty('<ACCOUNT_KEY>', <ACCOUNT_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

### アカウントプロパティの削除 {% #remove-an-account-property %}

`datadogRum.removeAccountProperty('<ACCOUNT_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeAccountProperty('name')
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

## アカウント情報のクリア {% #clear-account-information %}

`datadogRum.clearAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearAccount()
```

{% /tab %}
{% tab label="CDN 非同期" %}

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

## 未認証ユーザーの追跡 {% #track-unauthenticated-users %}

未認証の訪問者やまだログインしていないユーザーの場合、RUM SDK は `usr.anonymous_id` を使用してアクティビティを自動的に追跡します。これにより、認証を必要とせずにユーザーの行動を分析できます。

`usr.anonymous_id`は、ランダムに生成された UUID (v4) です。ユーザーの PII、IP アドレス、デバイスのフィンガープリント、またはハードウェア識別子から導出されるものではありません。

この ID には、以下のプロパティがあります:

- **有効期間**: Datadog セッション Cookie (`_dd_s_v2`) 内で、セッションをまたいで最大 1 年間保持されます。
- **スコープ**: ブラウザごと、およびドメインごと。シークレットモード、Cookie の消去、またはブラウザやデバイスの切り替えを行うと、新しい `anonymous_id` が生成されます。

ユーザーが `setTrackingConsent('not-granted')` で追跡の同意を取り消すか、Cookie を消去すると、ID はリセットされます。

**注**: `usr.anonymous_id` はデフォルトで有効になっています。無効にするには、`init` 設定で [`trackAnonymousUser: false`](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackanonymoususer) を設定します。
