## ユーザーの操作を自動的に追跡する{% #automatically-track-user-interactions %}

{% alert level="info" %}
アプリケーションで Jetpack Compose を使用している場合、Compose UI(ユーザーインターフェース) でのアクションの追跡には、専用の Compose ライブラリと `enableComposeActionTracking()` が必要です。[Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose) を参照してください。
{% /alert %}

ユーザーの操作(タップ、スクロール、スワイプなど)を RUM(リアルユーザーモニタリング) アクションとして自動的に追跡するには、RUM 構成を構築する際に `trackUserInteractions()` を呼び出します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

ユーザーが操作したウィジェットに基づいて RUM アクションイベントにカスタム属性を追加するには、`ViewAttributesProvider` の実装を配列として `trackUserInteractions()` に渡します。アクションの自動追跡をオフにするには、`disableUserInteractionTracking()` を使用します。RUM 構成メソッドの完全なリストについては、[初期化パラメータ][1]を参照してください。

## アクションを手動で追跡し、カスタムイベントを送信する{% #manually-track-actions-and-send-custom-events %}

[アクションの自動追跡](#automatically-track-user-interactions)に加えて、`RumMonitor#addAction` を使用して特定のカスタムユーザーアクション(タップ、クリック、スクロールなど)を追跡することもできます。継続的なアクション追跡(ユーザーによるリストのスクロール操作の追跡など)には、`RumMonitor#startAction` と `RumMonitor#stopAction` を使用します。

アクションタイプは、"custom"、"click"、"tap"、"scroll"、"swipe"、"back" のいずれかである必要があります。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes);
}
```

{% /tab %}
{% /tabs %}

### ウィジェットを追跡する{% #track-widgets %}

ウィジェットは SDK(ソフトウェア開発キット) で自動的に追跡されません。ウィジェットからの UI 操作を手動で送信するには、Datadog API(アプリケーションプログラミングインターフェース) を呼び出します。[例を参照][2]。

収集される属性については、[収集されるデータ][3]を参照してください。

[1]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[2]: https://github.com/DataDog/dd-sdk-android/tree/master/sample/kotlin/src/main/kotlin/com/datadog/android/sample/widget
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=android#action-attributes
