---
description: Monitoree y analice el uso, el costo y la productividad de los agentes
  de IA en toda su organización en Datadog Agent Console, incluidos los agentes de
  codificación, los agentes de conocimiento y los agentes de Bits AI.
further_reading:
- link: /ai_agents_console/setup/
  tag: Documentación
  text: Configurar Agent Console
- link: /integrations/anthropic-usage-and-costs/
  tag: Documentación
  text: Integración de uso y costos de Anthropic
- link: /integrations/openai-codex/
  tag: Documentación
  text: Integración de OpenAI Codex
- link: /integrations/openai/
  tag: Documentación
  text: Integración de OpenAI
- link: /integrations/cursor/
  tag: Documentación
  text: Integración de Grok Build
- link: https://github.com/datadog-labs/trajectory
  tag: Código fuente
  text: Trajectory
- link: https://www.datadoghq.com/blog/claude-code-monitoring
  tag: Blog
  text: Haga un seguimiento de la adopción de Claude Code en su organización con Datadog
    Agent Console
- link: https://www.datadoghq.com/blog/datadog-agent-console/
  tag: Blog
  text: Haga un seguimiento de la adopción de agentes con Datadog Agent Console
title: Agent Console
---
{{< callout url="#" btn_hidden="true" header="Preview">}}
Agent Console está en Preview y disponible para todos los clientes de Datadog.
{{< /callout >}}

