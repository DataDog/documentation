## Suivi automatique des vues {% #automatically-track-views %}

Vous pouvez suivre automatiquement les vues avec UIKit et SwiftUI. Sur macOS, vous pouvez suivre automatiquement les vues AppKit.

### UIKit {% #uikit %}

Pour suivre automatiquement les vues (`UIViewControllers`), utilisez l'option `uiKitViewsPredicate` lors de l'activation de RUM. Par défaut, les vues sont nommées avec le nom de classe du contrôleur de vue. Pour le personnaliser, fournissez votre propre implémentation de `predicate`, conforme au protocole `UIKitRUMViewsPredicate` :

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

Dans l'implémentation de `rumView(for:)`, votre application doit décider si une instance de `UIViewController` donnée doit démarrer une vue RUM (renvoyer une valeur) ou non (renvoyer `nil`). La valeur `RUMView` renvoyée doit spécifier le `name` et peut fournir des `attributes` supplémentaires pour la vue RUM créée.

Par exemple, vous pouvez configurer le prédicat pour utiliser une vérification de type explicite pour chaque contrôleur de vue dans votre application :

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

Vous pouvez même trouver une solution plus dynamique en fonction de l'architecture de votre application.

Par exemple, si vos contrôleurs de vue utilisent `accessibilityLabel` de manière cohérente, vous pouvez nommer les vues par la valeur de l'étiquette d'accessibilité :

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

**Remarque** : le SDK RUM iOS appelle `rumView(for:)` à de nombreuses reprises pendant l'exécution de votre application. Datadog recommande de veiller à ce que cette implémentation soit rapide et monothread.

### AppKit {% #appkit %}

Sur macOS, `uiKitViewsPredicate` n'est pas disponible. Pour suivre automatiquement les vues (`NSViewControllers`), utilisez l'option `appKitViewsPredicate` lors de l'activation de RUM. Par défaut, cette option est `nil` ; aucune vue AppKit n'est donc suivie.

Le prédicat par défaut, `DefaultAppKitRUMViewsPredicate`, nomme les vues avec le nom de classe du contrôleur de vue. Il ignore les contrôleurs de vue définis par AppKit et SwiftUI, tels que `NSHostingController`, ainsi que `NSCollectionViewItem` et ses sous-classes. Pour le personnaliser, fournissez votre propre implémentation du protocole `AppKitRUMViewsPredicate` :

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

Le SDK démarre une vue lors de l'événement `viewDidAppear()` du `NSViewController` et l'arrête lors de `viewDidDisappear()`. Les vues de toutes les fenêtres partagent une seule pile : la vue active est le contrôleur de vue le plus récent qui est apparu et qui n'a pas disparu, quelle que soit la fenêtre à laquelle il appartient. Lorsqu'elle disparaît, la vue précédente dans la pile redémarre.

Pour suivre les vues SwiftUI sur macOS, utilisez le modificateur `trackRUMView(name:)` décrit dans la section [Instrumenter les vues SwiftUI](#instrument-swiftui-views).

### SwiftUI {% #swiftui %}

Pour suivre automatiquement les vues avec SwiftUI, utilisez l'option `swiftUIViewsPredicate` lors de l'activation de RUM.

**Remarque** : sur macOS, Datadog recommande de suivre les vues SwiftUI avec le modificateur `trackRUMView(name:)` décrit dans la section [Instrumenter les vues SwiftUI](#instrument-swiftui-views).

Le mécanisme d'extraction d'un nom de vue SwiftUI repose sur la réflexion. Par conséquent, les noms de vue ne sont pas toujours significatifs. Si un nom significatif ne peut pas être extrait, un nom générique tel que `AutoTracked_HostingController_Fallback` ou `AutoTracked_NavigationStackController_Fallback` est utilisé.

Vous pouvez utiliser le prédicat par défaut (`DefaultSwiftUIRUMViewsPredicate`) ou fournir votre propre implémentation du protocole `SwiftUIRUMViewsPredicate` pour personnaliser ou filtrer les noms de vue.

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

**Remarques :**
- Datadog recommande également d'activer le suivi des vues UIKit, même si votre application est entièrement construite avec SwiftUI.
- Les barres d'onglets ne sont pas suivies automatiquement. Utilisez le [suivi manuel](#manually-track-views) pour chaque vue d'onglet afin de les suivre.
- Si vous utilisez à la fois le suivi automatique et manuel, vous pourriez voir des événements en double. Pour éviter cela, utilisez une seule méthode d'instrumentation ou un prédicat personnalisé pour filtrer les doublons.

## Suivre manuellement les vues {% #manually-track-views %}

En plus du [suivi automatique des vues](#automatically-track-views), vous pouvez suivre des vues distinctes spécifiques telles que `viewControllers` lorsqu'elles deviennent visibles et interactives. Arrêtez le suivi lorsque la vue n'est plus visible en utilisant les méthodes suivantes dans `RUMMonitor.shared()` :

- `.startView(viewController:)`
- `.stopView(viewController:)`

Par exemple :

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

**Remarque** : sur macOS, appelez les mêmes méthodes depuis les méthodes `viewDidAppear()` et `viewDidDisappear()` de votre `NSViewController`.

Pour plus de détails et pour connaître les options disponibles, consultez [`RUMMonitorProtocol` sur GitHub][1].

### Instrumenter les vues SwiftUI {% #instrument-swiftui-views %}

Vous pouvez également instrumenter manuellement les vues des applications `SwiftUI`. L'instrumentation fonctionne également avec les applications hybrides `UIKit` et `SwiftUI`.

Pour instrumenter une `SwiftUI.View`, ajoutez la méthode suivante à votre déclaration de vue :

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

La méthode `trackRUMView(name:)` démarre et arrête une vue lorsque la vue `SwiftUI` apparaît et disparaît de l'écran.

Pour les attributs collectés, consultez [Données collectées](/real_user_monitoring/setup/data_collected/?platform=ios#view-attributes).

## Instrumentation des vues par rapport au cycle de vie de l'application {% #views-instrumentation-versus-app-life-cycle %}

RUM s'intègre aux vues `UIKit` et `SwiftUI` et fournit également des API pour le suivi manuel des vues. Le moment où une vue démarre et se termine dépend du type d'instrumentation utilisé :

**Vues UIKit** : lors du [suivi automatique des vues UIKit](#uikit) à l'aide de `UIKitRUMViewsPredicate`, RUM démarre la vue lors de l'événement `viewDidAppear(animated:)` du cycle de vie `UIViewController`. La vue est arrêtée à `viewDidDisappear(animated:)`.
**Vues SwiftUI** : lors du [suivi des vues SwiftUI](#swiftui) avec le modificateur de vue `.trackRUMView(name:)`, RUM démarre la vue lors du rappel `onAppear(perform:)` et l'arrête à `onDisappear(perform:)`.
**Suivi manuel des vues** : lors du suivi manuel des vues à l'aide des API `RUMMonitor`, la vue démarre précisément lorsque vous appelez la méthode `startView(...)` et s'arrête lorsque vous appelez la méthode `stopView()`.

Lorsque l'application quitte le premier plan, RUM arrête automatiquement la vue actuelle, ne laissant aucune vue active. Comme le modèle de données de RUM nécessite une vue active pour suivre d'autres événements, par défaut, tous les événements suivis en arrière-plan sont ignorés en raison de l'absence de vue. Pour capturer ces événements à la place, consultez [Suivi des événements en arrière-plan](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios).

**Remarque** : si vous effectuez un suivi manuel des vues, vous devez décider vous-même si la vue doit être arrêtée lorsque l'application quitte le premier plan.

### Cycle de vie de l'application sur macOS {% #app-life-cycle-on-macos %}

Lorsque vous [suivez automatiquement les vues AppKit](#appkit) avec `AppKitRUMViewsPredicate`, RUM démarre la vue lors de l'événement `viewDidAppear()` du `NSViewController` et l'arrête à `viewDidDisappear()`, par exemple lorsque sa fenêtre se ferme ou que l'application est masquée.

Les applications macOS ne passent pas en arrière-plan. RUM arrête la vue actuelle lorsque le Mac se met en veille et la redémarre lorsque le Mac se réveille. Le passage à une autre application n'arrête pas la vue.

Une application macOS n'a souvent aucune vue active, par exemple après la fermeture de sa dernière fenêtre, ou lorsqu'elle affiche uniquement un élément de la barre de menus. Après le démarrage de la première vue du processus de l'application, les événements suivis alors qu'aucune vue n'est active sont conservés dans une vue nommée `NoActiveView` (URL `com/datadog/no-active-view/view`).

Les erreurs, les ressources, les actions, les évaluations d'indicateurs de fonctionnalité et les opérations lancent cette vue. Les tâches longues et les blocages d'application ne lui sont ajoutés que si elle est déjà active. La vue `NoActiveView` s'arrête lorsque la vue suivante démarre. Avant le démarrage de la première vue, les événements sont suivis dans la vue `ApplicationLaunch`, comme sur iOS.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
