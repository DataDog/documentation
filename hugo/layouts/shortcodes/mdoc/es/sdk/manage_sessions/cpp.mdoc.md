## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

La tasa de muestreo de la sesión controla el porcentaje de sesiones de RUM enviadas a Datadog. En el `RumConfig`, establézcala en un valor entre 0.0 y 100.0. El valor predeterminado es 100.0, lo que mantiene todas las sesiones.

{% tabs %}
{% tab label="C++" %}

```cpp
datadog::RumConfig rum_config("<rum_application_id>");
rum_config.SetSessionSampleRate(100.0f);
```
{% /tab %}
{% tab label="C" %}

```c
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_config_set_session_sample_rate(rum_config, 100.0f);
```
{% /tab %}
{% /tabs %}

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda usar [filtros de retención][1] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión de RUM puede ayudar a resolver problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar más adelante la sesión de usuario en Datadog.

Para acceder al ID de sesión de RUM en tiempo de ejecución, registre un receptor de contexto cuando configure RUM (requiere el SDK de C++ v0.8.0 o posterior). El SDK llama al receptor una vez al inicio con el estado actual y de nuevo cada vez que cambia la sesión, la vista o el ID de usuario anónimo. El receptor se ejecuta en un hilo interno del SDK, por lo que debe ser seguro para hilos y devolver el control rápidamente.

El ID de sesión está compuesto solo por ceros cuando no hay una sesión activa o cuando la sesión activa no se ha incluido en la muestra.

{% tabs %}
{% tab label="C++" %}

```cpp
rum_config.SetContextReceiver([&](const datadog::RumContextMessage& msg) {
    // The current session ID is available in msg.session_id
});
```
{% /tab %}
{% tab label="C" %}

```c
static void on_rum_context(const dd_rum_context_message_t* msg, void* userdata) {
    // The current session ID is available in msg->session_id
}

dd_rum_config_set_context_receiver(rum_config, on_rum_context);
```
{% /tab %}
{% /tabs %}

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
