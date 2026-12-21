---
description: Agregue a Datadog a los remitentes de correo electrónico de confianza
  de su organización y verifique la autenticación del remitente para que el correo
  electrónico de Datadog no se filtre ni se suprima.
further_reading:
- link: /account_management/email_delivery/troubleshooting_email_delivery/
  tag: Documentación
  text: Solucione problemas de un correo electrónico cuyo envío ya falló
- link: /account_management/email_delivery/how_email_delivery_works/
  tag: Documentación
  text: Qué significan los rebotes y las supresiones
private: true
site_support_id: email_delivery
title: Configuración de una entrega confiable
---
## Descripción general {#overview}

Datadog envía correos electrónicos desde varias direcciones y dominios. Comparta esta página con quien administre la infraestructura de correo electrónico de su organización.

## Agregue a Datadog a sus remitentes de confianza {#add-datadog-to-your-trusted-senders}

<div class="alert alert-warning">Los remitentes permitidos omiten el filtrado de spam y suplantación de identidad. Las entradas que también omiten la autenticación del remitente (SPF, DKIM, DMARC) crean el riesgo de que un atacante entregue correos electrónicos que de otro modo se filtrarían. No deshabilite las comprobaciones de autenticación para estas entradas. Monitoree las excepciones que agregue.</div>

Si el correo electrónico de Datadog se filtra en su entorno, agregue los remitentes que se indican a continuación como fuentes de confianza mediante el método que se ajuste a la política de seguridad del correo electrónico de su organización.

Agregue estas como direcciones individuales:

```text
noreply@datadoghq.com
alert@datadoghq.com
billing@datadoghq.com
marketplace-subscriptions@datadoghq.com
trust@datadoghq.com
security@datadoghq.com
```

Agregue estos como dominios:

```text
dtdg.co
dtdg.eu
admin.dtdg.co
dtdg-trial.co
admin.dtdg.eu
dtdg-trial.eu
ddog-gov.com
```

**Nota**: Datadog es propietario de todas estas direcciones y dominios. Es posible que esta lista no esté completa. Si recibe un correo electrónico de Datadog de un remitente que no aparece aquí, comuníquese con [Datadog Support][1].

## Verifique la autenticación del remitente {#check-your-sender-authentication}

Datadog publica registros SPF y DKIM para estos dominios, por lo que se espera que el correo electrónico de Datadog pase las comprobaciones de autenticación entrantes. Si no es así, comuníquese con [Datadog Support][1] con la dirección del destinatario y la hora aproximada de envío.

Para fallas que ya han ocurrido, consulte [Razones comunes por las que falla el correo electrónico][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/
[2]: /es/account_management/email_delivery/troubleshooting_email_delivery/#common-reasons-email-fails