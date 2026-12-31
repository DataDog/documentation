.NET MAUI SDK によってキャプチャされる[デフォルトの RUM 属性][1]に加え、機能フラグ、実験 ID、プラン階層、その他のビジネス属性などのコンテキスト情報を、SDK が送信するイベントに付加できます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、小さく的を絞った情報に使用することを目的としています。完全な HTTP レスポンスペイロードなどの大きなオブジェクトを付加すると、イベントのサイズが大幅に増加してパフォーマンスに影響する可能性があるため、付加しないでください。
{% /alert %}

## グローバル属性の追加{% #add-global-attributes %}

グローバル属性は、SDK が送信するすべての RUM、Log、Trace イベントに付加されます。

```csharp
// Add one attribute
DdSdk.AddAttribute("plan", "premium");

// Add several at once
DdSdk.AddAttributes(new Dictionary<string, object>
{
    { "plan", "premium" },
    { "experiment", "new-checkout-flow" }
});

// Remove one
DdSdk.RemoveAttribute("experiment");

// Remove several
DdSdk.RemoveAttributes(new List<string> { "plan", "experiment" });
```

**注**: 属性キー名にはスペースや特殊文字を使用しないでください。例えば、`"account_tier"` を使用し、`"Account Tier"` は使用しません。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## ビュー属性の追加{% #add-view-attributes %}

`AddViewAttribute` および `RemoveViewAttribute` は、アクティブなビューイベントにキーと値のペアを付加します。`AddViewAttribute` は、SDK によってビューが開始された **後**に呼び出します。自動ビュートラッキングが有効な場合は、ページの `OnNavigatedTo` をオーバーライドします(コンストラクターや `OnAppearing` ではありません)。`OnNavigatedTo` が実行されるまでに、SDK はすでに遷移先に対して `StartView` を呼び出しているため、属性は正しいビューに付加されます。

```csharp
protected override void OnNavigatedTo(NavigatedToEventArgs args)
{
    base.OnNavigatedTo(args);
    DdRum.AddViewAttribute("screen_variant", "A");
}

// Later, to remove it:
DdRum.RemoveViewAttribute("screen_variant");
```

## 個別のイベントへの属性の追加{% #add-attributes-to-individual-events %}

カスタムビュー、アクション、リソース、エラー、タイミングを追跡するには、[ナビゲーションの追跡][2]、[ユーザーインタラクションの追跡][3]、[ネットワークリクエストの追跡][4]、[エラーの追跡][5]、および[UI レイテンシーの追跡][6]を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[6]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui
