---
description: Utilice Bits Investigation desde asistentes de IA, aplicaciones y la
  línea de comandos con herramientas MCP, la API de Bits AI y pup.
title: MCP, API, CLI
---
Utilice Bits Investigation desde asistentes de IA, aplicaciones y la línea de comandos para buscar y leer investigaciones existentes, activar nuevas investigaciones y dirigir investigaciones en curso con contexto adicional.

## Requisitos {#requirements}

Activar y dirigir investigaciones requiere el `Bits Investigations Write` [permiso][1]. Buscar y recuperar investigaciones requiere `Bits Investigations Read`.

## Datadog MCP Server {#datadog-mcp-server}

El conjunto de herramientas `investigator` del Datadog Model Context Protocol (MCP) Server incluye herramientas de lectura para buscar y leer investigaciones existentes y sus hallazgos. También permite a los asistentes de IA activar investigaciones para alertas de monitores, incidentes o una descripción en lenguaje natural, y dirigir una investigación en curso con contexto adicional.

Para conocer las herramientas disponibles, los permisos requeridos y ejemplos de prompts, consulte [Investigaciones en la referencia de herramientas MCP][2].

### Configuración y pruebas {#setup-and-testing}

Ingrese el siguiente prompt en su asistente de IA para verificar la disponibilidad de herramientas y probar una investigación. Para obtener detalles de configuración, consulte [Configuración del Datadog MCP Server][3].

{{< code-block lang="text" wrap="true" >}}
Check whether Bits Investigation tools, such as trigger_bits_ai_investigation, are available. If they aren't available, help me set them up by following https://docs.datadoghq.com/mcp_server/setup/. The investigator toolset is included in toolsets=all.

Once the tools are available, help me find a monitor that is currently alerting and trigger a Bits investigation to figure out what's wrong.
{{< /code-block >}}

## Bits AI API {#bits-ai-api}

Utilice la API de Bits AI para activar, listar y recuperar investigaciones desde aplicaciones y scripts de automatización. Para conocer los parámetros de solicitud, la autenticación y ejemplos de código, consulte la [referencia de la API de Bits AI][4].

## Pup CLI {#pup-cli}

Utilice [pup][5], la herramienta de línea de comandos de Datadog, para listar, recuperar y activar investigaciones: `pup investigations list`, `pup investigations get` y `pup investigations trigger`. El comando trigger acepta una solicitud de investigación desde un archivo JSON con `--file`.

Ejecute `pup investigations --help` para ver el uso y las opciones del comando.

[1]: /es/account_management/rbac/permissions/#bits-ai
[2]: /es/mcp_server/tools/#investigations
[3]: /es/mcp_server/setup/
[4]: /es/api/latest/bits-ai/
[5]: https://github.com/DataDog/pup