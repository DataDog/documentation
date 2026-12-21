---
aliases:
- /es/service_management/on-call/schedules/
further_reading:
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
title: Horarios
---
En Datadog On-Call, los horarios definen los momentos específicos en los que los miembros del equipo están disponibles para responder a Pages. Los horarios organizan y gestionan la disponibilidad de los miembros del equipo en diferentes zonas horarias y turnos.

### Conceptos {#concepts}

Los horarios On-Call están estructurados en capas, donde cada capa cubre diferentes partes de la semana o responsabilidades específicas.

Considere el siguiente ejemplo de horario:

{{< img src="incident_response/on-call/schedule.png" alt="Un horario de ejemplo, con múltiples capas para el horario laboral de JP, EU y EE. UU." style="width:100%;" >}}

Hay cuatro capas:
- **JP Business Hours**: Una persona llamada DM cubre el horario laboral de Japón, que comienza cada día (desde la perspectiva de UTC). Se repite todos los días de lunes a viernes.
- **EU Business Hours**: A continuación, DB se encarga del horario laboral europeo. Se repite todos los días de lunes a viernes.
- **US Business Hours**: Por último, BS está de guardia durante el horario laboral de EE. UU., al final de cada día (desde la perspectiva de UTC). Se repite todos los días de lunes a viernes.
- **Overrides**: Las anulaciones permiten realizar cambios en el horario, como ajustes temporales de turnos y días festivos. Consulte [Overrides](#overrides).

El **Final Schedule** se compone de todas las capas. Las capas inferiores tienen prioridad sobre las capas superiores.

### Crear un horario {#create-a-schedule}

1. Vaya a [**On-Call** > **Schedules**][1].
1. Seleccione [**+ New Schedule**][2].
1. Proporcione un **Name** para su horario, seleccione la **Schedule Time Zone** que desea usar y seleccione los **Teams** responsables de este horario.
1. Agregar capas:
   - **Starts**: La fecha y hora en que el horario entra en vigor. Los turnos no aparecen antes de esta fecha y hora.
   - **Shift length**: La duración de cada turno; en la práctica, determina cuándo se repite el horario. Las opciones incluyen:
      - _One Day_ (24 horas)
      - _One Week_ (168 horas)
      - _Custom_
   - **Handoff Time**: La fecha y hora en que los turnos pasan a la siguiente persona.
   - **End time**: La fecha y hora después de la cual no se programan más turnos para esta capa.
   - **Conditions**: Condiciones de tiempo aplicadas a cada turno. Esto le permite restringir el marco temporal de los turnos de guardia. Por ejemplo, de lunes a viernes de 9:00 a. m. a 5:00 p. m.
   - **Members**: La lista de personas que realizan tareas de guardia. Estas personas toman turnos en el orden en que usted las agrega a la lista.
1. Seleccione **Create**.

### Hacer referencia a un horario dentro de una política de escalamiento {#reference-a-schedule-within-an-escalation-policy}
Para enviar una Page a la persona de guardia de un horario determinado, haga referencia al horario dentro de una política de escalamiento. Cuando cree o edite una política de escalamiento, use el menú desplegable **Notify** del paso de escalamiento para buscar y seleccionar el horario deseado. La política de escalamiento envía una Page a la persona que está de guardia cuando se activa la Page.

### Overrides {#overrides}
Las anulaciones son modificaciones realizadas a los turnos de guardia programados. Permiten realizar cambios como ajustes temporales de turnos y cambios por días festivos.

{{< img src="incident_response/on-call/schedules/schedule_override.png" alt="Al editar un horario, se selecciona un turno. Aparece un cuadro de diálogo con un botón Override." style="width:100%;" >}}

Para anular total o parcialmente un turno, seleccione el turno y haga clic en **Override**.

#### Solicitar anulaciones en Slack o Microsoft Teams {#request-overrides-in-slack-or-microsoft-teams}

Si usted forma parte de una rotación On-Call y sabe que estará fuera de la oficina durante su turno, puede solicitar una anulación en Slack o Microsoft Teams:

- **Slack**: Escriba `/dd override`, seleccione el marco de tiempo que desea anular y añada una descripción.
- **Microsoft Teams**: En el canal, haga clic en **+** y seleccione **Request an Override**; luego seleccione el período y agregue una descripción.

Esto envía una solicitud al canal:

{{< img src="incident_response/on-call/schedules/schedule_override_request.png" alt="En Slack, un mensaje de Datadog Staging dice: \"@Daljeet tiene una solicitud de anulación. Horario: [Primary] Payments & Transactions (payments-transactions). Inicio: Hoy, 1:00PM. Fin: Hoy, 3:00 PM. Duración: 2h. Nota: Cita médica. Ofreceré galletas a cambio de la anulación.\" Al final del mensaje aparece un botón con la etiqueta \"Take it\"." style="width:80%;" >}}

Otros miembros del canal pueden seleccionar **Take it** para programarse y cubrir su turno.

### Exportar horarios {#export-schedules}

La función Export Shifts le permite integrar su horario de guardia en su aplicación de calendario preferida (por ejemplo, Google Calendar, Apple Calendar u Outlook) mediante un enlace `.webcal`. Elija si desea sincronizar **solo sus turnos** o **todo el horario**.

---

##### 📆 Export *My* Shifts {#export-my-shifts}

1. Vaya a la sección [**On-Call** > **Schedules**][1] de su cuenta.
2. Seleccione **Export My Shifts**. Se genera automáticamente un enlace personal `.webcal`.
3. Haga clic en **Copy Link**.
4. Pegue el enlace en su aplicación de calendario. Por ejemplo:
    - **Google Calendar**: [Use un enlace para agregar un calendario público][3].
    - **Outlook**: [Suscríbase a calendarios de internet][4].
    - **Apple Calendar**: [Suscríbase en Mac o iPhone][5].

Su calendario se actualiza automáticamente si cambian sus turnos de guardia. Para revocar el acceso a un enlace compartido anteriormente, genere uno nuevo. Esto desactiva el enlace anterior.

---

##### 🌐 Export *Entire* Schedule {#export-entire-schedule}

1. Vaya a la sección [**On-Call** > **Schedules**][1] de su cuenta.
2. Abra el horario que desea exportar.
3. Seleccione **Export Schedule**. Se genera un enlace `.webcal` para todo el horario, incluidos todos los participantes y turnos.
4. Haga clic en **Copy Link**.
5. Pegue el enlace en su aplicación de calendario:
    - **Google Calendar**: [Use un enlace para agregar un calendario público.][3]
    - **Outlook**: [Suscríbase a calendarios de internet.][4]
    - **Apple Calendar**: [Suscríbase en Mac o iPhone.][5]

---

##### 🔔 Recibir notificaciones {#get-notified}

Habilite recordatorios para los próximos turnos en su aplicación de calendario. También puede configurar notificaciones de turno personalizadas a través de SMS, push o correo electrónico en sus [preferencias de notificación de Datadog On-Call][6].


#### Solución de problemas al exportar horarios {#troubleshooting-schedule-exports}

Si encuentra problemas al exportar sus fuentes de horarios de On-Call a Google Calendar (como "no se pudo obtener la URL") o Outlook ("No se pudo importar el calendario. Intente de nuevo"), pruebe las siguientes soluciones al suscribirse inicialmente al calendario a través de la URL:

- Cambie `webcal://` por `http://` o `https://` al principio de la URL. Por ejemplo, cambie `webcal://<your_personal_link>` por `http://<your_personal_link>`.

### Gestión de salidas de usuarios {#managing-user-departures}

Cuando los miembros del equipo dejan su organización, no se eliminan automáticamente de los horarios de On-Call:

- **Pertenencia al horario**: Los usuarios que dejaron la organización permanecen en los horarios de On-Call hasta que se los elimine manualmente. Debe actualizar los horarios para eliminar a los antiguos miembros del equipo y reasignar sus turnos.
- **Notifications**: Si la cuenta de Datadog de un usuario está desactivada, ya no recibirá notificaciones de On-Call (como SMS, correo electrónico y notificaciones push), incluso si todavía está asignado a turnos programados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/schedules
[2]: https://app.datadoghq.com/on-call/schedules/create
[3]: https://support.google.com/calendar/answer/37100?hl=en&co=GENIE.Platform%3DDesktop
[4]: https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web-cff1429c-5af6-41ec-a5b4-74f2c278e98c
[5]: https://support.apple.com/en-us/102301
[6]: /es/incident_response/on-call/notification_preferences/