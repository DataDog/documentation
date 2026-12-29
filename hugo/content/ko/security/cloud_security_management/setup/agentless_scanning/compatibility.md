---
aliases:
- /ko/security/cloud_security_management/agentless_scanning/compatibility
title: Agentless Scanning 호환성
---
## 이용 가능 여부 {#availability}

Agentless Scanning은 AWS, Azure, Google Cloud에서 지원됩니다. Datadog 호스팅 스캔은 AWS에서만 지원됩니다. 자세한 내용은 [스캐너 실행 위치 선택][19]을 참조하세요.

잘못된 구성 및 Identity Risks의 적용 범위에 대해서는 [클라우드 통합][20]을 참조하세요. 모든 Cloud Security 기능에 대한 개요는 [Cloud Security 적용 범위 및 데이터 수집 방법][21]을 참조하세요.

Agentless 스캔은 OCI에서 지원되지 않습니다. 다음 표는 각 클라우드 공급자에 대해 Agentless 스캔이 지원하는 자산 및 기술을 요약합니다.

| 구성 요소                                       | AWS                                                                                                                           | Azure                                                                                                                                                                             | Google Cloud                                                                                                                                                                                                                       |
|-------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 운영 체제                                | Linux, Windows Server 2016 이상, Windows 10 이상                                                                      | Linux, Windows Server 2016 이상, Windows 10 이상                                                                                                                          | Linux, Windows Server 2016 이상, Windows 10 이상                                                                                                                                   |
| 호스트 파일 시스템                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                            | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                                                        |
| 패키지 관리자                                 | Deb(debian, ubuntu) <br> RPM(amazon-linux, fedora, redhat, centos) <br> APK(alpine)                                        | Deb(debian, ubuntu) <br> RPM(fedora, redhat, centos) <br> APK(alpine)                                                                                                          | Deb(debian, ubuntu) <br> RPM(fedora, redhat, centos) <br> APK(alpine)                                                                                                                                                  |
| 암호화                                      | AWS </br> 암호화되지 않음 </br> 암호화됨 - 플랫폼 관리형 키(PMK) 및 고객 관리형 키(CMK)                             | 암호화됨 - 플랫폼 관리형 키(PMK): Azure Disk Storage 서버 측 암호화, 호스트 내 암호화 </br> **참고**: 암호화됨 - 고객 관리형 키(CMK)는 **지원되지** 않음 | 암호화됨 - 플랫폼 관리형 키(PMK): Persistent Disk 암호화, Confidential VM </br> **참고**: 암호화됨 - 고객 관리형 암호화 키(CMEK) 및 고객 제공 암호화 키(CSEK)는 **지원되지** 않음 |
| 컨테이너 런타임                               | Docker, containerd </br> **참고**: CRI-O는 **지원되지** 않음                                                                 | Docker, containerd </br> **참고**: CRI-O는 **지원되지** 않음                                                                                                                     | Docker, containerd </br> **참고**: CRI-O는 **지원되지** 않음                                                                                                                                                            |
| Serverless                                      | AWS Lambda <br> AWS Fargate for ECS                                                                                           | Azure Functions, Azure Container Apps, Azure Container Instances<br />**참고**: 최신 Agentless 스캐너가 필요합니다. [Agentless Scanning 업데이트][17]를 참조하세요.                                     | Cloud Run, Cloud Functions                                                                                                                          |
| Kubernetes                                      | EKS on EC2 nodes </br> EKS on Fargate </br> **참고**: EKS on Fargate의 경우 [Datadog Cluster Agent][18]를 설치해야 합니다. | AKS on VMs, Virtual Machine Scale Sets(VMSS), Azure Container Instances(ACI) </br> **참고**: AKS on ACI의 경우 [Datadog Cluster Agent][18]를 설치해야 합니다. | GKE Standard 및 GKE Autopilot </br> **참고**: GKE Autopilot의 경우 [Datadog Cluster Agent][18]를 설치해야 합니다.                                                              |
| 애플리케이션 언어(호스트 및 컨테이너 내) | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                           | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                                                                               | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                                                                                                                       |
| 컨테이너 레지스트리                            | Amazon ECR(퍼블릭 및 프라이빗): 실행 중인 컨테이너 이미지와 최근 푸시되어 저장된 이미지 1,000개를 스캔합니다.                      | ACR: 실행 중인 컨테이너 이미지만 스캔합니다.<br />**참고:** 레지스트리에 저장된 이미지의 스캔은 지원되지 않습니다. 요청하려면 [Datadog 지원팀][16]에 문의하세요.   | Google Artifact Registry: 실행 중인 워크로드의 이미지와 마지막으로 푸시된 저장된 이미지 1,000개를 스캔합니다.<br />지원되는 레지스트리 전체 목록은 [컨테이너 이미지 레지스트리](#container-image-registries) 섹션을 참조하세요.                                                                                                                                        |
| 호스트 이미지                                     | AMI                                                                                                                           | 지원되지 않음                                                                                                                                                                     | 지원되지 않음                                                                                                                                                                                                             |
| 민감한 데이터(SDS)                            | S3                                                                                                                            | 지원되지 않음                                                                                                                                                                     | 지원되지 않음                                                                                                                                                                                                             |

**참고**: AMI는 Datadog의 AWS 통합을 사용하는 계정에 저장해야 합니다. 그렇지 않으면 Datadog이 AMI의 기본 Amazon Elastic Block Store(EBS) 스냅샷을 읽을 수 없으므로 AMI를 스캔하거나 보고할 수 없습니다.

## Linux 배포판 {#linux-distributions}

다음 Linux 배포판에서 호스트 및 컨테이너 스캔이 지원됩니다.

| 운영 체제         | 지원 버전                                  | 패키지 관리자 | 보안 권고                                                                                       |
|--------------------------|-----------------------------------------------------|------------------|-----------------------------------------------------------------------------------------------------------|
| Alpine Linux             | 2.2-2.7, 3.0~3.19(edge는 지원되지 않음)           | apk              | [https://secdb.alpinelinux.org/][1]                                                                       |
| Wolfi Linux              | 해당 없음                                                 | apk              | [https://packages.wolfi.dev/os/security.json][2]                                                          |
| Chainguard               | 해당 없음                                                 | apk              | [https://packages.cgr.dev/chainguard/security.json][3]                                                    |
| Red Hat Enterprise Linux | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] 및 [https://www.redhat.com/security/data/oval/v2/][5] |
| CentOS                   | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] 및 [https://www.redhat.com/security/data/oval/v2/][5] |
| AlmaLinux                | 8, 9                                                | dnf/yum/rpm      | [https://errata.almalinux.org/][6]                                                                        |
| Rocky Linux              | 8, 9                                                | dnf/yum/rpm      | [https://download.rockylinux.org/pub/rocky/][7]                                                           |
| Oracle Linux             | 5, 6, 7, 8                                          | dnf/yum/rpm      | [https://linux.oracle.com/security/oval/][8]                                                              |
| CBL-Mariner              | 1.0, 2.0                                            | dnf/yum/rpm      | [https://github.com/microsoft/CBL-MarinerVulnerabilityData/][9]                                           |
| Amazon Linux             | 1, 2, 2023                                          | dnf/yum/rpm      | [https://alas.aws.amazon.com/][10]                                                                        |
| openSUSE Leap            | 42, 15                                              | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| SUSE Linux Enterprise    | 11, 12, 15                                          | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| Photon OS                | 1.0, 2.0, 3.0, 4.0                                  | tdnf/yum/rpm     | [https://packages.vmware.com/photon/photon_cve_metadata/][12]                                             |
| Debian GNU/Linux         | 7, 8, 9, 10, 11, 12(unstable/sid는 지원되지 않음) | apt/dpkg         | [https://security-tracker.debian.org/tracker/][13] 및 [https://www.debian.org/security/oval/][14]        |
| Ubuntu                   | Canonical에서 지원하는 모든 버전                 | apt/dpkg         | [https://ubuntu.com/security/cve][15]                                                                     |

## 애플리케이션 라이브러리 {#application-libraries}

컨테이너 이미지, Lambda 함수, 호스트에서 실행 중인 컨테이너의 취약성 스캔에는 다음과 같은 애플리케이션 언어와 라이브러리가 지원됩니다.

| 언어 | 지원되는 패키지 관리자 | 지원되는 파일                                                      |
|----------|---------------------------|----------------------------------------------------------------------|
| Ruby     | bundler                   | Gemfile.lock, gemspec                                                |
| .NET     | nuget                     | packages.lock.json, packages.config, .deps.json, *packages.props     |
| Go       | mod                       | Binaries built by Go, go.mod                                         |
| Java     | Gradle, Maven             | pom.xml, *gradle.lockfile, JAR/WAR/PAR/EAR(pom.properties 포함)     |
| Node.js  | npm, pnpm, yarn           | package-lock.json, yarn.lock, pnpm-lock.yaml, package.json           |
| PHP      | composer                  | composer.lock                                                        |
| Python   | pip, poetry               | pipfile.lock, poetry.lock, egg package, wheel package, conda package |

## 컨테이너 이미지 레지스트리 {#container-image-registries}

레지스트리 스캔 지원은 Datadog이 레지스트리에 액세스하는 방식에 따라 다릅니다. Datadog은 일부 레지스트리에 저장된 이미지를 직접 열거하고 스캔할 수 있습니다. 다른 레지스트리는 워크로드에서 이미 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔하기 위해 인증된 풀(authenticated pull)이 필요합니다.

| 레지스트리                                                                        | 스캔 유형            | 참고                                                                                                                                                    |
|----------------------------------------------------------------------------------|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Amazon ECR(퍼블릭 및 프라이빗)                                                   | 저장된 이미지 및 실행 중인 이미지  | 실행 중인 컨테이너 이미지**와** 마지막으로 푸시된 저장된 이미지 1,000개를 스캔합니다(날짜 기준).<br />**참고**: 스캔하는 저장된 이미지의 수를 늘리려면 [Datadog 지원팀][16]에 문의하세요. |
| Google Artifact Registry(GAR)(레거시 Google Container Registry(`gcr.io`) 호스트 이름으로 푸시된 이미지 포함) | 저장된 이미지 및 실행 중인 이미지  | 실행 중인 워크로드(Cloud Run, GKE)와 연결된 이미지**및** 마지막으로 푸시된 저장된 이미지 1,000개를 스캔합니다(날짜 기준).                                           |
| Azure Container Registry(ACR)                                                    | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.<br />**참고**: 레지스트리에 저장된 이미지의 스캔은 지원되지 않습니다. 요청하려면 [Datadog 지원팀][16]에 문의하세요. |
| Docker Hub                                                                        | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.                                                                                 |
| GitHub Container Registry(GHCR)                                                  | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.                                                                                 |
| Quay (`quay.io`)                                                                  | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.                                                                                 |
| Microsoft Container Registry(MCR)                                                | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.                                                                                 |
| Kubernetes 레지스트리(`registry.k8s.io`)                                           | 인증된 풀   | 워크로드에서 실행 중이거나 스캔된 노드에 캐시된 이미지를 스캔합니다.                                                                                 |

**참고**: 자체 호스팅 레지스트리는 지원되지 않습니다.

레지스트리에서 컨테이너 이미지를 스캔하려면 다음과 함께 Agentless를 설치해야 합니다.
  - CloudFormation Integrations >= v2.0.8
  - Terraform Agentless Module >= v0.11.7

## 컨테이너 런타임 {#container-runtimes}

다음 컨테이너 런타임이 지원됩니다.

- containerd: v1.5.6 이상
- Docker

**컨테이너 관찰 참고 사항**: Agentless Scanning을 실행하려면 압축되지 않은 컨테이너 이미지 레이어가 필요합니다. 해결 방법으로 containerd 구성 파일에서 구성 옵션 `discard_unpacked_layers=false`을 설정할 수 있습니다.

[1]: https://secdb.alpinelinux.org/
[2]: https://packages.wolfi.dev/os/security.json
[3]: https://packages.cgr.dev/chainguard/security.json
[4]: https://www.redhat.com/security/data/metrics/
[5]: https://www.redhat.com/security/data/oval/v2/
[6]: https://errata.almalinux.org/
[7]: https://download.rockylinux.org/pub/rocky/
[8]: https://linux.oracle.com/security/oval/
[9]: https://github.com/microsoft/CBL-MarinerVulnerabilityData/
[10]: https://alas.aws.amazon.com/
[11]: http://ftp.suse.com/pub/projects/security/cvrf/
[12]: https://packages.vmware.com/photon/photon_cve_metadata/
[13]: https://security-tracker.debian.org/tracker/
[14]: https://www.debian.org/security/oval/
[15]: https://ubuntu.com/security/cve
[16]: /ko/help
[17]: /ko/security/cloud_security_management/setup/agentless_scanning/update
[18]: /ko/containers/cluster_agent/setup/
[19]: /ko/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
[20]: /ko/security/cloud_security_management/setup/cloud_integrations/
[21]: /ko/security/cloud_security_management/setup/coverage_data_collection_methods/