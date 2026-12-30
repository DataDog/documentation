뷰는 Browser SDK에 의해 렌더러 프로세스에서 추적됩니다. [Browser SDK의 탐색 추적][1]을 참조하세요.

메인 프로세스 이벤트는 뷰에 연결되지 않습니다. 이벤트를 생성한 프로세스를 식별하려면 `execution_context` 속성을 사용합니다. 예를 들어, `@execution_context.type:main-process`는 메인 프로세스에 의해 생성된 이벤트만 표시합니다. [수집된 데이터][2]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=electron#execution-context
