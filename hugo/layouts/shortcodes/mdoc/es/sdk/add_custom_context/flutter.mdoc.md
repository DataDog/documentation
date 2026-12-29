Además de los [atributos RUM predeterminados][1] capturados automáticamente por el SDK de Datadog para Flutter, puede agregar información contextual (como atributos personalizados) a sus eventos RUM para enriquecer su observabilidad dentro de Datadog.

Los atributos personalizados le permiten filtrar y agrupar información sobre el comportamiento observado del usuario (como el valor del carrito, el nivel del comerciante o la campaña publicitaria) con información a nivel de código (como servicios de backend, línea de tiempo de la sesión, registros de errores y estado de la red).

{% alert level="info" %}
Los atributos personalizados están destinados a contener datos pequeños y específicos, como identificadores, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, lo cual puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Los atributos globales se adjuntan a todos los eventos RUM enviados después de configurarlos.

* Para agregar o actualizar un atributo, utilice `addAttribute`.
* Para eliminar un atributo, utilice `removeAttribute`.

```dart
// Add or update a global attribute
DatadogSdk.instance.rum?.addAttribute('cart_value', 42.5);

// Remove a global attribute
DatadogSdk.instance.rum?.removeAttribute('cart_value');
```

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no pueden utilizarse como facetas en la UI de Datadog.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para agregar atributos a una vista, acción, error o recurso individual, páselos cuando haga el seguimiento de ese evento. Para obtener más detalles, consulte:

- [Hacer seguimiento de la navegación][2]
- [Hacer seguimiento de las interacciones del usuario][3]
- [Hacer seguimiento de los errores][4]
- [Hacer seguimiento de las solicitudes de red][5]

[1]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=flutter
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=flutter
[4]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[5]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
