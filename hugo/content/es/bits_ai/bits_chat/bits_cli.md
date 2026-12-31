---
description: Utilice Bits CLI para chatear con Bits en su terminal, con acceso a sus
  datos de Datadog y a los archivos de su proyecto local.
further_reading:
- link: /bits_ai/bits_chat/
  tag: Documentación
  text: Bits Chat
- link: https://github.com/datadog-labs/bits-cli
  tag: GitHub
  text: Repositorio de Bits CLI
- link: /account_management/billing/ai_credits/
  tag: Documentación
  text: AI Credits
title: Bits CLI
---
{{< callout url="#" btn_hidden="true" header="false">}}
  Bits CLI está en versión preliminar.
{{< /callout >}}

## Descripción general {#overview}

Bits CLI lleva a Bits a su terminal. Haga una pregunta a Bits en lenguaje natural, y Bits responderá utilizando sus datos de Datadog y los archivos de su proyecto actual. Bits también puede editar archivos y ejecutar comandos en su máquina.

{{< img src="bits_ai/bits_chat/bits_cli.png" alt="La pantalla de inicio de Bits CLI en una terminal, que muestra la versión, el sitio y el directorio del proyecto, una lista de conversaciones recientes para reanudar y el campo Ask Bits." style="width:80%;" >}}

Para probar Bits CLI en macOS o Linux, ejecute:

```shell
brew install datadog-labs/pack/bits && bits
```

Para Windows y otras opciones de instalación, consulte [Instalación](#install).

El código fuente, las versiones y el rastreador de problemas de Bits CLI se encuentran en el [repositorio de GitHub de bits-cli][1].

Utilice Bits CLI para:

- Investigar una alerta o incidente mientras observa el código que lo produjo.
- Consultar registros, métricas y trazas sin salir de la terminal.
- Pedir a Bits que proponga y aplique una solución, aprobando cada cambio antes de que Bits lo realice.
- Continuar una conversación de Bits Chat desde Datadog en su terminal, o abrir una conversación de terminal en Datadog.

### Cuándo usar Bits CLI {#when-to-use-bits-cli}

Bits CLI es el propio agente de Datadog. Las herramientas de Datadog están integradas y Bits CLI funciona con sus archivos y comandos locales. Otras opciones de línea de comandos de Datadog funcionan de manera diferente:

- **[Datadog MCP Server][3]**: Proporciona acceso a las herramientas de Datadog al agente de otro proveedor, como Claude Code o Codex. Utilice el servidor MCP cuando desee seguir trabajando en un agente que ya utiliza.
- **[Pup][4]**: Un cliente de línea de comandos para las API de Datadog. Pup no incluye Bits.

Utilice Bits CLI cuando desee capacidades que sean específicas de Bits, tales como:

- Agregar contexto específico de Datadog a sus prompts, como mencionar un servicio, monitor, incidente o panel con `@` para agregarlo a su pregunta
- Interactuar con Bits Chat tanto desde su terminal como desde Datadog, con la opción de alternar entre ambos en la misma conversación
- Iniciar sesión con su cuenta de Datadog, sin necesidad de crear claves de API o configurar una conexión para otro agente

## Requisitos {#requirements}

- macOS (Intel o Apple silicon), Linux (x86_64 o arm64), o Windows (x86_64).
- Un usuario de Datadog cuyo rol tenga el permiso **Bits Chat Access**. Consulte [Permisos de Bits Chat][5].

Bits CLI utiliza su rol de Datadog para obtener datos, de la misma manera que lo hace Bits Chat. Solo puede leer o cambiar los recursos de Datadog que su rol permita.

El uso de Bits CLI consume [Créditos de IA][6].

## Instalar {#install}

En macOS o Linux, instale Bits CLI con Homebrew:

```shell
brew tap datadog-labs/pack
brew install datadog-labs/pack/bits
```

Para Windows, binarios independientes e instrucciones de actualización, consulte [Instalación][7] en el repositorio de bits-cli.

## Iniciar sesión {#sign-in}

La primera vez que ejecute `bits`, elija su [sitio de Datadog][8] e inicie sesión a través de su navegador. Bits CLI utiliza OAuth, por lo que no necesita crear ni administrar claves de API. Bits CLI almacena su inicio de sesión en el almacén de credenciales de su sistema operativo.

Después de iniciar sesión, Bits CLI tiene las mismas herramientas de Datadog que Bits Chat.

## Usar Bits CLI {#use-bits-cli}

Inicie Bits CLI desde el proyecto en el que desea trabajar:

```shell
cd <PROJECT_DIRECTORY>
bits
```

Escriba una instrucción y presione <kbd>Enter</kbd>. Para agregar contexto de Datadog, escriba `@` y busque un servicio, monitor, incidente o panel. Para adjuntar una imagen, suéltela en la instrucción.

## Comandos de Bits CLI {#bits-cli-commands}

Utilice los siguientes comandos en una sesión de Bits CLI:

| Comando | Descripción |
| --- | --- |
| `/new` | Inicie una nueva conversación. |
| `/resume` | Elija una conversación reciente para continuar. |
| `/fork` o `/branch` | Copie la conversación actual y continúe en la copia. La conversación original no cambia. |
| `/rename` | Cambie el nombre de la conversación actual. |
| `/web` | Abra la conversación actual en Datadog. |
| `exit`, `quit` o <kbd>Ctrl</kbd>+<kbd>D</kbd> | Salga de Bits CLI. |

Para todos los comandos y opciones, ejecute `bits --help`.

## Continuar una conversación entre Datadog y su terminal {#continue-a-conversation-between-datadog-and-your-terminal}

Las conversaciones de Bits CLI son conversaciones de Bits Chat, por lo que puede mover una conversación entre Bits Chat en Datadog y su terminal en cualquier momento. Por ejemplo, comience a investigar una alerta en Bits Chat. Luego, abra la misma conversación desde el repositorio del servicio y pídale a Bits que encuentre y corrija el código que causó la alerta.

- **Desde Datadog a su terminal**: Ejecute `/resume` y elija la conversación, o inicie Bits CLI con el ID de la conversación. Bits mantiene el historial completo de la conversación.

  ```shell
  bits --conversation <CONVERSATION_ID>
  ```

- **Desde su terminal a Datadog**: Ejecute `/web` para abrir la conversación actual en Datadog.

Para probar un enfoque diferente sin cambiar la conversación original, ejecute `/fork` para continuar en una copia.

Las conversaciones permanecen en su [historial de Bits Chat][9], son privadas de forma predeterminada y siguen las mismas reglas de uso compartido que otras conversaciones de Bits Chat.

## Aprobar acciones {#approve-actions}

Bits solicita su aprobación antes de leer un archivo en su proyecto, editar un archivo o ejecutar un comando. Cada solicitud muestra el archivo o el comando completo, y dónde se ejecuta.

| Acción | Cuándo lo solicita Bits | Notas |
| --- | --- | --- |
| Leer un archivo | Antes de leer cualquier archivo en su proyecto | Bits recibe el contenido de los archivos aprobados como parte de la conversación. |
| Editar un archivo | Antes de crear o cambiar un archivo en su proyecto | Bits muestra un diff del cambio. |
| Ejecutar un comando | Antes de ejecutar un comando de shell | El comando se ejecuta en su máquina con los permisos de su usuario. |

Cuando Bits solicite aprobación, puede aprobar solo esa acción o aprobar ese tipo de acción por el resto de la sesión. Para aprobar todas las acciones por el resto de la sesión sin avisos, seleccione {{< ui >}}Switch to full access{{< /ui >}}.

<div class="alert alert-warning">Las herramientas para trabajar con archivos están limitadas al directorio de su proyecto, pero los comandos de shell no. Un comando de shell puede leer o cambiar cualquier cosa a la que su cuenta de usuario pueda acceder. Lea cada comando antes de aprobarlo.</div>

## Instrucciones y habilidades del proyecto {#project-instructions-and-skills}

Para darle instrucciones a Bits para un proyecto, por ejemplo, sobre cómo compilarlo y probarlo, agregue un archivo `AGENTS.md` o `CLAUDE.md` a la raíz del proyecto. Bits CLI carga el archivo automáticamente al inicio de cada sesión, sin un aviso de aprobación.

Las habilidades que agregue aparecerán como comandos de barra diagonal. Para ver las habilidades disponibles en la sesión actual, escriba `/`.

## Comentarios {#feedback}

Reporte errores y solicite funciones en [GitHub Issues][10]. Para ver las notas de cada versión, consulte [GitHub Releases][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/bits-cli
[2]: /es/integrations/guide/source-code-integration/
[3]: /es/mcp_server/
[4]: /es/cli/
[5]: /es/bits_ai/bits_chat/#permissions
[6]: /es/account_management/billing/ai_credits/
[7]: https://github.com/datadog-labs/bits-cli#installation
[8]: /es/getting_started/site/
[9]: /es/bits_ai/bits_chat/#chat-history
[10]: https://github.com/datadog-labs/bits-cli/issues
[11]: https://github.com/datadog-labs/bits-cli/releases