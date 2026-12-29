---
description: Vea quién puede acceder a sus datos de PostgreSQL y cómo obtuvo ese acceso,
  sin conectarse a la base de datos ni consultar los catálogos del sistema usted mismo.
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/schema_explorer/
  tag: Documentación
  text: Explorador de esquemas
- link: /account_management/rbac/permissions/
  tag: Documentación
  text: Control de acceso basado en roles
title: Observabilidad de roles de Database Monitoring
---
{{< callout url="https://app.datadoghq.com/forms/share/e5e882f61f3c52f41b235035f4a9af213cc0605812945c987859a9490d10c1b6" btn_hidden="false" header="Preview" >}}
La Observabilidad de roles de Database Monitoring está en versión preliminar. Las API pueden cambiar antes de la disponibilidad general.
{{< /callout >}}

## Descripción general {#overview}

La Observabilidad de roles muestra quién puede acceder a sus datos de PostgreSQL y cómo obtuvo ese acceso, sin conectarse a la base de datos ni consultar los catálogos del sistema usted mismo. Después de habilitar la Observabilidad de roles con la opción `collect_roles.enabled` en `conf.d/postgres.d/conf.yaml` (desactivada de forma predeterminada), Datadog recopila información de roles y privilegios de cada instancia monitoreada cada 10 minutos y la convierte en una vista del acceso efectivo. La Observabilidad de roles muestra las relaciones, la herencia y la membresía detrás de cada concesión.

Esta página explica cómo:

- Confirme que se están recopilando datos de roles y privilegios para sus bases de datos PostgreSQL monitoreadas
- Consulte roles, privilegios y relaciones de membresía a través de la Datadog API o el servidor MCP
- Investigue quién puede acceder a una base de datos, esquema o tabla determinada

## Requisitos {#requirements}

