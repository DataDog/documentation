---
aliases:
- /es/bits_ai/query_examples/
description: Conozca Bits AI, su compañero de IA con capacidad de actuar de forma
  autónoma en Datadog, que automatiza los flujos de trabajo de desarrollo, seguridad
  y operaciones.
disable_toc: false
further_reading:
- link: /account_management/billing/ai_credits/
  tag: Documentación
  text: AI Credits
- link: /mcp_server/
  tag: Documentación
  text: Obtenga información de observabilidad de agentes de IA con Datadog MCP Server
- link: https://www.datadoghq.com/blog/bits-ai-sre/
  tag: Blog
  text: Presentamos Bits Investigation, su compañero de guardia de IA
- link: https://www.datadoghq.com/blog/bits-ai-dev-agent/
  tag: Blog
  text: Identifique problemas automáticamente y genere correcciones con Bits Code
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: Blog
  text: Automatice las investigaciones de Cloud SIEM con Bits AI Security Analyst
- link: https://www.datadoghq.com/blog/introducing-bits-assistant/
  tag: Blog
  text: Busque y actúe en todo Datadog para resolver problemas más rápido con Bits
    Chat.
- link: https://www.datadoghq.com/blog/how-to-use-ai-more-effectively/
  tag: Blog
  text: 'Cómo usar herramientas de IA de manera más efectiva: consejos de los ingenieros
    de Datadog'
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Encuentre y solucione problemas de producción de forma autónoma con Bits AI
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Solucione problemas de infraestructura automáticamente con Bits Autonomous
    Operations
- link: https://www.datadoghq.com/product/ai/bits-ai-agents/
  tag: Página del producto
  text: Bits AI Agents
title: Bits AI
---
## Descripción general {#overview}

Bits AI es su compañero de IA con capacidad de actuar de forma autónoma en Datadog. Bits le ayuda con los flujos de trabajo operativos en desarrollo, seguridad y DevOps, y puede operar de forma autónoma como su primer respondedor de guardia. Puede chatear y colaborar con Bits en tiempo real, o delegar tareas como investigaciones de alertas, correcciones de código o triaje de seguridad.

En Datadog, Bits AI es el lugar central para trabajar con Bits. Desde Bits AI, usted puede:

- Chatear con Bits para buscar y actuar en todo Datadog mediante lenguaje natural
- Asignar a Bits para que trabaje de forma autónoma en todo su entorno
- Crear automatizaciones personalizadas que ejecuten agentes según un horario o en respuesta a un activador
- Administrar la configuración y el uso de Bits AI para su organización

Conozca los precios de Bits AI en [AI Credits][1].

## Bits Chat {#bits-chat}

Use Bits Chat para buscar y actuar en todo Datadog mediante lenguaje natural. Por ejemplo, pídale a Bits que investigue un incidente, explore su telemetría, cree un panel o consulte sus datos con DDSQL.

Bits Chat utiliza su rol de Datadog para obtener datos, por lo que solo puede acceder a los recursos que usted tiene permiso para visualizar o modificar.

Para obtener más información, consulte [Bits Chat][2].

## Autonomous Ops {#autonomous-ops}

Bits Autonomous Operations (Autonomous Ops) le permite asignar a Bits como el primer respondedor de guardia para sus sistemas. Usted define uno o más contextos para que Bits los supervise. Cuando ocurre un problema en un contexto, Bits lo clasifica. Luego, Bits decide si manejar el problema o transferirlo a alguien de su equipo, según los [guardrails][11] que usted establezca.

Para cada problema, Bits:

1. Clasifica la alerta para decidir si requiere acción.
1. Investiga la causa raíz.
1. Recomienda los siguientes pasos y puede tomar medidas de remediación dentro de los guardrails que usted defina.
1. Verifica que el problema esté resuelto.

Para obtener más información, consulte [Bits Autonomous Operations][8].

## Automatizaciones personalizadas {#custom-automations}

Las automatizaciones personalizadas orquestan agentes creados con [Bits Agent Builder][10] para realizar tareas específicas.

Usted puede crear una automatización personalizada para casi cualquier tarea en Datadog que requiera un paso de agente. Por ejemplo, una automatización personalizada puede enviar al canal de Slack de su equipo un resumen diario de las tasas de error de un servicio. O bien, una automatización personalizada puede revisar los registros de cada nueva señal de seguridad, decidir si la señal es un falso positivo y, luego, notificar al equipo si la señal requiere seguimiento.

Para crear y administrar automatizaciones personalizadas en Datadog, vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Custom Automations{{< /ui >}}][12]. Desde allí, usted puede crear automatizaciones, activarlas o desactivarlas, revisar cada ejecución de automatización y administrar los agentes que utilizan sus automatizaciones.

También puede crear y administrar automatizaciones personalizadas con [Bits Chat][2] o con un coding agent.

<div class="alert alert-info">Para un agente preconfigurado que maneje el trabajo operativo continuo, utilice <a href="#autonomous-ops">Autonomous Ops</a> en lugar de una automatización personalizada.</div>

## Configuración {#settings}

Utilice Settings para controlar lo que Bits sabe sobre su organización, cómo se conecta Bits a sus herramientas y cómo su equipo utiliza Bits:

La configuración de - **Knowledge**, como Bits.md, skills y memories, le da a Bits contexto sobre su organización.
La configuración de - **Administration** controla las integraciones, los guardrails, el historial de acciones, el uso de créditos y los rate limits.

Para obtener más información, consulte [Bits AI Settings][4].

## Características {#features}

{{< whatsnext desc="Obtenga información sobre cómo puede utilizar Bits AI:" >}}
   {{< nextlink href="bits_ai/bits_investigation" >}}Investigue alertas con Bits Investigation{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_code" >}}Automatice correcciones de código con Bits Code{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_security_analyst" >}}Clasifique señales de amenazas de seguridad con Bits Security Analyst{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_chat" >}}Explore sus datos de observabilidad con Bits Chat{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_data_analysis" >}}Explore sus datos empresariales en lenguaje natural con Bits Data Analysis{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_detection" >}}Monitoree de forma autónoma las degradaciones del servicio que tengan un impacto significativo con Bits Detection{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_remediation" >}}Tome medidas sobre las causas raíz con Bits Remediation{{< /nextlink >}}
{{< /whatsnext >}}

## Disponibilidad {#availability}

Bits AI no es compatible con los [sitios de Datadog][13] US1-FED y US2-FED.

Los productos AI Credit, como Bits Chat, Bits Investigation y Bits Code, no están disponibles para los clientes del Federal Risk and Authorization Management Program (FedRAMP). Para obtener más información, consulte la sección [Disponibilidad][14] de la página AI Credits.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/billing/ai_credits/
[2]: /es/bits_ai/bits_chat/
[4]: /es/bits_ai/bits_settings/
[8]: /es/bits_ai/bits_autonomous_operations/
[10]: /es/actions/agents/
[11]: /es/bits_ai/bits_remediation/guardrails/
[12]: https://app.datadoghq.com/bits/automations/activity
[13]: /es/getting_started/site/
[14]: /es/account_management/billing/ai_credits/#availability