---
description: Administre de forma centralizada roles, políticas y usuarios en múltiples
  organizaciones de Datadog con Organization Groups.
further_reading:
- link: /account_management/multi_organization/
  tag: Documentación
  text: Administración de cuentas de múltiples organizaciones
- link: /account_management/organization_topology/
  tag: Documentación
  text: Topología de la organización
- link: /account_management/rbac/
  tag: Documentación
  text: Role Based Access Control (RBAC)
- link: /account_management/organization_groups/shared_roles/
  tag: Documentación
  text: Roles compartidos
title: Grupos de organización
---
## Descripción general {#overview}

Para las organizaciones que siguen operando con varias organizaciones, Organization Groups introduce una gobernanza centralizada entre ellas, lo que reduce la carga operativa de gestionar múltiples organizaciones.

## Centralice la gobernanza en todas las organizaciones {#centralize-governance-across-organizations}

Organization Groups permite a los administradores gestionar múltiples organizaciones de Datadog como una sola unidad. En lugar de configurar roles, políticas y ajustes individualmente por organización, los administradores los definen una vez a nivel de grupo y los envían a las organizaciones miembro.

- **Vea y administre organizaciones en un grupo.** Vea todas las organizaciones miembro del grupo y navegue entre ellas.
- **Envíe políticas desde el grupo a las organizaciones miembro.** Defina políticas en la organización propietaria y aplíquelas a las organizaciones miembro.
- **Comparta roles personalizados entre las organizaciones miembro.** Defina un rol personalizado una vez en la organización propietaria y provisiónelo en cada organización miembro. Consulte [Roles compartidos][1].

{{< img src="account_management/org-groups-policies.png" alt="Organization Settings en Datadog, donde se muestra la sección de políticas de Organization Groups." style="width:100%;" >}}

## Cómo funciona {#how-it-works}

### Tipos de organización {#organization-types}

Cada organización en un grupo de organizaciones pertenece al menos a uno de los siguientes tipos:

| Tipo | Descripción |
| ---------- | ----------------- |
| **Propietaria** | Crea y administra el grupo de organizaciones. Establece políticas, niveles de aplicación y roles compartidos para todas las organizaciones miembro. |
| **Miembro** | Regido por el grupo. Una organización pertenece a exactamente un grupo de organizaciones a la vez. Una organización propietaria también puede ser miembro de su propio grupo de organizaciones. |

Los administradores de la organización propietaria tienen acceso a la página **Organization Groups** en **Organization Settings**, donde pueden gestionar los miembros del grupo, las políticas y los roles compartidos. Para ver y gestionar los grupos de organizaciones, los usuarios de la organización propietaria necesitan los permisos **Org Group Read** y **Org Group Write**. No se necesitan permisos adicionales en las organizaciones miembro. Consulte [Permisos de roles de Datadog][2].

### Grupo predeterminado para organizaciones secundarias {#default-group-for-child-organizations}

Cuando crea una organización secundaria, Datadog la agrega automáticamente al Organization Group de su organización principal inmediata. La organización secundaria recibe inmediatamente las políticas y los roles compartidos del grupo de la organización principal.

Este comportamiento se aplica ya sea que cree la organización secundaria en la interfaz de usuario, a través de la API (`POST /api/v1/org`) o con Terraform. También puede crear una organización secundaria directamente desde un Organization Group en la interfaz de usuario.

### Políticas de grupos de organizaciones {#organization-group-policies}

Una política de grupo de organizaciones se aplica a una configuración específica de la organización y la asocia con un valor y un nivel de aplicación. Las políticas son creadas por la organización propietaria y se aplican a todas las organizaciones miembro.

#### Niveles de aplicación {#enforcement-tiers}

Cada política de grupo de organizaciones tiene un nivel de aplicación que controla cuánta libertad tienen las organizaciones miembro:

| Nivel | Comportamiento |
| --- | --- |
| **Group managed** | El valor del grupo está bloqueado en todas las organizaciones miembro. No se permite ninguna desviación por organización. |
| **Override allowed** | El grupo establece un valor de referencia. Las organizaciones miembro pueden cambiar la configuración en sus propios ajustes de organización. |

{{< img src="account_management/org-groups-create-policy.png" alt="Organization Settings en Datadog, donde se muestra la creación de una política de Organization Groups." style="width:100%;" >}}

### Roles compartidos {#shared-roles}

Los roles compartidos brindan el mismo control a nivel de grupo a los roles personalizados. Las organizaciones miembro asignan un rol compartido a usuarios y equipos, pero no pueden editarlo ni eliminarlo. Los roles compartidos siempre tienen el nivel **Group managed**: a diferencia de las políticas de grupo de organizaciones, no tienen el nivel **Override allowed**. Para obtener detalles, incluido cómo evitar que las organizaciones miembro creen sus propios roles personalizados, consulte [Roles compartidos][1].

## Aplicar Organization Groups {#apply-organization-groups}

### Para nuevas implementaciones con varias organizaciones {#for-new-multi-organization-deployments}

Si su caso de uso requiere varias organizaciones, Organization Groups le brinda controles centralizados para administrarlas desde una única organización propietaria.

### Para clientes existentes con varias organizaciones que consideran la consolidación {#for-existing-multi-organization-customers-considering-consolidation}

Organization Groups ofrece una opción intermedia. Si la consolidación completa no es práctica, Organization Groups aporta muchos de los beneficios de una sola organización sin requerir migración. Estos beneficios incluyen la gestión centralizada de políticas, una menor desviación de la configuración y una gestión de usuarios más sencilla.

## Limitaciones {#limitations}

Organization Groups solo admite grupos de una sola región. Las organizaciones en diferentes regiones deben administrarse en grupos de organizaciones separados dentro de su región.

Los grupos de organizaciones son propiedad de la organización principal en la raíz de su jerarquía organizacional. Un grupo es visible y se administra únicamente desde su organización propietaria.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/organization_groups/shared_roles/
[2]: /es/account_management/rbac/permissions/