---
description: Configure los Feature Flags de Datadog para aplicaciones Java.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: Documentación
  text: APM y Distributed Tracing de Java
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guía
  text: Configure el enriquecimiento de trazas de APM para Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concepto
  text: Gráficos de Feature Flag
- link: /feature_flags/concepts/configuration_sources/
  tag: Concepto
  text: Fuentes de configuración del SDK del servidor
title: Feature Flags de Java
---
## Descripción general {#overview}

El proveedor de Datadog para Java implementa el estándar [OpenFeature](https://openfeature.dev/) y evalúa las flags localmente. La entrega Agentless es la opción predeterminada. El proveedor recibe la configuración de flags directamente de Datadog sin un Datadog Agent o `dd-java-agent`.

<a id="installation"></a>

## Primeros pasos {#getting-started}

Utilice Java 11 o posterior. Cree una flag booleana llamada `my-feature`. Habilite su canal de distribución **Server** y actívelo en el entorno de destino.

1. Agregue `com.datadoghq:dd-openfeature:1.69.0` a su aplicación. Incluye la dependencia del SDK de OpenFeature.

{{< tabs >}}
{{% tab "Gradle (Groovy)" %}}
{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation 'com.datadoghq:dd-openfeature:1.69.0'
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Gradle (Kotlin)" %}}
{{< code-block lang="kotlin" filename="build.gradle.kts" >}}
dependencies {
    implementation("com.datadoghq:dd-openfeature:1.69.0")
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Maven" %}}
{{< code-block lang="xml" filename="pom.xml" >}}
<dependency>
    <groupId>com.datadoghq</groupId>
    <artifactId>dd-openfeature</artifactId>
    <version>1.69.0</version>
</dependency>
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

2. Configure su [clave de API][7] de Datadog y el entorno de flags en el proceso de la aplicación:

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

Si su organización utiliza un [sitio][14] distinto a `datadoghq.com`, configure `DD_SITE`.

3. Registre el proveedor, espere la configuración y evalúe su flag:

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

public class App {
    public static void main(String[] args) throws Exception {
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new Provider());
        boolean enabled = api.getClient().getBooleanValue(
            "my-feature", false, new MutableContext("user-123"));
    }
}
{{< /code-block >}}

Reemplace `my-feature` por su clave de flag y `user-123` por un identificador de sujeto estable.

No es necesario habilitar Feature Flags ni establecer una fuente de configuración. Para una instalación de Agent existente, consulte [Migrar una configuración existente de Remote Configuration][11].

## Requisitos de compatibilidad {#compatibility-requirements}

- **Java 11 o posterior**
- **Proveedor de OpenFeature de Datadog** (`com.datadoghq:dd-openfeature`): Versión **1.69.0** o posterior
- **OpenFeature SDK**: Versión **1.23.0** o posterior, incluida con `dd-openfeature`

La entrega Agentless requiere una clave de API en el proceso de la aplicación y acceso HTTPS saliente a Datadog. Establezca `DD_ENV` en el entorno que contiene su configuración de flags. Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. `DD_SERVICE` y `DD_VERSION` son metadatos opcionales.

La configuración utiliza primero la configuración del agente de Java adjunto, luego las propiedades del sistema JVM `dd.` y, finalmente, las variables de entorno. Si administra las dependencias de OpenFeature por separado, use OpenFeature SDK 1.23.0 o posterior para que los hooks del proveedor se ejecuten dentro de un `MultiProvider`.

## Inicialice el proveedor de OpenFeature {#initialize-the-openfeature-provider}

Inicialice el proveedor de OpenFeature de Datadog en el código de inicio de su aplicación. El proveedor inicia la fuente de configuración seleccionada.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.exceptions.ProviderNotReadyError;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class App {
    private static final Logger logger = LoggerFactory.getLogger(App.class);
    private static Client client;

    public static void main(String[] args) throws Exception {
        // Initialize the Datadog provider
        logger.info("Initializing Datadog OpenFeature Provider...");
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();

        try {
            // Set provider and wait for initial configuration (recommended)
            api.setProviderAndWait(new Provider());
            client = api.getClient("my-app");
            logger.info("OpenFeature provider initialized successfully");
        } catch (ProviderNotReadyError e) {
            // Handle gracefully - app will use default flag values
            logger.warn("Provider not ready (configuration unavailable), continuing with defaults", e);
            client = api.getClient("my-app");
            logger.info("App will use default flag values until provider is ready");
        } catch (Exception e) {
            logger.error("Failed to initialize OpenFeature provider", e);
            throw e;
        }

        // Your application code here
    }
}
{{< /code-block >}}

Use `setProviderAndWait()` para bloquear la evaluación hasta que la fuente seleccionada proporcione la configuración inicial de flags. Esto carga los flags antes de que la aplicación comience a recibir tráfico. El tiempo de espera de inicialización predeterminado es de 30 segundos.

`ProviderNotReadyError` es una excepción del SDK de OpenFeature que se lanza cuando el proveedor agota el tiempo de espera durante la inicialización. Capturarla permite que la aplicación se inicie con valores de flag predeterminados si la entrega de configuración no está disponible. Si no se captura, la excepción se propaga y puede impedir el inicio de la aplicación. Maneje esto según sus requisitos de disponibilidad.

### Inicialización asíncrona{#asynchronous-initialization}

Para una inicialización no bloqueante, use `setProvider()` y escuche los eventos del proveedor:

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
Client client = api.getClient();

// Listen for provider state changes
client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flags ready!");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Provider configuration is stale");
});

