Los atributos personalizados son pares clave-valor que se adjuntan a los eventos de RUM para enriquecerlos con contexto específico de la aplicación. Pueden tener un alcance global o por visualización, además de aplicarse a acciones, recursos, errores u operaciones individuales.

## Agregar atributos globales {% #add-global-attributes %}

{% alert level="info" %}
Los atributos personalizados están destinados a fragmentos de información pequeños y específicos, como identificadores, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, ya que pueden aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

Para aplicar atributos personalizados a todos los eventos de RUM enviados a partir de ese momento, utilice `AddAttribute`. Para eliminar uno, utilice `RemoveAttribute`:

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddAttribute("account.tier", datadog::Attribute::String("premium"));
rum->AddAttribute("feature.new_ui", datadog::Attribute::Bool(true));

// Remove a global attribute
rum->RemoveAttribute("feature.new_ui");
```
{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t tier_attr = dd_attribute_string("premium");
dd_rum_add_attribute(rum, "account.tier", &tier_attr);
dd_attribute_free(&tier_attr);

/* Remove a global attribute */
dd_rum_remove_attribute(rum, "feature.new_ui");
```
{% /tab %}
{% /tabs %}

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de los atributos. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no pueden utilizarse como facetas en la interfaz de usuario de Datadog.

## Agregar atributos de la visualización {% #add-view-attributes %}

Los atributos de la visualización se adjuntan únicamente a la visualización actual y no persisten en las visualizaciones posteriores. Cuando un atributo de la visualización y un atributo global comparten la misma clave, el atributo de la visualización tiene prioridad.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddViewAttribute("ui.variant", datadog::Attribute::String("A"));

// Remove a view attribute
rum->RemoveViewAttribute("ui.variant");
```

{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t variant_attr = dd_attribute_string("A");
dd_rum_add_view_attribute(rum, "ui.variant", &variant_attr);
dd_attribute_free(&variant_attr);

/* Remove a view attribute */
dd_rum_remove_view_attribute(rum, "ui.variant");
```

{% /tab %}
{% /tabs %}

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para adjuntar atributos a una sola visualización, acción, recurso o error, páselos a la llamada de seguimiento correspondiente. Consulte [Seguimiento de navegación][1], [Seguimiento de interacciones de usuario][2], [Seguimiento de errores][3] y [Seguimiento de solicitudes de red][4].

[1]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=cpp
[2]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=cpp
[3]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp
[4]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=cpp
