---
aliases:
- /ko/security_platform/cloud_workload_security/getting_started
- /ko/security/cloud_workload_security/getting_started
- /ko/security/cloud_workload_security/setup
- /ko/security/threats/setup
- /ko/security_platform/cspm/getting_started
- /ko/security/cspm/getting_started
- /ko/security/cspm/setup
- /ko/security/misconfigurations/setup
- /ko/security/vulnerabilities/setup
- /ko/security/infrastructure_vulnerabilities/setup/
- /ko/security/cloud_security_management/setup/csm_enterprise
- /ko/security/cloud_security_management/setup/csm_cloud_workload_security
- /ko/security/cloud_security_management/setup/csm_pro
further_reading:
- link: /security/cloud_security_management/setup/coverage_data_collection_methods
  tag: Documentation
  text: Cloud Security 커버리지 및 데이터 수집 방법
- link: /security/guide/aws_fargate_config_guide
  tag: Documentation
  text: Datadog Security를 위한 AWS Fargate 구성 가이드
- link: /security/cloud_security_management/guide/agent_variables/
  tag: 가이드
  text: Cloud Security Agent 변수
title: Cloud Security 설정
---
## Overview {#overview}

다음 리소스에는 Cloud Security를 시작하는 데 필요한 정보가 포함되어 있습니다.

