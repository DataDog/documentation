## ユーザー操作の自動追跡{% #automatically-track-user-interactions %}

### UIKit {% #uikit %}

UIKit でユーザーのタップ操作を自動的に追跡するには、RUM を有効にする際に `uiKitActionsPredicate` オプションを設定します。

SDK バージョン 3.8.0 以降、UIKit 述語はスクロールおよびスワイプ操作も追跡します。これをオフにするには、`featureFlags: [.trackScrollAndSwipeActions: false]` を設定します。スクロールおよびスワイプの追跡は tvOS では利用できません。

### SwiftUI {% #swiftui %}

SwiftUI でユーザーのタップ操作を自動的に追跡するには、RUM を有効にする際に `swiftUIActionsPredicate` オプションを有効にします。

**注:**
- 多くのインタラクティブなコンポーネントが内部で UIKit に依存しているため、純粋な SwiftUI アプリであっても UIKit のアクション追跡を有効にすることを Datadog は推奨しています。
- tvOS では、リモコンの押下操作のみが追跡されます。これには UIKit 述語のみが必要です。純粋な SwiftUI アプリであっても、tvOS でリモコンの押下を追跡したい場合は、UIKit の計測も有効にする必要があります。
- 実装は iOS 18 以降と iOS 17 以下で異なります: 
  - **iOS 18 以降:**ほとんどの操作は、正しいコンポーネント名 (例: `SwiftUI_Button`、`SwiftUI_NavigationLink`) で確実に追跡されます。
  - **iOS 17 以下:**SDK は、インタラクティブなコンポーネントとそうでないコンポーネント (例: Button と Label) を区別できません。そのため、アクションは `SwiftUI_Unidentified_Element` として報告されます。
- 自動追跡と手動追跡の両方を使用すると、イベントが重複する可能性があります。これは既知の制限事項です。これを回避するには、自動または手動のいずれか一方の計測タイプのみを使用します。
- デフォルトの述語 `DefaultSwiftUIRUMActionsPredicate` を使用するか、独自の述語を指定してアクションをフィルタリングしたり、名前を変更したりできます。iOS 18 以降の信頼性の高い追跡のみが必要な場合は、レガシー検出 (iOS 17 以下) を無効にすることもできます。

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

### iOS バージョン別の操作の報告{% #action-reporting-by-ios-version %}

以下の表は、iOS 17 と iOS 18 でさまざまなユーザー操作がどのように報告されるかを示しています。

| **コンポーネント**    | **iOS 18 で報告される名前**                          | **iOS 17 で報告される名前**             |
|------------------|---------------------------------------------------|--------------------------------------|
| Button           | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |
| NavigationLink   | SwiftUI_NavigationLink                            | SwiftUI_Unidentified_Element         |
| Menu             | SwiftUI_Menu (その項目は _UIContextMenuCell として報告される)| SwiftUI_Menu (その項目は _UIContextMenuCell として報告される) |
| Link             | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |

### AppKit {% #appkit %}

macOS では、`uiKitActionsPredicate` と `swiftUIActionsPredicate` は利用できません。AppKit および SwiftUI ビューでのユーザーアクションを自動的に追跡するには、RUM を有効にする際に `macOSActionsPredicate` オプションを設定します。デフォルトでは、このオプションは `nil` であるため、アクションは自動的に追跡されません。

macOS アクション述語を使用すると、SDK は以下を追跡します: 

- 左クリック。SwiftUI ビュー内のクリックについては、SDK はアクセシビリティ階層を通じてクリックされた要素を特定します。
- メニューバーまたはポップアップメニューから、マウスまたはキーボードショートカットを使用して選択されたメニュー項目。

プライバシー上の理由から、その他のキーボード入力は追跡されません。アクションは `click` タイプで報告されます。

デフォルトの述語である `DefaultMacOSRUMActionsPredicate` は、クリックされた要素の種類 (ビュークラス、メニュー項目クラス、または SwiftUI 要素のアクセシビリティロール) に基づいてアクションに名前を付け、アクセシビリティ識別子が設定されている場合は追加します。プライバシー保護のため、ラベルやタイトルは使用されません。アクションをフィルタリングしたり名前を変更したりするには、`MacOSRUMActionsPredicate` プロトコルを独自に実装します。アクションを無視するには、`nil` を返します: 

```swift
public protocol MacOSRUMActionsPredicate {
    func rumAction(targetView: NSView) -> RUMAction?
    func rumAction(accessibilityRole: NSAccessibility.Role, identifier: String?) -> RUMAction?
    func rumAction(targetMenuItem: NSMenuItem) -> RUMAction?
}
```

ビュー階層や macOS のバージョンによっては、SwiftUI ビューをクリックすると `rumAction(targetView:)` または `rumAction(accessibilityRole:identifier:)` が呼び出されます。どちらが呼び出されるかに依存しないでください。

**注**: コードから `NSMenu.performActionForItem(at:)` を呼び出すと、SDK はユーザーの選択と区別できないため、アクションも記録されます。

## アクションの手動追跡とカスタムイベントの送信{% #manually-track-actions-and-send-custom-events %}

[アクションを自動的に追跡する](#automatically-track-user-interactions)ことに加え、`addAction(type:name:)` API を使用して特定のカスタムユーザーアクション (タップ、クリック、スクロール) を追跡できます。

`RUMMonitor.shared()` 上の `.tap` のような瞬間的な RUM アクションを手動で登録するには、`.addAction(type:name:)` を使用します。`.scroll` のような継続的な RUM アクションには、`.startAction(type:name:)` または `.stopAction(type:)` を使用します。

例: 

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

**注**: `.startAction(type:name:)` と `.stopAction(type:)` を使用する場合、アクション `type` は同一である必要があります。これは、RUM iOS SDK がアクションの開始と完了を照合するために必要です。

**注**: macOS では、ユーザーのクリックに `.click` アクションタイプを使用します。

詳細および利用可能なオプションについては、[GitHub の `RUMMonitorProtocol`][1] を参照してください。

### SwiftUI のタップアクションの計測{% #instrument-swiftui-tap-actions %}

`SwiftUI` アプリケーションのタップアクションを手動で計測することもできます。この計測は、ハイブリッドな `UIKit` および `SwiftUI` アプリケーションでも機能します。`.trackRUMTapAction(name:)` は tvOS では利用できません。macOS では、`.trackRUMTapAction(name:)` は `click` タイプのアクションを報告します。

{% alert level="warning" %}
`List` 内で `SwiftUI` コントロールに `.trackRUMTapAction(name:)` を使用すると、デフォルトのジェスチャーが機能しなくなることがあります。例えば、`Button` アクションが無効になったり、`NavigationLink` が機能しなくなったりする可能性があります。`List` 要素内のタップを追跡するには、代わりに上記で説明した `addAction(type:name:)` API を使用します。
{% /alert %}

`SwiftUI.View` でタップアクションを計測するには、ビュー宣言に次のメソッドを追加します: 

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

収集される属性については、[収集されるデータ](/real_user_monitoring/setup/data_collected/?platform=ios#action-attributes)を参照してください。

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
