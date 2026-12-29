## ユーザー情報を設定する {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI におけるセッションのユーザー属性" /%}

| 属性   | 型   | 説明                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列 | (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列 | (任意) RUM UI にデフォルトで表示される、分かりやすいユーザー名。             |
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示される、ユーザーのメールアドレス。|

ユーザーセッションを識別するには、`setUserInfo` API を使用します。例:

```kotlin
Datadog.setUserInfo("1234", "John Doe", "john@doe.com")
```

## ユーザープロパティを追加する {% #add-user-properties %}

すでに設定したユーザー情報にプロパティを追加するには、`addUserProperties` API を使用します。

```kotlin
Datadog.addUserProperties(mapOf("plan" to "premium"))
```

## ユーザー情報をクリアする {% #clear-user-information %}

ユーザー情報をクリアするには (たとえば、ユーザーがサインアウトしたとき)、`clearUserInfo` API を使用します。

```kotlin
Datadog.clearUserInfo()
```

## アカウント情報を設定する {% #set-account-information %}

アプリケーションが組織、ワークスペース、またはテナントによって使用されている場合は、RUM セッションにアカウント情報を追加して、次のことを行います。

* アカウント別にパフォーマンスとエラーを分析する
* どのアカウントが問題の影響を最も受けているかを把握する
* アカウントの価値に基づいて修正の優先順位を付ける

ユーザー情報に加えてアカウント情報を追加します。これはユーザー情報に取って代わるものではありません。

SDK はこれらの属性を送信します。

| 属性      | 型   | 説明                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 文字列 | (必須) 一意のアカウント識別子。                      |
| `account.name` | 文字列 | (任意) RUM UI に表示される、アカウントの分かりやすい名前。 |

アカウントを識別するには、`setAccountInfo` API を使用します。例:

```kotlin
Datadog.setAccountInfo("acct-1234", "Acme Corp", mapOf("tier" to "enterprise"))
```

`extraInfo` で渡されたキーは `account` 属性に追加されるため、`tier` は `account.tier` として送信されます。

すでに設定したアカウントに属性を追加するには、`addAccountExtraInfo` を使用します。最初に `setAccountInfo` を呼び出します。アカウントが存在する前に追加情報を設定しても、効果はありません。

```kotlin
Datadog.addAccountExtraInfo(mapOf("seats" to 42))
```

アカウント情報は、RUM イベント、ログ、トレース、およびクラッシュレポートに添付されます。

## アカウント情報をクリア {% #clear-account-information %}

アカウントをクリアするには (たとえば、ユーザーがサインアウトするとき)、`clearAccountInfo` を使用します:

```kotlin
Datadog.clearAccountInfo()
```

{% alert level="info" %}
アカウントをクリアすると、アクティブなセッションおよびアクティブなビューの `account` 属性が空になります。収集済みのデータに紐づくアカウント情報を保持するには、クリアする前に `GlobalRumMonitor.get().stopSession()` でセッションを停止するか、`GlobalRumMonitor.get().stopView()` でビューを停止します。
{% /alert %}
