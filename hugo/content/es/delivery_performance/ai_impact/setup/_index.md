---
description: Configure las fuentes de detección de IA y los ajustes de AI Impact para
  que Datadog pueda clasificar las solicitudes de extracción como asistidas por IA.
further_reading:
- link: /delivery_performance/ai_impact/
  tag: Documentación
  text: Obtenga más información sobre AI Impact
- link: /delivery_performance/dora_metrics/setup/
  tag: Documentación
  text: Configure DORA Metrics.
- link: /ai_agents_console/setup/
  tag: Documentación
  text: Configure Agent Console para agentes de codificación.
title: Configure AI Impact
---
{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
AI Impact está disponible para todos los clientes de Datadog en versión preliminar.
{{< /callout >}}

[AI Impact][1] clasifica cada solicitud de extracción como {{< ui >}}AI-assisted{{< /ui >}} o {{< ui >}}non-AI{{< /ui >}} según las fuentes que detecta para sus herramientas de codificación de IA. Una fuente es una señal de que una herramienta de codificación de IA contribuyó a un commit o una PR. 

Configure sus herramientas de codificación de IA y sus fuentes en [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Delivery Performance{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}AI Impact{{< /ui >}}][2]. Datadog le indica la fuente recomendada para obtener la clasificación más precisa para cada asistente de codificación, y las reglas de mapeo preestablecidas ayudan a detectar la actividad de agentes de revisión y agentes autónomos comunes.

## Requisitos previos {#prerequisites}

AI Impact requiere configurar [DORA Metrics][3] con datos de despliegue, commits y solicitudes de extracción.

No se requiere ninguna configuración específica de IA para ver los datos iniciales, como los commits con coautoría de IA y cierta actividad atribuida a revisiones de IA y agentes autónomos. Para una medición más completa, configure sus herramientas de codificación de IA y sus fuentes como se describe a continuación.

## Cómo funciona la detección de IA {#how-ai-detection-works}

Datadog clasifica la actividad de IA de los siguientes tipos de herramientas de IA:

| Herramientas de IA | Cómo funciona la detección |
|---|---|
| [Asistentes de codificación](#set-up-coding-assistants) | Detectados mediante patrones de coautoría, integraciones configuradas, etiquetas de solicitudes de extracción u otros datos que indiquen contribuciones de una herramienta de IA. La atribución de IA puede ser [directa o inferida](#ai-attribution-modes-for-coding-assistants), dependiendo de la fuente de la herramienta. |
| [Agentes de revisión](#set-up-review-agents) | Detectados mediante reglas de mapeo para comentarios de solicitudes de extracción y reacciones de GitHub. Un agente de revisión se atribuye a una solicitud de extracción cuando una regla hace coincidir al autor de una revisión con un agente nombrado. |
| [Agentes autónomos](#set-up-autonomous-agents) | Detectados mediante reglas de mapeo para logins de autor, correos electrónicos de autor o commit trailers. Se atribuye un agente autónomo a una solicitud de extracción cuando crea el primer commit de la PR. |

### Modos de atribución de IA para asistentes de codificación {#ai-attribution-modes-for-coding-assistants}

AI Impact clasifica cada solicitud de extracción como asistida por IA o no asistida por IA, y cada métrica se basa en esa clasificación. Una PR es asistida por IA cuando al menos uno de sus commits es asistido por IA.

Cada fuente emite señales que proporcionan **atribución directa**, atribución **inferida de la actividad del usuario**, o ambas.

| | Atribución directa | Inferida de la actividad del usuario |
|---|---|---|
| Un commit se considera asistido por IA cuando | La herramienta informa una contribución de IA a ese commit específico, por ejemplo, la integración de Cursor que informa líneas generadas por IA | El autor del commit creó líneas de código con la herramienta de IA el día en que se creó el commit |
| La evidencia está vinculada a | El commit | El autor y el día calendario |
| Qué le indican las métricas | Cómo se desempeña el código asistido por IA en comparación con el código escrito sin IA, y cómo se comparan los usuarios de una herramienta con los de otra | Cómo se desempeñan los desarrolladores que trabajan con IA frente a los que trabajan sin ella, y cómo se comparan los usuarios de una herramienta con los de otra |

La atribución directa es más precisa, porque la señal está adjunta al cambio mismo. La atribución inferida cubre las herramientas que informan el uso sin detalles por commit, y clasifica cada commit que un autor activo realizó ese día como asistido por IA. Un usuario está activo solo los días en que la herramienta informa líneas de código creadas por ese usuario.

De forma predeterminada, el [panel de AI Impact][1] muestra métricas utilizando el modo de atribución más preciso que todas las [herramientas integradas](#supported-ai-coding-assistants-and-sources) tienen en común, de modo que las métricas sean comparables entre herramientas sobre una base equitativa. Por ejemplo, si solo usa Cursor, las métricas utilizan la atribución directa porque es el método más preciso disponible. Si usa tanto Cursor como Claude Code, las métricas se infieren de la actividad del usuario porque la atribución directa no está disponible para Claude Code.

Para seleccionar qué modo de atribución utilizan sus métricas en el [panel de AI Impact][1], configure {{< ui >}}Default AI attribution UI filter{{< /ui >}} en la configuración de AI Impact. La configuración solo afecta cómo se muestran los datos en la UI de AI Impact, no lo que Datadog ingiere. Ambos modos continúan recopilando datos independientemente del modo que seleccione.

## Configurar asistentes de codificación {#set-up-coding-assistants}

[{{< ui >}}AI Impact Settings{{< /ui >}}][2] muestran qué asistentes de codificación y fuentes detecta Datadog. Algunos asistentes de codificación se detectan automáticamente cuando se añaden a sí mismos como [coautor](#co-author-signatures) en los commits que generan. Para capturar de forma más completa la actividad de un asistente de codificación de IA, configure una fuente para él.

### Asistentes de codificación de IA y fuentes compatibles {#supported-ai-coding-assistants-and-sources}

Cada asistente de codificación compatible tiene una fuente recomendada por contexto, enumerada en la siguiente tabla. La fuente recomendada es la más precisa que la mayoría de los usuarios pueden configurar sin trabajo manual por solicitud de extracción, e ingiere datos automáticamente después de la configuración.

| Asistente de codificación | Fuente recomendada | Modo de atribución |
|------------------|--------|-------------|
| Claude Code (API o Platform) | [Integración de Anthropic Usage and Costs][4] | Inferido |
| Claude Code (plan Enterprise) | [Integración de Claude Enterprise User Analytics][5] | Inferido |
| Claude Code (plan Teams) | [OpenTelemetry](#opentelemetry) | Inferido |
| Claude Code (Amazon Bedrock o Google Vertex AI) | [OpenTelemetry](#opentelemetry) | Inferido |
| Codex | [Integración de OpenAI Codex][6] | Inferido |
| Cursor | [Integración de Cursor][7] | Directo |
| GitHub Copilot | [Integración de GitHub Copilot][8] | Inferido |

Para realizar un seguimiento de otros asistentes de codificación o utilizar una fuente diferente para un asistente de codificación compatible, las siguientes fuentes están disponibles para todos los asistentes de codificación:

- [Etiquetas de PR](#pr-label-detection): (Atribución directa) Las PR con una etiqueta designada se marcan como asistidas por IA.
- [Public API](#datadog-public-api): (Inferido a partir de la actividad del usuario) Envíe sus propios datos de eventos a través de la [Datadog Public API][11], y Datadog infiere la atribución de IA a partir de ellos.

### Configurar una fuente para un asistente de codificación {#configure-a-source-for-a-coding-assistant}

1. En [{{< ui >}}AI Impact Settings{{< /ui >}}][2], abra la pestaña {{< ui >}}Coding assistants{{< /ui >}}. La pestaña enumera las herramientas de IA detectadas automáticamente a través de la detección de coautor, así como cualquier otro asistente configurado.
1. Si el asistente de codificación que desea rastrear ya aparece en la lista, selecciónelo para configurar una fuente. De lo contrario, haga clic en {{< ui >}}Add a coding assistant{{< /ui >}} y seleccione el asistente de codificación.
1. Para Claude Code, seleccione el plan que utiliza o la puerta de enlace a través de la cual enruta el tráfico. La [fuente recomendada](#supported-ai-coding-assistants-and-sources) difiere para cada uno.
1. Siga las instrucciones de la UI para configurar la fuente. Expanda las siguientes secciones para obtener detalles sobre cada tipo de fuente:

{{% collapse-content title="Integraciones de Datadog" level="h4" id="datadog-integrations" %}}
En muchos casos, la fuente recomendada es una integración de Datadog para la coding tool, que reporta el uso de IA directamente a Datadog. De estas, solo la integración de Cursor reporta la contribución de IA directamente por commit. Las otras integraciones reportan la actividad del usuario, que Datadog utiliza para inferir la asistencia de IA en los commits que creó ese día un autor activo.

Al configurar un coding assistant en {{< ui >}}AI Impact Settings{{< /ui >}}, haga clic en el botón correspondiente de la sección {{< ui >}}Integration{{< /ui >}} para abrir el integration tile en Datadog y completar la configuración.
{{% /collapse-content %}}

{{% collapse-content title="OpenTelemetry" level="h4" id="opentelemetry" %}}
Utilice OpenTelemetry para reportar datos de uso de IA de determinadas implementaciones de coding assistants, como el plan Teams de Claude Code. Se requiere configuración adicional para Claude Code cuando se ejecuta a través de un gateway externo, como Amazon Bedrock o Google Vertex AI.

1. Configure Claude Code para enviar datos de OpenTelemetry a Datadog siguiendo [Opción 2: OpenTelemetry (OTLP)][9] o [Opción 3: Reenviar datos a través del Datadog Agent][10].
1. Amazon Bedrock o Google Vertex AI: Establezca un atributo de recurso por usuario en su archivo de configuración de Claude Code, por ejemplo `~/.claude/settings.json`:

   ```json
   "OTEL_RESOURCE_ATTRIBUTES": "user.email=user@company.com"
   ```

   AI Impact necesita `user.email` para vincular la actividad a un desarrollador específico e inferir la asistencia de IA en los commits de ese desarrollador.
1. Reinicie Claude Code.

Debido a que `user.email` difiere para cada desarrollador, no puede distribuirse en un único archivo de configuración compartido. Distribuya el archivo de configuración con un sistema de administración de dispositivos móviles (MDM) o un script de aprovisionamiento que escriba el valor al iniciar sesión.
{{% /collapse-content %}}

{{% collapse-content title="Detección de etiquetas de PR" level="h4" id="pr-label-detection" %}}
Las etiquetas de solicitud de extracción permiten atribuir directamente la actividad de cualquier coding assistant, incluidos los que no tienen integración con Datadog. Datadog marca cada commit de una solicitud de extracción etiquetada como asistido por IA.

1. Al configurar un coding assistant en {{< ui >}}AI Impact Settings{{< /ui >}}, haga clic en {{< ui >}}Set Up{{< /ui >}} en la sección {{< ui >}}PR Labels{{< /ui >}}.
1. Ingrese una o más etiquetas que su equipo utilice para identificar las solicitudes de extracción asistidas por IA y haga clic en {{< ui >}}Save{{< /ui >}}.

Cada regla se aplica a toda la solicitud de extracción, por lo que, si algunos commits se escribieron sin asistencia de IA, se clasifican como asistidos por IA. La detección de etiquetas depende de un etiquetado coherente por parte de su equipo, lo cual puede ser difícil de mantener en una organización grande. Úselo para un coding assistant sin integración con Datadog o para un solo equipo que pueda mantener esta práctica.

**Nota**: La detección de etiquetas de PR no está disponible para repositorios de Azure DevOps, porque Azure DevOps no envía etiquetas de solicitud de extracción a Datadog. Para Azure DevOps, utilice [firmas de coautor](#co-author-signatures), una [integración de Datadog](#datadog-integrations) o la [API pública de Datadog](#datadog-public-api) en su lugar.
{{% /collapse-content %}} 

{{% collapse-content title="API pública de Datadog" level="h4" id="datadog-public-api" %}}
Utilice la [API pública de Datadog][11] para enviar sus propios datos de uso de IA a Datadog cuando su organización dirija las herramientas de codificación de IA a través de un gateway interno. La API también permite hacer un seguimiento de un coding assistant que no tiene integración con Datadog. Datadog infiere la asistencia de IA a partir de la actividad del usuario que usted informa.
{{% /collapse-content %}}

{{% collapse-content title="Firmas de coautor" level="h4" id="co-author-signatures" %}}
Algunos coding assistants se añaden como coautores de los commits que generan. Datadog detecta estas firmas de coautor automáticamente; no se requiere configuración adicional. Como la firma está adjunta al commit, la detección de coautores proporciona atribución directa.

La detección de coautores puede subestimar la actividad de IA, ya que no todos los coding assistants se añaden como coautores y una operación de rebase o squash puede eliminar la firma del coautor. Para medir de forma más completa la actividad de un coding assistant, configure otra fuente para él.
{{% /collapse-content %}}

## Configurar review agents {#set-up-review-agents}

Los review agents revisan las solicitudes de extracción en lugar de escribir el código que contienen. Datadog detecta automáticamente los review agents comunes a partir de los comentarios en PR y las reacciones de GitHub. Para hacer un seguimiento de un review agent personalizado, defina una mapping rule que coincida con el author login de sus comentarios de revisión o reacciones. Un review agent personalizado se atribuye a una PR cuando una mapping rule asocia a un autor de revisión con un agente identificado por su nombre.

Para hacer un seguimiento de un review agent con una mapping rule:

1. Abra la pestaña {{< ui >}}Review agents{{< /ui >}} en la configuración de AI Impact.
1. Haga clic en {{< ui >}}Add Review Agent{{< /ui >}}.
1. Ingrese un {{< ui >}}Agent name{{< /ui >}} para identificar al review agent en la UI.
1. Defina una o más reglas que coincidan con el author login del agente asociado con comentarios de revisión o reacciones en PR.

## Configurar autonomous agents {#set-up-autonomous-agents}

Los autonomous agents abren solicitudes de extracción por su cuenta en lugar de ayudar a un desarrollador en un editor. Datadog detecta automáticamente la mayoría de los autonomous agents a partir de agent patterns conocidos. También puede definir mapping rules para identificar agentes que Datadog no detecta automáticamente.

Para hacer un seguimiento de un agente con una mapping rule:

1. Abra la pestaña {{< ui >}}Autonomous agents{{< /ui >}} en la configuración de AI Impact.
1. Haga clic en {{< ui >}}Add Autonomous Agent{{< /ui >}}.
1. Ingrese un {{< ui >}}Agent name{{< /ui >}} para identificar al autonomous agent en la UI.
1. Defina una o más reglas que identifiquen las PR del agente.

### Identificar bots de automatización {#identify-automation-bots}

Los bots de automatización, como los actualizadores de dependencias y los bots de lanzamiento, no son agentes de IA y su actividad no es relevante para AI Impact. Identificar un bot evita que su actividad afecte sus métricas de AI Impact.

Para detectar commits y PR creadas por bots de automatización, habilite la detección automática de bots (para GitHub) y defina mapping rules personalizadas en la [configuración general de Delivery Performance][12].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/dora/ai-impact
[2]: https://app.datadoghq.com/ci/settings/dora/integrations
[3]: /es/delivery_performance/dora_metrics/setup/
[4]: /es/integrations/anthropic-usage-and-costs/
[5]: /es/integrations/claude-enterprise-user-analytics/
[6]: /es/integrations/openai-codex/
[7]: /es/integrations/cursor/?tab=cursorintegrationindatadog#overview
[8]: /es/integrations/github-copilot/
[9]: /es/ai_agents_console/setup/#option-2-opentelemetry-otlp
[10]: /es/ai_agents_console/setup/#option-3-forward-data-through-the-datadog-agent
[11]: /es/api/latest/delivery-performance/send-ai-tool-user-activity/
[12]: https://app.datadoghq.com/ci/settings/dora