{% alert level="info" %}
El seguimiento de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Si tiene preguntas, [comuníquese con el soporte de Datadog][1].
{% /alert %}

Puede hacer un seguimiento de eventos como fallas y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay ninguna vista activa disponible).

Agregue el siguiente fragmento durante la inicialización en su configuración de Datadog:

```javascript
rumConfiguration.trackBackgroundEvents = true;
```

[1]: /es/help/
