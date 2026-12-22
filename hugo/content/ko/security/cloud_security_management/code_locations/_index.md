---
description: Cloud Security 구성 오류 탐지 결과를 영향을 받는 리소스를 정의하는 코드형 인프라(IaC)에 연결하여 소스에서
  수정할 수 있습니다.
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: 설명서
  text: Cloud Security Misconfigurations
- link: /source_code/
  tag: 설명서
  text: Source Code Integration 설정
- link: /security/cloud_security_management/review_remediate/workflows/
  tag: 설명서
  text: Workflow Automation을 통한 수정 자동화
products:
- icon: cloud-security-management
  name: Cloud Security Misconfigurations
  url: /security/cloud_security_management/misconfigurations/
title: 코드 위치
---
{{< product-availability >}}

## 개요 {#overview}

Cloud Security 구성 오류 탐지 결과는 S3 버킷과 같은 라이브 클라우드 리소스에서 시작됩니다. 다음 질문은 일반적으로 해당 버킷이 코드베이스의 어디에 정의되어 있는지이며, 이를 통해 소스에서 수정할 수 있습니다. 코드 위치는 탐지 결과를 리소스를 생성한 코드형 인프라(IaC)에 연결하여 이 질문에 답하므로, 다음에 IaC가 적용될 때 수정 사항이 되돌려지지 않고 유지됩니다.

코드 위치는 IaC에 정의된 리소스에만 적용됩니다. 런타임에 생성된 리소스(CLI, 클라우드 콘솔 또는 SDK를 통해)는 연결할 코드가 없습니다.

### 지원되는 IaC 형식 {#supported-iac-formats}

- Terraform

### 코드 위치에 표시되는 정보 {#what-a-code-location-shows}

Datadog이 탐지 결과에 대한 코드 위치를 확인하면 탐지 결과 사이드 패널에 리소스를 정의하는 저장소, 파일, 라인이 표시되며, 소스 제어 공급자의 해당 라인에 대한 링크와 파일에 대한 책임이 있는 코드 소유자가 표시됩니다.

{{< img src="security/csm/code_location_misconfiguration.png" alt="리소스를 정의하는 저장소, 파일, 라인 및 코드 소유자를 보여주는 구성 오류 탐지 결과 사이드 패널" style="width:100%;" >}}

## 전제 조건 {#prerequisites}

구성 오류 탐지 결과에서 코드 위치를 확인하려면 다음이 필요합니다.

- [Cloud Security 구성 오류][1]가 스캔하려는 클라우드 계정에 대해 활성화되어 탐지 결과가 생성되어야 합니다.
- [Source Code Integration][2]이 IaC가 포함된 저장소에 연결되어야 합니다. Datadog은 연결된 저장소에서 지원되는 IaC 파일을 인덱싱하여 각 리소스가 정의된 위치를 확인합니다.

두 설정이 모두 완료되면 Datadog은 지원되는 리소스에 대한 코드 위치를 자동으로 확인합니다. 클라우드 인프라를 관리하는 저장소를 더 많이 연결할수록 커버리지가 증가합니다.

## 코드 위치 커버리지 개선 {#improve-code-location-coverage}

Datadog은 IaC 도구가 유지 관리하는 상태를 읽을 수 있을 때 코드 위치를 가장 안정적으로 확인합니다. 상태는 클라우드 계정의 각 리소스를 이를 선언하는 코드 블록에 매핑하며, 이를 통해 Datadog은 확실한 일치 항목을 찾습니다. 상태 정보가 없으면 Datadog은 리소스 이름과 속성에서 일치 항목을 추론하므로 더 적은 수의 탐지 결과에 대해서만 코드 위치를 확인합니다.

### Terraform 상태 파일 {#terraform-state-files}

Terraform 상태를 Amazon S3에 저장하는 경우, [Agentless Scanning][9]을 활성화하세요. Agentless Scanning은 S3 버킷에서 상태 파일을 찾는 데 필요한 읽기 액세스 권한을 이미 가지고 있으므로, 추가 구성이 필요하지 않습니다. Datadog은 각 상태 파일에서 코드 위치를 확인하는 데 필요한 필드만 읽습니다.

## 탐지 결과의 코드 위치 확인 {#view-the-code-location-for-a-finding}

1. [Misconfigurations findings][3] 페이지로 이동합니다.
2. 결과를 선택하여 측면 패널을 엽니다.
3. **Where (IAC)** 섹션에서 리소스가 정의된 저장소, 파일 및 줄을 검토합니다.
4. 파일을 클릭하여 소스 제어 공급자의 정확한 줄을 열거나, 나열된 코드 소유자를 검토하여 파일을 소유한 팀을 식별합니다.

## 코드 위치별로 결과 필터링 {#filter-findings-by-code-location}

Datadog이 소스 코드로 추적할 수 있는 탐지 결과에 집중하려면 Misconfigurations findings 페이지에서 `@code_location.filename:*`을 검색하세요. 이는 코드 위치가 확인된 모든 구성 오류를 반환하며, 사실상 코드에서 수정할 수 있는 항목을 보여줍니다.

결과를 더 좁힐 수 있습니다. 예를 들면 다음과 같습니다.

- `@code_location.filename:*.tf`은 코드 위치가 Terraform 파일에 있는 결과를 반환합니다.
- `@code_location.filename:*network*` 네트워크 모듈에 정의된 결과를 반환합니다.

## 소스 코드에서 수정 {#remediate-in-source-code}

잘못 구성된 리소스를 정의하는 코드를 찾은 후, 다음과 같은 여러 방법으로 수정할 수 있습니다.

- **AI를 사용한 수정**: 탐지 결과에서 **Remediate with AI**를 클릭하여 수정 작업을 [Bits Code][7]에 맡기거나, 이미 사용 중인 코딩 Agent에 수정 프롬프트를 복사하세요. [AI를 사용한 수정][8]을 참조하세요.
- **적절한 팀으로 라우팅**: 탐지 결과에 표시된 코드 소유자를 사용하여 해당 파일을 소유한 팀에 수정을 할당하거나, 티켓팅 도구에서 [티켓을 생성][4]하세요.
- **자동화된 수정**: [Workflow Automation][5]을 사용하여 사람의 승인 여부와 관계없이 자동화된 수정 워크플로우를 구축하세요.

잘못된 구성이 귀하의 환경에 적용되지 않거나 허용된 위험인 경우, 대신 [음소거][6]할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_security_management/misconfigurations/
[2]: /ko/source_code/
[3]: https://app.datadoghq.com/security/csm/misconfigurations-and-attack-paths
[4]: /ko/security/ticketing_integrations/
[5]: /ko/security/cloud_security_management/review_remediate/workflows/
[6]: /ko/security/cloud_security_management/review_remediate/mute_issues/
[7]: /ko/bits_ai/bits_code/
[8]: /ko/security/cloud_security_management/review_remediate/remediate_with_ai/
[9]: /ko/security/cloud_security_management/setup/agentless_scanning/