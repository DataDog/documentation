---
description: Utilice Agent Tracking para monitorear a sus agentes, sus versiones y
  cuánto cuesta cada versión.
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: Documentación
  text: Prompt Tracking
- link: /llm_observability/guide/agent_monitoring
  tag: Documentación
  text: Seguimiento de agentes
title: Agent Tracking
---
## Descripción general {#overview}

Agent Tracking agrupa los tramos de su aplicación por el agente que los produjo, para que pueda monitorear cada agente, comparar sus versiones y ver cómo cambió su configuración entre versiones.

Agent Tracking le permite:
- Ver todos los agentes en su aplicación, con volumen de llamadas, latencia, tokens, costo estimado y tasa de error
- Encontrar sus agentes más costosos y lentos
- Desglosar la actividad de un agente por versión
- Comparar dos versiones lado a lado, incluyendo una comparación de los cambios en sus instrucciones, herramientas y modelo
- Saltar a los tramos de un agente o una versión específica

{{< img src="llm_observability/monitoring/agent-tracking-hero.png" alt="Sección Agents de Overview de una aplicación en Agent Observability, que muestra Agent Usage, Recent agents, Most Expensive Agents y Highest Latency Agents." style="width:100%;" >}}

Agent Tracking se basa en tres datos:

| Datos | Qué hace | Cómo se configura |
|------|--------------|---------------|
| Atribución de agente | Vincula cada tramo de LLM, de herramienta y de embedding con el agente responsable | Automático |
| Versión del agente | Identifica qué versión de un agente produjo una trace | Manual |
| Manifiesto del agente | Describe la configuración del agente: instrucciones, herramientas, modelo y ajustes del modelo | Automático para algunos frameworks, o manual |

## Configurar Agent Tracking {#set-up-agent-tracking}

### Atribución de agente {#agent-attribution}

La atribución de agente no requiere cambios en el código. Cuando se inicia un tramo, el SDK encuentra su ancestro `agent` más cercano y registra el nombre y el ID de tramo de ese agente en el tramo bajo `meta.agent_attribution`. La atribución se propaga entre servicios mediante encabezados de tracing distribuido.

Los tramos sin un ancestro `agent` no se atribuyen.

#### Versiones de SDK compatibles {#supported-sdk-versions}

| SDK | Versión mínima |
|-----|-----------------|
| Python | 4.13.0 |
| Node.js | 5.121.0 o 6.10.0 |
| Java | 1.66.0 |

### Versión de Agent {#agent-version}

Establezca una versión en el tramo de su agente. La versión se establece como una etiqueta `agent_version` en el tramo del agente y en los tramos iniciados dentro de él en el mismo proceso. Agent Tracking utiliza la etiqueta en los tramos de LLM y de embedding del agente para desglosar los tokens y el costo por versión.

{{< tabs >}}
{{% tab "Python" %}}
Requiere `ddtrace` v4.14.0+.

**Nota**: En versiones anteriores a la v4.17.0, los tramos secundarios no se etiquetan automáticamente. Etiquete esos tramos con `LLMObs.annotation_context(tags={"agent_version": "v2"})` para desglosar los tokens y el costo por versión.

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner", version="v2"):
    ...
```

También puede pasar `agent={"version": "v2"}` a `LLMObs.annotate()` o `LLMObs.annotation_context()`.
{{% /tab %}}
{{% tab "Node.js" %}}
Requiere `dd-trace` v5.134.0+ o v6.23.0+.

```javascript
const { llmobs } = require('dd-trace')

llmobs.trace({ kind: 'agent', name: 'travel_planner', version: 'v2' }, () => {
  // ...
})
```

La versión no debe contener una coma. También puede declararla con `llmobs.annotate({ agent: { version: 'v2' } })` o `llmobs.annotationContext({ agent: { version: 'v2' } }, fn)`.
{{% /tab %}}
{{% tab "Java" %}}
Requiere `dd-trace-java` v1.66.0+.

```java
LLMObsSpan agentSpan = LLMObs.startAgentSpan("travel_planner", null, null, "v2");
```

La versión solo se propaga cuando se pasa a `startAgentSpan`. Configurar posteriormente la etiqueta `agent_version` con `setTag` solo etiqueta ese tramo.
{{% /tab %}}
{{< /tabs >}}

### Manifiesto de Agent {#agent-manifest}

El manifiesto del agente describe cómo se configura un agente. Agent Tracking lo utiliza para mostrar qué cambió entre versiones.

#### Automático {#automatic}

El SDK de Python informa automáticamente un manifiesto para los agentes creados con frameworks compatibles. Cada integración informa los campos del manifiesto que su framework pone a disposición, por lo que los campos pueden variar según el framework. Los frameworks compatibles incluyen PydanticAI, OpenAI Agents SDK, CrewAI, LangGraph, Google ADK y Claude Agent SDK.

#### Manual {#manual}

{{< tabs >}}
{{% tab "Python" %}}
Requiere `ddtrace` v4.16.0+. Pase un diccionario `agent` a `LLMObs.annotate()` en un tramo de agente, o a `LLMObs.annotation_context()` para aplicarlo a cada tramo de agente en un bloque:

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner") as span:
    LLMObs.annotate(
        span=span,
        agent={
            "version": "v2",
            "instructions": "You help users plan trips.",
            "model": "gpt-4o",
            "model_settings": {"temperature": 0.2},
            "tools": [
                {
                    "name": "search_flights",
                    "description": "Search for flights between two cities.",
                    "parameters": {"origin": {"type": "string", "required": True}},
                },
            ],
        },
    )
```
{{% /tab %}}
{{% tab "Node.js" %}}
Requiere `dd-trace` v5.132.0+ o v6.21.0+.

