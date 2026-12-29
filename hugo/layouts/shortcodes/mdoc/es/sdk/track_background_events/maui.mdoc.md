{% alert level="info" %}
El seguimiento de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Si tiene preguntas, [comuníquese con el soporte de Datadog][1].
{% /alert %}

Puede realizar un seguimiento de eventos como cierres inesperados y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay ninguna vista activa disponible). El seguimiento de eventos en segundo plano también ayuda a informar sobre cierres inesperados que ocurren antes de que una vista sea visible o después de que el usuario pasa la aplicación a segundo plano.

Para realizar un seguimiento de los eventos en segundo plano, establezca `TrackBackgroundEvents` en `true` cuando habilite RUM:

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    TrackBackgroundEvents = true,
})
```

[1]: /es/help/
