---
aliases:
- /es/service_management/status_pages/
description: Comunique la disponibilidad del servicio, los incidentes y el mantenimiento
  planificado a los clientes o a las partes interesadas internas a través de una página
  de estado compartible.
further_reading:
- link: https://www.datadoghq.com/blog/status-pages
  tag: Blog
  text: Mantenga informadas a las partes interesadas con las páginas de estado de
    Datadog
- link: /incident_response/incident_management/
  tag: Documentación
  text: Obtenga más información sobre Incident Management
- link: /incident_response/on-call/
  tag: Documentación
  text: Obtenga más información sobre On-Call Scheduling
- link: /incident_response/incident_management/integrations/status_pages
  tag: Documentación
  text: Integre las páginas de estado de Datadog con Incident Management
title: Status Pages
---
## Descripción general {#overview}

{{< img src="incident_response/status_pages/shopist_status_page3.png" alt="Ejemplo de página de estado que muestra los componentes del servicio con su estado actual y las actualizaciones recientes de incidentes" style="width:100%;" >}}

Status Pages forma parte del conjunto Incident Response de Datadog, junto con On-Call e Incident Management. Le permite a su equipo comunicar de forma proactiva **la disponibilidad del servicio**, **los incidentes** y **el mantenimiento planificado** a los clientes o a las partes interesadas internas a través de una página web compartible.

Utilice las páginas de estado para:

* Comparta la disponibilidad de sistemas y funciones críticos
* Comunique claramente las interrupciones del servicio durante los incidentes
* Anuncie el mantenimiento programado y el tiempo de inactividad planificado con antelación
* Reduzca el volumen de soporte entrante con notificaciones proactivas por correo electrónico, Slack, Microsoft Teams y feeds RSS

Utilice las siguientes páginas para configurar y ejecutar sus Status Pages:

- [Components][5]: Represente los servicios y funciones de los que dependen sus usuarios.
- [Notices][6]: Publique degradaciones y programe ventanas de mantenimiento.
- [Notice Templates][7]: Reutilice títulos, mensajes y componentes de aviso.
- [Subscriptions][8]: Notifique a los suscriptores por correo electrónico, Slack o Microsoft Teams, o publique un feed RSS o Atom.

## Configurar permisos {#configure-permissions}

Para crear, actualizar o publicar páginas de estado, debe tener los permisos de RBAC adecuados. Para obtener más información, consulte [Access Control][1].

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap;">Nombre</th>
      <th>Descripción</th>
      <th>Rol predeterminado</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;">Lectura de configuración de páginas de estado<br><code style="white-space: nowrap;">status_pages_settings_read</code></td>
      <td>Visualice la lista de páginas de estado, la configuración de cada página de estado, sus avisos y las páginas de estado internas publicadas.</td>
      <td>Datadog Read Only Role</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Escritura de configuración de páginas de estado<br><code style="white-space: nowrap;">status_pages_settings_write</code></td>
      <td>Crear nuevas páginas de estado y configurar los ajustes de las páginas de estado.</td>
      <td>Datadog Admin Role</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Escritura de avisos de páginas de estado<br><code style="white-space: nowrap;">status_pages_incident_write</code></td>
      <td>Publicar y actualizar incidentes.</td>
      <td>Datadog Admin Role</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Publicación de página pública de páginas de estado<br><code style="white-space: nowrap;">status_pages_public_page_publish</code></td>
      <td>Publicar y retirar la publicación de páginas de estado públicas.</td>
      <td>Ninguno</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Publicación de página interna de páginas de estado<br><code style="white-space: nowrap;">status_pages_internal_page_publish</code></td>
      <td>Publicar y retirar la publicación de páginas de estado internas.</td>
      <td>Datadog Admin Role</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Status Pages Private Page Publish<br><code style="white-space: nowrap;">status_pages_private_page_publish</code></td>
      <td>Publicar y retirar la publicación de páginas privadas de Status Pages.</td>
      <td>Ninguno</td>
    </tr>
  </tbody>
</table>

### Control de acceso granular {#granular-access-control}

De forma predeterminada, el acceso a una página de estado no tiene restricciones dentro de su organización. Utilice [controles de acceso granulares][2] para restringir una página de estado individual por equipo, rol, usuario o cuenta de servicio.

| Nivel de acceso | Capacidades |
|---|---|
| **Viewer** | Visualizar la página de estado. |
| **Responder** | Visualizar la página de estado y publicar o actualizar avisos. |
| **Manager** | Visualizar y responder a la página de estado, editar su configuración y administrar su acceso. |

El control de acceso granular solo restringe el acceso y no otorga permisos de RBAC. Los usuarios también deben tener los permisos correspondientes de Status Pages descritos anteriormente.

La configuración del acceso granular requiere el permiso **Status Pages Settings Write**. Si la página de estado ya está restringida, también debe tener acceso de **Manager** a ella.

Para restringir el acceso:

1. Navegue a [Status Pages][3] y seleccione una página de estado.
1. Haga clic en **Settings**, luego seleccione **Access**.
1. Haga clic en **Edit Access**, luego haga clic en **Restrict Access**.
1. Agregue equipos, roles, usuarios o cuentas de servicio y asigne a cada uno un nivel de acceso.
1. Haga clic en **Guardar**.

**Nota**: las restricciones de acceso se aplican a los usuarios de su organización de Datadog. No cambian quién puede ver una página de estado pública o privada una vez publicada.

## Crear una página de estado {#create-a-status-page}

1. En Datadog, navegue a [**Status Pages**][3].
1. Haga clic en **Crear página de estado** y siga el flujo de incorporación:

   | Campo             | Descripción |
   | ----------------- | ----------- |
   | **Status Page Type**    | Elija quién puede acceder a la página: <br>- **Public** - Cualquier persona con el enlace puede visualizarla <br>- **Internal** - Solo los usuarios autenticados dentro de su organización de Datadog pueden visualizarla <br>- **Private** - Los visitantes ingresan una dirección de correo electrónico. Si coincide con las reglas de correo electrónico de la página, Datadog les envía un enlace seguro para ver la página. Los visitantes no necesitan una cuenta de Datadog. |
   | **Nombre de la página**     | Se muestra como el encabezado de la página (si no se carga ningún logotipo). <br>*Ejemplo: Acme Cloud Platform* |
   | **Prefijo de dominio** | Se utiliza como el prefijo de subdominio de su página de estado. Para obtener más información sobre dominios personalizados, consulte la sección [Configurar un dominio personalizado](#set-a-custom-domain).<br>*Ejemplo de página pública: shopist → shopist.statuspage.datadoghq.com*<br>*Ejemplo de página privada: shopist → shopist.private.statuspage.datadoghq.com* <br>- Debe ser **único a nivel global** <br>- En minúsculas, alfanumérico y con guiones <br>- Puede afectar los enlaces si se cambia más adelante |
   | **Subscriptions** *(opcional)* | Permita que los usuarios reciban notificaciones sobre las actualizaciones de la página de estado por [correo electrónico][9], [Slack][10], [Microsoft Teams][11] o un [feed RSS o Atom][14]. Para el correo electrónico, puede permitir que los visitantes se suscriban desde la página publicada o [agregar suscriptores][12] usted mismo. Las suscripciones por correo electrónico, Slack y Microsoft Teams se pueden activar o desactivar de forma independiente para cada página de estado. Las páginas de estado privadas solo admiten suscripciones por correo electrónico. **Nota**: [Las suscripciones por correo electrónico][9] requieren doble confirmación; la dirección de correo electrónico debe ser confirmada. |
   | **Logotipo de la empresa, favicon, imagen de encabezado de correo electrónico o icono de la aplicación de Slack** *(opcional)* | Cargue imágenes para personalizar su página de estado y sus notificaciones. El icono de la aplicación de Slack aparece como el avatar del remitente en las notificaciones de Slack, junto al nombre de su página. |
1. (Opcional) [Agregue componentes][5] para mostrar el estado de servicios individuales.
1. Haga clic en **Guardar configuración**.
   <div class="alert alert-info">Una página de estado <strong>no está activa</strong> después de guardar su configuración. Para que la página esté disponible, <a href="#publish-your-status-page">publique su página de estado</a>.</div>

## Configure el acceso de los visitantes para una página de estado privada {#configure-visitor-access-for-a-private-status-page}

Las páginas de estado privadas le permiten compartir actualizaciones de estado con visitantes externos sin requerir una cuenta de Datadog. Los visitantes ingresan una dirección de correo electrónico y, si coincide con las reglas de correo electrónico de la página, reciben un enlace seguro para ver la página.

El enlace seguro caduca después de 15 minutos y se puede usar varias veces. Cualquier persona que haga clic en el enlace antes de que caduque obtiene una sesión de navegador que dura una hora.

Puede configurar las reglas de correo electrónico mientras crea una página de estado privada. Para una página existente, haga clic en **Settings**, seleccione **General** y vaya a **Email Rules**.

Puede separar varias entradas con comas.

1. En **Allow**, agregue direcciones de correo electrónico o dominios individuales. Formatee los dominios con un `@` inicial, por ejemplo `@example.com`.
1. (Opcional) En **Deny**, agregue direcciones de correo electrónico individuales que deban bloquearse. Las reglas Deny tienen prioridad sobre las reglas Allow.
1. Haga clic en **Guardar**.

{{< img src="/incident_response/status_pages/private_status_page_email_rules.png" alt="Configuración de página de estado privada con Email Rules que permiten un dominio y una dirección de correo electrónico y deniegan una dirección de correo electrónico individual" style="width:100%;" >}}

Una dirección de correo electrónico puede acceder a la página solo si coincide con una regla Allow y no coincide con una regla Deny.

La configuración de reglas de correo electrónico requiere el permiso **Status Pages Settings Write**. Si el acceso a la página de estado está restringido con controles de acceso granulares, también debe tener acceso de **Manager**.

## Publique su página de estado {#publish-your-status-page}

Después de guardar la configuración de su página de estado, haga clic en **Lanzar página de estado** para que la página esté disponible en su URL.

Si seleccionó:
- **Público**, la página es accesible inmediatamente para todos los visitantes.
- **Interno**, el acceso está limitado a usuarios de Datadog autenticados en su organización.
- **Private**, el acceso está limitado a los visitantes cuya dirección de correo electrónico coincida con las [reglas de correo electrónico](#configure-visitor-access-for-a-private-status-page) de la página.

## Configurar un dominio personalizado {#set-a-custom-domain}

Para páginas de estado públicas y privadas, puede asignar la URL de la página de estado a un dominio personalizado como `status.example.com`. Esto es independiente de [configurar un dominio de remitente de correo electrónico personalizado][13], que controla la dirección de origen en los correos electrónicos de suscripción.

1. Desde su página de estado, haga clic en **Settings**, luego seleccione **Custom Domain** en **General**.
1. Siga las instrucciones para ingresar su dominio y agregar registros DNS.
1. Datadog detecta automáticamente la configuración de DNS y aprovisiona un certificado SSL.

<div class="alert alert-warning">Los dominios personalizados requieren acceso a su proveedor de DNS para agregar un registro CNAME o A.</div>

**Nota**:

- La propagación de DNS puede tardar varios minutos.
- Puede volver al dominio predeterminado de Datadog en cualquier momento.
- Los cambios de DNS deben ser realizados por alguien con acceso a su registrador de dominios.

## Administre páginas de estado con Terraform {#manage-status-pages-with-terraform}
Puede usar Terraform para crear o administrar sus páginas de estado. Para obtener detalles sobre los recursos disponibles, consulte el [registro de Terraform][4] de Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/
[2]: /es/account_management/rbac/granular_access/
[3]: https://app.datadoghq.com/status-pages
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/status_page
[5]: /es/incident_response/status_pages/components/
[6]: /es/incident_response/status_pages/notices/
[7]: /es/incident_response/status_pages/templates/
[8]: /es/incident_response/status_pages/subscriptions/
[9]: /es/incident_response/status_pages/subscriptions/#email-subscriptions
[10]: /es/incident_response/status_pages/subscriptions/#slack-subscriptions
[11]: /es/incident_response/status_pages/subscriptions/#microsoft-teams-subscriptions
[12]: /es/incident_response/status_pages/subscriptions/#add-or-import-subscribers
[13]: /es/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[14]: /es/incident_response/status_pages/subscriptions/#rss-and-atom-feeds