---
description: Defina un rol personalizado una vez en la organización propietaria de
  un grupo de organizaciones, provéalo a cada organización miembro y controle si las
  organizaciones miembro pueden crear sus propios roles personalizados.
further_reading:
- link: /account_management/organization_groups/
  tag: Documentación
  text: Grupos de organización
- link: /account_management/rbac/
  tag: Documentación
  text: Role Based Access Control (RBAC)
- link: /account_management/saml/mapping/
  tag: Documentación
  text: Asignación de grupos SAML
title: Roles compartidos
---
## Descripción general {#overview}

Con los roles compartidos, los administradores de la organización propietaria de un [grupo de organizaciones][1] definen un rol personalizado una vez. Datadog lo provee a cada organización miembro del grupo. Utilice roles compartidos para mantener la coherencia de las definiciones de roles en todas las organizaciones, en lugar de mantener el mismo rol en cada una.

En cada organización miembro, un rol compartido se comporta como un [rol administrado por Datadog][2], excepto que el grupo de organizaciones lo administra en lugar de Datadog. Los administradores de la organización miembro asignan el rol a usuarios y equipos, pero no pueden editarlo ni eliminarlo. Los cambios realizados a nivel de grupo se propagan a todas las organizaciones miembro, y las organizaciones que se unen al grupo más tarde reciben los roles compartidos del grupo.

Para evitar también que las organizaciones miembro creen sus propios roles personalizados, establezca la [exclusividad de roles](#role-exclusivity) del grupo en {{< ui >}}Strict{{< /ui >}}.

## Cómo funcionan los roles compartidos {#how-shared-roles-work}

En una organización miembro, los roles compartidos aparecen en la página {{< ui >}}Roles{{< /ui >}} con el tipo {{< ui >}}Group Managed{{< /ui >}}. Otros roles muestran el tipo {{< ui >}}Custom{{< /ui >}} o {{< ui >}}Datadog Managed{{< /ui >}}.

{{< img src="account_management/org-groups-shared-roles-member-org.png" alt="La página Roles en una organización miembro, con roles de tipo Datadog Managed, Group Managed y Custom en la columna Type." style="width:100%;" >}}

Los roles compartidos siempre son {{< ui >}}Group Managed{{< /ui >}}. A diferencia de las [políticas de grupo de organizaciones][3], no tienen un nivel {{< ui >}}Override Allowed{{< /ui >}}, por lo que una organización miembro no puede cambiar los permisos de un rol compartido para sí misma. Para darle a una organización miembro una variación de un rol compartido, cree otro rol compartido. Si la exclusividad de roles es {{< ui >}}Flexible{{< /ui >}}, la organización miembro también puede clonar el rol compartido para crear un rol personalizado y editar el clon.

La asignación de roles sigue a cargo de los administradores de cada organización miembro. Los administradores de la organización propietaria no pueden asignar roles a los usuarios de las organizaciones miembro ni ver qué usuarios de las organizaciones miembro tienen un rol compartido.

Si una organización abandona el grupo, sus roles compartidos se convierten en roles personalizados regulares.

## Exclusividad de roles {#role-exclusivity}

La exclusividad de roles controla si las organizaciones miembro pueden crear sus propios roles personalizados además de usar los roles compartidos del grupo. Configúrela en la sección {{< ui >}}Role Exclusivity{{< /ui >}} de la pestaña {{< ui >}}Roles{{< /ui >}} del grupo.

| Configuración | Comportamiento en organizaciones miembro |
| --- | --- |
| {{< ui >}}Flexible{{< /ui >}} | Las organizaciones miembro pueden crear, clonar y editar sus propios roles personalizados, y usar roles compartidos. |
| {{< ui >}}Strict{{< /ui >}} | Las organizaciones miembro solo pueden usar roles compartidos y roles administrados por Datadog. La creación, la clonación y la edición de roles personalizados están bloqueadas. |

{{< img src="account_management/org-groups-shared-roles-exclusivity.png" alt="La pestaña Roles de un grupo de organizaciones, con Strict seleccionado en la sección Role Exclusivity." style="width:100%;" >}}

Cuando la exclusividad de roles es {{< ui >}}Strict{{< /ui >}}:

- **Los roles personalizados existentes se congelan, no se eliminan.** Se vuelven de solo lectura, y los usuarios y equipos que los tienen mantienen su acceso. Los administradores de la organización miembro aún pueden asignarlos.
- **La eliminación de roles personalizados sigue estando disponible**, porque eliminar un rol solo elimina el acceso.
- **Las restricciones también se aplican a la API y a Terraform.** Las operaciones de aplicación de Terraform que crean o modifican roles personalizados en organizaciones miembro fallan.
- **La organización propietaria está incluida** si es miembro de su propio grupo.

{{< img src="account_management/org-groups-shared-roles-strict-member.png" alt="La página Roles en una organización miembro de un grupo con exclusividad Strict, con el botón New Role deshabilitado y un texto emergente que dice «Group Managed»." style="width:100%;" >}}

Cambiar un grupo de vuelta a {{< ui >}}Flexible{{< /ui >}} permite que las organizaciones miembro creen y editen roles personalizados de nuevo, incluidos los congelados.

<div class="alert alert-info">Antes de cambiar un grupo a <strong>Strict</strong>, cree roles compartidos que cubran el acceso que necesitan las organizaciones miembro y asígnelos a usuarios y equipos.</div>

## Administrar roles compartidos {#manage-shared-roles}

Administre los roles compartidos desde la pestaña {{< ui >}}Roles{{< /ui >}} de un grupo de organizaciones en la organización propietaria.

{{< img src="account_management/org-groups-shared-roles-tab.png" alt="La lista Shared Roles en la pestaña Roles de un grupo de organizaciones, con un rol Group Managed y el botón Add Role." style="width:100%;" >}}

### Crear un rol compartido {#create-a-shared-role}

1. En la organización propietaria, vaya a {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Organization Groups{{< /ui >}}.
2. Seleccione el grupo de organizaciones.
3. Abra la pestaña {{< ui >}}Roles{{< /ui >}}.
4. Haga clic en {{< ui >}}Add Role{{< /ui >}}.
5. Ingrese un nombre para el rol.
6. Seleccione los permisos para el rol. Consulte [Permisos de roles de Datadog][4].
7. Guarde el rol.

Si una organización miembro ya tiene un rol con el mismo nombre, Datadog bloquea la operación. Consulte [Resolver un conflicto de nombre de rol](#resolve-a-role-name-conflict).

Para comenzar desde un rol compartido existente, haga clic en {{< ui >}}Clone{{< /ui >}} en ese rol en la lista {{< ui >}}Shared Roles{{< /ui >}}.

### Editar o renombrar un rol compartido {#edit-or-rename-a-shared-role}

1. En la pestaña {{< ui >}}Roles{{< /ui >}} del grupo, busque el rol en la lista {{< ui >}}Shared Roles{{< /ui >}}.
2. Haga clic en {{< ui >}}Edit{{< /ui >}}.
3. Cambie el nombre o los permisos.
4. Guarde sus cambios.

### Deshabilitar un rol compartido {#disable-a-shared-role}

Los roles compartidos no se pueden eliminar, porque eliminar un rol compartido podría causar que los usuarios en las organizaciones miembro pierdan el acceso inesperadamente. Para dejar de administrar un rol desde el grupo, deshabilítelo.

<div class="alert alert-warning">Deshabilitar un rol compartido es permanente. No puede volver a habilitar un rol compartido deshabilitado.</div>

1. En la pestaña {{< ui >}}Roles{{< /ui >}} del grupo, busque el rol en la lista {{< ui >}}Shared Roles{{< /ui >}}.
2. Haga clic en {{< ui >}}Disable{{< /ui >}}.
3. Confirme su decisión.

Cuando deshabilita un rol compartido, Datadog no lo elimina de las organizaciones miembro. En cada organización miembro, se convierte en un rol personalizado normal, y los usuarios y equipos que lo tienen mantienen su acceso. Como cualquier otro rol personalizado, se puede editar cuando la exclusividad de roles es {{< ui >}}Flexible{{< /ui >}} y queda congelado cuando es {{< ui >}}Strict{{< /ui >}}. El rol ya no aparece en la lista {{< ui >}}Shared Roles{{< /ui >}} del grupo.

## Mover usuarios a un rol compartido {#move-users-to-a-shared-role}

Datadog no mueve usuarios de roles existentes a roles compartidos. Asigne un rol compartido en cada organización miembro de la misma manera que cualquier otro rol:

- [Editar los roles de un usuario][5] en Datadog.
- Aprovisione roles desde su proveedor de identidad con [SCIM][6].
- Asigne atributos del proveedor de identidad a roles mediante la [asignación de grupos SAML][7].

## Resolver un conflicto de nombre de rol {#resolve-a-role-name-conflict}

No puede convertir un rol personalizado existente en un rol compartido. Datadog tampoco toma el control de un rol existente que tenga el mismo nombre que un nuevo rol compartido. Para reemplazar un rol personalizado existente por un rol compartido:

1. En una organización miembro que tenga el rol en conflicto, abra el rol en la página {{< ui >}}Roles{{< /ui >}} y anote sus permisos. Si el rol existe en varias organizaciones miembro con diferentes permisos, decida qué permisos otorga el rol compartido.
2. En la organización propietaria, [cree un rol compartido](#create-a-shared-role) con esos permisos y un nombre diferente, como `<ROLE_NAME> (Shared)`.
3. En cada organización miembro, [asigne el rol compartido](#move-users-to-a-shared-role) a los usuarios y equipos que tienen el rol original.
4. En cada organización miembro, elimine el rol personalizado original.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/organization_groups/
[2]: /es/account_management/rbac/#datadog-default-roles
[3]: /es/account_management/organization_groups/#organization-group-policies
[4]: /es/account_management/rbac/permissions/
[5]: /es/account_management/users/#edit-a-users-roles
[6]: /es/account_management/scim/#role-provisioning-behavior
[7]: /es/account_management/saml/mapping/#map-saml-attributes-to-datadog-roles