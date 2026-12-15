---
aliases:
- /es/security/cloud_security_management/workflows
further_reading:
- link: /security/cloud_security_management
  tag: Documentación
  text: Cloud Security
- link: /actions/workflows/
  tag: Documentación
  text: Workflow Automation
products:
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
- icon: cloud-security-management
  name: Configuraciones erróneas de Cloud Security
  url: /security/cloud_security_management/misconfigurations/
- icon: cloud-security-management
  name: Riesgos de identidad de Cloud Security
  url: /security/cloud_security_management/identity_risks/
title: Automatice Security Workflows con Workflow Automation
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation está en versión preliminar en su sitio de Datadog seleccionado ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

{{< product-availability >}}

[Datadog Workflow Automation][1] le permite organizar y automatizar sus procesos de extremo a extremo mediante la creación de flujos de trabajo compuestos por acciones que se conectan a su infraestructura y herramientas.

Utilice Workflow Automation con [Cloud Security][2] para automatizar sus flujos de trabajo relacionados con la seguridad. Por ejemplo, puede crear flujos de trabajo que le permitan [bloquear el acceso a un bucket público de Amazon S3 mediante un mensaje interactivo de Slack](#block-access-to-aws-s3-bucket-via-slack), o [crear automáticamente un ticket de Jira y asignarlo a un equipo](#automatically-create-and-assign-a-jira-issue).

## Comprender cómo funcionan los activadores y las fuentes {#understanding-how-triggers-and-sources-work}

Workflow Automation le permite activar un flujo de trabajo de forma manual o automática. En los siguientes ejemplos, los flujos de trabajo se activan manualmente haciendo clic en el botón **Run Workflow** en el cuadro **Next Steps** en la parte superior del panel lateral.

Cuando activa un flujo de trabajo, las [variables del objeto de fuente][7] especificadas en el activador se pasan al flujo de trabajo y se pueden utilizar en los pasos posteriores. En los siguientes ejemplos, el evento de activación es un nuevo hallazgo de seguridad.

## Crear un flujo de trabajo {#build-a-workflow}

Puede crear un flujo de trabajo utilizando un flujo preconfigurado a partir de una plantilla lista para usar, o creando un flujo de trabajo personalizado. Para obtener instrucciones detalladas sobre cómo crear un flujo de trabajo, consulte la [documentación de Workflow Automation][3].

### Bloquear el acceso a un bucket de Amazon S3 a través de Slack {#block-access-to-amazon-s3-bucket-via-slack}

Este ejemplo crea un flujo de trabajo de remediación que envía un mensaje interactivo de Slack cuando se detecta un bucket de Amazon S3 público. Al hacer clic en **Approve** o **Reject**, puede bloquear automáticamente el acceso al bucket de S3 o decidir no tomar ninguna medida.

**Nota**: Para crear este flujo de trabajo, debe configurar la [integración de Slack][5].

#### Inicializar el flujo de trabajo {#initialize-the-workflow}

1. En la [página de Workflow Automation][4], haga clic en **New Workflow**.
1. Haga clic en **Add Trigger** > **Security**. 

   **Nota**: Un flujo de trabajo debe incluir un activador de seguridad antes de que pueda ejecutarlo. 

   Las [variables del objeto de fuente][7] del activador le permiten acceder a los datos de configuración de seguridad incorrecta, como el título (`{{ Source.securityFinding.attributes.title }}`).
1. Ingrese un nombre para el flujo de trabajo y haga clic en **Save**.

#### Agregar función JS {#add-js-function}

A continuación, agregue la acción JavaScript Data Transformation Function al lienzo y configúrela para que devuelva el nombre de la región a partir de las etiquetas de la configuración incorrecta.

1. Haga clic en el icono de más (`+`) en el lienzo del flujo de trabajo para agregar otro paso.
2. Busque la acción **JS Function** y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo y pegue lo siguiente en el editor de scripts:
   {{< code-block lang="javascript" >}}
    // Gets the region info from the misconfiguration tags
    // Use `$` to access Trigger or Steps data.
    // Use `_` to access Lodash.
    // See https://lodash.com/ for reference.

    let tags = $.Source.securityFinding.tags

    let region = tags.filter(t => t.includes('region:'))
    if(region.length == 1){
        return region[0].split(':')[1]
    } else {
        return '';
    }
    {{< /code-block >}}

#### Agregar acción de Slack {#add-slack-action}

1. Haga clic en el icono de más (`+`) en el lienzo del flujo de trabajo para agregar otro paso.
2. Busque la acción **Make a decision** para Slack y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo e ingrese la siguiente información:
    - **Workspace**: El nombre de su espacio de trabajo de Slack.
    - **Channel**: El canal al que se enviará el mensaje de Slack.
    - **Prompt text**: El texto que aparece inmediatamente encima de los botones de elección en el mensaje de Slack, por ejemplo, "¿Le gustaría bloquear el acceso público para `{{ Source.securityFinding.attributes.resource_name }}` in region `{{ Steps.GetRegion.data }}`?"

##### Aprobar flujo de trabajo {#approve-workflow}

1. Debajo de **Approve** en el lienzo del flujo de trabajo, haga clic en el icono de más (`+`) para agregar otro paso.
2. Busque la acción **Block Public Access** para Amazon S3 y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo e ingrese la siguiente información:
    - **Connection**: El nombre de la conexión del flujo de trabajo para la integración con AWS.
    - **Region**: `{{ Steps.GetRegion.data }}`
    - **Bucket name**: `{{ Source.securityFinding.attributes.resource_name }}`
4. Under the **Block public access** step on the workflow canvas, click the plus (`+`) para agregar otro paso.
5. Busque la acción **Send message** para Slack y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo e ingrese la siguiente información:
    - **Workspace**: El nombre de su espacio de trabajo de Slack.
    - **Channel**: El canal al que se enviará el mensaje de Slack.
    - **Message text**: El texto que aparece en el mensaje de Slack. Por ejemplo:
    {{< code-block lang="text" >}}
    S3 bucket `{{ Source.securityFinding.attributes.resource_name }}` successfully blocked. AWS API response: 
    ```{{ Steps.Block_public_access }}```

    The issue will be marked as fixed the next time the resource is scanned, which can take up to one hour.
    {{< /code-block >}}

##### Rechazar flujo de trabajo {#reject-workflow}

1. Debajo de **Reject** en el lienzo del flujo de trabajo, haga clic en el icono de más (`+`) para agregar otro paso.
2. Busque la acción **Send message** para Slack y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo e ingrese la siguiente información:
    - **Workspace**: El nombre de su espacio de trabajo de Slack.
    - **Channel**: El canal al que se enviará el mensaje de Slack.
    - **Message text**: El texto que aparece en el mensaje de Slack, por ejemplo, "El usuario rechazó la acción".
4. Haga clic en **Save**.

### Crear y asignar automáticamente una incidencia de Jira {#automatically-create-and-assign-a-jira-issue}

Este ejemplo crea un flujo de trabajo de enrutamiento de tickets automatizado que crea y asigna una incidencia de Jira al equipo correspondiente cuando se detecta un hallazgo de seguridad.

**Nota**: Para crear este flujo de trabajo, debe configurar la [integración de Jira][6].

#### Inicializar el flujo de trabajo {#initialize-the-workflow-1}

1. En la [página de Workflow Automation][4], haga clic en **New Workflow**.
1. Haga clic en **Add Trigger** > **Security**. 

   **Nota**: Un flujo de trabajo debe incluir un activador de seguridad antes de que pueda ejecutarlo. 
   
   Las [variables del objeto de fuente][7] del activador le permiten acceder a datos de configuración de seguridad incorrecta, como el título `{{ Source.securityFinding.attributes.title }}`.
1. Ingrese un nombre para el flujo de trabajo y haga clic en **Save**.

#### Agregar acción de Jira {#add-jira-action}

1. Haga clic en el icono de más (`+`) en el lienzo del flujo de trabajo para agregar otro paso.
2. Busque la acción de Jira **Create issue** y selecciónela para agregarla como un paso en el lienzo de su flujo de trabajo.
3. Haga clic en el paso en el lienzo del flujo de trabajo e ingrese la siguiente información:
    - **Jira account**: La URL de su cuenta de Jira.
    - **Project**: `{{ Source.securityFinding.tags_value.team }}`
    - **Summary**: `{{ Source.securityFinding.attributes.title }}`
4. Haga clic en **Save**.

## Activar un flujo de trabajo {#trigger-a-workflow}

Puede activar un flujo de trabajo existente desde los exploradores de configuraciones incorrectas o de riesgos de identidad, así como cuando tiene un recurso abierto en un panel lateral.
- En un explorador, coloque el cursor sobre el recurso, haga clic en el menú desplegable **Actions** que aparece y, luego, haga clic en **Run workflow**.
  {{< img src="security/cspm/run_workflow_explorer.png" alt="Ejecución de un flujo de trabajo en un recurso desde el explorador de configuraciones incorrectas" style="width:100%;" >}}
- En el panel lateral, en la sección **Next Steps**, haga clic en **Run Workflow** y seleccione un flujo de trabajo para ejecutar.
  {{< img src="security/cspm/run_workflow_next_steps.png" alt="Ejecución de un flujo de trabajo desde la sección Next Steps de un panel lateral" style="width:30%;" >}}

El flujo de trabajo debe tener un activador de seguridad para aparecer en la lista de flujos de trabajo que puede ejecutar. Dependiendo del flujo de trabajo, es posible que deba ingresar parámetros de entrada adicionales, como los detalles y la gravedad del incidente, el nombre del bucket de S3 afectado o el canal de Slack al que desea enviar una alerta.

Después de ejecutar el flujo de trabajo, se muestra información adicional en el panel lateral. Puede hacer clic en el enlace para ver el flujo de trabajo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/workflows
[2]: /es/security/cloud_security_management/
[3]: /es/actions/workflows/build/
[4]: https://app.datadoghq.com/workflow
[5]: /es/integrations/slack/
[6]: /es/integrations/jira/
[7]: /es/actions/workflows/variables/#context-variables