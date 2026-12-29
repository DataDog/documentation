---
description: Requiera una revisión antes de iniciar un experimento, aumentar el tráfico,
  implementar un ganador o cancelar. Configure los permisos de solicitante y revisor.
further_reading:
- link: /experiments/plan_and_launch_experiments/
  tag: Documentación
  text: Planifique y lance experimentos
- link: /feature_flags/concepts/approvals/
  tag: Documentación
  text: Aprobaciones de Feature Flags
- link: /feature_flags/concepts/permissions/
  tag: Documentación
  text: Permisos y Access Control para Feature Flags
title: Aprobaciones de experimentos
---
## Descripción general {#overview}

Use las aprobaciones de experimentos para requerir una revisión antes de iniciar un experimento, aumentar el tráfico, implementar un ganador o cancelar. Los experimentos que usan Datadog Feature Flags siguen los requisitos de aprobación de su flag y entorno. La interfaz de usuario también denomina *suggestion* a una solicitud de aprobación.

<div class="alert alert-info">Enviar una solicitud o aprobarla sin aplicarla no cambia el tráfico. Al aplicar la solicitud, se realiza la acción con la configuración revisada.</div>

## Requisitos previos {#prerequisites}

- Use un experimento A/B estándar con **Datadog Feature Flags**. Para la configuración, consulte [Planificar y lanzar experimentos][4].
- [Requiera aprobaciones][1] en el flag para entornos de producción, o en el entorno del experimento. Si cualquiera de las configuraciones está activada, el experimento requiere aprobación. Desactivar una configuración no anula la otra. Configure las aprobaciones de flags antes de vincular un experimento, porque un experimento vinculado impide cambios en esa configuración.
- Otorgue a los solicitantes y revisores los permisos enumerados en la sección [Permisos][5]. Notifications no concede acceso.

## Configuraciones admitidas {#supported-configurations}

- Las aprobaciones de experimentos no son compatibles con implementaciones canary, bandits o experimentos con aleatorización gestionada externamente.
- Las solicitudes de inicio requieren inicios inmediatos y tráfico fijo, sin pasos progresivos o pausados, acciones automatizadas de protección ni acciones de retención de APM.
- Los aumentos de tráfico y los despliegues de ganadores requieren tráfico activo y fijo. El flag debe estar habilitado sin una variante forzada, y el experimento no puede utilizar acciones automatizadas de protección ni de retención de APM. Las solicitudes para implementar un ganador no pueden tener una detención de tráfico programada. Se admite una duración de análisis planificada.
- Los aumentos de tráfico no pueden cambiar la segmentación ni la división relativa de variantes. No se admiten las disminuciones de tráfico ni las ediciones arbitrarias en experimentos en ejecución.
- La cancelación también admite configuraciones de tráfico progresivas y pausadas.

Se admiten métricas secundarias que evalúan el estado del experimento. Son independientes de las acciones automatizadas de protección.

## Enviar una solicitud {#submit-a-request}

1. Abra el experimento y elija una acción:

   | Acción | Dónde empezar | Efecto al aplicarse |
   |---|---|---|
   | Iniciar | [Cree un borrador][4], configúrelo y haga clic en {{< ui >}}Preview Experiment Setup{{< /ui >}}. | Inicia el experimento y su duración configurada. |
   | Aumentar el tráfico | Edite la exposición al tráfico en la configuración de segmentación y aleatorización. | Aumenta la exposición mientras se preserva la segmentación y la división relativa de variantes. |
   | Implementar la variante ganadora | Abra {{< ui >}}Propose Decision for Approval{{< /ui >}} y elija la variante ganadora. | Finaliza el experimento y sirve la variante ganadora utilizando las reglas de segmentación revisadas y la exposición al tráfico, no necesariamente todo el tráfico. |
   | Cancelar | Abra {{< ui >}}Propose Decision for Approval{{< /ui >}} y seleccione {{< ui >}}Cancel experiment due to a bug or configuration issue{{< /ui >}}. | Elimina la regla de segmentación del experimento y lo marca como cancelado. Otras reglas del flag y la variante predeterminada determinan qué variante se sirve. |

2. Revise la configuración propuesta y su efecto en el flag. Para una solicitud de inicio, verifique también la duración y cualquier cambio en la habilitación del flag o las anulaciones de variantes. Una anulación de variante fuerza una sola variante.
3. Describa el cambio, seleccione al menos un destinatario de la notificación y haga clic en {{< ui >}}Submit for Review{{< /ui >}}.

Después de enviar la solicitud, su estado es **Pending**. Una solicitud de inicio deja el experimento en borrador. Otras solicitudes dejan el experimento en ejecución sin cambios.

## Revisar y aplicar {#review-and-apply}

1. Abra la solicitud desde la notificación, el experimento o la página del flag.
2. Revise al solicitante, la descripción, el entorno y los cambios propuestos.
3. Seleccione {{< ui >}}Approve{{< /ui >}} para aprobar sin aplicar, {{< ui >}}Approve & Apply{{< /ui >}} para realizar ambas acciones o {{< ui >}}Reject{{< /ui >}} para rechazar la solicitud.
4. Para aplicar una solicitud aprobada, seleccione {{< ui >}}Apply Changes{{< /ui >}} o, para una solicitud de inicio, {{< ui >}}Start Experiment{{< /ui >}}.

Los solicitantes no pueden aprobar sus propias solicitudes a menos que tengan **Feature Flag Approvals Override**. Con ese permiso, seleccione {{< ui >}}Override & Apply{{< /ui >}} para continuar sin la aprobación de otro revisor. La anulación aún requiere acceso al experimento y al flag, y no puede aplicar cambios no admitidos o en conflicto.

Después de aplicar la solicitud, verifique que el estado del experimento y la configuración de tráfico coincidan con la configuración revisada. Para una solicitud de inicio, la duración configurada comienza cuando usted la aplica.

Por ejemplo, considere un experimento que expone el 20% del tráfico que coincide con sus reglas de segmentación, dividido equitativamente entre dos variantes. Una solicitud para aumentar la exposición al 40% deja la exposición en el 20%, incluso después de que un revisor seleccione {{< ui >}}Approve{{< /ui >}}. Aplicar la solicitud aprobada aumenta la exposición al 40% y mantiene la división de variantes 50/50.

### Estados de las solicitudes {#request-statuses}

| Estado | Significado | ¿Esta solicitud cambió el tráfico? |
|---|---|---|
| Pending | En espera de revisión. | No |
| Approved | Aprobada, pero en espera de aplicación. | No |
| Applied | La acción revisada ha surtido efecto. | Sí, como se describe en la sección [Enviar una solicitud](#submit-a-request). |
| Rejected | Un revisor rechazó la solicitud. | No |
| Withdrawn | Una solicitud pendiente se eliminó usando {{< ui >}}Delete suggestion{{< /ui >}} en la página del experimento o {{< ui >}}Discard{{< /ui >}} en la barra lateral de revisión. | No |
| Discarded | Una solicitud aprobada se eliminó usando {{< ui >}}Discard{{< /ui >}} en la barra lateral de revisión antes de que se aplicara. | No |

Para cambiar una solicitud pendiente o aprobada, seleccione {{< ui >}}Discard{{< /ui >}} o {{< ui >}}Delete suggestion{{< /ui >}}, luego envíe una nueva solicitud. Descartar elimina la solicitud, no el experimento. Las solicitudes pendientes y aprobadas bloquean los cambios conflictivos hasta que alguien las aplique o las elimine. Los revisores también pueden rechazar solicitudes pendientes. No puede descartar una solicitud aplicada.

## Permisos {#permissions}

Los usuarios necesitan tanto [permisos de organización][2] como acceso al experimento y al marcador.

El flujo de trabajo requiere estos permisos de organización base, además de acceso de lectura tanto al experimento como al flag:

- `product_analytics_experiments_read`
- `feature_flag_config_read`
- `feature_flag_environment_config_read`
- `feature_flag_config_write`

Cada acción también requiere el acceso en la siguiente tabla. Configure el acceso al flag en [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}][3] y el acceso al experimento en {{< ui >}}Experiment actions{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}.

| Acción | Permiso de organización adicional | Acceso al experimento | Acceso al marcador |
|---|---|---|---|
| Enviar una solicitud o aplicar una solicitud aprobada | `product_analytics_experiments_write` | Editor | Contributor o Editor |
| Aprobar la solicitud de otro usuario sin aplicarla, o rechazarla | Ninguno | Viewer | Editor |
| Aprobar y aplicar la solicitud de otro usuario | `product_analytics_experiments_write` | Editor | Editor |
| Descartar su propia solicitud pendiente o aprobada | Ninguno | Viewer | Contributor o Editor |
| Descartar la solicitud pendiente o aprobada de otro usuario | Ninguno | Viewer | Editor |
| Anular y aplicar su propia solicitud | `product_analytics_experiments_write` y `feature_flag_approvals_override` | Editor | Colaborador o Editor |

`feature_flag_approvals_override` también permite aprobar o rechazar solicitudes sin acceso de Editor a la flag. No reemplaza los permisos base ni los permisos necesarios para aplicar un cambio de experimento.

Configurar los requisitos de aprobación en un entorno requiere `feature_flag_environment_config_write`.

### Permitir el envío pero no la aprobación {#allow-submission-but-not-approval}

Otorgue los permisos base, `product_analytics_experiments_write`, acceso de **Editor** de experimento y acceso de **Colaborador** en una flag restringida. No otorgue acceso de **Editor** de flag ni `feature_flag_approvals_override` a través de ningún rol, equipo o asignación directa.

Un usuario con esta configuración puede enviar solicitudes y aplicar solicitudes aprobadas, pero no puede aprobarlas ni rechazarlas. Una flag sin restricciones no exige esta separación.

## Solución de problemas {#troubleshooting}

- **La configuración de aprobación no se puede cambiar**: un experimento vinculado impide cambios a nivel de flag. Las solicitudes pendientes o los experimentos activos con tráfico aprobado pueden bloquear los cambios en el entorno. Resuelva las solicitudes o finalice o cancele los experimentos afectados a través de su flujo de trabajo de aprobación antes de volver a intentarlo.
- **La solicitud está obsoleta o presenta conflictos**: actualice la página e inspeccione el experimento, la flag y la solicitud en conflicto. Aplique o descarte una solicitud aprobada, o rechace o descarte una solicitud pendiente. Descarte y vuelva a enviar una solicitud cuya configuración revisada ya no sea válida.
- **La acción de otro usuario no es visible**: actualice la página o vuelva a abrir la solicitud.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/concepts/approvals/
[2]: /es/account_management/rbac/
[3]: /es/feature_flags/concepts/permissions/#granular-access-on-individual-flags
[4]: /es/experiments/plan_and_launch_experiments/
[5]: #permissions