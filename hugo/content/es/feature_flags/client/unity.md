---
description: Configure los Feature Flags de Datadog para aplicaciones de Unity.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /real_user_monitoring/application_monitoring/unity/
  tag: Documentación
  text: Unity Monitoring
- link: https://github.com/DataDog/dd-sdk-unity
  tag: Código fuente
  text: código fuente de dd-sdk-unity
title: Feature Flags de Unity
---
## Descripción general {#overview}

Esta página describe cómo instrumentar su aplicación Unity con el SDK de Feature Flags de Datadog. Los marcadores de Datadog proporcionan una forma unificada de controlar de forma remota la disponibilidad de funciones en su aplicación, experimentar de forma segura y ofrecer nuevas experiencias con confianza.

Esta guía explica cómo instalar y habilitar el SDK, crear y usar un `FlagsClient`, y configurar opciones avanzadas.

## Instalación {#installation}

Declare el SDK de Datadog para Unity como una dependencia en su proyecto. El SDK de Datadog para Unity incluye compatibilidad con los marcadores.

1. Instale el [External Dependency Manager for Unity (EDM4U)][1]. Esto se puede hacer usando [Open UPM][2].

2. Agregue el [paquete del SDK de Datadog para Unity][3] usando su URL de Git `https://github.com/DataDog/unity-package.git`.

3. (Solo Android) Configure su proyecto para usar [plantillas de Gradle][4] y habilite tanto {{< ui >}}Custom Main Template{{< /ui >}} como {{< ui >}}Custom Gradle Properties Template{{< /ui >}}.

4. (Solo Android) Si compila y recibe errores de `Duplicate class` (comunes en Unity 2022.x), agregue el siguiente código al bloque `dependencies` de su `mainTemplate.gradle`:

   ```groovy
   constraints {
        implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
            because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
        }
   }
   ```

## Inicializar el SDK {#initialize-the-sdk}

Inicialice Datadog lo antes posible en el ciclo de vida de su aplicación. Vaya a su {{< ui >}}Project Settings{{< /ui >}} y haga clic en la sección {{< ui >}}Datadog{{< /ui >}} para configurar su token de cliente, entorno y otros ajustes. Para crear un token de cliente, consulte [Client tokens][6].

Para obtener más información sobre cómo configurar el SDK de Unity, consulte [Unity Monitoring Setup][5].

## Habilitar marcadores {#enable-flags}

Después de inicializar Datadog, habilite `Flags` para adjuntarlo a la instancia actual del SDK de Datadog para Unity y prepararse para la creación del cliente y la evaluación de marcadores:

{{< code-block lang="csharp" >}}
using Datadog.Unity.Flags;

DdFlags.Enable();
{{< /code-block >}}

También puede pasar un objeto de configuración; consulte [Configuración avanzada](#advanced-configuration).

## Crear y recuperar un cliente {#create-and-retrieve-a-client}

Cree un cliente una vez, normalmente durante el inicio de la aplicación:

{{< code-block lang="csharp" >}}
var client = DdFlags.Instance.CreateClient();
{{< /code-block >}}

También puede crear varios clientes proporcionando el parámetro `name`:

{{< code-block lang="csharp" >}}
var checkoutClient = DdFlags.Instance.CreateClient("checkout");
{{< /code-block >}}

<div class="alert alert-info">Si ya existe un cliente con el nombre dado, se reutiliza la instancia existente.</div>

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina a quién o a qué se aplica la evaluación del marcador mediante un `FlagsEvaluationContext`. El contexto de evaluación incluye información del usuario o de la sesión utilizada para determinar qué variaciones de los marcadores deben devolverse. Llame a este método antes de evaluar los marcadores para ayudar a garantizar una segmentación adecuada.

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados; no son compatibles y pueden causar que los datos de exposición se descarten.</div>

{{< code-block lang="csharp" >}}
client.SetEvaluationContext(
    new FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: new Dictionary<string, object>
        {
            { "email", "user@example.com" },
            { "tier", "premium" },
        }
    ),
    onComplete: success =>
    {
        if (success)
        {
            // Flags are ready — begin evaluating
        }
        else
        {
            // Fetch failed — evaluations return default values
        }
    }
);
{{< /code-block >}}

