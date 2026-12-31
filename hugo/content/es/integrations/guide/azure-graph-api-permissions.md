---
description: Otorgue permisos de Microsoft Graph API al registro de su aplicación
  de Azure para que la integración de Datadog-Azure pueda obtener los detalles del
  inquilino.
further_reading:
- link: /integrations/azure/
  tag: Documentación
  text: Integración de Datadog-Azure
title: Permisos de la API de Microsoft Graph para monitorear Azure
---
Para obtener los detalles del registro de la aplicación de Azure, la [integración de Datadog-Azure][1] requiere acceso a la [Microsoft Graph API][2], la cual se consulta a nivel de inquilino.

**Nota**: En el mosaico de integración de Azure en Datadog, si hay varios registros de aplicaciones (ID de cliente) utilizados para el mismo inquilino, solo necesita permisos en un registro de aplicación.

## Configuración {#setup}

1. En su portal de Azure, vaya a la página **App registrations**. Haga clic en el registro de la aplicación que desea modificar.
2. En la barra lateral izquierda, en la sección _Manage_, haga clic en **API permissions**. 
3. Haga clic en **+ Add a permission**.
4. En el panel que se abre, seleccione **Microsoft Graph**.
5. En la siguiente página, seleccione **Application permissions**. Luego, en _Select permissions_, busque y habilite cada uno de los siguientes permisos. 
   - `AdministrativeUnit.Read.All`
   - `Application.Read.All`
   - `AuditLog.Read.All`
   - `Directory.Read.All`
   - `Domain.Read.All`
   - `EntitlementManagement.Read.All`
   - `Group.Read.All`
   - `Policy.Read.All`
   - `PrivilegedAssignmentSchedule.Read.AzureADGroup`
   - `PrivilegedEligibilitySchedule.Read.AzureADGroup`
   - `RoleManagement.Read.All`
   - `User.Read.All`
     
   Haga clic en la casilla de verificación de la izquierda y luego en el botón **Add permissions** de la parte inferior para agregar cada permiso.
   {{< img src="integrations/guide/azure-graph-api-permissions/permission-select-1.png" alt="Panel para agregar permisos de Microsoft Graph API. Está seleccionada la opción \"Application permissions\". En la sección \"Select permissions\", un usuario escribió \"Application.Read.All\". En la sección de abajo, bajo \"Application (1)\", el permiso Application.Read.All aparece junto a una casilla de verificación seleccionada.">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/azure
[2]: https://learn.microsoft.com/en-us/graph/permissions-reference