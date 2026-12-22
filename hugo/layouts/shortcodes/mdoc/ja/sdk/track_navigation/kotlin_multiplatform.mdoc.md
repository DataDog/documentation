## ビューを自動的に追跡する {% #automatically-track-views %}

### Android {% #android %}

ビュー (アクティビティやフラグメントなど) を自動的に追跡するには、初期化時に追跡戦略を提供します。アプリケーションのアーキテクチャに応じて、以下のいずれかの戦略を選択できます。

`ActivityViewTrackingStrategy`
: アプリケーション内のすべてのアクティビティが個別のビューと見なされます。

`FragmentViewTrackingStrategy`
: アプリケーション内のすべてのフラグメントが個別のビューと見なされます。

`MixedViewTrackingStrategy`
: アプリケーション内のすべてのアクティビティまたはフラグメントが個別のビューと見なされます。

`NavigationViewTrackingStrategy`
: Android Jetpack Navigation ライブラリのユーザーに推奨されます。各ナビゲーション先が個別のビューと見なされます。

例えば、各フラグメントを個別のビューとして設定するには、[RUM を有効にする][1]際に以下の設定を使用します。

```kotlin
// in common source set
val rumConfig = RumConfiguration.Builder(applicationId)
  .apply {
    platformSpecificSetup(this)
  }
  .build()

internal expect fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
)

// in Android source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.useViewTrackingStrategy(
        FragmentViewTrackingStrategy(...)
    )
}
```

`ActivityViewTrackingStrategy`、`FragmentViewTrackingStrategy`、または `MixedViewTrackingStrategy` の場合、コンストラクターで `ComponentPredicate` の実装を提供することで、どの `Fragment` または `Activity` を RUM ビューとして追跡するかをフィルタリングできます。

```kotlin
val strategy = ActivityViewTrackingStrategy(
    trackExtras = true,
    componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
    }
)
```

**注**: デフォルトでは、ライブラリは`ActivityViewTrackingStrategy`を使用しています。ビュー追跡戦略を提供しない場合は、`startView` メソッドと `stopView` メソッドを自分で呼び出して、手動でビューを追跡する必要があります。

### iOS {% #ios %}

ビュー (`UIViewController`s) を自動的に追跡するには、RUM を有効にする際に `trackUiKitViews` メソッドを使用します。デフォルトでは、ビューにはビューコントローラーのクラス名が付けられます。カスタマイズするには、`UIKitRUMViewsPredicate` インターフェースに準拠した `uiKitViewsPredicate` の独自の実装を提供します。

`createView(viewController: UIViewController)` の実装内で、アプリは特定の `UIViewController` インスタンスが RUM ビューを開始すべきかどうかを判断し、開始する場合は値を、開始しない場合は `null` を返す必要があります。返される `RUMView` 値は `name` を指定する必要があり、作成された RUM ビューに対して追加の `attributes` を提供できます。

例えば、アプリ内の各ビューコントローラーに対して明示的な型チェックを使用するように述語を構成できます。

```kotlin
class YourCustomPredicate: UIKitRUMViewsPredicate {

    override fun createView(viewController: UIViewController): RUMView? {
        return when (viewController) {
          is HomeViewController -> RUMView("Home")
          is DetailsViewController -> RUMView("Details")
          else -> null
        }
    }
}
```

アプリのアーキテクチャに応じて、さらに動的なソリューションを考案することも可能です。

**注**: デフォルトでは、UIKit ビューの追跡は有効になっていません。

## ビューを手動で追跡する {% #manually-track-views %}

[ビューを自動的に追跡する](#automatically-track-views)ことに加えて、個別のビュー (アクティビティやフラグメントなど) を手動で追跡することもできます。ビューが表示されなくなったら、追跡を停止します。

```kotlin
// to start view
GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)

// to stop view
GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
```

収集される属性については、[収集されるデータ][2] を参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
