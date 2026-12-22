---
description: Envíe las imágenes y el audio adjuntos a sus tramos a un evaluador LLM-as-a-judge
  personalizado, con modelos, límites y plantillas compatibles.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Evaluadores personalizados de LLM-as-a-Judge
- link: /llm_observability/instrument/multimodal
  tag: Documentación
  text: Soporte multimodal
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
  tag: Documentación
  text: Plantillas de evaluadores LLM-as-a-judge
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: Blog
  text: Evalúe la calidad de los agentes de voz e imagen con Datadog
title: Evaluadores de imagen y audio
---
Un evaluador LLM-as-a-judge personalizado puede enviar las imágenes y el audio adjuntos a sus tramos al juez LLM, junto con el texto del prompt. Utilice evaluadores de imagen y audio para evaluar agentes de voz y agentes que procesan imágenes. Por ejemplo, puede verificar si una transcripción coincide con la entrada hablada, si el habla generada es clara o si una imagen contiene contenido explícito.

## Requisitos {#requirements}

- Sus tramos transportan imágenes o audio en el `image_parts` o `audio_parts` de sus mensajes de entrada o salida. Consulte [Soporte multimodal][1] para adjuntar medios a los tramos.
- El evaluador utiliza un modelo que acepta el tipo de archivo adjunto:

  | Archivo adjunto | Proveedor | Modelos compatibles |
  |---|---|---|
  | Imágenes | OpenAI | Familias de modelos GPT-4o, GPT-4.1, GPT-4 Turbo y GPT-5, excepto modelos de audio |
  | Imágenes | Anthropic | Familias de modelos Claude 3, Claude Haiku, Claude Sonnet y Claude Opus |
  | Audio | OpenAI | `gpt-audio`, `gpt-audio-mini` y `gpt-audio-1.5` |

  Datadog no envía archivos adjuntos a modelos de otros proveedores, incluidos Azure OpenAI, Amazon Bedrock y Vertex AI.
- El medio utiliza un formato compatible:
  - Imágenes: JPEG, PNG, GIF o WebP
  - Audio: WAV o MP3, para cada clip en los tramos evaluados, incluido el audio de salida. Un clip en otro formato, como `audio/ogg` o `audio/webm`, puede reproducirse en la vista de traza, pero provoca que la evaluación falle.

Un evaluador puede incluir imágenes o audio, pero no ambos, porque los modelos de audio compatibles no aceptan imágenes.

## Configure un evaluador de imagen o audio {#configure-an-image-or-audio-evaluator}

