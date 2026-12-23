---
description: Solucione los errores de inicio de sesión de su cuenta de Datadog
further_reading:
- link: /getting_started/site/
  tag: Documentación
  text: Introducción a Datadog Sites
- link: /account_management/saml/troubleshooting/
  tag: Documentación
  text: Solución de problemas de SAML
- link: /account_management/org_switching/
  tag: Documentación
  text: Cambio entre organizaciones
- link: /account_management/saml/
  tag: Documentación
  text: Inicio de sesión único con SAML
title: Solución de problemas de inicio de sesión
---
## Descripción general {#overview}

Esta página proporciona instrucciones de solución de problemas para errores comunes de inicio de sesión en Datadog. Está destinada a los usuarios que no pueden iniciar sesión y a los Datadog Admins que los ayudan.

Para errores de SAML, consulte [Solución de problemas de SAML][2]. Si puede iniciar sesión pero llega a la organización incorrecta, consulte [Cambio entre organizaciones][3].

## Errores comunes {#common-errors}

Busque el error o síntoma que observa en las siguientes secciones y siga los pasos.

### Error «Su cuenta podría estar en una región diferente» {#your-account-may-be-in-a-different-region-error}

Este error aparece cuando la página de inicio de sesión no puede autenticar sus credenciales. Una causa común es iniciar sesión en un sitio de Datadog diferente al que pertenece su cuenta. Cada sitio tiene su propia página de inicio de sesión, y una cuenta en un sitio no funciona en otro.

1. Elija el sitio con el selector de sitios en la página de inicio de sesión, o vaya directamente a la URL de inicio de sesión del sitio. Para obtener la lista completa de sitios, consulte [Introducción a los sitios de Datadog][4].
2. Si el error persiste, o no sabe a qué sitio pertenece su cuenta, utilice el inicio de sesión para todas las regiones:
    1. Seleccione el enlace {{< ui >}}Login (all regions){{< /ui >}} en el mensaje de error, o vaya a la [página de inicio de sesión para todas las regiones][1].
    1. Ingrese su correo electrónico.
    1. Ingrese el código de verificación de ocho dígitos que Datadog le envía por correo electrónico.
    1. Seleccione su organización.

<div class="alert alert-info">El inicio de sesión para todas las regiones no está disponible para US1-FED.</div>

### El código de verificación o el correo electrónico de restablecimiento de contraseña no llega {#the-verification-code-or-password-reset-email-does-not-arrive}

Los filtros de spam o el filtrado de correo electrónico de la empresa pueden bloquear los códigos de verificación y los correos electrónicos de restablecimiento de contraseña. El mensaje también puede llegar a una dirección diferente a la que espera.

- Revise su carpeta de spam o correo no deseado.
- Confirme que ingresó la dirección de correo electrónico utilizada para la cuenta de Datadog.
- Pregunte al equipo de TI de su empresa si el filtrado de correo electrónico bloquea los mensajes de Datadog. Los correos electrónicos con códigos de verificación provienen de `no-reply@dtdg.co`.

Si la organización requiere inicio de sesión único (SSO) o inicio de sesión con Google, el restablecimiento de contraseña no aplica. Consulte <a href="#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in">Una contraseña no funciona en una organización que requiere SSO o inicio de sesión con Google.

### Una contraseña no funciona en una organización que requiere SSO o inicio de sesión con Google {#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in}

Un Datadog Admin puede restringir los métodos de inicio de sesión que permite una organización. Si solo se permite el inicio de sesión único SAML o el inicio de sesión con Google, una contraseña no funciona, incluso si era correcta anteriormente.

- Pregunte a su Datadog Admin o al equipo de TI qué método de inicio de sesión utiliza la organización.
- En la página de inicio de sesión, seleccione {{< ui >}}Using Single Sign-On?{{< /ui >}} para SAML o {{< ui >}}Sign in with Google{{< /ui >}}.
- Los Datadog Admins pueden revisar los métodos permitidos en la página [Login Methods][5] en {{< ui >}}Organization Settings{{< /ui >}}.

Para errores de SAML después de elegir el inicio de sesión único, consulte [Solución de problemas de SAML][2].

### Una invitación ha caducado o la cuenta no está activa {#an-invite-has-expired-or-the-account-is-not-active}

Las invitaciones caducan, y una cuenta que nunca se activó o que fue desactivada no puede iniciar sesión.

- Pídale a un Datadog Admin que envíe una nueva invitación o que confirme que la cuenta está activa.
- Abra el correo electrónico de invitación más reciente y utilice el enlace que contiene.

### No tiene acceso a su dispositivo MFA {#you-do-not-have-access-to-your-mfa-device}

Si no tiene acceso a su aplicación de autenticación, seleccione {{< ui >}}Don't have access to your authenticator?{{< /ui >}} durante el inicio de sesión. Luego puede usar un código de recuperación o solicitar un enlace de recuperación de un solo uso por correo electrónico. Para conocer los pasos, consulte [Recuperación de MFA][7] y [Rescate de MFA][8].

Si ninguna opción funciona, contacte a su Datadog Admin o al [soporte de Datadog](#contact-datadog-support) para recuperar el acceso.

### La página de inicio de sesión falla o sigue redirigiendo en el navegador {#the-login-page-fails-or-keeps-redirecting-in-the-browser}

Las cookies o extensiones del navegador pueden interrumpir el flujo de inicio de sesión, especialmente si cambia entre varios sitios de Datadog u organizaciones.

- Pruebe en una ventana privada o de incógnito.
- Borre las cookies del dominio de su sitio de Datadog (por ejemplo, `datadoghq.com` o `datadoghq.eu`).
- Pruebe con otro navegador.

## Comuníquese con el soporte de Datadog {#contact-datadog-support}

Si ninguno de estos pasos resuelve el problema, [contacte al soporte de Datadog][6]. Incluya una grabación de pantalla del intento de inicio de sesión y las respuestas a estas preguntas:

- ¿Es usted la única persona que no puede iniciar sesión o todos en su organización de Datadog están afectados?
- ¿A qué organización y sitio de Datadog intenta acceder (por ejemplo, US1, US3 o EU1)?
- ¿Cómo inicia sesión: con contraseña, con Google o mediante el inicio de sesión único con SAML? Si es SAML, ¿qué proveedor de identidad (IdP) utiliza?
- ¿Cuál es el mensaje de error exacto?

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /es/account_management/saml/troubleshooting/
[3]: /es/account_management/org_switching/
[4]: /es/getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /es/help/
[7]: /es/account_management/multi-factor_authentication/#mfa-recovery
[8]: /es/account_management/multi-factor_authentication/#mfa-rescue