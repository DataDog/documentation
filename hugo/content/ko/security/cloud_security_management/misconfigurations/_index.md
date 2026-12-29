---
algolia:
  tags:
  - cspm
aliases:
- /ko/security_platform/cspm/
- /ko/security/cspm/#glossary
- /ko/security/cspm/
- /ko/security/misconfigurations/
title: Cloud Security Misconfigurations
---
Cloud Security Misconfigurations를 사용하면 더 쉽게 클라우드 리소스의 현재 및 과거 보안 태세를 평가 및 시각화하고, 감사 증거 수집을 자동화하며, 조직을 공격에 취약하게 만드는 잘못된 구성을 해결할 수 있습니다. 잘못된 구성으로 인한 보안 취약성을 지속적으로 드러냄으로써 관련 팀은 위험을 완화하는 동시에 업계 표준을 준수할 수 있습니다.

Misconfigurations는 [클라우드 통합][16]을 사용하여 클라우드 리소스를 평가하고, [Unified Datadog Agent][18]를 사용하여 지원되는 호스트 벤치마크를 실행합니다. Misconfigurations는 지원되는 자산의 취약점을 검색하는 Agentless Scanning과는 별개입니다. 이러한 데이터 수집 방법을 비교하려면 [Cloud Security 적용 범위 및 데이터 수집 방법][17]을 참조하세요.

## 클라우드 리소스 전반의 잘못된 구성 탐지 {#detect-misconfigurations-across-your-cloud-resources}

Datadog의 [기본 제공 규정 준수 규칙](#maintain-compliance-with-industry-frameworks-and-benchmarks)을 사용하여 모든 클라우드 리소스 전반의 잘못된 구성을 탐지, 우선순위 지정 및 수정함으로써 보안 태세를 강화하고 지속적인 규정 준수를 달성하세요.

[Overview 페이지][1]에서 보안 태세에 대한 고급 개요 정보를 확인할 수 있습니다. [Misconfigurations Findings 페이지][2]에서 잘못된 구성의 세부 정보를 검토하고 과거 구성을 분석하세요.

Cloud Security Misconfigurations는 15분에서 4시간 사이의 간격(유형에 따라 다름)으로 리소스를 평가합니다. Datadog은 스캔이 완료되는 즉시 새로운 잘못된 구성을 생성하고, 조사 또는 감사 시 사용할 수 있도록 지난 15개월간의 모든 잘못된 구성 기록을 저장합니다.

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Cloud Security Misconfigurations Findings 페이지" width="100%">}}

## 업계 프레임워크 및 벤치마크 준수 유지 {#maintain-compliance-with-industry-frameworks-and-benchmarks}

Cloud Security Misconfigurations는 보안 전문가 팀이 유지 관리하는 1,000개 이상의 기본 제공 규정 준수 규칙과 함께 제공됩니다. 이 규칙은 PCI 및 SOC2 규정 준수 프레임워크와 같은 규정 준수 표준 및 업계 벤치마크 내의 제어 항목 및 요구 사항에 매핑됩니다.

[규정 준수 보고서를 조회][3]하여 규정 준수 프레임워크의 각 제어 항목을 얼마나 잘 준수하고 있는지 확인하세요. 이 보고서에는 가장 많이 실패한 잘못된 구성이 포함된 리소스, 통과/실패 잘못된 구성이 포함된 리소스 수에 대한 종합적인 분석, 심각도가 높은 규칙 실패 상위 3건 등의 세부 정보가 포함됩니다.

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="Cloud Security Misconfigurations 규정 준수 프레임워크" width="100%">}}

## 기본 제공 및 사용자 지정 탐지 규칙 관리 {#manage-out-of-the-box-and-custom-detection-rules}

