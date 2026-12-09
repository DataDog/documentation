{% alert level="info" %}
Tracking background events may lead to additional sessions, which can impact billing. For questions, [contact Datadog support](/help/).
{% /alert %}

You can track events such as crashes and network requests when your application is in the background (for example, when no active view is available). By default, `trackBackgroundEvents` is set to `false`.

To track background events, set `trackBackgroundEvents` to `true` when you enable RUM:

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

When the application leaves the foreground, RUM stops the current view if it was tracked automatically. Views started manually with `startView` keep running. Without background event tracking, events tracked while no view is active are skipped. For details, see [Data Collected][1].

**Note**: On macOS, `trackBackgroundEvents` is not available, because macOS apps do not move to the background. After the first view starts, events tracked while no view is active are kept in a view named `NoActiveView`. This behavior is always on, so these events can also lead to additional sessions. For details, see [App life cycle on macOS][2].

[1]: /real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle
[2]: /real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#app-life-cycle-on-macos
