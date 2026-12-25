---
description: Cloudcraft의 Security 오버레이를 사용하여 아키텍처의 보안 노출, 잘못된 구성 및 취약점을 식별하세요.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: 설명서
  text: 인프라 오버레이
- link: /datadog_cloudcraft/overlays/observability/
  tag: 설명서
  text: Agent 오버레이
- link: /datadog_cloudcraft/overlays/ccm/
  tag: 설명서
  text: Cloud Cost Management 오버레이
- link: /security/
  tag: 설명서
  text: Cloud Security
title: Security
---
## 개요 {#overview}

<div class="alert alert-info">Security 오버레이는 vSphere 계정에서 사용할 수 없습니다.</div>

Security 오버레이는 아키텍처의 잠재적인 보안 노출을 강조 표시하며 리소스를 리전, VPC 및 보안 그룹별로 그룹화합니다. 이 오버레이는 Cloud Security에서 감지한 보안 발견 결과를 표시하여 다음을 수행할 수 있도록 지원합니다.

- 인프라 다이어그램에서 직접 보안 문제 식별
- 맥락 내에서 발견 결과 분석을 통해 수정 우선순위 지정:
  - 구성 오류
  - ID 및 접근 권한 관련 위험
  - 민감한 데이터(S3 버킷만 해당)
- 애플리케이션 배포 전 보안 상태 평가

이 보기는 모의 해킹이나 보안 감사 중에 공격 표면을 매핑하는 데 이상적입니다. 다이어그램을 간결하게 유지하기 위해 EBS 볼륨 및 NAT 게이트웨이와 같은 구성 요소는 제외됩니다. 

## 잘못된 구성 및 ID·접근 권한 관련 위험 조사 {#investigate-misconfigurations-and-identity-risks}

기본적으로 Security 오버레이는 심각도가 중요, 높음 또는 중간인 잘못된 구성이나 ID·접근 권한 관련 위험을 표시하며, 다이어그램 오른쪽 하단의 범례에서 필터링할 수 있습니다. 다이어그램 상단의 {{< ui >}}Misconfigurations{{< /ui >}}, {{< ui >}}Vulnerabilities{{< /ui >}}, {{< ui >}}Identity Risks{{< /ui >}} 및 {{< ui >}}Sensitive Data{{< /ui >}} 버튼을 사용하여 발견 유형 간에 전환하세요.

발견 결과가 있는 리소스를 클릭하여 미니 패널을 열고 {{< ui >}}View Full Details{{< /ui >}}을 클릭하면 더 자세한 내용이 포함된 측면 패널이 열려 다이어그램을 벗어나지 않고도 심층적인 조사가 가능합니다. {{< ui >}}Investigate{{< /ui >}}를 클릭하여 발견 결과에 대한 자세한 맥락을 파악하고 수정 방법을 알아보세요.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_misconfigurations_4.png" alt="Misconfigurations가 선택되고 리소스 측면 패널이 열려 있는 Cloudcraft의 Security 오버레이로, Security 오버레이 버튼과 Investigate 버튼이 강조 표시되어 있습니다." style="width:100%;" >}}

## 민감한 데이터 조사 {#investigate-sensitive-data}

**참고**: 민감한 데이터 보기는 AWS 계정에서만 사용할 수 있습니다.

S3 버킷에 대한 민감한 데이터 일치 항목을 볼 수 있습니다. 일치 항목이 있는 버킷을 클릭하여 일치 항목 수가 포함된 미니 패널을 열고, {{< ui >}}View Full Details{{< /ui >}}를 클릭하여 민감한 데이터 일치 항목이 있는 버킷의 파일이 나열된 측면 패널을 엽니다. 파일 이름 위에 마우스를 올리고 {{< ui >}}Inspect in AWS{{< /ui >}} 버튼을 클릭합니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_sensitive_data_4.png" alt="Cloudcraft의 Security 오버레이에서 Sensitive Data가 선택되고 S3 버킷의 측면 패널이 열려 있으며, Sensitive Data 탭과 Inspect in AWS 버튼이 강조 표시되어 있습니다." style="width:100%;" >}}

## 취약점 조사 {#investigate-vulnerabilities}

EC2 인스턴스와 관련된 보안 취약점 일치 항목을 봅니다. 일치하는 취약점이 있는 인스턴스를 클릭하여 심각도별 취약점 수가 포함된 미니 패널을 열고, {{< ui >}}View Full Details{{< /ui >}}을 클릭하여 심각도, 영향을 받는 패키지, 익스플로잇 상태를 포함한 자세한 취약점 데이터가 있는 측면 패널을 엽니다. 더 자세한 분석을 원하면 {{< ui >}}Investigate{{< /ui >}}를 클릭하여 취약점에 대한 자세한 맥락을 파악하고 수정 방법을 알아보세요.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_vuln_4.png" alt="Cloudcraft의 Security 오버레이에서 Vulnerabilities가 선택되고 EC2 인스턴스 측면 패널이 열려 있으며, Vulnerabilities 버튼과 Investigate 버튼이 강조 표시되어 있습니다." style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}