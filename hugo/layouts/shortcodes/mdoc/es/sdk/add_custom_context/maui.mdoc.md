Además de los [atributos RUM predeterminados][1] capturados por el SDK de .NET MAUI, puede adjuntar información contextual, como marcadores, ID de experimentos, nivel de plan u otros atributos comerciales, a los eventos que envía el SDK.

{% alert level="info" %}
Los atributos personalizados están destinados a fragmentos de información pequeños y específicos, como ID, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles completas de respuestas HTTP, lo que puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Los atributos globales se adjuntan a cada evento de RUM, Log y Trace que emite el SDK.

```csharp
// Add one attribute
DdSdk.AddAttribute("plan", "premium");

// Add several at once
DdSdk.AddAttributes(new Dictionary<string, object>
{
    { "plan", "premium" },
    { "experiment", "new-checkout-flow" }
});

// Remove one
DdSdk.RemoveAttribute("experiment");

// Remove several
DdSdk.RemoveAttributes(new List<string> { "plan", "experiment" });
```

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de atributo. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no se pueden utilizar como facetas en la interfaz de usuario de Datadog.

## Agregar atributos de la visualización {% #add-view-attributes %}

`AddViewAttribute` y `RemoveViewAttribute` adjuntan pares clave-valor al evento de la visualización activa. Llame a `AddViewAttribute` **después** de que el SDK haya iniciado la visualización. Con el seguimiento automático de visualizaciones habilitado, anule `OnNavigatedTo` en su página (no en el constructor ni en `OnAppearing`). Para cuando se ejecuta `OnNavigatedTo`, el SDK ya ha llamado a `StartView` para el destino, por lo que el atributo se adjunta a la visualización correcta.

```csharp
protected override void OnNavigatedTo(NavigatedToEventArgs args)
{
    base.OnNavigatedTo(args);
    DdRum.AddViewAttribute("screen_variant", "A");
}

// Later, to remove it:
DdRum.RemoveViewAttribute("screen_variant");
```

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para realizar un seguimiento de visualizaciones, acciones, recursos, errores y tiempos personalizados, consulte [Seguimiento de navegación][2], [Seguimiento de interacciones de usuario][3], [Seguimiento de solicitudes de red][4], [Seguimiento de errores][5] y [Seguimiento de latencia de la interfaz de usuario][6].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[3]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[4]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[6]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui
