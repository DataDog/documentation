---
aliases:
- /ko/security/agentless_scanning
- /ko/security/cloud_security_management/agentless_scanning
further_reading:
- link: /security/vulnerabilities
  tag: 설명서
  text: Cloud Security Vulnerabilities에 대해 자세히 알아보기
- link: /security/sensitive_data_scanner/setup/cloud_storage
  tag: 설명서
  text: 클라우드 스토리지를 위한 Sensitive Data Scanner 설정
- link: /security/cloud_security_management/setup/agentless_scanning/update
  tag: 설명서
  text: Agentless Scanning 업데이트
- link: /security/cloud_security_management/troubleshooting/agentless_scanning
  tag: 설명서
  text: Agentless Scanning 문제 해결
title: Cloud Security Agentless Scanning
---
## 개요 {#overview}

Agentless Scanning은 Datadog Agent를 설치할 필요 없이 AWS, Azure 및 Google Cloud 인프라 내에 존재하는 취약성에 대한 가시성을 제공합니다. 클라우드 리소스에 대한 완전한 가시성을 확보하기 위한 첫 번째 단계로 Agentless Scanning을 활성화한 다음 더욱 깊이 있는 보안 및 관측 가능성 관련 컨텍스트를 파악할 수 있도록 핵심 자산에 Datadog Agent를 점진적으로 설치하는 것이 좋습니다.

Agentless 스캐너는 다음 두 가지 방법 중 하나로 실행할 수 있습니다.

- **Datadog 호스팅(SaaS)**: Datadog이 스캐너를 실행하며, 사용자는 Datadog에 계정 스캔 권한을 부여합니다. AWS만 지원합니다.
- **자체 호스팅**: 스캐너가 사용자의 클라우드 계정에서 실행됩니다.

두 모드 모두 동일한 스캔 엔진을 사용하며 동일한 발견 결과를 생성합니다.

<div class="alert alert-info">Agentless Scanning은 Cloud Security Vulnerabilities와 Misconfigurations가 모두 활성화된 상태로 Datadog Agent가 실행되는 호스트는 건너뜁니다. Agent가 있는 다른 호스트의 경우, Agentless Scanning은 Agent가 지원하지 않는 기능만 지원합니다. <a href="/security/cloud_security_management/troubleshooting/agentless_scanning#hosts-with-the-datadog-agent-are-not-scanned">문제 해결</a>을 참조하세요.</div>

## 스캐너 실행 위치 선택 {#choose-where-scanners-run}

{{< callout url="https://www.datadoghq.com/product-preview/agentless-saas-mode/" header="Datadog 호스팅(SaaS) Agentless Scanning은 미리 보기로 제공되고 있습니다." respect-site-support="false" >}}
Datadog 호스팅 스캐닝은 AWS 계정만 지원합니다.
{{< /callout >}}

