## 네트워크 안정화 시간 {% #time-to-network-settled %}

네트워크 안정화 시간(TNS)은 자동으로 계산됩니다. 이는 뷰 시작과 뷰 시작 후 0.1초 이내에 시작된 모든 리소스가 완료되기까지의 시간을 측정합니다.

임계값을 사용자 지정하려면 `DatadogRumConfiguration`에 `initialResourceThreshold`(초 단위)을 설정하세요.

```dart
final rumConfiguration = DatadogRumConfiguration(
  applicationId: '<APPLICATION_ID>',
  initialResourceThreshold: 0.5, // Set threshold to 0.5s
);
```

## 상호작용에서 다음 뷰까지 걸리는 시간 {% #interaction-to-next-view %}

상호작용에서 다음 뷰까지 걸리는 시간(INV)은 Flutter SDK 버전 2.11.0부터 자동으로 계산됩니다. 이는 현재 뷰가 시작되기 3초 이내에 발생한 이전 뷰의 마지막 탭 또는 스와이프 동작을 사용합니다.

## 뷰 로딩 시간 {% #view-loading-time %}

뷰가 완전히 로드되어 표시될 준비가 되었을 때 SDK에 뷰 로딩이 완료되었음을 알리려면 `DatadogSdk.instance.rum`에서 `addViewLoadingTime`를 호출하세요.

```dart
DatadogSdk.instance.rum?.addViewLoadingTime();
```

현재 뷰에 대해 이전에 계산된 로딩 시간을 바꾸려면 `override: true`을 전달하세요. 이 API는 실험적이며 변경될 수 있습니다.

## 사용자 지정 타이밍 {% #custom-timings %}

히어로 이미지 표시와 같이 앱의 특정 부분이 걸리는 시간을 측정하려면 `addTiming`를 사용하세요.

```dart
void _onHeroImageLoaded() {
    DatadogSdk.instance.rum?.addTiming("hero_image");
}
```

RUM Explorer에서 사용자 지정 타이밍을 바탕으로 [측정값을 생성](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)하려면 `@view.custom_timings.<timing_name>` 속성을 사용하세요.

## 모바일 바이탈 {% #mobile-vitals %}

다음 텔레메트리는 애플리케이션의 성능에 대한 인사이트를 제공합니다. 모바일 바이탈의 범위는 나쁨, 보통, 좋음으로 나뉩니다. {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}로 이동하여 애플리케이션을 선택하면 확인할 수 있습니다.

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 [끊김 없는](https://docs.flutter.dev/perf/ui-performance) 사용자 경험을 보장하려면 애플리케이션이 60Hz 미만으로 프레임을 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 [메인 스레드 디스플레이 새로 고침 빈도](https://docs.flutter.dev/tools/devtools/performance)를 추적합니다. **참고:** 새로 고침 빈도는 0~60fps 범위로 정규화됩니다. |
| 느린 렌더링 | 느린 렌더링을 사용하면 위에서 언급한 새로 고침 빈도 속성으로 렌더링에 16ms 넘게 걸리거나 렌더링 속도가 60Hz에 못 미치는 뷰를 모니터링할 수 있습니다. |
| 정지된 프레임 | 렌더링에 700ms 이상 걸리는 프레임은 애플리케이션에서 멈추고 응답하지 않는 상태로 나타납니다. RUM은 100ms 넘게 걸리는 모든 작업의 지속 시간과 함께 `long task` 이벤트를 추적하여 최종 사용자에게 어떤 뷰가 멈춘 것처럼 보이는지 모니터링할 수 있게 합니다. |
| 애플리케이션 응답 없음 | Android에서 애플리케이션의 UI 스레드가 5초 넘게 차단되면 `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) 오류가 트리거됩니다. RUM은 ANR 발생을 추적하고 ANR이 발생할 때 메인 스레드를 차단하는 전체 스택 트레이스를 캡처합니다. |
| 버전별 무충돌 세션 | [애플리케이션 충돌](https://docs.flutter.dev/reference/crash-reporting)은 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 보고됩니다. RUM은 전체 충돌 보고서를 추적하고 [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter)을 통해 시간 경과에 따른 추세를 보여줍니다. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 배터리 수명에 영향을 미칩니다. RUM은 각 뷰의 초당 CPU 틱과 세션 동안의 CPU 사용률을 추적합니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 [메모리 부족 충돌](https://docs.flutter.dev/perf/best-practices#build-and-display-frames-in-16ms)을 유발하여 사용자 경험을 저하시킬 수 있습니다. RUM은 세션 동안 각 뷰에 대해 애플리케이션이 사용하는 물리적 메모리 양을 바이트 단위로 추적합니다. 권장 범위는 양호의 경우 200MB 미만, 보통의 경우 400MB 미만입니다. |
| 위젯 빌드 시간 | UI 스레드에서 프레임을 빌드하는 데 걸리는 시간입니다. 부드러운 애니메이션을 위해 이 시간은 60 FPS의 경우 16ms, 120 FPS의 경우 8ms를 초과해서는 안 됩니다. 이 값이 높으면 이 뷰에 대한 빌드 메서드를 최적화해야 한다는 의미입니다. Flutter 문서의 [빌드 비용 제어](https://docs.flutter.dev/perf/best-practices#control-build-cost)를 참조하세요. |
| 래스터 시간 | 래스터 스레드에서 프레임을 래스터화하는 데 걸리는 시간입니다. 부드러운 애니메이션을 위해 이 시간은 60 FPS의 경우 16ms, 120 FPS의 경우 8ms를 초과해서는 안 됩니다. 이 값이 높으면 뷰를 렌더링하기 복잡하다는 의미일 수 있습니다. Flutter 문서의 [GPU 그래프에서 문제 식별하기](https://docs.flutter.dev/perf/ui-performance#identifying-problems-in-the-gpu-graph)를 참조하세요. |

### Flutter 전용 성능 메트릭 활성화 {% #enable-flutter-specific-performance-metrics %}

위젯 빌드 시간과 래스터 시간은 `DatadogRumConfiguration`에서 `reportFlutterPerformance: true`을 설정할 때만 수집됩니다.
