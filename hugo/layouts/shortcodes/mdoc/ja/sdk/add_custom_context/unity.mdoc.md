Datadog Unity SDK が自動的に取得する [デフォルトの RUM(リアルユーザーモニタリング) 属性][1] に加え、コンテキスト情報 (カスタム属性など) を RUM イベントに追加することで、Datadog 内での可観測性を高めることができます。

カスタム属性を使用すると、観測されたユーザーの行動に関する情報 (カートの合計金額、加盟店ランク、広告キャンペーンなど) を、コードレベルの情報 (バックエンドサービス、セッションタイムライン、エラーログ、ネットワークの健全性など) と組み合わせてフィルタリングやグループ化を行うことができます。

{% alert level="info" %}
カスタム属性は、ID(識別子)、フラグ、短いラベルなど、少量で用途を絞った情報に使用することを目的としています。HTTP(ハイパーテキスト転送プロトコル) レスポンスのペイロード全体のような大きなオブジェクトは、イベントサイズが大幅に増加してパフォーマンスに影響を与える可能性があるため、付与しないでください。
{% /alert %}

## グローバル属性の追加 {% #add-global-attributes %}

グローバル属性を追加または更新するには、`AddAttribute` を使用します。削除するには、`RemoveAttribute` を使用します:

```csharp
// Add or update a global attribute
DatadogSdk.Instance.Rum.AddAttribute("cart_value", 42.5);

// Remove a global attribute
DatadogSdk.Instance.Rum.RemoveAttribute("cart_value");
```

**注**: 属性のキー名には、スペースや特殊文字を使用しないでください。例えば、`"Account Tier"` の代わりに `"account_tier"` を使用します。スペースや特殊文字を含むキーは、Datadog UI(ユーザーインターフェース) でファセットとして使用できません。

## 個別のイベントへの属性の追加 {% #add-attributes-to-individual-events %}

単一のビュー、アクション、リソース、またはエラーに属性を付与するには、それらを対応するトラッキング呼び出しに渡します。[ナビゲーションの追跡][2]、[ユーザーインタラクションの追跡][3]、[エラーの追跡][4]、および[ネットワークリクエストの追跡][5]を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=unity
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=unity
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=unity
[4]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity
[5]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=unity
