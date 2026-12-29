{% alert level="info" %}
El rastreo de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Si tiene preguntas, [comuníquese con el soporte de Datadog](/help/).
{% /alert %}

Puede rastrear eventos como cierres inesperados y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay ninguna vista activa disponible). De forma predeterminada, `trackBackgroundEvents` se establece en `false`.

Para rastrear eventos en segundo plano, establezca `trackBackgroundEvents` en `true` cuando habilite RUM:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    trackBackgroundEvents: true
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.trackBackgroundEvents = YES;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Cuando la aplicación deja de estar en primer plano, RUM detiene la vista actual si se rastreó automáticamente. Las vistas iniciadas manualmente con `startView` siguen activas. Sin el rastreo de eventos en segundo plano, los eventos rastreados mientras no hay ninguna vista activa se omiten. Para obtener más detalles, consulte [Datos recopilados][1].

**Nota**: En macOS, `trackBackgroundEvents` no está disponible, porque las aplicaciones de macOS no pasan a segundo plano. Después de que se inicia la primera vista, los eventos rastreados mientras no hay ninguna vista activa se mantienen en una vista llamada `NoActiveView`. Este comportamiento siempre está activado, por lo que estos eventos también pueden generar sesiones adicionales. Para obtener más detalles, consulte [Ciclo de vida de la aplicación en macOS][2].

[1]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#app-life-cycle-on-macos
