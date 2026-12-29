애플리케이션 실행 모니터링을 통해 사용자가 앱 아이콘을 탭한 후 Android 앱을 사용할 수 있게 되기까지 얼마나 걸리는지 파악할 수 있습니다. 이를 사용하여 시작하는 데 오래 걸리는 경우를 파악하고, 성능 저하를 추적하며, 사용자가 앱에 대해 갖는 첫인상을 최적화하세요.

## 작동 방식 {% #how-it-works %}

초기화 중에 RUM Android SDK는 `ApplicationLaunch`이라는 뷰를 생성합니다. 이 뷰의 시작 시간은 Android 프로세스의 시작 시간과 일치합니다. `ApplicationLaunch` 뷰에는 `startView`에 대한 첫 번째 호출 이전에 생성된 모든 로그, 작업 및 리소스가 포함됩니다.

{% alert level="danger" %}
`application_start` 작업은 Android SDK 버전 3.5.0 이상에서 수집되지 않습니다. `rum.measure.app.startup_time metric` 항목은 더 이상 사용되지 않는 것으로 표시되지만, 이전 SDK 버전을 사용하는 앱 버전이 실행 중인 장치에서 데이터를 계속 보고합니다.
{% /alert %}

Android SDK 버전 3.5.0 이상에서는 애플리케이션 실행 기간 동안 초기 표시 시간(TTID)과 전체 표시 시간(TTFD)이 수집됩니다.

| 측정 | 요약 | 세부 정보 |
|-------------|---------|---------|
| [초기 표시 시간][1] | 앱 UI의 첫 번째 프레임을 표시하는 데 걸리는 시간입니다. | 앱이 첫 번째 프레임을 생성하는 데 걸리는 시간으로, 콜드 스타트 중 프로세스 초기화, 콜드 또는 웜 스타트 중 액티비티 생성, 첫 번째 프레임 표시가 포함됩니다. |
| [전체 표시 시간][2] | 사용자가 앱과 상호 작용할 수 있게 되기까지 걸리는 시간입니다. | 앱 UI의 첫 번째 프레임을 표시하는 데 걸리는 시간과 초기 프레임이 표시된 후 비동기적으로 로드되는 콘텐츠를 표시하는 데 걸리는 시간입니다. |

각 초기 표시 시간과 전체 표시 시간은 실행 유형별로 분류됩니다.
- [콜드 스타트][3]: 애플리케이션이 처음부터 새로 실행됩니다. 콜드 스타트는 장치 부팅 후 또는 시스템이 애플리케이션 프로세스를 종료한 후 처음으로 애플리케이션이 실행될 때 발생합니다.
- [웜 스타트][4]: 콜드 스타트 중에 수행되는 작업의 일부를 사용하여 애플리케이션이 실행됩니다. 웜 스타트는 사용자가 애플리케이션에서 뒤로 나가거나 애플리케이션을 다시 실행하는 등의 상황에서 발생합니다. 웜 스타트는 사일런트 푸시 도착이나 `WorkManager` 작업 실행과 같이 OS 프로세스가 이미 존재하는 상태에서 사용자가 `Activity`를 실행할 때 발생할 수도 있습니다.

## 자동 추적 {% #automated-tracking %}

Android SDK는 `ApplicationLaunch` 뷰에 대한 초기 표시 시간(TTID)을 자동으로 측정합니다. TTID에 대한 설정은 필요하지 않습니다. TTID는 [Android profiler][5]를 사용하여 선택적으로 프로파일링할 수 있습니다.

## 수동 추적 {% #manual-tracking %}

전체 표시 시간(TTFD)은 자동으로 측정되지 않습니다. 앱이 자체적으로 정의한 '완전히 그려진' 상태에 도달하면 `GlobalRumMonitor.get().reportAppFullyDisplayed()`를 호출하세요.

```kotlin
class HomeActivity : AppCompatActivity() {

    private val viewModel: HomeViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        setContentView(R.layout.activity_home)
        super.onCreate(savedInstanceState)

        viewModel.uiState.observe(this) { state ->
            if (state.isLoaded) {
                 GlobalRumMonitor.get().reportAppFullyDisplayed()
            }
        }
    }
}
```

`reportFullyDrawn`을 사용하여 전체 표시 시점을 식별하는 경우, 대신 [`getFullyDrawnReporter`][6]를 사용하여 구독하고 그곳에서 `GlobalRumMonitor.get().reportAppFullyDisplayed()`을 호출하세요.

{% alert level="danger" %}
전체 표시 시간이 정의되지 않은 경우, Android SDK는 TTID만 수집합니다.
{% /alert %}

## 애플리케이션 실행 데이터 탐색 {% #explore-application-launch-data %}

### RUM 요약 {% #rum-summary %}

TTID와 TTFD는 Mobile Performance 아래의 RUM 요약에 표시됩니다. 독립형 Mobile Performance Dashboard에도 TTID 및 TTFD에 대한 분포 시각화 자료가 포함되어 있습니다.

{% img src="real_user_monitoring/android/android-rum-summary-app-launch.png" alt="Android RUM 요약" style="width:90%;" /%}

### 주요 이벤트 {% #vital-events %}

초기 표시 시간과 전체 표시 시간은 RUM 세션에서 주요 이벤트로 표시됩니다. 또한 `ApplicationLaunch` 뷰 이후의 첫 번째 뷰 아래에서도 확인할 수 있습니다. 사용자가 세션에서 애플리케이션을 실행하면 TTID와 TTFD가 캡처됩니다. 사용자가 세션 중에 애플리케이션을 실행하지 않으면 TTID나 TTFD가 나타나지 않습니다.

{% img src="real_user_monitoring/android/android-app-launch-session.png" alt="Android 세션 사이드 패널" style="width:90%;" /%}

TTID 및 TTFD는 RUM 세션 탐색기에서 주요 이벤트 유형에 대한 다음 속성을 사용하여 쿼리할 수 있습니다.
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` 또는 `@vital.name:time_to_full_display`

각 TTID 및 TTFD 사이드 패널에는 분포 시각화, 콜드 스타트인지 웜 스타트인지에 대한 표시, 이벤트 워터폴이 포함되어 있습니다.

{% img src="real_user_monitoring/android/android-ttid-vital.png" alt="초기 표시 시간 주요 이벤트" style="width:90%;" /%}

### 메트릭 {% #metrics %}

초기 표시 시간 및 전체 표시 시간은 다음과 같은 메트릭으로 계산됩니다.
- `rum.measure.app.startup_to_initial_display`는 초기 표시 시간을 나타냅니다.
- `rum.measure.app.startup_to_full_display`는 전체 표시 시간을 나타냅니다.

이러한 메트릭에는 정확한 모니터링을 위해 실행 유형을 지정하는 `@vital.startup_type` 속성이 포함되어 있습니다.

{% alert level="danger" %}
전체 표시 시간이 정의되지 않은 경우 `rum.measure.app.startup_to_full_display` 메트릭은 계산되지 않습니다.
{% /alert %}

[1]: https://developer.android.com/topic/performance/vitals/launch-time#time-initial
[2]: https://developer.android.com/topic/performance/vitals/launch-time#time-full
[3]: https://developer.android.com/topic/performance/vitals/launch-time#cold
[4]: https://developer.android.com/topic/performance/vitals/launch-time#warm
[5]: /ko/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
[6]: https://developer.android.com/reference/androidx/activity/ComponentActivity#getFullyDrawnReporter()
