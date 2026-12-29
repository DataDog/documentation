Android SDK が自動的に取得する[デフォルトの RUM 属性][1]に加えて、カスタム属性などのコンテキスト情報を RUM イベントに追加できます。カスタム属性を使用すると、観測されたユーザーの行動に関する情報(カートの金額、加盟店のランク、広告キャンペーンなど)を、コードレベルの情報(バックエンドサービス、セッションタイムライン、エラーログ、ネットワークの健全性など)と組み合わせてフィルタリングやグループ化を行うことができます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、小規模で対象を絞った情報に使用することを目的としています。イベントサイズが大幅に増加し、パフォーマンスに影響する可能性があるため、HTTP レスポンスの全ペイロードのような大きなオブジェクトを添付しないでください。
{% /alert %}

## グローバル属性の追加{% #add-global-attributes %}

今後のすべての RUM イベントに属性を追加する、または属性を削除するには、`addAttribute` と `removeAttribute` を使用します: 

```kotlin
// Adds an attribute to all future RUM events
GlobalRumMonitor.get().addAttribute(key, value)

// Removes an attribute from all future RUM events
GlobalRumMonitor.get().removeAttribute(key)
```

**注**: 属性のキー名には、スペースや特殊文字を使用しないでください。例えば、`"Account Tier"` ではなく `"account_tier"` を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## 個別のイベントへの属性の追加{% #add-attributes-to-individual-events %}

単一のビュー、アクション、リソース、またはエラーに属性を追加するには、そのイベントを追跡する際に属性を渡します。参照:

- [ナビゲーションの追跡][2]
- [Track User Interactions][3]
- [ネットワークリクエストの追跡][4]
- [Track Errors][5]

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=android
