---
aliases:
- /ko/security/identity_risks/
further_reading:
- link: /security/cloud_security_management/
  tag: Documentation
  text: Cloud Security에 대해 자세히 알아보기
- link: /security/cloud_security_management/setup
  tag: Documentation
  text: Cloud Security 설정
- link: https://www.datadoghq.com/blog/datadog-ciem/
  tag: Blog
  text: Datadog CIEM을 통한 ID 위험 탐지 및 해결
- link: /integrations/jira/
  tag: Documentation
  text: Jira 통합에 대해 더 알아보기
- link: /actions/workflows/
  tag: Documentation
  text: Workflow Automation에 대해 더 알아보기
- link: https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/
  tag: Blog
  text: Datadog CIEM 및 AWS IAM Access Analyzer를 통한 AWS 권한 격차 식별 및 해결
- link: https://www.datadoghq.com/blog/detect-cross-account-risks-aws/
  tag: Blog
  text: Datadog을 통한 AWS 계정 간 액세스 위험 탐지
title: Cloud Security Identity Risks
---
Cloud Security Identity Risks는 클라우드 전반의 권한 위험을 완화하도록 돕는 Cloud Infrastructure Entitlement Management(CIEM) 제품입니다. 이 제품은 클라우드 인프라를 지속적으로 스캔하여 남아 있는 관리자 권한, 권한 상승, 권한 격차, 광범위한 피해 범위, 계정 간 액세스와 같은 문제를 찾아냅니다. 또한 ID 위험을 선제적으로 꾸준히 해결하여 IAM 기반 공격으로부터 클라우드 인프라를 보호하도록 지원합니다. 해결 속도를 높이기 위해 [축소된 정책](#remediate-identity-risks), [Workflow Automation][3] 기반 해결 방법 및 클라우드 콘솔로 연결되는 딥 링크를 제안합니다.

<div class="alert alert-info">Cloud Security Identity Risks는 AWS, Azure 및 GCP에서 사용할 수 있습니다.</div>

Identity Risks는 [클라우드 통합][5]을 사용하여 클라우드 ID 및 권한 데이터를 수집합니다. Agentless Scanning이나 Unified Datadog Agent를 사용하지 않습니다. 데이터 수집 방법을 비교하려면 [Cloud Security Coverage and Data Collection Methods][6]를 참조하세요.

## ID 위험 검토 {#review-identity-risks}

Cloud Security Identity Risk의 탐지 대상에는 사용자, 역할, 그룹, 정책, EC2 인스턴스 및 Lambda 함수가 포함됩니다. [Identity Risks Findings 페이지][1]에서 조직의 활성 ID 위험을 검토하세요.
- 쿼리 검색창이나 패싯 패널을 사용하여 특정 유형의 ID 위험을 필터링하세요. 
- {{< ui >}}Group by{{< /ui >}} 옆에서 {{< ui >}}Identity Risks{{< /ui >}}, {{< ui >}}Resources{{< /ui >}} 또는 {{< ui >}}Teams{{< /ui >}}을 기준으로 ID 위험을 그룹화하거나 {{< ui >}}None{{< /ui >}}를 선택해 ID 위험을 개별적으로 확인하여 해결 작업의 우선순위를 지정하세요.
- {{< ui >}}Views{{< /ui >}} 위에 마우스를 올린 다음 기존 뷰를 선택하여 적용하거나, {{< ui >}}Save as new view{{< /ui >}}를 클릭하여 나중에 탐색기 설정을 다시 사용하세요.
- ID 위험을 선택하여 영향을 받는 리소스를 최대 5개까지 보거나, {{< ui >}}View All{{< /ui >}}를 클릭하여 전체를 확인하세요. 사이드 패널에서 추가 세부 정보를 보려면 리소스를 선택하세요.

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Cloud Security Identity Risks Findings 페이지" width="100%">}}

## ID 위험 해결 {#remediate-identity-risks}

자세한 분석 정보와 해결 방법을 보려면 {{< ui >}}Remediation{{< /ui >}} 탭을 클릭하세요. 다음 예에서 {{< ui >}}Remediation{{< /ui >}} 탭은 프로비저닝된 권한의 사용량을 보여줍니다.

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="ID 위험 사이드 패널의 Remediation 탭은 프로비저닝된 권한의 사용량을 보여줍니다." width="100%">}}

- ID 위험을 해결하려면 다음을 수행할 수 있습니다.
  - 클라우드 공급자 콘솔에서 리소스를 직접 업데이트하려면 {{< ui >}}Fix in \<cloud provider\>{{< /ui >}} 클릭을 선택하세요.
  - [Workflow Automation][3]을 사용하여 사람의 개입 여부와 관계없이 ID 위험에 대한 자동화된 워크플로를 생성하세요.
  - 지원되는 Terraform 리소스의 경우:
    - ID 위험이 포함된 파일과 줄을 찾고 코드 소유자를 식별하세요.
    - 근본적인 구성 오류를 수정하는 코드 변경 사항이 포함된 GitHub 풀 요청을 생성하세요.
