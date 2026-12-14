---
algolia:
  tags:
  - cspm
aliases:
- /es/security_platform/cspm/
- /es/security/cspm/#glossary
- /es/security/cspm/
- /es/security/misconfigurations/
title: Configuraciones erróneas de Cloud Security
---
Cloud Security Misconfigurations facilita evaluar y visualizar la postura de seguridad actual e histórica de sus recursos en la nube, automatizar la recopilación de evidencia de auditoría y remediar las configuraciones incorrectas que dejan a su organización vulnerable a ataques. Al detectar continuamente las debilidades de seguridad resultantes de configuraciones incorrectas, los equipos pueden mitigar los riesgos mientras garantizan el cumplimiento de los estándares de la industria.

## Detecte configuraciones incorrectas en sus recursos en la nube {#detect-misconfigurations-across-your-cloud-resources}

Fortalezca su postura de seguridad y logre un cumplimiento continuo detectando, priorizando y remediando configuraciones incorrectas en todos sus recursos en la nube utilizando las [reglas de cumplimiento listas para usar](#maintain-compliance-with-industry-frameworks-and-benchmarks) de Datadog.

Vea una descripción general de su postura de seguridad en la [página Overview][1]. Examine los detalles de las configuraciones incorrectas y analice las configuraciones históricas en la [página Misconfigurations Findings][2].

Cloud Security Misconfigurations evalúa los recursos en incrementos de entre 15 minutos y 4 horas (según el tipo). Datadog genera nuevas configuraciones incorrectas tan pronto como se completa un escaneo y almacena un historial completo de todas las configuraciones incorrectas durante los últimos 15 meses para que estén disponibles en caso de una investigación o auditoría.

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Página Misconfigurations Findings de Cloud Security Misconfigurations" width="100%">}}

## Mantenga el cumplimiento con marcos y puntos de referencia de la industria {#maintain-compliance-with-industry-frameworks-and-benchmarks}

Cloud Security Misconfigurations incluye más de 1,000 reglas de cumplimiento listas para usar que son mantenidas por un equipo de expertos en seguridad. Las reglas se asignan a controles y requisitos dentro de estándares de cumplimiento y puntos de referencia de la industria, como los marcos de cumplimiento PCI y SOC2.

[Vea informes de cumplimiento][3] para observar qué tan bien se desempeña frente a cada control en un marco de cumplimiento. Los informes incluyen detalles como los recursos con la mayor cantidad de verificaciones de configuraciones incorrectas fallidas, un desglose completo del número de recursos con verificaciones aprobadas o fallidas y las tres principales fallas de reglas de alta gravedad.

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="Marcos de cumplimiento de Cloud Security Misconfigurations" width="100%">}}

## Administre reglas de detección listas para usar y personalizadas {#manage-out-of-the-box-and-custom-detection-rules}

Las [reglas de detección listas para usar][4] muestran los riesgos más importantes para que pueda tomar medidas inmediatas para corregirlos. Datadog desarrolla continuamente nuevas reglas predeterminadas, las cuales se importan automáticamente a su cuenta. [Personalice las reglas][5] definiendo cómo cada regla escanea su entorno, [cree reglas personalizadas][6] y [configure notificaciones en tiempo real para las verificaciones de configuraciones incorrectas fallidas](#set-up-real-time-notifications).

{{< img src="security/cspm/detection_rules.png" alt="Reglas de detección de Cloud Security Misconfigurations" width="100%">}}

## Configure Notifications en tiempo real {#set-up-real-time-notifications}

[Envíe Notifications en tiempo real][7] cuando se detecte una nueva configuración incorrecta en su entorno, para que sus equipos puedan tomar medidas para mitigar el riesgo. Las Notifications se pueden enviar a [Slack, correo electrónico, PagerDuty, webhooks y más][8].

Utilice variables de plantilla y Markdown para [personalizar los mensajes de notificación][9]. Edite, deshabilite y elimine las reglas de notificación existentes, o cree nuevas reglas y defina una lógica personalizada para determinar cuándo se activa una notificación según la gravedad y el tipo de regla.

## Revise y corrija las configuraciones incorrectas {#review-and-remediate-misconfigurations}

Investigue los detalles en la [página Misconfigurations Findings][10], donde puede ver información detallada sobre un recurso, como su configuración, las reglas de cumplimiento que se le aplican y las etiquetas que indican quién es su propietario y dónde se encuentra dentro de su entorno. Si una configuración incorrecta no se ajusta a su caso de uso empresarial o representa un riesgo aceptado, puede [silenciar la configuración incorrecta][13] por tiempo indefinido.

Para corregir una configuración incorrecta, puede:
- [Cree un ticket][15] y asígnelo a un equipo
- Utilice [Workflow Automation][14] para crear flujos de trabajo automatizados de corrección (con o sin intervención humana)
- Para recursos de Terraform compatibles:
  - Localice el archivo y la línea en la que se encuentra la configuración incorrecta e identifique a los propietarios del código
  - Genere una solicitud de extracción en GitHub con cambios de código que corrijan la configuración incorrecta subyacente

## Comience {#get-started}

{{< learning-center-callout header="Pruebe el curso \"Detect, Prioritize, and Remediate Cloud Security Risks with Datadog Cloud Security\" en el Learning Center" btn_title="Inscríbase ahora" btn_url="https://learn.datadoghq.com/courses/csm-misconfigurations">}}
  El Centro de aprendizaje de Datadog está lleno de cursos prácticos para ayudarle a aprender sobre este tema. Inscríbase sin costo para aprender a proteger sus entornos en la nube frente a configuraciones incorrectas con Cloud Security.
{{< /learning-center-callout >}}

{{< whatsnext >}}
  {{< nextlink href="/security/cloud_security_management/setup">}}Complete la instalación y configuración{{< /nextlink >}}
  {{< nextlink href="/getting_started/security/cloud_security_management">}}Introducción a Cloud Security{{< /nextlink >}}
  {{< nextlink href="/account_management/rbac/permissions/#cloud-security-platform">}}Permisos de rol de Datadog para Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-cloud">}}Reglas de detección en la nube listas para usar para Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-infra">}}Reglas de detección de infraestructura listas para usar para Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/cloud_security_management/misconfigurations/findings">}} Obtenga más información sobre las configuraciones incorrectas{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-azure-with-datadog/">}} Supervise la postura de seguridad y cumplimiento de su entorno de Azure{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-gcp-with-datadog/">}} Mejore la postura de cumplimiento y seguridad de su entorno de Google Cloud{{< /nextlink >}}
{{< /whatsnext >}}

[1]: https://app.datadoghq.com/security/csm
[2]: https://app.datadoghq.com/security/compliance
[3]: /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[4]: /es/security/default_rules/#cat-posture-management-cloud
[5]: /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks#view-your-compliance-posture
[6]: /es/security/cloud_security_management/misconfigurations/custom_rules
[7]: /es/security/notifications/
[8]: /es/security/notifications/#notification-channels
[9]: /es/security/notifications/#detection-rule-notifications
[10]: /es/security/cloud_security_management/misconfigurations/findings
[13]: /es/security/cloud_security_management/review_remediate/mute_issues
[14]: /es/security/cloud_security_management/review_remediate/workflows/
[15]: /es/security/ticketing_integrations