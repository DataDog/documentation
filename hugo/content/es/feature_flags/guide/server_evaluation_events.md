---
description: Comprenda los eventos de evaluación de marcadores, sus controles de privacidad
  y la entrega de eventos con los SDK de servidor de Datadog Feature Flags.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /feature_flags/concepts/configuration_sources/
  tag: Concepto
  text: Fuentes de configuración del SDK del servidor
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
title: Eventos de evaluación de marcadores del lado del servidor y privacidad
---
## Descripción general {#overview}

Los SDK de servidor de Datadog Feature Flags pueden enviar eventos agregados de evaluación de marcadores a Datadog a través de Event Platform Proxy (EVP) o mediante ingesta directa. Estos eventos cuentan las evaluaciones, incluidas las evaluaciones que devuelven el valor predeterminado proporcionado por el llamador. El SDK procesa por lotes y envía eventos en segundo plano; la evaluación de marcadores utiliza la configuración local.

Utilice estas versiones del SDK o posteriores para el comportamiento de privacidad de los eventos de evaluación descrito en esta guía. Para Node.js, utilice la versión indicada o posterior dentro de la misma línea de versión principal:

| SDK | Versión mínima | Entrega de eventos |
|---|---|---|
| Node.js `dd-trace` | 6.20.0 (6.x) o 5.131.0 (5.x) | Relay local con respaldo directo |
| Java `dd-openfeature` y `dd-java-agent` | 1.68.0 | Relay local con respaldo directo |
| Python `ddtrace` | 4.16.0 | Relay local con respaldo directo |
| Go `dd-trace-go/v2` | 2.11.0 | Relay local con respaldo directo |
| Ruby `datadog` | 2.46.0 | Se requiere relay local; sin respaldo directo |
| PHP `dd-trace-php` | 1.27.0 | Se requiere Agent; sin respaldo directo |

El respaldo directo requiere la fuente de configuración `agentless`. PHP utiliza Agent Remote Configuration y admite eventos de evaluación a través del cliente nativo de PHP y OpenFeature.

Las versiones del proveedor de .NET hasta `Datadog.FeatureFlags.OpenFeature` 2.3.2 no emiten eventos de evaluación de flags de EVP. Consulte la [configuración de .NET][7] para la entrega de configuración, exposiciones de experimentos y métricas de evaluación OTLP.

Esta guía no describe la telemetría de los SDK del lado del cliente.

## Elija la telemetría que necesita {#choose-the-telemetry-you-need}

| Señal | Propósito | Configuración |
|---|---|---|
| Eventos de evaluación de marcadores EVP | Contar las evaluaciones de marcadores e informar los resultados de la evaluación | Habilitados de forma predeterminada en las versiones enumeradas anteriormente. Establezca `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` para deshabilitar la recopilación. |
| Eventos de exposición a experimentos | Asociar un sujeto con una variación de experimento | Separados de los conteos de evaluación; emitidos para marcadores asociados con experimentos. |
| `feature_flag.evaluations` Métrica OTLP | Graficar las evaluaciones como una métrica de OpenTelemetry | Configure la [ruta de exportación de métricas][1] por separado. |
| Enriquecimiento de trazas APM | Adjuntar los marcadores evaluados a las trazas | Configure el [enriquecimiento de trazas APM][2] por separado. |

Para deshabilitar solo los eventos de evaluación de marcadores EVP, establezca esta variable en el entorno de la aplicación y luego inicie o reinicie la aplicación:

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Esta configuración deja sin cambios la evaluación local de marcadores, las exposiciones a experimentos, el enriquecimiento de trazas y las métricas de evaluación OTLP. No detiene el sondeo de configuración ni las [solicitudes de configuración][3] asociadas. Para deshabilitar también el proveedor y la entrega de configuración, establezca `DD_FEATURE_FLAGS_ENABLED=false`. Para PHP 1.27.0, use `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=false`.

## Privacidad de eventos de evaluación {#evaluation-event-privacy}

