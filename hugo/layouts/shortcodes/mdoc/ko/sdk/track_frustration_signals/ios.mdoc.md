iOS SDK는 추적된 작업에서 불만 신호를 감지합니다. 이를 수집하려면 `uiKitActionsPredicate`, `swiftUIActionsPredicate` 또는 수동 작업을 사용하여 작업 추적을 활성화하고 `trackFrustrations`을 활성화된 상태로 유지하세요(기본값은 `true`입니다). macOS에서는 `macOSActionsPredicate` 또는 수동 작업을 사용하여 작업 추적을 활성화하세요.

## 오류 탭{% #error-taps %}

사용자가 요소를 탭하고 작업 지속 시간 동안 또는 작업이 끝난 후 100 ms 이내에 하나 이상의 오류가 발생합니다.

**참고:**: macOS에서는 SDK가 동일한 조건에서 오류 탭 대신 오류 클릭을 감지합니다. 즉, :  `click` 작업 후 오류가 발생하는 경우입니다. `action.frustration.type:error_click`을 사용하여 검색하세요. `tap` 유형의 수동 작업은 macOS에서 불만 신호를 생성하지 않습니다.

## RUM Explorer에서 불만 신호 검색{% #search-for-frustration-signals-in-the-rum-explorer %}

불만 신호는 [RUM Explorer][1]에 작업 속성으로 표시됩니다. RUM 데이터를 검색하여 불만 신호에 대한 추세를 파악하고 사용자 마찰 패턴을 분석하세요.

검색 쿼리에 패싯을 입력하여 시작하세요. 사용 가능한 검색 필드는 다음과 같습니다.

불만 유형
: 특정 불만 신호가 있는 작업을 찾습니다. 예를 들어, 오류 탭이 있는 모든 작업을 보려면 검색 쿼리에 `action.frustration.type:error_tap`을 추가하세요.

불만 횟수
: 불만 신호가 발생한 세션 및 뷰를 찾습니다. 예를 들어, 불만 신호가 하나 이상 있는 세션이나 뷰를 찾으려면 검색 쿼리에 `@session.frustration.count:>=1` 또는 `@view.frustration.count:>=1`를 추가하세요.

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
