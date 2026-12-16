## Automatically track views

You can automatically track views with UIKit and SwiftUI. On macOS, you can automatically track AppKit views.

### UIKit

To automatically track views (`UIViewControllers`), use the `uiKitViewsPredicate` option when enabling RUM. By default, views are named with the view controller's class name. To customize it, provide your own implementation of the `predicate` which conforms to `UIKitRUMViewsPredicate` protocol:

{% tabs %}
{% tab label="Swift" %}

```swift
public protocol UIKitRUMViewsPredicate {
    func rumView(for viewController: UIViewController) -> RUMView?
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@protocol DDUIKitRUMViewsPredicate <NSObject>
- (DDRUMView * _Nullable)rumViewFor:(UIViewController * _Nonnull)viewController;
@end
```

{% /tab %}
{% /tabs %}

Inside the `rumView(for:)` implementation, your app should decide if a given `UIViewController` instance should start a RUM view (return a value) or not (return `nil`). The returned `RUMView` value must specify the `name` and may provide additional `attributes` for the created RUM view.

For instance, you can configure the predicate to use explicit type check for each view controller in your app:

{% tabs %}
{% tab label="Swift" %}

```swift
class YourCustomPredicate: UIKitRUMViewsPredicate {

    func rumView(for viewController: UIViewController) -> RUMView? {
        switch viewController {
        case is HomeViewController:     return .init(name: "Home")
        case is DetailsViewController:  return .init(name: "Details")
        default:                        return nil
        }
    }
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@interface YourCustomPredicate : NSObject<DDUIKitRUMViewsPredicate>

@end

@implementation YourCustomPredicate

- (DDRUMView * _Nullable)rumViewFor:(UIViewController * _Nonnull)viewController {
    if ([viewController isKindOfClass:[HomeViewController class]]) {
        return [[DDRUMView alloc] initWithName:@"Home" attributes:@{}];
    }

    if ([viewController isKindOfClass:[DetailsViewController class]]) {
        return [[DDRUMView alloc] initWithName:@"Details" attributes:@{}];
    }

    return nil;
}

@end
```

{% /tab %}
{% /tabs %}

You can even come up with a more dynamic solution depending on your app's architecture.

For example, if your view controllers use `accessibilityLabel` consistently, you can name views by the value of accessibility label:

{% tabs %}
{% tab label="Swift" %}

```swift
class YourCustomPredicate: UIKitRUMViewsPredicate {

    func rumView(for viewController: UIViewController) -> RUMView? {
        guard let accessibilityLabel = viewController.accessibilityLabel else {
            return nil
        }

        return RUMView(name: accessibilityLabel)
    }
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@interface YourCustomPredicate : NSObject<DDUIKitRUMViewsPredicate>

@end

@implementation YourCustomPredicate

- (DDRUMView * _Nullable)rumViewFor:(UIViewController * _Nonnull)viewController {
    if (viewController.accessibilityLabel) {
        return [[DDRUMView alloc] initWithName:viewController.accessibilityLabel attributes:@{}];
    }

    return nil;
}

@end
```

{% /tab %}
{% /tabs %}

**Note**: The RUM iOS SDK calls `rumView(for:)` many times while your app is running. Datadog recommends keeping its implementation fast and single-threaded.

### AppKit

On macOS, `uiKitViewsPredicate` is not available. To automatically track views (`NSViewControllers`), use the `appKitViewsPredicate` option when enabling RUM. By default, this option is `nil`, so no AppKit views are tracked.

The default predicate, `DefaultAppKitRUMViewsPredicate`, names views with the view controller's class name. It ignores view controllers defined by AppKit and SwiftUI, such as `NSHostingController`, and `NSCollectionViewItem` and its subclasses. To customize it, provide your own implementation of the `AppKitRUMViewsPredicate` protocol:

{% tabs %}
{% tab label="Swift" %}

