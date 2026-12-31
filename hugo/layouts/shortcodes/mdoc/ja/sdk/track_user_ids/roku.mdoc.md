## ユーザー情報を設定する {% #set-user-information %}

| 属性   | 型   | 説明                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | 文字列 | (必須) 一意のユーザー識別子。                                             |
| `usr.name`  | 文字列 | (任意) RUM UI にデフォルトで表示される、ユーザーにわかりやすい名前。             |
| `usr.email` | 文字列 | (任意) ユーザー名がない場合に RUM UI に表示される、ユーザーのメールアドレス。|

ユーザーセッションを識別するには、SDK の初期化後に `datadogUserInfo` グローバルフィールドを設定します。例: 

```text
    m.global.setField("datadogUserInfo", { id: 42, name: "Abcd Efg", email: "abcd.efg@example.com"})
```

## ユーザープロパティを追加する {% #add-user-properties %}

Roku SDK には、ユーザープロパティを追加するための個別の API は用意されていません。ユーザー情報を更新するには、すべての値を指定して `datadogUserInfo` フィールドを再度設定します。

## ユーザー情報をクリアする {% #clear-user-information %}

Roku SDK には、ユーザー情報をクリアするための API は用意されていません。
