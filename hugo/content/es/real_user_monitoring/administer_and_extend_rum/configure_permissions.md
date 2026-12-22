---
description: Utilice controles de acceso granulares para limitar qué roles pueden
  editar la configuración de una aplicación RUM.
further_reading:
- link: /account_management/rbac/
  tag: Documentación
  text: Role Based Access Control
- link: /account_management/rbac/granular_access/
  tag: Documentación
  text: Granular Access Control
title: Configurar permisos
---
## Descripción general {#overview}

De forma predeterminada, todos los usuarios con el permiso {{< ui >}}RUM Apps Write{{< /ui >}} pueden cambiar la configuración de RUM de una aplicación. Utilice controles de acceso granulares para limitar qué roles, equipos o usuarios pueden editar una aplicación específica. Las restricciones también se aplican a la [configuración remota][3] de la aplicación. Para conocer los permisos de RUM de toda la organización, consulte [permisos de RUM][2].

## Restringir el acceso a una aplicación {#restrict-access-to-an-application}

Para limitar los [roles][1] que pueden editar la configuración de RUM de una aplicación en particular:

1. Mientras visualiza la configuración de RUM de una aplicación, haga clic en el botón {{< ui >}}Edit application{{< /ui >}} en la parte superior de la pantalla. Aparece un menú desplegable.
1. Seleccione {{< ui >}}Manage Permissions{{< /ui >}}.
1. Haga clic en {{< ui >}}Restrict Access{{< /ui >}}.
1. El cuadro de diálogo se actualiza para mostrar que los miembros de su organización tienen acceso {{< ui >}}Viewer{{< /ui >}} de forma predeterminada.
1. Utilice el menú desplegable para seleccionar uno o más roles, equipos o usuarios que puedan editar la aplicación. Los equipos abiertos no restringen el acceso, ya que cualquier usuario puede unirse a un equipo abierto.
1. Haga clic en {{< ui >}}Add{{< /ui >}}.
1. El cuadro de diálogo se actualiza para mostrar que el rol que seleccionó tiene el permiso {{< ui >}}Editor{{< /ui >}}.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

**Nota:** Para mantener su acceso de edición a la aplicación, el sistema requiere que incluya al menos un rol del cual usted sea miembro antes de guardar.

## Restaurar acceso completo {#restore-full-access}

Debe tener acceso de edición para restaurar el acceso general a una aplicación restringida. Complete los siguientes pasos:

1. Mientras visualiza la configuración de RUM de una aplicación, haga clic en el botón {{< ui >}}Edit application{{< /ui >}} en la parte superior de la pantalla. Aparece un menú desplegable.
1. Seleccione {{< ui >}}Manage Permissions{{< /ui >}}.
1. Haga clic en {{< ui >}}Restore Full Access{{< /ui >}}.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/
[2]: /es/account_management/rbac/permissions/#real-user-monitoring
[3]: /es/real_user_monitoring/remote_configuration/