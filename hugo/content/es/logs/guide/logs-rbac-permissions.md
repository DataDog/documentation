---
further_reading:
- link: /logs/guide/logs-rbac
  tag: Documentación
  text: Cómo configurar RBAC para registros
- link: account_management/rbac/permissions
  tag: Documentación
  text: Obtenga más información sobre los permisos de RBAC
title: Permisos de RBAC para registros
---
## Descripción general {#overview}

Una vez que haya creado [roles de RBAC para registros][1], asigne o elimine [permisos][2] del rol.

{{< tabs >}}
{{% tab "IU" %}}

Asigne o elimine permisos a un rol directamente [actualizando el rol en el sitio de Datadog][1].


[1]: https://app.datadoghq.com/access/roles

{{% /tab %}}
{{% tab "API" %}}

Asigne o elimine permisos de un rol directamente a través de la [API de permisos de Datadog][1].

[1]: /es/api/v2/roles/
{{% /tab %}}
{{< /tabs >}}

Más detalles sobre los permisos individuales a continuación.

## Acceso a la configuración de registros {#log-configuration-access}

### `logs_generate_metrics` {#logs-generate-metrics}

Otorga a un rol la capacidad de utilizar la función [Generate Metrics][3].

Este permiso es global y permite tanto la creación de nuevas métricas como la edición o eliminación de las existentes.

### `logs_write_facets` {#logs-write-facets}

Otorga a un rol la capacidad de utilizar la función [Create, Edit, and Delete facets][4].

Este permiso es global y permite tanto la creación de nuevas facetas como la edición o eliminación de las existentes.

### `logs_modify_indexes` {#logs-modify-indexes}

Otorga a un rol la capacidad de crear y modificar [índices de registros][5]. Esto incluye:

- Configuración de [filtros de índices][6] para determinar qué registros deben dirigirse a un índice.
- Configuración de [retención de registros][7] para un índice.
- Otorgar a otro rol los permisos [Logs Read Index Data](#logs_read_index_data) y [Logs Write Exclusion Filters](#logs_write_exclusion_filters), con alcance para un índice específico.

Este permiso es global y permite tanto la creación de nuevos índices como la edición de los existentes.

### `logs_write_exclusion_filters` {#logs-write-exclusion-filters}

Otorga a un rol la capacidad de crear o modificar [filtros de exclusión][8] dentro de un índice.

Este permiso puede asignarse de forma global o restringirse a un subconjunto de índices.

**Subconjunto de índices**:

{{< tabs >}}
{{% tab "IU" %}}

1. Elimine el permiso global del rol.
2. Otorgue este permiso al rol en [la página de Índices en el sitio de Datadog][1] editando un índice y añadiendo un rol al campo "Grant editing Exclusion Filters of this index to".

[1]: /es/logs/log_configuration/indexes/
{{% /tab %}}
{{% tab "API" %}}

Esta configuración solo es compatible a través de la interfaz de usuario.

{{% /tab %}}
{{< /tabs >}}

### `logs_write_pipelines` {#logs-write-pipelines}

Otorga a un rol la capacidad de crear y modificar [canalizaciones de procesamiento de registros][9]. Esto incluye:

- Configuración del nombre de la canalización
- Configuración de filtros de canalizaciones para determinar qué registros deben entrar en la canalización de procesamiento
- Reordenar canalizaciones
- Gestión de [atributos estándar][10] o [facetas de alias][11]
- Creación, edición y eliminación de procesadores (incluidas las canalizaciones anidadas) en la canalización

**Nota**: En las canalizaciones con restricciones de edición, solo los usuarios, equipos o roles incluidos en la lista de restricciones de la canalización pueden editarla y editar sus procesadores. Consulte la sección [Permisos de canalización][19] de la página Pipelines.

### `logs_write_archives` {#logs-write-archives}

Otorga la capacidad de crear, editar o eliminar [Log Archives][12]. Esto incluye:

- Configuración de filtros de archivos para determinar qué registros deben enviarse al archivo
- Configuración del nombre del archivo
- Reordenación de archivos
- Restricción del permiso [Logs Read Archives](#logs_read_archives) a un subconjunto de roles.

Este permiso es global y permite crear nuevos archivos, así como editar y eliminar los existentes.

### `logs_read_archives` {#logs-read-archives}

Otorga la capacidad de acceder a los detalles de la configuración del archivo. Junto con [`logs_archive_search`](#logs_archive_search) o [`logs_write_historical_view`](#logs_write_historical_view), este permiso también otorga la capacidad de ejecutar [Archive Search][18] o activar una [Rehydration][13] desde los archivos.

Este permiso puede limitarse a un subconjunto de archivos. Un archivo sin restricciones es accesible para cualquier persona que pertenezca a un rol con el permiso `logs_read_archives`. Un archivo con restricciones solo es accesible para los usuarios que pertenecen a uno de los roles registrados, siempre que estos roles tengan el permiso `logs_read_archives`.

En el siguiente ejemplo, suponiendo que todos los roles excepto `Guest` tienen el permiso `logs_read_archive`:

* Staging es accesible para todos los usuarios, excepto para aquellos que **solo** pertenecen al rol `Guest`.
* Prod es accesible para todos los usuarios que pertenecen a `Customer Support`.
* Security-Audit no es accesible para los usuarios que pertenecen a `Customer Support`, a menos que también pertenezcan a `Audit & Security`.

{{< img src="account_management/rbac/logs_archives_list.png" alt="Crear un rol personalizado" style="width:90%;">}}

{{< tabs >}}
{{% tab "IU" %}}

Proceda a crear el archivo o actualícelo en cualquier momento mientras lo edita.

{{< img src="account_management/rbac/logs_archive_restriction.png" alt="Crear un rol personalizado" style="width:90%;">}}

{{% /tab %}}
{{% tab "API" %}}

Utilice la Logs Archive API para [asignar][1] o [revocar][2] un rol de un archivo determinado.


[1]: /es/api/v2/logs-archives/#grant-role-to-an-archive
[2]: /es/api/v2/logs-archives/#revoke-role-from-an-archive
{{% /tab %}}
{{< /tabs >}}

### `logs_archive_search` {#logs-archive-search}

Otorga la capacidad de ejecutar [Archive Search][18] solo en el modo **Search**. Los resultados se transmiten en tiempo real y se conservan durante 24 horas. La opción Rehydrate no está disponible con este permiso.

Este permiso es global. Los usuarios también necesitan el permiso [Logs Read Archives](#logs_read_archives) para cada archivo que deseen buscar.

Para permitir también el modo **Search & Rehydration**, otorgue [`logs_write_historical_view`](#logs_write_historical_view).

### `logs_write_historical_view` {#logs-write-historical-view}

Otorga la capacidad de ejecutar [Archive Search][18] tanto en el modo **Search** como en el modo **Search & Rehydration**, y de activar [Log Rehydration*][13] (Historical Views).

Este permiso es global. Permite a los usuarios activar una rehidratación para los archivos en los que tienen el permiso [Logs Read Archives](#logs_read_archives).

{{< img src="account_management/rbac/logs_hv_roles_combination.png" alt="Write Historical View" style="width:70%;">}}

En el ejemplo anterior:

* `ADMIN`Los miembros del rol **pueden** rehidratar desde el `Audit Archive`, ya que tienen el permiso Write Historical View (Rehydrate), así como el permiso Read Archive en ese archivo.
* `AUDIT` Los miembros del rol **no pueden** rehidratar desde el `Audit Archive`, ya que no tienen el permiso Write Historical View (Rehydrate).
* `PROD` Los miembros del rol **no pueden** rehidratar desde el `Audit Archive`, ya que no tienen el permiso Read Archive.


Al asignar etiquetas `team:audit` en todos los registros rehidratados desde el `Audit Archive`, asegúrese de que los miembros del rol `Audit` que están restringidos a leer `team:audit`registros solo puedan acceder al contenido rehidratado. Para obtener más detalles sobre cómo agregar etiquetas y rehidratación, consulte la [sección de Configuración de archivo de registros][12].

Para los registros `service:ci-cd` que se rehidratan desde el `Prod Archive`, tenga en cuenta lo siguiente:

* Si **no** utiliza el permiso heredado [Log Read Index Data](#logs_read_index_data), estos registros son accesibles para los miembros del rol `CI-CD`.
* Si **utiliza** el permiso heredado [Log Read Index Data](#logs_read_index_data), estos registros no son accesibles para los miembros del rol `CI-CD`, ya que la vista histórica resultante está restringida a los miembros de los roles `PROD` y `ADMIN`.

### Eliminado: `logs_public_config_api` {#removed-logs-public-config-api}

Datadog ha eliminado el permiso `logs_public_config_api`.

Cinco permisos independientes controlan la capacidad de ver, crear o modificar la configuración de registros a través de Datadog API:
* [`logs_generate_metrics`](#logs_generate_metrics)
* [`logs_modify_indexes`](#logs_modify_indexes)
* [`logs_write_archives`](#logs_write_archives)
* [`logs_write_pipelines`](#logs_write_pipelines)
* [`user_access_manage`][14]

## Acceso a datos de registros {#log-data-access}

Otorgue los siguientes permisos para administrar el acceso de lectura a subconjuntos de datos de registros:

* [Logs Read Data](#logs_read_data) (Recomendado) ofrece un control de acceso más detallado al restringir el acceso de un rol a los registros que coinciden con las consultas de restricción de registros.
* [Logs Read Index Data](#logs_read_index_data) es el enfoque heredado para restringir el acceso a los datos de logs indexados por índice (todavía es necesario tener este permiso habilitado para acceder a datos indexados).

### `logs_read_data` {#logs-read-data}

Acceso de lectura a datos de registros. Si se otorga, se aplican otras restricciones, como `logs_read_index_data` o una [consulta de restricción][15].

Los roles son aditivos. Si un usuario pertenece a varios roles, los datos a los que tiene acceso son la unión de todos los permisos de cada uno de los roles.

**Ejemplo**:

* Si un usuario pertenece a un rol con permiso de lectura de datos de registro y también pertenece a un rol sin permiso de lectura de datos de registro, entonces tiene el permiso para leer datos.
* Si un usuario está restringido a `service:sandbox` a través de un rol, y está restringido a `env:prod` a través de otro rol, entonces el usuario puede acceder a todos los registros de `env:prod` y `service:sandbox`.

{{< img src="account_management/rbac/logs_rq_roles_combination.png" alt="Acceso de lectura de datos" style="width:70%;">}}


{{< tabs >}}
{{% tab "IU" %}}

Para restringir a los usuarios de modo que no vean más que los registros que coinciden con una consulta de restricción, utilice la [página Data Access][1]:

1. [Cree](#create-a-restriction-query) una consulta de restricción.
2. [Asigne](#assign-a-role-to-a-restriction-query) uno o varios roles a esa consulta de restricción.
3. [Verifique](#check-restriction-queries) qué roles y usuarios están asignados a qué consultas de restricción.

Esta vista enumera:

* **`Restricted Access` sección**: todas las consultas de restricción y qué roles están vinculados a ellas,
* **`Unrestricted Access` sección**: todos los roles que tienen el permiso `log_read_data` sin restricciones adicionales,
* **`No Access` sección**: todos los roles que no tienen el permiso `log_read_data`.

## Crear una consulta de restricción {#create-a-restriction-query}

Cree una nueva consulta de restricción definiendo su filtro de consulta. La nueva consulta aparece en la lista de restricciones sin ningún rol asignado.

{{< img src="account_management/rbac/logs_rq-create.mp4" alt="Crear una consulta de restricción" video=true style="width:70%;">}}

### Asignar un rol a una consulta de restricción {#assign-a-role-to-a-restriction-query}

Seleccione el rol donde sea que se encuentre y asígnelo a la consulta de restricción deseada.

**Nota**: Tenga en cuenta que a un rol no se le puede asignar más de una consulta de restricción. Es decir, cuando asigna un rol a una consulta de restricción, pierde la conexión con la consulta de restricción a la que ya estaba vinculado.

{{< img src="account_management/rbac/logs_rq-assign_roles.mp4" alt="Asignar un rol a una consulta de restricción" video=true style="width:70%;">}}

Asimismo, utilice la misma interacción "Move" para otorgar `Unrestricted Access` a un rol o, por el contrario, para convertirlo en un rol `No Access`.

### Revisar las consultas de restricción {#check-restriction-queries}

La página Data Access muestra un máximo de 50 consultas de restricción y 50 roles por sección. Si tiene más roles y consultas de restricción de los que la página puede mostrar, utilice los filtros para reducir esta vista:

* con el filtro de consulta de restricción:

{{< img src="account_management/rbac/logs_rq-filter.png" alt="Filtrar consultas de restricción" style="width:70%;">}}

* con el filtro de rol:

{{< img src="account_management/rbac/logs_rq-view_as_role.png" alt="Ver como roles" style="width:70%;">}}

* con el filtro de usuario, que es una forma conveniente de ver a qué tiene acceso realmente un usuario específico que pertenece a varios roles:

{{< img src="account_management/rbac/logs_rq-view_as_user.png" alt="Ver como roles" style="width:70%;">}}

[1]: https://app.datadoghq.com/logs/pipelines/data-access
{{% /tab %}}
{{% tab "API" %}}

Revoque u otorgue este permiso a un rol con [la Roles API][1].
Utilice [Restriction Queries][2] para limitar el permiso a un subconjunto de datos de registro.

[1]: /es/api/#roles
[2]: /es/api/?lang=bash#roles-restriction-queries-for-logs
{{% /tab %}}
{{< /tabs >}}

## Permisos heredados {#legacy-permissions}

Estos permisos están habilitados globalmente de forma predeterminada para todos los usuarios, o solo están disponibles para los usuarios a quienes se les otorgó acceso anteriormente (derechos adquiridos).

El permiso [Logs Read Data](#logs_read_data) se suma a estos permisos heredados. Por ejemplo, supongamos que un usuario está restringido a la consulta `service:api`.

* Si este usuario tiene el permiso [Read Index Data](#logs_read_index_data) limitado a los índices `audit` y `errors`, solo ve los registros `service:api` dentro de estos índices.
* Si este usuario tiene el permiso [livetail](#logs_live_tail), este usuario solo verá `service:api` registros en el livetail.

{{% collapse-content title="logs_read_index_data" level="h3" expanded=false %}}

Otorga a un rol acceso de lectura a una cantidad de índices de registro. Se puede configurar de forma global o limitar a un subconjunto de índices de registro.

Para limitar este permiso a un subconjunto de índices, primero elimine los permisos `logs_read_index_data` y `logs_modify_indexes` del rol. Luego:

{{< tabs >}}
{{% tab "IU" %}}

Otorgue a este rol acceso al índice en la [página Configuration][1].

{{< img src="account_management/rbac/logs_read_index_data.png" alt="Otorgar acceso de lectura a índices a roles específicos" style="width:75%;" >}}


[1]: https://app.datadoghq.com/logs/pipelines/indexes
{{% /tab %}}
{{% tab "API" %}}

* [Obtenga el ID del rol][1] que desea asignar a canalizaciones específicas.
* [Obtenga el ID de permiso][2] para la API de permiso `logs_write_processors` de su región.
* Otorgue permiso a ese rol con la siguiente llamada:

```bash
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```


[1]: /es/api/v2/roles/#list-roles
[2]: /es/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="logs_live_tail" level="h3" expanded=false %}}

Otorga a un rol la capacidad de utilizar la función [Live Tail][16].

Este permiso es global y otorga acceso a livetail independientemente del permiso [Log Read Index Data](#logs_read_index_data).

{{% /collapse-content %}}

{{% collapse-content title="logs_write_processors" level="h3" expanded=false %}}


Este permiso solo está disponible para usuarios a los que se les otorgó acceso anteriormente (derechos adquiridos). 

Otorga a un rol la capacidad de crear, editar o eliminar procesadores y canalizaciones anidadas.

Este permiso se puede asignar de forma global o restringirse a un subconjunto de canalizaciones.

{{< tabs >}}
{{% tab "IU" %}}

Asigne el o los roles en el modal `Edit` de una canalización específica.

{{% /tab %}}
{{% tab "API" %}}

1. [Obtenga el ID del rol][1] que desea asignar a canalizaciones específicas.
2. [Obtenga el ID de permiso][2] para la API de permiso `logs_write_processors` de su región.
3. Otorgue permiso a ese rol con la siguiente llamada:

```sh
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```

[1]: /es/api/v2/roles/#list-roles
[2]: /es/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Log Rehydration es una marca comercial de Datadog, Inc.

[1]: /es/logs/guide/logs-rbac/
[2]: /es/account_management/rbac/permissions
[3]: /es/logs/logs_to_metrics/
[4]: /es/logs/explorer/facets/#overview
[5]: /es/logs/indexes
[6]: /es/logs/indexes#indexes-filters
[7]: /es/logs/indexes#update-log-retention
[8]: /es/logs/indexes#exclusion-filters
[9]: /es/logs/log_configuration/pipelines
[10]: /es/logs/log_configuration/attributes_naming_convention/#standard-attributes
[11]: /es/logs/explorer/facets/#alias-facets
[12]: /es/logs/archives
[13]: /es/logs/archives/rehydrating
[14]: /es/account_management/rbac/permissions/#access-management
[15]: /es/api/v2/logs-restriction-queries/
[16]: /es/logs/explorer/live_tail/
[18]: /es/logs/explorer/archive_search/
[19]: /es/logs/log_configuration/pipelines/#pipeline-permissions