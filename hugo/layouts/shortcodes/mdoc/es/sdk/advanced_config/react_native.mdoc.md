<!--
This partial contains advanced configuration instructions for the React Native SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK, siga las [instrucciones de configuración en la aplicación][1] o consulte la [documentación de configuración de React Native RUM][2].

## Pruebas con Jest {% #jest-testing %}

Probar aplicaciones que usan `'@datadog/mobile-react-native'` podría requerir completar pasos adicionales, ya que Native Modules no existen en los entornos de prueba.

Datadog proporciona mocks para el paquete `'@datadog/mobile-react-native'`. Para usarlos con [Jest][3], agregue lo siguiente en su archivo de configuración de Jest:

```javascript
jest.mock('@datadog/mobile-react-native', () => {
  return require('@datadog/mobile-react-native/jest')
});
```

El seguimiento automatizado de interacciones, errores y recursos se deshabilita en sus pruebas si inicializa el SDK con el componente `DatadogProvider`.

Todos los métodos del SDK son simulados por `jest.fn()`, por lo que puede verificar que se llamó a un método del SDK de Datadog:

```javascript
import { DdLogs } from '@datadog/mobile-react-native';

describe('App', () => {
    it('calls DdLogs.debug on mount', () => {
        renderer.create(<App />);
        expect(DdLogs.debug).toHaveBeenCalledWith('app started');
    });
});
```

Si utiliza un ejecutor de pruebas distinto a Jest, debe crear los mocks para su ejecutor de pruebas.

## Parámetros de inicialización {% #initialization-parameters %}

Puede especificar los siguientes parámetros en su configuración al inicializar el SDK:

### Configuración principal {% #core-configuration %}

`clientToken`
: Obligatorio  
**Tipo**: Cadena  
Un [token de cliente de Datadog][4].

`env`
: Obligatorio  
**Tipo**: Cadena  
El entorno de la aplicación, por ejemplo: prod, pre-prod y staging. Sigue los [requisitos de sintaxis de etiquetas][5].

`rumConfiguration`
: Opcional  
**Tipo**: `RumConfiguration`  
La configuración de Datadog RUM. RUM está **deshabilitado de forma predeterminada**. Consulte [Configuración de RUM][21].

`logsConfiguration`
: Opcional  
**Predeterminado**: `undefined`  
**Tipo**: `LogsConfiguration`  
La configuración de Datadog Logs. Logs está **deshabilitado de forma predeterminada**: use una configuración vacía `{}` para habilitarlo. Consulte [Configuración de Logs][22].

`traceConfiguration`
: Opcional  
**Tipo**: `TraceConfiguration`  
La configuración de Trace de Datadog. Trace está **deshabilitado de forma predeterminada**: use una configuración vacía `{}` para habilitarlo. Consulte [Configuración de Trace][23].

`site`
: Opcional  
**Tipo**: Cadena  
**Predeterminado**: `US1`  
[El parámetro del sitio de Datadog de su organización][6].

`service`
: Opcional  
**Tipo**: Cadena  
El nombre del servicio para su aplicación. Sigue los [requisitos de sintaxis de etiquetas][5].

`verbosity`
: Opcional  
**Tipo**: SdkVerbosity  
**Predeterminado**: `undefined`  
Nivel de detalle para el registro interno del SDK. Establezca en `SdkVerbosity.DEBUG` para depurar su implementación del SDK.

`version`
: Opcional  
**Tipo**: Cadena  
La versión de la aplicación. Por ejemplo: 1.2.3, 6c44da20 y 2020.02.13. Sigue los [requisitos de sintaxis de etiquetas][5].

`versionSuffix`
: Opcional  
**Tipo**: Cadena  
Agregue un sufijo a la versión reportada de la aplicación. Los caracteres aceptados son alfanuméricos y `_`, `-`, `:`, `.`, `/`. Otros caracteres especiales se convierten en guiones bajos. Se agrega automáticamente un guion (`-`) entre la versión y el sufijo. Sigue los [requisitos de sintaxis de etiquetas][5].

`proxyConfig`
: Opcional  
**Tipo**: ProxyConfiguration  
[Configuración de proxy][9] opcional.

`uploadFrequency`
: Opcional  
**Tipo**: UploadFrequency  
**Predeterminado**: `UploadFrequency.AVERAGE`  
Establece la frecuencia preferida para cargar lotes de datos.

`batchSize`
: Opcional  
**Tipo**: BatchSize  
**Predeterminado**: `BatchSize.MEDIUM`  
Define la política del SDK de Datadog al agrupar datos antes de cargarlos en los servidores de Datadog. Los lotes más pequeños significan más solicitudes de red, aunque de menor tamaño, mientras que los lotes más grandes significan menos solicitudes de red, pero de mayor tamaño.

