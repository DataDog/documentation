---
aliases:
- /es/llm_observability/configure/ai_gateway/
description: Enrute las solicitudes de LLM a través de Datadog AI Gateway para controlar
  el acceso, el enrutamiento y el gasto de los modelos, y para observar las solicitudes
  en Agent Observability.
further_reading:
- link: /llm_observability/
  tag: Documentación
  text: Agent Observability
- link: /account_management/personal-access-tokens/
  tag: Documentación
  text: Tokens de acceso personal
- link: /account_management/org_settings/service_accounts/
  tag: Documentación
  text: Cuentas de servicio
- link: /ai_gateway/getting_started/
  tag: Documentación
  text: Comience con AI Gateway
- link: https://www.datadoghq.com/blog/govern-access-datadog-ai-gateway/
  tag: Blog
  text: Controle el tráfico de LLM y el gasto con Datadog AI Gateway
title: AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

AI Gateway de Datadog le permite controlar cómo su organización utiliza los modelos de lenguaje grandes (LLM) al enrutar el tráfico de agentes y aplicaciones a través de un único punto de conexión. Debido a que cada solicitud pasa por un punto de control, usted puede:

- Llame a modelos de múltiples proveedores a través de un punto de conexión y un conjunto de credenciales de Datadog
- Ofrezca a quienes realizan solicitudes un identificador de modelo estable con [reglas de enrutamiento](/ai_gateway/routing/) y alternativas ordenadas
- Controle qué equipos, usuarios y cuentas de servicio pueden usar cada modelo con [políticas de acceso](/ai_gateway/access_control/)
- Facture el uso de Claude Code y Codex a la suscripción de Claude o ChatGPT de cada usuario con [proveedores de suscripción](/ai_gateway/providers/#use-subscription-providers)
- Realice un seguimiento y limite el gasto con [presupuestos](/ai_gateway/spend_controls/#set-budgets)
- Limite las solicitudes, los tokens y el gasto por minuto con [límites de tasa](/ai_gateway/spend_controls/#set-rate-limits)
- Evalúe los prompts y las respuestas con [barreras de protección](/ai_gateway/security/#apply-guardrails) basadas en AI guard
- Investigue las solicitudes con spans en Agent Observability

## Comience {#get-started}

[Envíe su primera solicitud](/ai_gateway/getting_started/) a través de AI Gateway y búsquela en Agent Observability.

## Guías de configuración {#configuration-guides}

| Tarea | Guía |
|---|---|
| Conecte cuentas de proveedores y descubra modelos | [Conectar proveedores](/ai_gateway/providers/) |
| Autentique solicitudes y elija formatos de solicitud, puntos de conexión e identificadores de modelo | [Enviar solicitudes](/ai_gateway/requests/) |
| Conecte agentes de codificación con Trajectory, o configure clientes y SDK | [Conectar aplicaciones](/ai_gateway/applications/) |
| Cree alias de modelo, divida el tráfico por sesión, dirija por tarea y agregue alternativas | [Dirigir solicitudes](/ai_gateway/routing/) |
| Otorgue acceso a modelos y reglas de enrutamiento | [Controlar el acceso a modelos](/ai_gateway/access_control/) |
| Establezca presupuestos y límites de tasa | [Controlar el gasto y el uso](/ai_gateway/spend_controls/) |
| Aplique barreras de protección y controle el contenido registrado de prompts y respuestas | [Security y captura de datos](/ai_gateway/security/) |
| Revise el uso e inspeccione las solicitudes | [Observar la actividad de AI Gateway](/ai_gateway/observability/) |
| Planifique y opere su gateway | [Mejores prácticas](/ai_gateway/best_practices/) |
| Diagnostique solicitudes fallidas o faltantes | [Solución de problemas](/ai_gateway/troubleshooting/) |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}