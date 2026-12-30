## 뷰 자동 추적 {% #automatically-track-views %}

UIKit 및 SwiftUI로 조회를 자동으로 추적할 수 있습니다. macOS에서는 AppKit 뷰를 자동으로 추적할 수 있습니다.

### UIKit {% #uikit %}

뷰를 자동으로 추적하려면(`UIViewControllers`) RUM을 활성화할 때 `uiKitViewsPredicate` 옵션을 사용하세요. 기본적으로 조회 이름은 조회 컨트롤러의 클래스 이름으로 지정됩니다. 사용자 지정하려면 `UIKitRUMViewsPredicate` 프로토콜을 준수하는 `predicate`을 직접 구현하여 제공하세요.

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

`rumView(for:)` 구현 내에서 앱은 지정된 `UIViewController` 인스턴스가 RUM 뷰를 시작해야 하는지(값 반환) 또는 시작하지 않아야 하는지(`nil` 반환) 결정해야 합니다. 반환된 `RUMView` 값은 `name`을 지정해야 하며 생성된 RUM 뷰에 대한 추가 `attributes`을 제공할 수 있습니다.

예를 들어, 앱의 각 조회 컨트롤러에 대해 명시적인 형식 검사를 사용하도록 조건자를 구성할 수 있습니다.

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

앱의 아키텍처에 따라 보다 동적인 솔루션을 고안할 수도 있습니다.

예를 들어 뷰 컨트롤러가 `accessibilityLabel`을 일관되게 사용하면 접근성 레이블 값으로 뷰 이름을 지정할 수 있습니다.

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

**참고**: RUM iOS SDK는 앱 실행 중 `rumView(for:)`를 여러 번 호출합니다. Datadog은 구현을 빠르고 단일 스레드로 유지할 것을 권장합니다.

### AppKit {% #appkit %}

macOS에서는 `uiKitViewsPredicate`을 사용할 수 없습니다. 뷰를 자동으로 추적하려면(`NSViewControllers`) RUM을 활성화할 때 `appKitViewsPredicate` 옵션을 사용하세요. 기본적으로 이 옵션은 `nil`이므로 AppKit 뷰는 추적되지 않습니다.

기본 조건자인 `DefaultAppKitRUMViewsPredicate`는 뷰 컨트롤러의 클래스 이름으로 뷰 이름을 지정합니다. `NSHostingController` 및 `NSCollectionViewItem`와 그 하위 클래스처럼 AppKit 및 SwiftUI에 의해 정의된 뷰 컨트롤러는 무시합니다. 사용자 지정하려면 `AppKitRUMViewsPredicate` 프로토콜을 직접 구현하여 제공하세요.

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

SDK는 `NSViewController`의 `viewDidAppear()` 이벤트에서 뷰를 시작하고 `viewDidDisappear()`에서 중지합니다. 모든 윈도우의 뷰는 하나의 스택을 공유하며, 활성 뷰는 어느 윈도우에 속하든 나타난 후 아직 사라지지 않은 가장 최근 뷰 컨트롤러의 뷰입니다. 활성 뷰가 사라지면 스택의 이전 뷰가 다시 시작됩니다.

