## RUM イベントの変更 {% #modify-rum-events %}

RUM イベントを Datadog に送信する前に属性を変更したり、イベントを完全に破棄したりするには、RUM iOS SDK の設定時に Event Mappers API を使用します: 

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    viewEventMapper: { RUMViewEvent in
        return RUMViewEvent
    },
    resourceEventMapper: { RUMResourceEvent in
        return RUMResourceEvent
    },
    actionEventMapper: { RUMActionEvent in
        return RUMActionEvent
    },
    errorEventMapper: { RUMErrorEvent in
        return RUMErrorEvent
    },
    longTaskEventMapper: { RUMLongTaskEvent in
        return RUMLongTaskEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setViewEventMapper:^DDRUMViewEvent * _Nonnull(DDRUMViewEvent * _Nonnull RUMViewEvent) {
    return RUMViewEvent;
}];

[configuration setErrorEventMapper:^DDRUMErrorEvent * _Nullable(DDRUMErrorEvent * _Nonnull RUMErrorEvent) {
    return RUMErrorEvent;
}];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];

[configuration setActionEventMapper:^DDRUMActionEvent * _Nullable(DDRUMActionEvent * _Nonnull RUMActionEvent) {
    return RUMActionEvent;
}];

[configuration setLongTaskEventMapper:^DDRUMLongTaskEvent * _Nullable(DDRUMLongTaskEvent * _Nonnull RUMLongTaskEvent) {
    return RUMLongTaskEvent;
}];
```

{% /tab %}
{% /tabs %}

各マッパーは `(T) -> T?` というシグネチャを持つ Swift クロージャであり、`T` は具体的な RUM イベントタイプです。これにより、イベントが送信される前にイベントの一部を変更できます。

例えば、RUM リソースの `url` に含まれる機密情報を伏せるには、カスタム `redacted(_:) -> String` 関数を実装し、それを `resourceEventMapper` で使用します: 

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    resourceEventMapper: { RUMResourceEvent in
        var RUMResourceEvent = RUMResourceEvent
        RUMResourceEvent.resource.url = redacted(RUMResourceEvent.resource.url)
        return RUMResourceEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];
```

{% /tab %}
{% /tabs %}

## RUM イベントの破棄 {% #drop-rum-events %}

エラー、リソース、アクション、またはロングタスクのマッパーから `nil` を返すと、イベントは完全に破棄され、Datadog には送信されません。

ビューイベントは破棄できないため、ビューイベントマッパーから返される値は `nil` であってはなりません。ビューを破棄するには、`UIKitRUMViewsPredicate` の実装をカスタマイズします。詳細については、[ビューの自動追跡](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views)を参照します。

## 変更可能な属性 {% #modifiable-attributes %}

イベントのタイプに応じて、特定のプロパティのみを変更できます: 

| イベントタイプ       | 属性キー                        | 説明                                      |
| ---------------- | ------------------------------------- | -------------------------------------------------- |
| RUMActionEvent   | `RUMActionEvent.action.target?.name` | アクションの名前。                             |
|                  | `RUMActionEvent.view.url`            | このアクションにリンクされているビューの URL。          |
| RUMErrorEvent    | `RUMErrorEvent.error.message`        | エラーメッセージ。                                  |
|                  | `RUMErrorEvent.error.stack`          | エラーのスタックトレース。                        |
|                  | `RUMErrorEvent.error.resource?.url`  | エラーが参照するリソースの URL。        |
|                  | `RUMErrorEvent.view.url`             | このエラーにリンクされているビューの URL。           |
| RUMResourceEvent | `RUMResourceEvent.resource.url`      | リソースの URL。                            |
|                  | `RUMResourceEvent.view.url`          | このリソースにリンクされているビューの URL。        |
| RUMViewEvent     | `RUMViewEvent.view.name`             | ビューの名前。                               |
|                  | `RUMViewEvent.view.url`              | ビューの URL。                                |
|                  | `RUMViewEvent.view.referrer`         | ページの最初のビューにリンクしていた URL。 |