Para incluir las claves de segmentación originales y el contexto de evaluación en los eventos de evaluación de marcadores EVP, establezca `observe_full_evaluation_data` en `true` para el entorno mediante la [API de Feature Flags][8]. El SDK recibe esta configuración a través de las actualizaciones de configuración de marcadores. Configurarlo en el contexto de evaluación de su aplicación no tiene ningún efecto.

| `observe_full_evaluation_data` (API de Feature Flags) | Clave de segmentación en eventos de evaluación de marcadores de EVP | Contexto de evaluación en eventos de evaluación de marcadores de EVP |
|---|---|---|
| `false`, ausente o no es un valor booleano `true` | Resumen SHA-256 sin sal con un prefijo `sha256_`. | Omitido. |
| `true` | Los eventos pueden incluir la clave de segmentación original. | Los eventos pueden incluir una instantánea limitada de los atributos de evaluación. |

El SDK utiliza el valor `observe_full_evaluation_data` capturado en el momento de la evaluación. Un cambio de configuración posterior no reescribe los eventos que ya están en cola para su entrega. Cuando se alcanzan los límites de agregación, el SDK puede omitir las claves de segmentación y el contexto para limitar el uso de memoria. Conserva los recuentos agregados, incluso cuando la recopilación completa de datos está habilitada.

El hashing seudonimiza las claves de segmentación. Las claves idénticas producen hashes idénticos, lo que le permite correlacionar las evaluaciones para el mismo sujeto.

Estos controles se aplican a los eventos de evaluación de marcadores de EVP. No ocultan información confidencial en los registros de la aplicación, las cargas útiles de exposición a experimentos ni otra telemetría. Revise los atributos que incluye en los contextos de evaluación antes de habilitar la recopilación completa de datos. No incluya contraseñas, claves de API u otros secretos.

## Beneficios de los datos de evaluación completos {#benefits-of-full-evaluation-data}

Establezca `observe_full_evaluation_data` en `true` para cada entorno a fin de incluir las claves de segmentación originales y los atributos de evaluación en los eventos de evaluación de marcadores de EVP. Esto le brinda más detalles sobre cómo su aplicación utiliza los marcadores.

Use estos datos en Datadog para:

- Identificar qué sujetos evaluaron un marcador y qué variantes recibieron.
- Investigar resultados de evaluación inesperados usando los atributos proporcionados con la evaluación.
- Comparar patrones de evaluación entre grupos definidos por atributos que usted proporcionó, como el plan de suscripción, la región o la versión de la aplicación.

## Entrega de eventos y respaldo directo {#event-delivery-and-direct-fallback}

La entrega de configuración y la entrega de eventos utilizan conexiones separadas. La carga exitosa de marcadores desde la CDN no confirma que la telemetría pueda llegar a Datadog.

Con `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`, los SDK que admiten el respaldo directo prefieren un relay de EVP local compatible. Si no hay una ruta compatible disponible, pueden enviar eventos directamente a `https://event-platform-intake.<DD_SITE>` usando la `DD_API_KEY` de la aplicación.

Para la entrega directa:

1. Use un SDK que admita el respaldo directo, en una versión listada en la tabla [Descripción general](#overview).
2. Configure `DD_API_KEY`, `DD_SITE` y `DD_ENV` en el proceso de la aplicación, como se describe en [configuración sin agente][5]. Almacene la clave de API en un administrador de secretos.
3. Permita HTTPS saliente hacia la ingesta de eventos para el sitio de Datadog seleccionado, además del punto de conexión de configuración de marcadores.
4. Inicialice el proveedor usando las [instrucciones de configuración específicas del lenguaje][9].

La configuración personalizada de `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` cambia solo el punto de conexión de configuración. No redirige la entrega de eventos. Sin una clave de API de la aplicación, un punto de conexión de configuración personalizado puede servir flags, pero la entrega directa de eventos no está disponible.

Con `remote_config`, la entrega de eventos sigue estando respaldada por el Agent. Proporcionar una clave de API de aplicación no habilita el respaldo directo en este modo. Ruby 2.46.0 requiere un relay local compatible para eventos con cualquiera de las fuentes de configuración. PHP 1.27.0 requiere entrega respaldada por el Agent tanto para la configuración como para los eventos. Consulte la [configuración de telemetría sin servidor][6] para conocer los requisitos del relay.

### Límites de entrega {#delivery-limits}

La entrega de eventos se realiza en la medida de lo posible. Los eventos pendientes pueden perderse cuando un proceso termina abruptamente, un runtime se congela, un búfer se llena o la red no está disponible.

Python 4.16.0 y Go 2.11.0 pueden reintentar un lote directamente después de recibir una respuesta HTTP local `404` o `405`. Una falla de conexión confirmada antes del envío también puede activar este reintento. Un tiempo de espera o un reinicio de la conexión pueden dejar la entrega en incertidumbre. El SDK no vuelve a enviar ese lote a través de la ingesta directa cuando el receptor local podría haberlo aceptado ya. Los lotes posteriores pueden usar la ingesta directa. No trate la alternativa directa como una cola de eventos duradera ni como una garantía de que cada evaluación se entregue.

Para Node.js, mantenga `dd-trace` fuera de un paquete de aplicación de un solo archivo y haga que su paquete instalado esté disponible en tiempo de ejecución. El worker de eventos de evaluación necesita su archivo JavaScript y sus dependencias. Si no puede cargarse, los eventos de evaluación se desactivan para ese proveedor mientras continúan la evaluación local de flags y las exposiciones a experimentos.

## Verifique la configuración {#verify-the-setup}

1. Confirme la versión del SDK y la fuente de configuración seleccionada.
2. Inicialice el proveedor y evalúe una flag habilitada que no sea de producción con una clave de segmentación no confidencial.
3. Abra la página de detalles de la flag en Datadog y seleccione el entorno y el rango de tiempo utilizados para su prueba. En el gráfico **Evaluations**, seleccione **Total** y confirme que los datos aparezcan para su fuente de SDK de servidor.

   **Nota**: Espere un tiempo para que el SDK envíe su lote y para que Datadog lo procese. Los datos de un navegador u otro SDK no confirman la entrega desde la aplicación de servidor que está probando.

   Utilice **Total** para verificar el volumen de evaluación. Utilice **Unique** para ver los conteos agregados por clave de segmentación, como se muestra a continuación. Revise las etiquetas `source.name` para identificar los datos de su SDK de servidor.

   {{< img src="feature_flags/guide/server_evaluation_events/evaluations_graph.png" alt="Gráfico de Evaluations en modo Unique que muestra los datos del SDK de servidor agrupados por variante y fuente de SDK" style="width:100%;" >}}

4. Revise los registros de la aplicación en busca de errores de transporte de eventos. Un proveedor listo confirma la entrega de la configuración, no la entrega de eventos.
5. Confirme que `DD_FLAGGING_EVALUATION_COUNTS_ENABLED` no sea `false` cuando necesite eventos de evaluación de flags de EVP.
6. Verifique el valor de `observe_full_evaluation_data` del entorno en la [respuesta de la API del entorno][4] al solucionar problemas de atributos de segmentación faltantes. Espere un tiempo para que se realice una actualización de configuración exitosa. El sondeo Agentless tiene un intervalo predeterminado de 30 segundos; la entrega respaldada por el Agent utiliza el intervalo de actualización de Remote Configuration del Agent. Consulte [ajustes de configuración][5] para ver las opciones de sondeo.
7. Valide por separado las exposiciones a experimentos y la métrica OTLP si su aplicación utiliza ambos.

Los conteos de eventos de evaluación de flags de EVP están disponibles con cualquiera de los valores de `observe_full_evaluation_data`. Configurarlo en `true` habilita los datos adicionales de clave de segmentación y contexto de evaluación descritos anteriormente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /es/feature_flags/guide/apm_trace_enrichment/
[3]: /es/feature_flags/concepts/configuration_sources/#activation-and-billing
[4]: /es/api/latest/feature-flags/#get-an-environment
[5]: /es/feature_flags/concepts/configuration_sources/#use-agentless-delivery
[6]: /es/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[7]: /es/feature_flags/server/dotnet/
[8]: /es/api/latest/feature-flags/#update-an-environment
[9]: /es/feature_flags/server/