---
description: Conozca los evaluadores Goal Completeness y Agent Task Completion que
  Datadog ejecuta para usted.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Conozca los evaluadores personalizados de LLM-as-a-judge
- link: /llm_observability/quickstart/terms/
  tag: Documentación
  text: Conozca los términos y conceptos de Agent Observability
title: Evaluadores proporcionados por Datadog
---
<div class="alert alert-info">Los evaluadores proporcionados por Datadog están en versión preliminar.</div>

## Descripción general {#overview}

Datadog proporciona dos evaluadores iniciales para agentes. Se ejecutan en las trazas tan pronto como su aplicación las envía, sin configuración y sin una cuenta de proveedor de LLM. Datadog los ejecuta con su propia cuenta de LLM y no le factura las llamadas de evaluación.

Los evaluadores proporcionados por Datadog muestran una insignia {{< ui >}}Provided by Datadog{{< /ui >}} en [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1].

| Evaluador | Nombre de la evaluación | Pregunta que responde |
|---|---|---|
| Goal Completeness | `datadog_goal_completeness` | ¿El agente abordó completamente todo lo que el usuario solicitó? |
| Agent Task Completion | `datadog_task_completeness` | ¿El agente terminó la tarea que se propuso hacer? |

## Cómo evalúan {#how-they-evaluate}

Ambos evaluadores son evaluadores de LLM-as-a-judge con alcance de traza. De forma predeterminada, cada uno se ejecuta en el 5 % de las trazas de una aplicación y lee cada tramo de la traza.

Cada evaluación devuelve uno de tres resultados:

| Resultado | Goal Completeness | Agent Task Completion |
|---|---|---|
| `true` | Existe suficiente evidencia de que el objetivo se completó. | Cada tarea que el agente asumió alcanzó un estado finalizado. |
| `false` | Existe suficiente evidencia de que el objetivo no se completó. | Al menos una tarea que el agente asumió no finalizó. |
| `unjudgeable` | La evidencia no respalda ni `true` ni `false`. | La evidencia no respalda ni `true` ni `false`. |

`true` y `unjudgeable` cuentan como aprobados: una traza sin nada que evaluar no es un fallo del agente. Cada resultado incluye el razonamiento que lo respalda, y Goal Completeness también registra el objetivo que infirió.

### Trazas que no se evalúan {#traces-that-are-not-evaluated}

Datadog omite una traza cuando:

- No tiene ningún tramo de LLM.
- Su entrada o salida de LLM está oculta.
- Está etiquetada como `disable_data_logging:true`.
- Tiene 5.000 tramos o más.
- Su contenido es mayor a 1 MB.

## Límite diario {#daily-limit}

Datadog ejecuta hasta 5.000 llamadas de evaluación por organización en cualquier ventana móvil de 24 horas, compartidas por ambos evaluadores. Cuando su organización alcanza el límite, Datadog pausa los evaluadores: la lista {{< ui >}}Evaluators{{< /ui >}} muestra {{< ui >}}Daily limit reached{{< /ui >}}, y la página del evaluador muestra una advertencia. Se reanudan a medida que vuelve a haber disponibilidad dentro de la ventana de 24 horas.

Para mantener un evaluador en ejecución más allá del límite, seleccione su propia cuenta de LLM para él. Las llamadas de evaluación utilizan entonces su cuenta y la facturación de su proveedor.

## Personalice o deshabilite {#customize-or-disable}

Abra un evaluador de la lista {{< ui >}}Evaluators{{< /ui >}} para modificarlo en una aplicación:

- Edite el prompt, la tasa de muestreo o los filtros. El evaluador muestra una insignia {{< ui >}}Customized{{< /ui >}} para esa aplicación.
- Haga clic en {{< ui >}}Reset to Datadog default{{< /ui >}} para descartar sus cambios. El evaluador permanece habilitado o deshabilitado tal como está.
- Deshabilite el evaluador para la aplicación.
- Ejecute una prueba o una prueba automática desde la página del evaluador antes de guardar.

## Investigue las fallas {#investigate-failures}

Desde la página de resultados de un evaluador, haga clic en {{< ui >}}Investigate with Insights{{< /ui >}} para agrupar las evaluaciones fallidas en patrones de falla y sugerir correcciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations