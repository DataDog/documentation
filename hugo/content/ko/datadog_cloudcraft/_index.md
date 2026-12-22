---
description: Datadog의 실시간 Cloudcraft 다이어그램을 사용하여 AWS, Azure, GCP, OCI 및 vSphere 인프라를
  시각화하고 분석해 문제 해결, 보안 분석 및 비용 최적화에 활용하세요.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: 블로그
  text: Cloudcraft (Standalone)를 통한 새로운 아키텍처 계획 및 클라우드 사용 범위 추적
- link: https://www.datadoghq.com/blog/introducing-cloudcraft/
  tag: 블로그
  text: Datadog의 Cloudcraft를 통한 AWS 인프라의 풍부한 최신 시각화 생성
- link: https://www.datadoghq.com/blog/cloudcraft-security/
  tag: 블로그
  text: Cloudcraft를 사용하여 보안 리스크를 시각적으로 식별하고 우선순위 지정
title: Datadog의 Cloudcraft
---
## 개요 {#overview}

Cloudcraft는 클라우드 아키텍처를 위한 강력한 실시간 읽기 전용 시각화 도구를 제공하여 인프라를 쉽게 탐색, 분석 및 관리할 수 있도록 합니다. [독립형 Cloudcraft 문서][1]와 혼동하지 않도록, 이 가이드에서는 *Datadog의* Cloudcraft의 기능, 설정 및 사용 사례를 설명하고, 다양한 사용자 유형에 제공하는 이점을 자세히 설명하며, 주요 기능과 역량을 강조합니다.

<div class="alert alert-info">이 문서는 <em>Datadog의</em> Cloudcraft 제품에 적용됩니다. 독립형 Cloudcraft 제품에 대한 정보는 <a href="/cloudcraft">Cloudcraft (Standalone)</a> 문서를 참조하세요.</div>

Cloudcraft의 핵심 기능은 상세한 아키텍처 다이어그램을 생성하는 능력입니다. 이 다이어그램은 AWS, Azure, GCP, OCI 및 vSphere 리소스를 시각적으로 나타내어 환경을 탐색하고 분석할 수 있도록 합니다. Cloudcraft의 다이어그램은 명확성과 성능에 최적화되어 있으며, 대규모 배포를 탐색하기 위한 직관적인 인터페이스를 제공합니다. 이를 통해 팀은 다음을 수행할 수 있습니다:

- 인프라 종속성을 통해 인시던트의 근본 원인을 추적합니다.
- 지연 시간이나 비용 증가를 유발하는 교차 리전 트래픽과 같이 인프라가 인시던트의 원인인지 확인합니다. 
- 가장 관련성이 높은 보안 구성 오류를 분석하고 해결합니다.
- 새 팀원을 온보딩합니다.
- 인프라 탐색을 간소화하여 인시던트 MTTR 및 사전 예방적 거버넌스 작업을 가속화합니다.

{{< img src="datadog_cloudcraft/cloudcraft_with_gcp_tab_2.mp4" alt="Security 오버레이가 포함된 Cloudcraft 다이어그램을 보여주는 비디오입니다. EC2 인스턴스를 선택하면 미니 패널이 열리고, View Full Details를 클릭하면 사이드 패널이 열립니다. 사이드 패널의 Security 섹션에 구성 오류가 나열됩니다. 잘못된 구성 중 하나 옆에 있는 Investigate 버튼을 클릭하면 잘못된 구성에 대한 세부 정보, 수정 옵션이 포함된 Next Steps 섹션, Context Graph가 있는 패널이 열립니다." video=true >}}

## 전제 조건 {#prerequisites}

{{< tabs >}}
{{% tab "AWS" %}}

- Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` [권한](#permissions)이 필요합니다.
- AWS 계정에 대해 [리소스 수집][2]을 활성화해야 합니다.
- 최상의 환경을 위해 Datadog은 AWS 관리형 [`SecurityAudit`][5] 정책 또는 더 허용적인 [`ReadOnlyAccess`][6] 정책을 사용할 것을 강력히 권장합니다.

- [Security overlay][10]에서 콘텐츠를 보려면 추가 제품을 활성화해야 합니다.
  - 보안 구성 오류 및 ID 위험을 보려면 [Cloud Security][3]를 활성화해야 합니다.
  - 민감한 데이터를 보려면 [Sensitive Data Scanner][12]를 활성화해야 합니다. 사용자가 레이어를 켜려면 [`data_scanner_read`][13] 권한이 있어야 합니다.

**참고**: Cloudcraft는 액세스할 수 없는 리소스를 제외하여 제한적인 권한에 적응합니다. 예를 들어, S3 버킷을 나열할 권한을 부여하지 않으면 다이어그램에서 해당 버킷이 제외됩니다. 권한으로 인해 특정 리소스가 차단되면 UI에 경보가 표시됩니다.

<div class="alert alert-warning">
리소스 수집을 활성화하면 AWS CloudWatch 비용에 영향을 줄 수 있습니다. 이러한 요금을 방지하려면 <a href="https://app.datadoghq.com/integrations/amazon-web-services">Datadog AWS Integration</a>의 {{< ui >}}Metric Collection{{< /ui >}} 탭에서 {{< ui >}}Usage{{< /ui >}} 메트릭을 비활성화하세요.
</div>

{{< img src="/infrastructure/resource_catalog/aws_usage_toggle.png" alt="AWS 통합 타일의 Metric Collection 탭에서 강조 표시된 Usage 서비스" style="width:100%;" >}}

[2]: /ko/integrations/amazon_web_services/#resource-collection
[3]: /ko/security/cloud_security_management
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[10]: /ko/datadog_cloudcraft/overlays#security
[12]: /ko/security/sensitive_data_scanner
[13]: /ko/account_management/rbac/permissions/#compliance

{{% /tab %}}
{{% tab "Azure" %}}

- Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` [권한](#permissions)이 필요합니다.
- Datadog Admin Role 또는 `azure_configurations_manage` 권한이 있는 역할이 필요합니다. 자세한 내용은 [Azure 설정][16] 지침을 참조하세요.  

- Azure 계정에 대해 [리소스 수집][14]을 활성화합니다.
  1. [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}][15]로 이동합니다.
  2. 아직 추가하지 않았다면 {{< ui >}}\+ Add New App Registration{{< /ui >}}을 선택하여 Azure 구독을 추가합니다.
  3. Azure 구독이 포함된 App Registration을 선택합니다.
  4. {{< ui >}}Resource Collection{{< /ui >}} 탭에서 {{< ui >}}Enable Resource Collection{{< /ui >}} 토글이 활성화되어 있는지 확인합니다.

- [Security overlay][10]에서 콘텐츠를 보려면 추가 제품을 활성화해야 합니다.
  - 보안 구성 오류 및 ID 위험을 보려면 [Cloud Security][3]를 활성화해야 합니다.

[3]: /ko/security/cloud_security_management
[10]: /ko/datadog_cloudcraft/overlays#security
[14]: /ko/getting_started/integrations/azure/
[15]: https://app.datadoghq.com/integrations/azure
[16]: /ko/integrations/guide/azure-manual-setup/?tab=azurecli#setup

{{% /tab %}}
{{% tab "GCP" %}}

- Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` [권한](#permissions)이 필요합니다.
- GCP 계정에 대해 [리소스 수집][17]을 활성화합니다.
  1. Datadog에서 {{< ui >}}Datadog Setup{{< /ui >}} > {{< ui >}}Integration Catalog{{< /ui >}} > {{< ui >}}Google Cloud{{< /ui >}}로 이동합니다.
  2. 프로젝트 이름을 클릭한 다음 {{< ui >}}Resource Collection{{< /ui >}}을 선택합니다.
  3. {{< ui >}}Enable Resource Collection{{< /ui >}} 토글을 활성화합니다.

- [Security overlay][10]에서 콘텐츠를 보려면 추가 제품을 활성화해야 합니다.
  - 보안 구성 오류 및 ID 위험을 보려면 [Cloud Security][3]를 활성화해야 합니다.

**참고**: GCP 계정에서는 [Cloud Cost Management][11] Cost 보기와 Security 오버레이의 민감한 데이터를 사용할 수 없습니다. CCM Recommendations 보기가 지원됩니다.

[3]: /ko/security/cloud_security_management
[10]: /ko/datadog_cloudcraft/overlays#security
[11]: /ko/datadog_cloudcraft/overlays/ccm/
[17]: /ko/integrations/google_cloud_platform/#resource-changes-collection
[18]: https://app.datadoghq.com/integrations/google-cloud-platform
[19]: /ko/datadog_cloudcraft/overlays#observability

{{% /tab %}}
{{% tab "OCI" %}}

- Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` [권한](#permissions)이 필요합니다.
- [Oracle Cloud Infrastructure 통합][20]에 OCI 테넌시를 추가하고 [리소스 수집][21]을 활성화합니다.

- [Security overlay][10]에서 콘텐츠를 보려면 추가 제품을 활성화해야 합니다.
  - 보안 구성 오류 및 ID 위험을 보려면 [Cloud Security][3]를 활성화해야 합니다.

[3]: /ko/security/cloud_security_management
[10]: /ko/datadog_cloudcraft/overlays#security
[20]: /ko/integrations/oracle_cloud_infrastructure/
[21]: /ko/integrations/oracle_cloud_infrastructure/#resource-collection

{{% /tab %}}
{{% tab "vSphere" %}}

- Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` [권한](#permissions)이 필요합니다.
- vSphere 환경에 Datadog Agent가 설치되어 있어야 합니다. vSphere 체크는 Datadog Agent 패키지에 포함되어 있습니다.
- [vSphere 통합][22]을 활성화하고 구성해야 합니다.

**참고**: vSphere 계정에서는 Infrastructure 및 Monitors 오버레이만 사용할 수 있습니다.

[22]: /ko/integrations/vsphere/

{{% /tab %}}
{{< /tabs >}}

## Getting started {#getting-started}

Cloudcraft 사용을 시작하려면 다음 단계를 따릅니다.
1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]로 이동합니다. 
2. 환경의 리소스에 대한 실시간 다이어그램이 표시됩니다.

**참고**: 환경에 10,000개 이상의 리소스가 있는 경우 계정, 리전 또는 태그별로 다이어그램을 필터링하여 표시하세요.

{{< img src="datadog_cloudcraft/getting_started_5.png" alt="Cloudcraft 시작하기, 선택한 계정 및 리전에 대한 리소스 목록 표시" style="width:100%;" >}}

<div class="alert alert-tip">드롭다운의 공급자 계정 이름은 각 통합 타일에서 가져옵니다.
<ul>
<li><strong>AWS</strong>: {{< ui >}}Account{{< /ui >}} 이름은 AWS 통합 타일의 AWS 계정 태그에서 가져옵니다.</li>
<li><strong>Azure</strong>: {{< ui >}}Subscription{{< /ui >}} 이름은 Azure 통합 타일의 관리되는 구독 목록에 있는 구독 이름에서 가져옵니다.</li>
<li><strong>GCP</strong>: {{< ui >}}Project{{< /ui >}} 드롭다운에는 Google Cloud 통합 타일의 GCP 프로젝트 ID가 나열됩니다.</li>
<li><strong>OCI</strong>: {{< ui >}}Tenancy{{< /ui >}} 이름은 Oracle Cloud Infrastructure 통합 타일의 테넌시에서 가져옵니다.</li>
</ul>
</div>

### Group By {#group-by}

Group By를 사용하면 Cloudcraft는 다이어그램을 다양한 그룹 유형에 따라 별도의 섹션으로 나눕니다. 이 기능은 리소스에 대한 명확하고 체계적인 관점을 제공하며, 특히 복잡한 클라우드 환경을 시각화하는 데 유용합니다.

다이어그램 하단에서 {{< ui >}}Full Map Controls{{< /ui >}}을 클릭하여 사용 가능한 {{< ui >}}Group by{{< /ui >}} 옵션을 표시합니다. VPC 또는 리전과 같은 그룹화에서 눈 아이콘을 클릭하여 네트워크 ACL(네트워크 액세스 제어 목록), 보안 그룹 및 서브넷 계층을 포함한 해당 그룹을 표시하거나 숨깁니다. 태그 기준으로 그룹화하려면 {{< ui >}}\+ Tags{{< /ui >}}을 클릭합니다.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_network_acl_3.png" alt="Cloudcraft의 그룹화 기능, Group By 메뉴 강조 표시." >}}

#### 태그 기준으로 그룹화 {#group-by-tags}

앱, 서비스, 팀 또는 비용 센터와 같은 AWS 및 Azure 태그별로 리소스를 그룹화하여 팀이나 워크로드별로 뷰를 구성할 수 있습니다. 태그별로 그룹화하면 각 그룹에 색상으로 구분된 레이블이 표시됩니다. `service` 태그별로 그룹화하면 서비스 그룹화를 시각적으로 나타내기 위해 돌출된 블록이 표시됩니다.

**참고**: 태그별 그룹화는 AWS 태그, Azure 태그, GCP 라벨, OCI 태그 및 vSphere 태그에 대해 지원됩니다. Datadog Agent의 태그(예: 로컬로 구성된 `env` 또는 `team` 태그)는 지원되지 않습니다.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_team_tags_3.png" alt="Group by가 강조 표시되고 Team별로 그룹화된 Cloudcraft 랜딩 페이지" >}}

### Saved Views {#saved-views}

저장된 뷰를 사용하면 다이어그램에서 가장 중요한 특정 필터를 저장할 수 있으므로 계정, 리전, 환경 및 리소스에 대한 범위가 지정된 쿼리로 효율적인 문제 해결이 가능합니다.

다이어그램에 저장된 뷰를 적용하려면 다음 단계를 따르세요.

- [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]로 이동합니다. 하나 이상의 계정, 리전 및 리소스를 선택하세요. 저장된 뷰에 원하는 필터를 적용한 다음 {{< ui >}}\+Save as new view{{< /ui >}}을 클릭하세요.
- 다이어그램 뷰 왼쪽 상단에서 {{< ui >}}Views{{< /ui >}}을 클릭하고 원하는 저장된 뷰를 선택하세요. 다이어그램이 자동으로 업데이트되어 선택한 뷰가 반영됩니다.

{{< img src="datadog_cloudcraft/saved_views_2.png" alt="저장된 뷰 스크린샷" style="width:50%;" >}}

### 리소스 탐색 {#explore-resources}

줌 기능을 사용하여 가장 중요한 리소스를 정확하게 파악하세요. 확대하면 추가 리소스 이름이 표시됩니다. 리소스를 클릭하면 기본 정보가 포함된 미니 패널이 열립니다. 미니 패널에서 {{< ui >}}View Full Details{{< /ui >}}을 클릭하면 관측 가능성, 비용, 보안 데이터와 함께 다른 관련 Datadog 제품으로 연결되는 교차 링크가 포함된 사이드 패널이 열립니다.

{{< img src="datadog_cloudcraft/cloudcraft_with_security_4.mp4" alt="Cloudcraft 다이어그램을 확대하고, S3 버킷을 클릭하여 미니 패널을 열고, View Full Details를 클릭하여 버킷의 보안 결과가 포함된 사이드 패널을 여는 과정을 보여주는 동영상" video=true >}}

#### 투영 방식 전환 {#projection-toggle}

투영을 3D(기본값)에서 2D로 전환하여 위에서 아래로 내려다보는 뷰로 리소스를 시각화하세요.

{{< img src="datadog_cloudcraft/cloudcraft_2D_4.png" alt="2D 토글이 활성화된 Cloudcraft 랜딩 페이지" >}}

### 필터링 및 검색 {#filtering-and-search}

다이어그램은 팀, 애플리케이션, 서비스와 같은 태그별로 필터링할 수 있으므로, 연결된 리소스를 통해 컨텍스트를 유지하면서 관련 리소스에 집중할 수 있습니다. 또한 Cloudcraft는 강력한 검색 및 강조 표시 기능을 제공하여 특정 리소스나 리소스 그룹을 쉽게 찾을 수 있도록 합니다.

{{< ui >}}Full Map Controls{{< /ui >}}에서 {{< ui >}}\+ Filter{{< /ui >}} 메뉴를 클릭하여 서비스, 팀, 리전 등과 같이 일반적으로 사용되는 태그별로 리소스를 필터링하세요. 또한 {{< ui >}}More Filters{{< /ui >}} 옵션을 클릭하여 AWS 및 Azure 태그, 사용자 지정 태그, Terraform 태그별로 필터링할 수 있습니다. 필터 옵션은 다이어그램을 다시 로드하여 필터 기준과 일치하는 인프라만 표시합니다.

### 검색 및 강조 표시 {#search-and-highlight}

검색 창을 사용하여 이름, ID 또는 태그별로 다이어그램에서 리소스를 찾으세요. 이 기능은 클라우드 아키텍처 내에서 특정 리소스를 찾는 데 효과적입니다. 이 기능은 검색 기준과 일치하지 않는 요소를 회색으로 표시하여 새 다이어그램을 만들지 않고도 다이어그램에서 검색 기준을 강조 표시합니다.

{{< img src="datadog_cloudcraft/search_highlight_6.mp4" alt="Cloudcraft의 검색 및 강조 표시 기능을 보여주는 동영상" video=true >}}

## 권한 {#permissions}

Datadog에서 Cloudcraft에 액세스하려면 `cloudcraft_read` 권한이 필요합니다. 이 권한은 Datadog Read Only Role에 기본적으로 포함되어 있습니다. 조직에서 사용자 지정 역할을 사용하는 경우, 적절한 역할에 이 권한을 추가하세요. 권한 관리에 대한 자세한 정보는 [RBAC 문서][14]를 참조하세요.

## 다음 단계 {#next-steps}

[기본 제공 오버레이][4] 간을 탐색하여 다양한 관점에서 아키텍처를 보는 방법을 알아보세요. 각 오버레이는 다음과 같은 특정 운영 목표를 지원하도록 설계되었습니다.

- [Infrastructure][8]: 서비스와 리소스를 개략적으로 보여줍니다.
- [Agent][9]: Agent가 설치된 호스트와 활성화된 관측 가능성 기능을 나타냅니다.
- [Security][10]: IAM, 방화벽 및 보안 그룹에 대한 가시성을 제공합니다.
- [Cloud Cost Management][11]: 리소스 지출을 추적하고 최적화합니다.
- [APM][15]: 클라우드 리소스 간 분산 추적을 시각화합니다(AWS 전용, Preview).

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloudcraft
[2]: /ko/integrations/amazon_web_services/#resource-collection
[3]: /ko/security/cloud_security_management
[4]: /ko/datadog_cloudcraft/overlays
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[7]: https://app.datadoghq.com/cloud-maps
[8]: /ko/datadog_cloudcraft/overlays#infrastructure
[9]: /ko/datadog_cloudcraft/overlays#observability
[10]: /ko/datadog_cloudcraft/overlays#security
[11]: /ko/datadog_cloudcraft/overlays/ccm/
[12]: /ko/security/sensitive_data_scanner
[13]: /ko/account_management/rbac/permissions/#compliance
[14]: /ko/account_management/rbac/permissions/#infrastructure
[15]: /ko/datadog_cloudcraft/overlays/apm/