---
aliases:
- /ko/security_platform/cspm/configuration_rules
- /ko/security/cspm/configuration_rules
- /ko/security/cspm/detection_rules
- /ko/security/cspm/compliance_rules
- /ko/security/misconfigurations/compliance_rules
further_reading:
- link: /security/cloud_security_management/misconfigurations
  tag: 설명서
  text: Cloud Security Misconfigurations 시작하기
- link: /security/cloud_security_management/misconfigurations/custom_rules/
  tag: 설명서
  text: 사용자 지정 규칙
- link: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/
  tag: 설명서
  text: 잘못된 구성 보고서
title: Cloud Security Misconfigurations 규정 준수 규칙 관리
---
Cloud Security Misconfigurations [기본 제공 규정 준수 규칙][1]은 클라우드 리소스의 구성을 평가하고 잠재적인 잘못된 구성을 식별하여 즉시 수정 조치를 취할 수 있도록 합니다.

규정 준수 규칙은 모든 Datadog Security 규정 준수 규칙과 동일한 [조건부 논리][2]를 따릅니다. Cloud Security Misconfigurations의 경우 각 규칙은 하나 이상의 [규정 준수 프레임워크 또는 업계 벤치마크][4] 내 제어 항목에 매핑됩니다.

Cloud Security Misconfigurations는 다음 규칙 유형을 사용하여 클라우드 인프라의 구성을 검증합니다.

- [**클라우드 구성**][1]: 이 규정 준수 규칙은 클라우드 환경 내 리소스의 구성을 분석합니다. 예를 들어, [CloudFront 배포는 암호화되어야 함][3] 규칙은 Amazon CloudFront 배포가 통신 보안을 위해 HTTPS를 강제하는지 여부를 평가합니다.
- [**인프라 구성**][5] 검사는 다음을 평가합니다.
  - **Containers 및 Kubernetes 클러스터**: Docker 및 Kubernetes에 대한 CIS 규정 준수 벤치마크의 규칙을 사용합니다.
  - **Linux 워크로드**: Ubuntu, Red Hat, Amazon Linux, AlmaLinux를 포함한 Linux 배포판에 대한 CIS 호스트 벤치마크를 사용합니다.

    Cloud Security Misconfigurations는 Agent가 지원하는 Linux 배포판의 하위 세트를 지원합니다. 자세한 내용은 [지원되는 플랫폼][6]을 참조하세요.

  {{% cloud-sec-cloud-infra %}}

## 기본 규정 준수 규칙 탐색 {#explore-default-compliance-rules}

클라우드 공급자별로 기본 규정 준수 규칙을 필터링하려면 다음 단계를 따르세요.

1. [**Misconfiguration Rules**][13] 페이지로 이동합니다.
2. **Tag** 패싯에서 다음 값 중 하나를 선택합니다.
    - **AWS**: `cloud_provider:aws`
    - **Azure**: `cloud_provider:azure`
    - **Google Cloud**: `cloud_provider:gcp`
    - **OCI**: `cloud_provider:oci`
    - **Docker**: `framework:cis-docker`
    - **Kubernetes**: `framework:cis-kubernetes`

## 각 규칙이 환경을 스캔하는 방식 사용자 지정 {#customize-how-your-environment-is-scanned-by-each-rule}

현재 클라우드 구성 쿼리를 직접 사용자 지정하는 기능은 지원되지 않지만 각 규칙이 환경을 스캔하는 방식은 사용자 지정할 수 있습니다.

[Rules][13] 페이지에서 규칙을 선택하여 세부 정보 페이지를 여세요. **Exclude benign activity with suppression queries** 아래에서 규칙이 환경을 스캔하는 방식에 대한 필터링 논리를 설정하세요.

예를 들어, **This rule will not generate a misconfiguration if there is a match with any of the following suppression queries** 기능을 사용하여 `env:staging` 태그가 지정된 리소스를 제외할 수 있습니다. 또한 **Only generate a misconfiguration if there is a match with any of the following queries** 기능을 사용하여 특정 규칙의 범위를 `compliance:pci` 태그가 지정된 리소스로 제한할 수 있습니다.

규칙을 사용자 지정한 후 페이지 하단의 **Update Rule**을 클릭하여 변경 사항을 적용하세요.

{{< img src="security/cspm/frameworks_and_benchmarks/never-trigger-misconfiguration.png" alt="규칙의 범위에 포함하거나 범위에서 제외할 태그를 선택하여 환경이 스캔되는 방식 사용자 지정" >}}

## 사용자 지정 규칙 생성 {#create-custom-rules}

보안 태세를 평가하기 위해 환경에 적용되는 규칙을 확장하는 사용자 지정 규칙을 생성할 수 있습니다. 기본 탐지 규칙을 복제하고 복사본을 편집할 수도 있습니다(Google Cloud 전용). 자세한 내용은 [사용자 지정 규칙][20]을 참조하세요.

## 규칙 지원 중단 {#rule-deprecation}

높은 충실도의 신호 품질을 유지하기 위해 모든 규정 준수 규칙에 대해 정기적인 감사가 수행됩니다. 지원이 중단된 규칙은 개선된 규칙으로 대체됩니다.

규칙 지원 중단 프로세스는 다음과 같습니다.

1. 규칙에 지원 중단 날짜가 포함된 경고가 표시됩니다. UI에서 경고는 다음 위치에 표시됩니다.
    - 신호 사이드 패널의 **Rule Details > Playbook** 섹션
    - 잘못된 구성 사이드 패널
    - 해당 특정 규칙에 대한 [규칙 편집기][23]
2. 규칙이 지원 중단된 후 규칙이 삭제되기까지 15개월의 기간이 있습니다. 이는 15개월의 신호 보존 기간 때문입니다. 이 기간 동안 UI에서 [규칙 복제][23]를 통해 규칙을 다시 활성화할 수 있습니다.
3. 규칙이 삭제된 후에는 더 이상 복제하여 다시 활성화할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/default_rules/#cat-csm-misconfigurations-cloud
[2]: /ko/security/detection_rules/
[3]: https://docs.datadoghq.com/ko/security/default_rules/aws-cloudfront-distribution-cloudfront-distribution-should-be-encrypted/
[4]: /ko/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[5]: /ko/security/default_rules/#cat-posture-management-infra
[6]: /ko/agent/supported_platforms/?tab=linux
[13]: https://app.datadoghq.com/security/configuration/compliance/rules
[20]: /ko/security/cloud_security_management/misconfigurations/custom_rules/
[23]: /ko/security/detection_rules/#clone-a-rule