---
aliases:
- /es/security/cloud_security_management/setup/csm_enterprise/cloud_accounts
- /es/security/cloud_security_management/setup/csm_pro/cloud_accounts
- /es/security/cloud_security_management/setup/cloud_accounts
title: Implementación de Cloud Security mediante Cloud Integrations
---
Las integraciones en la nube son un método de recopilación Agentless para [Misconfigurations][cloud-misconfigurations] y [Identity Risks][cloud-identity-risks]. Misconfigurations es compatible con AWS, Azure, Google Cloud y OCI. Identity Risks es compatible con AWS, Azure y Google Cloud.

Las integraciones en la nube no proporcionan escaneo de vulnerabilidades. Para obtener cobertura de vulnerabilidades en AWS, Azure y Google Cloud, consulte [Agentless Scanning][agentless-vulnerabilities]. Para obtener más información, consulte [Cobertura de Cloud Security y métodos de recopilación de datos][cloud-coverage].

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure (OCI) no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Habilite Posture Management {#enable-posture-management}

Para habilitar Posture Management en sus cuentas en la nube, primero debe configurar la integración y luego habilitar Cloud Security para cada cuenta de AWS, Azure, Google Cloud Platform u Oracle Cloud Infrastructure.

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< tabs >}}
{{% tab "AWS" %}}

### Configure la integración de Datadog AWS {#set-up-the-datadog-aws-integration}

Si aún no lo ha hecho, configure la [integración de Amazon Web Services][1]. También debe [habilitar la recopilación de recursos][2] adjuntando la política SecurityAudit administrada por AWS al rol de IAM de Datadog en su cuenta de AWS.

### Habilite Cloud Security para sus cuentas de AWS {#enable-cloud-security-for-your-aws-accounts}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][3], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Expanda la sección {{< ui >}}AWS{{< /ui >}} y haga clic en la cuenta para la que desea habilitar Cloud Security. Se abrirá un panel lateral con opciones de configuración para esa cuenta.
1. En {{< ui >}}Features{{< /ui >}}, junto a cada función que desee habilitar, active el interruptor {{< ui >}}Enable{{< /ui >}}.
1. Opcionalmente, para evitar que Cloud Security evalúe ciertos recursos, cree un filtro de evaluación de recursos. Para obtener instrucciones, consulte [Usar filtros para excluir recursos de la evaluación][5].

[1]: /es/integrations/amazon_web_services/
[2]: /es/integrations/amazon_web_services/?tab=roledelegation#cloud-security-management
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[5]: /es/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{% tab "Azure" %}}

### Configure la integración de Datadog Azure {#set-up-the-datadog-azure-integration}

Si aún no lo ha hecho, configure la [integración de Microsoft Azure][1].

**Nota**: Para acceder al conjunto completo de reglas de cumplimiento de Azure, incluidas [Identity Risks][5], debe habilitar los siguientes permisos para la [Microsoft Graph API][2].

- `AuditLog.Read.All`
- `AdministrativeUnit.Read.All`
- `Application.Read.All`
- `Directory.Read.All`
- `Domain.Read.All`
- `Group.Read.All`
- `Policy.Read.All`
- `PrivilegedAssignmentSchedule.Read.AzureADGroup`
- `PrivilegedEligibilitySchedule.Read.AzureADGroup`
- `RoleManagement.Read.All`
- `User.Read.All`

### Habilite Cloud Security para sus cuentas de Azure {#enable-cloud-security-for-your-azure-accounts}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][3], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Expanda la sección {{< ui >}}Azure{{< /ui >}}.
2. Para habilitar Posture Management para una cuenta, cambie el interruptor {{< ui >}}Posture Management{{< /ui >}} a la posición de encendido.
3. Opcionalmente, para evitar que Cloud Security evalúe ciertos recursos, cree un filtro de evaluación de recursos. Para obtener instrucciones, consulte [Usar filtros para excluir recursos de la evaluación][4].

[1]: /es/integrations/azure
[2]: /es/integrations/guide/azure-graph-api-permissions/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: /es/security/cloud_security_management/guide/resource_evaluation_filters
[5]: /es/security/cloud_security_management/identity_risks

{{% /tab %}}

{{% tab "Google Cloud" %}}

### Configure la integración de Datadog con Google Cloud Platform {#set-up-the-datadog-google-cloud-platform-integration}

La integración de Datadog con Google Cloud Platform utiliza cuentas de servicio para crear una conexión de API entre Google Cloud y Datadog. Para habilitar la recopilación de métricas, cree una cuenta de servicio y luego proporcione a Datadog las credenciales de la cuenta de servicio para comenzar a realizar llamadas a la API en su nombre. Para obtener instrucciones paso a paso, consulte [Crear su cuenta de servicio de Google Cloud][12].

