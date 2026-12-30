Roku SDK が自動的に取得する [デフォルトの RUM 属性][1] に加えて、カスタム属性などのコンテキスト情報を RUM イベントに追加できます。カスタム属性を使用すると、観測されたユーザーの行動に関する情報 (カートの金額、加盟店のランク、広告キャンペーンなど) を、コードレベルの情報 (バックエンドサービス、セッションタイムライン、エラーログ、ネットワークの健全性など) と組み合わせてフィルタリングやグループ化を行えます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、用途を絞った小規模な情報を扱うことを目的としています。完全な HTTP レスポンスペイロードなどの大きなオブジェクトを付加すると、イベントサイズが大幅に増加し、パフォーマンスに影響する可能性があるため、付加しないでください。
{% /alert %}

## グローバル属性の追加{% #add-global-attributes %}

すべての RUM イベントにカスタム属性を追加するには、`datadogContext` グローバルフィールドを設定します。フィールドを再度設定すると、以前の属性が置き換えられます: 

```text
    m.global.setField("datadogContext", { foo: "Some value", bar: 123})
```

**注**: 属性キー名にはスペースや特殊文字を使用しないでください。たとえば、`"Account Tier"` の代わりに `"account_tier"` を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## 個別のイベントへの属性の追加{% #add-attributes-to-individual-events %}

単一のビュー、アクション、リソース、またはエラーに情報を付加するには、[ナビゲーションの追跡][2]、[ユーザーインタラクションの追跡][3]、[エラーの追跡][4]、および [ネットワークリクエストの追跡][5] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=roku
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=roku
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=roku
[4]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=roku
[5]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=roku
