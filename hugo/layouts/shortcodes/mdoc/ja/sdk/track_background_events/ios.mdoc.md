{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、課金に影響する可能性があります。ご不明な点がございましたら、[Datadog サポートまでお問い合わせください](/help/)。
{% /alert %}

アプリケーションがバックグラウンドにある場合 (アクティブなビューがない場合など)、クラッシュやネットワークリクエストなどのイベントを追跡できます。デフォルトでは、`trackBackgroundEvents` は `false` に設定されています。

バックグラウンドイベントを追跡するには、RUM を有効にする際に `trackBackgroundEvents` を `true` に設定します。

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    trackBackgroundEvents: true
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.trackBackgroundEvents = YES;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

アプリケーションがフォアグラウンドから離れると、RUM は自動的に追跡されていた現在のビューの追跡を停止します。`startView` を使用して手動で開始されたビューの追跡は継続されます。バックグラウンドイベント追跡がない場合、ビューがアクティブでない間に追跡されたイベントはスキップされます。詳細については、[収集されるデータ][1] を参照してください。

**注**: macOS では、macOS アプリはバックグラウンドに移行しないため、`trackBackgroundEvents` は利用できません。最初のビューが開始された後、ビューがアクティブでない間に追跡されたイベントは、`NoActiveView` という名前のビューに保持されます。この動作は常に有効であるため、これらのイベントによってもセッション数が増加する可能性があります。詳細については、[macOS でのアプリのライフサイクル][2] を参照してください。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#app-life-cycle-on-macos
