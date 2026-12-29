뷰 로딩 시간, Time to Network Settled, Interaction to Next View 및 사용자 지정 타이밍은 아직 Unity SDK에서 사용할 수 없습니다.

## 모바일 바이탈 {% #mobile-vitals %}

다음 텔레메트리는 애플리케이션의 성능에 대한 인사이트를 제공합니다. 모바일 바이탈의 범위는 나쁨, 보통, 좋음으로 나뉩니다. {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}로 이동하여 애플리케이션을 선택하면 확인할 수 있습니다.

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 끊김 없는 사용자 경험을 위해 애플리케이션은 프레임을 60Hz 미만으로 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 메인 스레드 디스플레이 새로 고침 빈도를 추적합니다. **참고:** 새로 고침 빈도는 0~60fps 범위로 정규화됩니다. |
| 느린 렌더링 | 느린 렌더링을 사용하면 위와 동일한 새로 고침 빈도 속성을 통해 렌더링에 16ms보다 오래 걸리거나 60Hz 미만의 속도로 렌더링되는 뷰를 모니터링할 수 있습니다. |
| 버전별 무충돌 세션 | [애플리케이션 충돌](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)은 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 보고됩니다. RUM은 전체 충돌 보고서를 추적하고 [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity)을 통해 시간 경과에 따른 추세를 보여줍니다. |
| 응답 없음 비율 | Apple의 정의에 따르면, 애플리케이션의 응답 없음 비율은 "앱이 응답하지 않는 시간(초/시간)이며, 250ms를 초과하는 응답 없음 기간만 계산한 값"에 해당합니다. Datadog에서 애플리케이션의 응답 없음 비율을 계산하려면 [Datadog's Settings](/real_user_monitoring/setup/install/?platform=unity)에서 {% ui %}Track Non-Fatal App Hangs{% /ui %}를 활성화하세요. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 [배터리 수명](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)에 영향을 미칩니다. RUM은 각 뷰의 초당 CPU 틱과 세션 동안의 CPU 사용률을 추적합니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 [워치독에 의한 종료](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting)를 유발하여 사용자 경험을 저하시킬 수 있습니다. RUM은 세션 동안 각 뷰에 대해 애플리케이션이 사용하는 물리적 메모리 양을 바이트 단위로 추적합니다. 권장 범위는 양호의 경우 <200MB, 보통의 경우 <400MB입니다. |
