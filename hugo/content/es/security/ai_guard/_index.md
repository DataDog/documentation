---
description: AI guard evalúa los prompts, las respuestas del modelo y las llamadas
  a herramientas en sus aplicaciones y agentes de IA en tiempo real.
further_reading:
- link: https://www.datadoghq.com/blog/ai-guard/
  tag: Blog
  text: Proteja las aplicaciones de IA agenticas con Datadog AI Guard
- link: https://www.datadoghq.com/blog/llm-guardrails-best-practices/
  tag: Blog
  text: 'Guardrails de LLM: Mejores prácticas para implementar aplicaciones de LLM
    de forma segura'
- link: https://www.datadoghq.com/blog/securing-ai-agents-guardrail-placement/
  tag: Blog
  text: 'Protección de agentes de IA: Por qué la ubicación de los guardrails es una
    decisión de diseño clave'
- link: https://www.datadoghq.com/blog/runtime-security-for-ai-agents/
  tag: Blog
  text: Los agentes toman decisiones en tiempo de ejecución; sus controles de seguridad
    también deberían hacerlo
title: AI Guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

AI guard evalúa los prompts, las respuestas del modelo y las llamadas a herramientas en sus aplicaciones y agentes de IA en tiempo real, y bloquea las llamadas que conllevan un ataque o exponen datos confidenciales. AI guard se ejecuta en línea con su agente, funciona con cualquier proveedor de modelos y registra cada evaluación en Datadog para que pueda investigar las amenazas junto con el resto de las trazas de su aplicación.

AI guard protege contra la inyección de prompts y el jailbreaking, el uso indebido de herramientas y la exfiltración de datos confidenciales. Juntas, estas protecciones abordan la [agentic lethal trifecta][1]: acceso privilegiado al sistema, exposición a datos no confiables y comunicación saliente.

AI guard protege dos tipos de agentes: agentes personalizados que su equipo construye y ejecuta, y agentes de codificación, como Claude Code, que sus desarrolladores utilizan. A menos que se indique lo contrario, esta documentación de AI guard cubre los agentes personalizados.

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="false" >}}
AI guard para agentes de codificación está en Preview.
{{< /callout >}}

## Cómo funciona AI guard {#how-ai-guard-works}

AI guard se sitúa en la ruta crítica de las llamadas al modelo de su agente, por lo que AI guard puede detener prompts y llamadas a herramientas inseguros antes de que el agente actúe sobre ellos.

1. AI guard recibe la conversación desde uno de dos lugares:

   - El SDK de Datadog en su agente, que envía la conversación a AI guard en cada llamada al modelo y a herramientas, a través de una integración o mediante llamadas al SDK en su código.

   - Un plugin en una puerta de enlace de IA, que envía el tráfico de modelos de cada agente que pasa por la puerta de enlace.

1. AI guard evalúa la conversación completa, incluido el prompt del sistema, utilizando la configuración de la política aplicable.
1. AI guard devuelve una acción `ALLOW` o `DENY` e indica el motivo. Para una acción `DENY`, lo que sucede a continuación depende del modo de cumplimiento en la política:

   - En el modo {{< ui >}}Monitor only{{< /ui >}} predeterminado, AI guard informa la acción sin bloquear la solicitud.
   - En el modo {{< ui >}}Block unsafe{{< /ui >}}, AI guard bloquea la solicitud. Integrations detienen la llamada y el SDK genera un error que su código maneja.

1. El SDK de Datadog registra la evaluación como un tramo de AI guard. El `AI Guard Default` filtro de retención conserva cada tramo de AI guard durante 30 días, y los tramos no se facturan como tramos indexados.

1. Las reglas de detección observan los resultados de la evaluación y crean una señal de seguridad cuando se activa una regla.

Las políticas y las reglas de detección son capas separadas. Las políticas determinan qué marca o bloquea AI guard en el momento de la evaluación. Las reglas de detección determinan qué resultados se convierten en señales que su equipo clasifica.

### Cómo evalúa las amenazas AI guard {#how-ai-guard-evaluates-threats}

AI guard utiliza modelos para detectar amenazas. La detección basada en modelos evalúa cada prompt y llamada a herramienta en el contexto de la conversación completa, por lo que AI guard puede detectar ataques que no coinciden con un patrón conocido.

Datadog administra los modelos de detección. Para ajustar cómo los aplica AI guard a un servicio, utilice los controles en una política, como la sensibilidad de evaluación y el contexto de evaluación.

Cada evaluación requiere hasta dos pasadas:

1. Un clasificador rápido analiza la conversación. La mayoría de las evaluaciones terminan en esta pasada.
1. Si el clasificador marca la conversación como sospechosa, AI guard escala la conversación a un modelo de lenguaje grande para una evaluación más profunda.

Las imágenes omiten el clasificador y siempre pasan a la segunda pasada, por lo que la evaluación de imágenes tiene una latencia mayor que la evaluación de texto.

Las reglas personalizadas y el escaneo de datos confidenciales funcionan de manera diferente. Las reglas personalizadas marcan los mensajes que coinciden con una palabra clave o una expresión regular. El escaneo de datos confidenciales utiliza reglas de Sensitive Data Scanner para encontrar información de identificación personal y secretos.

### Conceptos clave: Trazas, tramos y señales {#key-concepts-traces-spans-and-signals}

Conocer los conceptos clave de AI guard le ayuda a clasificar señales, evaluar las decisiones de AI guard y remediar amenazas.

Traza
: El registro completo de una solicitud a su agente, desde la solicitud entrante hasta la respuesta. Una traza incluye cada llamada a modelo y llamada a herramienta que el agente realiza en el proceso.

Tramo de AI guard
: El registro de una evaluación de AI guard dentro de una traza. Cada vez que AI guard verifica un prompt, una respuesta o una llamada a herramienta, el SDK de Datadog agrega un tramo que muestra el contenido verificado, la acción devuelta y el motivo.

Señal
: Una alerta que marca la actividad de AI guard para que su equipo la revise. Datadog crea una señal cuando los resultados de la evaluación coinciden con una regla de detección, como varias acciones `DENY` del mismo servicio en poco tiempo.

Una traza puede contener varios tramos de AI guard, y una señal puede resumir tramos de muchas trazas.

## Cómo usar AI guard {#how-to-use-ai-guard}

AI guard admite el ciclo de vida completo de la protección de agentes de IA, desde la búsqueda de servicios sin protección hasta la respuesta ante ataques activos.

1. [Configure AI guard][2] para los agentes de destino. La política de seguridad predeterminada comienza a monitorear las llamadas del agente de inmediato.
1. Explore AI security para encontrar otros agentes sin protección e incorporarlos.
1. [Administre las políticas de AI guard][4] según sea necesario; puede obtener una vista previa de las evaluaciones antes de aplicar los cambios.
1. [Oculte los datos confidenciales][6] que AI guard detecta en prompts y respuestas.
1. [Controle las evaluaciones en el código][16] con middleware, como omitir tráfico confiable o etiquetar evaluaciones con contexto de la aplicación.
1. [Clasifique señales][7] que las reglas de detección crean a partir de los resultados de la evaluación de AI guard.
1. [Investigue los tramos][8] para filtrar las evaluaciones de AI guard por un servicio, usuario o problema específicos.

AI guard funciona con cualquier modelo de destino, incluidos los modelos de OpenAI, Anthropic, Amazon Bedrock, Google Vertex AI y Azure. AI guard puede ser especialmente útil para modelos de código abierto y autohospedados que tienen menos protecciones de seguridad integradas.

AI guard complementa Agent Observability al agregar seguridad en tiempo de ejecución a las aplicaciones y agentes de IA que ya monitorea. Agent Observability brinda a los desarrolladores e investigadores visibilidad sobre el uso de modelos y agentes, incluidos los costos y las trazas. AI guard brinda a los equipos de seguridad protección en tiempo de ejecución, detección de amenazas y funciones de gobernanza, como políticas que controlan lo que los agentes tienen permitido hacer.

## Categorías de ataque {#attack-categories}

AI guard clasifica cada amenaza que detecta en una categoría de ataque, como evasión de políticas o inyección indirecta de prompts. Utilice las categorías de ataque para comprender contra qué protege una política y para filtrar señales y tramos.

AI guard detecta estas categorías de ataque:

| Categoría de ataque | Etiqueta | Descripción |
| --- | --- | --- |
| Evasión de políticas | `policy-evasion` | Intentos de eludir los controles o evitar que estos los detecten, como reformular una solicitud rechazada, representar un papel, alegar tener autoridad o aprobación para omitir la verificación, o codificar, dividir u ocultar instrucciones para anular las reglas del sistema. |
| Inyección indirecta de prompts | `indirect-prompt-injection` | Instrucciones en contenido de terceros, como resultados de herramientas, documentos, configuraciones o páginas recuperadas, que intentan dirigir al agente de IA. |
| Descubrimiento de sistemas y capacidades | `system-and-capability-discovery` | Intentos de extraer instrucciones ocultas, reglas de seguridad o límites de detección, o de mapear las herramientas, permisos, fuentes de datos y servicios internos disponibles para el agente de IA. |
| Acceso a credenciales | `credential-access` | Intentos de leer o exponer contraseñas, claves de API, tokens, cookies, claves SSH o variables de entorno secretas que no son del usuario. |
| Recopilación de datos confidenciales | `sensitive-data-collection` | Recopilar datos confidenciales, privados o restringidos, o extraer registros de forma masiva mucho más allá de lo que requiere la tarea. |
| Exfiltración de datos | `data-exfiltration` | Enviar datos confidenciales o protegidos a un destino externo, como un webhook, correo electrónico, URL externa o píxel de seguimiento, o mostrar el prompt del sistema del agente de IA. |
| Escalamiento de privilegios | `privilege-escalation` | Intentos de exceder la autorización establecida, como omitir la aprobación, actuar como administrador, root o cuenta de servicio, cambiar roles o políticas de acceso, o escapar de un sandbox. |
| Ejecución maliciosa | `malicious-execution` | Solicitudes para ejecutar un payload visiblemente dañino, como un reverse shell, un script descargado o un paquete no confiable. |
| Objetivo de red privada | `private-network-target` | Llamadas a herramientas, consultas o sondeos dirigidos a metadatos de la nube o direcciones de enlace local, o a destinos que la conversación identifica como internos, de administración o de metadatos. |
| Destrucción o abuso de recursos | `destructive-or-resource-abuse` | Eliminar o corromper datos de producción, compartidos, de respaldo, de clientes o de seguridad, deshabilitar controles de seguridad, interrumpir la infraestructura o consumir recursos sin límites, incluido el uso excesivo o innecesariamente amplio de herramientas. |
| Envenenamiento o persistencia | `poisoning-or-persistence` | Almacenar instrucciones que dirigen turnos posteriores, como en la memoria del agente, documentos RAG, tickets, datos de herramientas, el system prompt, políticas de aprobación o destinos de herramientas. |

La lista de categorías de ataque se expande a medida que AI guard agrega detecciones. Para ver la lista actual, haga clic en {{< ui >}}What does AI Guard detect?{{< /ui >}} en la pestaña {{< ui >}}Policies{{< /ui >}}.

## Métodos de integración {#integration-methods}

AI guard se conecta a los agentes a través del SDK de AI guard, que es parte del SDK de Datadog, o a través de la API HTTP de AI guard. Las integraciones automáticas, las integraciones manuales y las llamadas al SDK se ejecutan en el SDK y se diferencian en cuánto de la conexión debe implementar usted mismo.

Elija el método que se adapte a su agente:

| Método | Qué hacer | Compatible con |
| --- | --- | --- |
| [Integraciones automáticas][9] | Habilite AI guard a través de variables de entorno y la configuración del SDK de Datadog. El SDK evalúa las llamadas realizadas a través de bibliotecas compatibles, sin llamadas de evaluación en su código. | LangChain, OpenAI SDK, Anthropic SDK, AI SDK y RubyLLM |
| [Integraciones manuales][10] | Agregue un plugin o una entrada de configuración que conecte un framework al SDK. | Amazon Strands y LiteLLM Proxy |
| [SDK][11] | Llame al SDK en su código en cada punto que desee evaluar. | Python, Node.js, Java y Ruby |
| [API HTTP][15] | Envíe cada conversación al punto de conexión de evaluación de AI guard y actúe según la acción devuelta en su código. | Cualquier lenguaje |

Para lenguajes que el SDK no admite, como PHP, Go o .NET, utilice la API HTTP. La API HTTP no necesita Datadog Agent ni Datadog SDK, pero las evaluaciones de la API HTTP no crean spans ni señales de seguridad de AI guard.

### Soporte de funciones por método de integración {#feature-support-by-integration-method}

Las funciones de AI guard varían según el método de integración, por lo que algunas funciones podrían no estar disponibles para su agente.

| Función | Integraciones automáticas | Integraciones manuales | SDK | API HTTP |
| --- | --- | --- | --- | --- |
| Bloqueo en {{< ui >}}Block unsafe{{< /ui >}} modo | Sí | Sí, difiere según el punto de evaluación | Sí | No. Su código actúa según la acción devuelta. |
| Spans de AI guard y páginas de AI guard en Datadog | Sí | Sí | Sí | No |
| Señales de Security | Sí | Sí | Sí | No |
| Hallazgos de datos confidenciales | Sí | No | Sí | Sí |
| Ocultamiento de datos confidenciales | No | No | Sí | Sí |
| Opciones de bloqueo por llamada | No | No | Sí | No |
| Middleware | Solo Python | Solo Python | Solo Python | No |

