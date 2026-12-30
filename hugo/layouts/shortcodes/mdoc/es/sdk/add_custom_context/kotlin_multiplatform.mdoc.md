Además de los [atributos RUM predeterminados][1] que el SDK de Kotlin Multiplatform captura automáticamente, puede agregar información contextual, como atributos personalizados, a sus eventos RUM. Los atributos personalizados le permiten filtrar y agrupar información sobre el comportamiento observado del usuario (como el valor del carrito, el nivel del comerciante o la campaña publicitaria) con información a nivel de código (como servicios de backend, línea de tiempo de la sesión, registros de errores y estado de la red).

{% alert level="info" %}
Los atributos personalizados están pensados para datos breves y específicos, como ID, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, ya que pueden aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Para agregar un atributo a todos los eventos RUM futuros o eliminarlo, utilice `addAttribute` y `removeAttribute`:

```kotlin
// Adds an attribute to all future RUM events
GlobalRumMonitor.get().addAttribute(key, value)

// Removes an attribute from all future RUM events
GlobalRumMonitor.get().removeAttribute(key)
```

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no se pueden utilizar como facetas en la interfaz de usuario de Datadog.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para agregar atributos a una vista, acción, recurso o error específico, páselos cuando rastree ese evento. Consulte:

- [Rastrear navegación][2]
- [Rastrear interacciones de usuario][3]
- [Rastrear solicitudes de red][4]
- [Rastrear errores][5]

[1]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform
[4]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=kotlin_multiplatform
