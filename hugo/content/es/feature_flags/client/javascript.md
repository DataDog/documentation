---
description: Configure los Feature Flags de Datadog para aplicaciones JavaScript de
  navegador.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: https://openfeature.dev/docs/reference/sdks/client/web/
  tag: OpenFeature
  text: SDK web de OpenFeature
- link: /real_user_monitoring/application_monitoring/browser/
  tag: Documentación
  text: Browser Monitoring
- link: /feature_flags/browser_developer_extension/
  tag: Documentación
  text: Extensión para desarrolladores de navegador
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: Guía
  text: Proxy para el tráfico del SDK de Feature Flag
- link: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
  tag: Documentación
  text: Evaluación basada en reglas del navegador
title: Feature Flags de JavaScript
---
## Descripción general {#overview}

Esta página describe cómo instrumentar su aplicación JavaScript de navegador con el SDK de Feature Flags de Datadog. Los marcadores de Datadog proporcionan una forma unificada de controlar de forma remota la disponibilidad de funciones en su aplicación, experimentar de forma segura y ofrecer nuevas experiencias con confianza.

El SDK de Feature Flags de Datadog para JavaScript está construido sobre [OpenFeature][1], un estándar abierto para la gestión de Feature Flags. Esta guía explica cómo instalar el SDK, configurar el proveedor de Datadog y evaluar Feature Flags en su aplicación.

## Instalación {#installation}

Instale el proveedor de OpenFeature de Datadog y el SDK web de OpenFeature utilizando su gestor de paquetes preferido:

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## Elija un proveedor {#choose-a-provider}

**Utilice `DatadogProvider` para la mayoría de las aplicaciones.** Obtiene asignaciones precalculadas, recupera asignaciones actualizadas cuando cambia el contexto de evaluación y administra la telemetría integrada. La configuración y los ejemplos en esta página utilizan este proveedor.

`DatadogCoreProvider` es una alternativa avanzada compatible con OpenFeature para la entrega y actualización de configuraciones controladas por la aplicación. También admite la evaluación local de reglas ante cambios de contexto sin obtener nuevas asignaciones. No obtiene configuración ni instala hooks de seguimiento. Consulte [Avanzado: configuración administrada por la aplicación](#advanced-application-managed-configuration).

Para los cambios de contexto repetidos durante una sesión, siga [Cargar las reglas una vez y evaluar en distintos contextos][6] con `DatadogCoreProvider`. La obtención inicial de reglas y las actualizaciones posteriores cuentan para [Solicitudes mensuales de configuración de flags (MFCR)][5]; los cambios de contexto locales no.

`DatadogProvider` admite un comportamiento de Fetch personalizado y datos de respaldo precalculados iniciales; estos casos de uso por sí solos no requieren el proveedor avanzado.

## Inicialice el proveedor {#initialize-the-provider}

Cree una instancia de `DatadogProvider` con sus credenciales de Datadog. Para la configuración en vivo de los Browser Feature Flags, se requieren `applicationId`, `clientToken`, `site` y `env`. Para crear un token de cliente, consulte [Client tokens][2].

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Los Browser Feature Flags no son compatibles con el <a href="/getting_started/site">Datadog site</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});
```

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina a quién o a qué se aplica la evaluación de los Feature Flags mediante un contexto de evaluación. El contexto de evaluación incluye información del usuario o de la sesión utilizada para determinar qué variaciones de los marcadores deben devolverse. Haga referencia a estos atributos en sus reglas de segmentación para controlar quién ve cada variante.

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados; no son compatibles y pueden causar que los datos de exposición se descarten.</div>

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info">El <code>targetingKey</code> se utiliza como sujeto de aleatorización para la segmentación basada en porcentajes. Cuando un Flag segmenta un porcentaje de sujetos (por ejemplo, 50%), el <code>targetingKey</code> determina en qué bucket cae un usuario. Los usuarios con el mismo <code>targetingKey</code> siempre reciben la misma variante para un Flag determinado.</div>

La mayoría de las aplicaciones ejecutan varias tareas asíncronas al inicio, como obtener datos de otro servicio o cargar la configuración. Este ejemplo muestra solo la inicialización de los marcadores. Como práctica recomendada, inicie todas sus promesas de inicio juntas y espérelas como grupo (por ejemplo, con `Promise.all`) justo antes de que se necesiten los resultados, en lugar de esperar cada una secuencialmente. Esto mantiene el tiempo total de inicio cerca de la tarea más lenta en lugar de la suma de todas ellas.

## Evalúe marcadores {#evaluate-flags}

Después de que el proveedor se inicialice, puede evaluar Feature Flags en cualquier parte de su aplicación. La evaluación de marcadores es _local e instantánea_: el SDK utiliza datos almacenados en caché localmente, por lo que no se producen solicitudes de red al evaluar marcadores.

### Obtener un cliente {#get-a-client}

Recupere el cliente de OpenFeature para evaluar Feature Flags:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### Marcadores booleanos {#boolean-flags}

Utilice `getBooleanValue(key, defaultValue)` para Feature Flags que representen condiciones de encendido/apagado o verdadero/falso:

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `getStringValue(key, defaultValue)` para Feature Flags que seleccionen entre múltiples variantes o cadenas de configuración:

{{< code-block lang="javascript" >}}
const theme = client.getStringValue('ui_theme', 'light');

switch (theme) {
  case 'dark':
    setDarkTheme();
    break;
  case 'light':
  default:
    setLightTheme();
}
{{< /code-block >}}

### Feature Flags numéricos {#number-flags}

Use `getNumberValue(key, defaultValue)` para Feature Flags numéricos como límites, porcentajes o multiplicadores:

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Use `getObjectValue(key, defaultValue)` para Feature Flags que proporcionen datos de configuración estructurados:

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite más que solo el valor de un Feature Flag, use los métodos de detalle. Estos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## Ejemplo completo {#complete-example}

Aquí tiene un ejemplo completo que muestra cómo configurar y usar Datadog Feature Flags en una aplicación JavaScript:

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);

// Get the client and evaluate flags
const client = OpenFeature.getClient();
const showNewFeature = client.getBooleanValue('new_feature', false);

if (showNewFeature) {
  console.log('New feature is enabled!');
}
```