// Set provider asynchronously
api.setProvider(new Provider());
{{< /code-block >}}

## Establezca el contexto de evaluación {#set-the-evaluation-context}

El contexto de evaluación define al sujeto (usuario, dispositivo, sesión) para la evaluación de flags. Determina qué variaciones de flag se devuelven según las reglas de segmentación.

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados; no son compatibles y pueden causar que los datos de exposición se descarten.</div>

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

// Create an evaluation context with a targeting key and attributes
EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

// Use the context for flag evaluations (see next section)
{{< /code-block >}}

El `targetingKey` (por ejemplo, `user-123`) es el identificador principal utilizado para evaluaciones consistentes de flags y despliegues basados en porcentajes. Por lo general, es un ID de usuario, ID de sesión o ID de dispositivo.

## Controle la telemetría de evaluación de flags y la participación en experimentos {#control-flag-evaluation-telemetry-and-experiment-participation}

La exclusión voluntaria de telemetría requiere la versión `1.68.0` o posterior de `dd-openfeature`. La exclusión voluntaria de Experimentation requiere la versión `1.69.0` o posterior de `dd-openfeature`. El ejemplo combinado requiere `1.69.0` o posterior. Ambos controles son independientes y están deshabilitados de forma predeterminada. Consulte [Flag Evaluation and Experimentation Opt-Out][24] para conocer el comportamiento compartido.

Establezca estas variables antes de construir el proveedor:

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

Inicialice el proveedor durante el inicio. Pase ambas preferencias en un contexto para cada evaluación:

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());

MutableContext context = new MutableContext("user-123")
    .add("dd_evaluation_telemetry_opt_out", true)
    .add("dd_experimentation_opt_out_at", "2026-10-30T12:00:00Z");