| | Datadog 호스팅(SaaS) | 자체 호스팅 |
|---|---|---|
| 스캐너 실행 위치 | Datadog 인프라 내 | 사용자의 클라우드 계정 내 |
| 배포 항목 | 기존 Datadog 통합 역할에 연결된 관리형 IAM 정책 및 AWS 관리형 `SecurityAudit` 정책. CloudFormation 스택은 스택 배포 중에 Datadog API를 호출하는 Lambda 함수도 생성합니다. | 스캐너 인스턴스 및 해당 네트워킹; AWS의 경우 여기에는 오토스케일링 그룹의 EC2 인스턴스, VPC 및 NAT 게이트웨이가 포함됩니다 |
| 디스크 콘텐츠 읽기 위치 | Datadog 사이트 리전의 Datadog 스캔 환경 내([Datadog 호스팅 데이터 레지던시](#datadog-hosted-data-residency) 참조) | 사용자의 클라우드 계정 내 |
| 지원되는 클라우드 공급자 | AWS | AWS, Azure, Google Cloud |
| 스캐너 업데이트 | Datadog이 자동으로 스캐너를 업데이트함 | 사용자가 스캐너를 업데이트함 |
| 클라우드 공급자 인프라 비용 | 없음 | 컴퓨팅 및 네트워킹 비용이 클라우드 공급자 청구서에 표시됨 |
| 스캔 엔진 및 결과 | 두 모드 모두 동일 | 두 모드 모두 동일 |
| 스캔 빈도 | 12시간마다 | 12시간마다 |
| AWS 리소스 적용 범위 | 두 모드 모두 동일 | 두 모드 모두 동일 |
| Amazon S3용 Sensitive Data Scanner | 지원됨 | 지원됨 |
| 온디맨드 스캔 | 지원되지 않음 | AWS에 대해 지원됨 |
| Datadog 청구 | 두 모드 모두 동일 | 두 모드 모두 동일 |

### Datadog 호스팅(SaaS) Agentless Scanning을 사용하는 경우 {#when-to-use-datadog-hosted-saas-agentless-scanning}

다음 중 하나라도 해당하면 Datadog 호스팅 스캐닝을 사용하세요.

- 귀하의 계정에 컴퓨팅 또는 네트워킹 리소스를 배포하지 않고 스캔을 시작하려는 경우.
- 스캐너 인스턴스를 유지 관리, 업데이트 또는 모니터링하고 싶지 않은 경우.
- 각 리전에서 스캐너를 실행하는 데 드는 인프라 비용을 피하려는 경우.
- 스캐너를 업데이트하지 않아도 새로운 리소스 유형이 자동으로 지원되기를 원하는 경우.

### 자체 호스팅 Agentless Scanning을 사용하는 경우 {#when-to-use-self-hosted-agentless-scanning}

다음 중 하나라도 해당하면 자체 호스팅 스캐닝을 사용하세요.

- Azure 또는 Google Cloud 리소스를 스캔해야 하는 경우.
- 정책상 디스크 콘텐츠가 귀하의 클라우드 계정 내에 유지되어야 하는 경우.
- 데이터를 처리할 수 있는 리전이나 클라우드 공급자가 정책에 의해 제한되는 경우. Datadog 호스팅 스캔은 Datadog 사이트의 리전에서 데이터를 처리하며, 이는 리소스의 리전 및 클라우드 공급자와 다를 수 있습니다.
- 스캐너 버전이나 스캔 일정을 직접 제어하려는 경우.

### 두 모드 모두 사용 {#use-both-modes}

조직 전체에 대해 하나의 모드를 사용하는 대신 각 AWS 계정마다 모드를 선택할 수 있습니다. 예를 들어 대부분의 계정에서는 Datadog 호스팅 스캔을 사용하고, 디스크 콘텐츠를 클라우드 계정 내에 유지해야 하는 경우에는 자체 호스팅 스캐너를 사용할 수 있습니다.

이미 자체 호스팅 스캐너를 사용하는 계정을 전환하려면 [자체 호스팅에서 Datadog 호스팅(SaaS) Agentless Scanning으로 계정 이동][17]을 참조하세요.

## Datadog 호스팅(SaaS) Agentless Scanning {#datadog-hosted-scanning}

Datadog은 자체 인프라에서 스캐너를 실행합니다. 이 모드는 미리 보기로 제공되며 AWS만 지원합니다. 설정 지침은 [Agentless Scanning 활성화][19]를 참조하세요.

### Datadog 호스팅 스캔 작동 방식 {#datadog-hosted-how-it-works}

1. Datadog은 클라우드 공급자 API를 통해 귀하의 리소스를 검색합니다. 이 단계는 메타데이터만 읽습니다.
2. 귀하의 AWS 계정에서 Datadog은 스캔할 각 볼륨의 스냅샷을 생성합니다. 스냅샷은 귀하의 계정에 유지됩니다. Datadog은 스냅샷을 Datadog AWS 계정과 공유하거나 해당 계정으로 복사하지 않습니다.
3. Datadog은 Amazon EBS direct APIs를 사용하여 HTTPS를 통해 스냅샷의 블록을 읽습니다.
4. Datadog은 블록을 블록 장치로 스캔 샌드박스에 제공하며, 샌드박스는 파티션을 읽기 전용으로 마운트합니다.
5. 스캐너는 마운트된 파일 시스템을 분석하고 결과와 SBOM을 Datadog으로 전송합니다.
6. Datadog은 스냅샷을 삭제하고 샌드박스를 제거합니다.

각 스캔은 자체 커널을 가진 새로운 하드웨어 격리 microVM에서 실행되며, 스캔이 종료되면 Datadog이 이를 제거합니다. Datadog은 귀하의 인스턴스에서 코드를 실행하지 않습니다.

### Datadog 호스팅 스캔이 Datadog으로 전송하는 데이터 {#datadog-hosted-what-data-is-sent-to-datadog}

Datadog은 필요에 따라 스캔 환경에서 디스크 콘텐츠를 읽지만, 그 사본을 **보관하지** 않습니다. 결과와 SBOM만 Datadog에 유지됩니다.

### Datadog 호스팅 데이터 레지던시 {#datadog-hosted-data-residency}

스캔은 리소스가 위치한 리전이 아니라 조직에서 사용하는 Datadog 사이트의 리전에서 실행됩니다. 예를 들어 조직에서 EU1 사이트를 사용하는 경우, 리소스가 어떤 AWS 리전에 있든 상관없이 Datadog은 EU에서 리소스를 스캔합니다.

리소스가 Datadog 사이트와 다른 리전에 있는 경우 스캔 과정에서 국경 간 데이터 전송이 발생할 수 있습니다. 이러한 계정에 대해 스캔을 활성화하기 전에 개인정보 보호 요구 사항을 검토하세요. 데이터를 자체 클라우드 계정이나 리전에서 처리해야 하는 경우 자체 호스팅 스캔을 사용하세요.

### Datadog 호스팅 방식의 클라우드 공급자 비용 {#datadog-hosted-cost}

클라우드 공급자 청구서에 스캐너 인프라 비용이 발생하지 않으며 추가적인 Datadog 비용도 없습니다.

### Datadog 호스팅 클라우드 스토리지 스캔 {#datadog-hosted-cloud-storage-scanning}

설정 중에 Amazon S3 버킷에 대해 [Sensitive Data Scanner][8]를 활성화할 수 있습니다. Sensitive Data Scanner는 클라우드 스토리지에 있는 민감한 데이터를 카탈로그화하고 분류합니다.

Datadog 호스팅 스캔을 사용하면 Datadog은 디스크 콘텐츠와 동일한 방식으로 스캔 환경에서 S3 버킷의 콘텐츠를 읽습니다. Datadog은 객체 콘텐츠나 일치하는 데이터를 보관하지 **않습니다**. 각 일치 항목에 대해 Datadog은 위치(버킷, 객체 경로, 일치 규칙 및 객체 내 위치)만 저장합니다. 버킷에는 디스크보다 민감한 데이터가 더 많이 포함되어 있는 경우가 많으므로 Sensitive Data Scanner를 활성화하기 전에 데이터 처리 요구 사항을 검토하세요.

Sensitive Data Scanner는 선택 사항입니다. 이를 끄더라도 취약성 스캔을 위해 Datadog 호스팅 스캐닝을 계속 사용할 수 있습니다. 설정 후 끄려면 다음을 수행하세요.

- **CloudFormation**: Datadog에서 Sensitive Data Scanner를 끄세요. 자세한 지침은 [Sensitive Data Scanner 설정][20]을 참조하세요.
- **Terraform**: `datadog_agentless_scanning_aws_scan_options` 리소스에서 `sensitive_data` 값을 `false`로 설정한 다음 구성을 적용하세요.

### Datadog 호스팅 온디맨드 스캔 {#datadog-hosted-on-demand-scanning}

[On-Demand Scanning API][14]는 Datadog 호스팅 스캔에 사용할 수 없습니다. Datadog은 12시간마다 자동으로 리소스를 스캔합니다.

## 자체 호스팅 Agentless Scanning {#self-hosted-scanning}

스캐너는 사용자의 클라우드 계정에서 실행됩니다. 설정 지침은 [Agentless Scanning 활성화][18]를 참조하세요.

### 자체 호스팅 스캔 작동 방식 {#how-it-works}

다음 다이어그램에서는 자체 호스팅 Agentless Scanning이 작동하는 방식을 보여줍니다.

{{< img src="/security/agentless_scanning/how_agentless_works.png" alt="자체 호스팅 Agentless Scanning 작동 방식을 보여주는 다이어그램" width="90%" >}}

<!-- TODO(DOCS-16346): Replace with side-by-side diagram of both modes when available. -->

1. Datadog이 12시간 간격으로 자동화된 스캔을 예약하고 [Remote Configuration][2]을 통해 스캔할 리소스를 전송합니다.
   - [Cloud Security 평가 필터][15]가 구성된 경우, Agentless Scanning은 이러한 필터를 준수하며 구성된 기준과 일치하는 리소스만 스캔합니다.
2. 서버리스 함수(예: AWS Lambda)의 경우, 스캐너가 함수의 코드를 가져옵니다.
3. 스캐너가 실행 중인 VM 인스턴스에서 사용되는 볼륨의 스냅샷을 생성합니다. 스냅샷 또는 함수 코드를 사용하여 스캐너는 SBOM(패키지 및 종속성 목록)을 생성합니다.
4. SBOM 및 호스트 메타데이터가 Datadog으로 전송됩니다. 스냅샷, 디스크 콘텐츠, 컨테이너 이미지를 포함한 기타 모든 데이터는 사용자 인프라에 유지됩니다. 스냅샷은 삭제됩니다.
5. Datadog이 SBOM을 사용하여 리소스의 알려진 취약성을 식별합니다.

이 아키텍처는 다음을 제공합니다.
- **데이터 개인정보 보호**: 디스크 콘텐츠, 컨테이너 이미지 및 민감한 데이터가 사용자의 클라우드 계정 내에 유지됩니다. 패키지 메타데이터(SBOM)와 호스트 메타데이터만 Datadog으로 전송됩니다.
- **데이터 레지던시**: 스냅샷과 디스크 콘텐츠는 사용자의 클라우드 계정을 벗어나지 않으므로 데이터 주권 요구 사항을 간편하게 준수할 수 있습니다.
- **규정 준수**: 스캔 데이터가 사용자 경계 내에 유지됨을 감사자가 검증할 수 있습니다.

데이터 개인정보 보호에 대한 자세한 내용은 [자체 호스팅 스캔이 Datadog으로 전송하는 데이터](#what-data-is-sent-to-datadog)를 참조하세요.

<div class="alert alert-info">
  <ul>
    <li>스캐너는 사용자의 인프라 내에서 별도의 VM으로 작동하여 기존 시스템 및 리소스에 미치는 영향을 최소화합니다.</li>
    <li>AWS의 경우, 스캐너 인스턴스는 워크로드에 따라 자동으로 확장됩니다. 스캔할 리소스가 없으면 클라우드 공급자 비용을 최소화하기 위해 스캐너가 0으로 줄어듭니다.</li>
    <li>스캐너는 기밀 정보나 개인 정보를 사용자 인프라 외부로 전송하지 않고 호스트에서 패키지 목록을 안전하게 수집합니다.</li>
    <li>스캐너는 클라우드 공급자 API 사용을 제한하여 속도 제한에 도달하지 않도록 하며, 필요한 경우 지수 백오프를 사용합니다.</li>
    <li>스캐너 인스턴스는 24시간마다 자동으로 로테이션되어 최신 이미지를 실행합니다.</li>
  </ul>
</div>

### 자체 호스팅 스캔이 Datadog으로 전송하는 데이터 {#what-data-is-sent-to-datadog}

분석을 위해 디스크 스냅샷을 환경 외부로 복사하는 대신, 데이터를 비공개로 유지하기 위해 Datadog은 **사용자의 클라우드 계정 내부**에 경량 스캔 인프라를 배포합니다. Agentless Scanning은 리소스의 스냅샷을 생성하여 로컬에서 분석하고, 분석이 완료되면 스냅샷을 삭제합니다. Datadog으로 호스트 메타데이터와 패키지 및 종속성 목록이 포함된, 생성된 소프트웨어 자재 명세서(SBOM)만 전송합니다. 원시 데이터, 디스크 콘텐츠 및 컨테이너 이미지는 절대 사용자 환경을 벗어나지 않습니다.

Agentless 스캐너는 OWASP [cycloneDX][3] 형식을 사용하여 패키지 목록을 Datadog으로 전송합니다. 기밀 정보나 비공개 개인 정보는 절대 사용자 인프라 외부로 전송되지 않습니다.

스캐너는 다음을 전송하지 **않습니다**.
- 시스템 및 패키지 구성
- 암호화 키 및 인증서
- 로그 및 감사 추적
- 민감한 비즈니스 데이터

### 자체 호스팅 클라우드 공급자 비용 {#cloud-service-provider-cost}

자체 호스팅 스캐너는 사용자의 클라우드 계정 내부에서 실행되므로 컴퓨팅 및 네트워킹 비용이 클라우드 공급자 청구서에 표시됩니다.

비용을 절감하려면 다음과 같이 하세요.
- 호스트가 150개를 초과하는 각 리전에 스캐너를 배포합니다. 리전별 스캐너는 리전 간 데이터 전송을 피하므로 원격 리전에서 해당 호스트를 스캔하는 것보다 더 비용 효율적입니다.
- Terraform과 함께 [권장 구성][13]을 사용하여 리전당 하나의 스캐너를 배포합니다.
- 대규모 다중 리전 배포의 경우, 배포 토폴로지 선택에 대한 지침은 [Agentless Scanning 배포][16]를 참조하세요.

### 스캐너 액세스 제한 {#restrict-scanner-access}

스캐너 인스턴스에는 스냅샷을 생성 및 복사하고 볼륨 정보를 조회할 수 있는 [권한][4]이 필요합니다. 스캐너를 보호하기 위해 다음 가이드라인을 따르는 것이 좋습니다.

- 스캐너 인스턴스에 대한 액세스 권한을 관리 사용자로 제한하세요.
- 스캐너 권한을 최소 권한 원칙에 따라 스캔에 필요한 최소한으로 제한하세요.
- 스캐너와 Datadog 간의 모든 데이터 전송을 HTTPS로 암호화하세요.
- 무인 보안 업데이트를 활성화하고 24시간마다 인스턴스를 자동으로 로테이션하세요.
- 스캐너 인스턴스에 대한 인바운드 액세스를 허용하지 마세요(보안 그룹 제한).

### 자체 호스팅 클라우드 스토리지 스캔 {#cloud-storage-scanning}

배포 중이나 설정 후에 Agentless Scanning 리소스에 대해 [Sensitive Data Scanner][8]를 활성화할 수 있습니다. Sensitive Data Scanner는 클라우드 스토리지(예: Amazon S3 버킷)에 있는 민감한 데이터를 카탈로그화하고 분류합니다. 이 스캐너는 민감한 데이터를 Datadog으로 전송하지 않으면서 사용자 환경에 있는 데이터 저장소와 해당 파일만 읽습니다.

### 자체 호스팅 온디맨드 스캔 {#on-demand-scanning}

기본적으로 Agentless Scanning은 12시간마다 자동으로 리소스를 스캔합니다. AWS의 경우 On-Demand Scanning API를 사용하여 특정 리소스(호스트, 컨테이너, Lambda 함수 또는 S3 버킷)에 대한 즉시 스캔을 트리거할 수도 있습니다. 자세한 내용은 [On-Demand Scanning API][14] 설명서를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_security_management/setup/agentless_scanning#setup
[2]: /ko/remote_configuration
[3]: https://cyclonedx.org/
[4]: /ko/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=self_hosted#prerequisites
[5]: https://app.datadoghq.com/security/csm/vm
[6]: #terraform
[7]: mailto:success@datadoghq.com
[8]: /ko/security/sensitive_data_scanner
[9]: /ko/security/cloud_security_management
[10]: /ko/remote_configuration
[11]: /ko/security/sensitive_data_scanner/scanning_rules/library_rules/
[13]: /ko/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted
[14]: /ko/api/latest/agentless-scanning/#create-aws-on-demand-task
[15]: /ko/security/cloud_security_management/guide/resource_evaluation_filters
[16]: /ko/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted
[17]: /ko/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=datadog_hosted#move-an-account-from-self-hosted-to-datadog-hosted-scanning
[18]: /ko/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=self_hosted
[19]: /ko/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=datadog_hosted
[20]: /ko/security/sensitive_data_scanner/setup/