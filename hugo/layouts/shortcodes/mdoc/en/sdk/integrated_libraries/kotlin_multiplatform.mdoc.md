<!--
This partial contains integrated libraries content for the Kotlin Multiplatform SDK.
It can be included in the Kotlin Multiplatform SDK integrated libraries page or in the unified client_sdks view.
-->

This page lists integrated libraries you can use for Kotlin Multiplatform applications.

## Ktor

If you use Ktor to make network requests in your application, you can integrate the Datadog Ktor plugin to collect RUM information about them:

1. [Install the Datadog Kotlin Multiplatform SDK and enable RUM][1].
2. Add a common dependency to `dd-sdk-kotlin-multiplatform-ktor` if you're using Ktor 2.x, or `dd-sdk-kotlin-multiplatform-ktor3` for Ktor 3.x:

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
3. Add the provided `Datadog Ktor Plugin` to your Ktor `HttpClient`:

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

## Compose Multiplatform

If you use Compose Multiplatform, you can track navigation destinations as RUM views, and taps, scrolls, and swipes as RUM actions, on Android and iOS from your common code. Datadog provides integrations for the [Navigation library][2] and [Navigation 3][3], and an action tracking integration described in the [Action tracking](#action-tracking) section. These integrations require Datadog Kotlin Multiplatform SDK version 1.10.0 or later.

On iOS, Compose Multiplatform renders all screens on a single canvas, so the SDK can't track their views and actions automatically.

**Note**: These integrations are not supported on tvOS.

### Navigation

1. [Install the Datadog Kotlin Multiplatform SDK and enable RUM][1].
2. Add a common dependency to `dd-sdk-kotlin-multiplatform-compose-navigation`:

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

3. On Android, disable automatic view tracking to avoid tracking the same screens twice. See the [Disable automatic view tracking on Android](#disable-automatic-view-tracking-on-android) section.
4. Call `NavigationViewTrackingEffect` next to your `NavHost` and pass your app's `NavController`:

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

Each destination is tracked as a RUM view, keyed and named by its route. When `trackArguments` is `true`, the navigation arguments are added to the view as `view.arguments.<name>` attributes.

To filter the tracked destinations or give them custom names, pass your own `ComponentPredicate<NavDestination>` as `destinationPredicate`. When the predicate rejects a destination, the previous view stays active, because the previous screen may still be visible (for example, below a dialog destination).

### Navigation 3

1. [Install the Datadog Kotlin Multiplatform SDK and enable RUM][1].
2. Add a common dependency to `dd-sdk-kotlin-multiplatform-compose-navigation3`:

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

3. On Android, disable automatic view tracking to avoid tracking the same screens twice. See the [Disable automatic view tracking on Android](#disable-automatic-view-tracking-on-android) section.
4. Call `NavigationViewTrackingEffect` next to your `NavDisplay` and pass your app's back stack:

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

The integration reads the back stack as a `List`, so it doesn't depend on any Navigation 3 artifact and works with the Navigation 3 version your app uses. The top key of the back stack is tracked as a RUM view, named after the class of the key. The view is stopped when the back stack becomes empty.

You can customize the tracking with the following parameters:

`keyPredicate`
: Filters the tracked keys and gives them custom names. When the predicate rejects a key, the previous view stays active, because the previous screen may still be visible.

`backStackKeyResolver`
: Returns the RUM view key of each back stack key, which is also used as the view URL. The default resolver uses `hashCode()`, so the view URL is a number, and your keys must implement `hashCode()` consistently (for example, with data classes or data objects). Datadog recommends returning a stable, route-like string instead, such as `"home"` or `"product/details"`. Don't include argument values, to avoid high-cardinality URLs and personal data.

`attributesResolver`
: Adds attributes to the RUM view of each back stack key.

### View lifecycle

With both integrations, the active view is stopped when the app goes to the background and started again when it returns to the foreground. If the predicate rejected the current destination or key, the view that stays active is the one started again. The view is also stopped when the tracking effect leaves the composition.

### Disable automatic view tracking on Android

The Android SDK tracks activities as RUM views by default. To avoid tracking the same screens twice, call `useViewTrackingStrategy(null)` on the RUM configuration builder. This method is only available in the Android source set, so call it from platform-specific code:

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

### Verify navigation tracking

To verify the integration, navigate between a few screens in your app on Android and iOS, then open the [RUM Explorer][4] and check that a view appears for each destination with the expected name.

### Action tracking

**Note**: The action tracking APIs are experimental and may change in future versions. To use them, opt in with `@OptIn(ExperimentalRumApi::class)`.

1. [Install the Datadog Kotlin Multiplatform SDK and enable RUM][1].
2. Add a common dependency to `dd-sdk-kotlin-multiplatform-compose-action`. To track scrolls and swipes, your module also needs its own dependency on Compose foundation, because the integration doesn't expose it:

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-compose-action:x.x.x")
            // Only needed to track scrolls and swipes
            implementation("org.jetbrains.compose.foundation:foundation:x.x.x")
        }
    }
}
```

3. Track taps, scrolls, and swipes in your composables. See the [Track taps](#track-taps) and [Track scrolls and swipes](#track-scrolls-and-swipes) sections.

#### Track taps

Wrap the click handler of a component with `trackClick`. Each tap is reported as a RUM action of type `tap`, named after the target name, with the custom attributes you pass:

```kotlin
Button(onClick = trackClick("Save") { save() }) {
    Text("Save")
}

