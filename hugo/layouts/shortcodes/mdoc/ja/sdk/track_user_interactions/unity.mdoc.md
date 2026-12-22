## ユーザーの操作を自動的に追跡する {% #automatically-track-user-interactions %}

Unity SDK はユーザーの操作を自動的に追跡しません。次のセクションの説明に従って、アクションを手動で追跡します。

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

タップ、クリック、スクロールなどの特定のユーザーアクションを追跡できます。

`RumActionType.Tap` のような瞬時の RUM(リアルユーザーモニタリング) アクションを登録するには、`AddAction` を使用します。`RumActionType.Scroll` のような継続的な RUM アクションには、`StartAction` と `StopAction` を使用します。

例:

```csharp
void DownloadResourceTapped(string resourceName) {
    DatadogSdk.Instance.Rum.AddAction(
        RumActionType.Tap,
        resourceName
    );
}
```

`StartAction` と `StopAction` を使用する場合、Datadog Unity SDK がアクションの開始と完了を照合できるように、アクションの `type` は同じである必要があります。

収集される属性については、[収集されるデータ][1] を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=unity
