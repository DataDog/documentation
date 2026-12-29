### Configuración {% #setup %}

**Nota**: Al configurar RUM y las trazas, se usan datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM Unity Monitoring][1].

2. Use `DatadogTrackedWebRequest`, un wrapper de `UnityWebRequest` diseñado para reemplazar directamente a `UnityWebRequest`, para realizar sus solicitudes de red. `DatadogTrackedWebRequest` habilita el rastreo distribuido de Datadog.

3. En {% ui %}Project Settings{% /ui %}, establezca {% ui %}First Party Hosts{% /ui %} en los dominios que admiten el rastreo distribuido.

    {% ui %}First Party Hosts{% /ui %} no admite comodines, pero coincide con cualquier subdominio de un dominio determinado. Por ejemplo, `api.example.com` coincide con `staging.api.example.com` y `prod.api.example.com`, pero no con `news.example.com`.

4. _(Opcional)_ Establezca {% ui %}Tracing Sampling Rate{% /ui %} en {% ui %}Project Settings{% /ui %} para conservar un porcentaje definido de las trazas del backend. Esto corresponde a la configuración del proyecto {% ui %}Trace Sample Rate{% /ui %}, un porcentaje entre 0 y 100.

5. _(Opcional)_ Establezca {% ui %}Trace Context Injection{% /ui %} en {% ui %}Project Settings{% /ui %} como {% ui %}All{% /ui %} o {% ui %}Only Sampled{% /ui %} para controlar si el contexto de trazas se inyecta en cada solicitud de recurso o solo en las muestreadas.

[1]: /es/real_user_monitoring/setup/install/?platform=unity
