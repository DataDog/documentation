---
description: Requiera aprobaciones antes de que los cambios en los marcadores se apliquen
  en entornos de producción.
further_reading:
- link: /feature_flags/concepts/scheduled_rollouts
  tag: Documentación
  text: Lanzamientos programados
- link: /feature_flags/concepts/permissions
  tag: Documentación
  text: Permisos y Access Control
- link: /feature_flags/concepts/environments
  tag: Documentación
  text: Entornos
title: Aprobaciones de Feature Flags
---
## Descripción general {#overview}

Las aprobaciones le ayudan a controlar qué cambios se realizan en los marcadores y quién los realiza. Además del [control de acceso granular][1], puede requerir aprobaciones para cambios en ciertos marcadores o entornos de producción antes de que esos cambios surtan efecto.

## Requerir aprobaciones en un entorno {#require-approvals-on-an-environment}

1. Vaya a [**Feature Flags > Settings > Environments**][2].
2. Seleccione el entorno que desea configurar.
3. Si aún no es un entorno de producción, márquelo como un [entorno de producción][3].
4. Habilite la opción para requerir aprobaciones.

{{< img src="feature_flags/concepts/environment-approvals.png" alt="Cuadro de diálogo Edit Environment con las opciones Mark as production environment y Require feature flag approval." style="width:65%;" >}}

Después de habilitar las aprobaciones, los cambios posteriores que afecten el comportamiento de la aplicación en ese entorno requerirán aprobación antes de que puedan aplicarse. Los cambios deben ser aprobados por otro usuario con acceso de escritura en el marcador. Si el entorno tiene [permisos de entorno][6], el aprobador también necesita acceso de Editor al entorno. Algunos ejemplos incluyen:

- Habilitar o deshabilitar un marcador
- Modificar reglas de segmentación
- Archivar un marcador

## Requerir aprobaciones en un marcador {#require-approvals-on-a-feature-flag}

### Nuevo marcador {#new-flag}

Al crear un marcador, active **Require approval on changes to this flag for all production environments** para habilitar las aprobaciones para ese marcador en cada entorno de producción.

{{< img src="feature_flags/concepts/configure-flag-approvals-on-creation-2.png" alt="Flujo de creación de un marcador que muestra Approvals and notifications con la opción Require approval on changes to this flag for all production environments habilitada." style="width:100%;" >}}

### Marcador existente {#existing-flag}

<div class="alert alert-info">
Habilitar aprobaciones en un marcador existente requiere <strong>Feature Flag Config Write</strong> y acceso de Contributor o Editor al marcador. Deshabilitar aprobaciones también requiere <strong>Feature Flag Approvals Override</strong>. Ese permiso también permite que un usuario autorizado anule el flujo de trabajo de aprobación. Para obtener más información, consulte <a href="#override-approvals">Anular aprobaciones</a>.
</div>

1. Navegue a la página de detalles de su marcador.
2. Abra **Settings > Approvals**.
3. Active **Require approval on changes to this flag for all production environments**.

## Flujo de trabajo de aprobación {#approval-workflow}

### Enviar cambios para revisión {#submit-changes-for-review}

Cuando realiza un cambio que requiere aprobación, aparece un modal de **Submit Changes For Review**. El modal le solicita que:

- Ingrese una descripción del cambio
- Seleccione un canal de notificación (por ejemplo, Slack o Microsoft Teams) para la solicitud de aprobación

Para modificar un cambio pendiente después de enviarlo, elimínelo y envíe uno nuevo.

### Aprobar, rechazar o aplicar {#approve-reject-or-apply}

Los aprobadores ven una comparación de los cambios, una descripción del cambio y el entorno afectado. Desde la solicitud de aprobación, ellos pueden:

- **Reject** la sugerencia de cambio
- **Approve** la sugerencia de cambio sin aplicarla
- **Approve & apply** el cambio en un solo paso

Aprobar una sugerencia de cambio no la aplica. El cambio aprobado permanece visible en el marcador y puede aplicarlo en cualquier momento después de la aprobación.

Si el cambio incluye una [hora de inicio programada para el despliegue](/feature_flags/concepts/scheduled_rollouts/) que ya pasó cuando un revisor actúa sobre el cambio, el despliegue no comienza automáticamente. El revisor ve un aviso de advertencia y, al aprobar el cambio, se abre un modal de confirmación con las opciones **Cancel** y **Start Now** en lugar de aprobarlo de inmediato.

{{< img src="feature_flags/concepts/scheduled-rollouts-approval.png" alt="Modal de confirmación para aprobar un despliegue cuya hora de inicio ya pasó" style="width:70%;" >}}

### Aplicar cambios aprobados {#apply-approved-changes}

Una vez que se aprueba un cambio, aplíquelo cuando esté listo para que surta efecto en el entorno afectado. No necesita enviar el cambio para revisión nuevamente.

### Anular aprobaciones {#override-approvals}

El permiso de organización **Feature Flag Approvals Override** tiene dos propósitos:

- **Marcadores existentes:** Se requiere para deshabilitar las aprobaciones en un marcador, además de **Feature Flag Config Write** y [acceso de Contributor o Editor][1].
- **Omisión del flujo de trabajo:** Permite a los titulares omitir el flujo de trabajo de aprobaciones donde esa opción esté disponible, para que los cambios puedan proceder sin los pasos habituales de revisión y aprobación.

Considere este permiso como altamente sensible: asígnelo solo a personas que puedan necesitar cambiar los requisitos de aprobación o hacer excepciones a la gobernanza. Los permisos de organización se otorgan a través de [roles de Datadog][4]. Para permisos relacionados con Feature Flags, consulte [Permisos y Access Control][1].

## Aprobaciones de Experiments {#experiment-approvals}

Los Experiments que utilizan Feature Flags de Datadog siguen los requisitos de aprobación del marcador y su entorno. Solicite aprobación para iniciar un experimento, aumentar el tráfico, implementar un ganador o cancelar. Enviar o aprobar una solicitud sin aplicarla deja el tráfico sin cambios. Consulte [Experiment Approvals][5] para ver las configuraciones, los permisos y las instrucciones admitidos.

Configure los requisitos de aprobación del marcador antes de vincular un experimento. Un experimento vinculado impide realizar cambios en la configuración de aprobación del marcador.

## Buscar marcadores con aprobaciones pendientes {#find-flags-with-pending-approvals}

En la página de búsqueda de Feature Flags, active el filtro **Pending Approvals** para ver los marcadores con cambios pendientes de aprobación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/concepts/permissions
[2]: https://app.datadoghq.com/feature-flags/settings/environments
[3]: /es/feature_flags/concepts/environments/#production-environments
[4]: /es/account_management/rbac/
[5]: /es/experiments/approvals/
[6]: /es/feature_flags/concepts/permissions/#environment-permissions