boolean enabled = api.getClient().getBooleanValue("new-checkout", false, context);
```

Reemplace la marca de tiempo del ejemplo con la preferencia almacenada del sujeto. Conserve la entrega de configuración existente y los requisitos del agente de Java para la configuración seleccionada.

Para la configuración programática, use `new Provider.Options().enableEvaluationTelemetryOptOutParameter(true)` y `.experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)`. Importe `ExperimentationOptOutMode` desde `com.datadog.openfeature`. Las opciones explícitas anulan la configuración de implementación. `DEFAULT` utiliza la configuración de implementación; `DISABLED` la anula.

Utilice `future_experiments_only` o `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY` para conservar las asignaciones activadas estrictamente antes de la marca de tiempo. Las marcas de tiempo de sujeto no válidas devuelven el valor predeterminado con `INVALID_CONTEXT` en cualquiera de los modos habilitados. Los metadatos de activación no válidos devuelven `PARSE_ERROR` para la flag afectada cuando un sujeto que ha optado por no participar utiliza el modo de solo experimentos futuros.

La exclusión voluntaria de telemetría suprime los nuevos eventos y recuentos de evaluación, las métricas de evaluación y las anotaciones automáticas de tramos de flags. Las exposiciones permanecen habilitadas para las asignaciones elegibles. No actualice el contexto global para solicitudes individuales. Para reanudar la telemetría, proporcione el valor Boolean `false` o elimine el atributo. Para permitir la experimentación de nuevo, elimine la marca de tiempo. Consulte [Configure server SDKs][25] para saber cómo se aplican los valores de contexto heredados.

## Evalúe marcadores {#evaluate-flags}

Evalúe los marcadores usando el cliente de OpenFeature. Se admiten todos los tipos de flag: Booleano, cadena, entero, doble y objeto.

{{< tabs >}}
{{% tab "Booleano" %}}
{{< code-block lang="java" >}}
// Simple Boolean evaluation
boolean enabled = client.getBooleanValue("checkout.new", false, context);

if (enabled) {
    // New checkout flow
} else {
    // Old checkout flow
}

// Get detailed evaluation result
import dev.openfeature.sdk.FlagEvaluationDetails;

FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

logger.info("Value: {}", details.getValue());
logger.info("Variant: {}", details.getVariant());
logger.info("Reason: {}", details.getReason());
{{< /code-block >}}
{{% /tab %}}

{{% tab "Cadena" %}}
{{< code-block lang="java" >}}
// Evaluate string flags (e.g., UI themes, API endpoints)
String theme = client.getStringValue("ui.theme", "light", context);

String apiEndpoint = client.getStringValue(
    "payment.api.endpoint",
    "https://api.example.com/v1",
    context
);
{{< /code-block >}}
{{% /tab %}}

{{% tab "Number" %}}
{{< code-block lang="java" >}}
// Integer flags (e.g., limits, quotas)
int maxRetries = client.getIntegerValue("retries.max", 3, context);

// Double flags (e.g., thresholds, rates)
double discountRate = client.getDoubleValue("pricing.discount.rate", 0.0, context);
{{< /code-block >}}
{{% /tab %}}

{{% tab "Object" %}}
{{< code-block lang="java" >}}
import dev.openfeature.sdk.Value;

// Evaluate object/JSON flags for complex configuration
Value config = client.getObjectValue("ui.config", new Value(), context);

// Access structured data
if (config.isStructure()) {
    Value timeout = config.asStructure().getValue("timeout");
    Value endpoint = config.asStructure().getValue("endpoint");
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## Manejo de errores {#error-handling}

El SDK de OpenFeature utiliza un patrón de valor predeterminado. Si la evaluación falla por cualquier motivo, se devuelve el valor predeterminado que usted proporcione.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ErrorCode;

// Check evaluation details for errors
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

if (details.getErrorCode() != null) {
    switch (details.getErrorCode()) {
        case FLAG_NOT_FOUND:
            logger.warn("Flag does not exist: {}", "checkout.new");
            break;
        case PROVIDER_NOT_READY:
            logger.warn("Provider not initialized yet");
            break;
        case TARGETING_KEY_MISSING:
            logger.warn("Evaluation context missing targeting key");
            break;
        case TYPE_MISMATCH:
            logger.error("Flag value type doesn't match requested type");
            break;
        default:
            logger.error("Evaluation error for flag: {}", "checkout.new", details.getErrorCode());
    }
}
{{< /code-block >}}

### Códigos de error comunes {#common-error-codes}

| Código de error | Descripción | Resolución |
|------------|-------------|------------|
| `PROVIDER_NOT_READY` | Configuración inicial no recibida | Espere a la inicialización del proveedor o utilice `setProviderAndWait()` |
| `FLAG_NOT_FOUND` | El flag no existe en la configuración | Verifique la clave del flag o cree el flag en la interfaz de usuario de Datadog |
| `TARGETING_KEY_MISSING` | No hay clave de segmentación en el contexto de evaluación | Proporcione una clave de segmentación al crear el contexto |
| `TYPE_MISMATCH` | El valor del flag no se puede convertir al tipo solicitado | Utilice el método de evaluación correcto para el tipo de flag |
| `INVALID_CONTEXT` | El contexto de evaluación es nulo | Proporcione un contexto de evaluación válido |

## Configuración avanzada {#advanced-configuration}

Utilice [Server SDK Configuration Sources][9] como referencia canónica para la selección de fuente y los ajustes operativos:

- [Configure la entrega Agentless][12], incluyendo el sondeo, el tiempo de espera de la solicitud y los ajustes del punto de conexión
- [Utilice un punto de conexión Agentless personalizado][10] para pruebas avanzadas, desarrollo local o un proxy gestionado por el operador
- [Usar la entrega mediante Agent][13] para recibir la configuración a través de Remote Configuration
- [Migre una configuración de Remote Configuration existente][11] y elimine el ajuste `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` obsoleto
- [Iniciar el Agent antes de la aplicación][18] cuando utilice la entrega mediante Agent

El proveedor independiente envía las exposiciones a experimentos y los eventos agregados de evaluación de flags directamente a Datadog. Esta ruta utiliza los ajustes `DD_API_KEY` y `DD_SITE` de la aplicación. Con `dd-java-agent` conectado, la entrega Agentless prefiere el proxy de eventos del Datadog Agent y puede recurrir a la entrega directa.

La métrica `feature_flag.evaluations` utiliza la configuración de OTLP independiente en la guía [Server-Side Flag Evaluation Metrics][8].

Para obtener más información sobre los gráficos disponibles, consulte [Feature Flag Graphs](/feature_flags/concepts/flag_graphs/).

### Recopile trazas con evaluaciones de flags {#collect-traces-with-flag-evaluations}

Utilice esta configuración opcional para inspeccionar los errores de solicitud y la latencia por variante de flag. Configure [Java APM tracing][22] y verifique que las trazas lleguen a Datadog. Utilice `dd-java-agent` 1.69.0 o posterior.

Habilite [APM trace enrichment][21] y cargue el agente de Java al iniciar la aplicación:

```bash
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

