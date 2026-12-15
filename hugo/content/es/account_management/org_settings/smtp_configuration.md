---
description: Conecte su propio servidor SMTP para enviar correos electrónicos de suscripción
  a la página de estado desde su propio dominio.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentación
  text: Status Pages
title: Configuración de SMTP
---
## Descripción general {#overview}

La página SMTP Configuration en Organization Settings le permite conectar su propio servidor SMTP para que los correos electrónicos de suscripción a la página de estado se envíen desde su propio dominio en lugar de la dirección de remitente predeterminada de Datadog. Esto mejora la imagen de marca, genera confianza en los suscriptores y reduce la probabilidad de que las notificaciones se filtren como spam.

<div class="alert alert-danger">Debe tener <code>org_management</code> permisos para agregar y administrar servidores SMTP.</div>

## Agregar un servidor SMTP {#add-an-smtp-server}

1. En Datadog, vaya a [**Organization Settings** > **SMTP Configuration**][1].
1. Haga clic en **Add SMTP Server**.
1. Complete los campos obligatorios de su proveedor de correo electrónico y haga clic en **Add SMTP Server**.
1. Seleccione el servidor y haga clic en **Test Connection** para verificar la configuración.

Después de agregar y validar su servidor SMTP, puede seleccionarlo como el dominio del remitente de correo electrónico en sus [páginas de estado][2].

<div class="alert alert-info">
Si el servidor SMTP seleccionado falla, las notificaciones se envían a los suscriptores a través de <strong>Datadog Default</strong> (<code>no-reply@dtdg.co</code>).
</div>

## Proveedores admitidos {#supported-providers}

Se admiten los siguientes proveedores de correo electrónico:

| Proveedor | Servidor SMTP | Puertos TLS |
|---|---|---|
| SendGrid | `smtp.sendgrid.net` | 587, 465 |
| Mailgun | `smtp.mailgun.org` | 587, 465 |
| Amazon SES | `*.amazonaws.com` | 587, 465 |
| Postmark | `smtp.postmarkapp.com` | 587, 465 |
| SparkPost | `smtp.sparkpostmail.com` | 587, 465 |
| Mandrill (Mailchimp Transactional) | `smtp.mandrillapp.com` | 587, 465 |
| Brevo (anteriormente Sendinblue) | `smtp-relay.brevo.com` | 587, 465 |
| Elastic Email | `smtp.elasticemail.com` | 587, 465 |
| Google Workspace / Gmail | `smtp.gmail.com` | 587, 465 |
| Google Workspace / Gmail (Relay) | `smtp-relay.gmail.com` | 587, 465 |
| Microsoft 365 / Outlook | `smtp.office365.com` | 587, 465 |

Si su proveedor no aparece en la lista, [envíe una solicitud][3] para que lo agreguen.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/smtp-configuration/smtp-servers
[2]: /es/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[3]: https://app.datadoghq.com/forms/share/0e60439939478dc5063c2bc665a8cfdaf1b9ec19f6df55821c82096cbd3f9672