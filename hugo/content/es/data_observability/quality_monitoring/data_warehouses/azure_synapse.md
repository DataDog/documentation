---
description: Conecte los grupos de SQL dedicados de Azure Synapse a Datadog Data Observability
  para catalogar sus tablas y realizar un seguimiento del número de filas y el tamaño
  de cada tabla.
further_reading:
- link: /data_observability/
  tag: Documentación
  text: Descripción general de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Monitores de Data Observability
- link: /integrations/azure/
  tag: Documentación
  text: Integración de Azure
title: Azure Synapse
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability para Azure Synapse está en versión preliminar. Comuníquese con su representante de Datadog para habilitarlo en su organización.
{{< /callout >}}

## Descripción general {#overview}

La integración de Azure Synapse conecta Datadog Data Observability con sus grupos de SQL dedicados de Azure Synapse Analytics. Datadog crea un catálogo de sus grupos, esquemas, tablas y columnas, y realiza un seguimiento del número de filas y el tamaño de cada tabla.

Datadog admite ambos tipos de grupos de SQL dedicados:

- **Grupos de área de trabajo**: grupos de SQL dedicados en un área de trabajo de Synapse, en `<WORKSPACE_NAME>.sql.azuresynapse.net`.
- **Grupos independientes**: grupos de SQL dedicados independientes (anteriormente Azure SQL Data Warehouse) en un servidor lógico de Azure SQL, en `<SERVER_NAME>.database.windows.net`. Datadog recopila solo los grupos de SQL dedicados del servidor, no sus bases de datos de Azure SQL.