## Actualice el contexto de evaluación {#update-the-evaluation-context}

Para actualizar el contexto de evaluación después de la inicialización (por ejemplo, cuando un usuario inicia sesión), utilice `OpenFeature.setContext()`:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## Configure las opciones del proveedor del navegador {#configure-browser-provider-options}

El proveedor web también admite estas configuraciones opcionales:

| Opción | Predeterminado | Uso |
| --- | --- | --- |
| `trackExposures` | `true` | Envíe eventos de exposición a la ingesta de exposiciones. Disponible en la versión 2.3.0 y posteriores. Reemplaza la opción obsoleta `enableExposureLogging`. Para registrar exposiciones en su propio almacén de datos, consulte [Registrar exposiciones de Feature Flags en su propio almacén de datos][7]. |
| `enableFlagEvaluationTracking` | `true` | Envíe telemetría agregada de evaluación de flags. |
| `enableRumFeatureFlagTracking` | `true` | Agregue evaluaciones de flags a los eventos de RUM cuando Browser RUM esté disponible. Habilitar esta opción puede aumentar el conteo de eventos facturados de RUM. |
| `enableEvaluationTelemetryOptOutParameter` | `false` | En la versión `2.2.0` o posterior, respete el atributo de contexto booleano `dd_evaluation_telemetry_opt_out`. Consulte [Exclusión de evaluación de flag](#flag-evaluation-opt-out). |
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | En la versión `2.2.0` o posterior, seleccione cómo respetar la marca de tiempo de contexto `dd_experimentation_opt_out_at`. Consulte [Exclusión de Experimentation](#experimentation-opt-out). |
| `flagEvaluationTrackingInterval` | `10000` ms | Intervalo de vaciado para la telemetría de evaluación de flags. |
| `initialFlagsConfiguration` | unset | Proporcione datos precalculados que coincidan con el contexto como respaldo si falla la obtención. Consulte [Proporcionar datos de respaldo precalculados iniciales](#supply-initial-precomputed-fallback-data). |
| `flaggingProxy` | unset | Obtenga flags a través de un proxy en lugar de `site`. |
| `customHeaders` | unset | Agregue encabezados a las solicitudes de obtención de flags. |
| `overwriteRequestHeaders` | `false` | Reemplace los encabezados de solicitud predeterminados con `customHeaders`. |
| `flagConfigurationFetch` | `globalThis.fetch` | Proporcione una implementación compatible con Fetch para las solicitudes de configuración de flags. |
| `flagSelection` | unset | Cargue solo los flags que coincidan con un conjunto de etiquetas o patrones de clave. Consulte [Cargar un subconjunto de flags](#load-a-subset-of-flags). |

### Proporcionar datos de respaldo precalculados iniciales {#supply-initial-precomputed-fallback-data}

Use `initialFlagsConfiguration` para proporcionar asignaciones precalculadas, como la configuración entregada por su aplicación al inicio. En el SDK de navegador 2.0.0, `DatadogProvider` aún intenta una obtención de configuración durante la inicialización. Si la obtención falla y la configuración proporcionada coincide con el contexto de evaluación efectivo, el proveedor la utiliza e informa el estado `STALE`. Si el contexto no coincide, el proveedor verifica su caché persistente en su lugar; sin un respaldo coincidente, la inicialización falla.

Para una cadena de configuración precalculada portátil, analícela y restaure su contexto asociado:

```javascript
import {
  configurationFromString,
  DatadogProvider,
  getPrecomputedContext,
} from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const configuration = configurationFromString('<PRECOMPUTED_CONFIGURATION_WIRE>');
const context = getPrecomputedContext(configuration);
if (context === undefined) {
  throw new Error('Expected a precomputed configuration with an evaluation context');
}

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  initialFlagsConfiguration: configuration,
});

await OpenFeature.setProviderAndWait(provider, context);
```

Proporcione asignaciones precalculadas generadas para el mismo contexto de evaluación que utiliza el proveedor. Incluya cualquier atributo de usuario RUM que agregue el proveedor. Los cambios de contexto posteriores aún intentan obtener asignaciones; los datos iniciales no se convierten en una configuración basada en reglas.

Esta opción **no** omite la solicitud de inicialización. Para inicializar completamente a partir de la configuración proporcionada, use [configuración administrada por la aplicación](#advanced-application-managed-configuration).

### Establezca un tiempo de espera y reintentos para las solicitudes de configuración de flags {#set-a-timeout-and-retries-for-flag-configuration-requests}

El proveedor del navegador no agrega un tiempo de espera ni reintentos de forma predeterminada. En instalaciones npm de `@datadog/openfeature-browser` 1.4.0 y posteriores, use `withTimeout` y `withRetry` para limitar cada intento de solicitud y reintentar fallas transitorias. Estas funciones auxiliares no están disponibles en el paquete CDN.

<div class="alert alert-info">El <code>flagConfigurationFetch</code> La opción se aplica solo a las solicitudes de configuración de flags. No afecta las solicitudes de exposición, evaluación agregada de flags o telemetría RUM.</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: Establece el tiempo de espera en milisegundos para cada intento de solicitud, incluida la descarga completa del cuerpo de la respuesta. Establezca el tiempo de espera en `0` para deshabilitar el temporizador. Los valores aceptados son números enteros no negativos hasta `2_147_483_647`.

`withRetry(fetch, retryCount)`
: Establece el número de reintentos después de la solicitud inicial. Establezca el conteo de reintentos en `0` para deshabilitar los reintentos. Los valores aceptados son números enteros desde `0` hasta `10`. Los reintentos cubren fallas de Fetch `TypeError`, errores de tiempo de espera y respuestas HTTP 408 y HTTP 5xx. La cancelación por parte del llamador y las respuestas HTTP 429 no se reintentan. Los reintentos utilizan backoff exponencial aleatorio limitado a 30 segundos. Para HTTP 503, un valor válido de `Retry-After` de hasta 30 segundos establece un retraso mínimo antes del backoff. Una respuesta que solicita un retraso mayor no se reintenta. Los navegadores reportan las fallas de red, CORS y CSP como `TypeError`, por lo que el wrapper no puede distinguir entre estas causas.

En el ejemplo, `withTimeout` está dentro de `withRetry`. Por lo tanto, cada intento tiene su propio tiempo de espera de cinco segundos, y `1` permite un reintento después de la solicitud inicial.

### Cargar un subconjunto de flags {#load-a-subset-of-flags}

En `@datadog/openfeature-browser` 2.2.0 y versiones posteriores, use `flagSelection` para cargar solo los flags que su aplicación necesita en lugar de cada flag en el entorno. Cargar un subconjunto reduce el tamaño de la configuración de flags que el SDK descarga y almacena en caché, lo cual ayuda cuando un entorno contiene flags para muchas aplicaciones.

Pase `flagSelection` al proveedor cuando lo cree. La selección permanece fija durante la vida útil del proveedor. Para cargar un conjunto diferente de flags, cree un nuevo proveedor.

`flagSelection` acepta dos listas opcionales:

`tags`
: Etiquetas de flags para buscar coincidencias, como `app:checkout-web`. Un flag coincide si tiene cualquiera de las etiquetas enumeradas. Las etiquetas coinciden exactamente y distinguen entre mayúsculas y minúsculas.

`keyPatterns`
: Patrones que se deben comparar con la clave completa del flag. `*` coincide con cualquier secuencia de caracteres, incluso una secuencia vacía, en cualquier parte del patrón. Cualquier otro carácter, incluyendo `?`, `[`, `]`, `{` y `}`, coincide solo consigo mismo. Por ejemplo, `checkout-*` coincide con `checkout-banner` pero no con `new-checkout-banner`, y `*-checkout-*` coincide con `new-checkout-banner`.

Un flag se carga si coincide con cualquier etiqueta enumerada **o** con cualquier patrón de clave. En el siguiente ejemplo, el SDK carga cada flag etiquetado con `app:checkout-web` y cada flag cuya clave comienza con `checkout-`:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagSelection: {
    tags: ['app:checkout-web'],
    keyPatterns: ['checkout-*'],
  },
});
```

<div class="alert alert-warning">Las etiquetas de equipo pueden cambiar cuando cambia la propiedad del flag, lo cual cambia los flags que carga su aplicación. En lugar de seleccionar por etiquetas de equipo, agregue etiquetas a sus flags específicamente para la selección, como <code>app:checkout-web</code>.</div>

#### Límites y validación {#limits-and-validation}

Antes de enviar la selección, el SDK recorta los espacios en blanco iniciales y finales de cada valor, elimina los valores vacíos y duplicados, y ordena cada lista. Después de este procesamiento, la selección debe cumplir con estos límites:

- `tags` contiene como máximo 31 valores.
- `keyPatterns` contiene como máximo 31 valores.
- Cada etiqueta tiene un máximo de 200 bytes (UTF-8).
- Cada patrón de clave tiene un máximo de 200 bytes (UTF-8).

Una selección no puede incluir una etiqueta de más de 200 bytes, así que asegúrese de que las etiquetas que agregue a los flags para la selección tengan 200 bytes o menos.

Si ambas listas están vacías después de este procesamiento, el SDK no envía ninguna selección y carga la configuración completa de flags sin registrar un error.

Si la selección de flags está mal formada o excede un límite, el SDK no la envía en la solicitud de configuración de flags, registra un error en la consola del navegador y carga la configuración completa de flags.

Debido a que el SDK verifica estos límites primero, las selecciones que no los cumplen nunca llegan a Datadog. Datadog aún puede ignorar una selección que pase estas verificaciones, por ejemplo, cuando la selección es demasiado larga para enviarse en una sola solicitud. En ese caso, Datadog devuelve la configuración completa de flags con un encabezado `DD-Flag-Selection-Ignored` que proporciona una de las siguientes razones, y el SDK registra un error en la consola del navegador:

| Razón | Significado |
| --- | --- |
| `too_many_values` | Una lista contiene más de 31 valores, o la selección es demasiado larga para enviarse en una sola solicitud. |
| `invalid_tag` | Una etiqueta supera los 200 bytes. |
| `invalid_key_pattern` | Un patrón de clave supera los 200 bytes. |
| `malformed_selection` | No se pudo analizar la selección. |
| `tag_load_failed` | No se pudieron cargar las etiquetas de los flags para esta solicitud. Se devuelve la configuración completa para que la evaluación pueda continuar. |

El SDK registra estos errores en la consola del navegador:

| Mensaje | Causa |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | La selección está mal formada o excede un límite. |
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadog ignoró la selección. Consulte las razones en la tabla anterior. |

Si enruta las solicitudes de configuración de flags a través de un proxy, consulte [Enrutar el tráfico del SDK de Feature Flag mediante un proxy][8] para conocer el encabezado que su proxy debe transmitir.

#### Evaluar flags fuera de la selección {#evaluate-flags-outside-the-selection}

Los flags fuera de la selección no se cargan. La evaluación de uno de estos flags devuelve el valor predeterminado que usted proporcione, con el código de error `FLAG_NOT_FOUND`:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### La configuración inicial no se filtra {#initial-configuration-is-not-filtered}

`flagSelection` no filtra la configuración que usted proporciona con `initialFlagsConfiguration`. El SDK utiliza esa configuración tal como se proporciona. Para obtener más detalles, consulte la sección [Proporcionar datos de respaldo precalculados iniciales](#supply-initial-precomputed-fallback-data).

#### Configuración basada en reglas {#rules-based-configuration}

`fetchRulesConfiguration()` de `@datadog/openfeature-browser/rules-based` acepta la misma opción `flagSelection`, con las mismas reglas de coincidencia y límites. La URL de solicitud, incluida la selección codificada, debe tener como máximo 8.192 bytes. Si fuera más larga, el SDK no envía la selección, registra un error `too_many_values` en la consola del navegador y carga la configuración completa. Consulte [Evaluación basada en reglas del navegador][4].

El SDK envía la selección como parámetros de consulta `selected_flag_tags` y `selected_flag_key_patterns`, con un parámetro para cada valor. Si enruta esta solicitud a través de un proxy o una implementación de `fetch` personalizada, reenvíe todos estos parámetros sin cambios. Si almacena la respuesta en caché, incluya estos parámetros en la clave de caché para que las solicitudes con diferentes selecciones no compartan una respuesta almacenada en caché.

## Registrar exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Utilice `ExposureHook` para registrar exposiciones en sus propios registros, almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de flag con la misma decisión de exposición que el proveedor utiliza para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `trackExposures: false`. Esto requiere `@datadog/openfeature-browser` 2.3.0 o posterior. Consulte [Registrar exposiciones de Feature Flags en su propio almacén de datos][7].

## Controlar la telemetría de evaluación de flags y la participación en experimentos {#control-flag-evaluation-telemetry-and-experiment-participation}

En `@datadog/openfeature-browser`, a partir de la versión `2.2.0`, utilice controles independientes para gestionar la telemetría de evaluación de flags y la participación en experimentos de cada sujeto. Ambos controles están deshabilitados de forma predeterminada. Para conocer el comportamiento compartido y la selección de políticas en los SDK de cliente, consulte [Exclusión voluntaria de la evaluación de flags y de Experimentation][9].

### Exclusión voluntaria de evaluación de flags {#flag-evaluation-opt-out}

Establezca `enableEvaluationTelemetryOptOutParameter` en `true` cuando cree el proveedor. Luego, establezca `dd_evaluation_telemetry_opt_out` en el booleano `true` en el contexto de evaluación del sujeto:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  enableEvaluationTelemetryOptOutParameter: true,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
});
```

Establecer el atributo en `true` suprime los nuevos eventos de evaluación de flags, los conteos de evaluación agregados y las anotaciones automáticas de flags RUM para el sujeto. Solo el booleano `true` activa la supresión. Un atributo faltante, `false`, u otro tipo, como la cadena `'true'`, no activa la supresión.

El control no cambia los resultados de los flags ni la participación en experimentos. No suprime las exposiciones a experimentos, los hooks de clientes ni la telemetría de aplicaciones no relacionada. No elimina los eventos en cola ni las anotaciones RUM existentes.

El atributo permanece en las solicitudes de asignación y en los atributos de exposición. Las reglas de segmentación pueden usarlo, lo cual puede cambiar las asignaciones. Cambiarlo sigue el proceso normal de actualización de contexto y puede producir otra exposición bajo las reglas de deduplicación existentes.

Para reanudar la telemetría de evaluación de flags, conserve los otros atributos de contexto y establezca el valor en `false`:

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

La exclusión voluntaria de la evaluación de flags no es un sistema de consentimiento general. Las solicitudes de asignación y las exposiciones aún pueden contener datos del sujeto.

### Exclusión voluntaria de Experimentation {#experimentation-opt-out}

Establezca `experimentationOptOutMode` cuando cree el proveedor. Su aplicación registra y almacena la marca de tiempo de preferencia del sujeto en `dd_experimentation_opt_out_at`.

| Modo | Comportamiento cuando hay una marca de tiempo válida |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | Ignore el atributo. Este es el modo predeterminado. |
| `ExperimentationOptOutMode.Immediate` | Excluya al sujeto de todas las asignaciones que registren exposiciones a experimentos, incluidos los grupos de retención. |
| `ExperimentationOptOutMode.FutureExperimentsOnly` | Permita las asignaciones que registran exposiciones y que se activaron estrictamente antes de la marca de tiempo. Omita las asignaciones activadas en esa marca de tiempo o después, o que no tengan metadatos de activación. Los grupos de retención utilizan la misma política. |

Una asignación define cómo las reglas de segmentación asignan variantes de flags. La exclusión se aplica a las variantes de control y a las asignaciones de experimentos al 100%, así como a otras variantes de experimentos. La evaluación continúa con las asignaciones de funcionalidades ordinarias en el orden establecido. Si ninguna coincide, el SDK devuelve el valor predeterminado de la aplicación. Las asignaciones omitidas no registran exposiciones.

```javascript
import { DatadogProvider, ExperimentationOptOutMode } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  experimentationOptOutMode: ExperimentationOptOutMode.Immediate,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  // Use the subject's stored preference timestamp.
  dd_experimentation_opt_out_at: '2026-10-19T12:00:00Z',
});
```

Use `ExperimentationOptOutMode.FutureExperimentsOnly` para excluir experimentos según su tiempo de activación. Este modo verifica el tiempo de activación de la asignación, no el historial de inscripción del sujeto. Una asignación más antigua aún puede asignar al sujeto por primera vez.

Proporcione una marca de tiempo válida en el formato `YYYY-MM-DDTHH:mm:ss[.fraction]`, seguida de `Z` o un desplazamiento numérico como `-04:00`. Por ejemplo, `2026-10-19T12:00:00Z` y `2026-10-19T08:00:00-04:00` representan el mismo instante. Las comparaciones conservan la precisión de nanosegundos; los dígitos fraccionarios más allá de los nanosegundos se truncan. Las cadenas vacías, los valores booleanos, `null`, las fechas no válidas y las marcas de tiempo sin zona horaria no son válidas.

Con un modo habilitado, una marca de tiempo no válida impide las solicitudes de asignación. Las evaluaciones de flags devuelven el valor predeterminado de la aplicación con `INVALID_CONTEXT`.

Ambos modos habilitados se aplican de inmediato. Una marca de tiempo futura no programa un cambio de preferencia. En el modo `Immediate`, cualquier marca de tiempo válida excluye al sujeto de inmediato. En el modo `FutureExperimentsOnly`, un punto de corte futuro aún permite experimentos activados antes de ese punto de corte.

Para actualizar la preferencia, llame a `OpenFeature.setContext()` con la marca de tiempo almacenada y los otros atributos del sujeto. Mantenga `targetingKey` sin cambios. Para permitir la experimentación nuevamente, elimine el atributo:

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

Con cualquiera de los modos habilitados, los cambios de contexto hacen que no se entreguen las asignaciones anteriores hasta que lleguen asignaciones coincidentes. Esto también se aplica a los sujetos sin una marca de tiempo de exclusión voluntaria. Las evaluaciones devuelven el valor predeterminado de la aplicación con `PROVIDER_NOT_READY` durante la espera, incluso después de una actualización fallida. El proveedor rechaza las respuestas que no confirman la política de exclusión voluntaria solicitada.

La exclusión voluntaria de Experimentation no suprime la telemetría de evaluación de flags. Habilite la exclusión voluntaria de la evaluación de flags por separado si se necesitan ambos controles. El retiro inmediato puede cambiar la experiencia de un sujeto durante un experimento; tenga esto en cuenta al interpretar los resultados del experimento.

### Exclusión voluntaria con configuración administrada por la aplicación {#opt-out-with-application-managed-configuration}

`DatadogCoreProvider` acepta ambos controles y aplica la exclusión de experimentación localmente a la configuración basada en reglas. Los ganchos de evaluación de Datadog y de seguimiento de RUM respetan su política de telemetría de evaluación de flags; los ganchos de exposición permanecen habilitados.

Para la configuración precalculada, pase el mismo `experimentationOptOutMode` a `fetchPrecomputedConfiguration` y al proveedor. Pase el mismo contexto, incluidos los atributos de exclusión voluntaria, a la función de obtención y a OpenFeature. Su aplicación debe obtener asignaciones de reemplazo cuando el contexto cambia. La exclusión voluntaria de experimentación precalculada requiere soporte de backend para el modo seleccionado.

Consulte [Evaluación basada en reglas en el navegador][4] para configurar los ganchos de seguimiento y la configuración.

## Avanzado: configuración administrada por la aplicación {#advanced-application-managed-configuration}

Utilice `DatadogCoreProvider` de `@datadog/openfeature-browser/rules-based` en el SDK 2.0.0 y versiones posteriores solo cuando su aplicación necesite encargarse de la entrega de la configuración o evaluar reglas localmente cuando cambie el contexto. Su aplicación suministra y actualiza la configuración con `setConfiguration()` y registra y administra explícitamente cualquier gancho de seguimiento.

Para la configuración, los formatos de configuración y el seguimiento opcional, consulte [Evaluación basada en reglas en el navegador][4]. Mantenga `DatadogProvider` para la configuración administrada descrita en esta página.

## Anule los Feature Flags en su navegador {#override-flags-in-your-browser}

Para explorar los Feature Flags de su organización y anularlos localmente mientras desarrolla, incorpore el `DatadogDevtools` wrapper en su pila de proveedores y utilice la pestaña **Feature Flags** en la [extensión para desarrolladores del Datadog Browser SDK][3].

## Pruebas {#testing}

Puede realizar pruebas en un entorno de prueba dedicado de Datadog con el `DatadogProvider` real, o cambiarlo por el `InMemoryProvider` de OpenFeature para controlar los valores de los marcadores directamente en el código de prueba. Esta sección muestra el enfoque en memoria, que mantiene las pruebas herméticas y sin conexión. `InMemoryProvider` se exporta directamente desde `@openfeature/web-sdk`, por lo que no se requiere ninguna dependencia adicional.

A diferencia del SDK del lado del servidor, el Web SDK evalúa los Feature Flags de forma sincrónica después de la inicialización. Aun así, `await` `setProviderAndWait` una vez en `beforeEach` para asegurarse de que el proveedor esté listo.

{{< code-block lang="javascript" >}}
import { beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
  ui_theme: {
    variants: { dark: 'dark', light: 'light' },
    defaultVariant: 'light',
    disabled: false,
  },
};

beforeEach(async () => {
  await OpenFeature.setProviderAndWait(new TypedInMemoryProvider(flags));
});

afterAll(async () => {
  await OpenFeature.close();
});

test('new checkout button is enabled by default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('new_checkout_button', false)).toBe(true);
});

test('missing flag returns default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('does-not-exist', false)).toBe(false);
});
{{< /code-block >}}

La estructura de los flags del Web SDK requiere `variants`, `defaultVariant` y `disabled`. Omitir cualquiera de estos hace que falle la compilación de TypeScript; en tiempo de ejecución, evaluar una clave de Feature Flag desconocida devuelve el valor predeterminado proporcionado. Prefiera `TypedInMemoryProvider` en lugar del obsoleto `InMemoryProvider` para configuraciones de Feature Flags con verificación de tipos. El mismo patrón de prueba funciona con Jest + jsdom; intercambie las importaciones de `vitest` por `@jest/globals` y añada `jest-environment-jsdom` a su proyecto.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/feature_flags/browser_developer_extension/
[4]: /es/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /es/feature_flags/concepts/monthly_flag_configuration_requests/
[6]: /es/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[7]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: /es/feature_flags/guide/proxy_sdk_traffic/

[9]: /es/feature_flags/concepts/opt_out/