- Jira 이슈를 생성하고 팀에 할당하려면 {{< ui >}}Add Jira issue{{< /ui >}} 클릭을 선택하세요. 자세한 내용은 [Ticketing Integrations][2]을 참조하세요.
- 실제 사용량을 기반으로 제안된 축소 정책을 보려면 {{< ui >}}View Suggested Policy{{< /ui >}} 클릭을 선택하세요. 그런 다음 {{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}} 클릭으로 제안된 변경 사항을 적용할 수 있습니다.

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="Suggested downsized policy 대화 상자에서 정책 축소 제안 검토" width="100%">}}

## 위험에 처한 리소스 액세스에 대한 가시성 확보 {#gain-visibility-into-at-risk-resource-access}

Misconfigurations, Identity Risks 및 Security Inbox에서 {{< ui >}}Access Insights{{< /ui >}} 탭을 클릭하면 다음을 확인할 수 있습니다.
- 리소스가 계정 전반에서 액세스할 수 있는 엔터티
- 리소스에 직접 또는 간접적으로 액세스할 수 있는 보안 주체

이 예제는 이 AWS IAM 사용자가 액세스할 수 있는 모든 ID를 보여줍니다.

{{< img src="security/csm/access_insights_3.png" alt="권한 격차가 큰 AWS IAM 사용자 목록을 보여주는 Access Insights 패널" width="100%">}}

{{< ui >}}What can this resource access?{{< /ui >}} 섹션에서 다음 작업을 수행할 수 있습니다.
- 각 엔터티와 연결된 계정 및 액세스 유형에 대한 세부 정보를 확인합니다.
- 엔터티를 검색하거나 엔터티 유형 또는 계정별로 필터링합니다.
- 제외된 정책 목록을 확인합니다.
- {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} 및 {{< ui >}}Indirect Access{{< /ui >}} 탭을 사용하여 표에 표시할 엔터티를 필터링합니다.
- 엔터티 옆의 {{< ui >}}Actions{{< /ui >}} 드롭다운을 클릭하여 Resource Catalog에서 확인하거나 AWS IAM 콘솔에서 구성을 업데이트합니다.

{{< ui >}}Who can access this resource?{{< /ui >}} 섹션에서는 다음 작업을 수행할 수 있습니다.
- {{< ui >}}Risks{{< /ui >}} 열에서 각 보안 주체와 관련된 위험과 보안 주체가 리소스에 액세스하기 위해 취할 수 있는 {{< ui >}}Path{{< /ui >}} 유형(직접 또는 간접)을 확인합니다.
- 이름, 유형, 퍼블릭 액세스 가능 여부 또는 관리자 액세스 권한별로 보안 주체를 필터링합니다.
- {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} 및 {{< ui >}}Indirect Access{{< /ui >}} 탭을 사용하여 표에 표시할 보안 주체를 필터링합니다.
- 보안 주체 옆의 {{< ui >}}Actions{{< /ui >}} 드롭다운을 클릭하여 Resource Catalog에서 확인하거나 AWS IAM 콘솔에서 구성을 업데이트합니다.


## AWS IAM Access Analyzer 통합 {#aws-iam-access-analyzer-integration}

Datadog CIEM은 [AWS IAM Access Analyzer][4]와 통합되어 Access Analyzer의 미사용 액세스 결과를 사용하여 정책 축소를 권장하고 권한 격차 탐지 기능을 강화합니다.

또한 이 통합을 사용하여 Datadog의 일반적인 권한 격차 탐지 기간인 90일을 넘어 기간을 확장할 수 있습니다. Access Analyzer를 구성하여 더 긴 기간(예: 180일 또는 360일)을 분석하고 Identity Risks에서 해당 기간의 분석 결과를 확인할 수 있습니다.

<div class="alert alert-info">
AWS IAM Access Analyzer를 처음 활성화하는 경우:
  <ul>
    <li>사용 시 추가 AWS 비용이 발생합니다.</li>
    <li>AWS IAM Access Analyzer의 인사이트가 Datadog에서 사용 가능해지기까지 최대 2시간이 소요될 수 있습니다.</li>
  </ul>
</div>

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /ko/security/ticketing_integrations/?tab=jira
[3]: /ko/security/cloud_security_management/review_remediate/workflows/
[4]: /ko/integrations/iam-access-analyzer/
[5]: /ko/security/cloud_security_management/setup/cloud_integrations/
[6]: /ko/security/cloud_security_management/setup/coverage_data_collection_methods/