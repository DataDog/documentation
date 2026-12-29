## Suivre automatiquement les interactions des utilisateurs {% #automatically-track-user-interactions %}

### UIKit {% #uikit %}

Pour suivre automatiquement les appuis de l'utilisateur avec UIKit, définissez l'option `uiKitActionsPredicate` lors de l'activation de RUM.

Depuis la version 3.8.0 du SDK, le prédicat UIKit suit également les actions de défilement et de balayage. Pour désactiver cette option, définissez `featureFlags: [.trackScrollAndSwipeActions: false]`. Le suivi du défilement et du balayage n'est pas disponible sur tvOS.

### SwiftUI {% #swiftui %}

Pour suivre automatiquement les appuis de l'utilisateur dans SwiftUI, activez l'option `swiftUIActionsPredicate` lors de l'activation de RUM.

**Remarques :**
- Datadog recommande également d'activer le suivi des actions UIKit, même pour les applications purement SwiftUI, car de nombreux composants interactifs reposent en interne sur UIKit.
- Sur tvOS, seuls les appuis sur la télécommande sont suivis. Un prédicat UIKit suffit pour cela. Si vous avez une application purement SwiftUI mais que vous souhaitez suivre les pressions sur la télécommande sur tvOS, vous devez également activer l'instrumentation UIKit.
- L'implémentation diffère entre iOS 18+ et iOS 17 et versions antérieures :
  - **iOS 18 et versions ultérieures :** La plupart des interactions sont suivies de manière fiable avec les noms de composants corrects (par exemple, `SwiftUI_Button`, `SwiftUI_NavigationLink`).
  - **iOS 17 et versions antérieures :** Le SDK ne peut pas distinguer les composants interactifs des composants non interactifs (par exemple, Button et Label). Pour cette raison, les actions sont signalées comme `SwiftUI_Unidentified_Element`.
- Si vous utilisez à la fois le suivi automatique et manuel, vous pourriez voir des événements en double. Il s'agit d'une limitation connue. Pour éviter cela, utilisez un seul type d'instrumentation : automatique ou manuelle.
- Vous pouvez utiliser le prédicat par défaut, `DefaultSwiftUIRUMActionsPredicate`, ou fournir le vôtre pour filtrer ou renommer les actions. Vous pouvez également désactiver la détection héritée (iOS 17 et versions antérieures) si vous souhaitez uniquement un suivi fiable pour iOS 18+ :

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

### Signalement des actions selon la version d'iOS {% #action-reporting-by-ios-version %}

Le tableau ci-dessous montre comment iOS 17 et iOS 18 rapportent différentes interactions utilisateur.

| **Composant**    | **Nom rapporté par iOS 18**                          | **Nom rapporté par iOS 17**             |
|------------------|---------------------------------------------------|--------------------------------------|
| Button           | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |
| NavigationLink   | SwiftUI_NavigationLink                            | SwiftUI_Unidentified_Element         |
| Menu             | SwiftUI_Menu (et ses éléments en tant que _UIContextMenuCell)| SwiftUI_Menu (et ses éléments en tant que _UIContextMenuCell) |
| Link             | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |

### AppKit {% #appkit %}

Sur macOS, `uiKitActionsPredicate` et `swiftUIActionsPredicate` ne sont pas disponibles. Pour suivre automatiquement les actions utilisateur dans les vues AppKit et SwiftUI, définissez l'option `macOSActionsPredicate` lors de l'activation de RUM. Par défaut, cette option est `nil`, donc aucune action n'est suivie automatiquement.

Avec un prédicat d'actions macOS, le SDK suit :

- Clics avec le bouton gauche de la souris. Pour les clics dans les vues SwiftUI, le SDK trouve l'élément cliqué via la hiérarchie d'accessibilité.
- Éléments de menu sélectionnés dans la barre de menus ou dans un menu déroulant, à la souris ou à l'aide d'un raccourci clavier.

Les autres saisies au clavier ne sont pas suivies, pour des raisons de confidentialité. Les actions sont signalées avec le type `click`.

Le prédicat par défaut, `DefaultMacOSRUMActionsPredicate`, nomme une action d'après le type d'élément cliqué (la classe de vue, la classe d'élément de menu ou le rôle d'accessibilité d'un élément SwiftUI), et ajoute son identifiant d'accessibilité lorsqu'il est défini. Les étiquettes et les titres ne sont pas utilisés, afin de protéger la confidentialité. Pour filtrer ou renommer des actions, fournissez votre propre implémentation du protocole `MacOSRUMActionsPredicate`. Retournez `nil` pour ignorer une action :

```swift
public protocol MacOSRUMActionsPredicate {
    func rumAction(targetView: NSView) -> RUMAction?
    func rumAction(accessibilityRole: NSAccessibility.Role, identifier: String?) -> RUMAction?
    func rumAction(targetMenuItem: NSMenuItem) -> RUMAction?
}
```

Selon la hiérarchie des vues et la version de macOS, un clic sur une vue SwiftUI appelle `rumAction(targetView:)` ou `rumAction(accessibilityRole:identifier:)`. Ne vous fiez pas à celui qui est appelé.

**Remarque** : L'appel de `NSMenu.performActionForItem(at:)` depuis votre code enregistre également une action, car le SDK ne peut pas la distinguer d'une sélection utilisateur.

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

En plus du [suivi automatique des actions](#automatically-track-user-interactions), vous pouvez suivre des actions utilisateur personnalisées spécifiques (appuis, clics et défilements) avec l'API `addAction(type:name:)`.

Pour enregistrer manuellement des actions RUM instantanées telles que `.tap` sur `RUMMonitor.shared()`, utilisez `.addAction(type:name:)`. Pour des actions RUM continues telles que `.scroll`, utilisez `.startAction(type:name:)` ou `.stopAction(type:)`.

Par exemple :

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

**Remarque** : Lors de l'utilisation de `.startAction(type:name:)` et `.stopAction(type:)`, l'action `type` doit être identique. Cela est nécessaire pour que le SDK RUM iOS puisse faire correspondre le début d'une action avec sa fin.

**Remarque** : Sur macOS, utilisez le type d'action `.click` pour les clics utilisateur.

Pour plus de détails et les options disponibles, consultez [`RUMMonitorProtocol` sur GitHub][1].

### Instrumenter les actions d'appui SwiftUI {% #instrument-swiftui-tap-actions %}

Vous pouvez également instrumenter manuellement les actions d'appui des applications `SwiftUI`. L'instrumentation fonctionne également avec les applications hybrides `UIKit` et `SwiftUI`. `.trackRUMTapAction(name:)` n'est pas disponible sur tvOS. Sur macOS, `.trackRUMTapAction(name:)` signale les actions avec le type `click`.

{% alert level="warning" %}
L'utilisation de `.trackRUMTapAction(name:)` pour des contrôles `SwiftUI` à l'intérieur d'un `List` peut perturber ses gestes par défaut. Par exemple, cela peut désactiver l'action `Button` ou perturber `NavigationLink`. Pour suivre les appuis dans un élément `List`, utilisez plutôt l'API `addAction(type:name:)` décrite ci-dessus.
{% /alert %}

Pour instrumenter une action d'appui sur un `SwiftUI.View`, ajoutez la méthode suivante à votre déclaration de vue :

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

Pour les attributs collectés, consultez [Données collectées](/real_user_monitoring/setup/data_collected/?platform=ios#action-attributes).

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
