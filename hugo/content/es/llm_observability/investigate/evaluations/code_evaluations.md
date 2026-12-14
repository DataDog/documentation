---
description: Cree evaluadores personalizados que ejecuten una función de JavaScript
  en sus tramos, trazas o sesiones en lugar de llamar a un evaluador de LLM.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Conozca los evaluadores personalizados de LLM-as-a-judge
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: Documentación
  text: Referencia de plantillas de prompts
- link: /llm_observability/investigate/evaluations/managed_evaluations
  tag: Documentación
  text: Conozca los evaluadores gestionados
title: Evaluadores de código
---
## Descripción general {#overview}

Los evaluadores de código son evaluadores personalizados que ejecutan una función de JavaScript que usted escribe, en lugar de enviar un prompt a un evaluador de LLM. Úselos para comprobaciones que tengan una respuesta definida, tales como:

- Detectar resultados de herramientas vacíos o mal formados
- Comprobar si la entrada del usuario o la salida del modelo contiene una palabra clave
- Contar tramos, llamadas a herramientas o reintentos en una traza
- Calcular una tasa a partir de las trazas de una sesión

Debido a que no se llama a ningún LLM, los evaluadores de código no requieren una [cuenta de proveedor de LLM][1], no consumen tokens de LLM y devuelven el mismo resultado cada vez para la misma entrada.

Los evaluadores de código se ejecutan en los mismos contextos que los [evaluadores personalizados de LLM-as-a-judge][2]: tramo, traza y sesión. Los resultados aparecen en Agent Observability junto con sus otras evaluaciones.

## Crear un evaluador de código {#create-a-code-evaluator}

1. En Datadog, navegue a la página de [Evaluadores][3] de Agent Observability. Seleccione {{< ui >}}Create Evaluator{{< /ui >}}.
1. Comience a crear el evaluador de una de estas maneras:
   - En {{< ui >}}Templates{{< /ui >}}, seleccione una plantilla del grupo {{< ui >}}Code Evaluations{{< /ui >}}. El editor se abre con {{< ui >}}Type{{< /ui >}} configurado en {{< ui >}}Code (deterministic){{< /ui >}}.
   - En {{< ui >}}Scratch{{< /ui >}}, seleccione {{< ui >}}Code{{< /ui >}}. El editor se abre con {{< ui >}}Type{{< /ui >}} configurado en {{< ui >}}Code (deterministic){{< /ui >}} y una función inicial mínima.
1. Proporcione un {{< ui >}}Name{{< /ui >}} claro y descriptivo (por ejemplo, `empty-tool-result`). El nombre debe ser único dentro de su aplicación.
1. En {{< ui >}}Runs on{{< /ui >}}, seleccione la aplicación que desea evaluar, qué desea evaluar (tramo, traza o sesión) y la tasa de muestreo. Puede agregar más criterios de filtrado, por ejemplo, `@meta.span.kind:tool`, para evaluar solo los tramos de herramientas. Consulte [Definir el contexto de evaluación][4] para obtener más detalles.
1. (Opcional) Para cambiar su punto de partida, use el selector {{< ui >}}Template{{< /ui >}}:
   - {{< ui >}}Create from scratch{{< /ui >}}: Comienza desde una función mínima.
   - {{< ui >}}Empty tool result{{< /ui >}}: Marca las llamadas a herramientas que devuelven un resultado vacío.
   - {{< ui >}}User input contains text{{< /ui >}}: Comprueba si la entrada del usuario contiene una cadena determinada.

   Las plantillas tienen una versión para cada contexto. Si cambia el contexto antes de editar el código de la plantilla, el editor cambia a la versión de la plantilla para el nuevo contexto. El código que ha editado no se reemplaza.
