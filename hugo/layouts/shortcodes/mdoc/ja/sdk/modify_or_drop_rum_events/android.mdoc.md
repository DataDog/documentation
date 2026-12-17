## RUM イベントの変更{% #modify-rum-events %}

RUM イベントがバッチ処理される前に属性を変更するには、RUM Android SDK の初期化時に、各イベントタイプに対して `EventMapper<T>` の実装を指定します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build();
```

{% /tab %}
{% /tabs %}

各マッパーはイベントを受け取り、変更を適用して返します。変更可能な属性については、[変更可能な属性](#modifiable-attributes)を参照してください。

## RUM イベントの破棄{% #drop-rum-events %}

アクション、エラー、リソース、またはロングタスクイベントを破棄するには、対応する `EventMapper<T>` の実装から `null` を返します。イベントは Datadog に送信されません。

**注**: ビューイベントは破棄できません。ビューイベントマッパーは、null 以外のイベントを返す必要があります。

## 変更可能な属性 {% #modifiable-attributes %}

`EventMapper<T>`インターフェースを実装する際、各イベントタイプで変更可能な属性は以下の通りです。

| イベントタイプ    | 属性キー        | 説明                                      |
| ------------- | --------------------- | ------------------------------------------------ |
| ViewEvent     | `view.referrer`      | ページの最初のビューへのリンク元 URL。|
|               | `view.url`           | ビューの URL。                                |
|               | `view.name`          | ビューの名前。                               |
| ActionEvent   |                       |                                                   |
|               | `action.target.name` | ターゲット名。                                    |
|               | `view.referrer`      | ページの最初のビューへのリンク元 URL。|
|               | `view.url`           | ビューの URL。                                |
|               | `view.name`          | ビューの名前。                               |
| ErrorEvent    |                       |                                                   |
|               | `error.message`      | エラーメッセージ。                                  |
|               | `error.stack`        | エラーのスタックトレース。                        |
|               | `error.resource.url` | リソースの URL。                            |
|               | `view.referrer`      | ページの最初のビューへのリンク元 URL。|
|               | `view.url`           | ビューの URL。                                |
|               | `view.name`          | ビューの名前。                               |
| ResourceEvent |                       |                                                   |
|               | `resource.url`       | リソースの URL。                            |
|               | `view.referrer`      | ページの最初のビューへのリンク元 URL。|
|               | `view.url`           | ビューの URL。                                |
|               | `view.name`          | ビューの名前。                               |
| LongTaskEvent |                       |                                                   |
|               | `view.referrer`      | ページの最初のビューへのリンク元 URL。|
|               | `view.url`           | ビューの URL。                                |
|               | `view.name`          | ビューの名前。                                |
