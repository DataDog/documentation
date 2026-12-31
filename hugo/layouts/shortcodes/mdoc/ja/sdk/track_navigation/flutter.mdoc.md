## ビューの自動追跡 {% #automatically-track-views %}

Flutter Navigator v2.0 を使用している場合、ビューの自動追跡の設定は、使用するルーティングミドルウェアによって異なります。[go_router][2]、[AutoRoute][3]、[Beamer][4] との統合方法については、[Flutter 統合ライブラリ][1] を参照してください。

### Flutter Navigator v1 {% #flutter-navigator-v1 %}

Datadog Flutter Plugin は、MaterialApp の `DatadogNavigationObserver` を使用して名前付きルートを自動的に追跡できます。

```dart
MaterialApp(
  home: HomeScreen(),
  navigatorObservers: [
    DatadogNavigationObserver(DatadogSdk.instance),
  ],
);
```

これは、名前付きルートを使用している場合、または `PageRoute` の `settings` パラメーターに名前を指定している場合に機能します。

名前付きルートを使用していない場合は、`DatadogRouteAwareMixin` を `DatadogNavigationObserverProvider` ウィジェットと組み合わせて使用すると、RUM(リアルユーザーモニタリング) ビューを自動的に開始および停止できます。`DatadogRouteAwareMixin` を使用する場合は、ロジックを `initState` から `didPush` に移動します。

### Flutter Navigator v2 {% #flutter-navigator-v2 %}

`MaterialApp.router` 名前付きコンストラクターを使用する Flutter Navigator v2.0 では、設定はルーティングミドルウェアの使用有無と、使用する場合はその種類によって異なります。[`go_router`][2] は Flutter Navigator v1 と同じオブザーバーインターフェースを使用しているため、`DatadogNavigationObserver` を他のオブザーバーとともに `GoRouter` のパラメーターとして追加できます。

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

`go_router` 以外のルーターを使用する例については、[Flutter Navigator v1](#flutter-navigator-v1) を参照してください。

### ビュー名の変更 {% #renaming-views %}

すべての設定で、[`viewInfoExtractor`][5] コールバックを指定すると、ビュー名を変更したり、カスタムパスを指定したりできます。この関数は、`defaultViewInfoExtractor` を呼び出すことで、オブザーバーのデフォルト動作にフォールバックできます。例:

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

## ビューの手動追跡 {% #manually-track-views %}

ビューの自動追跡がアプリに適していない場合 (名前付きルートやサポート対象のルーターを使用していない場合など)、`startView` と `stopView` を使用してビューを手動で開始および停止します。SDK がビューの開始と終了を照合できるように、両方の呼び出しで同じ `key` を使用します。

```dart
// When the view appears
DatadogSdk.instance.rum?.startView('<view-key>', 'View Name', {'custom.foo': 'something'});

// When the view disappears
DatadogSdk.instance.rum?.stopView('<view-key>');
```

ビューに対して収集される属性については、[収集されるデータ][6] を参照してください。

[1]: /ja/real_user_monitoring/setup/additional_plugins/?platform=flutter
[2]: https://pub.dev/packages?q=go_router
[3]: https://pub.dev/packages/auto_route
[4]: https://pub.dev/packages/beamer
[5]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/ViewInfoExtractor.html
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
