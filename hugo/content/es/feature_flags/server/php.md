---
description: Configure los Feature Flags de Datadog para aplicaciones PHP.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /tracing/trace_collection/dd_libraries/php/
  tag: Documentación
  text: PHP Tracing
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guía
  text: Configure el enriquecimiento de trazas de APM para Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concepto
  text: Gráficos de Feature Flag
title: PHP Feature Flags
---
## Primeros pasos {#getting-started}

Utilice la entrega Agentless para recibir la configuración de flags directamente desde Datadog. El SDK evalúa los flags localmente a partir de la configuración en caché.

### Instale el SDK {#install-the-sdk}

Instale la versión **1.28.0 o posterior** de la extensión de PHP de Datadog. Siga las [instrucciones de instalación de la biblioteca de PHP][4]. La extensión proporciona la API de Feature Flags; un Agent y el rastreo de APM son opcionales.

Utilice la API de PHP de Datadog con PHP 7 o posterior. Para aplicaciones de PHP 8, también puede utilizar el adaptador de [OpenFeature][1].

### Configure la entrega de flags {#configure-flag-delivery}

Establezca estas variables de entorno antes de que PHP se inicie:

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

Establezca `DD_ENV` en su [entorno de Feature Flags][5]. Utilice una [clave de API][3] de Datadog. Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. Para el sitio seleccionado en esta página, utilice {{< region-param key="dd_site" code="true" >}}.

PHP requiere un ajuste explícito de `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`. Registrar un proveedor o establecer `DD_FEATURE_FLAGS_ENABLED=true` por sí solo no inicia la entrega de la configuración. Si `DD_FEATURE_FLAGS_ENABLED=false` está establecido, elimínelo o establézcalo en `true`.

### Evalúe un flag {#evaluate-a-flag}

Cree un flag booleano llamado `my-flag`. Habilite su canal de distribución **Server** y actívelo en el entorno de destino.

Para PHP 7 o PHP 8, cree el cliente de Datadog y evalúe el flag:

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();
$enabled = $flags->getBooleanValue('my-flag', false);
{{< /code-block >}}

Reemplace `my-flag` con una clave de flag de su entorno. El ejemplo evalúa un flag global sin atributos de segmentación.

Para la API de OpenFeature en PHP 8, instale la versión 2.1 o posterior de `open-feature/sdk`:

{{< code-block lang="bash" >}}
composer require open-feature/sdk:^2.1
{{< /code-block >}}

Registre el proveedor de Datadog y evalúe un flag:

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());
$client = $api->getClient('my-service');
$enabled = $client->getBooleanValue('my-flag', false);
{{< /code-block >}}

Ambas API utilizan la misma extensión y configuración de entorno. La primera evaluación espera hasta 10 segundos para la configuración inicial. Si la configuración no está disponible, el SDK devuelve el valor predeterminado proporcionado. Las evaluaciones posteriores utilizan las actualizaciones disponibles sin iniciar otra espera de inicialización.

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina un contexto de evaluación que identifique al usuario o entidad para la segmentación de marcadores. La clave de segmentación se utiliza para una distribución de tráfico consistente, como lanzamientos porcentuales. Los atributos adicionales permiten reglas de segmentación, como "habilitar para usuarios en EE. UU." o "habilitar para usuarios de nivel premium".

### Datadog API {#datadog-api}

Para la Datadog PHP API, pase el contexto como un arreglo con las claves `targetingKey` y `attributes`:

{{< code-block lang="php" >}}
$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ],
];
{{< /code-block >}}

### Adaptador de OpenFeature {#openfeature-adapter}

Para el adaptador de OpenFeature, utilice el `EvaluationContext` del SDK de PHP de OpenFeature:

{{< code-block lang="php" >}}
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;

$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ])
);
{{< /code-block >}}

<div class="alert alert-warning">Los atributos del contexto de evaluación deben ser valores primitivos planos: cadenas, números y booleanos. Los arreglos anidados, los objetos y los valores nulos se ignoran para la segmentación y los informes de exposición.</div>

## Evalúe marcadores {#evaluate-flags}

Después de configurar el cliente, puede evaluar Feature Flags en toda su aplicación. Cada Feature Flag se identifica mediante una clave de cadena única y se evalúa con un método tipeado que devuelve un valor del tipo esperado. Si el Feature Flag no existe o no puede evaluarse, el SDK devuelve el valor predeterminado proporcionado.

### Marcadores booleanos {#boolean-flags}

Utilice `getBooleanValue` para Feature Flags que representen condiciones de encendido/apagado o verdadero/falso:

{{< code-block lang="php" >}}
$enabled = $flags->getBooleanValue('new-checkout-flow', false, $context);

if ($enabled) {
    showNewCheckout();
} else {
    showLegacyCheckout();
}
{{< /code-block >}}

Con OpenFeature:

{{< code-block lang="php" >}}
$enabled = $client->getBooleanValue('new-checkout-flow', false, $context);
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `getStringValue` para Feature Flags que seleccionen entre variantes o cadenas de configuración:

{{< code-block lang="php" >}}
$theme = $flags->getStringValue('ui-theme', 'light', $context);

switch ($theme) {
    case 'dark':
        setDarkTheme();
        break;
    case 'light':
    default:
        setLightTheme();
        break;
}
{{< /code-block >}}

### Marcadores numéricos {#numeric-flags}

Para Feature Flags numéricos, utilice `getIntegerValue` o `getFloatValue`. Estos métodos son apropiados cuando una funcionalidad depende de un parámetro numérico como un límite, porcentaje o multiplicador:

{{< code-block lang="php" >}}
$maxItems = $flags->getIntegerValue('cart-max-items', 20, $context);

$discountRate = $flags->getFloatValue('discount-rate', 0.0, $context);
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Para datos estructurados, use `getObjectValue`. Esto devuelve un arreglo de PHP:

{{< code-block lang="php" >}}
$config = $flags->getObjectValue('feature-config', [
    'maxRetries' => 3,
    'timeout' => 30,
], $context);

$maxRetries = $config['maxRetries'] ?? 3;
$timeout = $config['timeout'] ?? 30;
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite algo más que el valor del Feature Flag, use los métodos `get<Type>Details`. Estos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

{{< code-block lang="php" >}}
$details = $flags->getBooleanDetails('new-feature', false, $context);

printf("Value: %s\n", $details->getValue() ? 'true' : 'false');
printf("Variant: %s\n", $details->getVariant() ?? 'none');
printf("Reason: %s\n", $details->getReason());

if ($details->isError()) {
    printf("Error Code: %s\n", $details->getErrorCode());
    printf("Error Message: %s\n", $details->getErrorMessage());
}
{{< /code-block >}}

Los detalles del marcador le ayudan a depurar el comportamiento de evaluación y a entender por qué un usuario recibió un valor determinado.

## Registre las exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Use `ExposureHook` de `DDTrace\OpenFeature` para registrar las exposiciones en sus propios registros, almacén de datos o canalización de análisis. El hook llama a su código después de cada evaluación de flag a través del adaptador de OpenFeature. Informa de cada exposición, incluidas las repeticiones, por lo que debe desduplicar los registros usted mismo. Para dejar de enviar exposiciones a Datadog, establezca `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consulte [Registrar exposiciones de Feature Flags en su propio almacén de datos][12] para conocer los requisitos mínimos del SDK y otros detalles.

## Ejemplos completos {#complete-examples}

Los siguientes ejemplos combinan la inicialización, el contexto de evaluación, la evaluación tipeada y los detalles de evaluación.

### PHP 7 y PHP 8: Datadog API {#php-7-and-php-8-datadog-api}

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();

$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'country' => 'US',
        'tier' => 'premium',
    ],
];

$details = $flags->getStringDetails('checkout-copy', 'control', $context);

if ($details->isError()) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $details->getErrorCode(),
        $details->getErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

### PHP 8: adaptador de OpenFeature {#php-8-openfeature-adapter}

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('checkout-service', '1.0.0');
$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'country' => 'US',
        'tier' => 'premium',
    ])
);

$details = $client->getStringDetails('checkout-copy', 'control', $context);
$error = $details->getError();

if ($error !== null) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $error->getResolutionErrorCode()->getValue(),
        $error->getResolutionErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

## Evaluación sin contexto {#evaluation-without-context}

Puede evaluar Feature Flags sin proporcionar un contexto de evaluación. Esto es útil para Feature Flags globales que no requieren una segmentación específica del usuario:

{{< code-block lang="php" >}}
$maintenanceMode = $flags->getBooleanValue('maintenance-mode', false);

if ($maintenanceMode) {
    http_response_code(503);
    echo 'Service temporarily unavailable';
    return;
}
{{< /code-block >}}

## Configuración adicional {#additional-configuration}

### Identificación del servicio y rastreo {#service-identification-and-tracing}

Establezca `DD_SERVICE` y `DD_VERSION` para identificar su aplicación en la telemetría. Estos ajustes son opcionales para recibir flags.

{{< code-block lang="bash" >}}
export DD_SERVICE=<YOUR_SERVICE_NAME>
export DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

Para agregar el rastreo de APM, siga [Rastreo de aplicaciones PHP][4]. Para anotaciones de rastreo, consulte [Enriquecimiento de trazas de APM][9].

### Entrega mediante el Agent {#agent-delivery}

Para recibir flags a través del Datadog Agent, configure el Agent con una [clave de API][3] y habilite [Remote Configuration][2]. Configure estas variables de entorno de la aplicación:

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_REMOTE_CONFIG_ENABLED=true
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

La API de la aplicación permanece igual. Configure la identificación del servicio según sea necesario para su aplicación.

### Migrar desde la entrega mediante el Agent {#migrate-from-agent-delivery}

Configure `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` y proporcione `DD_API_KEY` en el entorno del proceso de PHP. Mantenga `DD_ENV` en consonancia con su entorno de flags. Si su organización utiliza un sitio distinto a `datadoghq.com`, configure `DD_SITE`. Luego elimine `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` y reinicie los workers de PHP.

Reemplazar solo `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` con `DD_FEATURE_FLAGS_ENABLED=true` detiene la entrega de la configuración. PHP también requiere una fuente explícita. Para conservar la entrega mediante el Agent, configure `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`.

Mantenga Remote Configuration habilitada si otros productos de Datadog la utilizan. Para el procedimiento de migración compartido, consulte [Migrar una configuración existente de Remote Configuration][8].

### Ajustes de entrega {#delivery-settings}

El SDK consulta las actualizaciones de flags cada 30 segundos. El tiempo de espera de la solicitud es de 5 segundos. Configure estos valores con `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` y `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS`.

Establezca `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` para cambiar el tiempo de espera de la primera evaluación. Su valor predeterminado es `10000` milisegundos. Las credenciales, el punto de conexión y la configuración del entorno se resuelven al iniciar el proceso. Reinicie los procesos de trabajo de PHP después de cambiarlos.

La entrega Agentless requiere el sidecar de subproceso de la biblioteca de PHP. El modo de sidecar `auto` predeterminado utiliza un subproceso cuando está disponible. El modo de hilo, incluido el cambio automático a este modo, no admite la entrega Agentless.

Para obtener información sobre ajustes adicionales de las fuentes, consulte [Fuentes de configuración][10].

## Pruebas {#testing}

Puede probar contra un entorno de prueba dedicado de Datadog con el proveedor real de Datadog, o reemplazar la evaluación de marcadores con un doble de prueba en las pruebas unitarias.

El OpenFeature PHP SDK 2.1 no incluye un proveedor in-memory incorporado. Para pruebas unitarias, envuelva la evaluación de marcadores detrás de una interfaz de aplicación e inyecte una implementación falsa:

{{< code-block lang="php" filename="FeatureFlags.php" >}}
<?php

use DDTrace\FeatureFlags\Client;

interface FeatureFlagReader
{
    public function getBooleanValue($flagKey, $defaultValue, array $context = []);
}

final class DatadogFeatureFlagReader implements FeatureFlagReader
{
    private $client;

    public function __construct(Client $client = null)
    {
        $this->client = $client ?: new Client();
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return $this->client->getBooleanValue($flagKey, $defaultValue, $context);
    }
}

final class InMemoryFeatureFlagReader implements FeatureFlagReader
{
    private $flags;

    public function __construct(array $flags)
    {
        $this->flags = $flags;
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return array_key_exists($flagKey, $this->flags)
            ? (bool) $this->flags[$flagKey]
            : $defaultValue;
    }
}
{{< /code-block >}}

Utilice la implementación falsa en la configuración de su prueba:

{{< code-block lang="php" filename="CheckoutTest.php" >}}
$flags = new InMemoryFeatureFlagReader([
    'new-checkout-flow' => true,
]);

$checkout = new CheckoutService($flags);

self::assertTrue($checkout->usesNewCheckoutFlow('user-123'));
{{< /code-block >}}

## Solución de problemas {#troubleshooting}

### Las Feature Flags siempre devuelven valores predeterminados {#feature-flags-always-return-default-values}

Si los marcadores devuelven valores predeterminados de forma inesperada, verifique lo siguiente:

- Verifique que la versión de la extensión de PHP sea 1.28.0 o posterior.
- Verifique que `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` esté configurado antes de que inicie PHP.
- Verifique que `DD_FEATURE_FLAGS_ENABLED` no esté configurado en `false`.
- Verifique que el proceso de PHP reciba `DD_API_KEY`, `DD_ENV` y el `DD_SITE` correcto.
- Verifique que `DD_ENV` coincida con el entorno configurado para su Feature Flag.
- Compruebe que el sidecar de PHP pueda conectarse a Datadog y utilice el modo de subproceso.
- Inspeccione los detalles de evaluación para distinguir un valor predeterminado devuelto de una evaluación exitosa del Feature Flag.
- Si selecciona `remote_config`, verifique la conectividad del Agent y la configuración de Remote Configuration. Consulte [Disponibilidad del Agent][11].

### OpenFeature provider not found {#openfeature-provider-not-found}

El OpenFeature adapter solo está disponible para aplicaciones de PHP 8. Si no se encuentra `DDTrace\OpenFeature\DataDogProvider`:

- Verifique que la aplicación se esté ejecutando en PHP 8 o una versión posterior.
- Verifique que `open-feature/sdk` esté instalado a través de Composer.
- Verifique que la versión del rastreador Datadog PHP incluya soporte para marcadores.

### Las reglas de segmentación no coinciden con {#targeting-rules-do-not-match}

Si las reglas de segmentación no coinciden como se esperaba:

- Establezca un `targetingKey` estable para el usuario, la organización, la sesión o la entidad que se está evaluando.
- Pase datos de segmentación personalizados bajo la clave `attributes` al usar Datadog API.
- Utilice solo atributos primitivos planos. Los arreglos anidados, los objetos y los valores nulos se ignoran.
- Verifique que el valor de `DD_ENV` aparezca en [{{< ui >}}Feature Flag Environments{{< /ui >}}][5].

### Verifique las métricas y exposiciones de Feature Flags en Datadog {#verify-flag-metrics-and-exposures-in-datadog}

#### Métricas de evaluación de Feature Flags {#flag-evaluation-metrics}

La métrica opcional `feature_flag.evaluations` utiliza una ruta de exportación de OpenTelemetry (OTLP) independiente. Establezca `DD_METRICS_OTEL_ENABLED=true` y configure un receptor OTLP para utilizar esta métrica. Estos ajustes no son necesarios para recibir Feature Flags o enviar exposiciones de experimentos y eventos de conteo de evaluaciones.

Cada evaluación emite una métrica de contador etiquetada con la clave del Feature Flag, la variante del resultado y la razón de la evaluación. Para la configuración y solución de problemas del receptor, consulte [Configurar métricas de evaluación de Feature Flags del lado del servidor][6]. Para ver las opciones de visualización, consulte [Gráficos de Feature Flags][7].

#### Exposiciones de experimentos {#experiment-exposures}

La entrega Agentless envía las exposiciones de experimentos y los eventos de conteo de evaluaciones a través de un proxy de eventos local cuando está disponible. De lo contrario, el SDK envía estos eventos directamente a Datadog utilizando `DD_API_KEY` y `DD_SITE`.

Las exposiciones aparecen solo para los Feature Flags asociados con un experimento. Los marcadores estándar sin asociación a un experimento no generan eventos de exposición. Si faltan las exposiciones:

1. Verifique que el Feature Flag esté asociada con un experimento en la interfaz de usuario de Datadog.
2. Para la entrega Agentless, verifique que el proceso de PHP tenga un `DD_API_KEY` válido y el `DD_SITE` correcto.
3. Verifique que el sidecar pueda comunicarse con un proxy de eventos local o con la ingesta de eventos de Datadog. Con la entrega mediante el Agent, verifique la clave de API del Agent.
4. Utilice atributos primitivos planos en el contexto de evaluación. Los arreglos anidados, los objetos y los valores nulos se ignoran para los informes de exposición.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /es/agent/remote_config/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/tracing/trace_collection/dd_libraries/php/
[5]: /es/feature_flags/concepts/environments/
[6]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[7]: /es/feature_flags/concepts/flag_graphs/
[8]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /es/feature_flags/guide/apm_trace_enrichment/
[10]: /es/feature_flags/concepts/configuration_sources/
[11]: /es/feature_flags/concepts/configuration_sources/#agent-availability
[12]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/