1. Escriba o edite su función en {{< ui >}}Evaluation code{{< /ui >}}. Consulte [Escribir la función de evaluación](#write-the-evaluation-function).
1. Pruebe el evaluador usando el panel de la izquierda. Consulte [Probar y previsualizar](#test-and-preview).
1. Seleccione {{< ui >}}Publish{{< /ui >}} para comenzar a ejecutar el evaluador, o {{< ui >}}Save as Draft{{< /ui >}} para terminarlo más tarde.

Cuando {{< ui >}}Type{{< /ui >}} está configurado en {{< ui >}}Code (deterministic){{< /ui >}}, las secciones de modelo, prompt y salida del editor se ocultan, porque la función define toda la evaluación.

Puede cambiar un evaluador existente entre {{< ui >}}LLM judge{{< /ui >}} y {{< ui >}}Code (deterministic){{< /ui >}} con el selector {{< ui >}}Type{{< /ui >}}.

## Escriba la función de evaluación {#write-the-evaluation-function}

La función debe llamarse `__evalDeterministic`. Recibe un argumento, `data`, y devuelve el resultado de la evaluación:

```javascript
function __evalDeterministic(data) {
    return {
        value: true,
        assessment: "pass",
        reasoning: "Explain why the evaluation returned this value",
        metadata: { example_key: "example value" },
    };
}
```

### Datos de entrada {#input-data}

Las estructuras de los objetos `data` dependen del contexto de evaluación:

| Contexto | `data` | Campos de ejemplo |
|---|---|---|
| Tramo | El tramo | `data.name`, `data.span_id`, `data.meta.span.kind`, `data.meta.input.value`, `data.meta.output.value` |
| Traza | `{ spans: [...] }`, cada tramo en la traza | `data.spans[0].name`, `data.spans.filter((s) => s.meta?.span?.kind === "tool")` |
| Sesión | `{ session_id, traces: [{ trace_id, spans: [...] }] }`, cada traza en la sesión | `data.session_id`, `data.traces[0].spans` |

Para ver los campos exactos disponibles, seleccione {{< ui >}}Test Evaluator{{< /ui >}} > {{< ui >}}Test Manually{{< /ui >}}. Luego, seleccione un tramo, una traza o una sesión en el panel izquierdo del editor para ver su JSON.

Es posible que falten campos en algunos tramos. Utilice encadenamiento opcional (`?.`) y valores predeterminados (`??`) para evitar errores, por ejemplo `data.meta?.output?.value ?? ""`.

### Valor de retorno {#return-value}

El tipo de valor de retorno de su función determina el tipo de métrica de la evaluación:

| Valor de retorno | Tipo de métrica |
|---|---|
| `true` o `false` | Booleano |
| Un número | Puntaje |
| Una cadena no vacía | Categórica |
| Un objeto sin una clave `value` o `assessment` | JSON |
| `null`, `undefined` o `""` | Sin resultado. Se omite la evaluación. |

Para agregar una evaluación, razonamiento o metadatos, devuelva un objeto con una clave `value`, una clave `assessment` o ambas. Si `value` es un objeto, el resultado es JSON.

| Clave | Descripción |
|---|---|
| `value` | El valor de la evaluación. Asignado a un tipo de métrica usando las reglas anteriores. |
| `assessment` | Opcional. `"pass"` o `"fail"`. |
| `reasoning` | Opcional. Una cadena que explica el resultado. |
| `metadata` | Opcional. Un objeto con detalles adicionales, como los ID de los tramos que fallaron. |

Si el objeto tiene un `assessment` pero no un `value`, el resultado es un booleano: `true` cuando la evaluación es `"pass"` y `false` cuando es `"fail"`.

Devuelva `null` para omitir tramos, trazas o sesiones a los que no se aplica la evaluación, por ejemplo, un tramo que no es una llamada a herramienta.

### Errores {#errors}

La evaluación falla con un error si su función devuelve:

- Un arreglo o cualquier otro tipo no listado en las tablas anteriores
- Un `assessment` distinto de `"pass"` o `"fail"`
- Un `reasoning` que no es una cadena
- Un `metadata` que no es un objeto

### Similitud semántica {#semantic-similarity}

Su función puede llamar a la función integrada `similarity(a, b)` para comparar el significado de dos cadenas. Devuelve un número de -1 a 1, donde 1 significa que los dos textos tienen el mismo significado. Las cadenas idénticas devuelven 1.

Use `similarity` para comparar una salida con una respuesta esperada o para encontrar cuál de varios candidatos es el más cercano a un objetivo.

`similarity` tiene los siguientes límites:

- Ambos argumentos deben ser cadenas.
- Cada cadena puede tener hasta 32 KB (32.768 bytes).
- Las cadenas no pueden contener caracteres NUL.
- Su función puede llamar a `similarity` como máximo 50 veces por evaluación.

Si los argumentos no son válidos, o si la solicitud de similitud falla, `similarity` arroja un error. Puede capturar el error con `try`/`catch`. Si no lo captura, la evaluación informa un error.

Los textos no relacionados generalmente obtienen una puntuación entre 0.4 y 0.65, y los textos con el mismo significado generalmente obtienen una puntuación superior a 0.8. `similarity` funciona mejor para comparar texto en lenguaje natural en el mismo idioma, como una respuesta y una respuesta de referencia. Es menos confiable para detectar cambios sutiles en el significado, como un número diferente o una negación, y para comparar datos estructurados o código. Elija los umbrales probando con sus propios datos.

### Ejemplo: similitud con respuestas de referencia (contexto de tramo) {#example-similarity-to-reference-answers-span-scope}

Esta función compara la salida del tramo con varias respuestas de referencia y devuelve la similitud más alta como puntuación.

```javascript
function __evalDeterministic(data) {
    const output = String(data.meta?.output?.value ?? "").trim();
    if (output === "") {
        return null;
    }
    const references = [
        "You can reset your password from the account settings page.",
        "To reset your password, go to Settings and select Reset password.",
    ];
    try {
        const best = Math.max(...references.map((r) => similarity(output, r)));
        return {
            value: best,
            assessment: best > 0.8 ? "pass" : "fail",
            reasoning: `Highest similarity to a reference answer: ${best.toFixed(2)}`,
        };
    } catch (e) {
        console.log(`similarity failed: ${e}`);
        return null;
    }
}
```

### Ejemplo: resultado de herramienta vacío (contexto de tramo) {#example-empty-tool-result-span-scope}

```javascript
function __evalDeterministic(data) {
    if (data.meta?.span?.kind !== "tool") {
        return null;
    }
    const output = String(data.meta?.output?.value ?? "").trim();
    const isEmpty = output === "" || output === "[]" || output === "{}";
    return {
        value: isEmpty,
        assessment: isEmpty ? "fail" : "pass",
        reasoning: isEmpty
            ? `Tool ${data.name} returned an empty result`
            : `Tool ${data.name} returned a result`,
    };
}
```

### Ejemplo: resultados de herramienta vacíos en un seguimiento (contexto de seguimiento) {#example-empty-tool-results-in-a-trace-trace-scope}

```javascript
function __evalDeterministic(data) {
    const isEmpty = (span) => {
        const output = String(span.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    };
    const toolSpans = (data.spans ?? []).filter((s) => s.meta?.span?.kind === "tool");
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter(isEmpty);
    return {
        value: empty.length > 0,
        assessment: empty.length > 0 ? "fail" : "pass",
        reasoning: empty.length > 0
            ? `${empty.length} of ${toolSpans.length} tool call(s) returned an empty result`
            : `All ${toolSpans.length} tool call(s) returned a result`,
        metadata: { empty_tool_span_ids: empty.map((s) => s.span_id) },
    };
}
```

### Ejemplo: tasa de llamadas de herramienta vacías (contexto de sesión) {#example-empty-tool-call-rate-session-scope}

Esta función devuelve un número, por lo que el resultado es una puntuación.

```javascript
function __evalDeterministic(data) {
    const toolSpans = (data.traces ?? []).flatMap((t) =>
        (t.spans ?? []).filter((s) => s.meta?.span?.kind === "tool"),
    );
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter((s) => {
        const output = String(s.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    });
    return empty.length / toolSpans.length;
}
```

## Pruebe y previsualice {#test-and-preview}

El panel de la izquierda muestra los tramos, seguimientos o sesiones que coinciden con el contexto de evaluación. Seleccione {{< ui >}}Test Evaluator{{< /ui >}}, luego:

- Seleccione {{< ui >}}Auto Test{{< /ui >}} para ejecutar su función en una muestra de los tramos, seguimientos o sesiones coincidentes.
- Seleccione {{< ui >}}Test Manually{{< /ui >}} para ejecutar su función en un tramo, seguimiento o sesión que usted elija.

Para cada ejecución, el panel de resultados muestra el valor devuelto, cualquier salida de `console.log` y cualquier error que la función haya generado.

## Ver y utilizar resultados {#viewing-and-using-results}

Los resultados del evaluador de código aparecen en la pestaña {{< ui >}}Results{{< /ui >}} del evaluador, junto con otros resultados de evaluación. También puede buscarlos en la [página de Traces][9] de Agent Observability, utilizando la misma sintaxis que otras evaluaciones. Por ejemplo:

- `@evaluation.empty-tool-result.value:true`
- `@evaluation.empty-tool-result.assessment:fail`

Consulte [Cómo ver y usar los resultados][6] para obtener más detalles.

## Configure los evaluadores de código desde la API {#configure-code-evaluators-from-the-api}

Puede crear y actualizar evaluadores de código con la [API de configuración de evaluador personalizado][7]. En el cuerpo de la solicitud:

- Establezca `llm_provider.integration_provider` en `deterministic` y `llm_provider.model_name` en `javascript`.
- Omita `llm_provider.integration_account_id`, `prompt_template`, `output_schema` y `inference_params`.
- Establezca `llm_judge_config.parsing_type` en `json` y coloque su función en `llm_judge_config.user_specified_json_post_processing_function`.

Establezca `DD_SITE` en su [sitio de Datadog][8] (por ejemplo, {{< region-param key="dd_site" code="true" >}}).

```bash
curl -X PUT "https://api.${DD_SITE}/api/unstable/llm-obs/config/evaluators/custom/empty-tool-result" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d @- <<'EOF'
{
  "data": {
    "type": "evaluator_config",
    "id": "empty-tool-result",
    "attributes": {
      "eval_name": "empty-tool-result",
      "target": {
        "application_name": "my-app",
        "eval_scope": "span",
        "filter": "@meta.span.kind:tool"
      },
      "llm_provider": {
        "integration_provider": "deterministic",
        "model_name": "javascript"
      },
      "llm_judge_config": {
        "parsing_type": "json",
        "user_specified_json_post_processing_function": "function __evalDeterministic(data) {\n  const out = String(data.meta?.output?.value ?? \"\").trim();\n  const empty = out === \"\" || out === \"[]\" || out === \"{}\";\n  return { value: empty, assessment: empty ? \"fail\" : \"pass\" };\n}"
      }
    }
  }
}
EOF
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[2]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[3]: https://app.datadoghq.com/llm/evaluations
[4]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-scope-filtering-and-sampling
[5]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[6]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#viewing-and-using-results
[7]: /es/api/latest/agent-observability/#create-or-update-a-custom-evaluator-configuration
[8]: /es/getting_started/site/
[9]: https://app.datadoghq.com/llm/traces