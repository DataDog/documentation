## ビューを自動的に追跡する {% #automatically-track-views %}

シーンをビューとして自動的に追跡するには、Datadog セクションの [{% ui %}Project Settings{% /ui %}](プロジェクト設定) で [{% ui %}Enable Automatic Scene Tracking{% /ui %}](自動シーン追跡を有効にする) を選択します。Datadog は Unity の `SceneManager.activeSceneChanged` イベントを利用してシーンの読み込みとアンロードを検出し、それに応じて RUM(リアルユーザーモニタリング) ビューを開始します。

## ビューを手動で追跡する {% #manually-track-views %}

`SceneManager` を使用せずにシーン間を移動する場合、またはシーン内で発生するビューの変更を追跡したい場合は、`StartView` メソッドと `StopView` メソッドを使用してビューを手動で追跡します: 

```csharp
public void Start()
{
    DatadogSdk.Instance.Rum.StartView("My View", new()
    {
        { "view_attribute", "active" }
    });
}

public void OnDestroy()
{
    DatadogSdk.Instance.Rum.StopView("My View");
}
```

新しいビューを開始すると、前のビューは自動的に終了します。

収集される属性については、[収集されるデータ][1]を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=unity