Evalúe las flags durante las solicitudes rastreadas. El SDK adjunta datos de evaluación de flags al tramo raíz de la traza activa. Mantenga la fuente de configuración de flags existente de la aplicación. El seguimiento y el enriquecimiento no requieren cambiarla.

La configuración mínima en [Introducción](#getting-started) sigue siendo suficiente para recibir y evaluar flags. Agregue el agente de Java al recopilar trazas o adjuntarles evaluaciones.

### Use la entrega mediante Agent {#use-agent-delivery}

Para recibir la configuración de flags a través de un Datadog Agent, use `dd-openfeature` y `dd-java-agent` versión 1.69.0 o posterior. Esta configuración requiere tanto el agente de Java en la JVM de la aplicación como un servicio de Datadog Agent independiente.

1. Configure el Agent 7.55 o posterior con una clave de API, su sitio de Datadog y Remote Configuration habilitada. Consulte [Usar la entrega mediante Agent][13].
2. Cargue `dd-java-agent` con la opción de JVM `-javaagent` y seleccione `remote_config`:

{{< code-block lang="bash" >}}
export DD_ENV='<YOUR_ENVIRONMENT>'
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config

java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
{{< /code-block >}}

Para obtener instrucciones de instalación del agente de Java, consulte [Agregar el SDK de Java a la JVM][20]. Si su entorno de ejecución controla el comando Java, configure `-javaagent` a través de `JAVA_TOOL_OPTIONS`.

3. Registre `com.datadog.openfeature.Provider` como se muestra en [Introducción](#getting-started).

Remote Configuration no recurre a la entrega Agentless. Para cambiar una instalación existente, siga [Migrar una configuración existente de Remote Configuration][11].

### Apagado de la aplicación {#application-shutdown}

Llame a `OpenFeatureAPI.getInstance().shutdown()` durante el apagado de la aplicación para detener el sondeo y vaciar los eventos pendientes. El proveedor también registra un gancho de apagado de la JVM cuando se ejecuta sin el agente de Java.

### Tiempo de espera de inicialización personalizado {#custom-initialization-timeout}

Configure cuánto tiempo espera el proveedor para la configuración inicial:

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import java.util.concurrent.TimeUnit;

Provider.Options options = new Provider.Options()
    .initTimeout(10, TimeUnit.SECONDS);

api.setProviderAndWait(new Provider(options));
{{< /code-block >}}

### Eventos de cambio de configuración {#configuration-change-events}

Escuche las actualizaciones de la fuente de configuración seleccionada:

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Flag configuration updated: {}", event.getMessage());
    // Optionally re-evaluate flags or trigger cache refresh
});
{{< /code-block >}}

Una vez que el proveedor está listo, emite `PROVIDER_CONFIGURATION_CHANGED` por cada nueva configuración de flags que recibe.

### Múltiples clientes {#multiple-clients}

Use clientes con nombre para organizar el contexto y las flags por dominio o equipo:

{{< code-block lang="java" >}}
// Named clients share the same provider instance but can have different contexts
Client checkoutClient = api.getClient("checkout");
Client analyticsClient = api.getClient("analytics");

// Each client can have its own evaluation context
EvaluationContext checkoutContext = new MutableContext("session-abc");
EvaluationContext analyticsContext = new MutableContext("user-123");

boolean newCheckout = checkoutClient.getBooleanValue(
    "checkout.ui.new", false, checkoutContext
);

boolean enhancedAnalytics = analyticsClient.getBooleanValue(
    "analytics.enhanced", false, analyticsContext
);
{{< /code-block >}}

