애플리케이션 실행 모니터링은 사용자가 Apple 장치에서 앱을 연 후 앱을 사용할 수 있게 되기까지 걸리는 시간을 파악하는 데 도움을 줍니다. 이를 사용하여 느린 시작 시간을 식별하고, 성능 저하를 추적하며, 사용자가 앱에 대해 갖는 첫인상을 최적화하세요.

## 작동 방식 {% #how-it-works %}

초기화 중에 RUM iOS SDK는 `ApplicationLaunch`이라는 뷰를 생성합니다. 이 뷰의 시작 시간은 iOS 프로세스의 시작 시간과 일치합니다. `ApplicationLaunch` 뷰에는 `startView`에 대한 첫 번째 호출 이전에 생성된 모든 로그, 작업 및 리소스가 포함됩니다.

{% alert level="danger" %}
`application_start` 작업은 iOS SDK 버전 3.5.0 이상에서 수집되지 않습니다. `rum.measure.app.startup_time metric`은 더 이상 사용되지 않는 것으로 표시되지만 이전 SDK 버전을 사용하는 앱 버전이 실행되는 장치에서 데이터를 계속 보고합니다.
{% /alert %}

iOS SDK 버전 3.5.0 이상에서는 애플리케이션 실행 기간 동안 초기 화면 표시 시간(TTID)과 전체 화면 표시 시간(TTFD)이 수집됩니다.

| 측정 | 요약 | 세부 정보 |
|-------------|---------|---------|
| 초기 화면 표시 시간 | 앱 UI의 첫 번째 프레임을 표시하는 데 걸리는 시간입니다. | 프로세스 초기화, 장면 및 뷰 계층 구조 생성, 초기 UI 렌더링을 포함하여 앱이 첫 번째 프레임을 생성하는 데 걸리는 시간입니다. iOS가 관리하는 스플래시 화면은 이 계산에 포함되지 않습니다. |
| 전체 화면 표시 시간 | 사용자가 앱과 상호 작용할 수 있게 되기까지 걸리는 시간입니다. | 앱 UI의 첫 번째 프레임을 표시하는 데 걸리는 시간과 초기 프레임이 표시된 후 비동기적으로 로드되는 콘텐츠를 표시하는 데 걸리는 시간입니다. |

각 초기 화면 표시 시간과 전체 화면 표시 시간은 실행 유형별로 분류됩니다. iOS는 앱에 실행이 [콜드인지 웜인지][1] 알려주지 않으므로 iOS SDK는 휴리스틱을 사용합니다. iOS가 백그라운드에서 시작한 프로세스를 포함하여, SDK를 실행했던 이전 앱 프로세스와 현재 앱 프로세스를 비교합니다.
- 콜드 스타트: SDK는 이전 실행에서 저장된 상태가 없는 경우(예: 설치 후 첫 실행 시), 앱 버전이 변경된 경우, 이전 프로세스가 시작된 이후 장치가 재부팅된 경우 또는 이전 프로세스가 시작된 지 7일 넘게 지난 경우 해당 실행을 콜드 스타트로 분류합니다. 7일은 사용자가 마지막으로 앱을 사용한 시점이 아니라 이전 앱 프로세스가 시작된 시점부터 측정됩니다.
- 웜 스타트: SDK는 새 앱 프로세스의 실행 중 콜드 스타트가 아닌 나머지 모든 실행을 웜 스타트로 분류합니다. 여기에는 사용자가 앱을 강제 종료한 후, iOS가 백그라운드에서 앱을 종료한 후, 그리고 충돌 후의 실행이 포함됩니다. 또한 Apple은 사용자가 메모리 집약적인 게임을 플레이한 후와 같이 iOS가 앱의 코드와 프레임워크를 메모리에서 제거했을 때의 실행을 콜드 스타트로 간주합니다. SDK는 이를 감지할 수 없으므로 이러한 실행은 웜 스타트로 레이블이 지정됩니다.

콜드 스타트와 웜 스타트 모두 [사전 예열(prewarmed)][2]될 수 있으며, 이는 iOS 15부터 도입된 iOS 전용 최적화입니다. 이 경우 시스템은 향후 앱 실행 시간을 단축하기 위해 백그라운드에서 앱 프로세스를 미리 준비합니다. 사전 예열은 일반적으로 다음과 같은 경우에 발생합니다.
- 장치가 최근에 재부팅되었습니다.
- 시스템이 사용자가 곧 애플리케이션을 열 가능성이 높다고 예측합니다.
- OS가 백그라운드 최적화 루틴을 실행 중입니다.

사전 예열된 앱 실행의 경우, SDK는 프로세스가 시작된 시점이 아니라 SDK가 로드된 시점부터 초기 화면 표시까지의 시간을 측정합니다. 사전 예열된 앱의 실행 시간은 다른 앱 실행 시간과 직접 비교할 수 없으므로, 실행 시간을 비교할 때는 `@vital.is_prewarmed`로 필터링하세요.

## 자동 추적 {% #automated-tracking %}

iOS SDK는 `ApplicationLaunch` 뷰에 대한 초기 화면 표시 시간(TTID)을 자동으로 측정합니다. TTID를 위한 별도의 설정은 필요하지 않습니다. TTID는 [iOS 프로파일러][3]를 사용하여 선택적으로 프로파일링할 수 있습니다.