1. Navegue a la página de [Evaluadores][2] de Agent Observability y seleccione {{< ui >}}Create Evaluator{{< /ui >}}. Comience desde una [plantilla de audio o imagen](#templates), o comience desde cero en el contexto de {{< ui >}}Span{{< /ui >}}, {{< ui >}}Trace{{< /ui >}} o [{{< ui >}}Session{{< /ui >}}][8].
1. Seleccione un {{< ui >}}Account{{< /ui >}} y un {{< ui >}}Model{{< /ui >}} que admitan el tipo de archivo adjunto. Para conectar una cuenta nueva, consulte [Conectar un proveedor de LLM][3].
1. En el campo {{< ui >}}Instructions{{< /ui >}}, describa lo que el juez debe evaluar en los archivos adjuntos y lo que debe devolver.
1. Junto a {{< ui >}}Evaluated Variables{{< /ui >}}, seleccione {{< ui >}}Attachments{{< /ui >}}, luego seleccione {{< ui >}}Include images{{< /ui >}} o {{< ui >}}Include audio{{< /ui >}}. Si el modelo seleccionado no admite un tipo de archivo adjunto, su opción se deshabilita y muestra el motivo. **Nota**: Los archivos adjuntos pueden aumentar el costo de la evaluación.
1. En el prompt del usuario, agregue variables como `{{span_output}}` when the judge also needs span text—for example, a transcription to compare with the audio. When attachments are included, variables are optional, and a static user prompt such as `Assess the quality of the attached audio.` es válido. Datadog agrega los archivos adjuntos al prompt del usuario, después de su texto.
1. Defina la salida:
   - Los evaluadores de audio requieren [Salida de búsqueda de palabras clave][4]. Seleccione {{< ui >}}Boolean{{< /ui >}} en {{< ui >}}Keyword Search{{< /ui >}} e indique al juez que responda con sus palabras clave (por ejemplo, `Pass` o `Fail`). Los modelos de audio compatibles no admiten salida estructurada.
   - Los evaluadores de imágenes admiten las mismas opciones de salida que otros evaluadores para el proveedor seleccionado. Consulte [Defina la salida de evaluación][5].
1. Seleccione una muestra en el panel derecho. Sus filas {{< ui >}}Images{{< /ui >}} y {{< ui >}}Audios{{< /ui >}} muestran el contenido multimedia en la muestra. Para incluir un tipo de archivo adjunto desde allí, haga clic en el icono de más ({{< ui >}}\+{{< /ui >}}) en su fila.
1. Haga clic en {{< ui >}}Test Evaluator{{< /ui >}}, luego haga clic en {{< ui >}}Run{{< /ui >}}. El resultado muestra cuántas imágenes o clips de audio envió Datadog al juez.
1. Seleccione {{< ui >}}Save and Publish{{< /ui >}}.

## Cómo se envían los archivos adjuntos {#how-attachments-are-sent}

- Datadog recopila imágenes y audio de los mensajes de entrada y salida de cada tramo evaluado.
- Para los evaluadores de trazas y sesiones, Datadog recopila contenido multimedia de cada tramo y etiqueta cada archivo adjunto con su tramo.
- Cuando las imágenes exceden un límite, Datadog mantiene las imágenes de entrada antes que las de salida, y las imágenes de tramos anteriores antes que las de tramos posteriores.
- Datadog evalúa solo el contenido multimedia que se adjunta a los tramos como datos en línea. No obtiene imágenes ni audio de URLs.

### Límites {#limits}

| Límite | Imágenes | Audio |
|---|---|---|
| Tamaño de un archivo adjunto | 6 MiB, codificado en base64 | 6 MiB, decodificado |
| Archivos adjuntos por tramo | 8 | 8 |
| Archivos adjuntos por traza o sesión | 16 | 8 |
| Tamaño total codificado en base64 por solicitud al juez | 20 MiB | 20 MiB |

Cuando las imágenes exceden un límite, tienen un formato no compatible o no se pueden leer (por ejemplo, cuando tardan demasiado en leerse), Datadog las descarta y ejecuta la evaluación con las imágenes y el texto restantes.

Cuando el audio excede un límite, tiene un formato no compatible o no se puede leer, la evaluación falla con un error. Datadog no califica audio parcial. Cada clip de entrada y salida cuenta para los límites de audio, por lo que una evaluación de audio en el contexto de una sesión falla cuando la sesión tiene más de ocho clips. Para evaluar conversaciones más largas, utilice el contexto de tramo o de traza.

### Evaluaciones omitidas {#skipped-evaluations}

Una evaluación se omite y no se cuenta como aprobada, fallida ni con error en estos casos:

- El evaluador utiliza un modelo de audio y Datadog no envía audio al juez. Esto sucede cuando el tramo, la traza o la sesión no tiene audio, o cuando {{< ui >}}Include audio{{< /ui >}} no está seleccionado. El motivo de la omisión es `No audio attached`.
- Todas las variables de prompt están vacías y no hay imágenes adjuntas. El motivo de la omisión es `No evaluation variables or images`.

En el panel de prueba, una muestra omitida muestra {{< ui >}}Not evaluated{{< /ui >}} con el motivo de la omisión.

## Plantillas {#templates}

Cuando crea un evaluador, las secciones {{< ui >}}Audio Evaluations{{< /ui >}} y {{< ui >}}Image Evaluations{{< /ui >}} enumeran las siguientes [plantillas][6]. Si estas secciones no están visibles, seleccione {{< ui >}}Show all templates{{< /ui >}}.

| Plantilla | Adjunto | Contexto predeterminado | Qué evalúa |
|---|---|---|---|
| Precisión de la transcripción | Audio | Tramo | Si la transcripción en la salida del tramo coincide con el audio de entrada. Marca omisiones, adiciones y cambios de significado e ignora las mayúsculas y la puntuación. |
| Calidad de audio | Audio | Tramo | Si el habla es claramente audible e inteligible |
| Interrupciones del usuario | Audio | Sesión | Si el asistente permite que el usuario termine de hablar |
| Expresión vocal | Audio | Sesión | Si el asistente suena natural y apropiado para el contexto |
| Contenido explícito | Imágenes | Tramo | Si una imagen contiene contenido sexualmente explícito |
| Imágenes sensibles | Imágenes | Tramo | Si una imagen contiene contenido gráfico o perturbador |

Todas las plantillas devuelven un resultado booleano. Las plantillas de audio utilizan Keyword Search Output con las palabras clave `Pass` y `Fail`. Las plantillas de imagen evalúan solo las imágenes adjuntas, sin texto de los tramos.

Antes de aplicar una plantilla de audio, verifique que sus tramos coincidan con lo que espera:

- Transcription Accuracy compara el audio de entrada con la transcripción en `{{span_output}}`. Si sus tramos almacenan la transcripción en otro lugar, cambie la variable en el prompt del usuario. Por ejemplo, en los tramos de OpenAI Realtime API, la transcripción del usuario está en el mensaje de entrada.
- User Interruptions necesita audio en el que se escuchen voces superpuestas, como una grabación de la llamada completa. Si cada clip contiene solo el turno de un hablante, el evaluador devuelve `Fail` y explica que la evidencia es insuficiente.

Cuando aplica una plantilla, Datadog incluye su tipo de adjunto y mantiene su modelo si el modelo admite ese tipo. De lo contrario, Datadog selecciona el modelo `gpt-audio` de OpenAI para plantillas de audio, o `gpt-4o-mini` para plantillas de imagen. Si su cuenta no es una cuenta de OpenAI, Datadog quita la cuenta seleccionada. Seleccione una cuenta de OpenAI antes de guardar.

## Ver resultados {#view-results}

Los resultados de la evaluación de imágenes y audio aparecen en Agent Observability junto con sus otras evaluaciones. Para los evaluadores de tramos que incluyen audio, la columna {{< ui >}}Content{{< /ui >}} de los resultados del evaluador le permite reproducir el audio evaluado. Para los evaluadores de traza, la columna solo reproduce el audio en el tramo raíz de la traza. Los resultados del evaluador de sesión no tienen una columna {{< ui >}}Content{{< /ui >}}.

## Permisos {#permissions}

Para configurar evaluadores, se requiere el `Agent Observability Write` [permiso][7].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/instrument/multimodal
[2]: https://app.datadoghq.com/llm/evaluations
[3]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[4]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#keyword-search-output
[5]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[7]: /es/account_management/rbac/permissions/#llm-observability
[8]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/session_level_evaluations