```swift
public protocol AppKitRUMViewsPredicate {
    func rumView(for viewController: NSViewController) -> RUMView?
}

// Example: name views explicitly and ignore the rest
class YourCustomPredicate: AppKitRUMViewsPredicate {
    func rumView(for viewController: NSViewController) -> RUMView? {
        switch viewController {
        case is SidebarViewController:  return .init(name: "Sidebar")
        case is DetailsViewController:  return .init(name: "Details")
        default:                        return nil
        }
    }
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@protocol DDAppKitRUMViewsPredicate <NSObject>
- (DDRUMView * _Nullable)rumViewFor:(NSViewController * _Nonnull)viewController;
@end

@interface YourCustomPredicate : NSObject<DDAppKitRUMViewsPredicate>
@end

@implementation YourCustomPredicate
- (DDRUMView * _Nullable)rumViewFor:(NSViewController * _Nonnull)viewController {
    if ([viewController isKindOfClass:[SidebarViewController class]]) {
        return [[DDRUMView alloc] initWithName:@"Sidebar" attributes:@{}];
    }
    return nil;
}
@end
```

{% /tab %}
{% /tabs %}

The SDK starts a view at the `viewDidAppear()` event of the `NSViewController` and stops it at `viewDidDisappear()`. Views from all windows share one stack: the active view is the most recent view controller that appeared and has not disappeared, whichever window it belongs to. When it disappears, the previous view in the stack restarts.