La instancia `Provider` se comparte globalmente. Los nombres de los clientes son solo para fines organizativos y no crean instancias de proveedor separadas. Todos los clientes usan el mismo proveedor de Datadog subyacente y las mismas configuraciones de flags.

## Registre exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Use `com.datadog.openfeature.ExposureHook` para registrar exposiciones en sus propios registros, almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de flags con la misma decisión de exposición que el proveedor utiliza para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consulte [Registrar exposiciones de Feature Flags en su propio almacén de datos][19].

## Configure la telemetría de evaluación y las exposiciones {#configure-evaluation-telemetry-and-exposures}

Ambas opciones están habilitadas de forma predeterminada y se aplican solo al proveedor que usted configure.

| Opción del proveedor | Cuando se establece en `false` |
| --- | --- |
| `evaluationTelemetryEnabled` | El proveedor no envía eventos de evaluación de flags, no registra ninguna métrica de `feature_flag.evaluations` y no añade datos de evaluación de flags a los tramos de APM. |
| `exposuresEnabled` | Las evaluaciones a través del proveedor no se registran como exposiciones. El proveedor no envía exposiciones a Datadog y no reporta ninguna a `ExposureHook`. Estas evaluaciones no cuentan para la deduplicación de exposiciones de otros proveedores. |

Las dos opciones son independientes. Ninguna cambia los valores o la asignación de los flags. El proveedor los lee cuando se crea.

Configure las opciones en `Provider.Options`:

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI.getInstance().setProviderAndWait(new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));
```

Para el control de todo el proceso, utilice estas variables de entorno:

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` deja de enviar exposiciones a Datadog. A diferencia de configurar `exposuresEnabled` en `false`, sigue registrando exposiciones y `ExposureHook` aún las recibe.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` detiene solo los eventos de evaluación de flag.

### Registrar la exposición en una evaluación posterior {#record-the-exposure-at-a-later-evaluation}

Algunas aplicaciones asignan una variante antes de que el sujeto la experimente. Por ejemplo, una aplicación elige qué versión de una notificación enviar, y el sujeto ve esa versión cuando abre la notificación. Para registrar la exposición solo en la evaluación posterior, registre un segundo proveedor bajo su propio dominio de OpenFeature con ambas opciones configuradas en `false`. Mantenga el proveedor predeterminado para todas las demás evaluaciones:

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
api.setProviderAndWait("no-exposures", new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));

Client client = api.getClient();
Client noExposuresClient = api.getClient("no-exposures");

MutableContext user = new MutableContext("user-123");

// When sending the notification: the variant, with no exposure or evaluation telemetry.
String planned = noExposuresClient.getStringValue("digest-subject-line", "control", user);

// When the subject opens the notification: the same variant, and the exposure.
String seen = client.getStringValue("digest-subject-line", "control", user);
```

- Ambos proveedores utilizan la misma configuración de flag, por lo que para el mismo flag, clave de segmentación y atributos, devuelven la misma variante.
- Las evaluaciones a través del cliente `no-exposures` no marcan al sujeto como expuesto, por lo que la evaluación posterior a través del cliente predeterminado aún registra la exposición.
- Los resultados del experimento cuentan solo las exposiciones registradas. Si un sujeto experimenta una variante sin una evaluación a través del proveedor predeterminado, el sujeto no aparece en los resultados. Utilice el cliente `no-exposures` solo para las evaluaciones que ocurren antes de una evaluación que registra la exposición.
- Ambos proveedores comparten una configuración de flags en el proceso. El segundo proveedor no descarga la configuración nuevamente.
- Si configura `experimentationOptOutMode`, establezca el mismo valor en ambos proveedores.

## Mejores prácticas {#best-practices}

### Inicialice temprano {#initialize-early}
Inicialice el proveedor de OpenFeature lo antes posible en el ciclo de vida de su aplicación (por ejemplo, en `main()` o al iniciar la aplicación). Esto ayuda a asegurar que las flags estén listas antes de que se ejecute la lógica de negocio.

### Use valores predeterminados significativos {#use-meaningful-default-values}
Proporcione siempre valores predeterminados sensatos que mantengan un comportamiento seguro si la evaluación de la flag falla:

{{< code-block lang="java" >}}
// Good: Safe default that maintains current behavior
boolean useNewAlgorithm = client.getBooleanValue("algorithm.new", false, context);

// Good: Conservative default for limits
int rateLimit = client.getIntegerValue("rate.limit", 100, context);
{{< /code-block >}}

