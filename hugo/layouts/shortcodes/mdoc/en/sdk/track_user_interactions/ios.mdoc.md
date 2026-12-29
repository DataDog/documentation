## Automatically track user interactions

### UIKit

To automatically track user tap actions with UIKit, set the `uiKitActionsPredicate` option when enabling RUM.

Since SDK version 3.8.0, the UIKit predicate also tracks scroll and swipe actions. To turn this off, set `featureFlags: [.trackScrollAndSwipeActions: false]`. Scroll and swipe tracking isn't available on tvOS.

### SwiftUI

To automatically track user tap actions in SwiftUI, enable the `swiftUIActionsPredicate` option when enabling RUM.

**Notes:**
- Datadog recommends enabling UIKit action tracking as well even for pure SwiftUI apps as many interactive components rely on UIKit internally.
- On tvOS, only press interactions on the remote are tracked. Only a UIKit predicate is needed for this. If you have a pure SwiftUI app but want to track remote presses on tvOS, you should also enable UIKit instrumentation.
- The implementation differs between iOS 18+ and iOS 17 and below:
  - **iOS 18 and above:** Most interactions are reliably tracked with correct component names (for example, `SwiftUI_Button`, `SwiftUI_NavigationLink`).
  - **iOS 17 and below:** The SDK cannot distinguish between interactive and non-interactive components (for example, Button vs. Label). For that reason, actions are reported as `SwiftUI_Unidentified_Element`.
- If you use both automatic and manual tracking, you may see duplicate events. This is a known limitation. To avoid this, use only one instrumentation type - either automatic or manual.
- You can use the default predicate, `DefaultSwiftUIRUMActionsPredicate`, or provide your own to filter or rename actions. You can also disable legacy detection (iOS 17 and below) if you only want reliable iOS 18+ tracking:

{% tabs %}
{% tab label="Swift" %}

```swift
// Use the default predicate by disabling iOS 17 and below detection
let predicate = DefaultSwiftUIRUMActionsPredicate(isLegacyDetectionEnabled: false)

// Use your own predicate
class CustomSwiftUIActionsPredicate: SwiftUIRUMActionsPredicate {
    func rumAction(with componentName: String) -> RUMAction? {
        // Custom logic to filter or rename actions
        return RUMAction(name: componentName)
    }
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
// Use the default predicate by disabling iOS 17 and below detection
DDDefaultSwiftUIRUMActionsPredicate *swiftUIActionsPredicate = [[DDDefaultSwiftUIRUMActionsPredicate alloc] initWithIsLegacyDetectionEnabled:NO];

// Use your own predicate
@interface CustomSwiftUIActionsPredicate : NSObject <DDSwiftUIRUMActionsPredicate>
@end

@implementation CustomSwiftUIActionsPredicate
- (DDRUMAction * _Nullable)rumActionWith:(NSString * _Nonnull)componentName {
    // Custom logic to filter or rename actions
    return [[DDRUMAction alloc] initWithName:componentName attributes:@{}];
}
@end
```

{% /tab %}
{% /tabs %}

### Action reporting by iOS version

The table below shows how iOS 17 and iOS 18 report different user interactions.

| **Component**    | **iOS 18 reported name**                          | **iOS 17 reported name**             |
|------------------|---------------------------------------------------|--------------------------------------|
| Button           | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |
| NavigationLink   | SwiftUI_NavigationLink                            | SwiftUI_Unidentified_Element         |
| Menu             | SwiftUI_Menu (and its items as _UIContextMenuCell)| SwiftUI_Menu (and its items as _UIContextMenuCell) |
| Link             | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |

### AppKit

On macOS, `uiKitActionsPredicate` and `swiftUIActionsPredicate` are not available. To automatically track user actions in AppKit and SwiftUI views, set the `macOSActionsPredicate` option when enabling RUM. By default, this option is `nil`, so no actions are tracked automatically.

With a macOS actions predicate, the SDK tracks:

- Left mouse clicks. For clicks inside SwiftUI views, the SDK finds the clicked element through the accessibility hierarchy.
- Menu items selected from the menu bar or a pop-up menu, with the mouse or with a keyboard shortcut.

Other keyboard input is not tracked, for privacy reasons. Actions are reported with the `click` type.

The default predicate, `DefaultMacOSRUMActionsPredicate`, names an action after the kind of element clicked (the view class, the menu item class, or the accessibility role of a SwiftUI element), and adds its accessibility identifier when it is set. Labels and titles are not used, to protect privacy. To filter or rename actions, provide your own implementation of the `MacOSRUMActionsPredicate` protocol. Return `nil` to ignore an action:

```swift
public protocol MacOSRUMActionsPredicate {
    func rumAction(targetView: NSView) -> RUMAction?
    func rumAction(accessibilityRole: NSAccessibility.Role, identifier: String?) -> RUMAction?
    func rumAction(targetMenuItem: NSMenuItem) -> RUMAction?
}
```

Depending on the view hierarchy and the macOS version, a click on a SwiftUI view calls `rumAction(targetView:)` or `rumAction(accessibilityRole:identifier:)`. Do not rely on which one is called.

**Note**: Calling `NSMenu.performActionForItem(at:)` from your code also records an action, because the SDK cannot tell it apart from a user selection.

## Manually track actions and send custom events

In addition to [tracking actions automatically](#automatically-track-user-interactions), you can track specific custom user actions (taps, clicks, and scrolls) with the `addAction(type:name:)` API.

To manually register instantaneous RUM actions such as `.tap` on `RUMMonitor.shared()`, use `.addAction(type:name:)`. For continuous RUM actions such as `.scroll`, use `.startAction(type:name:)` or `.stopAction(type:)`.

For example:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

// in your `UIViewController`:

let rum = RUMMonitor.shared()

@IBAction func didTapDownloadResourceButton(_ sender: UIButton) {
    rum.addAction(
        type: .tap,
        name: sender.currentTitle ?? ""
    )
}
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
- (IBAction)didTapDownloadResourceButton:(UIButton *)sender {
    NSString *name = sender.currentTitle ? sender.currentTitle : @"";
    [[DDRUMMonitor shared] addActionWithType:DDRUMActionTypeTap name:name attributes:@{}];
}
```

{% /tab %}
{% /tabs %}

**Note**: When using `.startAction(type:name:)` and `.stopAction(type:)`, the action `type` must be the same. This is necessary for the RUM iOS SDK to match an action start with its completion.

**Note**: On macOS, use the `.click` action type for user clicks.

For more details and available options, see [`RUMMonitorProtocol` in GitHub][1].

### Instrument SwiftUI tap actions

You can also instrument tap actions of `SwiftUI` applications manually. The instrumentation also works with hybrid `UIKit` and `SwiftUI` applications. `.trackRUMTapAction(name:)` isn't available on tvOS. On macOS, `.trackRUMTapAction(name:)` reports actions with the `click` type.

{% alert level="warning" %}
Using `.trackRUMTapAction(name:)` for `SwiftUI` controls inside a `List` can break its default gestures. For example, it may disable the `Button` action or break `NavigationLink`. To track taps in a `List` element, use the `addAction(type:name:)` API described above instead.
{% /alert %}

To instrument a tap action on a `SwiftUI.View`, add the following method to your view declaration:

```swift
import SwiftUI
import DatadogRUM

struct BarView: View {

    var body: some View {
        Button("BarButton") {
            // Your button action here
        }
        .trackRUMTapAction(name: "Bar")
    }
}
```

For the attributes collected, see [Data Collected](/real_user_monitoring/setup/data_collected/?platform=ios#action-attributes).

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
