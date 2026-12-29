---
description: Los proveedores de LLM que puede utilizar para ejecutar evaluadores personalizados
  de LLM-as-a-judge, y cómo elegir un proveedor y un modelo.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Obtenga información sobre los evaluadores personalizados de LLM-as-a-judge
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
  tag: Documentación
  text: Conecte una cuenta de proveedor de LLM
- link: /llm_observability/improve/playground
  tag: Documentación
  text: Pruebe prompts en Playground
title: Proveedores de LLM
---
## Descripción general {#overview}

Los [evaluadores personalizados de LLM-as-a-judge][1] se ejecutan en un modelo de una cuenta de proveedor de LLM que usted conecta a Agent Observability. Datadog llama al modelo con sus credenciales, por lo que el proveedor le factura los tokens de evaluación. Las cuentas conectadas también están disponibles en [Playground][2].

## Proveedores admitidos {#supported-providers}

| Proveedor        | Modelos que puede utilizar                                                                                   | Tipos de salida                    | Imágenes y audio |
|-----------------|------------------------------------------------------------------------------------------------------|---------------------------------|------------------|
| OpenAI          | Modelos que admiten la API de Chat Completions                                                         | Structured; Keyword Search (para audio) | Imágenes, audio |
| Azure OpenAI    | Sus implementaciones de Azure OpenAI. El modelo debe admitir salida estructurada.                             | Structured                      | No               |
| Anthropic       | Modelos Claude                                                                                        | Structured, Keyword Search      | Imágenes           |
| Amazon Bedrock  | Modelos habilitados en su cuenta de AWS, por nombre de modelo o ARN de perfil de inferencia                           | Structured, Keyword Search      | No               |
| Vertex AI       | Modelos disponibles en su proyecto y ubicación de Google Cloud                                           | Structured                      | No               |
| Baseten         | Modelos ofrecidos a través de las API de modelos de Baseten. No se admiten implementaciones dedicadas.                        | Structured, Keyword Search      | No               |
| Fireworks AI    | Cualquier modelo al que pueda acceder con su clave de API, incluidos los modelos con ajuste fino                                         | Structured, Keyword Search      | No               |
| Together AI     | Cualquier modelo al que pueda acceder con su clave de API, incluidos los modelos con ajuste fino                                         | Structured, Keyword Search      | No               |
| Custom Provider | Modelos ofrecidos por cualquier punto de conexión compatible con la API de OpenAI, como una puerta de enlace de IA o un servidor de modelos autohospedado | Structured, Keyword Search | No        |

Todos los proveedores también admiten [Post-Processing][3] de la salida JSON. Para obtener detalles sobre cada tipo de salida, consulte [Definir la salida de evaluación][4]. Para conocer los modelos de imagen y audio que admite cada proveedor, consulte [Evaluadores de imagen y audio][5].

Para conectar una cuenta, consulte [Conectar una cuenta de proveedor de LLM][6].

## Elija un proveedor {#choose-a-provider}

- **Utilice un modelo directamente de su desarrollador**: Conecte OpenAI o Anthropic.
- **Utilice la cuenta en la nube en la que ya se ejecuta su aplicación**: Conecte Azure OpenAI, Amazon Bedrock o Vertex AI para usar sus modelos, regiones y cuotas.
- **Utilice un modelo de pesos abiertos o ajustado**: Conecte Baseten, Fireworks AI o Together AI para usar modelos como DeepSeek, Qwen, GLM o Llama. Fireworks AI y Together AI también ofrecen modelos que usted ajustó.
- **Utilice su propio punto de conexión**: Conecte un Custom Provider para enrutar las evaluaciones a través de una puerta de enlace de IA o un modelo que usted aloje. Un Custom Provider puede autenticarse con una clave de API o con tokens de acceso OAuth 2.0 de su proveedor de identidad.

## Seleccione el modelo {#select-the-model}

Cuando [cree un evaluador][7], seleccione un {{< ui >}}Account{{< /ui >}} y luego un {{< ui >}}Model{{< /ui >}}. Algunos proveedores necesitan más información:

- **Amazon Bedrock**: Elija una región para la que esté configurada la cuenta. Luego seleccione un nombre de modelo o proporcione el ARN del perfil de inferencia.
- **Vertex AI**: Elija un proyecto y una ubicación. Para obtener detalles sobre las opciones de ubicación, consulte la [documentación de ubicaciones de Vertex AI de Google][8].
- **Baseten, Fireworks AI y Together AI**: seleccione un modelo de la lista del proveedor. Para un modelo que no aparece en la lista, como un modelo ajustado, escriba su ID de modelo y seleccione {{< ui >}}Use model ID{{< /ui >}}.

## Consejos para elegir un modelo juez {#tips-for-choosing-a-judge-model}

- **Pruebe antes de publicar**: los modelos varían en cuanto a qué tan bien siguen las instrucciones y los esquemas de salida. Ejecute el evaluador en intervalos de muestra con [Test and preview][9] antes de habilitarlo.
- **Utilice Keyword Search Output como alternativa**: si las respuestas de un modelo no coinciden con su esquema de salida, cambie a Keyword Search Output cuando esté disponible.
- **Compare jueces en experimentos sin conexión**: ejecute el evaluador en un [experimento sin conexión][10] para comparar dos modelos jueces en un conjunto de datos.
- **Habilite el razonamiento**: vea por qué el modelo llegó a cada resultado, lo que le ayuda a detectar un evaluador que interpreta mal su rúbrica.

## HIPAA {#hipaa}

Baseten, Fireworks AI y Together AI no están disponibles para organizaciones con HIPAA habilitado. Para otros proveedores, si está sujeto a HIPAA, conéctese únicamente a una cuenta cubierta por un acuerdo de asociado comercial (BAA). La cuenta debe cumplir con todos los requisitos de cumplimiento de HIPAA.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[2]: /es/llm_observability/improve/playground
[3]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#post-processing
[4]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[5]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/image_and_audio_evaluations
[6]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[7]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#configure-the-prompt
[8]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
[9]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#test-and-preview
[10]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#using-in-offline-experiments