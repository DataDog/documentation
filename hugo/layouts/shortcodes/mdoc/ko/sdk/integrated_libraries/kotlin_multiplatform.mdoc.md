<!--
This partial contains integrated libraries content for the Kotlin Multiplatform SDK.
It can be included in the Kotlin Multiplatform SDK integrated libraries page or in the unified client_sdks view.
-->

이 페이지는 Kotlin Multiplatform 애플리케이션에 사용할 수 있는 통합 라이브러리를 나열합니다.

## Ktor {% #ktor %}

애플리케이션에서 네트워크 요청을 수행하기 위해 Ktor를 사용하는 경우, Datadog Ktor 플러그인을 통합하여 해당 요청에 대한 RUM 정보를 수집할 수 있습니다.

1. [Datadog Kotlin Multiplatform SDK를 설치하고 RUM을 활성화합니다][1].
2. Ktor 2.x를 사용하는 경우 `dd-sdk-kotlin-multiplatform-ktor`에, Ktor 3.x를 사용하는 경우 `dd-sdk-kotlin-multiplatform-ktor3`에 공통 종속성을 추가합니다.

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
3. Ktor `HttpClient`에 제공된 `Datadog Ktor Plugin` 항목을 추가합니다.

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

Compose Multiplatform을 사용하는 경우, 공통 코드에서 Android 및 iOS의 RUM 뷰로 탐색 대상을 추적할 수 있습니다. Datadog은 [Navigation 라이브러리][2]용 통합 하나와 [Navigation 3][3]용 통합 하나를 제공합니다. 이러한 통합을 사용하려면 Datadog Kotlin Multiplatform SDK 버전 1.10.0 이상이 필요합니다.

iOS에서 Compose Multiplatform은 모든 화면을 단일 캔버스에 렌더링하므로 SDK가 이를 자동으로 추적할 수 없습니다.

**참고**: 이 통합은 tvOS에서 지원되지 않습니다.

### Navigation {% #navigation %}

1. [Datadog Kotlin Multiplatform SDK를 설치하고 RUM을 활성화합니다][1].
2. 공통 종속성을 `dd-sdk-kotlin-multiplatform-compose-navigation`에 추가합니다.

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

3. Android에서는 동일한 화면이 두 번 추적되지 않도록 자동 뷰 추적을 비활성화합니다. [Android에서 자동 뷰 추적 비활성화](#disable-automatic-view-tracking-on-android) 섹션을 참조하세요.
4. `NavHost` 옆에 `NavigationViewTrackingEffect`를 호출하고 앱의 `NavController`를 전달합니다.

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

각 대상은 해당 경로를 키와 이름으로 사용하는 RUM 뷰로 추적됩니다. `trackArguments`이 `true`일 때, 탐색 인수는 `view.arguments.<name>` 속성으로 뷰에 추가됩니다.

추적할 대상을 필터링하거나 사용자 지정 이름을 지정하려면 `ComponentPredicate<NavDestination>`을 `destinationPredicate`로 전달합니다. 술어가 대상을 거부하면 이전 화면이 여전히 표시될 수 있으므로(예: 대화 상자 대상 아래) 이전 뷰가 활성 상태로 유지됩니다.

### Navigation 3 {% #navigation-3 %}

1. [Datadog Kotlin Multiplatform SDK를 설치하고 RUM을 활성화합니다][1].
2. 공통 종속성을 `dd-sdk-kotlin-multiplatform-compose-navigation3`에 추가합니다.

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

3. Android에서는 동일한 화면이 두 번 추적되지 않도록 자동 뷰 추적을 비활성화합니다. [Android에서 자동 뷰 추적 비활성화](#disable-automatic-view-tracking-on-android) 섹션을 참조하세요.
4. `NavDisplay` 옆에 `NavigationViewTrackingEffect`를 호출하고 앱의 백 스택을 전달합니다.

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

통합은 백 스택을 `List`로 읽으므로 Navigation 3 아티팩트에 의존하지 않으며 앱에서 사용하는 Navigation 3 버전과 작동합니다. 백 스택의 최상위 키는 키 클래스의 이름을 딴 RUM 뷰로 추적됩니다. 백 스택이 비어 있으면 뷰가 중지됩니다.

다음 매개변수를 사용하여 추적을 사용자 지정할 수 있습니다.

`keyPredicate`
: 추적된 키를 필터링하고 사용자 지정 이름을 지정합니다. 술어가 키를 거부하면 이전 화면이 여전히 표시될 수 있으므로 이전 뷰가 활성 상태로 유지됩니다.

`backStackKeyResolver`
: 각 백 스택 키의 RUM 뷰 키를 반환하며, 이는 뷰 URL로도 사용됩니다. 기본 확인자는 `hashCode()`을 사용하므로 뷰 URL은 숫자이며, 키는 `hashCode()`을 일관되게 구현해야 합니다(예: 데이터 클래스 또는 데이터 객체 사용). Datadog은 대신 `"home"` 또는 `"product/details"`와 같이 안정적인 경로 형태의 문자열을 반환할 것을 권장합니다. 카디널리티가 높은 URL과 개인정보 노출을 방지하려면 인수 값을 포함하지 마세요.

`attributesResolver`
: 각 백 스택 키의 RUM 뷰에 속성을 추가합니다.

### 뷰 수명 주기 {% #view-lifecycle %}

두 통합 모두에서 활성 뷰는 앱이 백그라운드로 이동하면 중지되고 포그라운드로 돌아오면 다시 시작됩니다. 술어가 현재 대상이나 키를 거부한 경우, 활성 상태로 유지되는 뷰가 다시 시작되는 뷰입니다. 추적 효과가 구성을 벗어나면 뷰도 중지됩니다.

### Android에서 자동 뷰 추적 비활성화 {% #disable-automatic-view-tracking-on-android %}

Android SDK는 기본적으로 액티비티를 RUM 뷰로 추적합니다. 동일한 화면이 두 번 추적되는 것을 방지하려면 RUM 구성 빌더에서 `useViewTrackingStrategy(null)` 메서드를 호출합니다. 이 메서드는 Android 소스 세트에서만 사용할 수 있으므로 플랫폼별 코드에서 호출합니다.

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

### 설정 검증 {% #verify-the-setup %}

통합을 확인하려면 Android와 iOS에서 앱의 몇몇 화면을 탐색한 다음 [RUM Explorer][4]를 열고 각 탐색 대상에 예상한 이름의 뷰가 나타나는지 확인합니다.

[1]: /ko/real_user_monitoring/application_monitoring/kotlin_multiplatform/
[2]: https://kotlinlang.org/docs/multiplatform/compose-navigation-routing.html
[3]: https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html
[4]: https://app.datadoghq.com/rum/explorer
