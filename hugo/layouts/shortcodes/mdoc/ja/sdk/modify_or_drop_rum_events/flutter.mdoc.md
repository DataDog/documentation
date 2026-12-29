**注**: この機能は Flutter web アプリケーションでは利用できません。

## RUM イベントの変更{% #modify-rum-events %}

RUM イベントを Datadog に送信する前にその属性を変更したり、イベントを完全に破棄したりするには、Flutter RUM SDK の設定時に Event Mappers API を使用します。

```dart
final config = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        rumViewEventMapper: (event) => event,
        rumActionEventMapper: (event) => event,
        rumResourceEventMapper: (event) => event,
        rumErrorEventMapper: (event) => event,
        rumLongTaskEventMapper: (event) => event,
    ),
);
```

各マッパーは `(T) -> T?` というシグネチャを持つ関数で、`T` は具体的な RUM イベントのタイプです。これにより、送信前にイベントの一部を変更したり、イベントを完全に破棄したりできます。

例えば、RUM リソースの `url` に含まれる機密情報をマスキングするには、カスタムの `redacted` 関数を実装し、`rumResourceEventMapper` で使用します。

```dart
    rumResourceEventMapper: (event) {
        event.resource.url = redacted(event.resource.url);
        return event;
    },
```

## RUM イベントの破棄{% #drop-rum-events %}

エラー、リソース、またはアクションのマッパーから `null` を返すと、イベントは完全に破棄され、Datadog には送信されません。ビューイベントは破棄できないため、ビューイベントマッパーから返される値を `null` にしてはいけません。

## 変更可能な属性{% #modifiable-attributes %}

イベントのタイプに応じて、特定のプロパティのみを変更できます。

| イベントタイプ       | 属性キー                     | 説明                                 |
| ---------------- | ---------------------------------- | -------------------------------------------- |
| RumViewEvent     | `viewEvent.view.url`              | ビューの URL                           |
|                  | `viewEvent.view.referrer`         | ビューのリファラー                      |
| RumActionEvent   | `actionEvent.action.target?.name` | アクションの名前                        |
|                  | `actionEvent.view.referrer`       | このアクションにリンクされているビューのリファラー|
|                  | `actionEvent.view.url`            | このアクションにリンクされているビューの URL     |
| RumErrorEvent    | `errorEvent.error.message`        | エラーメッセージ                             |
|                  | `errorEvent.error.stack`          | エラーのスタックトレース                   |
|                  | `errorEvent.error.resource?.url`  | エラーが参照するリソースの URL   |
|                  | `errorEvent.view.referrer`        | このアクションにリンクされているビューのリファラー|
|                  | `errorEvent.view.url`             | このエラーにリンクされているビューの URL      |
| RumResourceEvent | `resourceEvent.resource.url`      | リソースの URL                       |
|                  | `resourceEvent.view.referrer`     | このアクションにリンクされているビューのリファラー|
|                  | `resourceEvent.view.url`          | このリソースにリンクされているビューの URL    |