- [커버리지 및 수집 방법 선택](#choose-a-coverage-and-collection-method)
- [Agentless Scanning 활성화](#enable-agentless-scanning)하여 모든 리소스에 Agent를 설치하지 않고도 지원되는 취약점 탐지 수행
- [Unified Datadog Agent 배포](#deploy-the-agent-for-deeper-context)하여 호스트 및 런타임 컨텍스트 확보
- [클라우드 통합을 사용한 배포](#deploy-using-cloud-integrations)로 클라우드 구성 및 ID 평가 수행
- [CI/CD에서 컨테이너 이미지 스캔](#container-image-scanning-in-cicd)을 배포 전에 수행
- [AWS CloudTrail 로그 활성화](#aws-cloudtrail-logs)로 Identity Risks에 관한 추가 컨텍스트 확보
- [Cloud Security 비활성화](#disable-cloud-security)
- [추가 자료](#further-reading)

## 커버리지 및 수집 방법 선택 {#choose-a-coverage-and-collection-method}

Cloud Security는 세 가지 데이터 수집 방법을 사용합니다. 둘 이상의 방법을 사용할 수 있습니다.

- **Unified Datadog Agent**는 호스트 및 런타임 컨텍스트를 수집합니다. 여기에는 Host Agent, Cluster Agent 및 서버리스 Agent 배포가 포함됩니다.
- **Agentless**에는 클라우드 구성 및 ID 평가를 위한 클라우드 통합과 AWS, Azure, GCP에서 지원되는 취약점 탐지를 위한 Agentless Scanning이 포함됩니다.
- **레지스트리, 리포지토리 및 CI/CD 통합**은 지원되는 레지스트리 또는 CI/CD 파이프라인에서 컨테이너 이미지를 스캔하고 결과를 소스 코드에 연결합니다.

기능 및 데이터 수집 방법별 커버리지를 비교하려면 [Cloud Security 커버리지 및 데이터 수집 방법][10]을 참조하세요.

## Agentless Scanning 활성화 {#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택한 사이트에서는 Agentless Scanning을 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

지원되는 AWS, Azure 및 GCP 자산 전반에서 취약점을 탐지하려면 [Agentless Scanning 활성화][1]부터 시작하세요. 각 스캔 대상 리소스에 Datadog Agent가 필요하지는 않지만, 커버리지는 공급자, 자산 유형 및 플랫폼에 따라 다릅니다. 이는 클라우드 통합, CI/CD 이미지 스캔 또는 Workload Protection을 사용한 런타임 위협 탐지를 대체하지 않습니다.

사용자 고유의 클라우드 계정에서 Agentless 스캐너를 실행(자체 호스팅)하거나 Datadog이 대신 실행하도록 할 수 있습니다(Datadog 호스팅, AWS용 Preview). 옵션을 비교하려면 [스캐너 실행 위치 선택][11]을 참조하세요. Agentless Scanning에 대해 자세히 알아보려면 [Cloud Security Agentless Scanning][2]을 참조하세요.

## 더 깊은 컨텍스트를 위해 Agent 배포 {#deploy-the-agent-for-deeper-context}

더 깊은 보안 컨텍스트, 실시간 취약점 업데이트, 호스트 벤치마크 또는 런타임 위협 탐지가 필요한 경우 중요 호스트 및 워크로드에 Unified Datadog Agent를 배포하세요. 다음 표는 클라우드 통합, Agentless Scanning 및 Agent 배포의 커버리지를 비교합니다. 자세한 정보는 [Agent에서 Cloud Security 설정][3]을 참조하세요.

<table>
  <thead>
    <tr>
      <th>기능</th>
      <th>Agentless</th>
      <th>Agentless &#43; Agent 기반 배포</th>
      <th>Agent 기반 배포</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security Identity Risks</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security Misconfigurations</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">호스트 벤치마크</a></td>
    <td></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/vulnerabilities">Cloud Security Vulnerabilities</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">취약점 우선순위 지정</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />런타임 컨텍스트 포함</td>
    <td>{{< X >}}<br />런타임 컨텍스트 포함</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">취약점 업데이트 빈도</td>
    <td>12시간</td>
    <td>실시간</td>
    <td>실시간</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security Inbox</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />더 정확한 인사이트 제공</td>
    <td>{{< X >}}<br />더 정확한 인사이트 제공</td>
  </tr>
</table>

## 추가 기능 활성화 {#enable-additional-features}

### CI/CD에서 컨테이너 이미지 스캐닝 {#container-image-scanning-in-cicd}

이미지를 프로덕션에 배포하기 전에 CI/CD 파이프라인에서 컨테이너 이미지의 취약점을 스캔하세요. Datadog Security CLI는 CI 작업에서 직접 실행되므로 스캔 실행 시기와 방법을 제어할 수 있습니다. 자세한 내용은 [CI/CD에서 컨테이너 이미지 스캐닝][9]을 참조하세요.

### AWS CloudTrail Logs {#aws-cloudtrail-logs}

AWS CloudTrail 로그를 사용하여 [Cloud Security Identity Risks][6]의 이점을 극대화하세요. 클라우드 리소스 사용량에 대한 더 깊은 통찰력을 얻고, 프로비저닝된 권한과 실제 사용된 권한 간의 격차가 큰 사용자 및 역할을 식별하세요. 자세한 내용은 [Cloud Security를 위한 AWS CloudTrail 로그 설정][4]을 확인하세요.

### 클라우드 통합을 사용한 배포 {#deploy-using-cloud-integrations}

AWS, Azure, Google Cloud 및 OCI 리소스에 대한 리소스 스캐닝을 활성화하여 규정 준수 보안 범위를 모니터링하고 IAM 기반 공격으로부터 클라우드 인프라를 보호하세요. 자세한 내용은 [Cloud Integrations를 사용한 Cloud Security 배포][7]를 참조하세요.

## Cloud Security 비활성화 {#disable-cloud-security}

Cloud Security 비활성화 방법은 다음을 참조하세요.

- [Cloud Security Vulnerabilities 비활성화][8]

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /ko/security/cloud_security_management/setup/agentless_scanning
[3]: /ko/security/cloud_security_management/setup/agent
[4]: /ko/security/cloud_security_management/setup/cloudtrail_logs
[6]: /ko/security/cloud_security_management/identity_risks
[7]: /ko/security/cloud_security_management/setup/cloud_integrations
[8]: /ko/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /ko/security/cloud_security_management/setup/ci_cd
[10]: /ko/security/cloud_security_management/setup/coverage_data_collection_methods/
[11]: /ko/security/cloud_security_management/setup/agentless_scanning/#choose-where-scanners-run