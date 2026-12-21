## ビューを自動的に追跡する {% #automatically-track-views %}

デフォルトでは、SDK は `Application.PageAppearing` (Shell ルートの変更、`Navigation.PushAsync`、モーダルを対象とするアプリレベルのイベント) を通じて、MAUI ページのナビゲーションをビューとして追跡します。Shell アプリの場合、宛先ルートは `Shell.Navigating` の時点で解決され、ビュー名として使用されます (例: `MainPage/DetailPage`)。

自動ビュー追跡をカスタマイズまたは無効にするには、`DdRumConfiguration` を設定します: 

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic view tracking
    AutomaticViewTracking = false,

    // Or customize the view name
    ViewNamePredicate = (page) => page switch
    {
        MainPage => "Home",
        _ => null  // use the default name
    },

    // Skip specific pages from view tracking
    ViewTrackingPredicate = (page) => page is not SplashPage,
});
```

### ビュー命名の優先順位 {% #view-naming-priority %}

ビュー名は次の順序で解決されます: 

1. カスタム `ViewNamePredicate` (設定されており、null 以外の値を返す場合)。
2. 解決された Shell ルート (進むナビゲーションと戻るナビゲーションの両方で、`MainPage/DetailPage` のような絶対パスが生成されます)。
3. ページクラス名。

`Navigation.PushAsync` でプッシュされたページ (Shell が内部的に合成 `D_FAULT_…` ルートを割り当てるページ) では、代わりにページクラス名が使用されます。

## ビューを手動で追跡する {% #manually-track-views %}

ビューの自動追跡に加え、特定のビューを手動で追跡することもできます。ビューが表示されなくなったときに追跡を停止します。

```csharp
// Start a view
DdRum.StartView("home_screen", "Home");

// Stop the view
DdRum.StopView("home_screen");
```

収集される属性については、[収集されるデータ][1] を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=maui
