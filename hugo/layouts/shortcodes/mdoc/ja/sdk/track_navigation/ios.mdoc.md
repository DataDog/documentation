## ビューの自動追跡 {% #automatically-track-views %}

UIKit および SwiftUI を使用して、ビューを自動的に追跡できます。macOS では、AppKit ビューを自動的に追跡できます。

### UIKit {% #uikit %}

ビューを自動的に追跡する (`UIViewControllers`) には、RUM を有効にする際に `uiKitViewsPredicate` オプションを使用します。デフォルトでは、ビューにはビューコントローラーのクラス名が付けられます。カスタマイズするには、`UIKitRUMViewsPredicate` プロトコルに準拠した `predicate` の独自の実装を提供します: 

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

`rumView(for:)` の実装内で、アプリは特定の `UIViewController` インスタンスが RUM ビューを開始すべきか (値を返す)、そうでないか (`nil` を返す) を決定する必要があります。返される `RUMView` 値は `name` を指定する必要があり、作成された RUM ビューに対して追加の `attributes` を提供できます。

例えば、アプリ内の各ビューコントローラーに対して明示的な型チェックを使用するように述語を構成できます: 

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

アプリのアーキテクチャに応じて、より動的なソリューションを考案することも可能です。

例えば、ビューコントローラーが一貫して `accessibilityLabel` を使用している場合、アクセシビリティラベルの値によってビューに名前を付けることができます: 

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

**注**: RUM iOS SDK は、アプリの実行中に `rumView(for:)` を何度も呼び出します。Datadogでは、その実装を高速かつシングルスレッドに保つことを推奨しています。

### AppKit {% #appkit %}

macOS では、`uiKitViewsPredicate` は利用できません。ビューを自動的に追跡する (`NSViewControllers`) には、RUM を有効にする際に `appKitViewsPredicate` オプションを使用します。デフォルトでは、このオプションは `nil` であるため、AppKit ビューは追跡されません。

デフォルトの述語 `DefaultAppKitRUMViewsPredicate` は、ビューコントローラーのクラス名を使用してビューに名前を付けます。これは、`NSHostingController` や `NSCollectionViewItem` とそのサブクラスなど、AppKit および SwiftUI によって定義されたビューコントローラーを無視します。これをカスタマイズするには、`AppKitRUMViewsPredicate` プロトコルの独自の実装を提供します: 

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

SDKは `NSViewController` の `viewDidAppear()` イベントでビューを開始し、`viewDidDisappear()` で停止します。すべてのウィンドウのビューは 1 つのスタックを共有し、アクティブなビューは、属するウィンドウにかかわらず、最後に表示されてまだ非表示になっていないビューコントローラーのビューです。それが非表示になると、スタック内の前のビューが再開されます。

