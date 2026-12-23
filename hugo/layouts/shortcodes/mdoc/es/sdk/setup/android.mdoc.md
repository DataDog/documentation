<!--
This partial contains setup instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones Android con el SDK de Android de Datadog.

El SDK de Android admite [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] y [Product Analytics][4]. Funciona con Android 6.0+ (nivel de API 23) y es compatible con el ecosistema de Android y los sistemas operativos basados en Android, incluidos Android TV, Android Automotive OS y Amazon Fire OS.

## Configuración {% #setup %}

**Elija su método de configuración:**

- **[Agentic Onboarding (en vista previa)][5]**: utilice agentes de codificación de IA (Cursor, Claude Code) para instrumentar automáticamente su aplicación con un solo prompt. El agente detecta la estructura de su proyecto y configura el SDK de RUM por usted.
- **Configuración manual** (a continuación): siga las instrucciones paso a paso para agregar y configurar el SDK manualmente.

### Configuración manual {% #manual-setup %}

{% stepper level="h4" %}

{% step title="Agregar las dependencias" %}
Declare [dd-sdk-android-rum][6] y el [plugin de Gradle][7] como dependencias en el **módulo de su aplicación**, en el archivo `build.gradle`.

```groovy
buildscript {
    dependencies {
        classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
    }
}
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin")
    //(...)
}
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-rum:x.x.x"
    //(...)
}

```
{% /step %}

{% step title="Inicializar el SDK" %}

En el fragmento de inicialización, establezca un nombre de entorno, un nombre de servicio y un número de versión. En los ejemplos a continuación, `APP_VARIANT_NAME` especifica la variante de la aplicación que genera los datos. Para obtener más información, consulte [Uso de etiquetas][8].

Agregue el ID de configuración remota de su aplicación RUM con `setRemoteConfigurationId()` para actualizar la configuración del SDK desde Datadog sin implementar una nueva versión de su aplicación. Para obtener más información, consulte [RUM Remote Configuration][9]. Consulte [otras opciones de configuración][10] para inicializar la biblioteca.

{% site-region region="us" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
            clientToken = "<CLIENT_TOKEN>",
            env = "<ENV_NAME>",
            variant = "<APP_VARIANT_NAME>"
        )
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.EU1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.EU1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US3)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US3)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US5)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US5)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US1_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US1_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US2_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US2_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP2)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP2)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.UK1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.UK1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

Las credenciales de inicialización requieren el nombre de variante de su aplicación y utilizan el valor de `BuildConfig.FLAVOR`. Con la variante, el SDK puede hacer coincidir los errores reportados desde su aplicación con los archivos de mapeo cargados por el plugin de Gradle. Si no tiene variantes, las credenciales utilizan una cadena vacía.

El plugin de Gradle carga automáticamente el archivo ProGuard `mapping.txt` apropiado en el momento de la compilación para que pueda ver las trazas de pila desofuscadas de los errores. Para obtener más información, consulte [Cargar símbolos de depuración][11].

Puede ajustar la tasa de muestreo de la sesión con `setSessionSampleRate`, pero Datadog recomienda usar [filtros de retención][13] para controlar el volumen retenido. Para obtener detalles, consulte [Gestionar sesiones][14].

{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD, el SDK requiere el valor del consentimiento de seguimiento al inicializarse.

El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `TrackingConsent.PENDING`: (Predeterminado) El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía al
 punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
- `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No puede enviar manualmente ningún registro, traza ni evento.

Para **actualizar el consentimiento de seguimiento** después de que se inicialice el SDK, llame a `Datadog.setTrackingConsent(<NEW CONSENT>)`. El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:

- `TrackingConsent.GRANTED`: El SDK envía todos los datos procesados por lotes actuales y los datos futuros directamente al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos procesados por lotes y no recopila ningún dato futuro.
{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

Para comenzar a enviar datos de RUM, consulte [Habilitar el módulo de Datadog RUM][12].
{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

El SDK de Android mantiene los datos disponibles cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos se almacenan primero en lotes en el dispositivo local.

Cada lote sigue la especificación de ingesta. Los lotes se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para evitar que el SDK utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si se vuelven demasiado antiguos.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/android
[3]: /es/session_replay/mobile/
[4]: /es/product_analytics/
[5]: /es/agentic_onboarding/?tab=realusermonitoring
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[7]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[8]: /es/getting_started/tagging/using_tags/#rum--session-replay
[9]: /es/real_user_monitoring/remote_configuration/
[10]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[11]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[12]: /es/real_user_monitoring/setup/enable_rum/?platform=android
[13]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
