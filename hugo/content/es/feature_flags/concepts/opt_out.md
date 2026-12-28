---
description: Comprenda los controles a nivel de sujeto para la telemetría de evaluación
  de flags y la participación en experimentos en aplicaciones cliente y servidor.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /feature_flags/concepts/experiments/
  tag: Documentación
  text: Feature Flags y experimentos
- link: /feature_flags/concepts/evaluation_context/
  tag: Documentación
  text: Contexto de evaluación
title: Exclusión de evaluación de flags y Experimentation
---
## Descripción general {#overview}

Las aplicaciones pueden tener preferencias separadas para la recopilación de telemetría de evaluación de flags y la participación en experimentos. La exclusión de evaluación de flags controla la recopilación de datos de evaluación de flags. La exclusión de Experimentation controla qué asignaciones de experimentos pueden asignar variantes a un sujeto.

Estos controles son independientes. Suprimir la telemetría de evaluación de flags no excluye a un sujeto de los experimentos. Excluir a un sujeto de los experimentos no suprime la telemetría de evaluación de flags.

Esta página describe los conceptos compartidos para las integraciones de SDK de cliente y servidor. El soporte, los nombres de configuración y el comportamiento de actualización de contexto dependen del SDK y la versión. Antes de usar un control, consulte las tablas en la sección de [soporte de SDK](#sdk-support). Cada guía de SDK proporciona configuración y ejemplos.

## Soporte de SDK {#sdk-support}

### SDK de cliente {#client-sdks}

Los controles tienen diferentes versiones mínimas de SDK:

| SDK | Exclusión de telemetría de evaluación de flags | Exclusión de Experimentation |
| --- | --- | --- |
| [Browser][2] (`@datadog/openfeature-browser`) | `2.2.0` | `2.2.0` |
| [iOS][4] (`DatadogFlags`) | `3.21.0` | `3.22.0` |
| [Android][5] (`dd-sdk-android-flags` y `dd-sdk-android-flags-openfeature`) | `3.16.0` | `3.17.0` |

Utilice los artefactos de Android Flags y OpenFeature de la misma versión. La exclusión de Experimentation para asignaciones precalculadas también requiere que el servicio de entrega admita la política seleccionada.

### SDK de servidor {#server-sdks}

Los controles tienen diferentes versiones mínimas de SDK:

| SDK | Exclusión de telemetría de evaluación de flags | Exclusión de Experimentation |
| --- | --- | --- |
| [Go][6] (`dd-trace-go/v2`) | `2.12.0` | `2.12.0` |
| [Java][7] (`dd-openfeature`) | `1.68.0` | `1.69.0` |
| [Ruby][8] (`datadog`) | `2.47.0` | `2.49.0` |

Los tres SDK de servidor admiten los modos de exclusión inmediata y de exclusión solo de experimentos futuros en las versiones indicadas.

La configuración también puede marcar los despliegues porcentuales y los experimentos completados que aún se aleatorizan como elegibles para exclusión. La exclusión de Experimentation no fuerza una variante de control.

## Elija un control {#choose-a-control}

Una *evaluación* lee un valor de flag. Una *exposición* registra la variante de experimento asignada a un sujeto. Una *asignación* define cómo las reglas de segmentación asignan variantes de flag.

| Objetivo | Control | Efecto en los valores de flag | Efecto en las exposiciones de experimento |
| --- | --- | --- | --- |
| Suprimir la telemetría de evaluación de flags para un sujeto | Exclusión de evaluación de flags | El control no anula los valores de flag. | Las exposiciones permanecen habilitadas. |
| Retirar a un sujeto de las asignaciones de experimentos | Exclusión inmediata de Experimentation | Omitir las asignaciones de experimentos y continuar con las asignaciones habituales de funcionalidades. | Las asignaciones omitidas no producen exposiciones. |
| Excluir las asignaciones de experimentos activadas a partir de la marca de tiempo de preferencia de un sujeto | Exclusión solo para experimentos futuros | Las asignaciones de experimentos anteriores siguen siendo elegibles; omitir las asignaciones posteriores. | Las asignaciones anteriores elegibles aún pueden producir exposiciones. |

Utilice ambos controles si la aplicación requiere ambos comportamientos. No utilice la configuración de registro de exposición como sustituto de la exclusión de la experimentación. Deshabilitar el registro de exposición detiene los registros de exposición, pero no evita la asignación de experimentos.

## Exclusión de evaluación de flags {#flag-evaluation-opt-out}

La exclusión de evaluación de flags a nivel de sujeto requiere la activación explícita del SDK. Las integraciones de navegador, iOS y OpenFeature utilizan el valor booleano `true` en el atributo `dd_evaluation_telemetry_opt_out` del contexto de evaluación. Los atributos faltantes, `false` y otros tipos no activan la supresión. Por ejemplo, la cadena `'true'` no es un booleano `true`.

Para el cliente nativo de Android, utilice `setEvaluationTelemetryOptOut(true)`. Su contexto de segmentación contiene cadenas, por lo que un atributo de contexto de cadena no puede activar la supresión de telemetría.

El control suprime los nuevos eventos de evaluación, los conteos de evaluación agregados, las métricas de evaluación y las anotaciones automáticas de RUM o de tramos de traza cuando el SDK las proporciona. No suprime las exposiciones ni cambia la elegibilidad para el experimento. No elimina los eventos en cola ni las anotaciones de RUM existentes.

El control en sí no cambia la segmentación ni los valores de los flags. Si las reglas de segmentación utilizan el atributo de exclusión voluntaria, cambiar su valor puede cambiar las asignaciones. El comportamiento de actualización del contexto depende del SDK.

Para reanudar la telemetría de evaluación de flags, establezca el atributo en `false` o elimínelo a través de la API de actualización de contexto del SDK. Para Android nativo, llame a `setEvaluationTelemetryOptOut(false)`. Conserve el identificador del sujeto y otros atributos de segmentación.

### Configuración de telemetría para todo el cliente {#client-wide-telemetry-settings}

La configuración de todo el cliente determina qué integraciones de telemetría se ejecutan para el cliente. La exclusión a nivel de sujeto suprime selectivamente la telemetría de evaluación de flags para un sujeto. No habilita una integración que la aplicación haya deshabilitado.

Por ejemplo, deshabilitar el seguimiento de evaluación agregada para el cliente detiene esos conteos para cada sujeto. La exclusión de evaluación de flags a nivel de sujeto permite mantener el seguimiento de los sujetos que no han optado por la exclusión.

Consulte [Opciones de telemetría por plataforma][3] para ver la configuración de todo el cliente.

## Modos de exclusión voluntaria de Experimentation {#experimentation-opt-out-modes}

La aplicación selecciona una política de Experimentation y almacena la marca de tiempo de preferencia de cada sujeto. El atributo de contexto `dd_experimentation_opt_out_at` lleva esa marca de tiempo. Omita el atributo para los sujetos que no han optado por la exclusión.

| Modo | Comportamiento |
| --- | --- |
| Deshabilitado | Ignorar el atributo de exclusión voluntaria. |
| Inmediato | Omita toda asignación que registre exposiciones a experimentos cuando exista una marca de tiempo de preferencia válida. |
| Solo experimentos futuros | Mantenga las asignaciones que registran exposiciones y que se activaron estrictamente antes de la marca de tiempo de preferencia. Omita las asignaciones activadas en ese momento o después, o que no tengan metadatos de activación. |

La política se aplica a variantes de control, variantes de tratamiento y asignaciones de experimento del 100%. Los grupos de exclusión del navegador siguen la misma política. La evaluación continúa con las asignaciones habituales de funcionalidades, en el orden existente. Si ninguna coincide, el SDK devuelve el valor predeterminado de la aplicación.

### Retiro inmediato {#immediate-withdrawal}

El modo inmediato excluye al sujeto tan pronto como el SDK aplica la preferencia. No espera hasta la marca de tiempo. Una marca de tiempo futura válida también causa la exclusión inmediata.

Un sujeto que ya recibió una variante de experimento puede recibir un valor diferente después del retiro. Tenga en cuenta este cambio al interpretar los resultados del experimento. La exclusión voluntaria no elimina exposiciones previas ni reescribe el historial del experimento.

### Solo experimentos futuros {#future-experiments-only}

Este modo compara el tiempo de activación de la asignación con la marca de tiempo de preferencia del sujeto. No verifica si el sujeto se inscribió previamente.

Por ejemplo, un sujeto opta por excluirse en `2026-10-19T12:00:00Z`:

- Una asignación activada en `2026-10-18T12:00:00Z` sigue siendo elegible, incluso si el sujeto nunca la ha recibido.
- Una asignación activada exactamente en `2026-10-19T12:00:00Z` está excluida.
- Una asignación activada después de ese momento está excluida.
- Una asignación sin metadatos de activación está excluida.

El límite se aplica de inmediato. Un límite futuro permite asignaciones activadas antes de ese límite; no programa un cambio de preferencia futuro.

### Almacene y actualice la preferencia {#store-and-update-the-preference}

Almacene la marca de tiempo cuando el sujeto tome la decisión de preferencia. Reutilice esa marca de tiempo en los reinicios de la aplicación y en los clientes que comparten la preferencia. Generar una nueva marca de tiempo en cada inicialización cambia qué experimentos siguen siendo elegibles en el modo de solo experimentos futuros.

Use una marca de tiempo con zona horaria, como `2026-10-19T12:00:00Z`. Siga los requisitos de validación de marca de tiempo del SDK. No use valores booleanos ni una cadena vacía para este atributo.

Mantenga el identificador del sujeto, como `targetingKey`, sin cambios al actualizar la preferencia. Para permitir la experimentación nuevamente, elimine el atributo de marca de tiempo a través de la API de actualización de contexto del SDK.

Para asignaciones precalculadas, el servicio de entrega debe admitir la política seleccionada. El cliente debe obtener las asignaciones para el contexto actualizado. Consulte la guía del SDK sobre el comportamiento de actualización, caché y errores antes de elegir los valores predeterminados de la aplicación.

## Configure los SDK de servidor {#configure-server-sdks}

Configure el proveedor antes de la inicialización. Luego, proporcione las preferencias del sujeto en el contexto de cada evaluación. Utilice un contexto local para cada solicitud cuando el SDK lo admita. No reemplace un contexto global compartido para solicitudes individuales.

En los SDK de servidor, estos ajustes de implementación activan el soporte de forma independiente:

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

El primer ajuste habilita el atributo de telemetría booleano; no suprime la telemetría para cada sujeto. El segundo ajuste selecciona la política de experimentación. Ambos controles están deshabilitados de forma predeterminada. Las opciones de proveedor explícitas tienen prioridad cuando están disponibles.

Para cada sujeto que opte por no participar, proporcione el valor booleano `true` y la marca de tiempo almacenada en los atributos de contexto correspondientes. Para reanudar la telemetría, proporcione el valor booleano `false` o elimine el atributo de su capa de contexto correspondiente. Para permitir la experimentación nuevamente, elimine la marca de tiempo de su capa de contexto correspondiente. Omitir un atributo de una evaluación no elimina un valor heredado. No envíe `null` ni una cadena vacía como valor de aceptación.

Después de que el proveedor reciba una configuración válida, los modos de experimentación habilitados rechazan las marcas de tiempo con formato incorrecto con un error de contexto no válido y devuelven el valor predeterminado de la aplicación. El modo deshabilitado ignora el atributo de marca de tiempo. Solo los SDK que admiten el modo de solo experimentos futuros aceptan `future_experiments_only`.

## Alcance de estos controles {#scope-of-these-controls}

Estos controles no reemplazan el sistema de consentimiento de la aplicación. La aplicación es responsable de la recopilación, el almacenamiento y la propagación de las preferencias a cada cliente.

Las solicitudes de asignación y las exposiciones permitidas aún pueden contener datos del sujeto. Ninguno de los controles deshabilita la telemetría no relacionada de la aplicación ni los hooks definidos por el cliente. Configure otras integraciones del SDK por separado cuando la aplicación requiera controles de recopilación más amplios.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/client/
[2]: /es/feature_flags/client/javascript/#control-flag-evaluation-telemetry-and-experiment-participation
[3]: /es/feature_flags/client/#telemetry-options-by-platform

[4]: /es/feature_flags/client/ios/#control-flag-evaluation-telemetry-and-experiment-participation
[5]: /es/feature_flags/client/android/#control-flag-evaluation-telemetry-and-experiment-participation

[6]: /es/feature_flags/server/go/#control-flag-evaluation-telemetry-and-experiment-participation
[7]: /es/feature_flags/server/java/#control-flag-evaluation-telemetry-and-experiment-participation
[8]: /es/feature_flags/server/ruby/#control-flag-evaluation-telemetry-and-experiment-participation