### Configuración de RUM {% #rum-configuration-react-native %}

`applicationId`
: **Obligatorio**  
**Tipo**: Cadena  
El ID de la aplicación RUM.

`trackInteractions`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`   
Habilita la recopilación automática de acciones del usuario.

`trackResources`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`   
Habilita la recopilación de eventos de recursos.

`trackErrors`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`   
Habilita la recopilación de bloqueos de React Native.

`trackFrustrations`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`   
Habilita la [recopilación automática de frustraciones de los usuarios][7]. Solo se admiten toques de error. Implica `trackInteractions: true`.

`sessionSampleRate`
: Opcional  
**Tipo**: Número  
**Predeterminado**: `100`  
El porcentaje de sesiones a rastrear: `100` para todas, `0` para ninguna. Solo las sesiones rastreadas envían eventos de RUM. Para obtener más información, consulte [Administración de sesiones][28].

`resourceTraceSampleRate`
: Opcional  
**Tipo**: Número  
**Predeterminado**: `100`  
El porcentaje de solicitudes a trazar: `100` para todas, `0` para ninguna. Para obtener más información, consulte [Conectar RUM y trazas][8].

`nativeCrashReportEnabled`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`   
Habilita la generación de informes sobre fallos en plataformas nativas (iOS, Android).

`nativeLongTaskThresholdMs`
: Opcional  
**Tipo**: Número | false  
**Predeterminado**: `200`  
El umbral, en milisegundos, para reportar tareas largas nativas. Establecerlo en `0` o `false` deshabilita el reporte de tareas largas nativas. Los valores inferiores a `100` se aumentan a `100`. Los valores superiores a `5000` se reducen a `5000`.

`nativeViewTracking`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`  
Habilita el seguimiento de vistas nativas. Establezca en `true` si utiliza un sistema de navegación personalizado que depende de vistas nativas.

`nativeInteractionTracking`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`  
Habilita el seguimiento de interacciones nativas. Establezca en `true` si desea realizar el seguimiento de interacciones en pantallas nativas.

`firstPartyHosts`
: Opcional  
**Tipo**: Lista  
**Predeterminado**: `[]`  
Lista de los hosts de sus backends para habilitar el rastreo. Para obtener más información, consulte [Conectar RUM y trazas][8].

`telemetrySampleRate`
: Opcional  
**Tipo**: Número  
**Predeterminado**: `20`  
Los datos de telemetría (como errores y registros de depuración) sobre la ejecución del SDK se envían a Datadog para detectar y resolver posibles problemas. Establezca esta opción en `0` para desactivar la recopilación de telemetría.

`longTaskThresholdMs`
: Opcional  
**Tipo**: Número | false  
**Predeterminado**: `0`  
El umbral, en milisegundos, para reportar tareas largas de JavaScript. Establecerlo en `0` o `false` deshabilita el reporte de tareas largas de JavaScript. Los valores inferiores a `100` se aumentan a `100`. Los valores superiores a `5000` se reducen a `5000`.

`vitalsUpdateFrequency`
: Opcional  
**Tipo**: VitalsUpdateFrequency  
**Predeterminado**: `VitalsUpdateFrequency.AVERAGE`  
Establece la frecuencia preferida para recopilar métricas vitales móviles.

`trackBackgroundEvents`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`  
Habilita el seguimiento de eventos RUM cuando no hay ninguna vista RUM activa. De forma predeterminada, los eventos en segundo plano no se rastrean. Habilitar esta función podría aumentar la cantidad de sesiones rastreadas y afectar su facturación.

`useAccessibilityLabel`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Determina si las etiquetas de accesibilidad se utilizan para nombrar acciones de RUM (el valor predeterminado es true).

`trackNonFatalAnrs`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true` en Android 29 e inferiores, `false` en Android 30+.  
Habilita el seguimiento de ANR no fatales en Android. De forma predeterminada, el reporte de ANR no fatales en Android 30+ está deshabilitado porque generaría demasiado ruido en comparación con los ANR fatales. Sin embargo, en Android 29 y versiones anteriores, el reporte de ANR no fatales está habilitado de forma predeterminada, ya que los ANR fatales no se pueden reportar en esas versiones.

`trackWatchdogTerminations`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`  
Determina si el SDK debe realizar el seguimiento de la finalización de la aplicación por parte del watchdog en iOS.

`trackMemoryWarnings`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Habilita el seguimiento de advertencias de memoria como eventos RUM en iOS. Cuando está habilitado, el SDK registra automáticamente un evento RUM cada vez que la aplicación recibe una advertencia de memoria del sistema operativo.

