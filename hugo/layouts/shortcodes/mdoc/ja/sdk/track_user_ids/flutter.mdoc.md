{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM (リアルユーザーモニタリング) UI (ユーザーインターフェース) のユーザー API (アプリケーションプログラミングインターフェース)" style="width:90%" /%}

## ユーザー情報の設定{% #set-user-information %}

| 属性   | 型   | 説明                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列 | (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列 | (任意) RUM UI にデフォルトで表示される、ユーザーのわかりやすい名前。             |
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示されるユーザーのメールアドレス。|

ユーザーセッションを識別するには、`DatadogSdk.setUserInfo` を使用します。

例: 

```dart
DatadogSdk.instance.setUserInfo("1234", "John Doe", "john@doe.com");
```

## ユーザープロパティの追加{% #add-user-properties %}

ユーザーセッションにカスタム属性を追加できます。この追加情報は、ログ、トレース、および RUM イベントに自動的に適用されます。

既存の属性を削除するには、その属性を `null` に設定します。

例: 

```dart
DatadogSdk.instance.addUserExtraInfo({
 'attribute_1': 'foo',
 'attribute_2': null,
});
```

## ユーザー情報のクリア{% #clear-user-information %}

ユーザー情報をクリアするには (ユーザーがサインアウトする場合など)、`clearUserInfo` API を使用します (Flutter SDK (ソフトウェア開発キット) v2.12.0 以降が必要です): 

```dart
DatadogSdk.instance.clearUserInfo();
```

## アカウント情報の設定{% #set-account-information %}

アプリケーションが組織、ワークスペース、またはテナントによって使用されている場合は、RUM セッションにアカウント情報を追加することで、次のことができます。

* アカウント別にパフォーマンスとエラーを分析する
* どのアカウントが問題の影響を最も受けているかを把握する
* アカウントの価値に基づいて修正の優先順位を付ける

ユーザー情報に加えてアカウント情報を追加します。ユーザー情報に代わるものではありません。

SDK は以下の属性を報告します。

| 属性      | 型   | 説明                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 文字列 | (必須) 一意のアカウント識別子。                      |
| `account.name` | 文字列 | (任意) RUM UI に表示される、アカウントのわかりやすい名前。 |

アカウントを識別するには、`DatadogSdk.setAccountInfo` を使用します。

例: 

```dart
DatadogSdk.instance.setAccountInfo(
  id: 'acct-1234',
  name: 'Acme Corp',
  extraInfo: {'tier': 'enterprise'},
);
```

`extraInfo` で渡されたキーは `account` 属性に追加されるため、`tier` は `account.tier` として報告されます。

すでに設定したアカウントに属性を追加するには、`addAccountExtraInfo` を使用します。最初に `setAccountInfo` を呼び出します。アカウントが存在する前に追加情報を加えても効果はありません。既存の属性を削除するには、`null` に設定します。

```dart
DatadogSdk.instance.addAccountExtraInfo({
  'seats': 42,
});
```

アカウント情報は、RUM イベント、ログ、およびトレースに添付されます。

## アカウント情報をクリアする{% #clear-account-information %}

アカウントをクリアするには (ユーザーがサインアウトする場合など)、`clearAccountInfo` を使用します。

```dart
DatadogSdk.instance.clearAccountInfo();
```

{% alert level="info" %}
アカウントをクリアすると、アクティブなセッションとアクティブなビューの `account` 属性が空になります。すでに収集されたデータのアカウント情報を保持するには、クリアする前に `DatadogRum.stopSession` でセッションを停止するか、`DatadogRum.stopView` でビューを停止します。
{% /alert %}