```javascript
llmobs.trace({ kind: 'agent', name: 'travel_planner' }, () => {
  llmobs.annotate({
    agent: {
      version: 'v2',
      instructions: 'You help users plan trips.',
      model: 'gpt-4o',
      modelSettings: { temperature: 0.2 },
      tools: [{ name: 'search_flights', description: 'Search for flights between two cities.' }]
    }
  })
})
```
{{% /tab %}}
{{% tab "Java" %}}
Requiere `dd-trace-java` v1.67.0+.

```java
agentSpan.annotateAgentManifest(
    LLMObs.AgentManifest.builder()
        .instructions("You help users plan trips.")
        .model("gpt-4o")
        .tools(List.of(LLMObs.AgentTool.from("search_flights")))
        .build());
```
{{% /tab %}}
{{< /tabs >}}

Todos los campos del manifiesto son opcionales. Las claves que no están en la siguiente tabla se descartan, y cada anotación posterior actualiza solo los campos que establece.

| Campo | Descripción |
|-------|-------------|
| `name` | El nombre del agente. El valor predeterminado es el nombre del tramo del agente. |
| `instructions` | Las instrucciones del sistema con las que se ejecuta el agente. |
| `model` | El modelo al que el agente está configurado para llamar. |
| `model_settings` | Parámetros de inferencia como `temperature`, `max_tokens` y `top_p`. Las claves específicas del proveedor se eliminan. |
| `tools` | Las herramientas que el agente puede invocar. Cada herramienta requiere un `name` y acepta un `description` y `parameters` opcionales. |

{{< img src="llm_observability/monitoring/agent-version-manifest.png" alt="Una sola versión de agente en el panel lateral del agente, que muestra sus herramientas junto con gráficos de uso, costo y latencia." style="width:100%;" >}}

## Utilice Agent Tracking en Agent Observability {#use-agent-tracking-in-agent-observability}

Vea su aplicación en Agent Observability y abra el {{< ui >}}Overview{{< /ui >}}. La sección {{< ui >}}Agents{{< /ui >}} contiene:

- {{< ui >}}Agent Usage{{< /ui >}}: Un gráfico de series temporales que muestra las llamadas por agente a lo largo del tiempo
- {{< ui >}}Recent agents{{< /ui >}}: La última vez que se detectó a cada agente, número de versiones, latencia p95, tokens, costo estimado, recuento de tramos y tasa de error
- {{< ui >}}Most Expensive Agents{{< /ui >}}: Agentes clasificados por costo estimado
- {{< ui >}}Highest Latency Agents{{< /ui >}}: Agentes clasificados por duración p95

Los tokens y el costo se suman a partir de los tramos de LLM y embedding atribuidos a cada agente.

Haga clic en un agente para abrir un panel lateral con métricas desglosadas por versión. Seleccione una versión para ver sus instrucciones y manifiesto.

{{< img src="llm_observability/monitoring/agent-version-details.png" alt="Panel lateral del agente que muestra el uso por versión y una tabla de versiones con tramos, tokens, costo, latencia y tasa de error." style="width:100%;" >}}

Haga clic en {{< ui >}}Compare{{< /ui >}} para comparar dos versiones lado a lado, incluyendo sus instrucciones, herramientas y modelo.

{{< img src="llm_observability/monitoring/agent-version-compare.png" alt="Dos versiones de agente comparadas lado a lado, con una comparación de sus instrucciones y el uso por versión." style="width:100%;" >}}

Haga clic en {{< ui >}}View Spans{{< /ui >}} para abrir [Trace Explorer][1] filtrado por ese agente o versión.

## Limitaciones de Agent Tracking {#agent-tracking-limitations}

- **Solo el agente más cercano**: Un tramo se atribuye a su agente ancestro más cercano. Cuando un agente llama a otro, las llamadas al LLM realizadas por el agente interno cuentan solo para el agente interno, no para el externo.
- **Los agentes se identifican por nombre**: Dos agentes con el mismo nombre se combinan, y cambiar el nombre de un agente inicia un nuevo historial.
- **La propagación de versiones se limita al proceso**: `agent_version` no se propaga entre servicios.
- **Comparación de versiones**: La comparación abarca las instrucciones, las herramientas y el modelo. Otros campos del manifiesto se muestran pero no se comparan.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces