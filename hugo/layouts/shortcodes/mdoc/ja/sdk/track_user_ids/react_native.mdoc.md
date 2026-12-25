{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI のユーザー API" /%}

## ユーザー情報を設定{% #set-user-information %}

| 属性   | タイプ   | 説明                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列 | (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列 | (任意) RUM UI にデフォルトで表示される、ユーザーのわかりやすい名前。             |
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示されるユーザーのメールアドレス。|
| `usr.extraInfo` | オブジェクト | (任意) サブスクリプションの種類など、RUM セッションにおけるユーザーの状況をより詳しく示すユーザー固有の情報をカスタム属性として含めます。|

ユーザーセッションを識別するには、`setUserInfo` API を使用します。例:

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

## ユーザープロパティを追加{% #add-user-properties %}

ユーザー情報を追加または更新するには、`addUserExtraInfo` を使用して既存のユーザーの詳細を変更します。

```js
DdSdkReactNative.addUserExtraInfo({
    hasPaid: 'true'
});
```

## ユーザー情報をクリア{% #clear-user-information %}

ユーザー情報をクリアするには (ユーザーがサインアウトする場合など)、`clearUserInfo` API を呼び出します。

```js
DdSdkReactNative.clearUserInfo();
```

## アカウント情報を設定{% #set-account-information %}

アプリケーションが組織、ワークスペース、またはテナントによって使用されている場合は、RUM セッションにアカウント情報を追加して、次のことを行います。

* アカウント別にパフォーマンスとエラーを分析する
* 問題による影響が最も大きいアカウントを把握する
* アカウントの価値に基づいて修正の優先順位を付ける

ユーザー情報に加えてアカウント情報を追加します。これはユーザー情報に取って代わるものではありません。

SDK はこれらの属性を報告します。

| 属性      | タイプ   | 説明                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 文字列 | (必須) 一意のアカウント識別子。                      |
| `account.name` | 文字列 | (任意) RUM UI に表示される、アカウントのわかりやすい名前。 |

アカウントを識別するには、`setAccountInfo` API を使用します。例:

```js
DdSdkReactNative.setAccountInfo({
    id: 'acct-1234',
    name: 'Acme Corp',
    extraInfo: {
        tier: 'enterprise'
    }
});
```

`extraInfo` で渡されたキーは `account` 属性に追加されるため、`tier` は `account.tier` として報告されます。

すでに設定したアカウントに属性を追加するには、`addAccountExtraInfo` を使用します。最初に `setAccountInfo` を呼び出します。アカウントが設定されていない場合、SDK は追加のアカウント情報を無視し、警告をログに記録します。

```js
DdSdkReactNative.addAccountExtraInfo({
    seats: 42
});
```

アカウント情報は、RUM イベント、ログ、およびトレースに添付されます。

## アカウント情報のクリア{% #clear-account-information %}

アカウント情報をクリアするには (ユーザーがサインアウトする場合など)、`clearAccountInfo` を使用します:

```js
DdSdkReactNative.clearAccountInfo();
```

{% alert level="info" %}
アカウントをクリアすると、アクティブなセッションおよびアクティブなビューの `account` 属性が空になります。すでに収集されたデータに付与されたアカウント情報を保持するには、クリアする前にセッションまたはビューを停止します。
{% /alert %}
