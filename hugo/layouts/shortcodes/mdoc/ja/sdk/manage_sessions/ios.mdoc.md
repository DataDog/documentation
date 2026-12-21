## セッションのサンプリングレートの設定 {% #configure-the-session-sample-rate %}

`RUM.Configuration` の `sessionSampleRate` パラメータを使用して、Datadog に送信される RUM セッションの割合を制御します。値は `0.0` から `100.0` の間である必要があります。値が `0.0` の場合はセッションが送信されず、`100.0` (デフォルト) の場合はすべてのセッションが送信されます。パラメータの完全なリファレンスについては、[初期化パラメータ][1] を参照します。

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    sessionSampleRate: 100
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.sessionSampleRate = 100;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

セッションのサンプリングレートは調整できますが、Datadog では保持するデータ量の制御に [保持フィルター][2] の使用を推奨しています。

## セッション ID の取得 {% #retrieve-the-session-id %}

RUM セッション ID の取得は、トラブルシューティングに役立ちます。例えば、サポートチームが後で Datadog でユーザーセッションを見つけられるように、サポートリクエスト、メール、またはバグレポートにセッション ID を添付できます。

`RUM.Configuration.onSessionStart` コールバックを待たずに、実行時に RUM セッション ID にアクセスできます: 

```swift
RUMMonitor.shared().currentSessionID(completion: { sessionId in
  currentSessionId = sessionId
})
```

[1]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[2]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