### Cree el contexto una vez {#create-context-once}
Cree el contexto de evaluación una vez por solicitud/usuario/sesión y reutilícelo para todas las evaluaciones de flags:

{{< code-block lang="java" >}}
// In a web filter or request handler
EvaluationContext userContext = new MutableContext(userId)
    .add("email", user.getEmail())
    .add("tier", user.getTier());

// Reuse context for all flags in this request
boolean featureA = client.getBooleanValue("feature.a", false, userContext);
boolean featureB = client.getBooleanValue("feature.b", false, userContext);
{{< /code-block >}}

Reconstruir el contexto de evaluación para cada evaluación de flag añade una sobrecarga innecesaria. Cree el contexto una vez al inicio del ciclo de vida de la solicitud, luego páselo a todas las evaluaciones de flags posteriores.

### Maneje los fallos de inicialización (opcional) {#handle-initialization-failures-optional}
Considere manejar los fallos de inicialización si su aplicación puede funcionar con valores de flag predeterminados:

{{< code-block lang="java" >}}
try {
    api.setProviderAndWait(new Provider());
} catch (ProviderNotReadyError e) {
    // Log error and continue with defaults
    logger.warn("Feature flags not ready, using defaults", e);
    // Application will use default values for all flags
}
{{< /code-block >}}

Si los marcadores son críticos para que su aplicación funcione, permita que la excepción se propague para evitar el inicio.

### Utilice claves de segmentación coherentes {#use-consistent-targeting-keys}
Utilice identificadores coherentes y estables como claves de segmentación:
- **Bueno**: ID de usuario, ID de sesión, ID de dispositivo
- **Evite**: Marcas de tiempo, valores aleatorios, ID que cambian con frecuencia

### Haga un seguimiento de la evaluación de flags {#monitor-flag-evaluation}
Utilice los resultados detallados de la evaluación para el registro y la depuración:

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("feature.critical", false, context);

logger.info("Flag: {} | Value: {} | Variant: {} | Reason: {}",
    "feature.critical",
    details.getValue(),
    details.getVariant(),
    details.getReason()
);
{{< /code-block >}}

## Eventos de evaluación y privacidad {#evaluation-events-and-privacy}

Utilice `dd-openfeature` y `dd-java-agent` 1.68.0 o posterior para el cálculo del hash de las claves de segmentación y la recopilación de contexto controlada por el entorno en los eventos de evaluación de flags de EVP. Estos eventos están habilitados de forma predeterminada. Configure `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` para deshabilitar solo esta ruta de evento. Consulte [Eventos de evaluación del lado del servidor y privacidad][23] para obtener información sobre los datos recopilados, el contexto en el que se puede optar por no participar y los requisitos de entrega.

## Pruebas {#testing}

Realice pruebas en un entorno de Datadog dedicado con `com.datadog.openfeature.Provider`, o utilice `InMemoryProvider` de OpenFeature para controlar los valores de los flags en las pruebas. El siguiente ejemplo utiliza `InMemoryProvider` para pruebas sin conexión. Se incluye en la dependencia del SDK de OpenFeature que viene con `dd-openfeature`.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.providers.memory.Flag;
import dev.openfeature.sdk.providers.memory.InMemoryProvider;
import java.util.Map;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class CheckoutFlagTest {
    private Client client;

    @BeforeEach
    void setUp() {
        Map<String, Flag<?>> flags = Map.of(
            "new-checkout-flow", Flag.<Boolean>builder()
                .variant("on", true)
                .variant("off", false)
                .defaultVariant("on")
                .build(),
            "ui-theme", Flag.<String>builder()
                .variant("dark", "dark")
                .variant("light", "light")
                .defaultVariant("light")
                .build()
        );

        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new InMemoryProvider(flags));
        client = api.getClient();
    }

    @AfterEach
    void tearDown() {
        OpenFeatureAPI.getInstance().shutdown();
    }

    @Test
    void newCheckoutEnabledByDefault() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false));
    }

    @Test
    void missingFlagReturnsDefault() {
        assertFalse(client.getBooleanValue("does-not-exist", false));
    }
}
{{< /code-block >}}

`OpenFeatureAPI.getInstance()` es un singleton. Llame siempre a `shutdown()` en `@AfterEach` (o equivalente); de lo contrario, el estado del proveedor se filtra entre las clases de prueba y provoca conjuntos de pruebas inestables.

En las pruebas de Spring Boot, registre el `InMemoryProvider` a través de un bean `@TestConfiguration` o en un gancho `@BeforeAll` en una clase `@SpringBootTest`: el singleton de la API de OpenFeature persiste durante toda la vida útil del contexto de Spring, por lo que la inicialización solo necesita ejecutarse una vez.

