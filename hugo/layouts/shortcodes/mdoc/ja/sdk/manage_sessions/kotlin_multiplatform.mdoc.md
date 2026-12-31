## セッションのサンプルレートの設定 {% #configure-the-session-sample-rate %}

RUM 設定で `setSessionSampleRate(<sampleRate>)` を使用して、RUM セッションのサンプルレートを設定します。サンプルレートは 0～100% の割合です: `0` は RUM イベントが送信されないことを意味し、`100` (デフォルト) はすべてのセッションが保持されることを意味します。

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build()
Rum.enable(rumConfig)
```

セッションのサンプルレートは調整できますが、Datadog では保持量の制御に [保持フィルター][1] の使用を推奨します。パラメータの完全なリファレンスについては、[初期化パラメータ][2] を参照します。

## セッション ID の取得 {% #retrieve-the-session-id %}

RUM セッション ID の取得は、トラブルシューティングに役立ちます。例えば、サポートリクエスト、メール、バグレポートにセッション ID を添付すると、サポートチームが後で Datadog 内のユーザーセッションを見つけられます。

`sessionStarted` イベントを待たずに、実行時に RUM セッション ID にアクセスできます: 

```kotlin
GlobalRumMonitor.get().getCurrentSessionId { sessionId ->
  currentSessionId = sessionId
}
```

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
