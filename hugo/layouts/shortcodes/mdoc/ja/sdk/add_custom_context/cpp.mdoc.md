カスタム属性は、RUM イベントに付与してアプリケーション固有のコンテキストで補強するためのキーと値のペアです。これらはグローバルまたはビュー単位でスコープを設定できるほか、個々のアクション、リソース、エラー、または操作に適用することも可能です。

## グローバル属性の追加{% #add-global-attributes %}

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、少量の特定の情報に使用することを目的としています。イベントサイズが大幅に増加してパフォーマンスに影響する可能性があるため、HTTP レスポンスのペイロード全体などの大きなオブジェクトは付与しないでください。
{% /alert %}

その時点以降に送信されるすべての RUM イベントにカスタム属性を適用するには、`AddAttribute`を使用します。属性を 1 つ削除するには、`RemoveAttribute`を使用します: 

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddAttribute("account.tier", datadog::Attribute::String("premium"));
rum->AddAttribute("feature.new_ui", datadog::Attribute::Bool(true));

// Remove a global attribute
rum->RemoveAttribute("feature.new_ui");
```
{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t tier_attr = dd_attribute_string("premium");
dd_rum_add_attribute(rum, "account.tier", &tier_attr);
dd_attribute_free(&tier_attr);

/* Remove a global attribute */
dd_rum_remove_attribute(rum, "feature.new_ui");
```
{% /tab %}
{% /tabs %}

**注**: 属性のキー名には、スペースや特殊文字を使用しないでください。例えば、`"Account Tier"`の代わりに`"account_tier"`を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## ビュー属性の追加{% #add-view-attributes %}

ビュー属性は現在のビューのみに付与され、後続のビューには引き継がれません。ビュー属性とグローバル属性で同じキーが使用されている場合、ビュー属性が優先されます。

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddViewAttribute("ui.variant", datadog::Attribute::String("A"));

// Remove a view attribute
rum->RemoveViewAttribute("ui.variant");
```

{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t variant_attr = dd_attribute_string("A");
dd_rum_add_view_attribute(rum, "ui.variant", &variant_attr);
dd_attribute_free(&variant_attr);

/* Remove a view attribute */
dd_rum_remove_view_attribute(rum, "ui.variant");
```

{% /tab %}
{% /tabs %}

## 個別のイベントへの属性の追加{% #add-attributes-to-individual-events %}

単一のビュー、アクション、リソース、またはエラーに属性を付与するには、対応するトラッキング呼び出しにそれらを渡します。[ナビゲーションのトラッキング][1]、[ユーザーインタラクションのトラッキング][2]、[エラーのトラッキング][3]、および[ネットワークリクエストのトラッキング][4]を参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=cpp
[2]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=cpp
[3]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=cpp
