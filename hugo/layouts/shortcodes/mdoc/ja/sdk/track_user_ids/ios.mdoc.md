## ユーザー情報の設定 {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM UI のユーザー API" /%}

| 属性   | 型   | 説明                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列 | (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列 | (任意) RUM UI にデフォルトで表示される、ユーザーにわかりやすい名前。             |
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示される、ユーザーのメールアドレス。|

ユーザーセッションを識別するには、`Datadog.setUserInfo(id:name:email:)` APIを使用します。

例:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setUserInfo(id: "1234", name: "John Doe", email: "john@doe.com")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setUserInfoWithUserId:@"1234" name:@"John Doe" email:@"john@doe.com" extraInfo:@{}];
```

{% /tab %}
{% /tabs %}

## ユーザープロパティの追加 {% #add-user-properties %}

以前に設定したプロパティにユーザープロパティを追加するには、`Datadog.addUserExtraInfo(_:)` APIを使用します。

```swift
import DatadogCore

Datadog.addUserExtraInfo(["company": "Foo"])
```

## ユーザー情報のクリア {% #clear-user-information %}

ユーザー情報をクリアするには (ユーザーがサインアウトしたときなど)、`Datadog.clearUserInfo()` API を使用します。

```swift
import DatadogCore

Datadog.clearUserInfo()
```

## アカウント情報の設定 {% #set-account-information %}

アプリケーションを組織、ワークスペース、またはテナントが使用する場合は、RUM セッションにアカウント情報を追加して、次のことを行います: 

* アカウント別にパフォーマンスとエラーを分析する
* どのアカウントが問題の影響を最も受けているかを把握する
* アカウントの価値に基づいて修正の優先順位を付ける

ユーザー情報に加えてアカウント情報を追加します。これはユーザー情報に置き換わるものではありません。

SDK は以下の属性を報告します。

| 属性      | 型   | 説明                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 文字列 | (必須) 一意のアカウント識別子。                      |
| `account.name` | 文字列 | (任意) RUM UI に表示される、アカウントのわかりやすい名前。 |

アカウントを識別するには、`Datadog.setAccountInfo(id:name:extraInfo:)` APIを使用します。

例:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setAccountInfo(id: "acct-1234", name: "Acme Corp", extraInfo: ["tier": "enterprise"])
```

すでに設定したアカウントに属性を追加するには、`Datadog.addAccountExtraInfo(_:)`を使用します。最初に `Datadog.setAccountInfo(id:name:extraInfo:)` を呼び出します。アカウントが存在する前に追加情報を追加しても、効果はありません。

```swift
Datadog.addAccountExtraInfo(["seats": 42])
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setAccountInfoWithAccountId:@"acct-1234" name:@"Acme Corp" extraInfo:@{@"tier": @"enterprise"}];
```

すでに設定したアカウントに属性を追加するには、`addAccountExtraInfo:`を使用します。最初に `setAccountInfoWithAccountId:name:extraInfo:` を呼び出します。アカウントが存在する前に追加情報を追加しても、効果はありません。

```objective-c
[DDDatadog addAccountExtraInfo:@{@"seats": @42}];
```

{% /tab %}
{% /tabs %}

`extraInfo`で渡されたキーは`account`属性に追加されるため、`tier`は`account.tier`として報告されます。

アカウント情報は、RUM イベント、ログ、トレース、およびクラッシュレポートに添付されます。

## アカウント情報のクリア {% #clear-account-information %}

アカウントをクリアするには (ユーザーがサインアウトしたときなど)、`Datadog.clearAccountInfo()` を使用します。

{% tabs %}
{% tab label="Swift" %}

```swift
Datadog.clearAccountInfo()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog clearAccountInfo];
```

{% /tab %}
{% /tabs %}

{% alert level="info" %}
アカウントをクリアすると、アクティブなセッションおよびアクティブなビューの`account`属性が空になります。すでに収集されたデータのアカウントを保持するには、クリアする前に `RUMMonitor.shared().stopSession()` でセッションを停止するか、`stopView(viewController:attributes:)` でビューを停止します。
{% /alert %}
