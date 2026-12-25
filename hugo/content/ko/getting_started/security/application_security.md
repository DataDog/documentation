---
aliases:
- /ko/security/security_monitoring/getting_started/
- /ko/getting_started/application_security
description: 웹 애플리케이션과 API를 보호하기 위해 Datadog App and API Protection을 설정합니다. 프로덕션을 위한
  위협 탐지, Code Security 및 취약점 스캔을 활성화합니다.
further_reading:
- link: /security/application_security/terms
  tag: 설명서
  text: App and API Protection 용어 및 개념
- link: /security/application_security/how-it-works
  tag: 설명서
  text: App and API Protection의 작동 방식
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: 대화형 세션에 참여하여 보안 및 위협 탐지를 강화하세요.
- link: https://securitylabs.datadoghq.com/
  tag: 보안 연구소
  text: Datadog의 보안 연구, 보고서, 팁 및 동영상
- link: https://learn.datadoghq.com/courses/app-protection-block-attacks
  tag: 학습 센터
  text: Application & API Protection으로 애플리케이션 공격 차단
site_support_id: application_security_override
title: App and API Protection 시작하기
---
## 개요 {#overview}

Datadog App and API Protection(AAP)은 프로덕션 환경의 웹 애플리케이션과 API를 보호하는 데 도움을 줍니다.
- 위협 탐지를 통해 Datadog은 코드 수준의 취약점을 노리는 공격과 공격자에 대한 실시간 보호를 제공합니다.
- [Code Security][28]를 통해 Datadog은 리포지토리와 실행 중인 서비스에서 코드 및 라이브러리 취약점을 탐지하여 개발부터 프로덕션까지 엔드투엔드 가시성을 제공합니다.

이 가이드에서는 팀이 AAP를 도입하고 활용하기 위한 모범 사례를 안내합니다.

## 보안 위험이 있는 서비스 식별 {#identify-services-that-have-security-risk}