Este método obtiene las asignaciones de los marcadores del servidor de forma asíncrona en segundo plano. La operación no es bloqueante y es segura para subprocesos. Las actualizaciones de los marcadores están disponibles para evaluaciones posteriores una vez que se completa la operación en segundo plano.

## Evalúe marcadores {#evaluate-flags}

Después de crear el `FlagsClient` y establecer su contexto de evaluación, puede comenzar a leer los valores de los marcadores en toda su app. La evaluación de marcadores es _local e instantánea_: el SDK utiliza datos almacenados en caché localmente, por lo que no se producen solicitudes de red al evaluar marcadores. Esto hace que las evaluaciones sean seguras para realizarse en el hilo principal.

Cada marcador se identifica mediante una _clave_ (una cadena única) y se puede evaluar con un _getter tipado_ que devuelve un valor del tipo esperado. Si el marcador no existe o no se puede evaluar, el SDK devuelve el valor predeterminado proporcionado.

### Marcadores booleanos {#boolean-flags}

Utilice `GetBooleanValue(key, defaultValue)` para marcadores que representen condiciones de encendido/apagado o verdadero/falso. Por ejemplo:

{{< code-block lang="csharp" >}}
var isNewCheckoutEnabled = client.GetBooleanValue("checkout.new", false);

if (isNewCheckoutEnabled)
{
    ShowNewCheckoutFlow();
}
else
{
    ShowLegacyCheckout();
}
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `GetStringValue(key, defaultValue)` para marcadores que seleccionen entre múltiples variantes o cadenas de configuración. Por ejemplo:

{{< code-block lang="csharp" >}}
var theme = client.GetStringValue("ui.theme", "light");

switch (theme)
{
    case "light": SetLightTheme(); break;
    case "dark":  SetDarkTheme();  break;
    default:      SetLightTheme(); break;
}
{{< /code-block >}}

### Marcadores de tipo entero y doble{#integer-and-double-flags}

Para marcadores numéricos, utilice `GetIntegerValue(key, defaultValue)` o `GetDoubleValue(key, defaultValue)`. Estos son apropiados cuando una funcionalidad depende de un parámetro numérico como un límite, porcentaje o multiplicador:

{{< code-block lang="csharp" >}}
var maxItems = client.GetIntegerValue("cart.items.max", 20);

var priceMultiplier = client.GetDoubleValue("pricing.multiplier", 1.0);
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Para datos estructurados o similares a JSON, utilice `GetObjectValue(key, defaultValue)`. Este método devuelve un `object`, que puede convertirse al tipo adecuado. Los marcadores de objeto son útiles para escenarios de Remote Configuration donde se deben proporcionar múltiples propiedades juntas. Por ejemplo:

{{< code-block lang="csharp" >}}
var config = client.GetObjectValue(
    "ui.config",
    new Dictionary<string, object>
    {
        { "color", "#00A3FF" },
        { "fontSize", 14 },
    }
);

if (config is Dictionary<string, object> configDict)
{
    var color = configDict["color"] as string;
    var fontSize = (int)configDict["fontSize"];
}
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite algo más que el valor del marcador, utilice los métodos `Get<Type>Details`. Estos métodos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

* `GetBooleanDetails(key, defaultValue)` -> `FlagDetails<bool>`
* `GetStringDetails(key, defaultValue)` -> `FlagDetails<string>`
* `GetIntegerDetails(key, defaultValue)` -> `FlagDetails<int>`
* `GetDoubleDetails(key, defaultValue)` -> `FlagDetails<double>`
* `GetDetails<T>(key, defaultValue)` -> `FlagDetails<T>` para resultados de tipo objeto o de detalles personalizados

Por ejemplo:

{{< code-block lang="csharp" >}}
var details = client.GetStringDetails("paywall.layout", "control");