Datadog se autentica en Synapse con el registro de la aplicación (entidad de servicio) configurado en su integración de Azure de Datadog. Datadog utiliza la API de Azure Resource Manager para descubrir sus áreas de trabajo de Synapse, servidores SQL y grupos de SQL dedicados. Luego, se conecta a cada grupo como un usuario de Microsoft Entra para leer los metadatos de las vistas del sistema del grupo.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- La [integración de Azure de Datadog][1] configurada con un registro de aplicación. El reenvío de registros y la recopilación de métricas no son necesarios para Data Observability.
- Uno o más **grupos de SQL dedicados** de Azure Synapse. Los grupos de SQL Serverless no son compatibles.
- Permiso para asignar roles de Azure en las suscripciones, áreas de trabajo de Synapse o servidores SQL que desea supervisar.
- Una cuenta de Microsoft Entra que pueda crear usuarios en cada grupo: el administrador de Microsoft Entra del área de trabajo o servidor SQL, o un usuario con el permiso `ALTER ANY USER` en el grupo. Inicie sesión con la autenticación de Microsoft Entra, ya que los inicios de sesión con autenticación de SQL no pueden ejecutar `CREATE USER ... FROM EXTERNAL PROVIDER`.

  Un servidor SQL independiente no tiene un administrador de Microsoft Entra de forma predeterminada. Para establecer uno, vaya a {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Microsoft Entra ID{{< /ui >}} del servidor en el portal de Azure.

## Otorgar acceso a Datadog en Azure {#grant-datadog-access-in-azure}

### Paso 1: Asignar el rol Reader {#step-1-assign-the-reader-role}

Asigne al registro de la aplicación el rol **Reader** en las suscripciones, áreas de trabajo de Synapse o servidores SQL que desee supervisar. Para los grupos independientes, asígnelo en los servidores SQL que los alojan o en sus grupos de recursos. Datadog utiliza este rol para descubrir sus áreas de trabajo, servidores y grupos de SQL dedicados.

Si el registro de la aplicación ya tiene el rol **Reader** o **Monitoring Reader** en estas suscripciones para la integración de Azure de Datadog, puede omitir este paso.

### Paso 2: Crear un usuario de base de datos en cada grupo {#step-2-create-a-database-user-in-each-pool}

Conéctese a cada grupo de SQL dedicado que desee supervisar con una cuenta de Microsoft Entra que pueda crear usuarios (consulte la sección [Requisitos previos](#prerequisites)) y ejecute el siguiente T-SQL. Los grupos de área de trabajo y los grupos independientes utilizan las mismas instrucciones. Reemplace `<APP_REGISTRATION_NAME>` por el nombre del registro de la aplicación que utiliza la integración de Azure de Datadog:

```sql
-- Run in each dedicated SQL pool you want to monitor
CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
-- Repeat for each schema to monitor
GRANT SELECT ON SCHEMA :: dbo TO [<APP_REGISTRATION_NAME>];
-- Row counts and sizes
GRANT VIEW DATABASE STATE TO [<APP_REGISTRATION_NAME>];
```

**Notas**:

- Datadog solo ve los esquemas a los que usted otorga `SELECT`. Si sus tablas no están en `dbo`, reemplace `dbo` con el esquema que las contiene y repita la instrucción `GRANT SELECT` para cada esquema.
- Sin `VIEW DATABASE STATE`, Datadog sigue catalogando sus tablas, pero no puede recopilar los recuentos de filas ni los tamaños.
- Si el nombre del registro de la aplicación contiene un `]`, escríbalo como `]]` dentro de los corchetes.
- El usuario de la base de datos permanece vinculado al registro de la aplicación, por lo que cambiar el nombre del registro de la aplicación más adelante no interrumpe el acceso.

Datadog solo ejecuta consultas de lectura.

### Paso 3: Permitir el acceso de Datadog en el firewall {#step-3-allow-datadog-in-the-firewall}

Agregue las direcciones IP de Datadog a las reglas de firewall de cada área de trabajo de Synapse y de cada servidor SQL que aloje grupos independientes. Agregue las direcciones en el campo `webhooks` de la solicitud [List IP Ranges][2]. Sin estas direcciones, Datadog no puede conectarse a sus grupos.

- Asegúrese de que el acceso a la red pública esté habilitado en cada área de trabajo y servidor SQL.
- La configuración {{< ui >}}Allow Azure services and resources to access this workspace{{< /ui >}} (o {{< ui >}}Allow Azure services and resources to access this server{{< /ui >}} en un servidor SQL) no cubre a Datadog porque Datadog no se conecta desde Azure.
- Los cambios en las reglas de firewall pueden tardar hasta 5 minutos en surtir efecto.

<div class="alert alert-warning">Los rangos de IP son diferentes para cada sitio de Datadog. Consulte la {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} página para confirmar que está obteniendo las direcciones IP de la URL correcta del punto de conexión específico del sitio.</div>

No se admiten áreas de trabajo ni servidores que solo permitan puntos de conexión privados.

## Configure la integración en Datadog {#configure-the-integration-in-datadog}

1. En Datadog, vaya a {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][3].
2. En la sección {{< ui >}}Azure Synapse{{< /ui >}}, haga clic en {{< ui >}}Configure{{< /ui >}}.

   Si la sección muestra {{< ui >}}Install Azure integration{{< /ui >}}, configure primero la [integración de Azure de Datadog][1] con un registro de aplicación.

3. Seleccione el registro de aplicación al que otorgó acceso y haga clic en {{< ui >}}Configure{{< /ui >}}.
4. Active {{< ui >}}Monitor Azure Synapse{{< /ui >}}.
5. Opcionalmente, agregue {{< ui >}}Pool filters{{< /ui >}}. Deje el campo vacío para supervisar todos los grupos de SQL dedicados a los que pueda acceder el registro de la aplicación, o agregue un filtro para cada área de trabajo, servidor o grupo:
   - `<WORKSPACE_NAME>`: Coincide con todos los grupos de SQL dedicados de esta área de trabajo.
   - `<SERVER_NAME>`: Coincide con todos los grupos de SQL dedicados independientes de este servidor SQL. Use el nombre del servidor sin `.database.windows.net`.
   - `<WORKSPACE_NAME>/<POOL_NAME>` o `<SERVER_NAME>/<POOL_NAME>`: Coincide con un grupo de SQL dedicado.

   Los filtros no distinguen entre mayúsculas y minúsculas. Si un área de trabajo y un servidor SQL tienen el mismo nombre, un filtro en ese nombre coincide con ambos.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.

Para verificar la configuración, haga clic en {{< ui >}}Test{{< /ui >}} en la tarjeta de cuenta de Azure Synapse en el [Data Observability Catalog][4]. Si la lista de filtros de grupos contiene varias áreas de trabajo o varios grupos, elija uno en {{< ui >}}Pools to test{{< /ui >}} o elija {{< ui >}}All allowed pools{{< /ui >}}. La prueba verifica cada grupo que está en línea. Omite los grupos pausados y los enumera en una nota del resultado.

## Solución de problemas {#troubleshooting}

Si faltan tablas o la prueba de conexión falla, verifique lo siguiente:

| Problema | Causa y solución |
|---|---|
| Un grupo no muestra datos nuevos o la prueba lo omite | El grupo está pausado. Datadog omite los grupos pausados y nunca los reanuda. Datadog vuelve a recopilar los metadatos del grupo después de que usted lo reanuda. |
| Error de conexión | Datadog no puede acceder al área de trabajo o al servidor SQL. Agregue los rangos de IP `webhooks` a su firewall y active el acceso a la red pública, como se describe en la sección [Permitir el acceso de Datadog en el firewall](#step-3-allow-datadog-in-the-firewall). No se admiten áreas de trabajo ni servidores que solo permitan puntos de conexión privados. |
| `CREATE USER` falla porque no se encuentra la entidad de seguridad o no es única | Inicie sesión con la autenticación de Microsoft Entra, no con la autenticación SQL. Verifique que el nombre coincida exactamente con el nombre para mostrar del registro de la aplicación y que ningún otro objeto de Microsoft Entra tenga el mismo nombre. Si otro objeto tiene el mismo nombre, asígnele al registro de la aplicación un nombre para mostrar único y vuelva a ejecutar la instrucción. |
| Error de inicio de sesión, o el registro de la aplicación no tiene ningún usuario en el pool | El pool no tiene ningún usuario de base de datos para el registro de la aplicación. Ejecute `CREATE USER ... FROM EXTERNAL PROVIDER` en ese pool, como se describe en la sección [Crear un usuario de base de datos en cada pool](#step-2-create-a-database-user-in-each-pool). |
| Faltan tablas en un esquema | El usuario no tiene `SELECT` en ese esquema. Otorgue `SELECT` en cada esquema que desee supervisar. |
| Faltan recuentos y tamaños de filas | El usuario no tiene `VIEW DATABASE STATE`. Ejecute `GRANT VIEW DATABASE STATE` en el pool. |
| No se admite un punto de conexión Serverless | El servidor termina en `-ondemand.sql.azuresynapse.net`, que es el pool de SQL Serverless. Solo se admiten pools de SQL dedicados. |
| Credenciales no válidas | El ID de cliente, el ID de inquilino o el secreto de cliente en la integración de Datadog Azure son incorrectos, o el secreto ha caducado. Actualice el registro de la aplicación en la [integración de Datadog Azure][1]. |
| Nunca se detecta un pool | El registro de la aplicación no tiene el rol Reader o Monitoring Reader en la suscripción, el área de trabajo o el servidor SQL, o el pool no coincide con sus filtros de pool. |

## Limitaciones {#limitations}

- Solo se admiten pools de SQL dedicados. No se admiten pools de SQL Serverless, pools de Spark, pools de Data Explorer ni bases de datos de Azure SQL.
- Las áreas de trabajo y los servidores que solo permiten puntos de conexión privados, incluidos los servidores `privatelink.database.windows.net`, no son compatibles.
- Datadog nunca reanuda un pool en pausa, por lo que los pools en pausa no se recopilan hasta que usted los reanuda.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/azure/
[2]: /es/api/latest/ip-ranges/list-ip-ranges/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: https://app.datadoghq.com/data-obs/catalog?platform=azuresynapse