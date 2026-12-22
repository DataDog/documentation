## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

La tasa de muestreo de la sesión controla el porcentaje de sesiones RUM enviadas a Datadog. Establezca {% ui %}Session Sample Rate{% /ui %} en un valor entre 0 y 100 en la sección Datadog de {% ui %}Project Settings{% /ui %} en Unity. Un valor de 100 mantiene todas las sesiones.

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda usar [filtros de retención][1] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

La recuperación del ID de sesión RUM en tiempo de ejecución no está disponible para el SDK de Unity.

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