## Solución de problemas {#troubleshooting}

Siga la ruta de datos del indicador desde la **Plataforma de indicadores** a través de la fuente de configuración seleccionada hasta el **SDK de Java**. Agentless y Remote Configuration tienen requisitos diferentes. Verifique la fuente activa antes de solucionar problemas de conectividad.

### 1. Plataforma de indicadores: Verifique la configuración del indicador {#1-flagging-platform-verify-flag-configuration}

Antes de verificar la infraestructura, confirme que el indicador en sí esté configurado correctamente:

1. El Feature Flag está **habilitado** para el entorno de destino, no deshabilitado. Los Feature Flags están deshabilitados de forma predeterminada en cada entorno.
2. El Feature Flag apunta al **entorno correcto** (`DD_ENV`). Los Feature Flags no se dirigen a servicios específicos; se aplican a todos los servicios dentro del entorno habilitado.
3. Su valor `DD_ENV` aparece en [{{< ui >}}Feature Flag Environments{{< /ui >}}][5]. Si está ausente, el entorno aún no ha recibido tráfico de Feature Flags.

### 2. Verifique la fuente de configuración {#2-verify-the-configuration-source}

#### Entrega Agentless {#agentless-delivery}

1. Confirme que `dd-openfeature` sea de la versión 1.69.0 o posterior.
2. Confirme que `DD_FEATURE_FLAGS_ENABLED` no esté configurado o esté configurado en `true`.
3. Confirme que `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` esté configurado, o que la configuración de la fuente y la del proveedor heredado no estén establecidas.
4. Confirme que el código de la aplicación inicialice `com.datadog.openfeature.Provider`.
5. Confirme que el proceso de la aplicación tenga `DD_API_KEY` y el `DD_ENV` correcto. Si su organización utiliza un sitio distinto a `datadoghq.com`, confirme que `DD_SITE` esté configurado.
6. Confirme que la aplicación puede realizar solicitudes HTTPS salientes a Datadog.
7. Habilite el registro de depuración y verifique si hay mensajes de autenticación, tiempo de espera o configuración incorrecta.

#### Entrega mediante Agent {#agent-delivery}

1. Confirme que `dd-openfeature` y `dd-java-agent` sean de la versión 1.69.0 o posterior.
2. Confirme que la JVM cargue `dd-java-agent` con `-javaagent`.
3. Confirme que `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` esté configurado.
4. Confirme que `DD_FEATURE_FLAGS_ENABLED` no esté configurado o esté configurado en `true`.
5. Confirme que el Agent 7.55 o posterior se esté ejecutando y sea accesible. Consulte [APM Connection Errors][2].
6. Confirme que Remote Configuration está habilitado en el Agent. Consulte [Remote Configuration][1].
7. Confirme que el Agent tenga una clave de API válida y el `DD_SITE` correcto.
8. Ejecute `datadog-agent status` y revise la sección de Remote Configuration. Consulte [Agent Commands][6].

### 3. SDK: Verifique el estado del SDK de Java {#3-sdk-verify-java-sdk-state}

#### Habilite el registro de depuración {#enable-debug-logging}

Habilite el registro DEBUG para `com.datadog.openfeature` en la configuración de registro de su aplicación. Con la entrega Agentless, confirme que el sondeo de configuración comience después de la inicialización del proveedor. Establezca `DD_TRACE_DEBUG=true` para habilitar también los diagnósticos de evaluación.

Con `remote_config`, el proveedor requiere la conexión del agente de Java. Si la conexión no está disponible, las evaluaciones devuelven los valores predeterminados del llamador con `PROVIDER_NOT_READY`. El registro del proveedor por sí solo no confirma la entrega de la configuración. El proveedor no recurre a la entrega Agentless.

#### Hacer un seguimiento de los cambios de estado del proveedor {#monitor-provider-state-changes}

Agregue detectores de eventos al inicio de la aplicación para observar las transiciones del ciclo de vida del proveedor. Los detectores de eventos detectan cambios de conectividad después de la inicialización:

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flag provider is ready");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Feature flag provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Feature flag provider configuration is stale");
});

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Feature flag configuration updated");
});
{{< /code-block >}}

Un evento `PROVIDER_ERROR` o `PROVIDER_STALE` después de la operación normal indica una interrupción en la fuente de configuración seleccionada.

#### Proveedor no listo {#provider-not-ready}

`PROVIDER_NOT_READY` se devuelve cuando se intenta evaluar un Feature Flag antes de que el proveedor reciba su primera configuración de la fuente seleccionada.

Causas comunes:

- **Inicialización asíncrona**: se utilizó `setProvider()` en lugar de `setProviderAndWait()`. Las evaluaciones antes de que llegue la primera configuración devuelven `PROVIDER_NOT_READY`.
- **Tiempo de espera de inicialización**: `setProviderAndWait()` excedió el tiempo de espera (predeterminado 30 segundos) y lanzó `ProviderNotReadyError`, el cual fue capturado. La aplicación continúa evaluando Feature Flags mientras espera la primera configuración.

Si `PROVIDER_NOT_READY` persiste más allá de los intervalos de sondeo e inicialización, verifique la fuente seleccionada nuevamente.

#### Evaluaciones de Feature Flags de depuración {#debug-flag-evaluations}

Si los Feature Flags devuelven valores inesperados, utilice `getBooleanDetails()` en lugar de `getBooleanValue()`. La variante `Details` devuelve un objeto `FlagEvaluationDetails` que expone el estado interno del proveedor:

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("your.flag.key", false, context);

logger.info("Flag evaluation details: value={}, variant={}, reason={}, errorCode={}",
    details.getValue(),
    details.getVariant(),
    details.getReason(),
    details.getErrorCode());
{{< /code-block >}}

Revise `reason` y `errorCode` para entender por qué el proveedor devolvió un resultado determinado.

#### Errores de discrepancia de tipo {#type-mismatch-errors}

`TYPE_MISMATCH` se devuelve cuando el método de evaluación no coincide con el tipo configurado del Feature Flag. Utilice el método correcto para cada tipo de Feature Flag: `getBooleanValue()`, `getStringValue()`, `getIntegerValue()`, `getDoubleValue()`.

### 4. Plataforma de Feature Flags: Verifique que los datos aparezcan en Datadog {#4-flagging-platform-verify-data-appears-in-datadog}

<div class="alert alert-warning">Cuando no hay una ruta de telemetría compatible configurada, Java no exporta eventos de exposición o el <code>feature_flag.evaluations</code> métrica. Su ausencia no indica que la carga de la configuración o la evaluación local hayan fallado.</div>

#### Métricas de evaluación de Feature Flags {#flag-evaluation-metrics}

Los conteos de evaluación de flags aparecen en Datadog como una métrica de contador `feature_flag.evaluations` etiquetada con la clave de la flag, la variante del resultado y la razón de la evaluación. Consulte <a href="/feature_flags/guide/server_flag_evaluation_metrics/">Configuración de métricas de evaluación de flags del lado del servidor</a> para obtener la guía de configuración completa y los pasos de solución de problemas.

#### Exposiciones de experimentos {#experiment-exposures}

Cuando la ruta de configuración seleccionada admite exposiciones, las exposiciones aparecen solo para las flags asociadas con un experimento. Los marcadores estándar no generan eventos de exposición. Si faltan las exposiciones:

1. Verifique que el Feature Flag esté asociada con un experimento en la interfaz de usuario de Datadog.
2. Con la entrega Agentless independiente, verifique la clave de API de la aplicación, el sitio y la conectividad HTTPS saliente. Si utiliza el proxy de eventos del Agent, verifique la conectividad del Agent.
3. Si utiliza la entrega mediante el Agent, verifique que el Agent estuviera disponible cuando se inició la aplicación. Si no lo estaba, reinicie la aplicación. Consulte [Disponibilidad del Agent][18].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/remote_configuration/
[2]: /es/tracing/troubleshooting/connection_errors/
[3]: /es/agent/troubleshooting/site/
[5]: https://app.datadoghq.com/feature-flags/settings/environments
[6]: /es/agent/configuration/agent-commands/
[7]: /es/account_management/api-app-keys/#api-keys
[8]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[9]: /es/feature_flags/concepts/configuration_sources/
[10]: /es/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[11]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[12]: /es/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[13]: /es/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[14]: /es/getting_started/site/
[18]: /es/feature_flags/concepts/configuration_sources/#agent-availability
[19]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/
[20]: /es/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[21]: /es/feature_flags/guide/apm_trace_enrichment/
[22]: /es/tracing/trace_collection/dd_libraries/java/
[23]: /es/feature_flags/guide/server_evaluation_events/
[24]: /es/feature_flags/concepts/opt_out/
[25]: /es/feature_flags/concepts/opt_out/#configure-server-sdks