---
algolia:
  tags:
  - csm
  - cloud security management
  - inbox
aliases:
- /es/security_platform/cloud_security_management/
cascade:
  algolia:
    subcategory: Cloud Security
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: Documentación
  text: Comience a rastrear las configuraciones incorrectas con Cloud Security Misconfigurations
- link: /security/research_feed
  tag: Documentación
  text: Security Research Feed
- link: https://www.datadoghq.com/blog/cyber-attack-simulation-with-stratus-red-team/
  tag: Blog
  text: Mejore la detección de amenazas en AWS con Stratus Red Team
- link: https://www.datadoghq.com/blog/kubernetes-security-best-practices/
  tag: Blog
  text: Mejores prácticas para asegurar aplicaciones de Kubernetes
- link: https://www.datadoghq.com/blog/workload-security-evaluator/
  tag: Blog
  text: Ejecute pruebas de detección de Atomic Red Team en entornos de contenedores
    con Workload Security Evaluator de Datadog
- link: https://www.datadoghq.com/blog/security-labs-ruleset-launch/
  tag: Blog
  text: Solucione riesgos comunes de seguridad en la nube con el conjunto de reglas
    de Datadog Security Labs
- link: https://www.datadoghq.com/blog/securing-cloud-native-applications/
  tag: Blog
  text: Mejores prácticas para la seguridad de aplicaciones en entornos nativos de
    la nube
- link: https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/
  tag: Blog
  text: Construya una cobertura de seguridad suficiente para su entorno en la nube
- link: https://www.datadoghq.com/blog/cloud-security-study-learnings-2024/
  tag: Blog
  text: Aprendizajes clave del estudio State of Cloud Security 2024
- link: https://www.datadoghq.com/blog/security-inbox-prioritization/
  tag: Blog
  text: Cómo prioriza los riesgos de seguridad Datadog Security Inbox
- link: https://www.datadoghq.com/blog/datadog-detection-as-code/
  tag: Blog
  text: Cómo usamos Datadog para la detección como código
- link: https://www.datadoghq.com/blog/shared-responsibility-model/
  tag: Blog
  text: 'Simplificación del modelo de responsabilidad compartida: cómo cumplir con
    sus obligaciones de seguridad en la nube'
- link: https://www.datadoghq.com/blog/detect-bedrock-misconfigurations-cloud-security
  tag: Blog
  text: Detecte configuraciones incorrectas de Amazon Bedrock con Datadog Cloud Security
- link: https://www.datadoghq.com/blog/security-graph-attack-paths
  tag: Blog
  text: Rastree las rutas de exposición entre recursos con Datadog Cloud Security
- link: https://www.datadoghq.com/blog/datadog-cloud-security-compliance
  tag: Blog
  text: Escale el cumplimiento en marcos globales con Datadog Cloud Security
- link: https://www.datadoghq.com/blog/ec2-ami-risks
  tag: Blog
  text: 'Seguridad de AWS AMI: cómo las AMI mal configuradas y públicas expanden su
    superficie de ataque en la nube'
- link: https://www.datadoghq.com/blog/cloud-security-oci
  tag: Blog
  text: Proteja sus recursos de OCI con Datadog Cloud Security
- link: https://www.datadoghq.com/blog/how-we-replaced-our-host-vulnerability-scanner-with-the-datadog-agent/
  tag: Blog
  text: Cómo reemplazamos nuestro escáner de vulnerabilidades de servidores con el
    Datadog Agent
