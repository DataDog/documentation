---
aliases:
- /ko/security/cloud_security_management/setup/supported_deployment_types/
title: Cloud Security 범위 및 데이터 수집 방법
---
{{< partial name="security-platform/CSW-billing-note.html" >}}

Cloud Security는 프로덕션 환경 및 배포 전에 보안 문제를 찾고 해결하도록 돕습니다. 하나 이상의 데이터 수집 방법을 선택한 다음, 범위 표를 사용하여 각 기능이 지원하는 항목을 비교하세요.

## 데이터 수집 방법 {#data-collection-methods}

### Agentless {#agentless}

- [클라우드 계정 연결][1]을 통해 잘못된 구성 및 ID 위험을 활성화합니다.
- [Agentless 스캔 활성화][2]를 통해 지원되는 프로덕션 환경에서 취약점을 찾습니다.

### Unified Datadog Agent {#unified-datadog-agent}

- [Unified Datadog Agent 배포][3]를 통해 호스트, Docker 및 Kubernetes 환경에서 보안 컨텍스트를 수집합니다.

### 레지스트리, 리포지토리 및 CI/CD 통합 {#registry-repository-and-cicd-integrations}

- [레지스트리][4] 또는 [CI/CD 파이프라인][5]에서 컨테이너 이미지를 스캔합니다.
- IaC 검사, 코드 위치 및 수정 작업을 위해 [리포지토리][6]를 연결합니다.

## 기능별 프로덕션 범위 {#production-coverage-by-capability}

| 환경   | 잘못된 구성                         | ID 위험     | 취약점                         |
|---------------|-------------------------------------------|--------------------|-----------------------------------------|
| 클라우드 계정 | 클라우드 리소스 검사                     | 클라우드 통합 | 해당 없음                          |
| 호스트         | 지원되는 호스트의 Agent 호스트 벤치마크  | 해당 없음     | 지원되는 호스트 및 호스트 이미지         |
| Docker        | Docker 호스트의 Agent 벤치마크          | 해당 없음     | 컨테이너 이미지                        |
| Kubernetes    | Agent 벤치마크 및 클라우드 리소스 검사 | 해당 없음    | 클러스터 호스트 및 컨테이너 이미지      |
| Serverless    | 클라우드 리소스 검사                     | 해당 없음     | 지원되는 함수 및 컨테이너 이미지 |

- 클라우드 리소스 검사는 클라우드 통합을 사용합니다. Misconfigurations는 AWS, Azure, Google Cloud 및 OCI에서 사용할 수 있습니다. 호스트 벤치마크에는 Agent가 필요하며, 플랫폼 요구 사항은 [Agent 설정 가이드][3]를 참조하세요.
- Identity Risks는 클라우드 통합을 사용하며 AWS, Azure 및 Google Cloud에서 사용할 수 있습니다.
- 취약점 범위는 환경 및 수집 방법에 따라 다릅니다. Agentless Scanning은 지원되는 AWS, Azure 및 Google Cloud 자산을 다루며, 지원되는 온프레미스 호스트에는 Agent를 사용하세요. [Cloud Security Vulnerabilities 호환성][10] 및 [Agentless Scanning 호환성][11]을 참조하세요.

## 프로덕션 전에 문제 찾기 및 수정 {#find-and-fix-issues-before-production}

| 작업 환경     | Datadog 지원 항목                                                                                                           | 주요 제품 및 문서                                          |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| 컨테이너 레지스트리 | Amazon ECR 및 Google Artifact Registry에 저장된 이미지를 스캔합니다. 기타 지원되는 레지스트리는 실행 중이거나 캐시된 이미지가 필요합니다.                                                                        | [Agentless Scanning 컨테이너 이미지 레지스트리][4]                         |
| CI/CD 파이프라인     | 배포 전에 컨테이너 이미지를 스캔하고 발견된 문제를 그 문제를 유발한 Dockerfile 및 커밋과 연결합니다.                    | [CI/CD에서 컨테이너 이미지 스캐닝][5]                                     |
| 저장소         | 병합 전에 IaC 검사를 실행하고 Cloud Security에서 발견된 문제를 IaC 저장소, 파일, 줄 및 코드 소유자에 매핑하여 수정합니다. | [Code Security][8], [소스 코드 통합][6] 및 [IaC 수정][9] |

이러한 방법을 결합하여 배포 전에 스캔하고 Agentless 또는 Agent 배포를 사용해 프로덕션 환경의 문제를 찾을 수 있습니다.

## 상세 호환성 {#detailed-compatibility}

공급자, 운영 체제, 레지스트리, 플랫폼 및 구현 세부 정보는 다음 페이지를 참조하세요.

{{< whatsnext desc="설정 지침 및 호환성 세부 정보는 다음을 참조하세요." >}}
   {{< nextlink href="/security/cloud_security_management/setup/cloud_integrations/" >}}클라우드 통합{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agentless_scanning/compatibility/" >}}Agentless Scanning 호환성{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agent/" >}}Unified Datadog Agent에 Cloud Security 배포{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/ci_cd/" >}}CI/CD에서 컨테이너 이미지 스캐닝{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ko/security/cloud_security_management/setup/cloud_integrations/
[2]: /ko/security/cloud_security_management/setup/agentless_scanning/enable/
[3]: /ko/security/cloud_security_management/setup/agent/
[4]: /ko/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[5]: /ko/security/cloud_security_management/setup/ci_cd/
[6]: /ko/security/cloud_security_management/code_locations/
[8]: /ko/security/code_security/
[9]: /ko/security/cloud_security_management/setup/iac_remediation/
[10]: /ko/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility/
[11]: /ko/security/cloud_security_management/setup/agentless_scanning/compatibility/