macOS에서 SwiftUI 뷰를 추적하려면 [SwiftUI 뷰 계측](#instrument-swiftui-views) 섹션에 설명된 `trackRUMView(name:)` 모디파이어를 사용하세요.

### SwiftUI {% #swiftui %}

SwiftUI로 뷰를 자동 추적하려면 RUM 활성화 시 `swiftUIViewsPredicate` 옵션을 사용하세요.

**참고**: macOS에서는 Datadog이 [SwiftUI 뷰 계측](#instrument-swiftui-views) 섹션에 설명된 `trackRUMView(name:)` 모디파이어를 사용하여 SwiftUI 뷰를 추적할 것을 권장합니다.

SwiftUI 조회 이름 추출 메커니즘은 리플렉션을 사용합니다. 따라서 조회 이름이 항상 의미 있는 것은 아닙니다. 의미 있는 이름을 추출할 수 없는 경우 `AutoTracked_HostingController_Fallback` 또는 `AutoTracked_NavigationStackController_Fallback`과 같은 일반 이름이 사용됩니다.

기본 조건자(`DefaultSwiftUIRUMViewsPredicate`)를 사용하거나 `SwiftUIRUMViewsPredicate` 프로토콜을 직접 구현하여 뷰 이름을 사용자 지정하거나 필터링할 수 있습니다.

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

**참고:**
- 앱이 완전히 SwiftUI로 빌드된 경우에도 Datadog은 UIKit 뷰 추적 활성화를 권장합니다.
- 탭 바는 자동으로 추적되지 않습니다. 각 탭 뷰를 추적하려면 [수동 추적](#manually-track-views)을 사용하세요.
- 자동 추적 및 수동 추적을 모두 사용하는 경우 중복 이벤트가 발생할 수 있습니다. 이를 방지하려면 단일 계측 방식만 사용하거나 중복을 필터링하는 사용자 지정 조건자를 사용하세요.

## 뷰 수동 추적 {% #manually-track-views %}

[뷰 자동 추적](#automatically-track-views) 외에도 `viewControllers`와 같은 특정 개별 뷰가 표시되고 상호 작용이 가능해질 때 이를 추적할 수 있습니다. 뷰가 더 이상 표시되지 않을 때 추적을 중지하려면 `RUMMonitor.shared()`의 다음 메서드를 사용하세요.

- `.startView(viewController:)`
- `.stopView(viewController:)`

예를 들면 다음과 같습니다.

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

**참고**: macOS에서는 `NSViewController`의 `viewDidAppear()` 및 `viewDidDisappear()` 메서드에서 동일한 메서드를 호출하세요.

자세한 내용 및 사용 가능한 옵션은 [GitHub의 `RUMMonitorProtocol`][1]를 참조하세요.

### SwiftUI 뷰 계측 {% #instrument-swiftui-views %}

`SwiftUI` 애플리케이션의 뷰를 수동으로 계측할 수도 있습니다. 이 계측은 하이브리드 `UIKit` 및 `SwiftUI` 애플리케이션에서도 작동합니다.

`SwiftUI.View`를 계측하려면 뷰 선언에 다음 메서드를 추가하세요.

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

`trackRUMView(name:)` 메서드는 `SwiftUI` 뷰가 화면에 나타나고 사라질 때 뷰 추적을 시작하고 중지합니다.

수집된 속성에 대해서는 [수집된 데이터](/real_user_monitoring/setup/data_collected/?platform=ios#view-attributes)를 참조하세요.

## 뷰 계측 대 앱 수명 주기 {% #views-instrumentation-versus-app-life-cycle %}

RUM은 `UIKit` 및 `SwiftUI` 뷰와 통합되며 수동 뷰 추적을 위한 API도 제공합니다. 뷰가 시작되고 끝나는 시점은 사용한 계측 유형에 따라 달라집니다.

**UIKit 뷰**: `UIKitRUMViewsPredicate`을 사용하여 [UIKit 뷰를 자동으로 추적](#uikit)할 때 RUM은 `UIViewController` 수명 주기의 `viewDidAppear(animated:)` 이벤트에서 뷰를 시작합니다. 뷰는 `viewDidDisappear(animated:)`에서 중지됩니다.
**SwiftUI 뷰**: `.trackRUMView(name:)` 뷰 모디파이어를 사용하여 [SwiftUI 뷰를 추적](#swiftui)할 때 RUM은 `onAppear(perform:)` 콜백에서 뷰를 시작하고 `onDisappear(perform:)`에서 중지합니다.
**수동 뷰 추적**: `RUMMonitor` API를 사용하여 뷰를 수동으로 추적할 때 뷰는 `startView(...)` 메서드를 호출하는 시점에 정확히 시작되고 `stopView()` 메서드를 호출할 때 중지됩니다.

애플리케이션이 포그라운드를 떠나면 RUM은 자동으로 현재 뷰를 중지하여 활성 뷰가 없게 만듭니다. RUM의 데이터 모델은 다른 이벤트를 추적하기 위해 활성 뷰를 필요로 하므로 기본적으로 백그라운드에서 추적된 모든 이벤트는 뷰가 없어 건너뛰어집니다. 이러한 이벤트를 대신 캡처하려면 [백그라운드 이벤트 추적](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios)을 참조하세요.

**참고**: 뷰를 수동으로 추적하는 경우 앱이 포그라운드를 떠날 때 뷰를 중지할지 여부를 직접 결정해야 합니다.

### macOS에서의 앱 수명 주기 {% #app-life-cycle-on-macos %}

`AppKitRUMViewsPredicate`을 사용하여 [AppKit 뷰를 자동으로 추적](#appkit)하면 RUM은 `NSViewController`의 `viewDidAppear()` 이벤트에서 뷰를 시작하고 `viewDidDisappear()`에 뷰를 중지합니다(예: 창이 닫히거나 앱이 숨겨질 때).

macOS 앱은 백그라운드로 이동하지 않습니다. RUM은 Mac이 절전 모드로 전환되면 현재 뷰를 중지하고 Mac이 깨어나면 다시 시작합니다. 다른 앱으로 전환해도 뷰는 중지되지 않습니다.

macOS 앱은 마지막 창이 닫힌 후나 메뉴 막대 항목만 표시될 때와 같이 활성 뷰가 없는 경우가 많습니다. 앱 프로세스의 첫 번째 뷰가 시작된 후, 활성 뷰가 없는 상태에서 추적된 이벤트는 `NoActiveView` (URL `com/datadog/no-active-view/view`)이라는 이름의 뷰에 보관됩니다.

오류, 리소스, 액션, 기능 플래그 평가 및 작업이 이 뷰를 시작합니다. 긴 작업과 앱 응답 없음은 이 뷰가 이미 활성화된 경우에만 추가됩니다. `NoActiveView` 뷰는 다음 뷰가 시작될 때 중지됩니다. 첫 번째 뷰가 시작되기 전에는 iOS에서와 같이 `ApplicationLaunch` 뷰에서 이벤트가 추적됩니다.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
