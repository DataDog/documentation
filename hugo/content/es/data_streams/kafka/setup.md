---
aliases:
- /es/data_streams/kafka/data_collection
description: Configure Kafka Console, incluyendo los requisitos previos, la configuración
  del Agent y los pasos adicionales necesarios para leer mensajes, crear temas y eliminar
  temas.
further_reading:
- link: https://www.datadoghq.com/blog/kafka-console/
  tag: Blog
  text: Solucione problemas de Kafka en cada capa de su stack con la Consola de Kafka.
title: Configuración de Kafka Console
---
Esta página cubre los requisitos previos y los pasos de configuración para Kafka Console.

## Requisitos previos {#prerequisites}

### Datadog Agent versión {#datadog-agent-version}

Se requiere Datadog Agent versión 7.78 o superior.

### Permisos de ACL {#acl-permissions}

Si su clúster de Kafka utiliza ACL, el usuario del Datadog Agent requiere los siguientes permisos mínimos:

| Nombre del recurso | Tipo de recurso | Operación        |
|---------------|---------------|------------------|
| `kafka-cluster` | `CLUSTER`   | `Describe`       |
| `kafka-cluster` | `CLUSTER`   | `DescribeConfigs` |
| `*`           | `TOPIC`       | `Describe`       |
| `*`           | `TOPIC`       | `DescribeConfigs` |
| `*`           | `GROUP`       | `Describe`       |

## Configuración {#setup}

Habilite Kafka Console configurando `enable_cluster_monitoring: true` en la integración [Kafka Consumer][12].

Para obtener orientación adicional específica del entorno sobre la configuración de la integración, vaya a la [página de configuración de Kafka Console][1] y haga clic en {{< ui >}}Get Started{{< / ui >}}. Luego elija su entorno y siga las instrucciones.

{{< img src="data_streams/kafka_setup-2.png" alt="El cuadro de diálogo de configuración de Kafka Console que muestra la selección del entorno, el protocolo de seguridad, las opciones de registro de esquemas y las instrucciones de configuración de Kubernetes" >}}

Puede copiar las instrucciones de configuración directamente a un agente de IA con {{< ui >}}Copy for AI{{< /ui >}}.

## Habilitar acciones de Kafka {#enable-kafka-actions}

Las acciones de Kafka le permiten leer mensajes, crear temas y eliminar temas desde Kafka Console. Esta sección se aplica solo si desea utilizar estas acciones. Omítala si solo necesita monitoreo.

### Configuración remota {#remote-configuration}

[La configuración remota][3] debe estar habilitada en tres niveles:

1. A nivel de [organización][5].
2. A nivel de [Agent][10].
3. A nivel de [clave de API][11].

### Permisos de ACL adicionales {#additional-acl-permissions}

El Datadog Agent ejecuta cada acción en su clúster de Kafka. Además de los permisos de ACL enumerados en [Requisitos previos](#acl-permissions), otorgue al usuario del Agent las ACL para cada acción que planee utilizar:

| Acción         | Nombre del recurso | Tipo de recurso | Operación |
|----------------|---------------|---------------|-----------|
| Leer mensajes  | `*`           | `TOPIC`       | `Read`    |
| Crear un tema | `*`           | `TOPIC`       | `Create`  |
| Eliminar un tema | `*`           | `TOPIC`       | `Delete`  |

El nombre del recurso `*` aplica la operación a todos los temas. Para restringir una acción a temas específicos, reemplace `*` por los nombres de esos temas.

### Permisos de usuario {#user-permissions}

Cada acción requiere un permiso de usuario:

| Acción         | Permiso                                   |
|----------------|----------------------------------------------|
| Leer mensajes  | `Data Streams Monitoring Capture Messages`   |
| Crear un tema | `Data Streams Monitoring Kafka Create Topic` |
| Eliminar un tema | `Data Streams Monitoring Kafka Delete Topic` |

Datadog registra cada acción de Kafka en [Audit Trail][13], en la categoría Data Streams Monitoring. Cada entrada incluye el usuario, el tema y el clúster.

<div class="alert alert-warning">Al eliminar un tema, se eliminan de forma permanente el tema y todos sus mensajes. Otorgue el <code>Data Streams Monitoring Kafka Delete Topic</code> permiso solo a los usuarios que administran sus temas de Kafka.</div>

Puede verificar sus permisos actuales en su [página {{< ui >}}Profile{{< /ui >}}][7]. Para habilitar permisos, edite un rol existente o cree uno en la [página {{< ui >}}Roles{{< /ui >}}][8]. Si no tiene permiso para modificar roles, comuníquese con el administrador de su organización.

{{% collapse-content title="Cree un rol y asígnelo a los usuarios" level="h4" expanded=false %}}

#### 1. Cree un rol {#1-create-a-role}

1. Vaya a la [página {{< ui >}}Roles{{< /ui >}}][8] en Datadog.
2. Haga clic en {{< ui >}}\+ New Role{{< /ui >}} en la esquina superior derecha.
   <div class="alert alert-info">
   Si ve "Read Only" en lugar del botón "+ New Role", no tiene permiso para crear roles. Comuníquese con su administrador de Datadog para obtener ayuda.
   </div>
3. Ingrese un nombre descriptivo para su rol (por ejemplo, "Kafka Actions Access").
4. En el campo {{< ui >}}Search Permissions{{< /ui >}}, ingrese el nombre de un permiso de la tabla [Permisos de usuario](#user-permissions) (por ejemplo, `Data Streams Monitoring Capture Messages`).
5. Seleccione el permiso de los resultados de búsqueda para habilitarlo para este rol. Repita el proceso para cada permiso que desee otorgar al rol.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.
7. Confirme que su rol se creó correctamente buscándolo en la lista de roles.

#### 2. Asigne el rol a los usuarios {#2-assign-the-role-to-users}

1. Vaya a la [página {{< ui >}}Users{{< /ui >}}][9] en Datadog.
2. Busque y haga clic en el usuario al que desea asignar el rol.
3. En el panel de detalles del usuario, haga clic en {{< ui >}}Edit{{< /ui >}} junto a su nombre.
   <div class="alert alert-info">
   Si no ve un botón {{< ui >}}Edit{{< /ui >}}, necesita privilegios de administrador para modificar los roles de usuario. Comuníquese con su administrador de Datadog.
   </div>
4. En la ventana modal que se abre, localice la sección {{< ui >}}Roles{{< /ui >}}.
5. Agregue el rol que acaba de crear al usuario.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.
7. Busque un mensaje de confirmación {{< ui >}}User updated{{< /ui >}} para verificar que el cambio se realizó correctamente.

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-streams/kafka/setup
[3]: /es/remote_configuration/
[5]: https://app.datadoghq.com/organization-settings/remote-config
[7]: https://app.datadoghq.com/personal-settings/profile
[8]: https://app.datadoghq.com/organization-settings/roles
[9]: https://app.datadoghq.com/organization-settings/users
[10]: /es/remote_configuration/#enable-remote-configuration
[11]: /es/account_management/api-app-keys/
[12]: /es/integrations/kafka-consumer/?tab=containerized
[13]: /es/account_management/audit_trail/