---
description: Aprenda a crear, inspeccionar, actualizar y eliminar canalizaciones en
  Observability Pipelines con agentes de IA, utilizando Datadog MCP Server, la CLI
  de Pup y Bits AI en el generador de canalizaciones.
disable_toc: false
further_reading:
- link: mcp_server/tools/#observability-pipelines
  tag: Documentación
  text: Herramientas MCP de Observability Pipelines
- link: cli/
  tag: Documentación
  text: CLI de Pup
- link: https://docs.datadoghq.com/api/latest/observability-pipelines/
  tag: Documentación
  text: API de Observability Pipelines
title: Administrar Observability Pipelines con agentes de IA
---
## Descripción general {#overview}

Puede utilizar agentes de IA para crear y mantener sus canalizaciones de las siguientes maneras:

- [Bits en el generador de canalizaciones](#bits-in-the-pipeline-builder): Pídale a Bits en la interfaz de usuario de Observability Pipelines que inspeccione, valide, cree y edite canalizaciones. Bits puede hacer todo lo que hace el conjunto de herramientas de MCP Server y también puede actualizar canalizaciones. Puede revisar cada cambio antes de implementarlo.
- [Datadog MCP Server](#datadog-mcp-server): Conecte un agente de IA, como Claude Code o Cursor, al conjunto de herramientas `observability-pipelines` para inspeccionar, validar y crear canalizaciones.
- [CLI de Pup](#pup-cli): Permita que un agente de IA ejecute comandos de Pup para realizar cualquier acción disponible en la API, como listar, crear, actualizar y eliminar canalizaciones.

| Acción | Bits en el generador de canalizaciones | MCP Server | CLI de Pup |
|---|---|---|---|
| Listar e inspeccionar canalizaciones | {{< X >}} | {{< X >}} | {{< X >}} |
| Validar una configuración | {{< X >}} | {{< X >}} | {{< X >}} |
| Crear una canalización | {{< X >}} | {{< X >}} | {{< X >}} |
| Actualizar una canalización | {{< X >}} | | {{< X >}} |
| Eliminar una canalización | | | {{< X >}} |

Una canalización nueva no procesa datos hasta que [instale el Worker][1] para ella. Los cambios están sujetos a los mismos [permisos][2] que los cambios realizados en la interfaz de usuario.

La forma en que se realiza una actualización en una canalización activa depende de la herramienta utilizada para realizar el cambio:

- **Bits en el generador de canalizaciones**: Los cambios permanecen en la página Edit de la canalización. La canalización sigue ejecutando su configuración implementada hasta que haga clic en {{< ui >}}Next: Deploy changes{{< /ui >}}.
- **Pup CLI y la API**: No hay paso de revisión o implementación. La nueva configuración se envía a sus Workers y **se activa inmediatamente** en cada Worker que ejecuta la canalización.

<div class="alert alert-warning">Consulte <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Riesgos de actualizar canalizaciones con Pup o la API</a> antes de permitir que un agente actualice una canalización.</div>

## Bits en el generador de canalizaciones {#bits-in-the-pipeline-builder}

{{< callout url="#" btn_hidden="true">}}
Bits en el generador de canalizaciones está en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

Para crear una canalización con Bits:

1. En la página [{{< ui >}}Create pipeline{{< /ui >}}][8], describa la canalización que desea, elija una de las canalizaciones sugeridas o haga clic en {{< ui >}}Let Bits guide you{{< /ui >}}. Bits abre un borrador en el generador de canalizaciones y lo construye un componente a la vez. Cada paso se previsualiza en el lienzo, con los componentes que agrega o cambia resaltados.
1. Haga clic en un componente resaltado para revisar su configuración, luego acepte o rechace el paso. Revise cuidadosamente las funciones personalizadas y las consultas de filtro. Para aceptar pasos automáticamente, active {{< ui >}}Auto-approve{{< /ui >}} en Bits.
1. Cuando Bits termine, revise la canalización y haga clic en {{< ui >}}Next: Install{{< /ui >}} para instalar el Worker e implementar la canalización. Bits nunca implementa el borrador.

Para actualizar una canalización implementada:

1. Abra la canalización y pídale a Bits el cambio. Bits previsualiza cada paso en el lienzo y resalta los componentes que cambia.
1. Haga clic en un componente resaltado para revisar su configuración, luego acepte o rechace el paso. Revise cuidadosamente las funciones personalizadas y las consultas de filtro. Los pasos aceptados no se implementan automáticamente y la canalización continúa ejecutando su configuración actual.
1. Haga clic en {{< ui >}}Next: Deploy changes{{< /ui >}} para implementar los cambios aceptados. Salir o recargar la página descarta los cambios que no se han implementado.

## Datadog MCP Server {#datadog-mcp-server}

El conjunto de herramientas `observability-pipelines` permite que un agente de IA enumere y describa sus canalizaciones, busque los campos de cada fuente, procesador y destino, valide una configuración y cree una canalización. El conjunto de herramientas no puede actualizar ni eliminar canalizaciones existentes. Para actualizar una canalización, Datadog recomienda usar [Bits en el generador de canalizaciones](#bits-in-the-pipeline-builder).

1. [Configure el Datadog MCP Server][4].
1. Agregue `observability-pipelines` al parámetro de consulta `toolsets` del punto de conexión del MCP Server, por ejemplo:
   
1. Pregúntele a su agente sobre sus canalizaciones. Por ejemplo:
   - "Explique qué hace la canalización Prod Agent Logs."
   - "Cree una canalización de registros que reciba registros del Datadog Agent, descarte los registros de depuración y envíe el resto a Datadog."

Consulte [Herramientas de Observability Pipelines][5] para ver la lista de herramientas y los permisos que requiere cada una.

## CLI de Pup {#pup-cli}

<div class="alert alert-danger"><code>pup obs-pipelines update</code> envía la nueva configuración directamente a sus Workers en ejecución, sin paso de implementación y sin reversión automática. Úselo solo si todos los Workers que ejecutan la canalización están en la versión más reciente, y si todos los secretos, variables de entorno y archivos a los que hace referencia la configuración (como certificados TLS, archivos de tablas de enriquecimiento y archivos de credenciales) existen en cada servidor de Worker. Consulte <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Riesgos de actualizar canalizaciones con Pup o la API</a>.</div>

[Pup][6] es la interfaz de línea de comandos de Datadog para agentes de IA y automatización. Sus comandos `obs-pipelines` cubren el ciclo de vida completo de la canalización, incluidas las actualizaciones y eliminaciones:

| Comando | Descripción |
|---|---|
| `pup obs-pipelines list` | Liste las canalizaciones. |
| `pup obs-pipelines get` | Obtenga la configuración de una canalización como JSON. |
| `pup obs-pipelines validate` | Valide una configuración sin crearla. |
| `pup obs-pipelines create` | Cree una canalización a partir de un archivo JSON. |
| `pup obs-pipelines diff` | Compare un archivo JSON con la canalización activa. |
| `pup obs-pipelines update` | Actualice una canalización a partir de un archivo JSON. El cambio entra en vigor de inmediato. |
| `pup obs-pipelines delete` | Elimine una canalización, incluida una canalización implementada. |

Pup utiliza el formato de la [API de Observability Pipelines][3]. Para conocer los argumentos y las opciones de cada comando, consulte la [referencia de comandos de Pup][12] o ejecute `pup obs-pipelines --help`.

### Riesgos de actualizar canalizaciones con Pup o la API {#risks-of-updating-pipelines-with-pup-or-the-api}

- **Los cambios entran en vigor de inmediato.** Pup envía la nueva configuración a sus Workers. No hay ningún paso de borrador, revisión o implementación, ni reversión automática.
- **La validación no es suficiente para los Workers más antiguos.** `pup obs-pipelines validate` verifica la configuración con la versión más reciente de Worker. Una configuración que pasa la validación aún puede ser incompatible con un Worker más antiguo. La interfaz de usuario del generador de canalizaciones ejecuta verificaciones adicionales y le advierte cuando una configuración no es compatible con su versión de Worker, pero Pup y la API no lo hacen.
- **Una configuración que no se carga detiene la canalización.** Si un Worker no puede cargar la nueva configuración, deja de ejecutar la canalización en lugar de volver a la configuración anterior. La canalización no procesa datos en ese Worker hasta que usted envíe una configuración corregida. Esto garantiza que todos los Workers procesen datos con la misma configuración.
- **Pup no informa errores de Worker.** `pup obs-pipelines update` tiene éxito tan pronto como la API acepta la configuración. No le indica si los Workers la cargaron.

Para actualizar una canalización con Pup:

1. [Actualice cada Worker][9] que ejecute la canalización a la versión más reciente. Si no puede, realice el cambio con [Bits en el generador de canalizaciones](#bits-in-the-pipeline-builder) o en la interfaz de usuario.
1. Guarde la configuración actual en un archivo de respaldo con `pup obs-pipelines get` para que pueda restaurarla. Si el campo heredado `processors` todavía está presente, elimínelo del archivo y conserve `processor_groups`: la API rechaza una configuración que tiene ambos.
1. Haga una copia del respaldo y edítela, por ejemplo, para cambiar la configuración de un procesador.
1. Verifique que cada secreto, archivo y [variable de entorno][10] a la que hace referencia la configuración exista en cada servidor de Worker.
1. Verifique los cambios con `pup obs-pipelines validate` y `pup obs-pipelines diff`.
1. Aplíquelos con `pup obs-pipelines update`.
1. Si agregó, actualizó o eliminó una fuente, un destino o los secretos correspondientes, reinicie el Worker para que el cambio surta efecto. Consulte [Actualizar Pipelines existentes][7].
1. Confirme que los Workers cargaron la nueva configuración y que los datos están fluyendo. Consulte [Monitoreo y solución de problemas][11] para investigar el problema. Si los datos no están fluyendo, restaure la copia de seguridad con `pup obs-pipelines update` de inmediato.

Si un agente de IA ejecuta Pup para usted, configure el agente para que solicite su aprobación antes de ejecutar `pup obs-pipelines update` o `pup obs-pipelines delete`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/observability_pipelines/configuration/install_the_worker/
[2]: /es/observability_pipelines/configuration/access_control/
[3]: /es/api/latest/observability-pipelines/
[4]: /es/mcp_server/setup/
[5]: /es/mcp_server/tools/#observability-pipelines
[6]: /es/cli/
[7]: /es/observability_pipelines/configuration/update_existing_pipelines/
[8]: /es/observability_pipelines/configuration/set_up_pipelines/
[9]: /es/observability_pipelines/guide/upgrade_worker/
[10]: /es/observability_pipelines/guide/environment_variables/
[11]: /es/observability_pipelines/monitoring_and_troubleshooting/
[12]: https://github.com/DataDog/pup/blob/main/docs/COMMANDS.md