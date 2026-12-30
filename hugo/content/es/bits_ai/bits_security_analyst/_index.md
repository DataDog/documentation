---
aliases:
- /es/bits_ai/bits_ai_security_analyst
description: Aprenda cómo Bits Security Analyst investiga de forma autónoma las señales
  de Cloud SIEM y le ayuda a responder a ellas.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: Blog
  text: Automatice las investigaciones de Cloud SIEM con Bits AI Security Analyst
- link: https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026
  tag: Blog
  text: 'Novedades en Cloud SIEM: investigaciones impulsadas por IA, inteligencia
    de amenazas mejorada y operaciones de seguridad escalables'
- link: https://www.datadoghq.com/blog/cloud-security-investigation-ai/
  tag: Blog
  text: Cómo investigar el compromiso de credenciales en la nube con Bits Security
    Analyst
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: Blog
  text: Evalúe, optimice y asegure su pila de IA de Google Cloud con Datadog
title: Bits Security Analyst
---
## Descripción general {#overview}

Bits Security Analyst es un agente de IA autónomo que investiga señales de Cloud SIEM de principio a fin. Consulta señales de seguridad y registros, y utiliza razonamiento basado en datos para recomendar un veredicto sobre cada señal. Cuando llega a una conclusión, sugiere cómo responder, desde ajustar una regla ruidosa hasta ejecutar una acción de mitigación. Al reducir el esfuerzo manual y la fatiga del analista, Bits Security Analyst hace que las operaciones de seguridad sean más fluidas y eficientes.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="El explorador de señales de Cloud SIEM, en la pestaña Bits Security Analyst" style="width:100%;" >}}

### Capacidades clave {#key-capabilities}

- **Investigaciones autónomas**: Cuando una regla de detección está habilitada para Bits Security Analyst, Bits investiga cada señal elegible que genera y marca la señal como Benign, Suspicious o Malicious, con la evidencia que respalda el veredicto.
- **Contexto de la organización**: Las fuentes de conocimiento enseñan a Bits sobre su entorno, sus políticas y cómo su equipo maneja situaciones específicas.
- **Contacto con el usuario**: Bits puede enviar un mensaje al usuario involucrado en una señal para confirmar si realizó la actividad y usar la respuesta como evidencia.
- **Respuesta**: Bits sugiere los siguientes pasos para cada investigación, incluidos el ajuste de reglas y las acciones de mitigación que puede ejecutar desde la investigación.
- **Acceso programático**: Recupere investigaciones a través de la API o desde agentes de IA conectados a Datadog MCP Server.

## Comience {#get-started}

1. Consulte los [requisitos previos](#prerequisites).
2. [Configure Bits Security Analyst][1] y elija qué reglas investigará.
3. Agregue [credenciales][2] para las fuentes de registros que las necesiten, como CrowdStrike o SentinelOne.
4. Agregue [fuentes de conocimiento][3] para que las investigaciones reflejen el contexto de su organización.

### Requisitos previos {#prerequisites}

- Su organización debe utilizar una versión no heredada de Cloud SIEM. Si necesita asistencia, comuníquese con [soporte de Datadog][4].
- Para configurar Bits Security Analyst, necesita el [permiso][5] **Bits Security Analyst Config Write**.

## Características {#features}

{{< whatsnext desc="Aprenda a usar Bits Security Analyst:" >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/configure" >}}<u>Configure Bits Security Analyst</u>: Habilite Bits, elija reglas, conecte fuentes de terceros y configure el contacto con el usuario.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/investigate_signals" >}}<u>Investigue con Bits Security Analyst</u>: Revise investigaciones, veredictos, evidencia, contacto con el usuario y notificaciones.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/knowledge_sources" >}}<u>Fuentes de conocimiento</u>: Proporcione a Bits contexto de la organización, contexto situacional y habilidades.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/respond" >}}<u>Responda con Bits Security Analyst</u>: Ajuste las reglas ruidosas, ejecute acciones de mitigación y utilice flujos de trabajo de mitigación personalizados.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/mcp_api" >}}<u>API y MCP</u>: Acceda a las investigaciones mediante programación.{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[2]: /es/bits_ai/bits_security_analyst/configure#connect-third-party-sources
[3]: /es/bits_ai/bits_security_analyst/knowledge_sources
[4]: /es/help
[5]: /es/account_management/rbac/permissions#cloud-security-platform