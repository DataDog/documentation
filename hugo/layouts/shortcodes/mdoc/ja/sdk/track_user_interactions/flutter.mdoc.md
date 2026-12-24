## ユーザーのインタラクションを自動的に追跡する {% #automatically-track-user-interactions %}

[`RumUserActionDetector`][1] を使用して、特定の Widget ツリー内で発生するユーザーのタップを追跡します: 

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

`RumUserActionDetector` は、ツリー内で発生するユーザーのタップアクションを自動的に検出し、RUM に送信します。これは、いくつかの一般的な Flutter ウィジェットとのインタラクションを検出します。

ほとんどのボタンの種類では、検出器は子の `Text` ウィジェットを探し、それをアクションの説明に使用します。その他の場合は、子の `Semantics` オブジェクト、または `Icon.semanticsLabel` プロパティが設定された `Icon` を探します。

あるいは、任意の Widget ツリーを [`RumUserActionAnnotation`][2] で囲むと、ツリーの Semantics を変更せずに、子ツリーで検出されたユーザーアクションの報告に指定した説明を使用できます。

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

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

`DatadogSdk.instance.rum?.addAction` を使用して、タップ、クリック、スクロールなどの特定のユーザーアクションを追跡することもできます。

`RumActionType.tap` のような瞬時の RUM アクションを手動で登録するには、`DatadogSdk.instance.rum?.addAction()` を使用します。`RumActionType.scroll` のような継続的な RUM アクションには、`DatadogSdk.instance.rum?.startAction()` または `DatadogSdk.instance.rum?.stopAction()` を使用します。

例: 

```dart
void _downloadResourceTapped(String resourceName) {
    DatadogSdk.instance.rum?.addAction(
        RumActionType.tap,
        resourceName,
    );
}
```

`DatadogSdk.instance.rum?.startAction` と `DatadogSdk.instance.rum?.stopAction` を使用する場合、Datadog Flutter SDK がアクションの開始と完了を照合できるように、`type` アクションは同一である必要があります。

アクションに対して収集される属性については、[収集されるデータ][3] を参照します。

[1]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionDetector-class.html
[2]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionAnnotation-class.html
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
