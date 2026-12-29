Además de los [atributos RUM predeterminados][1] que el SDK de Unity de Datadog captura automáticamente, puede agregar información contextual (como atributos personalizados) a sus eventos de RUM para enriquecer su observabilidad dentro de Datadog.

Los atributos personalizados le permiten filtrar y agrupar información sobre el comportamiento observado del usuario (como el valor del carrito, el nivel del comerciante o la campaña publicitaria) con información a nivel de código (como servicios de backend, línea de tiempo de la sesión, registros de errores y estado de la red).

{% alert level="info" %}
Los atributos personalizados están destinados a fragmentos de información pequeños y específicos, como ID, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, lo que puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Para agregar o actualizar un atributo global, utilice `AddAttribute`. Para eliminarlo, utilice `RemoveAttribute`:

```csharp
// Add or update a global attribute
DatadogSdk.Instance.Rum.AddAttribute("cart_value", 42.5);

// Remove a global attribute
DatadogSdk.Instance.Rum.RemoveAttribute("cart_value");
```

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no se pueden utilizar como facetas en la UI de Datadog.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para adjuntar atributos a una sola vista, acción, recurso o error, páselos a la llamada de seguimiento correspondiente. Consulte [Seguimiento de navegación][2], [Seguimiento de interacciones de usuario][3], [Seguimiento de errores][4] y [Seguimiento de solicitudes de red][5].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=unity
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=unity
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=unity
[4]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity
[5]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=unity
