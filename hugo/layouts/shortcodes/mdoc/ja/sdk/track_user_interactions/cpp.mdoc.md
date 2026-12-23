## ユーザーの操作を自動的に追跡する {% #automatically-track-user-interactions %}

C++ SDK は、ユーザーの操作を自動的に追跡しません。次のセクションで説明するように、アクションを手動で追跡します。

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

アクションは、現在のビューのコンテキストでユーザーの操作を記録します。SDK は 2 種類をサポートしています。

- **離散アクション** (`AddAction`): ボタンの押下などの瞬間的なイベント。明示的な停止は必要ありません。
- **継続アクション** (`StartAction` / `StopAction`): ドラッグやスクロールなど、最大 10 秒間続くイベント。

利用可能なアクションタイプは、`Tap`、`Click`、`Scroll`、`Swipe`、および`Custom`です。`Custom` 以外のアクションは一度に 1 つしかアクティブにできませんが、タイプが `Custom` の `AddAction` は、他のアクティブなアクションに関係なく常に受け入れられます。

{% tabs %}
{% tab label="C++" %}

```cpp
// Record a discrete button tap
rum->AddAction(datadog::RumActionType::Tap, "confirm_button");

// Record the start and end of a scroll
rum->StartAction(datadog::RumActionType::Scroll, "item_list");
// ... user scrolls ...
rum->StopAction(datadog::RumActionType::Scroll);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record a discrete button tap */
dd_rum_add_action(rum, DD_RUM_ACTION_TYPE_TAP, "confirm_button", NULL);

/* Record the start and end of a scroll */
dd_rum_start_action(rum, DD_RUM_ACTION_TYPE_SCROLL, "item_list", NULL);
/* ... user scrolls ... */
dd_rum_stop_action(rum, DD_RUM_ACTION_TYPE_SCROLL, NULL, NULL);
```

{% /tab %}
{% /tabs %}

収集される属性については、[収集データ][1]を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=cpp#action
