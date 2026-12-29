## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

### UIKit {% #uikit %}

UIKit에서 사용자 탭 동작을 자동으로 추적하려면 RUM 활성화 시 `uiKitActionsPredicate` 옵션을 설정하세요.

SDK 버전 3.8.0부터는 UIKit 조건자가 스크롤 및 스와이프 동작도 추적합니다. 이를 끄려면 `featureFlags: [.trackScrollAndSwipeActions: false]`을 설정하세요. 스크롤 및 스와이프 추적은 tvOS에서 사용할 수 없습니다.

### SwiftUI {% #swiftui %}

SwiftUI에서 사용자 탭 동작을 자동으로 추적하려면 RUM 활성화 시 `swiftUIActionsPredicate` 옵션을 활성화하세요.

**참고:**
- Datadog은 많은 대화형 구성 요소가 내부적으로 UIKit에 의존하므로 순수 SwiftUI 앱에서도 UIKit 액션 추적을 활성화할 것을 권장합니다.
- tvOS에서는 리모컨의 버튼 누름 상호작용만 추적됩니다. 이를 위해서는 UIKit 조건자만 필요합니다. 순수 SwiftUI 앱이지만 tvOS에서 리모컨 버튼 누름을 추적하려면 UIKit 계측도 활성화해야 합니다.
- iOS 18 이상과 iOS 17 이하의 구현 방식 차이:
  - **iOS 18 이상:** 대부분의 상호작용은 올바른 구성 요소 이름(예: `SwiftUI_Button`, `SwiftUI_NavigationLink`)으로 안정적으로 추적됩니다.
  - **iOS 17 이하:** SDK는 상호작용 가능한 구성 요소와 비상호작용 구성 요소를 구분할 수 없습니다(예: Button vs. Label). 이러한 이유로 액션은 `SwiftUI_Unidentified_Element` 형식으로 보고됩니다.
- 자동 추적 및 수동 추적을 모두 사용하는 경우 중복 이벤트가 발생할 수 있습니다. 이는 알려진 제한 사항입니다. 이를 방지하려면 자동 또는 수동 중 한 가지 계측 방법만 사용하세요.
- 기본 조건자인 `DefaultSwiftUIRUMActionsPredicate`를 사용하거나, 직접 조건자를 제공하여 액션을 필터링하거나 이름을 변경할 수 있습니다. 신뢰할 수 있는 iOS 18+ 추적만 원하면 iOS 17 이하의 레거시 감지를 비활성화할 수도 있습니다.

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

### iOS 버전별 액션 보고 {% #action-reporting-by-ios-version %}

아래 표는 iOS 17과 iOS 18에서 사용자 상호작용이 어떻게 보고되는지 보여줍니다.

| **구성 요소**    | **iOS 18에서 보고되는 이름**                          | **iOS 17에서 보고되는 이름**             |
|------------------|---------------------------------------------------|--------------------------------------|
| Button           | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |
| NavigationLink   | SwiftUI_NavigationLink                            | SwiftUI_Unidentified_Element         |
| Menu             | SwiftUI_Menu (항목은 _UIContextMenuCell로 보고됨)| SwiftUI_Menu (항목은 _UIContextMenuCell로 보고됨) |
| Link             | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |

### AppKit {% #appkit %}

macOS에서는 `uiKitActionsPredicate` 및 `swiftUIActionsPredicate`을 사용할 수 없습니다. AppKit 및 SwiftUI 뷰에서 사용자 액션을 자동으로 추적하려면 RUM을 활성화할 때 `macOSActionsPredicate` 옵션을 설정하세요. 기본적으로 이 옵션은 `nil`이므로 액션이 자동으로 추적되지 않습니다.

macOS 액션 조건자로 추적하는 항목:

- 마우스 왼쪽 클릭. SwiftUI 뷰 내부 클릭의 경우, SDK는 접근성 계층 구조를 통해 클릭된 요소를 찾습니다.
- 마우스나 키보드 단축키를 사용하여 메뉴 막대 또는 팝업 메뉴에서 선택한 메뉴 항목.

