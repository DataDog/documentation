Mobile RUM SDK는 추가 구성 없이도 불만 신호를 자동으로 감지합니다.

## 오류 탭 {% #error-taps %}

사용자가 요소를 탭하고, 해당 작업이 진행되는 동안 또는 작업이 종료된 후 100 ms 이내에 하나 이상의 오류가 발생하는 경우입니다.

## RUM Explorer에서 불만 신호 검색 {% #search-for-frustration-signals-in-the-rum-explorer %}

불만 신호는 [RUM Explorer][1]에 작업 속성으로 표시됩니다. RUM 데이터를 검색하여 불만 신호의 추세를 파악하고 사용자가 겪는 불편의 패턴을 분석하세요.

시작하려면 검색 쿼리에 패싯을 입력하세요. 사용 가능한 검색 필드는 다음과 같습니다.

불만 유형
: 특정 불만 신호가 있는 작업을 찾으세요. 예를 들어, 오류 탭이 있는 모든 작업을 보려면 검색 쿼리에 `action.frustration.type:error_tap`을 추가하세요.

불만 횟수
: 불만 신호가 발생한 세션 및 뷰를 찾습니다. 예를 들어, 하나 이상의 불만 신호가 있는 세션이나 뷰를 찾으려면 검색 쿼리에 `@session.frustration.count:>=1` 또는 `@view.frustration.count:>=1`을 추가하세요.

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
