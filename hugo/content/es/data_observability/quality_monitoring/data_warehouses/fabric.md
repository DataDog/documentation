---
description: Conecte Microsoft Fabric Warehouse a Datadog Data Observability para
  monitorear la calidad de los datos, hacer un seguimiento del uso y detectar problemas.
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
title: Microsoft Fabric Warehouse
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability para Microsoft Fabric Warehouse se encuentra en versión preliminar. Comuníquese con su representante de Datadog para habilitarlo en su organización.
{{< /callout >}}

## Descripción general {#overview}

La integración de Microsoft Fabric Warehouse conecta Datadog a sus almacenes de Fabric para sincronizar metadatos, historial de consultas y métricas a nivel de tabla. Úsela para hacer un seguimiento de la calidad de los datos, detectar anomalías y rastrear el linaje en todos sus almacenes.

Datadog se autentica en Fabric con el registro de la aplicación (entidad de servicio) configurado en su integración de Azure con Datadog. Datadog utiliza la API REST de Fabric para descubrir áreas de trabajo y almacenes. Luego, se conecta al punto de conexión SQL de cada almacén para leer metadatos, ejecutar consultas de calidad de datos y leer el historial de consultas desde [Query Insights][1].

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- La [integración de Datadog con Azure][2] configurada con un registro de aplicación. El reenvío de registros y la recopilación de métricas no son necesarios para Data Observability.
- Un administrador de Fabric que pueda ver y cambiar la configuración del inquilino.
- El rol Admin o Member en cada área de trabajo de Fabric que desee monitorear.
- Almacenes que se ejecutan en una capacidad activa y aceptan conexiones desde la red pública de Internet.

## Otorgue acceso a Datadog en Fabric {#grant-datadog-access-in-fabric}

### Paso 1: Verifique la configuración del inquilino {#step-1-check-the-tenant-setting}

1. En Fabric, abra la [configuración del inquilino][3].
2. En {{< ui >}}Developer settings{{< /ui >}}, expanda {{< ui >}}Service principals can call Fabric public APIs{{< /ui >}}.
3. Asegúrese de que la configuración esté habilitada. Está habilitada de forma predeterminada para los nuevos inquilinos de Fabric.
4. Si la configuración se aplica a {{< ui >}}Specific security groups{{< /ui >}}, agregue el registro de la aplicación de la integración de Datadog con Azure a uno de esos grupos.

### Paso 2: Agregue el registro de la aplicación a sus áreas de trabajo {#step-2-add-the-app-registration-to-your-workspaces}

Para cada área de trabajo que desee monitorear:

1. En Fabric, abra el área de trabajo y haga clic en {{< ui >}}Manage access{{< /ui >}}.
2. Haga clic en {{< ui >}}Add people or groups{{< /ui >}}.
3. Ingrese el nombre del registro de la aplicación que utiliza la integración de Datadog con Azure.
4. Seleccione {{< ui >}}Contributor{{< /ui >}} o {{< ui >}}Viewer{{< /ui >}}, luego haga clic en {{< ui >}}Add{{< /ui >}}.

Elija un rol según las funciones que necesite:

{{< tabs >}}
{{% tab "Contributor (recomendado)" %}}

El rol Contributor admite todas las funciones de Data Observability para Fabric Warehouse, incluido el historial de consultas y el linaje. Microsoft requiere el rol Contributor o superior para leer [Query Insights][101].

**Nota**: El rol Contributor otorga `CONTROL` en cada almacén del área de trabajo, lo cual incluye acceso de escritura. Datadog solo ejecuta consultas de lectura.

[101]: https://learn.microsoft.com/fabric/data-warehouse/query-insights

{{% /tab %}}
{{% tab "Viewer" %}}

El rol Viewer otorga acceso de solo lectura a cada almacén del área de trabajo. Admite la sincronización de metadatos y monitores de calidad de datos, pero no el historial de consultas ni el linaje. Deje {{< ui >}}Collect query history{{< /ui >}} desactivado cuando [configure la integración][1].

Las restricciones a nivel de SQL, como las declaraciones `DENY`, la seguridad a nivel de fila, la seguridad a nivel de columna y el enmascaramiento dinámico de datos, se aplican al registro de la aplicación. Las tablas y columnas que el rol no puede leer no aparecen en Datadog, y los monitores sobre ellas fallan.

[1]: #configure-the-integration-in-datadog
{{% /tab %}}
{{< /tabs >}}

El rol del área de trabajo se aplica a todos los almacenes del área de trabajo, incluidos los que se creen posteriormente. No necesita compartir almacenes individuales ni ejecutar declaraciones `GRANT`.

También puede asignar el rol a un grupo de seguridad de Microsoft Entra que contenga el registro de la aplicación. Las asignaciones de roles a través de un grupo pueden tardar hasta una hora en surtir efecto.

## Configure la integración en Datadog {#configure-the-integration-in-datadog}

1. En Datadog, vaya a {{< ui >}}Datadog Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][4].
2. En la sección {{< ui >}}Microsoft Fabric Warehouse{{< /ui >}}, haga clic en {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/data_obs_fabric_on_integrations_page.png" alt="La fila de Microsoft Fabric Warehouse en la página Data Observability Settings, con un botón Configure." style="width:100%;" >}}

   Si la sección muestra {{< ui >}}Install Azure integration{{< /ui >}}, configure primero la [integración de Datadog con Azure][2] con un registro de aplicación.

3. Seleccione el registro de aplicación que agregó a sus áreas de trabajo y haga clic en {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/data_obs_fabric_select_app_registration.png" alt="La lista de registros de aplicaciones de Azure para Microsoft Fabric Warehouse, con un botón Configure para cada uno." style="width:100%;" >}}

4. Active {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}.
5. Opcionalmente, agregue {{< ui >}}Warehouse filters{{< /ui >}}. Deje el campo vacío para monitorear cada almacén al que el registro de la aplicación pueda acceder, o ingrese un filtro por almacén:
   - `<WAREHOUSE_NAME>`: Coincide con un almacén con este nombre en cualquier área de trabajo.
   - `<WORKSPACE_ID>/<WAREHOUSE_NAME>`: Coincide con un almacén en un área de trabajo. El ID del área de trabajo aparece en la URL del área de trabajo después de `/groups/`.
6. Opcionalmente, active {{< ui >}}Collect query history{{< /ui >}} para recopilar el historial de consultas de Query Insights para el linaje y el análisis de consultas. Esta opción requiere el rol Contributor o superior.

   {{< img src="data_observability/fabric/data_obs_fabric_configure.png" alt="Los selectores Monitor Fabric Warehouses y Collect query history, con un campo opcional de filtros de almacén." style="width:100%;" >}}

7. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Próximos pasos {#next-steps}

Después de configurar la integración, Datadog sincroniza los metadatos de su almacén cada hora. Espere hasta una hora para la primera sincronización. Las consultas pueden tardar hasta 15 minutos en aparecer en Query Insights antes de que Datadog las recopile.

Una vez completada la sincronización inicial, cree un [monitor de Data Observability][5] para comenzar a recibir alertas sobre el recuento de filas, las métricas a nivel de columna y las métricas SQL personalizadas. Fabric no expone una hora de última modificación a nivel de tabla, por lo que para monitorear la frescura, cree un monitor de frescura en una columna de marca de tiempo.

## Solución de problemas {#troubleshooting}

Los cambios en los roles del área de trabajo pueden tardar hasta una hora en aplicarse en Fabric. Si recientemente agregó, cambió o eliminó un rol, espere antes de solucionar problemas.

Si faltan almacenes o tablas, verifique lo siguiente:

- El registro de la aplicación tiene un rol en el área de trabajo que contiene el almacén.
- El almacén coincide con uno de los filtros de almacén configurados.
- La capacidad del almacén está en funcionamiento.
- Para el rol Viewer, ninguna restricción a nivel de SQL oculta la tabla del registro de la aplicación.

Si Datadog informa credenciales no válidas, verifique el ID de cliente, el ID de inquilino y el secreto de cliente en la integración de Azure de Datadog.

Si Datadog informa un error de inicio de sesión SQL, verifique que el registro de la aplicación tenga un rol en el área de trabajo. Fabric rechaza los inicios de sesión SQL de identidades sin un rol en el área de trabajo.

Si el historial de consultas falla con un error de permisos, asigne al registro de la aplicación el rol Contributor o superior en el área de trabajo.

## Limitaciones {#limitations}

- Solo se admiten elementos de Fabric Warehouse. Los puntos de conexión de análisis SQL de Lakehouse, las bases de datos SQL en Fabric y otros tipos de elementos de Fabric no son compatibles.
- No se admiten las áreas de trabajo que restringen el acceso público entrante, como las que utilizan enlaces privados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[2]: /es/integrations/azure/
[3]: https://learn.microsoft.com/fabric/admin/about-tenant-settings#how-to-get-to-the-tenant-settings
[4]: https://app.datadoghq.com/data-obs/settings/integrations
[5]: /es/monitors/types/data_observability/