**Nota**: la [facturación de Google Cloud][4], la [Cloud Monitoring API][5], la [API de Compute Engine][6] y la [Cloud Asset API][7] deben estar habilitadas para los proyectos que desea monitorear.

#### Datadog {#datadog}

1. En Datadog, navegue a la página [{{< ui >}}Google Cloud Platform Integration{{< /ui >}}][9].
2. En la pestaña {{< ui >}}Configuration{{< /ui >}}, localice la cuenta de servicio y seleccione {{< ui >}}Upload Private Key File{{< /ui >}} para integrar el proyecto con Datadog.
3. Cargue el archivo JSON y luego haga clic en {{< ui >}}Update Configuration{{< /ui >}}.
4. Para monitorear varios proyectos, utilice uno de los siguientes métodos:
    - Repita el proceso anterior para utilizar varias cuentas de servicio.
    - Utilice la misma cuenta de servicio actualizando el `project_id` en el archivo JSON descargado. Luego, cargue el archivo en Datadog como se describe en los pasos 1-3.

### Habilite Cloud Security para sus cuentas de Google Cloud {#enable-cloud-security-for-your-google-cloud-accounts}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][2], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Expanda la sección {{< ui >}}GCP{{< /ui >}}.
2. Para habilitar Posture Management para una cuenta, cambie el interruptor {{< ui >}}Posture Management{{< /ui >}} a la posición de encendido.
3. Opcionalmente, para evitar que Cloud Security evalúe ciertos recursos, cree un filtro de evaluación de recursos. Para obtener instrucciones, consulte [Usar filtros para excluir recursos de la evaluación][11].

[2]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://support.google.com/cloud/answer/6293499?hl=en
[5]: https://console.cloud.google.com/apis/library/monitoring.googleapis.com
[6]: https://console.cloud.google.com/apis/library/compute.googleapis.com
[7]: https://console.cloud.google.com/apis/api/cloudasset.googleapis.com/overview
[9]: https://app.datadoghq.com/integrations/google-cloud-platform
[11]: /es/security/cloud_security_management/guide/resource_evaluation_filters
[12]: /es/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /tab %}}

{{% tab "Oracle Cloud" %}}
### Configure la integración de Datadog con Oracle Cloud Infrastructure {#set-up-the-datadog-oracle-cloud-infrastructure-integration}
Si aún no lo ha hecho, configure la [integración de Oracle Cloud Infrastructure][1].

### Habilite Cloud Security para su arrendamiento de OCI {#enable-cloud-security-for-your-oci-tenancy}
1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][2], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Expanda la sección {{< ui >}}OCI{{< /ui >}}.
1. Para habilitar Posture Management para un arrendamiento, cambie el interruptor {{< ui >}}Posture Management{{< /ui >}} a la posición de encendido.
1. Opcionalmente, para evitar que Cloud Security evalúe ciertos recursos, cree un filtro de evaluación de recursos. Para obtener instrucciones, consulte [Usar filtros para excluir recursos de la evaluación][3].
1. Haga clic en {{< ui >}}Done{{< /ui >}}.

[1]: /es/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/security/configuration/csm/setup
[3]: /es/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{< /tabs >}}

## Deshabilitar Posture Management {#disable-posture-management}

<div class="alert alert-info">Puede acceder a los hallazgos históricos de los últimos 15 meses incluso si Posture Management está deshabilitado.</div>

{{< tabs >}}
{{% tab "AWS" %}}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}AWS{{< /ui >}}.
1. Si es necesario, utilice filtros para encontrar la cuenta para la que desea deshabilitar Posture Management. Haga clic en la cuenta para abrir el panel lateral que contiene su configuración.
1. En la pestaña {{< ui >}}Features{{< /ui >}}, junto a {{< ui >}}Posture Management{{< /ui >}}, cambie el interruptor {{< ui >}}Enable{{< /ui >}} a la posición de apagado.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}.
1. Para deshabilitar Posture Management en una cuenta, coloque el interruptor {{< ui >}}Posture Management{{< /ui >}} en la posición de apagado.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}GCP{{< /ui >}}.
1. Para deshabilitar Posture Management en una cuenta, coloque el interruptor {{< ui >}}Posture Management{{< /ui >}} en la posición de apagado.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Oracle Cloud" %}}
1. En la página [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], haga clic en {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}OCI{{< /ui >}}.
1. Para deshabilitar Posture Management en un arrendamiento, coloque el interruptor {{< ui >}}Posture Management{{< /ui >}} en la posición de apagado.

[1]: https://app.datadoghq.com/security/configuration/csm/setup
{{% /tab %}}
{{< /tabs >}}

[cloud-misconfigurations]: /security/cloud_security_management/misconfigurations/
[cloud-identity-risks]: /security/cloud_security_management/identity_risks/
[agentless-vulnerabilities]: /security/cloud_security_management/setup/agentless_scanning/
[cloud-coverage]: /security/cloud_security_management/setup/coverage_data_collection_methods/