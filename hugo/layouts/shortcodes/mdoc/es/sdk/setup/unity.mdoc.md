<!--
This partial contains setup instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones de Unity con el SDK de Unity de Datadog.

El SDK de Unity admite [Real User Monitoring (RUM)][1], [Error Tracking][2] y [Product Analytics][11].

{% alert level="info" %}
Datadog admite el monitoreo de Unity para iOS, Android y WebGL para Unity LTS 2022+.
{% /alert %}

Datadog no admite implementaciones de escritorio (Windows, Mac o Linux) ni de consola desde Unity. Si tiene un juego o aplicación y desea utilizar Datadog RUM para monitorear su rendimiento, cree un ticket con el [soporte de Datadog][3].


## Configuración {% #setup %}
{% stepper level="h4" %}

{% step title="Instale el SDK" %}
1. Instale el [External Dependency Manager for Unity (EDM4U)][4]. Esto se puede hacer usando [Open UPM][5].

2. Agregue el paquete de Unity del SDK de Datadog desde su URL de Git en [https://github.com/DataDog/unity-package][6]. La URL del paquete es `https://github.com/DataDog/unity-package.git`.

3. (Solo Android) Configure su proyecto para usar [plantillas de Gradle][7] y habilite tanto {% ui %}Custom Main Template{% /ui %} como {% ui %}Custom Gradle Properties Template{% /ui %}.

4. (Solo Android) Si compila y recibe `Duplicate class` errores (comunes en Unity 2022.x), agregue el siguiente código al bloque `dependencies` de su `mainTemplate.gradle`:

```groovy
constraints {
     implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
         because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
     }
}
```

#### WebGL {% #webgl %}

1. Cree una plantilla de WebGL personalizada, siguiendo las instrucciones proporcionadas por [Unity][8], o utilizando la versión mínimamente modificada en el [repositorio de GitHub][9] de Datadog.

2. Si está utilizando su propia plantilla de WebGL, o ha agregado una nueva plantilla de WebGL, modifíquela para incluir el SDK de navegador de Datadog entregado por CDN.

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-logs.js"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-rum-slim.js"></script>
```
{% /step %}

{% step title="Configure los ajustes de Datadog en Unity" %}

Después de instalar el SDK de Datadog para Unity, debe configurar los ajustes de Datadog en la interfaz de usuario de Unity. Vaya a {% ui %}Project Settings{% /ui %} y haga clic en la sección {% ui %}Datadog{% /ui %} del lado izquierdo.

Los siguientes parámetros están disponibles:

| Parámetro | ¿Obligatorio? | Descripción |
| --------- | --------- | ----------- |
| {% ui %}Enable Datadog{% /ui %} | No | Indica si Datadog debe estar habilitado. Deshabilitar Datadog no provoca que ninguna de las API de Datadog falle, arroje excepciones o devuelva `null` de ninguna llamada. Solo evita que el SDK envíe cualquier información. |
| {% ui %}Output Symbol Files{% /ui %} | No | Esta opción permite generar archivos de símbolos para las funciones de simbolización y asignación de archivos y líneas de Datadog Error Tracking. |
| {% ui %}Perform Native Stack Mapping{% /ui %} | No | Convierte los rastros de pila de C# en rastros de pila nativos en compilaciones que no son de desarrollo. Esto permite el mapeo de archivos y líneas al código de C# si los archivos de símbolos se cargan en Datadog. Esto no es compatible si la opción Output Symbols está deshabilitada.
| {% ui %}Client Token{% /ui %} | Sí | El token de cliente creado para su aplicación en el sitio web de Datadog. |
| {% ui %}Env{% /ui %} | No | El nombre del entorno para su aplicación. El valor predeterminado es `"prod"`. |
| {% ui %}Service Name{% /ui %} | No | El nombre del servicio para su aplicación. Si no se establece, se configura automáticamente con el nombre del paquete o del bundle de su aplicación (por ejemplo: com.example.android). |
| {% ui %}Datadog Site{% /ui %} | Sí | El sitio al que envía sus datos. |
| {% ui %}Batch Size{% /ui %} | Sí | Establece el tamaño preferido de los datos por lotes cargados en Datadog. Este valor afecta el tamaño y la cantidad de solicitudes realizadas por el SDK (los lotes pequeños significan más solicitudes, pero cada solicitud se vuelve más pequeña en tamaño). |
| {% ui %}Upload Frequency{% /ui %} | Sí | Establece la frecuencia preferida de carga de datos a Datadog. |
| {% ui %}Batch Processing Level{% /ui %} | Sí | Define la cantidad máxima de lotes procesados secuencialmente sin demora dentro de un ciclo de lectura/carga. |
| {% ui %}Enable Crash Reporting{% /ui %} | No | Habilita los informes de fallos en el SDK de RUM. |
| {% ui %}Forward Unity Logs{% /ui %} | No | Si se deben reenviar al registrador predeterminado de Datadog los registros generados por las llamadas `Debug.Log` de Unity. |
| {% ui %}Remote Log Threshold{% /ui %} | Sí | El nivel en el que el registrador predeterminado reenvía los registros a Datadog. Los registros por debajo de este nivel no se envían. |
| {% ui %}Enable RUM{% /ui %} | No | Si se debe habilitar el envío de datos desde las API de Real User Monitoring de Datadog |
| {% ui %}Enable Automatic Scene Tracking{% /ui %} | No | Si Datadog debe realizar un seguimiento automático de las nuevas vistas interceptando la carga de `SceneManager` de Unity. |
| {% ui %}RUM Application ID{% /ui %} | Sí (si RUM está habilitado) | El ID de aplicación RUM creado para su aplicación en el sitio web de Datadog. |
| {% ui %}Session Sample Rate{% /ui %} | Sí | El porcentaje de sesiones que se enviarán a Datadog. Entre 0 y 100. |
| {% ui %}Trace Sample Rate{% /ui %} | Sí | El porcentaje de rastreos distribuidos que se enviarán a Datadog. Entre 0 y 100. |
| {% ui %}Trace Context Injection{% /ui %} | Sí | Si se debe inyectar el contexto de rastreo en las solicitudes de recursos {% ui %}All{% /ui %} o {% ui %}Only Sampled{% /ui %}. |
| {% ui %}Track Non-Fatal ANRs{% /ui %} | No | (Solo Android) Si se debe realizar un seguimiento de los errores ANR (la aplicación no responde) no fatales. La opción {% ui %}SDK Default{% /ui %} deshabilita la detección de ANR en Android 30+ porque generaría demasiado ruido sobre los ANR fatales. Sin embargo, en Android 29 y versiones anteriores, el informe de ANR no fatales está habilitado de forma predeterminada, ya que los ANR fatales no se pueden informar en esas versiones. |
| {% ui %}Track Non-Fatal App Hangs{% /ui %} | No | (Solo iOS) Si se debe realizar un seguimiento de los bloqueos de aplicación no fatales. Los bloqueos de la aplicación se detectan cuando la aplicación no responde durante una cierta cantidad de tiempo. El valor de "Threshold" proporcionado es el tiempo en segundos que la aplicación debe permanecer sin responder para que se considere un bloqueo de aplicación no fatal. |
| {% ui %}First Party Hosts{% /ui %} | No | Para habilitar el rastreo distribuido, debe especificar qué hosts se consideran "propios" y en cuáles se inyecta información de rastreo. |

Puede ajustar {% ui %}Session Sample Rate{% /ui %}, pero Datadog recomienda usar [filtros de retención][12] para controlar el volumen retenido.
{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del GDPR)" %}

Para cumplir con las políticas de privacidad y protección de datos, el SDK de Unity de Datadog requiere establecer un valor de consentimiento de seguimiento.

El ajuste `trackingConsent` puede ser uno de los siguientes valores:

  * `TrackingConsent.Pending`: El SDK de Unity comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK de Unity espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
  * `TrackingConsent.Granted`: El SDK de Unity comienza a recopilar los datos y los envía a Datadog.
  * `TrackingConsent.NotGranted`: El SDK de Unity no recopila ningún dato. No se envían registros a Datadog.

Antes de que Datadog envíe cualquier dato, confirme el `Tracking Consent` del usuario. Esto se establece en `TrackingConsent.Pending` durante la inicialización,
y debe establecerse en `TrackingConsent.Granted` antes de que Datadog envíe cualquier información.

```csharp
DatadogSdk.Instance.SetTrackingConsent(TrackingConsent.Granted);
```

{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

Seleccione {% ui %}Enable RUM{% /ui %} en la sección de Datadog de {% ui %}Project Settings{% /ui %} y establezca su {% ui %}RUM Application ID{% /ui %}. Consulte [Habilitar el módulo Datadog RUM][13] para conocer los siguientes pasos.

{% /step %}

{% /stepper %}

## Registro {% #logging %}

Puede interceptar y enviar registros desde el registrador de depuración predeterminado de Unity habilitando la opción y el umbral en la configuración de sus proyectos.

Datadog asigna los niveles de Unity a los siguientes niveles de registro de Datadog:

| LogType de Unity  | Nivel de registro de Datadog |
| -------------- | ----------------- |
| Log            |  Info             |
| Error          |  Error            |
| Assert         |  Critical         |
| Warning        |  Warn             |
| Exception      |  Critical         |

Puede acceder a este registrador predeterminado para agregar atributos o etiquetas a través de la propiedad `DatadogSdk.DefaultLogger`.

También puede crear registradores adicionales para un control más preciso de los umbrales, nombres de servicio, nombres de registrador o para proporcionar atributos adicionales.

```csharp
var logger = DatadogSdk.Instance.CreateLogger(new DatadogLoggingOptions()
{
    NetworkInfoEnabled = true,
    DatadogReportingThreshold = DdLogLevel.Debug,
});
logger.Info("Hello from Unity!");

logger.Debug("Hello with attributes", new()
{
    { "my_attribute", 122 },
    { "second_attribute", "with_value" },
    { "bool_attribute", true },
    {
        "nested_attribute", new Dictionary<string, object>()
        {
            { "internal_attribute", 1.234 },
        }
    },
});
```

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

RUM ayuda a garantizar la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos de RUM se almacenan primero en lotes en el dispositivo local.

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para ayudar a garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para ayudar a garantizar que el SDK no utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si son demasiado antiguos.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/unity/
[3]: /es/help/
[4]: https://github.com/googlesamples/unity-jar-resolver
[5]: https://openupm.com/packages/com.google.external-dependency-manager/
[6]: https://github.com/DataDog/unity-package
[7]: https://docs.unity3d.com/Manual/gradle-templates.html
[8]: https://docs.unity3d.com/2022.3/Documentation/Manual/webgl-templates.html
[9]: https://github.com/DataDog/dd-sdk-unity/tree/develop/samples/Datadog%20Sample/Assets/WebGLTemplates
[11]: /es/product_analytics/
[12]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /es/real_user_monitoring/setup/enable_rum/?platform=unity
