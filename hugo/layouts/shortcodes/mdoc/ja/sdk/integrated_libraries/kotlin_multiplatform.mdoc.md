<!--
This partial contains integrated libraries content for the Kotlin Multiplatform SDK.
It can be included in the Kotlin Multiplatform SDK integrated libraries page or in the unified client_sdks view.
-->

このページでは、Kotlin Multiplatform アプリケーションで使用できる統合ライブラリを一覧表示しています。

## Ktor {% #ktor %}

アプリケーションでネットワークリクエストを行うために Ktor を使用している場合は、Datadog Ktor プラグインを統合して、それらに関する RUM 情報を収集できます: 

1. [Datadog Kotlin Multiplatform SDK をインストールし、RUM を有効にします][1]。
2. Ktor 2.x を使用している場合は `dd-sdk-kotlin-multiplatform-ktor` に、Ktor 3.x の場合は `dd-sdk-kotlin-multiplatform-ktor3` に共通の依存関係を追加します: 

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            // Use this line if you are using Ktor 2.x
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor:x.x.x")
            // Use this line if you are using Ktor 3.x
            // implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor3:x.x.x")
        }
    }
}
```
3. 提供されている `Datadog Ktor Plugin` を Ktor `HttpClient` に追加します: 

```kotlin
val ktorClient = HttpClient {
    install(
        datadogKtorPlugin(
            tracedHosts = mapOf(
                "example.com" to setOf(TracingHeaderType.DATADOG),
                "example.eu" to setOf(TracingHeaderType.DATADOG)
            ),
            traceSampleRate = 100f
        )
    )
}
```

## Compose Multiplatform {% #compose-multiplatform %}

Compose Multiplatform を使用している場合、共通コードから Android および iOS 上の遷移先を RUM ビューとして追跡できます。Datadog は、[Navigation ライブラリ][2] 用に 1 つ、[Navigation 3][3] 用に 1 つの統合を提供しています。これらの統合には、Datadog Kotlin Multiplatform SDK バージョン 1.10.0 以降が必要です。

iOS では、Compose Multiplatform はすべての画面を単一のキャンバスにレンダリングするため、SDK はそれらを自動的に追跡できません。

**注**: これらの統合は tvOS ではサポートされていません。

### Navigation {% #navigation %}

1. [Datadog Kotlin Multiplatform SDK をインストールし、RUM を有効にします][1]。
2. 共通の依存関係を `dd-sdk-kotlin-multiplatform-compose-navigation` に追加します: 

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-compose-navigation:x.x.x")
        }
    }
}
```

3. Android では、同じ画面を二重に追跡しないように、自動ビュー追跡を無効にします。[Android での自動ビュー追跡の無効化](#disable-automatic-view-tracking-on-android) セクションを参照します。
4. `NavHost` の近くで `NavigationViewTrackingEffect` を呼び出し、アプリの `NavController` を渡します: 

```kotlin
@Composable
fun App() {
    val navController = rememberNavController()
    NavigationViewTrackingEffect(
        navController = navController,
        trackArguments = true,
        destinationPredicate = AcceptAllNavDestinations()
    )

    NavHost(navController = navController, startDestination = "home") {
        // ...
    }
}
```

各遷移先は RUM ビューとして追跡され、そのルートがキーと名前に使用されます。`trackArguments` が `true` の場合、ナビゲーション引数は `view.arguments.<name>` 属性としてビューに追加されます。

追跡対象の遷移先をフィルタリングしたり、カスタム名を付けたりするには、独自の `ComponentPredicate<NavDestination>` を `destinationPredicate` として渡します。述語が遷移先を除外した場合、前の画面がまだ表示されている可能性があるため (ダイアログの遷移先の背後など)、前のビューがアクティブなままになります。

### Navigation 3 {% #navigation-3 %}

1. [Datadog Kotlin Multiplatform SDK をインストールし、RUM を有効にします][1]。
2. 共通の依存関係を `dd-sdk-kotlin-multiplatform-compose-navigation3` に追加します: 

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-compose-navigation3:x.x.x")
        }
    }
}
```

3. Android では、同じ画面を二重に追跡しないように、自動ビュー追跡を無効にします。[Android での自動ビュー追跡の無効化](#disable-automatic-view-tracking-on-android) セクションを参照します。
4. `NavDisplay` の近くで `NavigationViewTrackingEffect` を呼び出し、アプリのバックスタックを渡します: 

```kotlin
@Composable
fun App() {
    val backStack = rememberNavBackStack(Home)
    NavigationViewTrackingEffect(
        backStack = backStack,
        keyPredicate = AcceptAllNavKeyPredicate(),
        backStackKeyResolver = ScreenKeyResolver
    )

    NavDisplay(backStack = backStack, entryProvider = entryProvider { /* ... */ })
}

object ScreenKeyResolver : BackStackKeyResolver<NavKey> {
    override fun getStableKey(item: NavKey): String = when (item) {
        is Home -> "home"
        is ProductDetails -> "product/details"
        else -> item::class.simpleName.orEmpty()
    }
}
```

この統合はバックスタックを `List` として読み取るため、Navigation 3 のアーティファクトに依存せず、アプリが使用している Navigation 3 のバージョンで動作します。バックスタックのトップキーは、キーのクラス名にちなんで命名された RUM ビューとして追跡されます。バックスタックが空になると、ビューは停止されます。

以下のパラメータを使用して追跡をカスタマイズできます: 

`keyPredicate`
: 追跡対象のキーをフィルタリングし、カスタム名を付けます。述語がキーを除外した場合、前の画面がまだ表示されている可能性があるため、前のビューはアクティブなままになります。

`backStackKeyResolver`
: 各バックスタックキーの RUM ビューキーを返します。これはビュー URL としても使用されます。デフォルトのリゾルバーは `hashCode()` を使用するため、ビュー URL は数値になり、キーは `hashCode()` を一貫して実装する必要があります (データクラスやデータオブジェクトなど)。Datadog では、代わりに `"home"` や `"product/details"` のような、ルート形式の安定した文字列を返すことを推奨しています。高カーディナリティの URL や個人データを避けるため、引数の値を含めないでください。

`attributesResolver`
: 各バックスタックキーの RUM ビューに属性を追加します。

### ビューのライフサイクル{% #view-lifecycle %}

どちらの統合でも、アプリがバックグラウンドに移行するとアクティブなビューは停止し、フォアグラウンドに戻ると再び開始されます。述語が現在の遷移先またはキーを拒否した場合、アクティブなままになっているビューが再び開始されます。ビューは、追跡エフェクトがコンポジションから外れた際にも停止されます。

### Android での自動ビュー追跡の無効化{% #disable-automatic-view-tracking-on-android %}

Android SDK は、デフォルトでアクティビティを RUM ビューとして追跡します。同じ画面を二重に追跡しないように、RUM 設定ビルダーで `useViewTrackingStrategy(null)` を呼び出します。このメソッドは Android ソースセットでのみ利用可能なため、プラットフォーム固有のコードから呼び出します: 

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
    rumConfigurationBuilder.useViewTrackingStrategy(null)
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    // no-op
}
```

### セットアップの確認{% #verify-the-setup %}

統合を確認するには、Android と iOS のそれぞれでアプリ内のいくつかの画面を移動してから、[RUM Explorer][4] を開き、移動先の各画面について、想定どおりの名前のビューが表示されることを確認します。

[1]: /ja/real_user_monitoring/application_monitoring/kotlin_multiplatform/
[2]: https://kotlinlang.org/docs/multiplatform/compose-navigation-routing.html
[3]: https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html
[4]: https://app.datadoghq.com/rum/explorer