`appHangThreshold`
: Opcional  
**Tipo**: Número  
**Predeterminado**: `undefined`  
El umbral de bloqueo de la aplicación en segundos para bloqueos de aplicación no fatales en iOS. Los bloqueos de la aplicación son un tipo de error específico de iOS que ocurre cuando la aplicación no responde durante demasiado tiempo. De forma predeterminada, el reporte de bloqueos de la aplicación está deshabilitado, pero puede habilitarlo y establecer su propio umbral mediante este parámetro para monitorear los bloqueos de la aplicación que duren más de un tiempo determinado. Establezca el parámetro `appHangThreshold` en la duración mínima a partir de la cual desea que se reporten los bloqueos de la aplicación. Por ejemplo, ingrese 0.25 para reportar bloqueos que duren al menos 250 ms. Consulte [Configurar el umbral de bloqueo de la aplicación][20] para obtener más orientación sobre qué valor establecer.

`initialResourceThreshold`
: Opcional  
**Tipo**: Número  
**Predeterminado**: `0.1` (segundos)  
El período posterior al inicio de una vista durante el cual se debe considerar un recurso al calcular el tiempo hasta la estabilización de la red (TNS). El TNS se calcula utilizando todos los recursos que comienzan dentro del umbral especificado, en segundos.

`errorEventMapper`
: Opcional  
**Tipo**: `ErrorEventMapper`   
**Predeterminado**: `null`  
Función personalizada para modificar los atributos de un evento de error de RUM antes de que se envíe a Datadog.

`actionEventMapper`
: Opcional  
**Tipo**: `ActionEventMapper`   
**Predeterminado**: `null`  
Función personalizada para modificar los atributos de un evento de acción de RUM antes de que se envíe a Datadog.

`resourceEventMapper`
: Opcional  
**Tipo**: `ResourceEventMapper`   
**Predeterminado**: `null`  
Función personalizada para modificar los atributos de un evento de recurso de RUM antes de que se envíe a Datadog.

`customEndpoint`
: Opcional  
**Tipo**: Cadena  
**Predeterminado**: `undefined`  
Establece un servidor personalizado de destino para RUM.

### Configuración de registros {% #logs-configuration %}

`bundleLogsWithRum`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Habilita la correlación de RUM con registros (el valor predeterminado es true).

`bundleLogsWithTraces`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Habilita la correlación de trazas con los registros.

`logEventMapper`
: Opcional  
**Tipo**: `LogEventMapper`   
**Predeterminado**: `null`  
Función personalizada para modificar los atributos de un evento de registro antes de que se envíe a Datadog.

`customEndpoint`
: Opcional  
**Tipo**: Cadena  
**Predeterminado**: `undefined`  
Establece un servidor personalizado de destino para los registros.

### Configuración de trazas {% #trace-configuration %}

`customEndpoint`
: Opcional  
**Tipo**: Cadena  
**Predeterminado**: `undefined`  
Establece un servidor personalizado de destino para las trazas.

## Instrumentación manual {% #manual-instrumentation %}

Si la instrumentación automática no se ajusta a sus necesidades, puede enviar registros y spans manualmente. Para realizar el seguimiento manual de vistas, acciones, errores y recursos, consulte las páginas [Seguimiento de la navegación][26], [Seguimiento de las interacciones del usuario][27], [Seguimiento de errores][29] y [Seguimiento de solicitudes de red][24].

### Enviar registros {% #send-logs %}

Cuando instrumenta su código para enviar registros, este puede incluir detalles de depuración (debug), información (info), advertencia (warn) o error:

```javascript
DdLogs.debug('Lorem ipsum dolor sit amet…', {});
DdLogs.info('Lorem ipsum dolor sit amet…', {});
DdLogs.warn('Lorem ipsum dolor sit amet…', {});
DdLogs.error('Lorem ipsum dolor sit amet…', {});
```

### Enviar spans manualmente {% #manually-send-spans %}

Puede enviar spans manualmente:

```javascript
const spanId = await DdTrace.startSpan('foo', { custom: 42 }, Date.now());
//...
DdTrace.finishSpan(spanId, { custom: 21 }, Date.now());
```

## Inicialización asíncrona {% #initializing-asynchronously %}

Si su aplicación incluye muchas animaciones al iniciar, ejecutar código durante estas animaciones podría retrasarlas en algunos dispositivos. Para retrasar la ejecución del SDK de Datadog React Native para RUM hasta después de que todas las animaciones actuales hayan comenzado, establezca `initializationMode` en `InitializationMode.ASYNC` en su configuración:

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    InitializationMode,
    RumConfiguration
} from '@datadog/mobile-react-native';

const datadogConfiguration = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    initializationMode: InitializationMode.ASYNC,
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>'
    }
);

