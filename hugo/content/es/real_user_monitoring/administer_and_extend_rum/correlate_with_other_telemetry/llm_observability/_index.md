---
algolia:
  tags:
  - llmobs
  - ai agents
  - llm
aliases:
- /es/real_user_monitoring/correlate_with_other_telemetry/llm_observability/
description: Conecte las sesiones de RUM con Agent Observability para rastrear las
  interacciones de los usuarios con los agentes de IA desde el frontend hasta el procesamiento
  de IA en el backend.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: Documentación
  text: Referencia del Agent Observability SDK
title: Correlacione Agent Observability con RUM
---
## Descripción general {#overview}

Correlacione las sesiones de RUM y Agent Observability para obtener mayor visibilidad sobre cómo su aplicación web interactúa con los agentes de IA. Esta correlación conecta las interacciones de los usuarios en el frontend con el procesamiento de IA en el backend.

El vínculo entre RUM y Agent Observability se crea reenviando el ID de sesión de RUM al SDK de Agent Observability.

## Requisitos previos {#prerequisites}

Antes de comenzar, necesita:

- [RUM Browser SDK][1] instalado y configurado en su aplicación web
- [Agent Observability SDK][2] instalado en su servicio de backend
- Cuenta de Datadog con [RUM][3] y [Agent Observability][4] habilitados
- Punto de conexión del agente de IA al que su aplicación web puede llamar

## Configuración {#setup}

### Paso 1: Configure su RUM Browser SDK {#step-1-configure-your-rum-browser-sdk}

Inicialice el RUM Browser SDK en su aplicación web. Para obtener instrucciones de configuración detalladas, consulte la [Guía de configuración de RUM Browser][1].

Debe enviar su ID de sesión de RUM en cada llamada desde su aplicación web a un agente de IA. Consulte los ejemplos a continuación.

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
  /* RUM Browser SDK configuration */
});
```

### Paso 2: Modifique sus llamadas de IA desde el frontend {#step-2-modify-your-frontend-ai-calls}

Actualice su aplicación web para incluir el ID de sesión de RUM en cada llamada a su agente de IA. Para obtener más información sobre la gestión de sesiones de RUM, consulte [Gestionar sesiones][3].

```javascript
 /**
 * Example call to an AI Agent.
 *
 * We send the `session_id` in the body of the request. If the call to the AI agent
 * needs to be a GET request, the `session_id` can be sent as a query param.
 */
 const response = await fetch("/ai-agent-endpoint", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ message, session_id: datadogRum.getInternalContext().session_id }),
});
```

### Paso 3: Actualice su controlador de backend {#step-3-update-your-backend-handler}

Modifique su código del lado del servidor para extraer el ID de sesión y pasarlo al SDK de Agent Observability. Para obtener una configuración detallada de Agent Observability, consulte la [Guía de configuración de Agent Observability][2].

```python
import json

async def handle_message(request_body):
    # Read the session_id sent by the web application
    message_data = json.loads(request_body)
    session_id = message_data.get("session_id")

    # Pass the session_id to your AI agent
    return await agent_loop(
        message=message_data.get("message", ""),
        session_id=session_id,
        # Other arguments your agent needs
    )
```

Utilice el Agent Observability SDK para instrumentar su agente y sus herramientas, y pásele el `session_id`.

### Paso 4: Instrumente su agente de IA {#step-4-instrument-your-ai-agent}

Utilice el Agent Observability SDK para instrumentar su agente y asociarlo con la sesión de RUM. Para obtener una referencia detallada, consulte la [documentación del Agent Observability SDK][5].

```python
async def agent_loop(
    session_id,
    # Other kwargs
):
    LLMObs.annotate(
        span=None,
        tags={"session_id": session_id},
    )
    # Rest of your agent code
```

## Navegación entre RUM y Agent Observability {#navigating-between-rum-and-agent-observability}

Una vez completada la configuración, puede navegar entre los datos correlacionados:

- **De RUM a LLM**: En una sesión de RUM, haga clic en el botón {{< ui >}}LLM Traces{{< /ui >}} en el encabezado del panel lateral para ver las interacciones de IA asociadas.
- **De LLM a RUM**: En un seguimiento de LLM, haga clic en el enlace {{< ui >}}RUM Session{{< /ui >}} para ver la reproducción de la sesión de usuario correspondiente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=browser
[2]: /es/llm_observability/instrument/
[3]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[4]: /es/llm_observability/
[5]: /es/llm_observability/instrument/sdk/