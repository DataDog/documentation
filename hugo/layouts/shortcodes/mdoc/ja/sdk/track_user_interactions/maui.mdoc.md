## ユーザーの操作を自動的に追跡する {% #automatically-track-user-interactions %}

デフォルトでは、SDK はボタン、スイッチ、チェックボックス、ピッカー、ジェスチャーレコグナイザーに対するユーザーの操作を追跡します。`Button` と `ImageButton` のタップは `Pressed` で発生し(`Clicked` ではありません)、`Clicked` ハンドラーによるナビゲーションでアクティブなビューが切り替わる前に、アクションは遷移元のビューに記録されます。その結果、指を離す前にボタンの外へ指を滑らせて押すのをやめた場合も、タップとして記録されます。

自動アクション追跡を無効にするか、自動的に追跡されるアクションをフィルタリングまたは変更するには、`DdRumConfiguration` を設定します: 

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic action tracking
    AutomaticActionTracking = false,

    // Or filter or modify auto-tracked actions
    ActionEventMapper = (action) =>
    {
        if (action.Name.Contains("Debug")) return null;  // drop
        return action;
    },
});
```

### アクションターゲットの命名優先順位 {% #action-target-naming-priority %}

アクションターゲット名は、次の順序で解決されます。

1. `AutomationId`
2. `StyleId` (`x:Name` 属性)
3. コントロールのタイプ名

`ActionEventMapper` を使用して、解決された名前をさらに上書きします。

### 既知の制限事項: ジェスチャーによるナビゲーション {% #known-limitation-gesture-driven-navigation %}

`TapGestureRecognizer.Tapped` と `SwipeGestureRecognizer.Swiped` は、完了時にのみ発生します。タップまたはスワイプのハンドラーがナビゲーションをトリガーする場合、結果として生じるアクションは、遷移元のビューではなく遷移先のビューに紐づけて分類されます。これは、明示的なジェスチャーレコグナイザーを持つ `View` にのみ適用され、`Button` と `ImageButton` のタップには影響しません。

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

`DdRum.AddAction` を使用して、特定のカスタムユーザーアクション(タップ、クリック、スクロールなど)を追跡できます。継続的なアクション追跡(ユーザーがリストをスクロールする場合など)には、`StartAction` と `StopAction` を使用します。

```csharp
// Single-shot action
DdRum.AddAction(RumActionType.Tap, "Login Button");

// Continuous action
DdRum.StartAction(RumActionType.Scroll, "Feed Scroll");
// ... user scrolling ...
DdRum.StopAction(RumActionType.Scroll, "Feed Scroll");
```

収集される属性については、[収集されるデータ][1] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=maui
