## Configure la tasa de muestreo de sesiones {% #configure-the-session-sample-rate %}

Utilice el parámetro `sessionSampleRate` de su configuración de RUM para establecer el porcentaje de sesiones que el SDK envía a Datadog: `100` para todas, `0` para ninguna. Solo las sesiones rastreadas envían eventos de RUM. El valor predeterminado es `100`:

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            sessionSampleRate: 100,
        }
    }
);
```

Puede ajustar la tasa de muestreo de sesiones, pero Datadog recomienda utilizar [filtros de retención][1] para controlar el volumen retenido. Para obtener la referencia completa de los parámetros, consulte [Parámetros de inicialización][2].

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión de RUM puede ayudar a resolver problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar más adelante la sesión del usuario en Datadog.

Puede acceder al ID de sesión de RUM en tiempo de ejecución con:

```javascript
import { DdRum } from '@datadog/mobile-react-native';

const rumSessionId = await DdRum.getCurrentSessionId();
```

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native#initialization-parameters
