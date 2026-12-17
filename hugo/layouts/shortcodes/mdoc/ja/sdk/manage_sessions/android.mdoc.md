## セッションのサンプルレートを設定する {% #configure-the-session-sample-rate %}

RUM 設定で `setSessionSampleRate(<sampleRate>)` を使用して、RUM セッションのサンプルレートを設定します。サンプルレートは 0 から 100 までのパーセンテージで、`0` は RUM イベントが送信されないこと、`100` (デフォルト) はすべてのセッションが保持されることを意味します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

セッションのサンプルレートを調整することは可能ですが、Datadog では保持するデータ量を制御するために [保持フィルター][1] を使用することを推奨しています。パラメータの完全なリファレンスについては、[初期化パラメータ][2]を参照してください。

## セッション ID を取得する {% #retrieve-the-session-id %}

RUM セッション ID を取得することは、トラブルシューティングに役立ちます。例えば、サポートリクエスト、メール、バグレポートにセッション ID を添付すると、サポートチームが後で Datadog でユーザーセッションを見つけられます。

`sessionStarted` イベントを待たずに、実行時に RUM セッション ID にアクセスできます: 

```kotlin
GlobalRumMonitor.get().getCurrentSessionId { sessionId ->
  currentSessionId = sessionId
}
```

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
