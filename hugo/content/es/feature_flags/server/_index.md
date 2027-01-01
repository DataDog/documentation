---
description: Configure los Feature Flags de Datadog para aplicaciones del lado del
  servidor.
further_reading:
- link: /feature_flags/#how-feature-flags-sdks-work
  tag: Documentación
  text: Cómo funcionan los SDK de Feature Flags
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/concepts/flag_graphs/
  tag: Concepto
  text: Gráficos de Feature Flag
- link: /feature_flags/implementation_patterns/serverless/
  tag: Documentación
  text: Entornos serverless y Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: Concepto
  text: Fuentes de configuración del SDK del servidor
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guía
  text: Configure el enriquecimiento de trazas de APM para Feature Flags
title: Feature Flags del lado del servidor
---
## Descripción general {#overview}

Los SDK de servidor de Feature Flags de Datadog utilizan la entrega Agentless: reciben la configuración de los marcadores directamente de la CDN administrada por Datadog y evalúan los marcadores localmente. La entrega Agentless no requiere un Datadog Agent.

Los SDK implementan el [estándar OpenFeature](https://openfeature.dev/docs/reference/intro/). Registre el proveedor de Datadog con OpenFeature para utilizar su API de evaluación.

Para comparar los SDK de cliente y servidor, o para obtener información sobre conceptos compartidos como el contexto de evaluación y bucketing, consulte la sección [Cómo funcionan los SDK de Feature Flags][21] de la descripción general de Feature Flags.

## Primeros pasos {#getting-started}

Elija un lenguaje para el ejemplo mínimo de instalación, configuración y evaluación:

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

Utilice las siguientes versiones de SDK o posteriores. Estas son las líneas base para las guías de lenguaje y las instrucciones compartidas.

| SDK | Versión mínima para esta guía |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| Tracer de .NET y `Datadog.FeatureFlags.OpenFeature` | 3.57.0 y 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

Cree un marcador con el canal de distribución **Server** habilitado. Configure una [clave de API][2] de Datadog y el entorno del marcador en el proceso de la aplicación:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. Para el sitio seleccionado, utilice {{< region-param key="dd_site" code="true" >}}.

Luego, inicialice el proveedor y evalúe el marcador como se muestra en la página del lenguaje. No se requiere la habilitación de Feature Flags ni la configuración de la fuente para nuevas instalaciones, excepto en PHP:

```bash
# PHP requires explicit source selection before startup.
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java utiliza la dependencia independiente `dd-openfeature`. .NET todavía requiere que el tracer se cargue con instrumentación automática. PHP todavía requiere la extensión nativa. Consulte la guía de cada lenguaje para conocer los requisitos de tiempo de ejecución.

`DD_SERVICE` y `DD_VERSION` son configuraciones de atribución opcionales. Las configuraciones de métricas, rastreo y sondeo personalizado no son necesarias para recibir marcadores.

## Cómo reciben la configuración los SDK de servidor {#how-server-sdks-receive-configuration}

Los SDK de servidor descargan las reglas de segmentación para el entorno seleccionado por `DD_ENV` y las mantienen en la memoria. La [fuente de configuración][8] determina cómo llegan las reglas:

Entrega Agentless
: El valor predeterminado para nuevas instalaciones. El SDK sondea la red de entrega de contenido (CDN) gestionada por Datadog a través de HTTPS aproximadamente cada 30 segundos de forma predeterminada, utilizando la clave de API configurada en la aplicación. En PHP, el proceso sidecar de Datadog sondea la configuración y la comparte con los procesos de trabajo de PHP en el mismo servidor.

Entrega mediante Agent
: Establezca `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`. El Datadog Agent recibe la configuración de marcadores a través de [Remote Configuration][1], y el cliente de Remote Configuration del SDK consulta al Agent cada 5 segundos de forma predeterminada.

Para cambiar la configuración de sondeo, tiempo de espera o punto de conexión, consulte la sección [Configure agentless delivery][22] de la página Server SDK Configuration Sources.

Cada evaluación ejecuta las reglas de segmentación en memoria con respecto al contexto de evaluación que se pasa a dicha evaluación. Un solo proceso puede evaluar marcadores para muchos usuarios, sesiones o solicitudes sin descargar configuración adicional.

## Almacenamiento en caché del SDK de servidor {#server-sdk-caching}

Los SDK de servidor almacenan la configuración de marcadores y manejan la configuración faltante o desactualizada de las siguientes maneras:

- Los SDK de servidor mantienen la configuración de marcadores en memoria y no la escriben en el disco.
- Si un sondeo falla debido a un error de red, una respuesta de error o una carga útil no válida, el SDK continúa evaluando con la última configuración aceptada.
- Antes de que el SDK reciba su primera configuración, las evaluaciones devuelven el valor predeterminado que se pasó en su código con el código de error `PROVIDER_NOT_READY`. Esto también se aplica después de reiniciar un proceso mientras Datadog no está disponible.
- La inicialización del proveedor puede esperar a la primera configuración. El tiempo de espera y la forma en que se informa un tiempo de espera agotado varían según el lenguaje. Consulte la guía de configuración para su lenguaje en la sección [Getting started](#getting-started).

Para la entrega mediante Agent, consulte la sección [Agent availability][23] de la página Server SDK Configuration Sources.

## Recopilar trazas con evaluaciones de marcadores {#collect-traces-with-flag-evaluations}

Utilice esta configuración opcional para inspeccionar los errores de solicitud y la latencia por variante de marcador. Configure el rastreo de APM y, a continuación, habilite [APM trace enrichment][13] para un SDK compatible. El SDK adjunta los datos de evaluación de marcadores a la traza de solicitud activa.

Para Java, cargue `dd-java-agent` 1.69.0 o una versión posterior para recopilar trazas y adjuntar evaluaciones de marcadores. Consulte [Recopilar trazas con evaluaciones de marcadores en Java][16]. Mantenga la fuente de configuración de marcadores existente de la aplicación al agregar el rastreo.

Para agregar solo Feature Flags a una configuración de OpenTelemetry existente, utilice [Opción B: Ejecutar el SDK de Datadog junto con OpenTelemetry][17]. Esto mantiene el proveedor de rastreo y el exportador existentes.

## Telemetría opcional {#optional-telemetry}

La entrega de configuración, la entrega de eventos, las métricas y el rastreo de APM utilizan rutas separadas:

- [Enviar telemetría de marcadores][15]: exposiciones a experimentos y eventos agregados de evaluación de marcadores, con entrega directa compatible o un relay local.
- [Eventos de evaluación del lado del servidor y privacidad][19]: controles de recopilación de eventos de evaluación, hashing de claves de segmentación y límites de entrega directa.
- [Métricas de evaluación de marcadores del lado del servidor][6]: la `feature_flag.evaluations` métrica OTLP separada.
- [Enriquecimiento de trazas de APM][13]: datos de evaluación de marcadores adjuntos a las trazas de APM.

Establezca `DD_FEATURE_FLAGS_ENABLED=false` para deshabilitar Feature Flags. Consulte [Activación y facturación][14] para saber cuándo comienza la entrega.

## Migrar desde la entrega mediante Agent {#migrate-from-agent-delivery}

Una implementación existente puede permanecer en la entrega mediante Agent debido a configuraciones de habilitación heredadas. Siga [Migrar una configuración de Remote Configuration existente][7] para mover las credenciales a la aplicación, seleccionar la entrega Agentless y verificar las actualizaciones.

## Utilizar la entrega mediante Agent {#use-agent-delivery}

Para mantener la entrega mediante Agent, configure Datadog Agent 7.55 o posterior con [Remote Configuration][1] habilitada y una clave de API. Establezca esta variable en la aplicación:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Para Java, cargue también `dd-java-agent` 1.69.0 o posterior con `-javaagent`. Utilice `dd-openfeature` 1.69.0 o posterior. Consulte la [configuración de Remote Configuration para Java][12].

Consulte [Fuentes de configuración del SDK del servidor][8] para conocer los requisitos de Agent, la precedencia de las fuentes y la configuración de entrega.

## Pruebas con proveedores en memoria {#testing-with-in-memory-providers}

Datadog admite estos enfoques de prueba:

- **Pruebas de integración**: Apunte `DatadogProvider` a un entorno de prueba dedicado y controle los valores de los flags desde la interfaz de usuario de Datadog. Esto ejercita el proveedor real y la fuente de configuración seleccionada de extremo a extremo.
- **Pruebas unitarias**: Intercambie `DatadogProvider` por el `InMemoryProvider` estándar de OpenFeature (o un stub de prueba equivalente, donde no haya un proveedor en memoria disponible en el lenguaje) y establezca los valores de los flags directamente en el código de prueba. Esto mantiene las pruebas herméticas y sin conexión.

Esta sección cubre el enfoque en memoria. Debido a que la API de OpenFeature está diseñada para que los proveedores sean intercambiables en tiempo de ejecución, el código de su aplicación no cambia; solo el proveedor registrado durante la configuración de la prueba.

Una prueba típica sigue este patrón:

1. Cree un mapa de claves de indicadores a variantes en la configuración de su prueba.
2. Registre un `InMemoryProvider` con ese mapa a través de la API de OpenFeature.
3. Llame al cliente de OpenFeature en las unidades que se están probando. El `InMemoryProvider` devuelve las asignaciones de indicadores configuradas en la configuración de la prueba.
4. Restablezca el proveedor en la finalización de la prueba para evitar la fuga de estado entre pruebas.

Consulte la página del SDK de su lenguaje (seleccione en la parte superior de esta página) para ver un ejemplo concreto de prueba.

## Requisitos de atributos de contexto {#context-attribute-requirements}

<div class="alert alert-warning">
Los atributos del contexto de evaluación deben ser valores primitivos planos (cadenas, números, booleanos). Los objetos y arreglos anidados <strong>no son compatibles</strong> y provocan que los eventos de exposición se descarten silenciosamente.
</div>

Datadog también limita la cantidad de atributos, la longitud de los valores de cadena y el tamaño de los eventos. Consulte [Límites de atributos][20].

Utilice atributos planos en su contexto de evaluación:

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: req.session?.userID,
  companyId: req.session?.companyID,
  tier: 'enterprise'
};

const value = client.getBooleanValue('my-flag', false, evaluationContext);
{{< /code-block >}}

Evite objetos y arreglos anidados:

{{< code-block lang="javascript" >}}
// These attributes will cause exposure events to be dropped
const evaluationContext = {
  targetingKey: req.session?.userID,
  company: { id: req.session?.companyID },  // nested object - NOT SUPPORTED
  roles: ['admin', 'user']                   // array - NOT SUPPORTED
};
{{< /code-block >}}

## Excluir sujetos individuales {#opt-out-individual-subjects}

Configure la telemetría de evaluación y la participación en experimentos de forma independiente para cada sujeto. Los requisitos de soporte y lanzamiento varían según el SDK. Consulte [Exclusión de la evaluación de marcadores y Experimentation][18] para obtener la matriz de soporte, el comportamiento del modo y ejemplos específicos del lenguaje.

Proporcione las preferencias en el contexto de cada evaluación. No cambie un contexto global compartido para solicitudes individuales del servidor.

## Lecturas adicionales {#further-reading}

Para despliegues basados en porcentajes y segmentación determinista, consulte [División de tráfico y aleatorización](/feature_flags/concepts/traffic_splitting/).

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/remote_configuration
[2]: /es/account_management/api-app-keys/#api-keys
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /es/tracing/guide/#tutorials-enabling-tracing
[5]: /es/feature_flags/implementation_patterns/serverless/
[7]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /es/feature_flags/concepts/configuration_sources/
[9]: /es/feature_flags/server/nodejs/
[10]: /es/feature_flags/server/java/
[11]: /es/feature_flags/server/python/

[6]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[12]: /es/feature_flags/server/java/#use-agent-delivery
[13]: /es/feature_flags/guide/apm_trace_enrichment/
[14]: /es/feature_flags/concepts/configuration_sources/#activation-and-billing

[15]: /es/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[16]: /es/feature_flags/server/java/#collect-traces-with-flag-evaluations
[17]: /es/feature_flags/implementation_patterns/opentelemetry/#option-b-run-the-datadog-sdk-alongside-opentelemetry
[18]: /es/feature_flags/concepts/opt_out/
[19]: /es/feature_flags/guide/server_evaluation_events/
[20]: /es/feature_flags/concepts/evaluation_context/#attribute-limits
[21]: /es/feature_flags/#how-feature-flags-sdks-work
[22]: /es/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[23]: /es/feature_flags/concepts/configuration_sources/#agent-availability