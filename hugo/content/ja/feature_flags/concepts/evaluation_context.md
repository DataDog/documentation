---
description: Datadog Feature Flags が評価コンテキストとターゲティングキーを使用して、対象に対するフラグを評価する方法を学びます。
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: ドキュメント
  text: ターゲティングルールとフィルター
- link: /feature_flags/concepts/traffic_splitting
  tag: ドキュメント
  text: トラフィックの分割とランダム化
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイド SDK
- link: /feature_flags/server/
  tag: ドキュメント
  text: Server-Side SDKs
title: 評価コンテキスト
---
## 概要 {#overview}

**評価コンテキスト**とは、フラグを評価する際に SDK が Datadog に渡す属性のセットです。Datadog Feature Flags は、ユーザー、セッション、デバイスなどの評価対象を記述する属性のフラットなマップである [OpenFeature][1] の評価コンテキストを使用します。[ターゲティングルール][2]と[パーセンテージロールアウト][3]は、これらの属性を読み取って、対象がどのバリアントを受け取るかを決定します。

評価コンテキストがない場合でも、SDK はブール値のオン/オフフラグを評価できます。対象の属性でフィルタリングするターゲティングルールに適合するかどうかを判定したり、その対象に対して一貫したロールアウトの割り当てを行ったりすることはできません。

## ターゲティングキー {#the-targeting-key}

`targetingKey`は、評価コンテキストにおける主要な識別子です。これは通常、ユーザー ID、セッション ID、またはデバイス ID です。Datadog は [決定論的ランダム化][3] に `targetingKey` を使用するため、同じ対象には同じフラグについて常に同じバリアントが割り当てられます。

セッションをまたいで同じ対象に安定した一貫性のある識別子を使用します。ログアウトした対象や匿名の対象には、`targetingKey` を省略したりセッションごとに再生成したりせず、ローカルストレージや `SharedPreferences` に保存した UUID などの永続的な識別子を使用します。

## コンテキスト属性 {#context-attributes}

`targetingKey`以外にも、評価コンテキストには`user_role`、`country`、`tier`などの追加属性を含めることができます。ターゲティングルールの[フィルター][2]でこれらの属性を参照し、各バリアントを表示する対象を制御します。サイズと数の制限については、[属性の制限](#attribute-limits)を参照します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性をフラットなプリミティブ値 (文字列、数値、ブール値) にする必要があります。ネストされたオブジェクトや配列はサポートされていません。SDK によっては、これらが原因でフラグ割り当てリクエストが失敗し、フラグがデフォルト値を返したり、エクスポージャーデータが破棄されたりすることがあります。</div>

### 属性の制限 {#attribute-limits}

Datadog は、評価コンテキストの属性に以下の制限を適用します。フラグ評価ではコンテキスト内のすべての属性が使用され、これらの制限は Datadog が保存するエクスポージャーデータと評価データに影響します。

| 制限 | 値 | 制限を超えた場合 |
|---|---|---|
| コンテキストごとの属性数 | 256 | Datadog は 256 個の属性を保持し、残りはエクスポージャーデータおよび評価データから除外します。|
| 文字列属性値の長さ | 256 文字 | Datadog は評価データからその属性を除外します。エクスポージャーデータには保持されます。|
| 評価コンテキストを含むイベントサイズ | 256 KB | ブラウザ SDK はイベントを破棄します。Android SDK は 512 KB を超えるイベントを、iOS SDK は 1 MB を超えるイベントを破棄します。Datadog は 1 MB を超えるイベントをすべて破棄します。|

長い自由形式の文字列を避け、これらの制限内に収めるために、ターゲティングルールで参照する属性や分析に必要な属性のみを含めます。

### 評価コンテキストの例 {#example-evaluation-context}

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: 'user-123',
  user_role: 'admin',
  country: 'US',
  tier: 'premium',
};
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "user_id": "user-123",
        "user_role": "admin",
        "country": "US",
        "tier": "premium",
    },
)
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
evalCtx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "user_id":   "user-123",
        "user_role": "admin",
        "country":   "US",
        "tier":      "premium",
    },
)
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

## クライアントサイドとサーバーサイドのコンテキスト {#client-side-vs-server-side-context}

クライアント SDK とサーバー SDK では、評価コンテキストの設定方法が異なります。

- **クライアントサイド SDK**は、SDK インスタンスに対して単一のグローバル評価コンテキストを保持します。初期化時に一度設定し、ユーザーのログイン後など、対象の属性が変更されたときに `OpenFeature.setContext()` を呼び出して更新します。それ以降のすべてのフラグ評価では、更新されたコンテキストが使用されます。
- **サーバーサイド SDK**は、グローバルなコンテキストを保持しません。現在のユーザーまたはセッションに基づいて、受信リクエストごとに評価コンテキストを構築し、そのリクエストに対するすべてのフラグ評価呼び出しに明示的に渡します。リクエスト内の評価全体で同じコンテキストオブジェクトを再利用し、対象の属性が変更された場合にのみ再構築します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/evaluation-context
[2]: /ja/feature_flags/concepts/targeting_rules/
[3]: /ja/feature_flags/concepts/traffic_splitting/