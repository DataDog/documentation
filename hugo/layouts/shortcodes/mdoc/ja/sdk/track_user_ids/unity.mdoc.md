{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="RUM (リアルユーザーモニタリング) UI (ユーザーインターフェース) のユーザー API (アプリケーションプログラミングインターフェース)" style="width:90%" /%}

## ユーザー情報を設定する{% #set-user-information %}

| 属性| 型| 説明|
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列| (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列| (任意) RUM UI でデフォルトで表示される、ユーザーにわかりやすい名前。             |
| `usr.email` | 文字列| (任意) ユーザー名がない場合に RUM UI に表示されるユーザーのメールアドレス。|

ユーザーセッションを識別するには、`SetUserInfo` を使用します。例:

```csharp
DatadogSdk.Instance.SetUserInfo("1234", "John Doe", "john@doe.com");
```

## ユーザープロパティを追加する{% #add-user-properties %}

現在のユーザーにカスタム属性を追加するには、`AddUserExtraInfo` を使用します。この追加情報は、ログ、トレース、および RUM イベントに自動的に適用されます。既存の属性を削除するには、それを `null` に設定します。

```csharp
DatadogSdk.Instance.AddUserExtraInfo(new ()
{
 { "attribute_1", "foo" },
 { "attribute_2", null },
});
```

## ユーザー情報をクリアする{% #clear-user-information %}

Unity SDK (ソフトウェア開発キット) のドキュメントには、ユーザー情報をクリアするための専用 API は記載されていません。個々のユーザープロパティを削除するには、`AddUserExtraInfo` を使用してそれらを `null` に設定します。