macOS で SwiftUI ビューを追跡するには、[SwiftUI ビューの計測](#instrument-swiftui-views) セクションで説明されている `trackRUMView(name:)` モディファイアを使用します。

### SwiftUI {% #swiftui %}

SwiftUI でビューを自動的に追跡するには、RUM を有効にする際に `swiftUIViewsPredicate` オプションを使用します。

**注**: macOS では、[SwiftUI ビューの計測](#instrument-swiftui-views) セクションで説明されている `trackRUMView(name:)` モディファイアを使用して SwiftUI ビューを追跡することを Datadog は推奨しています。

SwiftUI ビュー名を抽出するメカニズムはリフレクションに依存しています。その結果、ビュー名が常に意味のあるものになるとは限りません。意味のある名前を抽出できない場合は、`AutoTracked_HostingController_Fallback` や `AutoTracked_NavigationStackController_Fallback` などの汎用的な名前が使用されます。

デフォルトの述語 (`DefaultSwiftUIRUMViewsPredicate`) を使用するか、`SwiftUIRUMViewsPredicate` プロトコルの独自の実装を提供することで、ビュー名をカスタマイズまたはフィルタリングできます。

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

**注:** 
- アプリが完全に SwiftUI で構築されている場合でも、UIKit ビューの追跡も有効にすることを Datadog は推奨しています。
- タブバーは自動的に追跡されません。各タブビューを追跡するには、[手動追跡](#manually-track-views) を使用します。
- 自動追跡と手動追跡の両方を使用すると、イベントが重複して発生する可能性があります。これを回避するには、計測方法を 1 つだけ使用するか、カスタム述語を使用して重複を除外します。

## ビューの手動追跡 {% #manually-track-views %}

[ビューの自動追跡](#automatically-track-views) に加えて、`viewControllers` などの特定のビューが表示され、操作可能になったときに追跡することもできます。`RUMMonitor.shared()` の以下のメソッドを使用して、ビューが表示されなくなったときに追跡を停止します: 

- `.startView(viewController:)`
- `.stopView(viewController:)`

例: 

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

**注**: macOS では、`NSViewController` の `viewDidAppear()` メソッドと `viewDidDisappear()` メソッドから同じメソッドを呼び出します。

詳細および利用可能なオプションについては、[GitHub 上の `RUMMonitorProtocol`][1] を参照してください。

### Instrument SwiftUI views {% #instrument-swiftui-views %}

`SwiftUI` アプリケーションのビューも手動で計測できます。この計測は、ハイブリッド `UIKit` および `SwiftUI` アプリケーションでも機能します。

`SwiftUI.View` を計測するには、ビュー宣言に次のメソッドを追加します: 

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

`trackRUMView(name:)` メソッドは、`SwiftUI` ビューが画面に表示されたときと画面から消えたときに、ビューの開始と停止を行います。

収集される属性については、[収集されるデータ](/real_user_monitoring/setup/data_collected/?platform=ios#view-attributes) を参照してください。

## ビューの計測とアプリのライフサイクル {% #views-instrumentation-versus-app-life-cycle %}

RUM は `UIKit` および `SwiftUI` ビューと統合されており、手動ビュー追跡用の API も提供しています。ビューが開始および終了するタイミングは、使用される計測のタイプによって異なります: 

**UIKit ビュー**: `UIKitRUMViewsPredicate` を使用して [UIKit ビューを自動的に追跡](#uikit) する場合、RUM は `UIViewController` ライフサイクルの `viewDidAppear(animated:)` イベントでビューを開始します。ビューは `viewDidDisappear(animated:)` で停止されます。
**SwiftUI ビュー**: `.trackRUMView(name:)` ビュー修飾子を使用して [SwiftUI ビューを追跡](#swiftui) する場合、RUM は `onAppear(perform:)` コールバックでビューを開始し、`onDisappear(perform:)` で停止します。
**手動ビュー追跡**: `RUMMonitor` API を使用して手動でビューを追跡する場合、ビューは `startView(...)` メソッドを呼び出した瞬間に開始され、`stopView()` メソッドを呼び出した時点で停止します。

アプリケーションがフォアグラウンドから離れると、RUM は自動的に現在のビューを停止し、アクティブなビューはなくなります。RUM のデータモデルでは他のイベントを追跡するためにアクティブなビューが必要であるため、デフォルトでは、バックグラウンドで追跡されたすべてのイベントは、ビューが存在しないためにスキップされます。これらのイベントを代わりにキャプチャするには、[バックグラウンドイベントの追跡](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios) を参照してください。

**注**: 手動でビューを追跡している場合は、アプリがフォアグラウンドから離れたときにビューを停止すべきかどうかを自分で判断する必要があります。

### macOS でのアプリのライフサイクル {% #app-life-cycle-on-macos %}

`AppKitRUMViewsPredicate` を使用して [AppKit ビューを自動的に追跡](#appkit) する場合、RUM は `NSViewController` の `viewDidAppear()` イベントでビューを開始し、ウィンドウが閉じられたときやアプリが非表示になったときなど、`viewDidDisappear()` でビューを停止します。

macOS アプリはバックグラウンドに移行しません。Mac がスリープ状態になると RUM は現在のビューを停止し、Mac が復帰するとビューを再開します。別のアプリに切り替えても、ビューは停止しません。

macOS アプリでは、最後のウィンドウが閉じられた後や、メニューバー項目のみが表示されている場合など、アクティブなビューが存在しないことがよくあります。アプリプロセスの最初のビューが開始された後、ビューがアクティブでない間に追跡されたイベントは、`NoActiveView` (URL `com/datadog/no-active-view/view`) という名前のビューに保持されます。

エラー、リソース、アクション、フィーチャーフラグの評価、および操作によって、このビューが開始されます。長時間タスクとアプリのハングは、このビューがすでにアクティブな場合にのみ追加されます。`NoActiveView` ビューは、次のビューが開始されると停止します。最初のビューが開始される前は、iOS と同様に、イベントは `ApplicationLaunch` ビューで追跡されます。

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
