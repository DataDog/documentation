---
aliases:
- /es/llm_observability/evaluations/end_user_feedback/
- /es/llm_observability/configure/evaluations/end_user_feedback/
description: Envíe comentarios de usuarios finales a Agent Observability y conéctelos
  a tramos, trazas, sesiones o entidades externas.
further_reading:
- link: /llm_observability/instrument/api/#evaluations-api
  tag: Documentación
  text: Obtenga más información sobre la Evaluations API
- link: /llm_observability/investigate/evaluations/external_evaluations
  tag: Documentación
  text: Aprenda sobre el envío de evaluaciones externas
- link: /llm_observability/investigate/annotation_queues
  tag: Documentación
  text: Obtenga más información sobre las Annotation Queues
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: Blog
  text: Depure y evalúe su aplicación de IA desde su agente de codificación con Datadog
    Agent Observability
title: Comentarios de usuarios finales
---
## Descripción general {#overview}

Los comentarios de usuarios finales recogen los aportes de los usuarios de su aplicación LLM en Agent Observability. Los ejemplos incluyen calificaciones de pulgar hacia arriba o hacia abajo, si un usuario aceptó el cambio de un agente y comentarios de texto libre sobre una respuesta.

Los comentarios son diferentes de una evaluación. Use comentarios para las señales enviadas por un usuario final. Use [evaluaciones externas][1] para los resultados producidos por su propia lógica de evaluación, donde no es relevante quién envió la evaluación. Use [Annotation Queues][2] para flujos de trabajo de revisión estructurados ejecutados por su equipo.

Los comentarios enviados aparecen al ver sesiones, trazas o tramos de Agent Observability.

## Enviar comentarios {#submit-feedback}

Envíe comentarios con la [Evaluations API][3] configurando `event_kind` en `feedback`.

Los eventos de comentarios requieren:

- `event_kind: "feedback"`
- `submitter.id`, que identifica al usuario o agente que envió el comentario
- Exactamente un campo de destino: `span_id`, `trace_id`, `session_id` o `feedback_join_key`
- Un campo de valor que coincida con `metric_type`

Los eventos de comentarios no deben incluir `join_on`. Si se omite `eval_scope`, Datadog lo infiere del campo de destino. Si se proporciona `eval_scope`, debe coincidir con el destino seleccionado.

### Definir el destino de los comentarios {#target-feedback}

| Destino | Campo | Cuándo usarlo |
|--------|-------|----------|
| Tramo | `span_id` | El comentario se aplica a un solo tramo. |
| Traza | `trace_id` | El comentario se aplica a una traza completa. |
| Sesión | `session_id` | El comentario se aplica a una sesión completa. |
| Entidad externa | `feedback_join_key` | El comentario se aplica a una entidad definida por el cliente, como un ID de incidente, ID de informe, ID de tarea o ID de verificación de lanzamiento. |

### Usar una clave de unión de comentarios {#use-a-feedback-join-key}

Use `feedback_join_key` cuando los comentarios no estén vinculados a un solo tramo, traza o sesión. Primero, enriquezca sus tramos con la etiqueta `feedback_join_key` relacionada con la entidad externa utilizando el flujo de trabajo [Enriching spans][4] del SDK o la [Spans API][5]. Luego, envíe comentarios con la misma `feedback_join_key`.

## Ejemplos {#examples}

### Enviar comentarios con una calificación de pulgar hacia abajo para un tramo {#submit-thumbs-down-feedback-for-a-span}

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "span_id": "20245611112024561111",
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "categorical",
          "label": "thumbs",
          "categorical_value": "down",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

### Enviar comentarios de texto libre con una clave de unión de comentarios {#submit-free-text-feedback-with-a-feedback-join-key}

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "feedback_join_key": "incident-123",
          "ml_app": "incident-agent",
          "timestamp_ms": 1765990800016,
          "metric_type": "text",
          "label": "user_comment",
          "text_value": "The investigation missed the customer impact.",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

## Analizar comentarios {#analyze-feedback}

Los comentarios son un tipo de evento dentro de la fuente de datos de LLM Observability, no una fuente de datos separada. Para crear un widget de panel para comentarios, cree el widget como lo haría para una evaluación, seleccione la fuente de datos **LLM Observability** y filtre por eventos de comentarios con `@event_kind:feedback`.

Para crear el widget con la API de Dashboards o Terraform, establezca la consulta de eventos `data_source` en `llm_observability` y utilice una consulta de búsqueda como la siguiente:

```
@event_type:eval-metric @event_kind:feedback @ml_app:<ML_APP_NAME>
```

Para buscar y filtrar tramos y trazas según los comentarios, utilice Trace Explorer. Consulte [Consultas de comentarios][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/investigate/evaluations/external_evaluations
[2]: /es/llm_observability/investigate/annotation_queues
[3]: /es/llm_observability/instrument/api/#evaluations-api
[4]: /es/llm_observability/instrument/sdk/?tab=python#enriching-spans
[5]: /es/llm_observability/instrument/api/?tab=model#spans-api
[6]: /es/llm_observability/investigate/querying/#feedback-queries