**공격에 취약하거나 노출되어 AAP의 이점을 누릴 수 있는 서비스 식별** [{{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Security{{< /ui >}} 페이지][1]에서 활성화할 서비스를 확인하고 선택합니다.

{{< img src="getting_started/appsec/ASM_activation_service_selection_v2.png" alt="취약점이 표시되고 의심스러운 요청 열을 기준으로 정렬된 AAP 서비스 페이지 뷰" style="width:100%;" >}}

이러한 보안 인사이트는 APM에서 보고한 데이터로부터 감지됩니다. 이 인사이트는 보안 작업의 우선순위를 정하는 데 도움이 됩니다. AAP는 서비스의 모든 보안 위험을 식별하고 우선순위를 지정하며 해결을 지원합니다.

**참고**: 취약점이나 의심스러운 요청이 보고되지 않으면 서비스에서 최신 버전의 Datadog SDK를 사용하고 있는지 확인합니다. [Security Catalog][2]에서 서비스의 측면 패널을 열고 {{< ui >}}Tracing Configuration{{< /ui >}} 항목을 확인합니다.

{{< img src="getting_started/appsec/ASM_Tracing_Configuration.png" alt="APM Catalog 페이지 뷰의 Tracer Configuration 탭 서비스에서 사용 중인 Datadog Agent 및 Datadog SDK 버전을 강조 표시합니다." style="width:100%;" >}}


## AAP 활성화 {#enable-aap}

### 앱 내 지침에 따라 AAP 활성화 {#enable-aap-with-in-app-instructions}
- 앱 내에서 App and API Protection을 활성화하려면 [{{< ui >}}App and API Protection{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29] 경로로 이동하세요.
- 앱 내에서 Code Security를 활성화하려면 [{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29] 경로로 이동하세요.


<!-- On the [AAP landing page,][18] follow the instructions to get started. This includes:
- Guided selection of services that would benefit from AAP.
- Configuring your Datadog SDKs with an environment variable.
- Restarting your services. </br>

1. **Get Started with AAP**를 클릭합니다.
2. **Get Started**를 선택하여 오픈 소스 라이브러리의 취약점을 탐지(Software Composition Analysis)하고, 코드 수준의 취약점을 찾아 수정(Runtime Code Analysis)하며, 서비스에 대한 위협 탐지 기능을 찾아 활성화(App and API Protection)합니다.
3. 지침에 따라 AAP를 시작합니다.

   {{< img src="getting_started/appsec/asm_sca_setup.png" alt="Software Composition Analysis 설정 페이지" style="width:100%;" >}} -->


### Remote Configuration을 사용하여 AAP 활성화 {#enable-aap-with-remote-configuration}
#### 전제 조건: {#prerequisites}
- 호스트 또는 컨테이너에 Datadog Agent 버전 7.42.0 이상이 설치되어 있어야 합니다.
- Datadog Tracer 버전은 [Remote Configuration과 호환됩니다][17].

#### Remote Configuration 설정(아직 활성화되지 않은 경우) {#setup-remote-configuration-if-not-enabled-already}
  Datadog UI에서 [Remote Configuration][17]을 활성화하려면 다음 단계를 따르세요. 변수에는 다음이 포함됩니다.
  1. 조직에서 Remote Config 기능을 활성화합니다.
  2. 기존 API 키에 Remote Configuration 기능을 추가하거나 새 API 키를 생성합니다.
  3. Remote Configuration 기능이 있는 API 키를 사용하도록 Datadog Agent 구성을 업데이트합니다.

  자세한 내용은 [Remote Configuration 설정][15]을 참조하세요.

### AAP 테스트 {#test-aap}
AAP가 활성화되면 즉시 애플리케이션 취약점을 식별하고 서비스에 대한 공격 및 공격자를 탐지합니다.

1. **취약점 검증**: [{{< ui >}}Vulnerabilities{{< /ui >}} 탭][14]으로 이동하여 취약점을 분류하고 수정합니다.
2. **공격 검증**: 공격 패턴을 전송하여 테스트 탐지 규칙을 트리거합니다. 터미널에서 다음 스크립트를 실행합니다.

  {{< code-block lang="sh" >}}
  for ((i=1;i<=250;i++)); do
  # Target existing service's routes
  curl https://your-application-url/<EXISTING ROUTE> -A
  'dd-test-scanner-log';
  # Target non existing service's routes
  curl https://your-application-url/<NON-EXISTING ROUTE> -A
  'dd-test-scanner-log';
  done{{< /code-block >}}

3. [Security Signals Explorer][6]로 이동하여 몇 초 후에 생성되는 신호를 확인합니다.

## AAP 비활성화 {#disable-aap}

AAP 또는 관련 기능을 비활성화하는 방법은 다음을 참조하세요.

- [위협 관리 및 보호 비활성화][24]
- [Code Security(SAST, SCA 또는 IAST) 비활성화][27]

## 보고서 및 알림 {#reports-and-notifications}

{{% sec-hipaa-limits %}}

1. [알림 규칙][23]을 설정하고 Slack, Jira, 이메일 등을 통해 경보를 받습니다.
2. App and API Protection 대시보드에서 [보고서 예약하기][22]를 통해 가장 중요한 보안 위협에 대한 요약을 정기적으로 받으세요. 더 이상 사용되지 않는 Weekly Security Digest를 대체하려면 [Weekly Security Digest에서 예약 보고서로 마이그레이션][31]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services?&lens=Security
[2]: https://app.datadoghq.com/services?hostGroup=%2A&lens=Security
[3]: /ko/security/application_security/threats/library_configuration/#configuring-a-client-ip-header
[4]: /ko/security/application_security/how-it-works/
[5]: /ko/security/application_security/how-it-works/add-user-info/
[6]: https://app.datadoghq.com/security/appsec/signals?query=%40workflow.rule.type%3A%22Application%20Security%22&column=time&order=desc&view=signal&viz=stream&start=1674824351640&end=1675429151640&paused=false
[7]: https://app.datadoghq.com/security/appsec
[8]: https://app.datadoghq.com/security/appsec/traces
[9]: /ko/security/application_security/threats/library_configuration/#exclude-specific-parameters-from-triggering-detections
[10]: https://app.datadoghq.com/security/appsec/reports-configuration
[11]: https://app.datadoghq.com/security/configuration/notification-rules
[12]: /ko/security/notifications/rules/
[13]: /ko/security/application_security/risk_management
[14]: https://app.datadoghq.com/security/appsec/vm?&group=vulnerability
[15]: /ko/tracing/guide/remote_config
[17]: https://app.datadoghq.com/organization-settings/remote-config
[18]: https://app.datadoghq.com/security/appsec/landing
[20]: /ko/getting_started/application_security/#setup-asm
[22]: /ko/dashboards/sharing/scheduled_reports/
[23]: https://app.datadoghq.com/security/configuration/notification-rules
[24]: /ko/security/application_security/troubleshooting/#disabling-threat-management-and-protection
[25]: /ko/security/application_security/troubleshooting/#disabling-software-composition-analysis
[26]: /ko/security/application_security/troubleshooting/#disabling-code-security
[27]: /ko/security/code_security/troubleshooting/
[28]: /ko/security/code_security
[29]: https://app.datadoghq.com/security/configuration/asm/setup
[30]: https://app.datadoghq.com/security/configuration/code-security/setup
[31]: /ko/security/guide/weekly_digest_to_scheduled_reports/