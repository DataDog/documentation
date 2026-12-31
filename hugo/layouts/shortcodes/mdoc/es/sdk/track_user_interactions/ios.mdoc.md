## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

### UIKit {% #uikit %}

Para rastrear automáticamente las acciones de toque del usuario con UIKit, establezca la opción `uiKitActionsPredicate` al habilitar RUM.

Desde la versión 3.8.0 del SDK, el predicado de UIKit también rastrea las acciones de desplazamiento y deslizamiento. Para desactivar esto, establezca `featureFlags: [.trackScrollAndSwipeActions: false]`. El rastreo de desplazamiento y deslizamiento no está disponible en tvOS.

### SwiftUI {% #swiftui %}

Para rastrear automáticamente las acciones de toque del usuario en SwiftUI, habilite la opción `swiftUIActionsPredicate` al habilitar RUM.

**Notas:**
- Datadog recomienda habilitar también el rastreo de acciones de UIKit incluso para aplicaciones exclusivamente de SwiftUI, ya que muchos componentes interactivos dependen internamente de UIKit.
- En tvOS, solo se rastrean las interacciones de presión en el control remoto. Solo se necesita un predicado de UIKit para esto. Si tiene una aplicación exclusivamente de SwiftUI pero desea rastrear las presiones del control remoto en tvOS, también debe habilitar la instrumentación de UIKit.
- La implementación difiere entre iOS 18+ y iOS 17 o versiones anteriores:
  - **iOS 18 y versiones posteriores:** La mayoría de las interacciones se rastrean de manera confiable con los nombres de componente correctos (por ejemplo, `SwiftUI_Button`, `SwiftUI_NavigationLink`).
  - **iOS 17 y versiones anteriores:** El SDK no puede distinguir entre componentes interactivos y no interactivos (por ejemplo, Button frente a Label). Por esa razón, las acciones se reportan como `SwiftUI_Unidentified_Element`.
- Si utiliza tanto el rastreo automático como el manual, es posible que vea eventos duplicados. Esta es una limitación conocida. Para evitar esto, utilice solo un tipo de instrumentación: ya sea automática o manual.
- Puede utilizar el predicado predeterminado, `DefaultSwiftUIRUMActionsPredicate`, o proporcionar el suyo propio para filtrar o renombrar acciones. También puede deshabilitar la detección heredada (iOS 17 y versiones anteriores) si solo desea un rastreo confiable en iOS 18+:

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

### Reporte de acciones por versión de iOS {% #action-reporting-by-ios-version %}

La siguiente tabla muestra cómo iOS 17 e iOS 18 informan diferentes interacciones del usuario.

| **Componente**    | **Nombre informado en iOS 18**                          | **Nombre informado en iOS 17**             |
|------------------|---------------------------------------------------|--------------------------------------|
| Button           | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |
| NavigationLink   | SwiftUI_NavigationLink                            | SwiftUI_Unidentified_Element         |
| Menu             | SwiftUI_Menu (y sus elementos como _UIContextMenuCell)| SwiftUI_Menu (y sus elementos como _UIContextMenuCell) |
| Link             | SwiftUI_Button                                    | SwiftUI_Unidentified_Element         |

### AppKit {% #appkit %}

En macOS, `uiKitActionsPredicate` y `swiftUIActionsPredicate` no están disponibles. Para realizar un seguimiento automático de las acciones del usuario en vistas de AppKit y SwiftUI, establezca la opción `macOSActionsPredicate` al habilitar RUM. De forma predeterminada, esta opción es `nil`, por lo que no se realiza un seguimiento automático de las acciones.

Con un predicado de acciones de macOS, el SDK realiza un seguimiento de:

- Clics con el botón izquierdo del mouse. Para clics dentro de vistas de SwiftUI, el SDK encuentra el elemento en el que se hizo clic a través de la jerarquía de accesibilidad.
- Elementos de menú seleccionados en la barra de menús o en un menú emergente, con el mouse o con un atajo de teclado.

Otras entradas de teclado no se rastrean, por razones de privacidad. Las acciones se reportan con el tipo `click`.

El predicado predeterminado, `DefaultMacOSRUMActionsPredicate`, nombra una acción según el tipo de elemento en el que se hizo clic (la clase de vista, la clase de elemento de menú o el rol de accesibilidad de un elemento de SwiftUI) y agrega su identificador de accesibilidad cuando está configurado. No se utilizan etiquetas ni títulos para proteger la privacidad. Para filtrar o renombrar acciones, proporcione su propia implementación del protocolo `MacOSRUMActionsPredicate`. Devuelva `nil` para ignorar una acción:

```swift
public protocol MacOSRUMActionsPredicate {
    func rumAction(targetView: NSView) -> RUMAction?
    func rumAction(accessibilityRole: NSAccessibility.Role, identifier: String?) -> RUMAction?
    func rumAction(targetMenuItem: NSMenuItem) -> RUMAction?
}
```

Dependiendo de la jerarquía de vistas y la versión de macOS, al hacer clic en una vista de SwiftUI se llama a `rumAction(targetView:)` o a `rumAction(accessibilityRole:identifier:)`. No dependa de cuál se llame.

**Nota**: Llamar a `NSMenu.performActionForItem(at:)` desde su código también registra una acción, porque el SDK no puede distinguirla de una selección del usuario.

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Además de [rastrear acciones automáticamente](#automatically-track-user-interactions), puede rastrear acciones de usuario personalizadas específicas (toques, clics y desplazamientos) con la API `addAction(type:name:)`.

Para registrar manualmente acciones RUM instantáneas como `.tap` en `RUMMonitor.shared()`, use `.addAction(type:name:)`. Para acciones RUM continuas como `.scroll`, use `.startAction(type:name:)` o `.stopAction(type:)`.

Por ejemplo:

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

**Nota**: Al usar `.startAction(type:name:)` y `.stopAction(type:)`, la acción `type` debe ser la misma. Esto es necesario para que el SDK de RUM para iOS haga coincidir el inicio de una acción con su finalización.

**Nota**: En macOS, use el tipo de acción `.click` para los clics del usuario.

Para obtener más detalles y opciones disponibles, consulte [`RUMMonitorProtocol` en GitHub][1].

### Instrumente las acciones de toque de SwiftUI {% #instrument-swiftui-tap-actions %}

También puede instrumentar manualmente las acciones de toque de aplicaciones `SwiftUI`. La instrumentación también funciona con aplicaciones híbridas `UIKit` y `SwiftUI`. `.trackRUMTapAction(name:)` no está disponible en tvOS. En macOS, `.trackRUMTapAction(name:)` notifica las acciones como del tipo `click`.

{% alert level="warning" %}
El uso de `.trackRUMTapAction(name:)` para controles `SwiftUI` dentro de un `List` puede interrumpir sus gestos predeterminados. Por ejemplo, puede deshabilitar la acción `Button` o interrumpir `NavigationLink`. Para realizar un seguimiento de los toques en un elemento `List`, utilice en su lugar la API `addAction(type:name:)` descrita anteriormente.
{% /alert %}

Para instrumentar una acción de toque en un `SwiftUI.View`, agregue el siguiente método a su declaración de vista:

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

Para conocer los atributos recopilados, consulte [Datos recopilados](/real_user_monitoring/setup/data_collected/?platform=ios#action-attributes).

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