To track SwiftUI views on macOS, use the `trackRUMView(name:)` modifier described in the [Instrument SwiftUI views](#instrument-swiftui-views) section.

### SwiftUI

To automatically track views with SwiftUI, use the `swiftUIViewsPredicate` option when enabling RUM.

**Note**: On macOS, Datadog recommends tracking SwiftUI views with the `trackRUMView(name:)` modifier described in the [Instrument SwiftUI views](#instrument-swiftui-views) section.

The mechanism to extract a SwiftUI view name relies on reflection. As a result, view names may not always be meaningful. If a meaningful name cannot be extracted, a generic name such as `AutoTracked_HostingController_Fallback` or `AutoTracked_NavigationStackController_Fallback` is used.

You can use the default predicate (`DefaultSwiftUIRUMViewsPredicate`) or provide your own implementation of the `SwiftUIRUMViewsPredicate` protocol to customize or filter view names.

{% tabs %}
{% tab label="Swift" %}

```swift
public protocol SwiftUIRUMViewsPredicate {
    func rumView(for extractedViewName: String) -> RUMView?
}

// Example: Custom predicate to ignore fallback names and rename views
class CustomSwiftUIPredicate: SwiftUIRUMViewsPredicate {
    func rumView(for extractedViewName: String) -> RUMView? {
        if extractedViewName == "AutoTracked_HostingController_Fallback" ||
           extractedViewName == "AutoTracked_NavigationStackController_Fallback" {
            return nil // Ignore fallback names
        }
        if extractedViewName == "MySpecialView" {
            return RUMView(name: "Special")
        }
        return RUMView(name: extractedViewName)
    }
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@protocol DDSwiftUIRUMViewsPredicate <NSObject>
- (DDRUMView * _Nullable)rumViewFor:(NSString * _Nonnull)extractedViewName;
@end

@interface CustomSwiftUIPredicate : NSObject <DDSwiftUIRUMViewsPredicate>
@end

@implementation CustomSwiftUIPredicate
- (DDRUMView * _Nullable)rumViewFor:(NSString * _Nonnull)extractedViewName {
    if ([extractedViewName isEqualToString:@"AutoTracked_HostingController_Fallback"] ||
        [extractedViewName isEqualToString:@"AutoTracked_NavigationStackController_Fallback"]) {
        return nil; // Ignore fallback names
    }
    if ([extractedViewName isEqualToString:@"MySpecialView"]) {
        return [[DDRUMView alloc] initWithName:@"Special" attributes:@{}];
    }
    return [[DDRUMView alloc] initWithName:extractedViewName attributes:@{}];
}
@end
```

{% /tab %}
{% /tabs %}

**Notes:**
- Datadog recommends enabling UIKit view tracking as well, even if your app is built entirely with SwiftUI.
- Tab bars are not tracked automatically. Use [manual tracking](#manually-track-views) for each tab view to track them.
- If you use both automatic and manual tracking, you may see duplicate events. To avoid this, rely on a single instrumentation method or use a custom predicate to filter out duplicates.

## Manually track views

In addition to [tracking views automatically](#automatically-track-views), you can track specific distinct views such as `viewControllers` when they become visible and interactive. Stop tracking when the view is no longer visible using the following methods in `RUMMonitor.shared()`:

- `.startView(viewController:)`
- `.stopView(viewController:)`

For example:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

// in your `UIViewController`:
let rum = RUMMonitor.shared()

override func viewDidAppear(_ animated: Bool) {
    super.viewDidAppear(animated)
    rum.startView(viewController: self)
}

override func viewDidDisappear(_ animated: Bool) {
  super.viewDidDisappear(animated)
  rum.stopView(viewController: self)
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;
// in your `UIViewController`:

- (void)viewDidAppear:(BOOL)animated {
    [super viewDidAppear:animated];

    [[DDRUMMonitor shared] startViewWithViewController:self name:nil attributes:@{}];
}

- (void)viewDidDisappear:(BOOL)animated {
    [super viewDidDisappear:animated];

    [[DDRUMMonitor shared] stopViewWithViewController:self attributes:@{}];
}
```

{% /tab %}
{% /tabs %}

**Note**: On macOS, call the same methods from the `viewDidAppear()` and `viewDidDisappear()` methods of your `NSViewController`.

For more details and available options, see [`RUMMonitorProtocol` in GitHub][1].

### Instrument SwiftUI views

You can also instrument views of `SwiftUI` applications manually. The instrumentation also works with hybrid `UIKit` and `SwiftUI` applications.

To instrument a `SwiftUI.View`, add the following method to your view declaration:

```swift
import SwiftUI
import DatadogRUM

struct FooView: View {

    var body: some View {
        FooContent {
            ...
        }
        .trackRUMView(name: "Foo")
    }
}
```

The `trackRUMView(name:)` method starts and stops a view when the `SwiftUI` view appears and disappears from the screen.

For the attributes collected, see [Data Collected](/real_user_monitoring/setup/data_collected/?platform=ios#view-attributes).

## Views instrumentation versus app life cycle

RUM integrates with `UIKit` and `SwiftUI` views and also provides APIs for manual view tracking. The timing of when a view starts and ends depends on the type of instrumentation used:

**UIKit Views**: When [automatically tracking UIKit views](#uikit) using `UIKitRUMViewsPredicate`, RUM starts the view at the `viewDidAppear(animated:)` event of the `UIViewController` life cycle. The view is stopped at `viewDidDisappear(animated:)`.
**SwiftUI Views**: When [tracking SwiftUI views](#swiftui) with the `.trackRUMView(name:)` view modifier, RUM starts the view at the `onAppear(perform:)` callback and stops it at `onDisappear(perform:)`.
**Manual View Tracking**: When tracking views manually using `RUMMonitor` APIs, the view starts precisely when you call the `startView(...)` method and stops when you call the `stopView()` method.

When the application leaves the foreground, RUM automatically stops the current view, leaving no active view. Since RUM's data model requires an active view to track other events, by default, all events tracked in the background are skipped due to the absence of a view. To capture these events instead, see [Track Background Events](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios).

**Note**: If you're tracking views manually, you need to decide on your own whether the view should be stopped when the app leaves the foreground.

### App life cycle on macOS

When you [automatically track AppKit views](#appkit) with `AppKitRUMViewsPredicate`, RUM starts the view at the `viewDidAppear()` event of the `NSViewController` and stops it at `viewDidDisappear()`, for example when its window closes or the app is hidden.

macOS apps do not move to the background. RUM stops the current view when the Mac goes to sleep, and restarts it when the Mac wakes up. Switching to another app does not stop the view.

A macOS app often has no active view, for example after its last window closes, or when it only shows a menu bar item. After the first view of the app process has started, events tracked while no view is active are kept in a view named `NoActiveView` (URL `com/datadog/no-active-view/view`).

Errors, resources, actions, feature flag evaluations, and operations start this view. Long tasks and app hangs are added to it only if it is already active. The `NoActiveView` view stops when the next view starts. Before the first view starts, events are tracked in the `ApplicationLaunch` view, as on iOS.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
