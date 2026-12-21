{% alert level="info" %}
El seguimiento de eventos en segundo plano puede dar lugar a sesiones adicionales, lo que puede afectar a la facturación. Si tiene alguna pregunta, [póngase en contacto con el soporte de Datadog][1].
{% /alert %}

Puede realizar el seguimiento de eventos como cierres inesperados y solicitudes de red cuando su aplicación esté en segundo plano (por ejemplo, cuando no haya ninguna vista activa disponible).

Añada el siguiente fragmento durante la inicialización en su configuración de Datadog:

```javascript
rumConfiguration.trackBackgroundEvents = true;
```

[1]: /es/help/
