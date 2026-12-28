---
further_reading:
- link: /security/security_inbox
  tag: Documentación
  text: Security Inbox
- link: /incident_response/work_management/
  tag: Documentación
  text: Work Management
- link: /bits_ai/bits_code/
  tag: Documentación
  text: Bits Code
- link: /security/code_security/software_composition_analysis/
  tag: Documentación
  text: Software Composition Analysis
- link: /security/cloud_security_management/vulnerabilities/
  tag: Documentación
  text: Cloud Security Vulnerabilities
products:
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
title: Remediation Inbox
---
{{< product-availability >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Remediation Inbox no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

## Descripción general {#overview}

Remediation Inbox agrupa sus hallazgos de [Software Composition Analysis][3] (SCA) y [Cloud Security Vulnerabilities][20] según la corrección que los resuelve, como la actualización de un paquete en un repositorio o de una imagen de contenedor. Cada grupo es una **remediación**. En lugar de clasificar los hallazgos uno por uno, su equipo puede priorizar primero las correcciones que cierran los hallazgos más críticos.

Desde una remediación, puede revisar su impacto, asignar un responsable, realizar el seguimiento del trabajo en un **caso de remediación** en [Work Management][2] y generar una solicitud de extracción con IA.

Remediation Inbox es la pestaña **Remediations** de [Security Inbox][1]. Para abrirla, vaya a [Security Inbox > Remediations][11].

{{< img src="security/remediation_inbox/remediations_tab.png" alt="La pestaña Remediations de Security Inbox, que enumera las actualizaciones de paquetes junto con los hallazgos que resuelve cada una, su contexto y su estado de seguimiento." width="100%">}}

Un flujo de trabajo típico en Remediation Inbox:

1. Filtre la bandeja de entrada para ver las remediaciones de las que su equipo es responsable. Consulte la sección [Filtrar remediaciones](#filter-remediations).
1. Abra la remediación mejor clasificada para revisar su impacto. Consulte la sección [Cómo se priorizan las correcciones](#how-remediations-are-prioritized).
1. Asigne un responsable y cree un caso o ticket para realizar el seguimiento del trabajo.
1. Solucione el problema con IA o vincule una solicitud de extracción que usted mismo haya abierto.
1. Realice el seguimiento de la remediación hasta que sus hallazgos se resuelvan y el caso se cierre.

## Requisitos previos {#prerequisites}

Necesita una de las siguientes opciones:

- Hallazgos de vulnerabilidades en bibliotecas de SCA
- Hallazgos de Cloud Security Vulnerabilities en imágenes de contenedor que se ejecutan en producción

También necesita los [permisos][13] para las acciones que realice:

| Acción | Permisos requeridos |
|---|---|
| Ver remediaciones | `security_monitoring_findings_read` o `appsec_vm_read`, y `cases_read` |
| Crear casos, asignar propietarios y vincular solicitudes de extracción | `security_monitoring_findings_read` o `appsec_vm_read`, y `cases_write` |
| Generar correcciones con Bits Code | `security_monitoring_findings_read` o `appsec_vm_read`, `cases_write`, y `bits_dev_write` (Bits Code Write) |

Para habilitar capacidades opcionales, como correcciones generadas por IA y emisión de tickets de terceros, consulte la sección [Habilitar capacidades de remediación](#enable-remediation-capabilities).

## Cómo se agrupan los hallazgos en remediaciones {#how-findings-are-grouped-into-remediations}

Una remediación agrupa los hallazgos abiertos que resuelve un solo cambio:

| Producto | Remediación | Ejemplo |
|---|---|---|
| Software Composition Analysis | Actualizar un paquete en un repositorio | Actualizar `lodash` en `my-org/web-app` |
| Cloud Security Vulnerabilities | Actualizar una imagen de contenedor o paquete en un repositorio | Actualizar `alpine` a `3.20.3` en el `Dockerfile` de `my-org/web-app` |

Cada remediación enumera las vulnerabilidades (CVE y avisos) que cierra, los hallazgos y archivos afectados, y los propietarios del código de esos archivos.

Cada remediación tiene una solución disponible, pero la IA no puede generar todas las soluciones. Para las soluciones que la IA no puede generar, [cree un caso o ticket](#create-a-case-or-ticket) o [vincule una solicitud de extracción](#link-a-pull-request) que usted mismo haya abierto.

## Cómo se priorizan las remediaciones {#how-remediations-are-prioritized}

Las remediaciones se clasifican según los hallazgos que cierran:

1. Número de hallazgos críticos
1. Número de hallazgos de gravedad alta, cuando el número de hallazgos críticos es igual
1. Número total de hallazgos, cuando ambos conteos son iguales

Por ejemplo, una remediación que cierra 5 hallazgos críticos tiene mayor prioridad que una que cierra 2 hallazgos críticos y 50 hallazgos de gravedad alta.

La disponibilidad de exploits no afecta la clasificación. Para enfocarse en vulnerabilidades explotables, filtre por **Risk**.

## Explorar remediaciones {#explore-remediations}

### Estado de la remediación {#remediation-status}

Las remediaciones se dividen en pestañas de estado. La bandeja de entrada se abre en **To Triage**.

| Estado | Significado |
|---|---|
| To Triage | No se ha tomado ninguna medida. No hay ningún caso adjunto. |
| Open | Hay un caso adjunto y el trabajo no ha comenzado. |
| In Progress | Hay un caso adjunto y el trabajo está en curso. |
| Closed | La remediación no tiene hallazgos abiertos. |

El estado de una remediación sigue el estado de su caso de remediación. Consulte la sección [Ciclo de vida de la remediación](#remediation-lifecycle).

### Tabla de remediaciones {#remediation-table}

Cada fila corresponde a una remediación, con las siguientes columnas:

- **Remediation**: El cambio que se debe realizar, como el paquete o la imagen que se debe actualizar y la versión de destino.
- **Impact**: Los hallazgos y vulnerabilidades que soluciona la corrección, por gravedad, y si alguno tiene un exploit conocido.
- **Contexto**: Dónde se aplica la corrección (repositorio y archivos, o imagen) y los propietarios del código o equipos responsables de ella.
- **Tracking**: El responsable, el caso de remediación o ticket sincronizado, y cualquier solicitud de extracción vinculada.

### Filtrar remediaciones {#filter-remediations}

Utilice la barra de filtros para centrarse en las remediaciones sobre las que su equipo puede actuar. Los filtros se aplican a los hallazgos asociados a cada remediación, por lo que una remediación aparece solo si al menos uno de sus hallazgos coincide. Puede filtrar por:

- **Ownership**: Filtre por equipo, propietario del código, repositorio o servicio para ver las correcciones que le corresponden a su equipo.
- **Risk**: Filtre por gravedad o disponibilidad de exploits para centrarse en las correcciones más urgentes.
- **Finding type**: Filtre por el tipo de hallazgo.
- **Vulnerability**: Filtre por CVE o paquete para realizar un seguimiento de un problema específico en todo su entorno.
- **Triage**: Filtre por el responsable del caso de remediación para ver las remediaciones que se le han asignado.

Haga clic en **Edit Filters** para añadir o eliminar filtros de la barra.

## Ver detalles de la remediación {#view-remediation-details}

Haga clic en una remediación para abrir su panel lateral:

- **Know before you remediate**: Un resumen generado por IA sobre por qué es importante la corrección y qué cambios realiza, además de las opciones para corregirla con IA. Si las funciones de IA no están disponibles para su organización, Datadog muestra un resumen del impacto en su lugar. Consulte la sección [Remediar con IA](#remediate-with-ai).
- **Ticketing, Assignee, and PRs**: El caso de remediación, su propietario y las solicitudes de extracción vinculadas agrupadas por estado (Draft, Open, Merged, Closed), con sus autores.
- **Vulnerabilities**: Las vulnerabilidades que cierra la corrección, con su gravedad, recuento de hallazgos y propietario. Expanda una vulnerabilidad para ver los archivos afectados.
- **View findings**: Abra los hallazgos de la remediación en el explorador de SCA o Cloud Security Vulnerabilities.

{{< img src="security/remediation_inbox/side_panel.png" alt="El panel lateral de una remediación de actualización de paquete, que muestra su resumen, las opciones Fix with Bits Code, Copy fix prompt y Fix with Cursor, los detalles de gestión de tickets y del responsable, y las vulnerabilidades que cierra la corrección." width="100%">}}

## Actúe sobre una remediación {#act-on-a-remediation}

Asignar un propietario, agregar un ticket o iniciar una corrección crea el caso de remediación en [Work Management][2]. Una remediación tiene como máximo un caso de remediación, el cual almacena su propietario, ticket y correcciones.

### Asigne un propietario {#assign-an-owner}

En la columna **Tracking** o en el panel lateral, seleccione un responsable. Si la remediación aún no tiene un caso, Datadog crea uno.

### Cree un caso o ticket {#create-a-case-or-ticket}

1. En la columna **Tracking** o en el panel lateral, haga clic en **Add Ticket**.
1. Seleccione **Work Management**, **Jira**, **ServiceNow** o **Linear**.
1. Para Jira, ServiceNow o Linear, seleccione una plantilla o cree una en el cuadro de diálogo.

   La plantilla define dónde se crea el ticket, como el espacio y el tipo de ticket de Jira, la tabla y el grupo de asignación de ServiceNow, o el equipo de Linear.
1. Opcionalmente, cambie el [proyecto][5] de Work Management vinculado y el responsable.
1. Haga clic en **Crear**.

Datadog crea el caso de remediación en el proyecto que seleccionó o en el proyecto predeterminado **Security Remediation**. Para Jira, ServiceNow y Linear, Datadog también crea el ticket y lo vincula al caso.

Para agregar un ticket a una remediación que ya tiene un caso:

1. Abra el menú junto al caso y seleccione **Route to app**.
1. Seleccione **Jira**, **ServiceNow** o **Linear**.
1. Seleccione una plantilla y luego haga clic en **Confirm**.

El ticket aparece en la columna **Tracking** y en el panel lateral de la remediación.

### Remediar con IA {#remediate-with-ai}

En la sección **Know before you remediate** del panel lateral, elija una de las siguientes opciones:

- **Fix with Bits Code**: [Bits Code][6] abre una sesión de código en el repositorio y prepara una solicitud de extracción. Datadog vincula la sesión y su solicitud de extracción a la remediación a través de un caso secundario. Requiere [configuración de Bits Code][8].
- **Copy fix prompt**: Copie un prompt con el contexto de la corrección para usarlo con su propio agente de codificación.
- **Fix with Cursor**: Abra el prompt de corrección en Cursor.

**Nota**: Para las remediaciones de Cloud Security Vulnerabilities, estas opciones solo están disponibles para imágenes vinculadas al Dockerfile que las compila. Consulte [Vincular imágenes de contenedor a Dockerfiles][21].

Para permitir que su agente de codificación actualice el caso de remediación mientras trabaja, configure el [Datadog MCP Server][15] con el conjunto de herramientas `cases`. El conjunto de herramientas no está habilitado de forma predeterminada, así que agregue `cases` al parámetro `toolsets`, por ejemplo `toolsets=core,cases`.

Para verificar las correcciones de SCA de su agente de codificación, configure el [Code Security MCP Server][7]. El servidor vuelve a escanear su código local y confirma que los hallazgos se resolvieron antes de que usted realice el commit.

### Vincular una solicitud de extracción {#link-a-pull-request}

Si corrigió el problema fuera de Datadog, haga clic en **Link PR** en el panel lateral e ingrese la URL de la solicitud de extracción de GitHub. Datadog vincula la solicitud de extracción con la remediación a través de un caso secundario, y su estado aparece en la bandeja de entrada. Solo se admiten solicitudes de extracción de GitHub.

## Seguimiento del progreso de la remediación {#track-remediation-progress}

Datadog registra cada corrección, ya sea una sesión de Bits Code o una solicitud de extracción vinculada, como un caso secundario del caso de remediación. Los casos secundarios pueden tener sus propios propietarios, lo que permite que varias personas trabajen en partes de la misma remediación.

Mientras una solicitud de extracción vinculada esté abierta o en borrador, el panel lateral muestra **PR opened — awaiting merge**. Después de que la solicitud de extracción se fusiona, los hallazgos permanecen abiertos hasta que el siguiente escaneo confirme la solución. La frecuencia de escaneo depende del producto, y las actualizaciones de estado pueden tardar hasta una hora en aparecer después del escaneo.

Los hallazgos que pertenecen a un caso de remediación muestran el caso vinculado en los exploradores de SCA y Cloud Security Vulnerabilities y en el panel lateral del hallazgo, por lo que cualquier persona que investigue un hallazgo puede ver que ya hay una corrección en curso.

### Ciclo de vida de la remediación {#remediation-lifecycle}

Datadog actualiza el estado de los casos de remediación automáticamente:

- Un caso de remediación pasa a **In Progress** cuando comienza una corrección, como una sesión de Bits Code o una solicitud de extracción vinculada.
- Un caso de remediación se cierra cuando la remediación no tiene hallazgos abiertos. Los hallazgos dejan de formar parte de una remediación cuando se corrigen, se silencian o caducan. Un hallazgo caduca cuando los escaneos ya no lo detectan y no se registró ninguna corrección.
- Un caso de remediación cerrado, incluido uno cerrado manualmente, se vuelve a abrir si la remediación vuelve a tener hallazgos abiertos dentro de los 30 días.

## Habilitar capacidades de remediación {#enable-remediation-capabilities}

Fix with Bits Code, el estado de las solicitudes de extracción y las solicitudes de extracción vinculadas solo son compatibles con repositorios de GitHub.

| Capacidad | Qué permite | Cómo habilitar |
|---|---|---|
| Tickets de terceros | Cree tickets de Jira, ServiceNow o Linear a partir de remediaciones. | Configure la integración con [Jira][17], [ServiceNow][18] o [Linear][19]. Consulte [Cree un caso o ticket](#create-a-case-or-ticket). |
| Resumen de IA | El resumen de **Know before you remediate**. | Disponible de forma predeterminada. No disponible para organizaciones que optaron por no usar funciones de IA o que tienen habilitado el cumplimiento de HIPAA. |
| Fix with Bits Code | Solicitudes de extracción generadas por IA a partir de una remediación. | [Configure Bits Code][8], conecte sus repositorios de GitHub y active el interruptor **AI Products** en los [controles de administración de créditos de IA][16]. |
| Estado de la solicitud de extracción | Estado y autores de las solicitudes de extracción vinculadas. | Instale la [integración de GitHub][9] y otorgue a Datadog acceso al repositorio. |
| Propietarios del código | Propietarios y equipos en cada remediación. | Agregue un archivo `CODEOWNERS` a sus repositorios y configure [Source Code Integration][10]. |
| Verificación de correcciones desde su agente de codificación | Revise las correcciones de SCA antes de hacer commit. | Configure el [Code Security MCP Server][7]. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/security_inbox/
[2]: /es/incident_response/work_management/
[3]: /es/security/code_security/software_composition_analysis/
[5]: /es/incident_response/work_management/projects/
[6]: /es/bits_ai/bits_code/
[7]: /es/security/code_security/dev_tool_int/mcp_server/
[8]: /es/bits_ai/bits_code/setup/
[9]: /es/integrations/github/
[10]: /es/source_code/
[11]: https://app.datadoghq.com/security/issues?si-tab=remediation
[13]: /es/account_management/rbac/permissions/
[15]: /es/mcp_server/setup/
[16]: /es/account_management/billing/ai_credits/#admin-controls
[17]: /es/integrations/jira/
[18]: /es/integrations/servicenow/
[19]: /es/integrations/linear/
[20]: /es/security/cloud_security_management/vulnerabilities/
[21]: /es/security/cloud_security_management/setup/dockerfile_labels/