export default function App() {
    return (
        <DatadogProvider configuration={datadogConfiguration}>
            <Navigation />
        </DatadogProvider>
    );
}
```

Al inicializar el SDK de forma asíncrona, el SDK utiliza [requestIdleCallback][16] de React Native para ejecutar el código de inicialización después de que todas las animaciones y la renderización de la interfaz de usuario se hayan estabilizado.

Si `requestIdleCallback` no está disponible, el SDK utiliza [InteractionManager.runAfterInteractions][17] de React Native para retrasar su inicialización.

Todas las interacciones con el SDK de RUM (seguimiento de vistas, acciones, rastreo de recursos, etcétera) se siguen registrando y manteniendo en una cola con un límite de 100 eventos.

Los registros no se guardan y llamar a un método `DdLogs` antes de la inicialización efectiva podría interrumpir el registro.

Si experimenta algún problema al configurar la inicialización asíncrona de Datadog, consulte la [aplicación de ejemplo][18].

## Retrasar la inicialización {% #delaying-the-initialization %}

Puede haber situaciones en las que desee esperar antes de inicializar el SDK. Por ejemplo, cuando desee usar una configuración diferente según el rol del usuario u obtener la configuración de uno de sus servidores.

En ese caso, puede instrumentar automáticamente su aplicación desde el inicio (recopilar automáticamente las interacciones del usuario, los recursos XHR y los errores) y registrar hasta 100 eventos de RUM y de tramos antes de inicializar el SDK.

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType
} from '@datadog/mobile-react-native';

const datadogAutoInstrumentation = {
    rumConfiguration: {
        resourceTraceSampleRate: 100,
        trackErrors: true,
        trackInteractions: true,
        trackResources: true,
        firstPartyHosts: [
            {
                match: 'example.com',
                propagatorTypes: [
                    PropagatorType.DATADOG,
                    PropagatorType.TRACECONTEXT
                ]
            }
        ],
    }
};

const initializeApp = async () => {
    const configuration = await fetchDatadogConfiguration(); // Fetches the configuration from one of your servers
    await DatadogProvider.initialize(configuration);
};

export default function App() {
    useEffect(() => initializeApp(), []);

    return (
        <DatadogProvider configuration={datadogAutoInstrumentation}>
            <Navigation />
        </DatadogProvider>
    );
}
```

Donde su configuración tiene las siguientes claves:

```js
import { ProxyConfiguration, SdkVerbosity, TrackingConsent } from '@datadog/mobile-react-native';

const configuration = {
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENVIRONMENT_NAME>',
    service: 'com.myapp', // Optional: set the reported service name. Default = package name / bundleIdentifier of your Android / iOS app respectively
    version: '1.0.0', // Optional: see overriding the reported version in the documentation. Default = VersionName / Version of your Android / iOS app respectively
    versionSuffix: 'codepush.v3', // Optional: see overriding the reported version in the documentation. Default = undefined
    trackingConsent: TrackingConsent.GRANTED, // Optional: disable collection if user has not granted consent for tracking. Default = TrackingConsent.GRANTED
    verbosity: SdkVerbosity.WARN, // Optional: let the SDK print internal logs (above or equal to the provided level). Default = undefined (no logs)
    proxyConfiguration: new ProxyConfiguration() // Optional: send requests through a proxy. Default = undefined,
    site: 'US1', // Optional: specify Datadog site. Default = 'US1'
    rumConfiguration: {
        applicationId: '<RUM_APPLICATION_ID>',
        sessionSampleRate: 80, // Optional: sample RUM sessions (here, 80% of session will be sent to Datadog). Default = 100%
        nativeViewTracking: true, // Optional: enables tracking of native views. Default = false
        nativeCrashReportEnabled: true, // Optional: enable native crash reports. Default = false
    }
};
```

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar atributos globales, rastrear usuarios y cuentas, o modificar y descartar eventos, consulta [Enriquecer datos de RUM][30].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /es/real_user_monitoring/setup/install/?platform=react_native
[3]: https://jestjs.io/
[4]: /es/account_management/api-app-keys/#client-tokens
[5]: /es/getting_started/tagging/#define-tags
[6]: /es/getting_started/site/
[7]: /es/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[8]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=react_native
[9]: /es/real_user_monitoring/guide/proxy-mobile-rum-data/
[16]: https://reactnative.dev/docs/global-requestIdleCallback
[17]: https://reactnative.dev/docs/interactionmanager#runafterinteractions
[18]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation-async
[20]: /es/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting
[21]: #rum-configuration-react-native
[22]: #logs-configuration
[23]: #trace-configuration
[24]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
[26]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[27]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[28]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[29]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[30]: /es/real_user_monitoring/enrich_rum_data/