개인정보 보호를 위해 다른 키보드 입력은 추적되지 않습니다. 액션은 `click` 유형으로 보고됩니다.

기본 조건자인 `DefaultMacOSRUMActionsPredicate`는 클릭된 요소의 종류(뷰 클래스, 메뉴 항목 클래스 또는 SwiftUI 요소의 접근성 역할)에 따라 액션 이름을 지정하고, 설정된 경우 접근성 식별자를 추가합니다. 개인정보 보호를 위해 레이블과 제목은 사용되지 않습니다. 액션을 필터링하거나 이름을 바꾸려면 `MacOSRUMActionsPredicate` 프로토콜을 직접 구현하여 제공하세요. 액션을 무시하려면 `nil` 값을 반환하세요.

```swift
public protocol MacOSRUMActionsPredicate {
    func rumAction(targetView: NSView) -> RUMAction?
    func rumAction(accessibilityRole: NSAccessibility.Role, identifier: String?) -> RUMAction?
    func rumAction(targetMenuItem: NSMenuItem) -> RUMAction?
}
```

뷰 계층 구조와 macOS 버전에 따라 SwiftUI 뷰를 클릭하면 `rumAction(targetView:)` 또는 `rumAction(accessibilityRole:identifier:)` 중 하나가 호출됩니다. 어느 쪽이 호출될지에 의존하지 마세요.

**참고**: SDK는 코드에서 `NSMenu.performActionForItem(at:)`을 호출하는 것과 사용자가 선택하는 것을 구분할 수 없으므로, 코드에서 호출해도 액션이 기록됩니다.

## 액션 수동 추적 및 사용자 지정 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

[액션을 자동으로 추적](#automatically-track-user-interactions)하는 것 외에도 `addAction(type:name:)` API를 사용하여 특정 사용자 지정 액션(탭, 클릭, 스크롤)을 추적할 수 있습니다.

`RUMMonitor.shared()`에서 `.tap`과 같은 즉각적인 RUM 액션을 수동으로 등록하려면 `.addAction(type:name:)`을 사용하세요. `.scroll`과 같은 지속적인 RUM 액션에는 `.startAction(type:name:)` 또는 `.stopAction(type:)`을 사용하세요.

예를 들면 다음과 같습니다.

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

**참고**: `.startAction(type:name:)` 및 `.stopAction(type:)` 사용 시 액션 `type` 값이 동일해야 합니다. 이는 RUM iOS SDK가 액션 시작과 완료를 일치시키기 위해 필요합니다.

**참고**: macOS에서는 사용자 클릭에 `.click` 액션 유형을 사용하세요.

자세한 내용 및 사용 가능한 옵션은 [GitHub의 `RUMMonitorProtocol`][1]을 참조하세요.

### SwiftUI 탭 액션 계측 {% #instrument-swiftui-tap-actions %}

`SwiftUI` 애플리케이션의 탭 액션도 수동으로 계측할 수 있습니다. 이 계측은 하이브리드 `UIKit` 및 `SwiftUI` 애플리케이션에서도 작동합니다. `.trackRUMTapAction(name:)` 기능은 tvOS에서 사용할 수 없습니다. macOS에서는 `.trackRUMTapAction(name:)`에서 액션을 `click` 유형으로 보고합니다.

{% alert level="warning" %}
`List` 내의 `SwiftUI` 컨트롤에 `.trackRUMTapAction(name:)` 사용 시 기본 제스처가 작동하지 않을 수 있습니다. 예를 들어, `Button` 액션이 비활성화되거나 `NavigationLink` 기능이 작동하지 않을 수 있습니다. `List` 요소의 탭을 추적하려면 대신 위에서 설명한 `addAction(type:name:)` API를 사용하세요.
{% /alert %}

`SwiftUI.View`에서 탭 액션을 계측하려면 뷰 선언에 다음 메서드를 추가하세요.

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

수집된 속성에 대한 자세한 내용은 [수집된 데이터](/real_user_monitoring/setup/data_collected/?platform=ios#action-attributes)를 참조하세요.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