title: Cloud Security
---
{{< learning-center-callout header="Únase a una sesión de seminario web de habilitación" hide_image="true" btn_title="Registrarse" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Security">}}
  Aprenda cómo Datadog Cloud SIEM y Cloud Security mejoran la detección e investigación de amenazas de su organización para entornos dinámicos a escala de nube. 
{{< /learning-center-callout >}}

Datadog Cloud Security le ayuda a evaluar la configuración de la nube, el riesgo de identidad y las vulnerabilidades en toda su infraestructura en la nube.

Los equipos de Security y DevOps pueden actuar sobre el contexto compartido de los datos de observabilidad y seguridad para priorizar y remediar problemas rápidamente.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">El escaneo Agentless no está disponible en el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Cloud Security incluye las siguientes capacidades:

- [{{< ui >}}Misconfigurations{{< /ui >}}][2]: Realiza un seguimiento de la higiene de seguridad y la postura de cumplimiento de su entorno de producción, automatiza la recopilación de evidencia de auditoría y le permite remediar configuraciones incorrectas que dejan a su organización vulnerable a ataques.
- [{{< ui >}}Identity Risks{{< /ui >}}][8]: Proporciona visibilidad detallada de los riesgos de AWS IAM, Azure y GCP de su organización, y le permite detectar y resolver riesgos de identidad de forma continua.
- [{{< ui >}}Vulnerabilities{{< /ui >}}][9]: Detecte, priorice y remedie de forma continua las vulnerabilidades explotables en sus imágenes de contenedor, imágenes de servidor y servidores que se ejecutan en su infraestructura.

Para la detección de amenazas en tiempo real en workloads en ejecución, utilice [Workload Protection][1].

## Cómo recopila Datadog los datos de Cloud Security {#how-datadog-collects-cloud-security-data}

Datadog utiliza tres métodos para recopilar datos de Cloud Security. Puede combinarlos para cubrir diferentes activos y resultados de seguridad:

- **[Unified Datadog Agent][24]**: las implementaciones de Host Agent, Cluster Agent y serverless Agent recopilan contexto del servidor y de runtime.
- **Agentless**: las [integraciones en la nube][25] evalúan la configuración y las identidades de la nube. [Agentless Scanning][26] encuentra vulnerabilidades en recursos compatibles de AWS, Azure y GCP sin necesidad de un Agent en cada recurso.
- **Integraciones de registry, repository y CI/CD**: escanee imágenes de contenedor en [registries compatibles][30] o [canalizaciones de CI/CD][27], y utilice [integraciones de código fuente][28] para conectar los hallazgos con el código fuente.

Consulte [Cobertura de Cloud Security y métodos de recopilación de datos][29] para comparar la cobertura por capacidad y método de recopilación de datos.

Cloud Security también incluye acceso a las funciones de Datadog Security, que incluyen:
- [Detection Rules][18]
- [Notifications][6]
- [Automation Pipelines][19]
- [Security Inbox][14]
- [Audit Trail][20]
- [Security Research Feed][16]

{{< img src="security/csm/csm_overview_5.png" alt="Resumen de Cloud Security en Datadog" width="100%">}}

{{< partial name="security-platform/CSW-billing-note.html" >}}

## Realice un seguimiento del estado de su organización {#track-your-organizations-health}

### Administre los dashboards de la página de inicio {#manage-homepage-dashboards}

Puede personalizar los dashboards a los que puede acceder directamente desde la página de inicio de Cloud Security, lo que incluye configurar un dashboard como su opción predeterminada para visualizar la página de inicio. Utilice los dashboards para priorizar los esfuerzos de remediación, programar informes, colocar datos de seguridad junto a datos de observabilidad y costos, e integrar aplicaciones y flujos de trabajo que puede iniciar directamente desde su vista de informes. 

En la [página de inicio de Cloud Security][4], en la sección {{< ui >}}Dashboards{{< /ui >}}, puede ir directamente a los dashboards de riesgos de identidad, configuraciones incorrectas o vulnerabilidades. También puede agregar dashboards existentes o crear uno para mantenerlo en la barra lateral de su página principal de Cloud Security para un acceso conveniente.

Además, puede hacer clic en el icono {{< ui >}}More Options{{< /ui >}} {{< img src="icons/kebab.png" inline="true" style="height:1em" >}} para administrar sus dashboards anclados, incluyendo establecer uno como su vista predeterminada en la página de inicio de Cloud Security. Haga clic en {{< ui >}}Cloud Security{{< /ui >}} en la barra de navegación de Datadog o en {{< ui >}}Summary{{< /ui >}} en la barra de navegación de Cloud Security para ir directamente a su dashboard anclado.

Para obtener más información, consulte [Dashboards][23].

### Rastree su puntuación de postura de seguridad {#track-your-security-posture-score}

Disponible para [Cloud Security Misconfigurations][2], la [puntuación de postura de seguridad][5] le ayuda a rastrear la salud general de su organización. La puntuación representa el porcentaje de su entorno que satisface todas sus reglas de cumplimiento de infraestructura y nube listas para usar activas.

Mejore la puntuación de su organización remediando las configuraciones incorrectas, ya sea resolviendo el problema subyacente o silenciando la configuración incorrecta.

{{< img src="security/csm/health_scores.png" alt="La puntuación de postura en la página de descripción general de Cloud Security rastrea la salud general de su organización" width="100%">}}

## Explore y remedie problemas {#explore-and-remediate-issues}

Para obtener una descripción general de sus hallazgos de seguridad, ordenados por importancia, en Cloud Security, Code Security, App and API Protection y Workload Protection, utilice [Security Inbox][14].

Para obtener más detalles, utilice [Findings][7] para revisar y remediar los hallazgos de seguridad de su organización relacionados con configuraciones incorrectas, vulnerabilidades y riesgos de identidad. Visualice la información detallada sobre un hallazgo, incluidas las pautas y los pasos de remediación. [Send real-time notifications][6] cuando se detecte una amenaza en su entorno y utilice etiquetas para identificar al propietario de un recurso afectado.

{{< img src="security/csm/findings_page_2.png" alt="Página de hallazgos de Cloud Security" width="100%">}}

## Investigue recursos {#investigate-resources}

- Utilice el [Security Graph][17] para investigar los hallazgos de rutas de ataque compatibles. Abra el **Context Graph** de un hallazgo para visualizar los recursos y las relaciones involucradas en el riesgo detectado.
  {{< img src="security/csm/security_graph.png" alt="Security Graph que muestra un ejemplo de instancia de EC2" width="100%">}}
- Utilice el [Resource Catalog][12] para visualizar las configuraciones incorrectas y amenazas específicas que se han reportado en los servidores y recursos de sus entornos. Para obtener más información, consulte la documentación del [Resource Catalog][13].
  {{< site-region region="gov,gov2" >}}
  <div class="alert alert-danger">Resource Catalog no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
  {{< /site-region >}}
  {{< img src="infrastructure/resource_catalog/resource_catalog_infra_3.png" alt="Vista de mapa de Resource Catalog que muestra los servidores y recursos en la nube agrupados por categoría y configuraciones incorrectas." style="width:100%;" >}}
- Utilice el [Cloudcraft Security Map][21] para visualizar sus recursos y cualquier configuraciones incorrectas, vulnerabilidades, riesgos de identidad o dato confidencial asociado a ellos. Para obtener más información sobre estas capas de superposición, consulte la documentación de la [Cloudcraft overlay][22].

## Programar informes de seguridad {#schedule-security-reports}

Para recibir un resumen recurrente de la actividad de Cloud Security, [programe un informe][11] en un panel de Cloud Security. Usted elige el contenido, la frecuencia y los destinatarios de cada informe. Para reemplazar el Weekly Security Digest, que está en desuso, consulte [Migrar del Weekly Security Digest a Scheduled Reports][31].

## Conozca las amenazas y vulnerabilidades emergentes {#learn-about-emerging-threats-and-vulnerabilities}

Utilice el [Security Research Feed][15] para mantenerse al día con los últimos desarrollos de seguridad, con contenido gestionado por los equipos de Investigación de seguridad e Ingeniería de detección de Datadog. Para obtener más información, consulte la documentación del [Security Research Feed][16].

## Próximos pasos {#next-steps}

Para comenzar con Cloud Security, navegue a la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] en Datadog, que contiene pasos detallados sobre cómo configurar Cloud Security. Para obtener más información, consulte [Setting Up Cloud Security][10].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/workload_protection/
[2]: /es/security/cloud_security_management/misconfigurations/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://app.datadoghq.com/security/csm
[5]: /es/glossary/#posture-score
[6]: /es/security/notifications/
[7]: https://app.datadoghq.com/security/compliance
[8]: /es/security/cloud_security_management/identity_risks/
[9]: /es/security/cloud_security_management/vulnerabilities/
[10]: /es/security/cloud_security_management/setup/
[11]: /es/dashboards/sharing/scheduled_reports/
[12]: https://app.datadoghq.com/infrastructure/catalog
[13]: /es/infrastructure/resource_catalog
[14]: /es/security/security_inbox
[15]: https://app.datadoghq.com/security/feed
[16]: /es/security/research_feed
[17]: /es/security/cloud_security_management/security_graph
[18]: /es/security/detection_rules/
[19]: /es/security/automation_pipelines/
[20]: /es/security/audit_trail/
[21]: https://app.datadoghq.com/security/map
[22]: /es/datadog_cloudcraft/overlays/#security
[23]: /es/dashboards/
[24]: /es/security/cloud_security_management/setup/agent/
[25]: /es/security/cloud_security_management/setup/cloud_integrations/
[26]: /es/security/cloud_security_management/setup/agentless_scanning/
[27]: /es/security/cloud_security_management/setup/ci_cd/
[28]: /es/security/cloud_security_management/code_locations/
[29]: /es/security/cloud_security_management/setup/coverage_data_collection_methods/
[30]: /es/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[31]: /es/security/guide/weekly_digest_to_scheduled_reports/