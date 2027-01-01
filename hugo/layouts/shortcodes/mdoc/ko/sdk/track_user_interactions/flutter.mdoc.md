## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

주어진 위젯 트리에서 발생하는 사용자 탭을 추적하려면 [`RumUserActionDetector`][1]을 사용하세요.

```dart
RumUserActionDetector(
  rum: DatadogSdk.instance.rum,
  child: Scaffold(
    appBar: AppBar(
      title: const Text('RUM'),
    ),
    body: // Rest of your application
  ),
);
```

`RumUserActionDetector`은 트리에서 발생하는 사용자 탭 동작을 자동으로 감지하여 RUM으로 전송합니다. 일반적인 여러 Flutter 위젯과의 상호작용을 감지합니다.

대부분의 버튼 유형에서 감지기는 액션 설명에 사용할 자식 `Text` 위젯을 찾습니다. 다른 경우에는 자식 `Semantics` 객체나 `Icon.semanticsLabel` 속성이 설정된 `Icon`을 찾습니다.

또는 트리의 Semantics를 변경하지 않고 자식 트리에서 감지된 사용자 액션을 보고할 때 제공된 설명을 사용하는 [`RumUserActionAnnotation`][2]로 모든 위젯 트리를 감쌀 수 있습니다.

```dart
Container(
  margin: const EdgeInsets.all(8),
  child: RumUserActionAnnotation(
    description: 'My Image Button',
    child: InkWell(
      onTap: onTap,
      child: Column(
        children: [
          FadeInImage.memoryNetwork(
            placeholder: kTransparentImage,
            image: image,
          ),
          Center(
            child: Text(
              text,
              style: theme.textTheme.headlineSmall,
            ),
          )
        ],
      ),
    ),
  ),
);
```

## 액션 수동 추적 및 커스텀 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

`DatadogSdk.instance.rum?.addAction`을 사용하여 탭, 클릭, 스크롤과 같은 특정 사용자 액션을 추적할 수도 있습니다.

`RumActionType.tap`와 같은 즉각적인 RUM 액션을 수동으로 등록하려면 `DatadogSdk.instance.rum?.addAction()`을 사용하세요. `RumActionType.scroll`와 같은 지속적인 RUM 액션에는 `DatadogSdk.instance.rum?.startAction()` 또는 `DatadogSdk.instance.rum?.stopAction()`을 사용하세요.

예를 들면 다음과 같습니다.

```dart
void _downloadResourceTapped(String resourceName) {
    DatadogSdk.instance.rum?.addAction(
        RumActionType.tap,
        resourceName,
    );
}
```

`DatadogSdk.instance.rum?.startAction`과 `DatadogSdk.instance.rum?.stopAction`을 사용할 때 Datadog Flutter SDK가 액션의 시작과 완료를 일치시키려면 `type` 액션이 동일해야 합니다.

액션에 대해 수집된 속성은 [수집된 데이터][3]를 참조하세요.

[1]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionDetector-class.html
[2]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionAnnotation-class.html
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter
