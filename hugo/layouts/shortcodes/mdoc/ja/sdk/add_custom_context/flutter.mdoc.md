Datadog Flutter SDK が自動的に取得する[デフォルトの RUM 属性][1]に加え、コンテキスト情報(カスタム属性など)を RUM イベントに追加することで、Datadog 内でのオブザーバビリティを強化できます。

カスタム属性を使用すると、観測されたユーザーの行動に関する情報(カートの合計金額、加盟店ランク、広告キャンペーンなど)を、コードレベルの情報(バックエンドサービス、セッションタイムライン、エラーログ、ネットワークの健全性など)と組み合わせてフィルタリングやグループ化を行うことができます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、特定の目的に絞った少量の情報に使用することを目的としています。イベントサイズが大幅に増加し、パフォーマンスに影響する可能性があるため、HTTP レスポンスの全ペイロードのような大きなオブジェクトは付加しないでください。
{% /alert %}

## グローバル属性の追加{% #add-global-attributes %}

グローバル属性は、設定後に送信されるすべての RUM イベントに付加されます。

* 属性を追加または更新するには、`addAttribute`を使用します。
* 属性を削除するには、`removeAttribute`を使用します。

```dart
// Add or update a global attribute
DatadogSdk.instance.rum?.addAttribute('cart_value', 42.5);

// Remove a global attribute
DatadogSdk.instance.rum?.removeAttribute('cart_value');
```

**注**: 属性のキー名には、スペースや特殊文字を使用しないでください。例として、`"Account Tier"`ではなく`"account_tier"`を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## 個別のイベントへの属性の追加{% #add-attributes-to-individual-events %}

単一のビュー、アクション、エラー、またはリソースに属性を追加するには、そのイベントを追跡する際に属性を渡します。詳細については、以下を参照してください。

- [ナビゲーションの追跡][2]
- [Track User Interactions][3]
- [Track Errors][4]
- [ネットワークリクエストの追跡][5]

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=flutter
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=flutter
[4]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[5]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
