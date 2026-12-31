## 뷰 자동 추적 {% #automatically-track-views %}

Flutter Navigator v2.0을 사용하는 경우, 자동 뷰 추적 설정은 라우팅 미들웨어에 따라 다릅니다. [go_router][2], [AutoRoute][3], [Beamer][4]와 통합하는 방법에 대한 지침은 [Flutter 통합 라이브러리][1]를 참조하세요.

### Flutter Navigator v1 {% #flutter-navigator-v1 %}

Datadog Flutter 플러그인은 MaterialApp에서 `DatadogNavigationObserver` 사용 시 명명된 경로를 자동으로 추적할 수 있습니다.

```dart
MaterialApp(
  home: HomeScreen(),
  navigatorObservers: [
    DatadogNavigationObserver(DatadogSdk.instance),
  ],
);
```

이는 명명된 경로를 사용하거나 `PageRoute`의 `settings` 매개변수에 이름을 제공한 경우에 작동합니다.

명명된 경로를 사용하지 않는 경우, `DatadogNavigationObserverProvider` 위젯과 함께 `DatadogRouteAwareMixin` 사용 시 RUM 뷰를 자동으로 시작하고 중지할 수 있습니다. `DatadogRouteAwareMixin` 사용 시 `initState`의 모든 로직을 `didPush`로 이동하세요.

### Flutter Navigator v2 {% #flutter-navigator-v2 %}

`MaterialApp.router` 명명된 생성자를 사용하는 Flutter Navigator v2.0을 사용 중이라면, 설정은 라우팅 미들웨어 사용 여부와 사용하는 미들웨어에 따라 달라집니다. [`go_router`][2]에서 Flutter Navigator v1과 동일한 관찰자 인터페이스를 사용하므로, `DatadogNavigationObserver`도 다른 관찰자와 함께 `GoRouter`의 매개변수로 추가할 수 있습니다.

```dart
final _router = GoRouter(
  routes: [
    // Your route information here
  ],
  observers: [
    DatadogNavigationObserver(datadogSdk: DatadogSdk.instance),
  ],
);
MaterialApp.router(
  routerConfig: _router,
  // Your remaining setup
)
```

`go_router` 이외의 라우터를 사용하는 예제는 [Flutter Navigator v1](#flutter-navigator-v1)에서 확인하세요.

### 뷰 이름 바꾸기 {% #renaming-views %}

모든 설정에서 [`viewInfoExtractor`][5] 콜백을 제공하여 뷰의 이름을 바꾸거나 사용자 지정 경로를 제공할 수 있습니다. 이 함수에서 `defaultViewInfoExtractor` 호출 시 관찰자의 기본 동작으로 돌아갈 수 있습니다. 예를 들면 다음과 같습니다.

```dart
RumViewInfo? infoExtractor(Route<dynamic> route) {
  var name = route.settings.name;
  if (name == 'my_named_route') {
    return RumViewInfo(
      name: 'MyDifferentName',
      attributes: {'extra_attribute': 'attribute_value'},
    );
  }

  return defaultViewInfoExtractor(route);
}

var observer = DatadogNavigationObserver(
  datadogSdk: DatadogSdk.instance,
  viewInfoExtractor: infoExtractor,
);
```

## 수동 뷰 추적 {% #manually-track-views %}

자동 뷰 추적이 앱에 적합하지 않은 경우(예: 명명된 경로 또는 지원되는 라우터를 사용하지 않는 경우), `startView` 및 `stopView` 사용 시 수동으로 뷰를 시작하고 중지할 수 있습니다. SDK가 뷰의 시작과 끝을 연결할 수 있도록 두 호출 모두에서 동일한 `key` 값을 사용하세요.

```dart
// When the view appears
DatadogSdk.instance.rum?.startView('<view-key>', 'View Name', {'custom.foo': 'something'});

// When the view disappears
DatadogSdk.instance.rum?.stopView('<view-key>');
```

뷰에 대해 수집된 속성은 [수집된 데이터][6]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/additional_plugins/?platform=flutter
[2]: https://pub.dev/packages?q=go_router
[3]: https://pub.dev/packages/auto_route
[4]: https://pub.dev/packages/beamer
[5]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/ViewInfoExtractor.html
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter
