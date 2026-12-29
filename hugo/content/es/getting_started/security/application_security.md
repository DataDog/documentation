---
aliases:
- /es/security/security_monitoring/getting_started/
- /es/getting_started/application_security
description: Configure Datadog App and API Protection para proteger aplicaciones web
  y API. Habilite la detección de amenazas, la seguridad del código y el escaneo de
  vulnerabilidades para producción.
further_reading:
- link: /security/application_security/terms
  tag: Documentación
  text: Términos y conceptos de App and API Protection
- link: /security/application_security/how-it-works
  tag: Documentación
  text: Cómo funciona App and API Protection
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Únase a una sesión interactiva para elevar su seguridad y detección de amenazas
- link: https://securitylabs.datadoghq.com/
  tag: Security Labs
  text: Investigación, informes, consejos y videos de seguridad de Datadog
- link: https://learn.datadoghq.com/courses/app-protection-block-attacks
  tag: Centro de aprendizaje
  text: Bloquee ataques a aplicaciones con Application & API Protection
site_support_id: application_security_override
title: Introducción a App and API Protection
---
## Descripción general {#overview}

Datadog App and API Protection (AAP) ayuda a proteger sus aplicaciones web y API en producción.
- Con la detección de amenazas, Datadog proporciona protección en tiempo real contra ataques y atacantes que tienen como objetivo vulnerabilidades a nivel de código.
- Con [Code Security][28], Datadog detecta vulnerabilidades en el código y las bibliotecas de sus repositorios y sus servicios en ejecución, proporcionando visibilidad integral desde el desarrollo hasta la producción.

Esta guía le explica las mejores prácticas para que su equipo comience a utilizar AAP.

## Identifique los servicios que tienen riesgos de seguridad {#identify-services-that-have-security-risk}