- Una base de datos PostgreSQL monitoreada por [Database Monitoring][3].
- Datadog Agent versión 7.86 o superior.
- Recopilación de roles habilitada en el Agent. Establezca `collect_roles.enabled: true` en `conf.d/postgres.d/conf.yaml` y reinicie el Agent. `collect_roles.enabled` es `false` de forma predeterminada. Para confirmar que los datos fluyen para una instancia determinada, llame a `GET /access/status`. Consulte [Uso de la API](#using-the-api) para obtener más información.

## Consulte datos de roles y acceso {#query-role-and-access-data}

Los datos de Observabilidad de roles están disponibles a través de la Datadog API y el [servidor Datadog MCP][2].

La Observabilidad de roles calcula cada respuesta a partir de la instantánea más reciente de roles y privilegios que Database Monitoring recopiló para la instancia. La Observabilidad de roles solo lee los metadatos recopilados: no se conecta a su base de datos, no ejecuta consultas como el rol ni cambia ninguna concesión.

### Uso del servidor MCP {#using-the-mcp-server}

Use el [servidor Datadog MCP][2] para preguntar a un agente de codificación quién puede acceder a sus datos y por qué. Para agregarlo a su agente, consulte [Configurar el servidor Datadog MCP][4]. Las herramientas son parte del conjunto de herramientas `dbm`:

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">Herramienta</th>
      <th style="width: 50%;">Descripción</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_role_access_instances</code></td>
      <td>Enumera las instancias que están enviando datos de roles y privilegios, con el estado de recopilación de cada instancia y las bases de datos que cubre. Los agentes lo usan para encontrar el nombre de la instancia cuando usted no proporciona uno.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access_status</code></td>
      <td>Verifica si los datos de roles y privilegios se han recopilado y están listos para una instancia y base de datos.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_roles</code></td>
      <td>Enumera los roles en una instancia, con sus atributos tales como <code>LOGIN</code> y <code>SUPERUSER</code>. Los agentes lo utilizan para traducir un nombre de rol al OID de rol que aceptan las otras herramientas.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role</code></td>
      <td>Obtiene los atributos, las membresías directas y la configuración de rol de un rol.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_object_access</code></td>
      <td>Responde a "¿quién puede acceder a este objeto?" para una tabla, vista, secuencia, función, esquema o base de datos, opcionalmente hasta una columna.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access</code></td>
      <td>Responde a "¿a qué puede acceder este rol?" a través de una base de datos lógica, con filtros opcionales de esquema, tipo de objeto, nombre y privilegio.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>explain_datadog_database_access</code></td>
      <td>Responde a "¿por qué este rol puede acceder a este objeto?" al devolver las concesiones que contribuyen al acceso y la ruta de membresía detrás de cada una. Para auditorías, puede devolver el grafo de prueba completo en su lugar.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_default_privileges</code></td>
      <td>Enumera las reglas de privilegios predeterminados (<code>ALTER DEFAULT PRIVILEGES</code>) que determinan qué concesiones reciben los objetos creados en el futuro.</td>
    </tr>
  </tbody>
</table>

Puede hacer preguntas en lenguaje sencillo. Por ejemplo:

- "¿Por qué `reporting_svc` obtiene `permission denied` en `analytics.daily_revenue`?"
- "¿Quién puede leer `analytics.daily_revenue` en `orders-db-primary` y a través de qué rol?"
- "¿El grupo `bi_readers` es realmente de solo lectura?"
- "¿Qué roles obtendrán acceso a las nuevas tablas creadas en el esquema `analytics`?"

{{< img src="database_monitoring/database_monitoring_role_observability/role_observability_mcp_example.png" alt="Un agente de IA responde a la pregunta \"¿A qué puede acceder el rol bigfoot en esta instancia? ¿Y cómo?\" usando el servidor Datadog MCP. Resume los atributos y la membresía del rol, y enumera sus concesiones en una tabla que muestra cada objeto, privilegio y cómo se otorga el acceso, incluido el acceso de escritura a order_payment heredado a través de una cadena de roles." >}}

### Uso de la API {#using-the-api}

Utilice la API de Observabilidad de roles para responder preguntas de acceso desde scripts y automatización, como una exportación programada para una revisión periódica de acceso. Todos los puntos de conexión admiten solicitudes `GET` en `/api/unstable/databases/postgres/`, y todas las solicitudes, excepto `/access/instances`, requieren `filter[database_instance]`. Este es el nombre de la instancia que se muestra en Database Monitoring (el mismo valor que la etiqueta `database_instance`). Para buscar los valores disponibles, llame a `GET /access/instances`.

Por ejemplo, para listar cada rol que puede acceder a una tabla:

```shell
curl -G "{{< region-param key="dd_api" >}}/api/unstable/databases/postgres/objects/access" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --data-urlencode "filter[database_instance]=orders-db-primary" \
  --data-urlencode "filter[database]=shop" \
  --data-urlencode "filter[schema]=billing" \
  --data-urlencode "filter[object]=invoices" \
  --data-urlencode "filter[object_type]=table"
```

La clave de aplicación debe pertenecer a un usuario o cuenta de servicio con el permiso [**Database Monitoring Read**][1].

| Punto de conexión | Respuestas | También requiere |
| -------- | ------- | ------------- |
| `GET /access/instances` | ¿Qué instancias están enviando datos de roles? | Ninguno. Opcionalmente, limite por nombre con `filter[search]`. |
| `GET /access/status` | ¿Los datos de roles están recopilados y listos? | |
| `GET /roles` | ¿Qué roles existen? | |
| `GET /roles/{role_oid}` | ¿Cuáles son los atributos y las membresías de este rol? | |
| `GET /objects/access` | ¿Quién puede acceder a este objeto? | `filter[database]`, `filter[schema]`, `filter[object]`, `filter[object_type]` |
| `GET /roles/{role_oid}/access` | ¿A qué puede acceder este rol? | `filter[database]` |
| `GET /access/explain` | ¿Por qué este rol puede acceder a este objeto? | Igual que `/objects/access`, más `filter[role_oid]` |
| `GET /default-privileges` | ¿Qué se les otorgará a los nuevos objetos? | `filter[database]` |

La mayoría de los puntos de conexión también aceptan filtros opcionales como `filter[privilege]` y `filter[column]`, y se paginan con `page[size]` y `page[cursor]`.

Cada resultado informa el acceso en dos modos:
- `without_set_role`, para el acceso que el rol tiene directamente o a través de una membresía
- `via_set_role`, para el acceso que puede obtener solo después de `SET ROLE`

Cada modo es uno de los siguientes:
- `usable`
- `blocked` (existe una concesión, pero falla una verificación de `CONNECT` de base de datos o de `USAGE` de esquema)
- `unknown` (los datos recopilados no permiten confirmar ni descartar el acceso)
- `not_applicable` (el privilegio no se aplica a este tipo de objeto, por ejemplo `INSERT` en una función)

La respuesta también incluye una ruta representativa desde el rol hasta la concesión.

Si `meta.resolution_status` es `partial`, no se pudo resolver parte del acceso y `meta.warnings` explica el motivo. En ese caso, un resultado vacío no prueba que nadie tenga acceso. Un `404` con `role_data_not_collected` significa que aún no se han recopilado datos, así que consulte `/access/status`.

## Limitaciones {#limitations}

Role Observability responde preguntas sobre quién puede acceder a sus datos de PostgreSQL. No cubre otros motores, políticas de filtrado de filas ni sensibilidad de datos.

- **Solo PostgreSQL.** No se cubren otros motores de base de datos.
- **El contexto es por base de datos monitoreada.** Cada vista se limita al contexto de una sola base de datos monitoreada por Database Monitoring. No existe una única llamada a la API para comparar roles o privilegios entre instancias. Para comparar dos instancias, utilice el servidor MCP y pídale a un agente de codificación que obtenga los datos e identifique las diferencias.
- **Los datos se actualizan cada 10 minutos.** Los cambios de roles y privilegios realizados entre los ciclos de actualización no son visibles hasta el siguiente.
- **La seguridad a nivel de fila no se muestra.** Las políticas definidas con `CREATE POLICY` no están incluidas. Role Observability refleja solo el acceso a nivel de concesión.
- **Sin clasificación de sensibilidad de datos.** Role Observability muestra el acceso a los objetos de la base de datos. No describe la sensibilidad de los datos que contienen esos objetos. Combínelo con una herramienta de clasificación de datos para identificar quién puede leer columnas o tablas confidenciales.
- **Las API pueden cambiar.** La función está en vista previa abierta, por lo que las estructuras de los puntos de conexión, los nombres de los parámetros y los formatos de respuesta pueden cambiar antes de la disponibilidad general.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/#database-monitoring
[2]: /es/mcp_server/
[3]: /es/database_monitoring/
[4]: /es/mcp_server/setup/