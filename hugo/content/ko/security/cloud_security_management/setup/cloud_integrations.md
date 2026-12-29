---
aliases:
- /ko/security/cloud_security_management/setup/csm_enterprise/cloud_accounts
- /ko/security/cloud_security_management/setup/csm_pro/cloud_accounts
- /ko/security/cloud_security_management/setup/cloud_accounts
title: Cloud Integrations를 통한 Cloud Security 배포
---
클라우드 통합은 [Misconfigurations][cloud-misconfigurations] 및 [Identity Risks][cloud-identity-risks]을 위한 Agentless 수집 방법입니다. Misconfigurations는 AWS, Azure, Google Cloud 및 OCI를 지원합니다. Identity Risks는 AWS, Azure 및 Google Cloud를 지원합니다.

클라우드 통합은 취약점 스캔을 제공하지 않습니다. AWS, Azure 및 Google Cloud의 취약점 탐지 범위에 대해서는 [Agentless Scanning][agentless-vulnerabilities]을 참조하세요. 자세한 내용은 [Cloud Security 범위 및 데이터 수집 방법][cloud-coverage]을 참조하세요.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure(OCI)는 선택한 사이트에서 지원되지 않습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Posture Management 활성화 {#enable-posture-management}

클라우드 계정에 대해 Posture Management를 활성화하려면 먼저 통합을 설정한 다음 각 AWS, Azure, Google Cloud Platform 또는 Oracle Cloud Infrastructure 계정에 대해 Cloud Security를 활성화해야 합니다.

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< tabs >}}
{{% tab "AWS" %}}

### Datadog AWS 통합 설정 {#set-up-the-datadog-aws-integration}

아직 설정하지 않았다면 [Amazon Web Services 통합][1]을 설정하세요. 또한 AWS 계정의 Datadog IAM 역할에 AWS 관리형 SecurityAudit 정책을 연결하여 [리소스 수집을 활성화][2]해야 합니다.

### AWS 계정에 대한 Cloud Security 활성화 {#enable-cloud-security-for-your-aws-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}}를 클릭합니다.
1. {{< ui >}}AWS{{< /ui >}} 섹션을 확장하고 Cloud Security를 활성화할 계정을 클릭합니다. 해당 계정에 대한 구성 옵션이 포함된 사이드 패널이 열립니다.
1. {{< ui >}}Features{{< /ui >}} 아래에서 활성화하려는 각 기능 옆의 {{< ui >}}Enable{{< /ui >}} 토글을 켭니다.
1. 선택적으로 특정 리소스에 대한 Cloud Security 평가를 중지하려면 리소스 평가 필터를 생성합니다. 자세한 지침은 [필터를 사용하여 평가에서 리소스 제외][5]를 참조하세요.

[1]: /ko/integrations/amazon_web_services/
[2]: /ko/integrations/amazon_web_services/?tab=roledelegation#cloud-security-management
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[5]: /ko/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{% tab "Azure" %}}

### Datadog Azure 통합 설정 {#set-up-the-datadog-azure-integration}

아직 설정하지 않았다면 [Microsoft Azure 통합][1]을 설정하세요.

**참고**: [Identity Risks][5]를 포함한 전체 Azure 규정 준수 규칙 세트에 액세스하려면 [Microsoft Graph API][2]에 대해 다음 권한을 활성화해야 합니다.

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

### Azure 계정에 대해 Cloud Security 활성화 {#enable-cloud-security-for-your-azure-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Azure{{< /ui >}} 섹션을 확장합니다.
2. 계정에 대해 Posture Management를 활성화하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 켬 위치로 전환합니다.
3. 선택적으로 Cloud Security가 특정 리소스를 평가하지 않도록 하려면 리소스 평가 필터를 생성합니다. 지침은 [필터를 사용하여 평가에서 리소스 제외][4]를 참조하세요.

[1]: /ko/integrations/azure
[2]: /ko/integrations/guide/azure-graph-api-permissions/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: /ko/security/cloud_security_management/guide/resource_evaluation_filters
[5]: /ko/security/cloud_security_management/identity_risks

{{% /tab %}}

{{% tab "Google Cloud" %}}

### Datadog Google Cloud Platform 통합 설정 {#set-up-the-datadog-google-cloud-platform-integration}

Datadog Google Cloud Platform 통합은 서비스 계정을 사용하여 Google Cloud와 Datadog 간의 API 연결을 생성합니다. 메트릭 수집을 활성화하려면 서비스 계정을 생성한 다음 Datadog에 서비스 계정 자격 증명을 제공하여 사용자 대신 API 호출을 시작하도록 합니다. 단계별 지침은 [Google Cloud 서비스 계정 생성][12]을 참조하세요.

**참고**: 모니터링하려는 프로젝트에 대해 [Google Cloud 결제][4], [Cloud Monitoring API][5], [Compute Engine API][6] 및 [Cloud Asset API][7]가 모두 활성화되어 있어야 합니다.

