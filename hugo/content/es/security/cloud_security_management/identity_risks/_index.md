---
aliases:
- /es/security/identity_risks/
further_reading:
- link: /security/cloud_security_management/
  tag: Documentación
  text: Más información sobre Cloud Security
- link: /security/cloud_security_management/setup
  tag: Documentación
  text: Configuración de Cloud Security
- link: https://www.datadoghq.com/blog/datadog-ciem/
  tag: Blog
  text: Encuentre y corrija riesgos de identidad con Datadog CIEM
- link: /integrations/jira/
  tag: Documentación
  text: Obtenga más información sobre la integración con Jira
- link: /actions/workflows/
  tag: Documentación
  text: Obtenga más información sobre Workflow Automation
- link: https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/
  tag: Blog
  text: Identifique y corrija brechas de permisos en AWS con Datadog CIEM y AWS IAM
    Access Analyzer
- link: https://www.datadoghq.com/blog/detect-cross-account-risks-aws/
  tag: Blog
  text: Detecte riesgos de acceso entre cuentas en AWS con Datadog
title: Riesgos de identidad de Cloud Security
---
Cloud Security Identity Risks es un producto de Cloud Infrastructure Entitlement Management (CIEM) que le ayuda a mitigar los riesgos asociados con los permisos en sus entornos de nube. Analiza continuamente su infraestructura en la nube y encuentra problemas como privilegios administrativos persistentes, escaladas de privilegios, brechas de permisos, amplios radios de impacto y acceso entre cuentas. También le permite resolver de forma proactiva los riesgos de identidad de manera continua para ayudar a proteger su infraestructura en la nube contra ataques basados en IAM. Para acelerar la corrección, sugiere [políticas reducidas](#remediate-identity-risks), correcciones basadas en [Workflow Automation][3] y enlaces directos a las consolas de la nube.

<div class="alert alert-info">Cloud Security Identity Risks está disponible para AWS, Azure y GCP.</div>

Identity Risks utiliza [integraciones en la nube][5] para recopilar datos de identidad y permisos de la nube. No utiliza Agentless Scanning ni el Unified Datadog Agent. Consulte [Cobertura de Cloud Security y métodos de recopilación de datos][6] para comparar los métodos de recopilación de datos.

## Revise los riesgos de identidad {#review-identity-risks}

Las detecciones de Cloud Security Identity Risk incluyen usuarios, roles, grupos, políticas, instancias de EC2 y funciones de Lambda. Revise los riesgos de identidad activos de su organización en la [página de hallazgos de Identity Risks][1].
- Utilice la barra de búsqueda de consultas o el panel de facetas para filtrar tipos específicos de riesgos de identidad. 
- Junto a {{< ui >}}Group by{{< /ui >}}, agrupe los riesgos de identidad por {{< ui >}}Identity Risks{{< /ui >}}, {{< ui >}}Resources{{< /ui >}} o {{< ui >}}Teams{{< /ui >}} (o {{< ui >}}None{{< /ui >}} para ver los riesgos de identidad individualmente), de modo que pueda priorizar sus esfuerzos de corrección en consecuencia.
- Coloque el cursor sobre {{< ui >}}Views{{< /ui >}}, luego seleccione una vista existente para aplicarla, o haga clic en {{< ui >}}Save as new view{{< /ui >}} para volver a usar su configuración del explorador en el futuro.
- Seleccione un riesgo de identidad para ver hasta cinco recursos afectados, o haga clic en {{< ui >}}View All{{< /ui >}} para verlos todos. Seleccione un recurso para ver detalles adicionales en un panel lateral.

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Página de hallazgos de riesgos de identidad de Cloud Security" width="100%">}}

## Corrija los riesgos de identidad {#remediate-identity-risks}

Para obtener información detallada y ayuda sobre la corrección, haga clic en la pestaña {{< ui >}}Remediation{{< /ui >}}. En el siguiente ejemplo, la pestaña {{< ui >}}Remediation{{< /ui >}} muestra el uso de los permisos aprovisionados.

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="La pestaña Remediation en el panel lateral de riesgos de identidad muestra el uso de los permisos aprovisionados" width="100%">}}

