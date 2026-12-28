---
aliases:
- /es/actions/private_actions/execution_policies/
description: Controle quién puede ejecutar qué acciones y dónde mediante Execution
  Policies para acciones privadas y acciones de Slack.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: Documentación
  text: Descripción general de Private Actions
- link: /actions/private_actions/authorize_private_actions/
  tag: Documentación
  text: Autorizar Private Actions
- link: /actions/connections/
  tag: Documentación
  text: Conexiones
title: Políticas de ejecución
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Las políticas de ejecución no están soportadas para su <a href="/getting_started/site">sitio de Datadog</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Descripción general {#overview}

Execution Policies le permite controlar quién puede ejecutar qué acciones y dónde. Cada Execution Policy es una única regla que permite o deniega un conjunto de acciones, junto con los destinos a los que se aplica. Execution Policies no almacena credenciales. Controlan la autorización, no la autenticación.

Execution Policies autoriza los siguientes tipos de acciones:

Acciones privadas
: Acciones que se ejecutan en un [private action runner][1] dentro del Datadog Agent. Las políticas se dirigen a los Agents, los cuales usted selecciona mediante etiquetas de Agent. Execution Policies se aplica solo a los runners inscritos como *ownerless*. Un runner ownerless se inscribe con una clave de API que tiene la capacidad de Private Action Runner, en lugar de estar vinculado a un usuario específico. Consulte [Inscripción y propiedad][2].

Acciones de Slack
: Acciones de Slack que se ejecutan en la nube de Datadog. Las políticas se dirigen a espacios de trabajo de Slack y canales privados. Los canales públicos no requieren una política.

Execution Policies le ofrece dos ventajas principales:

- **Administre el acceso a escala**: Con las conexiones vinculadas a los runners, usted crea una [conexión][3] por integración en cada private action runner. Ese enfoque se vuelve difícil de administrar en una flota grande. Una Execution Policy controla el acceso a muchos destinos a la vez. Una sola política también puede listar más de un destino, por lo que la misma regla puede cubrir varios equipos o entornos sin duplicarse.
- **Control detallado**: Permita o deniegue acciones específicas o conjuntos de acciones. Limite una política a destinos específicos, como espacios de nombres de Kubernetes o canales de Slack.

## Requisitos previos {#prerequisites}

- El permiso **Execution Groups Write** (`ExecutionGroupWrite`). Consulte la sección [Permisos](#permissions).
- Para acciones privadas: un private action runner que se ejecuta en el Datadog Agent, inscrito como ownerless.
- Para acciones de Slack: la [integración de Slack][4] instalada para su espacio de trabajo de Slack.

## Permisos {#permissions}

La creación, actualización y eliminación de Execution Policies requieren el permiso **Execution Groups Write** (`ExecutionGroupWrite`).

- El rol predeterminado **Datadog Admin** incluye este permiso.
- Para otorgarlo a otros usuarios, agréguelo a un [rol personalizado][5] y asigne ese rol a los usuarios o equipos que administran Execution Policies.

Este permiso controla quién puede administrar Execution Policies. Para controlar quién puede usar una Execution Policy específica, consulte la configuración de [Access](#access) de esa política.

## Estructura de la política {#policy-structure}

Una Execution Policy es una única regla que permite o deniega acciones y está compuesta por los siguientes elementos:

Efecto
: **Allow** o **Deny**. Las nuevas políticas tienen como valor predeterminado **Allow**.

Acciones
: Las acciones que cubre la política, de una sola integración. Puede seleccionar acciones específicas, seleccionar paquetes completos o usar los selectores que cubren todas las acciones o todas las acciones de solo lectura.

Destinos
: Dónde se aplica la política. Los destinos dependen del tipo de acción. Consulte la sección [Destinos](#targets).

Acceso
: Quién puede ver y editar la política, y a quién se aplica la política. Consulte la sección [Acceso](#access).

### Destinos {#targets}

Los destinos determinan dónde se aplica una Execution Policy. Una política puede definir más de un destino, por lo que la misma regla puede cubrir más de un conjunto de recursos sin duplicar la política.

{{% collapse-content title="Acciones privadas: Agents" level="h4" id="targets-private-actions" %}}

Para las acciones privadas, un destino es un conjunto de etiquetas de Agent que determina a qué Agents (que ejecutan un private action runner) se aplica la política. Por ejemplo, puede definir un destino por equipo o por entorno.

- Las etiquetas se comparan con semántica AND. Un Agent debe tener todas las etiquetas de un destino para coincidir con él.
- Para coincidir con cada Agent que tenga habilitado un ejecutor de acciones privadas, utilice un comodín `*` por sí solo como destino.
- Los comodines parciales o con patrones como `env:*` o `*:prod`, y la combinación de `*` con otras etiquetas, no son compatibles.
- Opcionalmente, asigne un nombre a un destino para ayudar a distinguir varios destinos en la misma política.

A medida que edita las etiquetas de un destino, Datadog muestra un conteo en tiempo real de cuántos Agents coinciden con él.

Algunas integraciones también admiten un contexto que limita aún más la política. Por ejemplo, para Kubernetes, establezca **Espacios de nombres de destino** para limitar la política a espacios de nombres específicos.

Una política de ejecución sin destinos es válida, pero no tiene efecto. Nunca coincide con un Agent, por lo que nunca autoriza nada. Datadog etiqueta estas políticas como "no tiene destinos" para que sepa que debe completarlas o eliminarlas.

{{% /collapse-content %}}

{{% collapse-content title="Acciones de Slack: espacios de trabajo y canales" level="h4" id="targets-slack" %}}

Para las acciones de Slack, una política apunta a espacios de trabajo y canales privados de Slack:

Espacios de trabajo
: Los espacios de trabajo de Slack a los que se aplica la política. Seleccione uno o más espacios de trabajo, o **All workspaces**. Una política sin espacios de trabajo está inactiva.

Canales
: Los canales privados a los que se aplica la política, que coinciden por nombre de canal. Ingrese un nombre de canal exacto, como `incident-response`, o use `*` para coincidir con cualquier secuencia de caracteres, como `incident-*`. Deje el campo **Channels** vacío para que coincida con todos los canales privados de los espacios de trabajo seleccionados.

Una política solo puede cubrir acciones de Slack que tengan como destino un canal.

{{% /collapse-content %}}

### Acceso {#access}

Las políticas de ejecución tienen configuraciones de **Acceso** que controlan quién puede visualizarlas y administrarlas, y a quién se aplica una política. El acceso funciona junto con el permiso [`ExecutionGroupWrite` ](#permissions). El permiso decide quién puede administrar las políticas de ejecución en absoluto, mientras que el acceso decide qué políticas específicas puede visualizar, editar o por cuáles puede ser regido cada usuario.

| Nivel de acceso | Puede visualizar | Puede editar | La política se les aplica |
|---|:---:|:---:|:---:|
| **Visualizador** | Sí | No | No |
| **Resolutor** | Sí | No | Sí |
| **Editor** | Sí | Sí | Sí |

Si una política "se aplica a" un usuario es lo que conecta Access con la autorización. Una política de **Permitir** otorga sus acciones solo a los usuarios a los que se aplica, y una política de **Denegar** restringe solo a los usuarios a los que se aplica. Un **Visualizador** puede ver la política, pero nunca se le otorgan ni se le restringen permisos mediante ella.

Cuando crea una política de ejecución, usted se convierte en su editor. Para aplicar la política a otros, haga clic en **Edit access** y otorgue acceso de **Resolver** o **Editor** a usuarios, equipos o su organización.

## Cree una política de ejecución {#create-an-execution-policy}

1. Vaya a [**Actions > Execution Policies**][6] y haga clic en **Create Execution Policy**.
2. Ingrese un **Name** (por ejemplo, `read-only-kubernetes`) o use el generado automáticamente.
3. Establezca el **Effect** en **Allow** o **Deny**.
4. En **Actions**, seleccione la **Integration** y, luego, seleccione las acciones que desea incluir.
5. Establezca los destinos para la integración:
    - **Acciones privadas**: Opcionalmente, establezca un contexto, como **Target Namespaces** para Kubernetes. En **Targets**, agregue una o más etiquetas para seleccionar los Agents a los que se aplica esta política. Consulte la sección [Acciones privadas: Agents](#targets-private-actions).
    - **Acciones de Slack**: En **Workspaces**, seleccione uno o más espacios de trabajo de Slack, o **All workspaces**. En **Channels**, ingrese nombres o patrones de canales, o deje el campo vacío. Consulte la sección [Acciones de Slack: Espacios de trabajo y canales](#targets-slack).
6. En **Access**, haga clic en **Edit access** y establezca quién puede ver y editar la política y a quién se aplica. Consulte la sección [Acceso](#access).
7. Haga clic en **Create**.

Para ver las políticas de una integración en la página Execution Policies, selecciónela en la faceta **Integration**.

## Utilice una política de ejecución en un flujo de trabajo {#use-an-execution-policy-in-a-workflow}

Solo el propietario del flujo de trabajo puede activar Execution Policies para un flujo de trabajo.

1. Abra un flujo de trabajo del que sea propietario.
1. Haga clic en el ícono de engranaje (**Settings**) y, luego, haga clic en **Edit permissions**.
1. En **Execution Policies**, active **Enable actions to run using Execution Policies**.
1. Haga clic en **Guardar**.

<div class="alert alert-warning">Si un flujo de trabajo se ejecuta como su propietario, sus editores pueden ejecutar cualquier acción que las políticas del propietario permitan. Para limitar esto, establezca la identidad <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> del flujo de trabajo en <strong>Initiator</strong> o <strong>Service Account</strong>.</div>

### Seleccione un Agent desde un paso de acción privada {#target-an-agent-from-a-private-action-step}

Cuando configure un paso de acción privada en un flujo de trabajo, puede apuntar a un Agent directamente:

1. En el selector de conexiones del paso, elija **Target** en lugar de **Connection**.
2. Seleccione cómo identificar al Agent:
    - **Nombre de servidor**: utilícelo para un private action runner en un servidor específico del Datadog Agent.
    - **Orch Cluster ID**: utilícelo para un ejecutor de acciones privado en un Kubernetes Cluster Agent.
3. Ingrese el Hostname o el clúster de orquestación de ID del Agent de destino.
4. Si la acción requiere autenticación, en **Credentials**, seleccione una [conexión solo de credenciales][9].

Apuntar a un Agent crea una conexión virtual para el paso, identificada solo por el Agent de destino. La conexión virtual no contiene credenciales. Si selecciona una conexión solo de credenciales, esta proporciona las credenciales. Cuando se ejecuta el flujo de trabajo, la acción se ejecuta solo si una política de ejecución la autoriza para ese destino y el usuario que la solicita.

Para obtener instrucciones sobre la configuración de credenciales, consulte [Gestión de credenciales de acciones privadas][8].

### Apunte a un canal privado de Slack desde un paso de Slack {#target-a-private-slack-channel-from-a-slack-step}

En un paso de Slack, seleccione el espacio de trabajo e ingrese un canal privado que una Execution Policy le permita usar.

Cuando las Execution Policies están desactivadas para el flujo de trabajo, los pasos de Slack que apuntan a un canal privado muestran **Enable Execution Policies to target private Slack channels**. Si usted es el propietario del flujo de trabajo, haga clic en **Enable**. De lo contrario, comuníquese con el propietario del flujo de trabajo.

## Integraciones admitidas {#supported-integrations}

Las políticas de ejecución autorizan acciones para las siguientes integraciones:

| Integración | Tipo | Destinos |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | Acciones privadas | Agents, con Target Namespaces opcionales |
| **Remote Action** (`com.datadoghq.remoteaction.*`), incluido el paquete rshell (la acción `runCommand`) y acciones de ruta de red | Acciones privadas | Agents |
| **Script** (`com.datadoghq.script.*`) | Acciones privadas | Agents |
| **HTTP** (`com.datadoghq.http.*`) | Acciones privadas | Agents |
| **MongoDB** (`com.datadoghq.mongodb.*`) | Acciones privadas | Agents |
| **Slack** | Acciones de Slack | Espacios de trabajo y canales privados |

La [Referencia del ejecutor de acciones privadas][7] muestra qué acciones privadas admite cada tipo de ejecutor. Si su integración no se puede autorizar mediante Execution Policies, utilice [Connections][3] en su lugar.

## Políticas de ejecución predeterminadas {#default-execution-policies}

Para las acciones privadas, Datadog aprovisiona Execution Policies predeterminadas en su organización para que las acciones de solo lectura funcionen tan pronto como se registre un ejecutor. No se requiere ninguna configuración propia. Estas:

- Apunte a cada Agent que ejecute un Private Action Runner (target selector `*`).
- Otorgan acceso a las acciones de solo lectura de Kubernetes y de Remote Action.
- Permiten que todos en su organización ejecuten esas acciones de solo lectura. Los usuarios que tienen el permiso `ExecutionGroupWrite`, que el rol de Datadog Admin incluye de forma predeterminada, también pueden editarlas.

Las Execution Policies predeterminadas cubren solo las acciones privadas de solo lectura. Para ejecutar acciones con capacidad de escritura, o para limitar el acceso a Agents, espacios de nombres, equipos o usuarios específicos, consulte la sección [Create an Execution Policy](#create-an-execution-policy).

## Flujo de trabajo de autorización {#authorization-workflow}

La autorización ocurre en Datadog antes de que se ejecute una acción. Cada evaluación sigue dos reglas:

- **Denegación predeterminada**: Si ninguna política permite explícitamente la acción, esta se deniega.
- **La denegación prevalece sobre la autorización**: Si alguna política coincidente deniega la acción, esta se deniega, incluso si otra política la permite.

### Acciones privadas {#private-actions}

Debido a que la autorización ocurre antes de que se envíe una tarea, el ejecutor solo realiza acciones que ya han sido autorizadas. Cuando se solicita una acción privada contra un Private Action Runner en el Datadog Agent:

1. Datadog identifica el Agent de destino (por nombre de servidor o ID de clúster de orquestación) y sus etiquetas.
2. Datadog encuentra las políticas de ejecución cuyos **Targets** coinciden con esas etiquetas.
3. Datadog evalúa las políticas coincidentes para la acción solicitada y el usuario que la solicita.
4. Si una política permite la acción y ninguna política la deniega, la tarea se envía al Agent, el cual la ejecuta. De lo contrario, la acción se deniega y nunca llega al Agent.

### Acciones de Slack {#slack-actions}

Cuando se ejecuta una acción de Slack:

1. Datadog resuelve el espacio de trabajo y el canal de destino.
2. Si el canal es público, la acción se ejecuta. Datadog no verifica las políticas.
3. Si el canal es privado, Datadog evalúa las Execution Policies para esa acción, espacio de trabajo y canal, y para la identidad que ejecuta la acción.
4. Si una política permite la acción y ninguna política la deniega, la acción se ejecuta. De lo contrario, la acción se deniega.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/private_actions/
[2]: /es/actions/private_actions/enroll_runner/
[3]: /es/actions/connections/
[4]: /es/integrations/slack/
[5]: /es/account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /es/actions/private_actions/reference/
[8]: /es/actions/connections/private_action_credentials/
[9]: /es/actions/private_actions/authorize_private_actions/#connections