SDK는 첫 번째 프레임이 실행 후 60초 이후에 렌더링되면 TTID를 삭제하며, 백그라운드 실행에 대해서는 TTID를 수집하지 않습니다.

**참고**: macOS에서 초기 화면 표시 시간은 앱의 첫 번째 창이 첫 번째 그리기 이후 표시될 때 종료됩니다. 다른 창이 가리고 있더라도 메뉴 막대 항목의 창을 포함하여 모든 창이 계산됩니다. SDK가 첫 번째 창이 나타난 후에 시작되면, SDK는 해당 창의 다음 업데이트 시점에 TTID를 기록하므로 가능한 한 빨리 SDK를 초기화하세요.

macOS에서는 앱 실행이 사전 예열되지 않으며, 모든 실행이 사용자 실행으로 간주됩니다. macOS에서는 TTID 프로파일링을 사용할 수 없습니다.

## 수동 추적 {% #manual-tracking %}

모든 앱은 '완전히 표시된 상태(fully drawn)'를 다르게 정의하므로 SDK는 전체 화면 표시 시간(TTFD)을 자동으로 측정하지 않습니다. 앱이 해당 상태에 도달하면 `RUMMonitor.shared().reportAppFullyDisplayed()`를 호출하세요.

```swift
@MainActor
class HomeViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        Task { await loadData() }
    }

    private func loadData() async {
        let url = URL(string: "https://api.example.com/data")!
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            updateUI(with: data)
        } catch {
            // Handle the error if needed
        }

        // Mark the app as fully displayed
        RUMMonitor.shared().reportAppFullyDisplayed()
    }
}
```

수신된 콘텐츠로 UI가 업데이트되었거나 오류가 처리된 후에만 신호를 보내세요. 첫 번째 호출만 계산되며, SDK는 실행 후 90초가 지난 후에 이루어진 호출은 무시합니다.

{% alert level="danger" %}
전체 화면 표시 시간이 정의되지 않은 경우, iOS SDK는 초기 화면 표시 시간만 수집합니다.
{% /alert %}

## 애플리케이션 실행 데이터 탐색 {% #explore-application-launch-data %}

### RUM Summary {% #rum-summary %}

초기 화면 표시 시간과 전체 화면 표시 시간은 {% ui %}Mobile Performance{% /ui %} 아래의 {% ui %}RUM Summary{% /ui %}에 표시됩니다. 독립형 {% ui %}Mobile Performance Dashboard{% /ui %}에도 초기 화면 표시 시간과 전체 화면 표시 시간에 대한 분포 시각화가 포함되어 있습니다.

{% img src="real_user_monitoring/ios/ios-rum-summary-app-launch.png" alt="iOS RUM Summary" style="width:90%;" /%}

### 주요 이벤트 {% #vital-events %}

초기 화면 표시 시간과 전체 화면 표시 시간은 RUM 세션의 주요 이벤트로 표시됩니다. 또한 `ApplicationLaunch` 뷰 이후의 첫 번째 뷰 아래에서도 확인할 수 있습니다. TTID와 TTFD는 사용자가 애플리케이션을 실행하거나 사전 예열된 앱을 열 때 앱 프로세스당 최대 한 번 캡처됩니다. 백그라운드에서 계속 실행 중인 앱으로 돌아오는 경우에는 TTID나 TTFD가 생성되지 않으며, 백그라운드 가져오기와 같이 iOS가 백그라운드에서 시작하는 프로세스도 마찬가지입니다.

{% img src="real_user_monitoring/ios/ios-app-launch-session.png" alt="iOS 세션 측면 패널" style="width:90%;" /%}

TTID와 TTFD는 주요 이벤트 유형에 대해 다음 속성을 사용하여 {% ui %}RUM Sessions Explorer{% /ui %}에서 쿼리할 수 있습니다.
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` 또는 `@vital.name:time_to_full_display`

각 TTID 및 TTFD 측면 패널에는 분포 시각화, 실행이 콜드 스타트인지 웜 스타트인지에 대한 표시, 이벤트 워터폴이 포함되어 있습니다.

{% img src="real_user_monitoring/ios/ios-ttid-vital.png" alt="초기 화면 표시 시간 주요 이벤트" style="width:90%;" /%}

### 메트릭 {% #metrics %}

초기 화면 표시 시간과 전체 화면 표시 시간은 다음과 같은 메트릭으로 계산됩니다.
- `rum.measure.app.startup_to_initial_display`은 초기 화면 표시 시간을 나타냅니다.
- `rum.measure.app.startup_to_full_display`은 전체 화면 표시 시간을 나타냅니다.

이러한 메트릭에는 정확한 모니터링을 위해 실행 유형을 지정하는 속성이 포함되어 있습니다.
- `@vital.startup_type`
- `@vital.is_prewarmed`

{% alert level="danger" %}
전체 화면 표시 시간이 정의되지 않은 경우 `rum.measure.app.startup_to_full_display` 메트릭은 계산되지 않습니다.
{% /alert %}

[1]: https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time
[2]: https://developer.apple.com/documentation/uikit/about-the-app-launch-sequence
[3]: /ko/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios
