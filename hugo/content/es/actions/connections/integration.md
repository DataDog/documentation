---
aliases:
- /es/actions/connections/aws_integration/
- /es/actions/connections/integration_connections/
description: Utilice las credenciales de las integraciones de Datadog existentes para
  autenticar acciones en flujos de trabajo y aplicaciones.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: Documentación
  text: Obtenga más información sobre las credenciales de conexión
- link: /actions/execution_policies/
  tag: Documentación
  text: Controle el acceso a las acciones con Execution Policies
title: Conexiones de integración
---
## Descripción general {#overview}

Las conexiones de integración permiten que Datadog Workflow Automation, Actions y [Bits Guardrails][11] (para acciones de remediación compatibles) utilicen credenciales que ya están configuradas en una integración de Datadog, sin crear una conexión por separado. Dependiendo de la integración, Datadog controla los permisos de ejecución de acciones ya sea a través de [Execution Policies][1] (para AWS y Azure) o a través del permiso {{< ui >}}Executor{{< /ui >}} en la instancia de integración (para ServiceNow).

## Casos de uso admitidos {#supported-use-cases}

Las conexiones de integración se admiten para:

- **ServiceNow**: utilice las credenciales de una instancia de integración de ServiceNow existente para ejecutar acciones de ServiceNow. Los permisos se controlan mediante el permiso {{< ui >}}Executor{{< /ui >}} en la instancia de integración. Consulte la sección [Configuración](#configuration).
- **AWS**: utilice las credenciales de una cuenta de integración de AWS existente para ejecutar acciones de AWS (lectura y escritura), autorizadas mediante [Execution Policies][1]. Consulte la sección [Conexiones de integración de AWS y Azure](#aws-and-azure-integration-connections).
- **Azure**: utilice las credenciales de un registro de aplicación de integración de Azure existente para ejecutar acciones de Azure (lectura y escritura), autorizadas mediante [Execution Policies][1]. Consulte la sección [Conexiones de integración de AWS y Azure](#aws-and-azure-integration-connections).

Para otras integraciones u operaciones, [cree una conexión][2].

## Configuración {#configuration}

El proceso de configuración depende de cómo la integración autorice las acciones:

- **ServiceNow**: otorgue el permiso {{< ui >}}Executor{{< /ui >}} en la instancia de integración, como se describe a continuación.
- **AWS** y **Azure**: cree una {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] para la cuenta de AWS o el registro de aplicación de Azure de destino. Consulte la sección [Conexiones de integración de AWS y Azure](#aws-and-azure-integration-connections).

Antes de comenzar, confirme que la integración esté activa y que tenga permiso para administrar el acceso a ella.

### 1. Configure los permisos de la integración de ServiceNow {#1-configure-servicenow-integration-permissions}

Para configurar el permiso {{< ui >}}Executor{{< /ui >}} para una instancia de integración de ServiceNow:

1. En Datadog, navegue a [**Integrations**][3].
1. Haga clic en la integración {{< ui >}}ServiceNow{{< /ui >}}.
1. Seleccione la instancia de ServiceNow que desea utilizar para ejecutar acciones.
1. Haga clic en {{< ui >}}Set Permissions{{< /ui >}}.
    - Si ve un botón {{< ui >}}Request Edit Access{{< /ui >}} en lugar de un botón {{< ui >}}Set Permissions{{< /ui >}}, pídale al administrador de su organización de Datadog que lo agregue como Editor para la instancia.
1. Seleccione un usuario, equipo u organización y haga clic en {{< ui >}}Add{{< /ui >}}.
1. En {{< ui >}}People with access{{< /ui >}}, seleccione el permiso {{< ui >}}Executor{{< /ui >}}.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

### 2. Agregue la integración de ServiceNow a una acción {#2-add-the-servicenow-integration-to-an-action}

1. En [Workflow Automation][4], haga clic en el flujo de trabajo que desea editar.
1. Agregue una acción de ServiceNow.
1. En el panel de configuración, haga clic en el menú desplegable {{< ui >}}Connection{{< /ui >}} y desplácese hasta {{< ui >}}Existing ServiceNow Integrations{{< /ui >}}.
1. Seleccione la instancia de ServiceNow que configuró en el paso anterior.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

<a id="aws-integration-connections"></a>
<a id="azure-integration-connections"></a>

## Conexiones de integración de AWS y Azure {#aws-and-azure-integration-connections}

Las conexiones de integración de AWS y Azure utilizan credenciales de una integración de AWS o Azure de Datadog existente para ejecutar acciones de lectura y escritura en flujos de trabajo y en el Action Catalog:

- **AWS**: Asume el rol de IAM predeterminado de la integración de AWS de Datadog.
- **Azure**: Se autentica con un registro de aplicación configurado en la integración de Azure de Datadog.

Datadog autoriza las acciones realizadas mediante conexiones de integración de AWS y Azure a través de [Execution Policies][1], en lugar de permisos a nivel de integración. Los permisos de visualización y edición a nivel de integración (como el acceso {{< ui >}}Viewer{{< /ui >}} y {{< ui >}}Editor{{< /ui >}} a la cuenta de AWS o a la configuración de Azure, o los permisos RBAC de configuración de AWS y Azure) controlan únicamente quién puede ver o modificar la configuración de la integración, no quién puede ejecutar acciones.

<a id="aws-requirements"></a>

### Requisitos {#requirements}

Para ejecutar una acción con una conexión de integración de AWS o Azure, tanto Datadog como el proveedor de la nube deben autorizar la operación. Execution Policies no otorgan los permisos de nube faltantes, y los permisos de nube no omiten la autorización de Datadog. Cumpla con el requisito de Execution Policy y los requisitos de autenticación y permisos para su proveedor de nube:

- **Autorización de Execution Policy**: Una {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] otorga al usuario ejecutor o a la identidad del flujo de trabajo (acceso {{< ui >}}Resolver{{< /ui >}} o {{< ui >}}Editor{{< /ui >}}) permiso para ejecutar la acción en la cuenta y región de AWS de destino, o en el registro de aplicación y la suscripción de Azure, sin ninguna política {{< ui >}}Deny{{< /ui >}} coincidente.
- **Autenticación y permisos de AWS**:
    - La integración de AWS de Datadog está activa para la cuenta de AWS de destino y configurada con [Role Delegation][5]. No se admiten las integraciones de AWS configuradas con claves de acceso de IAM. Si no ha configurado la integración de AWS, consulte la [documentación de la integración de AWS][6].
    - El rol de IAM predeterminado de la integración de AWS tiene los permisos de IAM de AWS necesarios para la acción (por ejemplo, `ecs:ListClusters` o `ec2:RebootInstances`). AWS aplica de forma independiente esos permisos de IAM cuando se ejecuta la acción.
- **Autenticación y permisos de Azure**:
    - La integración de Azure de Datadog está activa con un registro de aplicación en **Public Azure**. No se admiten Azure Government ni otras nubes soberanas de Azure. Si no ha configurado la integración de Azure, consulte la [documentación de la integración de Azure][9].
    - El registro de aplicación tiene los roles RBAC de Azure y los permisos de Microsoft Entra ID necesarios para la acción. Azure aplica de forma independiente esos roles y permisos cuando se ejecuta la acción.

### Utilice una conexión de integración de AWS o Azure en un flujo de trabajo {#use-an-aws-or-azure-integration-connection-in-a-workflow}

Antes de agregar una conexión de integración de AWS o Azure a un flujo de trabajo, cree una {{< ui >}}Allow{{< /ui >}} Execution Policy desde [**Actions > Execution Policies** para AWS][7] o [**Actions > Execution Policies** para Azure][10]. También puede abrir [**Integrations**][3], seleccionar {{< ui >}}Amazon Web Services{{< /ui >}} o {{< ui >}}Azure{{< /ui >}}, seleccionar la cuenta de AWS o el registro de aplicación de Azure y hacer clic en {{< ui >}}Execution Policies{{< /ui >}}. Consulte la sección [Crear una Execution Policy][8] de la página Execution Policies.

Solo el propietario del flujo de trabajo puede activar Execution Policies para un flujo de trabajo.

1. En [Workflow Automation][4], haga clic en el flujo de trabajo que desea editar.
1. Si Execution Policies están desactivadas para el flujo de trabajo, haga clic en el icono de engranaje ({{< ui >}}Settings{{< /ui >}}), haga clic en {{< ui >}}Edit permissions{{< /ui >}}, active {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}} y haga clic en {{< ui >}}Save{{< /ui >}}.
1. Agregue una acción de AWS o Azure (por ejemplo, {{< ui >}}List ECS Clusters{{< /ui >}} o {{< ui >}}List VMs for subscription{{< /ui >}}).
1. En el panel de configuración, haga clic en el menú desplegable {{< ui >}}Connection{{< /ui >}} y desplácese hasta {{< ui >}}Existing AWS Integrations{{< /ui >}} o {{< ui >}}Existing Azure Integrations{{< /ui >}}.
1. Seleccione la cuenta de AWS o el registro de aplicaciones de Azure que desea usar como destino.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/execution_policies/
[2]: /es/actions/connections/#create-a-connection
[3]: https://app.datadoghq.com/integrations
[4]: https://app.datadoghq.com/workflow
[5]: /es/integrations/guide/aws-manual-setup/?tab=roledelegation
[6]: /es/integrations/amazon_web_services/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=aws
[8]: /es/actions/execution_policies/#create-an-execution-policy
[9]: /es/integrations/azure/
[10]: https://app.datadoghq.com/actions/execution-policies?integration=azure
[11]: /es/bits_ai/bits_remediation/guardrails/