Debug.Log($"Value: {details.Value}");           // Evaluated value (for example: "A", "B", or "control")
Debug.Log($"Variant: {details.Variant}");       // Variant name, if applicable
Debug.Log($"Reason: {details.Reason}");         // Why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
Debug.Log($"Error: {details.Error?.ToString()}"); // The error that occurred during evaluation, if any
{{< /code-block >}}

Los detalles del marcador pueden ayudarle a depurar el comportamiento de evaluación y a entender por qué un usuario recibió un valor determinado.

## Configuración avanzada {#advanced-configuration}

La API `DdFlags.Enable()` acepta una configuración opcional con las opciones enumeradas a continuación.

{{< code-block lang="csharp" >}}
DdFlags.Enable(new FlagsConfiguration(
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushIntervalSeconds: 10.0f
));
{{< /code-block >}}

`trackExposures`
: Cuando `true` (predeterminado), el SDK registra automáticamente un _evento de exposición_ cuando se evalúa un marcador. Estos eventos contienen metadatos sobre qué marcador se accedió, qué variante se entregó y bajo qué contexto. Se envían a Datadog para que el usuario pueda analizar posteriormente la adopción de funciones. Establezca en `false` para deshabilitar el seguimiento de exposición.

`trackEvaluations`
: Cuando `true` (predeterminado), el SDK hace un seguimiento de las evaluaciones de los marcadores y envía telemetría de evaluación agregada a Datadog. Esto permite analizar los patrones de uso y el rendimiento de los marcadores. Establezca en `false` para deshabilitar el seguimiento de las evaluaciones.

`evaluationFlushIntervalSeconds`
: El intervalo en segundos en el que se envían eventos de evaluación por lotes a Datadog. Los valores aceptados están entre `1` y `60`. El valor predeterminado es `10.0` segundos.

`customFlagsEndpoint`
: Configura una URL de servidor personalizada para recuperar las asignaciones de marcadores.

`customExposureEndpoint`
: Configura una URL de servidor personalizada para enviar datos de exposición de marcadores.

`customEvaluationEndpoint`
: Configura una URL de servidor personalizada para enviar telemetría de evaluación de marcadores.

## Pruebas {#testing}

Puede realizar pruebas en un entorno de prueba dedicado de Datadog con el `IFlagsClient` real, o aislar la lógica del juego detrás de una pequeña interfaz de aplicación y sustituir una implementación falsa en las pruebas unitarias. Esta sección muestra el enfoque basado en una implementación simulada, que mantiene las pruebas aisladas y sin conexión.

{{< code-block lang="csharp" >}}
public interface ICheckoutFlags
{
    bool NewCheckoutEnabled();
}

public sealed class DatadogCheckoutFlags : ICheckoutFlags
{
    private readonly IFlagsClient client;

    public DatadogCheckoutFlags(IFlagsClient client)
    {
        this.client = client;
    }

    public bool NewCheckoutEnabled()
    {
        return client.GetBooleanValue("new-checkout-flow", false);
    }
}

public sealed class TestCheckoutFlags : ICheckoutFlags
{
    public bool NewCheckoutEnabled()
    {
        return true;
    }
}

[Test]
public void FakeFlagValueCanDriveGameLogic()
{
    ICheckoutFlags flags = new TestCheckoutFlags();

    Assert.IsTrue(flags.NewCheckoutEnabled());
}
{{< /code-block >}}

Mantenga las llamadas a `DdFlags.Instance.CreateClient()` en el límite de su aplicación. Esto permite que las pruebas reemplacen los valores de los marcadores sin inicializar el SDK de Datadog para Unity.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/googlesamples/unity-jar-resolver
[2]: https://openupm.com/packages/com.google.external-dependency-manager/
[3]: https://github.com/DataDog/unity-package
[4]: https://docs.unity3d.com/Manual/gradle-templates.html
[5]: /es/real_user_monitoring/setup/install/?platform=unity
[6]: /es/account_management/api-app-keys/#client-tokens