Switch(
    checked = checked,
    onCheckedChange = trackClick("Dark mode", mapOf("checked" to checked)) { isChecked ->
        checked = isChecked
    }
)
```

`trackClick` also wraps click handlers that take parameters, such as `onCheckedChange`. Name the parameters of these lambdas: a lambda that uses the implicit `it` parameter doesn't compile.

#### Track scrolls and swipes

Call `TrackInteractionEffect` with the `InteractionSource` of the component. For a scrollable component, pass its state with `InteractionType.Scroll`:

```kotlin
@Composable
fun ItemList(items: List<Item>) {
    val listState = rememberLazyListState()
    TrackInteractionEffect(
        targetName = "Items list",
        interactionSource = listState.interactionSource,
        interactionType = InteractionType.Scroll(listState, Orientation.Vertical),
        attributes = mapOf("items.count" to items.size)
    )

    LazyColumn(state = listState) {
        // ...
    }
}
```

For a component that uses `Modifier.anchoredDraggable`, pass its state with `InteractionType.Swipe`, and pass the same `MutableInteractionSource` to the effect and to the modifier:

```kotlin
// anchoredDraggableState is the AnchoredDraggableState of your component
val interactionSource = remember { MutableInteractionSource() }
TrackInteractionEffect(
    targetName = "Item card",
    interactionSource = interactionSource,
    interactionType = InteractionType.Swipe(anchoredDraggableState, Orientation.Horizontal)
)

Box(
    Modifier.anchoredDraggable(
        state = anchoredDraggableState,
        orientation = Orientation.Horizontal,
        interactionSource = interactionSource
    )
)
```

A RUM action of type `scroll` or `swipe` starts when a drag starts, and stops when the drag ends or when the component leaves the composition. The action includes the gesture direction in `action.gesture.direction`. For a swipe, it also includes the anchor the drag started from in `action.gesture.from_state` and the anchor closest to the drag's end in `action.gesture.to_state`.

The direction takes the layout direction into account, including right-to-left layouts. Set the `reverseDirection` parameter of `InteractionType.Scroll` or `InteractionType.Swipe` to `true` only if the content moves in the opposite direction to the gesture.

#### Verify action tracking

To verify the integration, tap, scroll, and swipe the tracked components in your app on Android and iOS, then open the [RUM Explorer][4] and check that an action appears for each interaction with the expected name.

[1]: /real_user_monitoring/application_monitoring/kotlin_multiplatform/
[2]: https://kotlinlang.org/docs/multiplatform/compose-navigation-routing.html
[3]: https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html
[4]: https://app.datadoghq.com/rum/explorer