**Identifique los servicios vulnerables o expuestos a ataques** que se beneficiarían de AAP. En la [página {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Security{{< /ui >}},][1] consulte y seleccione los servicios que desea habilitar.

{{< img src="getting_started/appsec/ASM_activation_service_selection_v2.png" alt="Vista de la página AAP Services, que muestra Vulnerabilities y está ordenada por la columna Suspicious requests." style="width:100%;" >}}

Estos hallazgos de seguridad se detectan a partir de los datos reportados por APM. Los hallazgos ayudan a priorizar sus esfuerzos de seguridad. AAP identifica, prioriza y ayuda a remediar todos los riesgos de seguridad en sus servicios.

**Nota**: Si no se reportan vulnerabilidades o solicitudes sospechosas, asegúrese de que sus servicios estén utilizando una versión reciente del SDK de Datadog. Desde [Security Catalog][2], abra el panel lateral de cualquier servicio y observe su {{< ui >}}Tracing Configuration{{< /ui >}}.

{{< img src="getting_started/appsec/ASM_Tracing_Configuration.png" alt="Vista de la página APM Catalog con la pestaña Tracer Configuration. Se destacan las versiones del Datadog Agent y del Datadog SDK que utilizan sus servicios." style="width:100%;" >}}


## Habilite AAP {#enable-aap}

### Habilite AAP con instrucciones en la aplicación {#enable-aap-with-in-app-instructions}
- Para habilitar App and API Protection en la aplicación, navegue a [{{< ui >}}App and API Protection{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29].
- Para habilitar Code Security en la aplicación, navegue a [{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29].


<!-- On the [AAP landing page,][18] follow the instructions to get started. This includes:
- Guided selection of services that would benefit from AAP.
- Configuring your Datadog SDKs with an environment variable.
- Restarting your services. </br>

1. Haga clic en **Get Started with AAP**.
2. Seleccione **Get Started** para detectar vulnerabilidades en bibliotecas de código abierto (Software Composition Analysis), encontrar y corregir vulnerabilidades a nivel de código (Runtime Code Analysis) y encontrar y habilitar la detección de amenazas en sus servicios (App and API Protection).
3. Siga las instrucciones para comenzar con AAP.

   {{< img src="getting_started/appsec/asm_sca_setup.png" alt="Página de configuración de Software Composition Analysis." style="width:100%;" >}} -->


### Habilite AAP con Remote Configuration {#enable-aap-with-remote-configuration}
#### Requisitos previos: {#prerequisites}
- Versiones 7.42.0 o posteriores de Datadog Agent instaladas en sus hosts o contenedores.
- Las versiones de Datadog Tracer son [compatibles con Remote Configuration][17].

#### Configure Remote Configuration (si aún no está habilitada) {#setup-remote-configuration-if-not-enabled-already}
  Siga los pasos para habilitar [Remote Configuration][17] en su interfaz de usuario de Datadog. Esto incluye:
  1. Active la capacidad de Remote Config para su organización.
  2. Agregue la capacidad de Remote Configuration a una clave de API existente o cree una nueva.
  3. Actualice la configuración de su Datadog Agent para usar la clave de API con la capacidad de Remote Configuration.

  Consulte [Configuración de Remote Configuration][15] para obtener más información.

### Probar AAP {#test-aap}
Una vez habilitado, AAP identifica inmediatamente las vulnerabilidades de la aplicación y detecta ataques y atacantes dirigidos a sus servicios.

1. **Validar vulnerabilidades**: Vaya a la [{{< ui >}}Vulnerabilities{{< /ui >}} pestaña][14], clasifique y remedie sus vulnerabilidades.
2. **Validar ataques**: Envíe patrones de ataque para activar una regla de detección de prueba. Desde su terminal, ejecute el siguiente script:

  {{< code-block lang="sh" >}}
  for ((i=1;i<=250;i++)); do
  # Target existing service's routes
  curl https://your-application-url/<EXISTING ROUTE> -A
  'dd-test-scanner-log';
  # Target non existing service's routes
  curl https://your-application-url/<NON-EXISTING ROUTE> -A
  'dd-test-scanner-log';
  done{{< /code-block >}}

3. Vaya a [Security Signals Explorer][6] para ver la señal que se genera después de unos segundos.

## Deshabilitar AAP {#disable-aap}

Para obtener información sobre cómo deshabilitar AAP o sus funciones relacionadas, consulte lo siguiente:

- [Deshabilitar la gestión y protección contra amenazas][24]
- [Deshabilitar Code Security (SAST, SCA o IAST)][27]

## Informes y notificaciones {#reports-and-notifications}

{{% sec-hipaa-limits %}}

1. Configure [reglas de notificación][23] para recibir alertas mediante Slack, Jira, correo electrónico y más.
2. [Programe informes][22] en los paneles de App and API Protection para recibir un resumen recurrente de sus amenazas de seguridad más importantes. Para reemplazar el Weekly Security Digest obsoleto, consulte [Migrar de Weekly Security Digest a Scheduled Reports][31].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services?&lens=Security
[2]: https://app.datadoghq.com/services?hostGroup=%2A&lens=Security
[3]: /es/security/application_security/threats/library_configuration/#configuring-a-client-ip-header
[4]: /es/security/application_security/how-it-works/
[5]: /es/security/application_security/how-it-works/add-user-info/
[6]: https://app.datadoghq.com/security/appsec/signals?query=%40workflow.rule.type%3A%22Application%20Security%22&column=time&order=desc&view=signal&viz=stream&start=1674824351640&end=1675429151640&paused=false
[7]: https://app.datadoghq.com/security/appsec
[8]: https://app.datadoghq.com/security/appsec/traces
[9]: /es/security/application_security/threats/library_configuration/#exclude-specific-parameters-from-triggering-detections
[10]: https://app.datadoghq.com/security/appsec/reports-configuration
[11]: https://app.datadoghq.com/security/configuration/notification-rules
[12]: /es/security/notifications/rules/
[13]: /es/security/application_security/risk_management
[14]: https://app.datadoghq.com/security/appsec/vm?&group=vulnerability
[15]: /es/tracing/guide/remote_config
[17]: https://app.datadoghq.com/organization-settings/remote-config
[18]: https://app.datadoghq.com/security/appsec/landing
[20]: /es/getting_started/application_security/#setup-asm
[22]: /es/dashboards/sharing/scheduled_reports/
[23]: https://app.datadoghq.com/security/configuration/notification-rules
[24]: /es/security/application_security/troubleshooting/#disabling-threat-management-and-protection
[25]: /es/security/application_security/troubleshooting/#disabling-software-composition-analysis
[26]: /es/security/application_security/troubleshooting/#disabling-code-security
[27]: /es/security/code_security/troubleshooting/
[28]: /es/security/code_security
[29]: https://app.datadoghq.com/security/configuration/asm/setup
[30]: https://app.datadoghq.com/security/configuration/code-security/setup
[31]: /es/security/guide/weekly_digest_to_scheduled_reports/