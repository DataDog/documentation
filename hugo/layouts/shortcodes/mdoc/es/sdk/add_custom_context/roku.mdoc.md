Además de los [atributos RUM predeterminados][1] que el SDK de Roku captura automáticamente, puede agregar información contextual, como atributos personalizados, a sus eventos RUM. Los atributos personalizados le permiten filtrar y agrupar información sobre el comportamiento observado del usuario (como el valor del carrito, el nivel del comerciante o la campaña publicitaria) con información a nivel de código (como servicios de backend, línea de tiempo de la sesión, registros de errores o estado de la red).

{% alert level="info" %}
Los atributos personalizados están destinados a contener fragmentos de información breves y específicos, como identificadores, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles de respuesta HTTP completas, ya que pueden aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Para agregar atributos personalizados a todos los eventos RUM, configure el campo global `datadogContext`. Configurar el campo nuevamente reemplaza los atributos anteriores:

```text
    m.global.setField("datadogContext", { foo: "Some value", bar: 123})
```

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no pueden utilizarse como facetas en la interfaz de usuario de Datadog.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para adjuntar información a una sola vista, acción, recurso o error, consulte [Seguimiento de navegación][2], [Seguimiento de interacciones de usuario][3], [Seguimiento de errores][4] y [Seguimiento de solicitudes de red][5].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=roku
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=roku
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=roku
[4]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=roku
[5]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=roku
