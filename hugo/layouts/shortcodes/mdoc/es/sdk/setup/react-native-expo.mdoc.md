<!--
Expo setup instructions.
-->

{% stepper %}

{% step title="Agregar las dependencias" %}
El SDK de RUM para React Native es compatible con Expo y Expo Go. Para usarlo, instale `expo-datadog` y `@datadog/mobile-react-native`.

`expo-datadog` es compatible con Expo a partir del SDK 45 y las versiones del plugin siguen las versiones de Expo. Por ejemplo, si usa Expo SDK 45, use la versión `45.x.x` de `expo-datadog`. Datadog recomienda usar **Expo SDK 45** como versión mínima; las versiones anteriores pueden requerir pasos manuales.

Para instalar con npm, ejecute:

```shell
npm install expo-datadog @datadog/mobile-react-native
```

Para instalar con Yarn, ejecute:

```shell
yarn add expo-datadog @datadog/mobile-react-native
```

{% /step %}

{% step title="Inicializar el SDK" %}

Agregue el siguiente fragmento de código a su archivo de inicialización:

```javascript
import {
    SdkVerbosity,
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType,
    TrackingConsent
} from 'expo-datadog';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        // Optional: Configure the Datadog Site to target. Default is 'US1'.
        site: 'US1',
        // Optional: Set the reported service name (by default, it uses the package name or bundleIdentifier of your Android or iOS app respectively)
        service: 'com.example.reactnative',
        // Optional: Let the SDK print internal logs above or equal to the provided level. Default is undefined (meaning no logs)
        verbosity: SdkVerbosity.WARN,
        // Enable RUM
        rumConfiguration: {
            // Required: RUM Application ID
            applicationId: '<APPLICATION_ID>',
            // Track user interactions (set to false if using Error Tracking only)
            trackInteractions: true,
            // Track XHR resources (set to false if using Error Tracking only)
            trackResources: true,
            // Track errors
            trackErrors: true,
            // Optional: Session sample rate. Default is 100 (all sessions).
            sessionSampleRate: 100,
            // Optional: Enable or disable native crash reports.
            nativeCrashReportEnabled: true,
            // Optional: Sample tracing integrations for network calls between your app and your backend
            // (in this example, 80% of calls to your instrumented backend are linked from the RUM view to
            // the APM view. Default is 100%).
            // You need to specify the hosts of your backends to enable tracing with these backends
            resourceTraceSampleRate: 80,
            firstPartyHosts: [
                {
                    match: 'example.com',
                    propagatorTypes: [
                        PropagatorType.DATADOG,
                        PropagatorType.TRACECONTEXT
                    ]
                }
            ]
        },
        // Enable Logs with default configuration
        logsConfiguration: {},
        // Enable Trace with default configuration
        traceConfiguration: {}
    }
);

// Wrap the content of your App component in a DatadogProvider component, passing it your configuration:
export default function App() {
    return (
        <DatadogProvider configuration={config}>
            <Navigation />
        </DatadogProvider>
    );
}

// Once the Datadog React Native SDK for RUM is initialized, you need to setup view tracking to be able to see data in a dashboard
```

Puede ajustar la tasa de muestreo de la sesión con el parámetro `sessionSampleRate`, pero Datadog recomienda usar [filtros de retención](/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/) para controlar el volumen retenido. Para obtener más detalles, consulte [Administrar sesiones](/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native).

{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD, el SDK de React Native requiere que se indique el valor del consentimiento de seguimiento al inicializarse.

El ajuste `trackingConsent` puede ser uno de los siguientes valores:

1. `.PENDING`: El SDK de React Native comienza a recopilar y agrupar los datos en lotes, pero no los envía a Datadog. El SDK de React Native espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
2. `.GRANTED`: El SDK de React Native comienza a recopilar los datos y los envía a Datadog.
3. `.NOTGRANTED`: El SDK de React Native no recopila ningún dato. No se envían registros, trazas ni eventos de RUM a Datadog.

Para cambiar el valor de consentimiento de seguimiento después de que el SDK de React Native se haya inicializado, llame a `DdSdkReactNative.setTrackingConsent`. El SDK de React Native cambia su comportamiento de acuerdo con el nuevo valor.

```javascript
import { DdSdkReactNative, TrackingConsent } from 'expo-datadog';

DdSdkReactNative.setTrackingConsent(TrackingConsent.GRANTED);
```

Por ejemplo, si el consentimiento de seguimiento actual es `.PENDING`:

- Si cambia el valor a `.GRANTED`, el SDK de React Native envía todos los datos actuales y futuros a Datadog;
- Si cambia el valor a `.NOTGRANTED`, el SDK de React Native borra todos los datos actuales y no recopila datos futuros.

{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

RUM se habilita cuando pasa un `rumConfiguration` a la configuración del SDK. Para configurar lo que recopila RUM, como vistas, interacciones de usuario y solicitudes de red, continúe con [Habilitar el módulo Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=react_native).

{% /step %}
{% /stepper %}

## Integración con CodePush (opcional) {% #codepush-integration-optional %}

Si está implementando actualizaciones con [CodePush][1], consulte la [documentación de configuración de CodePush][2] para conocer los pasos de configuración adicionales.

## Envío de datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

El SDK de React Native ayuda a que los datos estén disponibles cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos se almacenan primero en lotes en el dispositivo local. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para que el SDK de React Native no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación se ejecuta en primer plano o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

**Nota**: Los datos en el disco se eliminan automáticamente cuando son demasiado antiguos para evitar que el SDK de React Native utilice demasiado espacio en disco.

[1]: https://docs.microsoft.com/en-us/appcenter/distribution/codepush/
[2]: /es/real_user_monitoring/application_monitoring/react_native/setup/codepush