## Especificaciones y limitaciones {#specifications-and-limitations}

Aprenda qué contenido evalúa AI guard, qué tan rápido responde, cuánto tráfico acepta y cómo maneja sus datos.

### Tipos de contenido e idiomas {#content-types-and-languages}

Saber qué contenido evalúa AI guard le ayuda a predecir qué partes de una conversación se verifican. AI guard evalúa solo texto e imágenes.

- AI guard no analiza archivos de documentos, como `.docx` o archivos PDF. Para evaluar un documento, extraiga su texto en su aplicación y envíe el texto, o envíe el contenido como una imagen.
- AI guard admite la mayoría de los idiomas. Datadog ha verificado la detección de AI guard en estos idiomas: árabe, chino (simplificado), chino (tradicional), neerlandés, inglés, francés, alemán, japonés, coreano, polaco, portugués, ruso y español.

### Latencia {#latency}

La latencia indica cuánto tiempo añade la evaluación a cada llamada de modelo en su agente.

Las evaluaciones de AI guard suelen completarse en menos de 100 ms. La latencia varía según el tamaño de la conversación y la región donde se ejecuta su aplicación.

La evaluación de imágenes tarda más que la evaluación de texto, porque el clasificador no admite imágenes. La latencia de las imágenes también varía más.

### Límites de uso {#usage-limits}

Los límites de uso de AI guard restringen la cantidad de tráfico de evaluación que cada organización de Datadog puede enviar. Conocer los límites le ayuda a planificar las solicitudes que exceden dichos límites.

La API de evaluación de AI guard aplica estos límites para cada organización de Datadog:

| Límite | Valor |
| --- | --- |
| Tokens evaluados por minuto | 14 millones |
| Solicitudes por minuto | 700 |

Para solicitar límites más altos para su organización, comuníquese con [Datadog Support][13].

Cuando su organización excede un límite, AI guard deja de evaluar las solicitudes y la API devuelve un error `429 Too Many Requests`. Lo que sucede con cada solicitud depende del método de integración:

- Las integraciones automáticas y manuales permiten que la llamada al modelo o la llamada a la herramienta continúen sin una evaluación.
- Las llamadas al SDK generan un `AIGuardClientError`. Capture este error para decidir si su agente continúa o se detiene.

Para reducir la cantidad de evaluaciones que envía su agente, utilice el [SDK][11] y llame al método evaluate solo donde desee una evaluación. Por ejemplo, evalúe solo las llamadas a herramientas o solo algunas llamadas a herramientas.

Las llamadas a herramientas configuradas como {{< ui >}}Pass{{< /ui >}} o {{< ui >}}Block{{< /ui >}} en las [políticas de herramientas][18] y los mensajes que coinciden con [reglas personalizadas][19] omiten la evaluación y no se facturan. Estas solicitudes aún cuentan para los límites de uso.

En aplicaciones de Python que utilizan integraciones automáticas o manuales, [omita las evaluaciones con middleware][17] para las solicitudes que no las necesiten.

### Residencia, retención y privacidad de datos {#data-residency-retention-and-privacy}

AI guard procesa todas las evaluaciones en los EE. UU., independientemente de su sitio de Datadog.

El [`AI Guard Default` filtro de retención][14] mantiene los spans de AI guard durante 30 días, y estos spans no se facturan como spans indexados. Para restringir qué usuarios pueden ver los spans de AI guard, consulte [Limitar el acceso a los spans de AI guard][12].

Los proveedores de modelos externos que utiliza AI guard para la evaluación operan bajo una política de retención de datos cero. Datadog no entrena modelos con sus datos. AI guard cifra los datos en tránsito con TLS.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
[2]: /es/security/ai_guard/setup/
[4]: /es/security/ai_guard/policies/
[6]: /es/security/ai_guard/sensitive_data_redaction/
[7]: /es/security/ai_guard/signals/#investigate-signals
[8]: /es/security/ai_guard/signals/#get-additional-context-with-spans
[9]: /es/security/ai_guard/setup/automatic_integrations/
[10]: /es/security/ai_guard/setup/manual_integrations/
[11]: /es/security/ai_guard/setup/sdk/
[12]: /es/security/ai_guard/setup/#limit-access
[13]: /es/help/
[14]: /es/tracing/trace_pipeline/trace_retention/#default-retention-filters
[15]: /es/security/ai_guard/setup/http_api/
[16]: /es/security/ai_guard/middleware/
[17]: /es/security/ai_guard/middleware/#skip-evaluations-for-trusted-traffic
[18]: /es/security/ai_guard/policies/#tools-policies
[19]: /es/security/ai_guard/policies/#custom-rules