[기본 제공 탐지 규칙][4]은 가장 중요한 위험을 드러내 즉시 수정 조치를 취할 수 있도록 합니다. Datadog은 새로운 기본 규칙을 지속적으로 개발하며, 이러한 규칙은 계정에 자동으로 가져와집니다. 각 규칙이 환경을 스캔하는 방식을 정의하여 [규칙을 사용자 지정][5]하고, [사용자 지정 규칙을 생성][6]하며, [실패한 잘못된 구성에 대한 실시간 알림을 설정](#set-up-real-time-notifications)하세요.

{{< img src="security/cspm/detection_rules.png" alt="Cloud Security Misconfigurations 탐지 규칙" width="100%">}}

## 실시간 알림 설정 {#set-up-real-time-notifications}

환경에서 새로운 잘못된 구성이 탐지되면 [실시간 알림을 전송][7]하여 팀이 위험을 완화하기 위한 조치를 취할 수 있도록 하세요. 알림은 [Slack, 이메일, PagerDuty, 웹훅 등][8]으로 전송할 수 있습니다.

템플릿 변수 및 Markdown을 사용하여 [알림 메시지를 사용자 지정][9]하세요. 기존 알림 규칙을 편집, 비활성화, 삭제하거나 새로운 규칙을 생성하고 심각도 및 규칙 유형에 따라 알림이 트리거되는 시점을 결정하는 사용자 지정 논리를 정의하세요.

## 잘못된 구성 검토 및 수정 {#review-and-remediate-misconfigurations}

[Misconfigurations Findings 페이지][10]를 사용하여 세부 정보를 조사하세요. 이 페이지에서 구성, 리소스에 적용된 규정 준수 규칙, 리소스 소유자와 환경 내 위치에 관한 추가 정보를 제공하는 태그 등 리소스에 대한 자세한 정보를 조회할 수 있습니다. 잘못된 구성이 비즈니스 사용 사례와 일치하지 않거나 허용된 위험이라면 [잘못된 구성을 뮤트][13]할 수 있으며, 뮤트 기간을 무기한으로 설정할 수도 있습니다.

잘못된 구성을 수정하려면 다음과 같이 하세요.
- [티켓 생성][15] 및 팀에 티켓 할당
- [Workflow Automation][14]을 사용하여 자동화된 수정 워크플로 생성(사람의 개입 여부 선택 가능)
- 지원되는 Terraform 리소스의 경우:
  - 잘못된 구성이 포함된 파일 및 줄을 찾고 코드 소유자 식별
  - 기본 잘못된 구성을 수정하는 코드 변경 사항이 포함된 GitHub 풀 요청 생성

## 시작하기 {#get-started}

{{< learning-center-callout header="학습 센터에서 Datadog Cloud Security를 사용하여 클라우드 보안 위험을 탐지하고, 우선순위를 지정하고, 수정해 보기" btn_title="지금 등록" btn_url="https://learn.datadoghq.com/courses/csm-misconfigurations">}}
  Datadog 학습 센터에는 이 주제에 관해 배워 보는 데 도움이 되는 실습 과정이 많습니다. 무료로 등록하여 Cloud Security Misconfigurations를 사용해 클라우드 환경을 보호하는 방법을 알아보세요.
{{< /learning-center-callout >}}

{{< whatsnext >}}
  {{< nextlink href="/security/cloud_security_management/setup">}}설정 및 구성 완료{{< /nextlink >}}
  {{< nextlink href="/getting_started/security/cloud_security_management">}}Cloud Security 시작하기{{< /nextlink >}}
  {{< nextlink href="/account_management/rbac/permissions/#cloud-security-platform">}}Cloud Security Misconfigurations를 위한 Datadog 역할 권한{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-cloud">}}Cloud Security Misconfigurations를 위한 기본 제공 클라우드 탐지 규칙{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-infra">}}Cloud Security Misconfigurations를 위한 기본 제공 인프라 탐지 규칙{{< /nextlink >}}
  {{< nextlink href="/security/cloud_security_management/misconfigurations/findings">}} 잘못된 구성에 대해 알아보기{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-azure-with-datadog/">}} Azure 환경의 보안 및 규정 준수 태세 모니터링하기{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-gcp-with-datadog/">}} Google Cloud 환경의 규정 준수 및 보안 태세 개선하기{{< /nextlink >}}
{{< /whatsnext >}}

[1]: https://app.datadoghq.com/security/csm
[2]: https://app.datadoghq.com/security/compliance
[3]: /ko/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[4]: /ko/security/default_rules/#cat-posture-management-cloud
[5]: /ko/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks#view-your-compliance-posture
[6]: /ko/security/cloud_security_management/misconfigurations/custom_rules
[7]: /ko/security/notifications/
[8]: /ko/security/notifications/#notification-channels
[9]: /ko/security/notifications/#detection-rule-notifications
[10]: /ko/security/cloud_security_management/misconfigurations/findings
[13]: /ko/security/cloud_security_management/review_remediate/mute_issues
[14]: /ko/security/cloud_security_management/review_remediate/workflows/
[15]: /ko/security/ticketing_integrations
[16]: /ko/security/cloud_security_management/setup/cloud_integrations/
[17]: /ko/security/cloud_security_management/setup/coverage_data_collection_methods/
[18]: /ko/security/cloud_security_management/setup/agent/