## ユーザー情報を設定する {% #set-user-information %}

| 属性 | 型 | 説明 |
|---|---|---|
| `usr.id` | 文字列 | (必須) 一意のユーザー識別子。|
| `usr.name` | 文字列 | (任意) デフォルトで RUM UI に表示される、分かりやすいユーザー名。|
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示される、ユーザーのメールアドレス。 |

```csharp
// Set the user (id is required)
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

## ユーザープロパティを追加する {% #add-user-properties %}

現在のユーザーにフィールドを追加するには、`AddUserExtraInfo` を使用します。フィールドは既存のユーザー情報とマージされます。

```csharp
DdSdk.AddUserExtraInfo(new Dictionary<string, object> { { "subscription", "annual" } });
```

## ユーザー情報をクリアする {% #clear-user-information %}

サインアウト時などにユーザーをクリアするには、`ClearUserInfo` を使用します:

```csharp
DdSdk.ClearUserInfo();
```

## アカウント情報を設定する {% #set-account-information %}

B2B(企業間取引) アプリケーションでは、`DdSdk.SetAccountInfo` はすべてのイベントにアカウント識別情報を付与します。ユーザー情報の代わりに使用せず、ユーザー情報と併用します。

| 属性      | 型   | 説明                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | 文字列 | (必須) 一意のアカウント識別子。                      |
| `account.name` | 文字列 | (任意) RUM UI に表示される、アカウントの分かりやすい名前。  |

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });

DdSdk.AddAccountExtraInfo(new Dictionary<string, object> { { "region", "us-east" } });
```

追加情報ディクショナリで渡されたキーは `account` 属性に追加されるため、`tier` は `account.tier` として報告されます。`AddAccountExtraInfo` の前に `SetAccountInfo` を呼び出します。アカウントが存在する前に追加情報を追加しても効果はありません。

## アカウント情報をクリアする {% #clear-account-information %}

アカウント情報を削除するには、`ClearAccountInfo` を使用します:

```csharp
DdSdk.ClearAccountInfo();
```
