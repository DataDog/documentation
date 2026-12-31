## 네트워크 안정화 시간 {% #time-to-network-settled %}

네트워크 안정화 시간(TNS)은 자동으로 계산됩니다. 이는 뷰가 시작된 시점부터 뷰 시작 후 임계 시간 내에 시작된 모든 리소스의 로딩이 완료될 때까지의 시간을 측정합니다.

임계값(기본값 0.1초)을 사용자 지정하려면 SDK를 초기화할 때 `initialResourceThreshold` 값을 설정하세요.

```javascript
DdSdkReactNative.initialize({
    ...
    initialResourceThreshold: 0.5, // Set threshold to 0.5s
})
```

## 뷰 로딩 시간 {% #view-loading-time %}

뷰가 완전히 로드되어 표시될 준비가 되었을 때 SDK에 알리려면 `DdRum`에서 `addViewLoadingTime` 메서드를 호출하세요.

```javascript
DdRum.addViewLoadingTime(true);
```

`overwrite` 매개변수를 사용하여 현재 뷰에 대해 이전에 계산된 로딩 시간을 바꾸세요. 이 API는 실험 단계입니다.

## 사용자 지정 타이밍 {% #custom-timings %}

앱의 특정 부분이 걸리는 시간을 측정하려면 사용자 지정 타이밍을 추가하세요.

```javascript
DdRum.addTiming('<timing-name>');
```

Interaction to Next View는 아직 React Native SDK에서 사용할 수 없습니다.

## 모바일 바이탈 {% #mobile-vitals %}

다음 텔레메트리는 애플리케이션의 성능에 대한 인사이트를 제공합니다. 모바일 바이탈의 범위는 나쁨, 보통, 좋음으로 나뉩니다. {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}로 이동하여 애플리케이션을 선택하면 확인할 수 있습니다.

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 [끊김 없는](http://jankfree.org/) 사용자 경험을 보장하려면 애플리케이션이 60Hz 미만으로 프레임을 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 [메인 스레드 디스플레이 새로 고침 빈도](https://reactnative.dev/docs/performance#what-you-need-to-know-about-frames)를 추적합니다. **참고:** 새로 고침 빈도는 0~60fps 범위로 정규화됩니다. |
| JS 새로 고침 빈도 | RUM은 `@view.js_refresh_rate.average`, `@view.js_refresh_rate.min`, `@view.js_refresh_rate.max` 뷰 속성을 사용하여 애플리케이션의 JavaScript 스레드 디스플레이 새로 고침 빈도를 추적합니다. |
| 느린 렌더링 | 느린 렌더링을 통해 평균 프레임 속도가 55fps 미만인 뷰를 모니터링할 수 있습니다. |
| 정지된 프레임 | 렌더링에 700ms 이상 걸리는 프레임은 애플리케이션에서 멈추고 응답하지 않는 상태로 나타납니다. 이러한 뷰는 [정지된 프레임](https://firebase.google.com/docs/perf-mon/screen-traces?platform=ios#frozen-frames)으로 분류됩니다. RUM은 완료하는 데 100ms를 초과하는 시간이 걸리는 모든 작업에 대해 지속 시간과 함께 `long task` 이벤트를 추적합니다. |
| 애플리케이션 응답 없음 | 애플리케이션의 UI 스레드가 5초 넘게 차단되면 `Application Not Responding`(ANR) 오류가 트리거됩니다. RUM은 ANR 발생을 추적하고 ANR이 발생할 때 메인 스레드를 차단하는 전체 스택 트레이스를 캡처합니다. |
| 버전별 무충돌 세션 | [애플리케이션 충돌](https://docs.microsoft.com/en-us/appcenter/sdk/crashes/react-native)은 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 보고됩니다. RUM은 전체 충돌 보고서를 추적하고 Error Tracking을 통해 시간 경과에 따른 추세를 보여줍니다. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 [배터리 수명](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)에 영향을 미칩니다. RUM은 각 뷰의 초당 CPU 틱과 세션 동안의 CPU 사용률을 추적합니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 [메모리 부족 충돌](https://docs.sentry.io/platforms/apple/guides/ios/configuration/out-of-memory/)을 유발하여 사용자 경험을 저하시킬 수 있습니다. RUM은 세션 동안 각 뷰에 대해 애플리케이션이 사용하는 물리적 메모리 양을 바이트 단위로 추적합니다. 권장 범위는 양호의 경우 <200MB, 보통의 경우 <400MB입니다. |