La [Agent Console][1] proporciona seguimiento centralizado para herramientas de IA en toda su organización. Recopila datos de uso, costo y actividad de agentes de codificación, agentes de conocimiento, agentes de escritorio y los propios [agentes de Bits AI](#bits-ai-agents) de Datadog. Úsela para comprender a dónde se destina su gasto en IA, quién utiliza qué herramientas y cómo el trabajo asistido por IA afecta la entrega.

{{< youtube id="3SQXi-4oaGc" title="Realice un seguimiento de los costos y el uso de los agentes de codificación de IA con Datadog Agent Console" >}}
<br/>

## Herramientas de IA compatibles {#supported-ai-tools}

| Herramienta | Tipo | Fuente de datos |
|------|------|-------------|
| Claude Code | Agente de codificación | Integración de [Anthropic Usage and Costs][2], u OpenTelemetry para planes Claude Team |
| Grok Build | Agente de codificación | Integración de [Grok Build][3] |
| GitHub Copilot | Agente de codificación | Integración de [GitHub Copilot][4] |
| Codex | Agente de codificación | Integración de [OpenAI Codex][5] |
| Claude Chat, Claude Cowork, Claude Design | Agente de conocimiento | Integración de [Anthropic Usage and Costs][2] |
| ChatGPT Work | Agente de conocimiento | Integración de [OpenAI][13] |
| Microsoft Copilot 365 (Preview) | Agente de conocimiento | Integración de Microsoft Copilot. Para solicitar acceso, comuníquese con su equipo de cuenta de Datadog. |
| Otros agentes de codificación y escritorio | Agente de codificación | [Trajectory][6] |

[Trajectory][6] es una herramienta de código abierto que captura sesiones de más de 30 agentes de codificación y escritorio, incluidos Claude Desktop, Cline, Windsurf, Zed y Goose. Para obtener la lista completa, consulte [Clientes admitidos][7].

Para conectar estas herramientas, consulte [Configurar Agent Console][8].

## Descripción general {#overview}

La pestaña {{< ui >}}Overview{{< /ui >}} muestra el gasto, la adopción y la productividad de IA de su organización en un solo lugar.

{{< img src="/ai_agents_console/agent_console_overview.png" alt="Pestaña Overview de Agent Console que muestra el costo de IA rastreado, el total de usuarios, el costo por solicitud de extracción observada y un desglose del costo rastreado por área de producto y los principales contribuyentes al costo" style="width:100%;" >}}

Los mosaicos de resumen en la parte superior muestran el costo de IA rastreado, el total de usuarios y el costo por solicitud de extracción observada, cada uno comparado con el período anterior.

El gráfico {{< ui >}}Tracked AI cost{{< /ui >}} muestra cómo se distribuye el gasto entre las áreas de producto, como los agentes de codificación y otros agentes, y qué herramientas contribuyen más. Cambie a {{< ui >}}Trend{{< /ui >}} para ver cómo cambia el costo a lo largo del tiempo y seleccione un área de producto para ver más detalles.

### Productivity {#productivity}

La sección {{< ui >}}Productivity{{< /ui >}} grafica el costo de IA frente a las solicitudes de extracción y de fusión fusionadas, el tiempo de fusión y los problemas de Jira resueltos. También realiza un seguimiento del costo por solicitud de extracción o fusión en todos los proveedores conectados. GitHub y GitLab muestran tarjetas separadas para las solicitudes de extracción fusionadas, las solicitudes de fusión fusionadas y el tiempo de fusión. Estas métricas provienen de sus [herramientas de productividad][9] conectadas, como GitHub, GitLab y Jira.

{{< img src="/ai_agents_console/agent_console_productivity_overview.png" alt="Sección Productivity que muestra las solicitudes de extracción fusionadas, el tiempo de fusión, el costo por solicitud de extracción observada y los problemas de Jira resueltos, cada uno graficado frente al costo" style="width:100%;" >}}

### Integrations {#integrations}

La sección {{< ui >}}Integrations{{< /ui >}} muestra una tarjeta para cada fuente de datos conectada, con su estado, total de usuarios, costo estimado y uso de tokens. Habilite {{< ui >}}Group by Provider{{< /ui >}} para combinar productos del mismo proveedor, como Claude Code, Chat, Design y Cowork bajo Anthropic.

{{< img src="/ai_agents_console/agent_console_integrations_overview.png" alt="Sección Integrations con tarjetas para Anthropic, OpenAI, Cursor, Claude Code (OTel), GitHub Copilot, Microsoft Copilot, GitHub y Jira" style="width:100%;" >}}

Haga clic en {{< ui >}}View Dashboard{{< /ui >}} en una tarjeta para abrir un panel dedicado para esa integración. Filtre cada panel por equipo, usuario y modelo.

Por ejemplo, el panel de Anthropic desglosa el costo estimado y los tokens por producto y modelo de Claude:

{{< img src="/ai_agents_console/agent_console_integrations_anthropic.png" alt="Panel de Anthropic que muestra el costo estimado y los tokens de la empresa, el costo por producto de Claude (Claude Code, Chat, Design y Cowork), el costo a lo largo del tiempo y los tokens por modelo" style="width:100%;" >}}

El panel de Codex muestra el costo estimado, los usuarios activos, las sesiones, los créditos y los tokens, junto con las tendencias de uso y adopción y los principales usuarios:

{{< img src="/ai_agents_console/agent_console_codex_integration.png" alt="Panel de Codex que muestra el costo estimado, los usuarios activos, las sesiones, los créditos, el total de tokens, las sesiones y los turnos a lo largo del tiempo, los tokens por tipo y los principales usuarios por turnos y créditos" style="width:100%;" >}}

## My Usage {#my-usage}

La pestaña {{< ui >}}My Usage{{< /ui >}} muestra su propio uso de IA. Incluye su gasto diario, apilado por proveedor, y un desglose de las tareas para las que utilizó agentes de IA. Filtre por proveedor y modelo.

{{< img src="/ai_agents_console/agent_console_my_usage.png" alt="Pestaña My Usage que muestra un gráfico de gasto diario personal apilado por proveedor y un gráfico de desglose de tareas" style="width:100%;" >}}

Utilice la navegación lateral para cambiar entre {{< ui >}}Overview{{< /ui >}}, {{< ui >}}Tasks{{< /ui >}}, {{< ui >}}Productivity{{< /ui >}}, {{< ui >}}Models{{< /ui >}}, {{< ui >}}Skills{{< /ui >}}, {{< ui >}}Tools{{< /ui >}} y {{< ui >}}Sessions{{< /ui >}}. La vista de Tasks utiliza inteligencia de sesión para clasificar los turnos de sus fuentes conectadas, como se describe en la sección [Tasks](#tasks). Las vistas de Skills, Tools y Sessions utilizan datos de sesión de [Trajectory][6] y de los turnos de Codex cuando están conectados. La vista de Models utiliza datos de sus integraciones conectadas.

My Usage y Usage comparten las mismas vistas. Para obtener una descripción de cada vista, consulte [Usage](#usage).

## Uso {#usage}

La pestaña {{< ui >}}Usage{{< /ui >}} proporciona las mismas vistas que My Usage, agregadas en toda su organización. Utilícela para comprender para qué utilizan los equipos los agentes de IA, identificar a los usuarios avanzados y casos atípicos, y comparar la adopción entre equipos.

### Tareas {#tasks}

Agent Console clasifica los turnos de agentes de IA y de chat en tipos de tareas y tipos de subtareas. Utiliza inteligencia de sesión de Datadog junto con etiquetas de tarea del flujo de turnos de Codex (que se muestra como Codex Insights en la interfaz de usuario). Algunos ejemplos incluyen Code Implementation (Bug Fixing, Backend Features, Refactoring), Engineering Operations, Code Validation y Code Understanding.

La inteligencia de sesión clasifica los turnos de cualquiera de las siguientes fuentes conectadas:

- **ChatGPT Enterprise**: API de cumplimiento de OpenAI y API de turnos de Codex (ChatGPT Chat, ChatGPT Work y Codex).
- **Claude Enterprise**: API de cumplimiento de Anthropic (Claude Chat, Claude Cowork (Web) y Claude Design).
- **AI Gateway**: Tráfico de modelos enrutado a través de [Datadog AI Gateway][14].
- **Claude Code (OTel)**: Telemetría de Claude Code enviada a través de OpenTelemetry. Consulte la sección [Claude Code con OpenTelemetry][16] de la página de configuración de Agent Console.
- **Trajectory**: Sesiones de agentes de codificación y de escritorio capturadas con [Trajectory][6] (como Claude Code, Codex, Cursor, OpenCode y Pi). Consulte la sección [Otros agentes de codificación y de escritorio con Trajectory][17] de la página de configuración de Agent Console.

Agent Console combina los turnos de las exportaciones de cumplimiento, los turnos de Codex, AI Gateway y Claude Code (OTel) sin contar dos veces los turnos de Codex entre las fuentes. Para los agentes de codificación, Trajectory sirve como opción de respaldo por usuario para los usuarios que no están cubiertos por otra fuente habilitada. Si tanto Claude Code (OTel) como AI Gateway informan los mismos turnos de Claude Code de los usuarios, Agent Console cuenta esos turnos dos veces.

La vista {{< ui >}}Tasks{{< /ui >}} grafica cada tipo de tarea por alcance de usuario (% de usuarios activos) y gasto por usuario activo. La tabla enumera el costo, el costo por tarea y la cantidad de tareas para cada una. Cambie entre {{< ui >}}Task Type{{< /ui >}} y {{< ui >}}Sub-Task Type{{< /ui >}} para ajustar el nivel de detalle. Las fuentes de la API de Compliance no emiten el costo por turno directamente. Para esas fuentes, Agent Console distribuye el costo diario del producto facturado de cada usuario entre sus turnos clasificados.

{{< img src="/ai_agents_console/agent_console_tasks_2.png" alt="La vista Tasks muestra un gráfico de burbujas de los tipos de tareas por alcance de usuario y gasto por usuario activo, con selectores de Task Type y Sub-Task Type, y una tabla de costo, costo por tarea y recuento de tareas." style="width:100%;" >}}

Seleccione un tipo de tarea para abrir un panel de detalles con sus tipos de subtareas, costo por tarea, costo total de la tarea y cantidad de tareas. Cuando los datos completos de la sesión de Trajectory están disponibles, el panel de detalles también muestra el promedio de turnos y los resultados de las tareas.

{{< img src="/ai_agents_console/agent_console_tasks_view_2.png" alt="El panel de detalles del tipo de tarea Code Implementation muestra las tareas por tipo de subtarea, costo por tarea, costo total de la tarea, número de tareas y promedio de turnos." style="width:100%;" >}}

Para configurar las fuentes de datos para la clasificación de tareas, consulte la sección [Configurar la inteligencia de sesiones][15] de la página Set Up Agent Console.

### Productividad de usuarios y equipos {#user-and-team-productivity}

La vista {{< ui >}}Productivity{{< /ui >}} le brinda visibilidad sobre cómo los ingenieros individuales y los equipos utilizan las herramientas de IA. Úselo para:
- Identificar a los usuarios con mayor gasto y a los colaboradores más productivos
- Detecte anomalías de eficiencia, como ingenieros con un gasto elevado pero bajo rendimiento
- Ver un desglose completo de costos por usuario, agente y modelo
- Examine el gasto, el historial de solicitudes de extracción o merge requests y la combinación de modelos de cualquier persona

{{< img src="/ai_agents_console/user_analytics_user_detail_panel.png" alt="Panel de detalles del usuario que muestra un desglose para un usuario seleccionado, incluyendo el gasto por agente, la combinación de modelos y el historial de PR" style="width:100%;" >}}

### Modelos, habilidades, herramientas y sesiones {#models-skills-tools-and-sessions}

La vista {{< ui >}}Models{{< /ui >}} muestra qué modelos utiliza su organización, según los datos de sus integraciones conectadas.

Para los agentes capturados con [Trajectory][6], las vistas {{< ui >}}Skills{{< /ui >}}, {{< ui >}}Tools{{< /ui >}} y {{< ui >}}Sessions{{< /ui >}} muestran qué habilidades y herramientas utilizan los agentes, y le permiten examinar las sesiones individuales de los agentes.

## Agentes de Bits AI {#bits-ai-agents}

{{< img src="/ai_agents_console/bits_ai_agents.png" alt="Pestaña Bits AI Agents con un gráfico combinado de actividad de agentes a lo largo del tiempo y tarjetas individuales para Bits Investigation, Bits Code y Bits Agent Builder que muestran investigaciones, sesiones y ejecuciones recientes" style="width:100%;" >}}

La pestaña {{< ui >}}Bits AI Agents{{< /ui >}} muestra el uso de los agentes de IA integrados de Datadog junto con sus otras herramientas de IA. La visualización combinada de investigaciones, sesiones y ejecuciones en todos los agentes de Datadog le permite correlacionar la actividad de Bits AI con el resto de su organización.

Las tarjetas individuales resumen la actividad de cada agente de IA de Bits AI, incluyendo [Bits Investigation][10], [Bits Code][11] y [Bits Agent Builder][12]. Haga clic en {{< ui >}}View Details{{< /ui >}} en una tarjeta para examinar ese agente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/ai-agents-console
[2]: /es/integrations/anthropic-usage-and-costs/
[3]: /es/integrations/cursor/
[4]: /es/integrations/github-copilot/
[5]: /es/integrations/openai-codex/
[6]: https://github.com/datadog-labs/trajectory
[7]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[8]: /es/ai_agents_console/setup/
[9]: /es/ai_agents_console/setup/#connect-productivity-tools
[10]: /es/bits_ai/bits_investigation/
[11]: /es/bits_ai/bits_code/
[12]: /es/actions/agents/
[13]: /es/integrations/openai/?tab=apikey
[14]: /es/ai_gateway/
[15]: /es/ai_agents_console/setup/#set-up-session-intelligence
[16]: /es/ai_agents_console/setup/#claude-code-with-opentelemetry
[17]: /es/ai_agents_console/setup/#other-coding-and-desktop-agents-with-trajectory