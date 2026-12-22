## Rastrear vistas automáticamente {% #automatically-track-views %}

Puede rastrear vistas automáticamente con UIKit y SwiftUI. En macOS, puede rastrear vistas de AppKit automáticamente.

### UIKit {% #uikit %}

Para rastrear vistas automáticamente (`UIViewControllers`), use la opción `uiKitViewsPredicate` al habilitar RUM. De forma predeterminada, las vistas se nombran con el nombre de clase del controlador de vista. Para personalizarlo, proporcione su propia implementación de `predicate` que se ajuste al protocolo `UIKitRUMViewsPredicate`:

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

Dentro de la implementación de `rumView(for:)`, su aplicación debe decidir si una instancia determinada de `UIViewController` debe iniciar una vista RUM (devolver un valor) o no (devolver `nil`). El valor `RUMView` devuelto debe especificar el `name` y puede proporcionar `attributes` adicionales para la vista RUM creada.

Por ejemplo, puede configurar el predicado para usar una verificación de tipo explícita para cada controlador de vista en su aplicación:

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

Incluso puede crear una solución más dinámica dependiendo de la arquitectura de su aplicación.

Por ejemplo, si sus controladores de vista usan `accessibilityLabel` de manera consistente, puede nombrar las vistas según el valor de la etiqueta de accesibilidad:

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

**Nota**: El SDK de RUM para iOS llama a `rumView(for:)` muchas veces mientras su aplicación se está ejecutando. Datadog recomienda mantener su implementación rápida y de un solo hilo.

### AppKit {% #appkit %}

En macOS, `uiKitViewsPredicate` no está disponible. Para rastrear vistas automáticamente (`NSViewControllers`), use la opción `appKitViewsPredicate` al habilitar RUM. De forma predeterminada, esta opción es `nil`, por lo que no se rastrean vistas de AppKit.

El predicado predeterminado, `DefaultAppKitRUMViewsPredicate`, nombra las vistas con el nombre de clase del controlador de vista. Ignora los controladores de vista definidos por AppKit y SwiftUI, como `NSHostingController` y `NSCollectionViewItem` y sus subclases. Para personalizarlo, proporcione su propia implementación del protocolo `AppKitRUMViewsPredicate`:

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

El SDK inicia una vista en el evento `viewDidAppear()` de `NSViewController` y la detiene en `viewDidDisappear()`. Las vistas de todas las ventanas comparten una pila: la vista activa es el controlador de vista más reciente que apareció y no ha desaparecido, sin importar a qué ventana pertenezca. Cuando desaparece, la vista anterior en la pila se reinicia.

Para rastrear vistas de SwiftUI en macOS, use el modificador `trackRUMView(name:)` descrito en la sección [Instrumentar vistas de SwiftUI](#instrument-swiftui-views).

### SwiftUI {% #swiftui %}

Para rastrear vistas automáticamente con SwiftUI, use la opción `swiftUIViewsPredicate` al habilitar RUM.

**Nota**: En macOS, Datadog recomienda rastrear las vistas de SwiftUI con el modificador `trackRUMView(name:)` descrito en la sección [Instrumentar vistas de SwiftUI](#instrument-swiftui-views).

El mecanismo para extraer el nombre de una vista de SwiftUI se basa en la reflexión. Como resultado, es posible que los nombres de las vistas no siempre sean significativos. Si no se puede extraer un nombre significativo, se utiliza un nombre genérico como `AutoTracked_HostingController_Fallback` o `AutoTracked_NavigationStackController_Fallback`.

Puede usar el predicado predeterminado (`DefaultSwiftUIRUMViewsPredicate`) o proporcionar su propia implementación del protocolo `SwiftUIRUMViewsPredicate` para personalizar o filtrar nombres de vista.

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

**Notas:**
- Datadog recomienda habilitar también el rastreo de vistas de UIKit, incluso si su aplicación está construida completamente con SwiftUI.
- Las barras de pestañas no se rastrean automáticamente. Para rastrearlas, use [rastreo manual](#manually-track-views) en cada vista de pestaña.
- Si usa rastreo automático y manual, puede ver eventos duplicados. Para evitarlo, use un solo método de instrumentación o un predicado personalizado para filtrar los duplicados.

## Rastrear vistas manualmente {% #manually-track-views %}

Además de [rastrear vistas automáticamente](#automatically-track-views), puede rastrear vistas específicas y diferenciadas, como `viewControllers`, cuando se vuelven visibles e interactivas. Deje de rastrear cuando la vista ya no sea visible usando los siguientes métodos en `RUMMonitor.shared()`:

- `.startView(viewController:)`
- `.stopView(viewController:)`

Por ejemplo:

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

**Nota**: En macOS, llame a los mismos métodos desde los métodos `viewDidAppear()` y `viewDidDisappear()` de su `NSViewController`.

Para obtener más detalles y opciones disponibles, consulte [`RUMMonitorProtocol` en GitHub][1].

### Instrumentar vistas de SwiftUI {% #instrument-swiftui-views %}

También puede instrumentar vistas de aplicaciones `SwiftUI` manualmente. La instrumentación también funciona con aplicaciones híbridas `UIKit` y `SwiftUI`.

Para instrumentar un `SwiftUI.View`, agregue el siguiente método a su declaración de vista:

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

El método `trackRUMView(name:)` inicia y detiene una vista cuando la vista `SwiftUI` aparece y desaparece de la pantalla.

Para los atributos recopilados, consulte [Datos recopilados](/real_user_monitoring/setup/data_collected/?platform=ios#view-attributes).

## Instrumentación de vistas frente al ciclo de vida de la aplicación {% #views-instrumentation-versus-app-life-cycle %}

RUM se integra con vistas `UIKit` y `SwiftUI` y también proporciona API para el rastreo manual de vistas. El momento en que una vista comienza y termina depende del tipo de instrumentación utilizada:

**Vistas de UIKit**: Cuando [se rastrean automáticamente las vistas de UIKit](#uikit) mediante `UIKitRUMViewsPredicate`, RUM inicia la vista en el evento `viewDidAppear(animated:)` del ciclo de vida de `UIViewController`. La vista se detiene en `viewDidDisappear(animated:)`.
**Vistas de SwiftUI**: Cuando [se rastrean las vistas de SwiftUI](#swiftui) con el modificador de vista `.trackRUMView(name:)`, RUM inicia la vista en la devolución de llamada `onAppear(perform:)` y la detiene en `onDisappear(perform:)`.
**Rastreo manual de vistas**: Cuando se rastrean las vistas manualmente mediante las API `RUMMonitor`, la vista comienza precisamente cuando se llama al método `startView(...)` y se detiene cuando se llama al método `stopView()`.

Cuando la aplicación deja el primer plano, RUM detiene automáticamente la vista actual, sin dejar ninguna vista activa. Dado que el modelo de datos de RUM requiere una vista activa para rastrear otros eventos, de forma predeterminada, todos los eventos rastreados en segundo plano se omiten debido a la ausencia de una vista. Para capturar estos eventos en su lugar, consulte [Rastrear eventos en segundo plano](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios).

**Nota**: Si rastrea vistas manualmente, debe decidir por su cuenta si la vista debe detenerse cuando la aplicación deja el primer plano.

### Ciclo de vida de la aplicación en macOS {% #app-life-cycle-on-macos %}

Cuando [rastrea automáticamente vistas de AppKit](#appkit) con `AppKitRUMViewsPredicate`, RUM inicia la vista en el evento `viewDidAppear()` de `NSViewController` y la detiene en `viewDidDisappear()`, por ejemplo, cuando su ventana se cierra o la aplicación se oculta.

Las aplicaciones de macOS no pasan a segundo plano. RUM detiene la vista actual cuando la Mac entra en reposo y la reinicia cuando la Mac se activa. Cambiar a otra aplicación no detiene la vista.

Una aplicación de macOS a menudo no tiene una vista activa, por ejemplo, después de que se cierra su última ventana o cuando solo muestra un elemento en la barra de menús. Después de que se haya iniciado la primera vista del proceso de la aplicación, los eventos rastreados mientras no hay ninguna vista activa se mantienen en una vista llamada `NoActiveView` (URL `com/datadog/no-active-view/view`).

Los errores, recursos, acciones, evaluaciones de marcadores y operaciones inician esta vista. Las tareas largas y los bloqueos de la aplicación se añaden a ella solo si ya está activa. La vista `NoActiveView` se detiene cuando comienza la siguiente vista. Antes de que comience la primera vista, los eventos se rastrean en la vista `ApplicationLaunch`, como en iOS.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
