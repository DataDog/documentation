---
description: Controle quién puede leer y escribir marcadores y entornos en Datadog.
further_reading:
- link: /feature_flags/concepts/approvals
  tag: Documentación
  text: Aprobaciones
- link: /account_management/rbac/
  tag: Documentación
  text: Role Based Access Control
title: Permisos y Access Control para Feature Flags
---
## Descripción general {#overview}

Feature Flags de Datadog admite permisos a nivel de organización y controles de acceso granulares por marcador. Utilice estos controles para limitar quién puede ver o cambiar la configuración de los marcadores y los entornos.

## Permisos a nivel de organización {#organization-level-permissions}

Controle el acceso a nivel de organización con los siguientes permisos:

| Permiso | Descripción |
|------------|-------------|
| **Feature Flag Config Read** | Ver la configuración del marcador |
| **Feature Flag Config Write** | Crear, clonar y modificar la configuración del marcador |
| **Feature Flag Environment Config Read** | Ver la configuración del entorno |
| **Feature Flag Environment Config Write** | Crear y modificar entornos |
| **Feature Flag Approvals Override** | Deshabilitar las aprobaciones de los marcadores existentes y anular el flujo de trabajo de aprobaciones |

Asigne estos permisos a través de [roles de Datadog][1].

## Acceso granular a marcadores individuales {#granular-access-on-individual-flags}

Restrinja el acceso a un marcador específico seleccionando **Settings > Permissions** en la página de detalles del marcador:

{{< img src="feature_flags/concepts/flag-grace-modal-2.png" alt="Panel de configuración de permisos de un marcador que muestra controles de acceso granulares para usuarios, cuentas de servicio, roles y equipos." style="width:65%;" >}}

Otorgue uno de los siguientes niveles de acceso a usuarios individuales, cuentas de servicio, roles o equipos:

| Nivel de acceso | Descripción |
|--------------|-------------|
| **Viewer** | Ver el marcador. |
| **Contributor** | Ver el marcador y [enviar sugerencias de cambio][2] para su revisión. No puede aprobar ni rechazar sugerencias ni administrar los permisos del marcador. |
| **Editor** | Ver el marcador, enviar sugerencias de cambio para su revisión y [aprobar o rechazar][3] los cambios sugeridos. También puede administrar los permisos del marcador. |

Los usuarios sin acceso granular aún pueden ver el marcador si tienen permisos de lectura a nivel de organización.

## Permisos para clonar {#cloning-permissions}

Para clonar un marcador, necesita **Feature Flag Config Write** y acceso para ver el marcador fuente. Consulte [Clonación de Feature Flags][5] para conocer todos los requisitos de permisos y cómo la clonación copia los controles de acceso granulares.

## Permisos de aprobación de experimentos {#experiment-approval-permissions}

Las aprobaciones de experimentos también requieren acceso al experimento. Enviar o aplicar una acción de experimento requiere `product_analytics_experiments_write` y acceso de Editor al experimento. Aprobar una solicitud sin aplicarla, o rechazar una solicitud, requiere acceso de Editor al marcador o **Feature Flag Approvals Override**. Ninguna de las dos acciones requiere permiso para editar el experimento. Consulte [Aprobaciones de experimentos][4] para ver la matriz completa de permisos y una configuración de roles que permite enviar solicitudes sin aprobarlas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/
[2]: /es/feature_flags/concepts/approvals/#submit-changes-for-review
[3]: /es/feature_flags/concepts/approvals/#approve-reject-or-apply
[4]: /es/experiments/approvals/#permissions
[5]: /es/feature_flags/concepts/cloning/#permissions