#### Datadog {#datadog}

1. Datadog에서 [{{< ui >}}Google Cloud Platform Integration{{< /ui >}}][9] 페이지로 이동합니다.
2. {{< ui >}}Configuration{{< /ui >}} 탭에서 서비스 계정을 찾아 {{< ui >}}Upload Private Key File{{< /ui >}}을 선택하여 프로젝트를 Datadog과 통합합니다.
3. JSON 파일을 업로드한 다음 {{< ui >}}Update Configuration{{< /ui >}}을 클릭합니다.
4. 여러 프로젝트를 모니터링하려면 다음 방법 중 하나를 사용합니다.
    - 위 과정을 반복하여 여러 서비스 계정을 사용합니다.
    - 다운로드한 JSON 파일의 `project_id`을 업데이트하여 동일한 서비스 계정을 사용합니다. 그런 다음 1-3단계에 설명된 대로 파일을 Datadog에 업로드합니다.

### Google Cloud 계정에 대해 Cloud Security 활성화 {#enable-cloud-security-for-your-google-cloud-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][2] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}}를 클릭합니다.
1. {{< ui >}}GCP{{< /ui >}} 섹션을 확장합니다.
2. 계정에 대해 Posture Management를 활성화하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 켭니다.
3. 선택적으로, Cloud Security가 특정 리소스를 평가하지 않도록 하려면 리소스 평가 필터를 만듭니다. 지침은 [필터를 사용하여 평가에서 리소스 제외][11]를 참조하세요.

[2]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://support.google.com/cloud/answer/6293499?hl=en
[5]: https://console.cloud.google.com/apis/library/monitoring.googleapis.com
[6]: https://console.cloud.google.com/apis/library/compute.googleapis.com
[7]: https://console.cloud.google.com/apis/api/cloudasset.googleapis.com/overview
[9]: https://app.datadoghq.com/integrations/google-cloud-platform
[11]: /ko/security/cloud_security_management/guide/resource_evaluation_filters
[12]: /ko/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /tab %}}

{{% tab "Oracle Cloud" %}}
### Datadog Oracle Cloud Infrastructure 통합 설정 {#set-up-the-datadog-oracle-cloud-infrastructure-integration}
아직 설정하지 않았다면 [Oracle Cloud Infrastructure 통합][1]을 설정합니다.

### OCI 테넌시의 Cloud Security 활성화 {#enable-cloud-security-for-your-oci-tenancy}
1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][2] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}}를 클릭합니다.
1. {{< ui >}}OCI{{< /ui >}} 섹션을 확장합니다.
1. 테넌시에 대해 Posture Management를 활성화하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 켜기 위치로 전환합니다.
1. 선택적으로, Cloud Security가 특정 리소스를 평가하지 않도록 하려면 리소스 평가 필터를 만듭니다. 지침은 [필터를 사용하여 평가에서 리소스 제외][3]를 참조하세요.
1. {{< ui >}}Done{{< /ui >}}을 클릭합니다.

[1]: /ko/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/security/configuration/csm/setup
[3]: /ko/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{< /tabs >}}

## Posture Management 비활성화 {#disable-posture-management}

<div class="alert alert-info">Posture Management가 비활성화된 경우에도 지난 15개월 동안의 과거 결과에 액세스할 수 있습니다.</div>

{{< tabs >}}
{{% tab "AWS" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}AWS{{< /ui >}}를 클릭합니다.
1. 필요한 경우 필터를 사용하여 Posture Management를 중지할 계정을 찾습니다. 계정을 클릭하여 해당 설정이 포함된 사이드 패널을 엽니다.
1. {{< ui >}}Features{{< /ui >}} 탭의 {{< ui >}}Posture Management{{< /ui >}} 옆에서 {{< ui >}}Enable{{< /ui >}} 토글을 끄기 위치로 전환합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}를 클릭합니다.
1. 계정에 대한 Posture Management를 중지하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 끄기 위치로 전환합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}GCP{{< /ui >}}를 클릭합니다.
1. 계정에 대한 Posture Management를 중지하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 끄기 위치로 전환합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Oracle Cloud" %}}
1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] 페이지에서 {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}OCI{{< /ui >}}를 클릭합니다.
1. 테넌시에 대한 Posture Management를 중지하려면 {{< ui >}}Posture Management{{< /ui >}} 토글을 끔 위치로 전환합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup
{{% /tab %}}
{{< /tabs >}}

[cloud-misconfigurations]: /security/cloud_security_management/misconfigurations/
[cloud-identity-risks]: /security/cloud_security_management/identity_risks/
[agentless-vulnerabilities]: /security/cloud_security_management/setup/agentless_scanning/
[cloud-coverage]: /security/cloud_security_management/setup/coverage_data_collection_methods/