- Para corregir el riesgo de identidad, puede:
  - Haga clic en {{< ui >}}Fix in \<cloud provider\>{{< /ui >}} para actualizar el recurso directamente en la consola de su proveedor de nube.
  - Use [Workflow Automation][3] para crear flujos de trabajo automatizados para riesgos de identidad (con o sin intervención humana).
  - Para recursos de Terraform compatibles:
    - Localice el archivo y la línea en la que se encuentra el riesgo de identidad e identifique a los propietarios del código.
    - Genere una solicitud de extracción en GitHub con cambios de código que corrijan la configuración incorrecta subyacente.
- Para crear un ticket de Jira y asignarlo a un equipo, haga clic en {{< ui >}}Add Jira issue{{< /ui >}}. Consulte [Integrations de tickets][2] para obtener más información.
- Para ver una política reducida sugerida basada en el uso real, haga clic en {{< ui >}}View Suggested Policy{{< /ui >}}. Luego, puede hacer clic en {{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}} para aplicar los cambios sugeridos:

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="Revise las sugerencias para reducir una política en el cuadro de diálogo Suggested downsized policy" width="100%">}}

## Obtenga visibilidad del acceso a recursos en riesgo {#gain-visibility-into-at-risk-resource-access}

En Misconfigurations, Identity Risks y Security Inbox, puede hacer clic en la pestaña {{< ui >}}Access Insights{{< /ui >}} para ver:
- A qué entidades puede acceder el recurso en todas sus cuentas
- Qué principales pueden acceder directa o indirectamente al recurso

Este ejemplo muestra todas las identidades a las que puede acceder este usuario de AWS IAM:

{{< img src="security/csm/access_insights_3.png" alt="El panel Access Insights, que muestra una lista de usuarios de AWS IAM con grandes brechas de permisos" width="100%">}}

En la sección {{< ui >}}What can this resource access?{{< /ui >}}, puede:
- Ver la cuenta asociada con cada entidad y los detalles sobre el tipo de acceso
- Buscar entidades o filtrarlas por tipo de entidad o cuenta
- Ver una lista de políticas excluidas
- Use las pestañas {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} y {{< ui >}}Indirect Access{{< /ui >}} para filtrar qué entidades se muestran en la tabla
- Haga clic en el menú desplegable {{< ui >}}Actions{{< /ui >}} junto a una entidad para verla en Resource Catalog o actualizar su configuración en la consola de AWS IAM

En la sección {{< ui >}}Who can access this resource?{{< /ui >}}, puede:
- Ver los riesgos asociados con cada principal en la columna {{< ui >}}Risks{{< /ui >}}, así como el tipo de {{< ui >}}Path{{< /ui >}} (directo o indirecto) que el principal puede realizar para acceder al recurso
- Filtrar principales por nombre, tipo, accesibilidad pública o acceso administrativo
- Use las pestañas {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} y {{< ui >}}Indirect Access{{< /ui >}} para filtrar qué principales se muestran en la tabla
- Haga clic en el menú desplegable {{< ui >}}Actions{{< /ui >}} junto a un principal para verlo en Resource Catalog o actualizar su configuración en la consola de AWS IAM


## Integración con AWS IAM Access Analyzer {#aws-iam-access-analyzer-integration}

Datadog CIEM se integra con [AWS IAM Access Analyzer][4], utilizando los hallazgos de acceso no utilizado de Access Analyzer para recomendar políticas reducidas y enriquecer las detecciones de brechas de permisos.

También puede usar esta integración para extender el marco de tiempo más allá de las detecciones de brechas de permisos habituales de Datadog, que cubren 90 días. Puede configurar Access Analyzer para analizar un período más largo (por ejemplo, 180 o 360 días) y ver los hallazgos de esos períodos más largos en Identity Risks.

<div class="alert alert-info">
Si está habilitando AWS IAM Access Analyzer por primera vez:
  <ul>
    <li>Existe un costo adicional de AWS asociado con su uso.</li>
    <li>Pueden pasar hasta dos horas antes de que los resultados del análisis de AWS IAM Access Analyzer estén disponibles en Datadog.</li>
  </ul>
</div>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /es/security/ticketing_integrations/?tab=jira
[3]: /es/security/cloud_security_management/review_remediate/workflows/
[4]: /es/integrations/iam-access-analyzer/
[5]: /es/security/cloud_security_management/setup/cloud_integrations/
[6]: /es/security/cloud_security_management/setup/coverage_data_collection_methods/