---
description: Reemplace Weekly Security Digest por informes programados de los paneles
  predeterminados de Cloud SIEM, Cloud Security, Code Security y App and API Protection.
disable_toc: false
further_reading:
- link: /dashboards/sharing/scheduled_reports/
  tag: Documentación
  text: Informes programados
- link: /dashboards/
  tag: Documentación
  text: Dashboards
- link: /bits_ai/bits_chat/
  tag: Documentación
  text: Bits Chat
title: Migre de Weekly Security Digest a los informes programados
---
## Descripción general {#overview}

Weekly Security Digest está obsoleto. El 18 de enero de 2027, Datadog dejará de enviar el resumen y deshabilitará las suscripciones existentes. Estas suscripciones se administran en {{< ui >}}Security{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}Reports{{< /ui >}}][1].

Para seguir recibiendo un resumen recurrente de su actividad de seguridad, programe en su lugar un informe de los paneles de seguridad predeterminados. Los [informes programados][2] envían un panel como PDF de forma recurrente y le brindan más control que el resumen:

- **Contenido**: elija el panel que desea enviar, el marco de tiempo que cubre y los valores de las variables de plantilla utilizados para filtrarlo. También puede enviar su propio panel.
- **Frecuencia**: elija con qué frecuencia y a qué hora se envía el informe.
- **Destinatarios**: envíe el informe a direcciones de correo electrónico, canales de Slack o canales de Microsoft Teams, y administre los destinatarios para todo el informe en lugar de por usuario.

## Requisitos previos {#prerequisites}

- Necesita el [permiso][3] **Dashboards Report Write** para crear y editar los horarios de envío de informes.
- Los informes programados deben estar habilitados para su organización. Los usuarios con el permiso **Org Management** pueden habilitarlos en {{< ui >}}Organization Settings{{< /ui >}} > [{{< ui >}}Public Sharing{{< /ui >}}][4] > {{< ui >}}Settings{{< /ui >}}.
- Para enviar informes a Slack o Microsoft Teams, instale la integración de [Slack][5] o [Microsoft Teams][6].

## Programe un informe desde un panel de seguridad {#schedule-a-report-from-a-security-dashboard}

Puede abrir el cuadro de diálogo {{< ui >}}Schedule Report{{< /ui >}} desde la página de inicio del producto o desde el propio panel. Ambos puntos de entrada funcionan para paneles predeterminados y personalizados.

### Desde la página de inicio del producto {#from-the-product-homepage}

1. Vaya a la página de inicio del producto sobre el que desea informar:
   - [Cloud SIEM][10]
   - [Cloud Security][11]
   - [Code Security][12]
   - [App and API Protection][13]
1. En la navegación lateral, vaya a la sección {{< ui >}}Dashboards{{< /ui >}} y busque el panel que desea enviar. Abra el menú de acciones del panel y seleccione {{< ui >}}Schedule a report{{< /ui >}}. El panel se abre en una nueva pestaña con el cuadro de diálogo {{< ui >}}Schedule Report{{< /ui >}} abierto.

   Alternativamente, abra el panel y utilice uno de los puntos de entrada en la sección [Desde el panel](#from-the-dashboard).
1. Configure el informe como se describe en la sección [Configure el informe](#set-up-the-report).

**Nota**: Algunos paneles, como los paneles de Workload Protection, se abren como páginas de producto integradas en lugar de paneles estándar. En estas páginas, haga clic en el botón {{< ui >}}Schedule Report{{< /ui >}}.

### Desde el panel {#from-the-dashboard}

Abra el panel y utilice cualquiera de las rutas:

- Haga clic en {{< ui >}}Configure{{< /ui >}}, luego seleccione {{< ui >}}Schedule a report{{< /ui >}}. Si el panel ya tiene informes, este elemento dice {{< ui >}}Manage reports{{< /ui >}}, seguido por el número de informes.
- Haga clic en {{< ui >}}Share{{< /ui >}}, luego seleccione {{< ui >}}Schedule report{{< /ui >}}.

Ambas rutas abren el cuadro de diálogo {{< ui >}}Schedule Report{{< /ui >}}. Si el panel ya tiene informes, {{< ui >}}Manage reports{{< /ui >}} los enumera primero. Desde ahí, agregue un nuevo informe o seleccione uno para editar.

### Configure el informe {#set-up-the-report}

El cuadro de diálogo {{< ui >}}Schedule Report{{< /ui >}} tiene tres pasos:

1. **Establezca un horario**: elija con qué frecuencia y a qué hora se envía el informe. La vista previa del horario enumera las próximas fechas en las que se envía el informe.
1. **Configure el informe**: ingrese un {{< ui >}}Report Name{{< /ui >}} y seleccione el {{< ui >}}Time Frame{{< /ui >}} que cubre el informe. Este marco temporal puede diferir del marco temporal del panel. Para filtrar el informe, haga clic en {{< ui >}}Edit Variables{{< /ui >}} debajo de {{< ui >}}Variables{{< /ui >}} y establezca los valores de las variables de plantilla. Estos valores no cambian los valores predeterminados del panel.
1. **Agregue destinatarios**: ingrese direcciones de correo electrónico o seleccione canales de Slack o Microsoft Teams. Su propia dirección de correo electrónico se agrega de forma predeterminada y puede eliminarla.

Opcionalmente, haga clic en {{< ui >}}Send Test Email{{< /ui >}} o {{< ui >}}Send Test Message{{< /ui >}} para obtener una vista previa del informe. Luego haga clic en {{< ui >}}Schedule Report{{< /ui >}}.

Para obtener más detalles sobre cada configuración, consulte [Informes programados][2].

### Administre sus informes {#manage-your-reports}

Para revisar, pausar, editar o eliminar los informes de un panel, abra el panel y haga clic en {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Manage reports{{< /ui >}}. Un panel puede tener varios informes, cada uno con su propio horario, período y destinatarios. Para obtener más información, consulte [Administración de informes][7].

## Cree su propio panel con Bits AI {#build-your-own-dashboard-with-bits-ai}

Para informar sobre datos que los paneles predeterminados no cubren, cree su propio panel y programe un informe sobre él.

1. Abra [Bits Chat][8] y describa el panel que desea. Por ejemplo:
   - `Build me a dashboard that shows new high and critical Cloud SIEM signals by rule and by source over the last seven days`
   - `Build me a dashboard that shows open critical vulnerabilities by service and by team`
1. Revise el panel que crea Bits AI y edite sus widgets según sea necesario. Los informes no admiten algunos tipos de widgets, como los widgets de iframe e imagen. Para obtener la lista completa, consulte [Tipos de widgets no admitidos][9].
1. Guarde el panel si se le solicita.
1. En el panel, haga clic en {{< ui >}}Configure{{< /ui >}}, seleccione {{< ui >}}Schedule a report{{< /ui >}} y siga los pasos en [Configurar el informe](#set-up-the-report).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/reports
[2]: /es/dashboards/sharing/scheduled_reports/
[3]: /es/account_management/rbac/permissions/
[4]: /es/account_management/org_settings/#public-sharing
[5]: /es/integrations/slack/
[6]: /es/integrations/microsoft_teams/
[7]: /es/dashboards/sharing/scheduled_reports/#managing-reports
[8]: /es/bits_ai/bits_chat/
[9]: /es/dashboards/sharing/scheduled_reports/#unsupported-widget-types
[10]: https://app.datadoghq.com/security/siem/home
[11]: https://app.datadoghq.com/security/csm
[12]: https://app.datadoghq.com/security/code-security/summary
[13]: https://app.datadoghq.com/security/appsec/landing