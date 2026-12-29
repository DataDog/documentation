## ユーザーの操作を自動的に追跡する {% #automatically-track-user-interactions %}

自動アクション追跡は、プラットフォーム固有のソースセットから、プラットフォームごとに構成されます。

- **Android**: タップ、スクロール、スワイプを追跡するには、`RumConfiguration.Builder`で`trackUserInteractions()`を呼び出します。オプションの`Array<ViewAttributesProvider>`パラメータを使用すると、ユーザーが操作したウィジェットに基づいて、RUM (リアルユーザーモニタリング) アクションイベントにカスタム属性を追加できます。
- **iOS**: `UITouch`イベントを RUM アクションとして追跡するには、`RumConfiguration.Builder`で`trackUiKitActions()`を呼び出します。アクションをフィルタリングまたは名前変更するには、受け入れるインタラクションについては RUM アクションパラメータを、無視するインタラクションについては`null`を返す`UIKitRUMActionsPredicate`の実装を渡します。デフォルトでは、すべてのタッチが受け入れられます。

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
    rumConfigurationBuilder.trackUserInteractions()
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUiKitActions()
}
```

RUM 構成メソッドの完全なリストについては、[初期化パラメータ][1]を参照してください。

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

[アクションの自動追跡](#automatically-track-user-interactions)に加えて、`RumMonitor#addAction`を使用して特定のカスタムユーザーアクション (タップ、クリック、スクロールなど) を追跡することもできます。継続的なアクション追跡 (リストをスクロールするユーザーの追跡など) には、`RumMonitor#startAction`と`RumMonitor#stopAction`を使用します。

アクションタイプは、"custom"、"click"、"tap"、"scroll"、"swipe"、"back" のいずれかである必要があります。

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

収集される属性については、[収集データ][2]を参照してください。

[1]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
