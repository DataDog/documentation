---
description: Publique degradaciones y programe ventanas de mantenimiento para comunicar
  el impacto en el servicio en una página de estado.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentación
  text: Datadog Status Pages
title: Avisos
---
Los avisos son mensajes publicados en una página de estado para comunicar el estado del sistema. Las páginas de estado admiten dos tipos de avisos: **degradaciones** para impactos imprevistos en el servicio y **ventanas de mantenimiento** para tiempo de inactividad planificado.

{{< img src="incident_response/status_pages/select_notice_type_status_page.png" alt="Selector de tipo de aviso de página de estado con opciones de degradación y mantenimiento programado" style="width:60%;" >}}

## Publicar una degradación {#publish-a-degradation}

{{< img src="incident_response/status_pages/shopist_status_page_degradations2.png" alt="Ejemplo de página de estado que muestra componentes de servicio que experimentan degradación" style="width:100%;" >}}

Los avisos de degradación comunican **impacto imprevisto en el servicio**, como incidentes o interrupciones del servicio. Utilice avisos de degradación para mantener a los usuarios informados mientras se investiga, mitiga y resuelve un problema.

Desde una página de estado, haga clic en **Publicar aviso** y seleccione **Degradación**, luego proporcione:

| Campo | Descripción |
| ---- | ---- |
| **Título del aviso** | Descripción breve y clara del problema <br>*Ejemplo: Aumento de las tasas de error en la región de EE. UU.* |
| **Estado** | Estado actual del problema: <br>- En investigación <br>- Identificado <br>- En monitoreo <br>- Resuelto |
| **Mensaje** | Detalles adicionales para sus usuarios <br>*Ejemplo: Estamos al tanto del problema y trabajando activamente en una solución.* |
| **Componentes afectados** | Uno o más componentes afectados por la degradación |
| **Impacto** | Nivel de impacto por componente: <br>- Operativo <br>- Rendimiento degradado <br>- Interrupción parcial <br>- Interrupción mayor |
| **Notify subscribers** | Active esta opción para enviar actualizaciones a los usuarios suscritos. El correo electrónico también requiere la configuración de [**Notify subscribers**][1] a nivel de página. |

{{< img src="incident_response/status_pages/publish_status_page_degradation_1.png" alt="Ejemplo de ventana modal de publicación de aviso para degradaciones" style="width:60%;" >}}

Después de que un aviso de degradación se revisa y publica, este:
- Aparece en la **Lista de estado** en Avisos activos.
- Actualiza las barras de tiempo de actividad de los componentes afectados. Los componentes configurados como **Interrupción parcial** o **Interrupción mayor** también ven reducido su porcentaje de tiempo de actividad durante la duración del impacto.
- Es visible en la línea de tiempo del historial de avisos.

Puede publicar actualizaciones con el tiempo y marcar el aviso como **Resuelto** cuando el problema se haya mitigado por completo.

**Nota**: Cada página de estado admite un máximo de 100 degradaciones activas (no resueltas) a la vez.

## Registrar una degradación de forma retroactiva {#backfill-a-degradation}

Las degradaciones rellenadas retroactivamente le permiten documentar de forma retroactiva las interrupciones del servicio que no se anunciaron previamente. A cada actualización se le puede asignar su marca de tiempo original, de modo que la línea de tiempo del incidente aparezca con precisión en su historial de tiempo de actividad.

Desde una página de estado, seleccione el menú desplegable junto a **Publicar aviso**, seleccione **Publicar aviso retroactivo** > **Degradación** y, a continuación, proporcione:

| Campo | Descripción |
| ---- | ---- |
| **Título del aviso** | Descripción breve y clara del incidente <br>*Ejemplo: Aumento de las tasas de error en la región de EE. UU.* |
| **Actualizaciones** | Exactamente dos actualizaciones con marca de tiempo que representan el inicio y el fin de la degradación. Cada actualización requiere una marca de tiempo de inicio, un estado (Investigando o Resuelto), una descripción y los componentes afectados. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_degradation.png" alt="Ejemplo de ventana modal para publicar un aviso rellenado retroactivamente de degradaciones" style="width:60%;" >}}

## Editar una actualización de degradación {#edit-a-degradation-update}

Después de publicar una actualización de degradación, puede editar su estado y mensaje para corregir errores tipográficos, arreglar una selección de estado inexacta o aclarar la descripción. Para editar una actualización, abra el aviso de degradación en la página de estado, coloque el cursor sobre la actualización que desea modificar y haga clic en el icono de edición que aparece. Realice sus cambios en el modal **Editar actualización**.

{{< img src="incident_response/status_pages/edit_degradation_update.png" alt="Modal de Editar actualización que muestra las opciones de Estado del aviso y un campo de Mensaje" style="width:60%;" >}}

Solo se pueden editar los campos **Estado del aviso** y **Mensaje**. Para resolver el aviso o actualizar los componentes afectados, agregue una nueva actualización en su lugar. Haga clic en **Guardar cambios** para aplicar las ediciones.

## Eliminar una actualización de degradación {#delete-a-degradation-update}

Para eliminar una actualización publicada por error, abra el aviso de degradación en la página de estado, coloque el cursor sobre la actualización que desea eliminar y haga clic en el icono de eliminar que aparece. Confirme en el modal **Eliminar actualización**.

{{< img src="incident_response/status_pages/delete_degradation_update.png" alt="Modal de confirmación de Eliminar actualización" style="width:60%;" >}}

Eliminar una actualización la reemplaza en la línea de tiempo con una nota que indica que fue eliminada por el administrador de la página. Esta acción no se puede deshacer.

## Programar una ventana de mantenimiento {#schedule-a-maintenance-window}

{{< img src="incident_response/status_pages/shopist_maintenance_example.png" alt="Ejemplo de página de estado que muestra componentes de servicio en mantenimiento" style="width:100%;" >}}

Las ventanas de mantenimiento le permiten comunicar de manera proactiva el tiempo de inactividad planificado o el impacto en el servicio antes de que ocurra. A diferencia de las degradaciones que se utilizan para incidentes no planificados, las ventanas de mantenimiento se programan con antelación para actualizaciones de infraestructura, mantenimiento del sistema, migraciones de bases de datos y otros trabajos planificados. Esto le permite mantener informados a los clientes y reducir el volumen de soporte.

Desde la página de estado, haga clic en **Programar mantenimiento**, o haga clic en **Publicar aviso** y seleccione **Mantenimiento programado**. Luego, proporcione los siguientes detalles:

| Campo | Descripción |
| ---- | ---- |
| **Título del aviso** | Descripción clara de la actividad de mantenimiento <br>*Ejemplo: Actualización de la infraestructura de la base de datos* |
| **Ventana de mantenimiento** | Hora de inicio y finalización programada para el mantenimiento |
| **Mensajes** | Mensajes que se publican automáticamente a medida que avanza el mantenimiento |
| **Componentes afectados** | Componentes afectados durante la ventana de mantenimiento |
| **Notify subscribers** | Active esta opción para enviar una notificación anticipada a los suscriptores. El correo electrónico también requiere la configuración de [**Notify subscribers**][1] a nivel de página. |

{{< img src="incident_response/status_pages/publish_status_page_maintenance.png" alt="Ejemplo de ventana modal para publicar avisos de ventanas de mantenimiento" style="width:60%;" >}}

Después de revisar y programar, la ventana de mantenimiento:
- Aparece en **Mantenimiento próximo** en la página de estado
- Actualiza automáticamente el estado del componente a **Mantenimiento** cuando comienza la ventana
- Devuelve los componentes a **Operativo** cuando termina la ventana (a menos que se anule manualmente)

Puede publicar actualizaciones si los planes cambian o reprogramar la ventana de mantenimiento según sea necesario.

**Nota**: Cada página de estado admite un máximo de 100 ventanas de mantenimiento programadas o en curso a la vez.

## Cancelar una ventana de mantenimiento {#cancel-a-maintenance-window}

Para cancelar una ventana de mantenimiento programada antes de que comience, abra el aviso de mantenimiento, haga clic en el icono de tres puntos y seleccione **Cancelar mantenimiento**. Confirme la cancelación en el cuadro de diálogo que aparece.

{{< img src="incident_response/status_pages/cancel-maintenance-window.png" alt="Cuadro de diálogo de confirmación de Cancelar mantenimiento para una ventana de mantenimiento programada" style="width:60%;" >}}

Cancelar una ventana de mantenimiento la elimina de **Mantenimiento próximo** en la página de estado. Esta acción no se puede deshacer.

**Nota**: Una ventana de mantenimiento en curso no se puede cancelar.

## Registrar una ventana de mantenimiento de forma retroactiva {#backfill-a-maintenance-window}

Las ventanas de mantenimiento rellenadas retroactivamente le permiten documentar de forma retroactiva el tiempo de inactividad planificado que no se anunció previamente. A cada actualización se le puede asignar su marca de tiempo original, de modo que la línea de tiempo de mantenimiento aparezca con precisión en su historial de tiempo de actividad.

Desde una página de estado, seleccione el menú desplegable junto a **Publicar aviso**, seleccione **Publicar aviso rellenado retroactivamente** > **Mantenimiento programado**, luego proporcione:

| Campo | Descripción |
| ---- | ---- |
| **Título del aviso** | Descripción clara de la actividad de mantenimiento <br>*Ejemplo: Actualización de la infraestructura de la base de datos* |
| **Actualizaciones** | Exactamente dos actualizaciones con marca de tiempo que representen el inicio y el final de la ventana de mantenimiento. Cada actualización requiere una marca de tiempo de inicio, estado (En curso o Completado), descripción y componentes afectados. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_maintenance.png" alt="Ejemplo de ventana modal para publicar un aviso rellenado retroactivamente de ventanas de mantenimiento" style="width:60%;" >}}

## Editar una actualización de mantenimiento {#edit-a-maintenance-update}

Después de publicar una actualización de mantenimiento, puede editar su mensaje para corregir errores tipográficos o aclarar la descripción. Para editar una actualización pasada, abra el aviso de mantenimiento en la página de estado, coloque el cursor sobre la actualización que desea modificar en la línea de tiempo y haga clic en el icono de edición que aparece. Realice sus cambios en el modal **Editar actualización**.

{{< img src="incident_response/status_pages/edit_maintenance_update.png" alt="Ventana modal Editar actualización que muestra un campo de Mensaje para una actualización de mantenimiento pasada" style="width:60%;" >}}

Solo se puede editar el campo **Mensaje**. Haga clic en **Guardar cambios** para aplicar las ediciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/status_pages/subscriptions/#enable-email-subscriptions