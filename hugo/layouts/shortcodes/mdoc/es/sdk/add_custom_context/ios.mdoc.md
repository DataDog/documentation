iOS RUM rastrea automáticamente atributos como la actividad del usuario, pantallas, errores y solicitudes de red. Consulte la [documentación de recopilación de datos de RUM][1] para obtener información sobre los eventos de RUM y los atributos predeterminados. Puede enriquecer aún más la información de la sesión del usuario y obtener un control más preciso sobre los atributos recopilados agregando atributos personalizados.

Los atributos personalizados le permiten filtrar y agrupar información sobre el comportamiento observado del usuario (como el valor del carrito, el nivel del comerciante o la campaña publicitaria) con información a nivel de código (como servicios de backend, línea de tiempo de la sesión, registros de errores y estado de la red).

{% alert level="info" %}
Los atributos personalizados están destinados a fragmentos de información pequeños y específicos (por ejemplo, ID, indicadores o etiquetas breves). Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP. Esto puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

**Nota**: No puede crear facetas en atributos personalizados si utiliza espacios o caracteres especiales en los nombres de sus claves. Por ejemplo, utilice `forKey: "store_id"` en lugar de `forKey: "Store ID"`.

## Agregar atributos globales {% #add-global-attributes %}

Los atributos globales se adjuntan a todos los eventos de RUM recopilados después de configurarlos.

* Para agregar un atributo, utilice `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<VALUE>")`.
* Para actualizar el valor, utilice `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<UPDATED_VALUE>")`.
* Para eliminar la clave, utilice `RUMMonitor.shared().removeAttribute(forKey: "<KEY_TO_REMOVE>")`.

Para un mejor rendimiento en operaciones masivas (modificar varios atributos a la vez), utilice `.addAttributes(_:)` y `.removeAttributes(forKeys:)`.

## Agregar atributos de vista {% #add-view-attributes %}

Los atributos de vista se adjuntan a la vista activa y se propagan automáticamente a todos sus eventos secundarios, incluidos recursos, acciones de usuario, errores y tareas largas.

* Para agregar o actualizar un atributo, utilice `RUMMonitor.shared().addViewAttribute(forKey: "<KEY>", value: "<VALUE>")`.
* Para eliminar la clave, use `RUMMonitor.shared().removeViewAttribute(forKey: "<KEY_TO_REMOVE>")`.

Para operaciones masivas, use `.addViewAttributes(_:)` y `.removeViewAttributes(forKeys:)`.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para adjuntar atributos a un solo evento, páselos cuando realice el seguimiento del evento. Para obtener detalles, consulte [Seguimiento de la navegación][2], [Seguimiento de las interacciones del usuario][3], [Seguimiento de errores][4] y [Seguimiento de solicitudes de red][5].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios
[4]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios
[5]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios
