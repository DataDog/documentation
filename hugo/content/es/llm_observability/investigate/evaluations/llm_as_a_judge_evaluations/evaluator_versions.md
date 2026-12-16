---
description: Lleve un registro de cada cambio en un evaluador personalizado como una
  versión numerada, compare versiones, restaure una anterior y filtre los resultados
  de evaluación por versión.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Evaluadores personalizados de LLM-as-a-Judge
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: Documentación
  text: Creación de plantillas de prompt
title: Versiones del evaluador
---
Datadog mantiene una versión numerada de cada cambio que guarda en un evaluador personalizado. Cada resultado de evaluación registra la versión que lo produjo, por lo que puede:

- Ver qué cambió entre dos versiones de un evaluador
- Comparar el rendimiento de dos versiones con sus datos
- Restaurar una versión anterior si un cambio empeoró los resultados
- Filtrar los resultados de evaluación para mostrar solo los de una versión

Las versiones se aplican a los evaluadores personalizados. Los [evaluadores administrados][1] no tienen versiones.

## Cómo se crean las versiones {#how-versions-are-created}

Guardar un evaluador crea una versión. Solo una versión, la versión publicada, se ejecuta en sus datos a la vez.

- {{< ui >}}Save and Publish{{< /ui >}}: Guarda sus cambios como una nueva versión y la publica. La nueva versión comienza a ejecutarse y la versión publicada anteriormente se detiene.
- {{< ui >}}Save as Draft{{< /ui >}}: Guarda sus cambios como una nueva versión sin publicarla. La versión publicada sigue ejecutándose y el borrador no produce resultados. Un evaluador tiene como máximo un borrador. Guardar el borrador nuevamente lo actualiza en lugar de crear otra versión.
- {{< ui >}}Publish{{< /ui >}}: Cuando visualiza un borrador, el botón {{< ui >}}Save and Publish{{< /ui >}} dice {{< ui >}}Publish{{< /ui >}}. Al seleccionarlo, el borrador se convierte en la versión publicada.
- {{< ui >}}Enable{{< /ui >}} y {{< ui >}}Disable{{< /ui >}}: En el menú de opciones del evaluador, {{< ui >}}Enable{{< /ui >}} y {{< ui >}}Disable{{< /ui >}} inician o detienen el evaluador sin crear una versión.

El editor muestra si la versión que está viendo es {{< ui >}}Published{{< /ui >}} o {{< ui >}}Draft{{< /ui >}}.

## Ver historial de versiones {#view-version-history}

1. En Datadog, vaya a la [página de evaluadores][2] de Agent Observability y abra un evaluador personalizado.
1. En el menú de opciones del evaluador, seleccione {{< ui >}}Version History{{< /ui >}}.

El panel enumera todas las versiones del evaluador, de la más reciente a la más antigua, con la fecha en que se guardó cada una y los cambios realizados. Seleccione una versión para ver su configuración.

Para cargar una versión en el editor, seleccione {{< ui >}}Open in Editor{{< /ui >}}. Las versiones anteriores se abren en modo de solo lectura. Para editar una versión anterior, restáurela primero.

## Comparar dos versiones {#compare-two-versions}

1. En {{< ui >}}Version History{{< /ui >}}, seleccione {{< ui >}}Compare{{< /ui >}}.
1. Seleccione las dos versiones que desea comparar.

La comparación muestra las diferencias entre las dos configuraciones, como cambios en el prompt, el modelo o el contexto de la evaluación. También muestra el rendimiento de cada versión, incluido el volumen de evaluación, la tasa de aprobación, el costo y el uso de tokens. Para cambiar la versión que aparece en cada lado, seleccione {{< ui >}}Swap versions{{< /ui >}}.

## Restaurar una versión {#restore-a-version}

1. En {{< ui >}}Version History{{< /ui >}}, busque la versión a la que desea volver.
1. Seleccione {{< ui >}}Restore this version{{< /ui >}}.

Datadog publica la configuración restaurada como una nueva versión. Las versiones anteriores nunca se modifican, por lo que el historial sigue mostrando cada versión que guardó.

Si el evaluador tiene un borrador, Datadog le pide que confirme. Restaurar una versión reemplaza el borrador.

## Filtrar resultados por versión {#filter-results-by-version}

En las pestañas {{< ui >}}Results{{< /ui >}} y {{< ui >}}Health{{< /ui >}} del evaluador, utilice el selector {{< ui >}}Version{{< /ui >}} para mostrar los resultados de una versión. De forma predeterminada, las pestañas muestran {{< ui >}}All versions{{< /ui >}}. La versión publicada está etiquetada como {{< ui >}}(published){{< /ui >}}.

El selector aparece después de que un evaluador tiene al menos dos versiones publicadas. Los borradores no aparecen en la lista, porque no producen resultados. Los gráficos marcan el punto donde aparece el primer resultado de cada versión, para que pueda ver cuándo entró en vigor un cambio.

Para consultar o visualizar resultados de una versión en otra parte de Agent Observability, utilice la sintaxis `@evaluation.<evaluation_name>.eval_version`.

Por ejemplo:

```
@evaluation.helpfulness-check.eval_version:3
```

Los resultados producidos antes de que un evaluador tuviera versiones no incluyen una versión.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/investigate/evaluations/managed_evaluations
[2]: https://app.datadoghq.com/llm/evaluations