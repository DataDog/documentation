---
aliases:
- /ko/cloud-siem/getting_started/
- /ko/security_monitoring/getting_started/
- /ko/security_platform/security_monitoring/
- /ko/security_platform/security_monitoring/getting_started
- /ko/security_platform/getting_started/
- /ko/security_platform/cloud_siem/getting_started/
- /ko/security/cloud_siem/getting_started/
- /ko/getting_started/cloud_siem
description: 실시간 위협 탐지를 위해 Datadog Cloud SIEM을 설정하는 방법을 알아보세요. 로그 수집을 구성하고, 탐지 규칙을
  활성화하며, 포괄적인 모니터링을 위해 보안 신호를 탐색하세요.
further_reading:
- link: https://learn.datadoghq.com/courses/intro-to-cloud-siem
  tag: Learning Center
  text: Cloud SIEM 소개 과정
- link: https://www.datadoghq.com/blog/automate-security-tasks-with-workflows-and-cloud-siem/
  tag: 블로그
  text: Datadog Workflows 및 Cloud SIEM으로 일반적인 보안 작업을 자동화하고 위협에 대비하세요.
- link: https://app.datadoghq.com/workflow/blueprints?selected_category=SECURITY
  tag: 앱
  text: Workflows 보안 청사진으로 대응 자동화
- link: /security/cloud_siem/guide/aws-config-guide-for-cloud-siem/
  tag: 설명서
  text: Cloud SIEM용 AWS 설정 가이드
- link: /security/cloud_siem/guide/google-cloud-config-guide-for-cloud-siem/
  tag: 설명서
  text: Cloud SIEM용 Google Cloud 구성 가이드
- link: /security/cloud_siem/guide/azure-config-guide-for-cloud-siem/
  tag: 설명서
  text: Cloud SIEM용 Azure 구성 가이드
- link: /security/notifications/variables/
  tag: 설명서
  text: 알림 사용자 지정을 위한 알림 변수 자세히 알아보기
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: 대화형 세션에 참여하여 보안 및 위협 탐지를 강화하세요.
- link: https://securitylabs.datadoghq.com/
  tag: 보안 연구소
  text: Datadog Security Labs에서 보안 관련 주제 읽어보기
- link: https://www.datadoghq.com/blog/content-packs/
  tag: 블로그
  text: Cloud SIEM 콘텐츠 팩으로 보안 로그를 쉽게 수집하고 모니터링하세요.
title: Cloud SIEM 시작하기
---
## 개요 {#overview}

[Datadog Cloud SIEM][1]은 애플리케이션 및 인프라에 대한 실시간 위협을 탐지합니다. 이러한 위협에는 표적 공격, 시스템과 통신하는 위협 인텔리전스에 나열된 IP, 또는 안전하지 않은 구성이 포함될 수 있습니다. 탐지되면 신호가 생성되고 팀에 알림을 보낼 수 있습니다.

이 가이드는 Cloud SIEM을 시작하기 위한 모범 사례를 안내합니다.

## 1단계: 설정 {#phase-1-setup}

1. 소스에서 로그를 수집하도록 [로그 수집][2]을 구성합니다. [Log Management 모범 사례][3]를 검토하세요.

    [기본 제공 통합 파이프라인][4]을 사용하여 다음보다 많은 {{< translate key="integration_count" >}} 통합에서 로그를 수집하거나 [사용자 지정 로그 파이프라인][5]을 만들어 다음을 전송할 수 있습니다:

    - [Cloud Audit logs][6]
    - [Identity Provider logs][7]
    - SaaS and Workspace logs
    - Third-party security integrations (for example, Amazon GuardDuty)

2. [Cloud SIEM][8]을 활성화합니다.
3. 중요 보안 로그 소스에 대한 즉시 사용 가능한 콘텐츠를 제공하는 [콘텐츠 팩][9]을 선택하고 구성합니다.
4. Cloud SIEM이 분석할 [추가 로그 소스][10]를 선택하고 구성합니다.
5. {{< ui >}}Activate{{< /ui >}}를 클릭합니다. 사용자 지정 Cloud SIEM 로그 인덱스(`cloud-siem-xxxx`)가 생성됩니다.
6. `cloud-siem-xxxx` 인덱스가 보안 로그와 일치하는 필터를 가진 다른 모든 로그 인덱스보다 위에 있는지 확인합니다. 그렇지 않거나 Cloud SIEM 설정 페이지에 The Cloud SIEM index is not in the first position 경고가 표시되면 [Cloud SIEM 인덱스의 순서를 변경](#reorder-the-cloud-siem-index)합니다.

### Cloud SIEM 인덱스 순서 변경 {#reorder-the-cloud-siem-index}

Datadog은 수집된 각 로그를 일치하는 [필터][27]가 있는 첫 번째 인덱스로 보냅니다. `cloud-siem-xxxx`보다 위에 있는 인덱스에 보안 로그와 일치하는 필터가 있으면 해당 인덱스가 로그를 대신 수신하며 Cloud SIEM은 이를 분석하지 않습니다. 이 시나리오에서 콘텐츠 팩은 `Waiting for logs` 상태로 유지됩니다. 이는 설정 페이지에 인덱스 위치에 대한 경고가 표시되지 않을 때도 발생할 수 있습니다.

Cloud SIEM이 보안 로그를 수신하도록 하려면 `cloud-siem-xxxx`를 첫 번째 위치로 이동하거나, 최소한 보안 로그 소스와 겹치는 필터가 있는 모든 인덱스 위로 이동합니다.

<div class="alert alert-info">설정 페이지에 경고가 표시되지 않으면 {{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > <a href="https://app.datadoghq.com/logs/pipelines/indexes">{{< ui >}}Indexes{{< /ui >}}</a>으로 이동하여 해당 인덱스의 {{< ui >}}Move to{{< /ui >}} 아이콘을 클릭하고 <code>cloud-siem-xxxx</code> 3단계로 진행합니다.</div>

1. {{< ui >}}Reorder index in Logs Configuration{{< /ui >}}를 클릭합니다.

{{< img src="getting_started/cloud_siem/cloud-siem-setup-warning.png" alt="인덱스 구성에 주의가 필요하다는 노란색 경고 상자" style="width:80%;">}}

2. 모달 제목이 Move cloud-siem-xxxx to...인지 확인하고 인덱스 열의 `cloud-siem-xxxx` 텍스트가 연한 보라색인지 확인합니다.

{{< img src="getting_started/cloud_siem/move-index-modal.png" alt="cloud-siem-xxxx 인덱스가 마지막 인덱스로 표시된 인덱스 목록을 보여주는 Move cloud-siem-xxxx 모달" style="width:60%;">}}

3. 인덱스의 새 위치를 선택하려면 `cloud-siem-xxxx`를 배치하려는 위치에 있는 인덱스의 맨 위쪽 선을 클릭합니다. 예를 들어 `cloud-siem-xxxx` 인덱스를 첫 번째 인덱스로 만들려면 현재 첫 번째 인덱스 *위*의 줄을 클릭합니다. 새 위치는 굵은 파란색 선으로 강조 표시됩니다.

{{< img src="getting_started/cloud_siem/move-index-highlight.png" alt="첫 번째 인덱스 상단에 파란색 선이 표시되는 Move cloud-siem-xxxx 모달" style="width:65%;">}}

4. 선택한 위치를 확인하는 텍스트: Select the new placement of your index: Position 1. {{< ui >}}Move{{< /ui >}}를 클릭합니다.

5. 경고 텍스트를 검토합니다. 변경 사항이 만족스러우면 {{< ui >}}Reorder{{< /ui >}}를 클릭합니다.

6. 인덱스 순서를 검토하고 `cloud-siem-xxxx` 인덱스가 원하는 위치에 있는지 확인합니다. 인덱스를 이동하려면 {{< ui >}}Move to{{< /ui >}} 아이콘을 클릭하고 3~5단계를 따릅니다.

7. [Cloud SIEM 설정 페이지][11]로 다시 이동합니다.

이제 Cloud SIEM 인덱스가 첫 번째 인덱스 위치에 있어야 합니다. 설정 페이지에 여전히 인덱스 위치에 대한 경고가 표시되면 몇 분 정도 기다린 후 브라우저를 새로고침합니다.

인덱스를 첫 번째 위치로 이동한 후 [콘텐츠 팩][11]과 [기타 로그 소스][11]의 설정과 상태를 검토합니다. 경고나 오류가 표시되는 각 통합을 클릭하고 지침에 따라 수정합니다.

## 2단계: 신호 탐색 {#phase-2-signal-exploration}

1. 환경에서 즉시 위협 탐지를 시작하는 [기본 제공 탐지 규칙][12]을 검토합니다. 탐지 규칙은 처리된 모든 로그에 적용되어 탐지 범위를 최대화합니다. 자세한 내용은 [탐지 규칙][13] 설명서를 참조하세요.

2. [보안 신호][14]를 탐색합니다. 탐지 규칙으로 위협이 탐지되면 보안 신호가 생성됩니다. 자세한 내용은 [보안 신호][15] 설명서를 참조하세요.

    - 신호가 생성될 때 알림을 받으려면 [알림 규칙 설정][16]을 수행합니다. Slack, Jira, 이메일, 웹후크 및 기타 통합을 사용하여 경고할 수 있습니다. 자세한 내용은 [알림 규칙][17] 설명서를 참조하세요.
    - Cloud SIEM 대시보드에서 가장 중요한 보안 위협에 대한 요약을 주기적으로 받으려면 [보고서 예약하기][18]를 사용합니다. 더 이상 사용되지 않는 Weekly Security Digest를 대체하려면 [Weekly Security Digest에서 Scheduled Reports로 마이그레이션][28]을 참조하세요.

## 3단계: 조사 {#phase-3-investigation}

1. 더 빠른 해결을 위해 [Investigator][19]를 살펴봅니다. 자세한 내용은 [Investigator][20] 설명서를 참조하세요.
2. 조사, 보고 및 모니터링을 위해 [기본 제공 대시보드][21]를 사용하거나 [직접 대시보드 생성][22]을 수행합니다.

## 4단계: 사용자 지정 {#phase-4-customization}

1. [억제 규칙][23]을 설정하여 노이즈를 줄입니다.
2. [사용자 지정 탐지 규칙][24]을 생성합니다. [탐지 규칙 생성 모범 사례][25]를 검토하세요.

## Cloud SIEM 비활성화 {#disable-cloud-siem}

Cloud SIEM을 비활성화하려면 [지원][26] 팀에 문의합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_siem/
[2]: https://app.datadoghq.com/security/configuration/siem/log-sources
[3]: /ko/logs/guide/best-practices-for-log-management/
[4]: /ko/integrations/
[5]: /ko/logs/log_configuration/pipelines/
[6]: https://www.datadoghq.com/blog/monitoring-cloudtrail-logs/
[7]: https://www.datadoghq.com/blog/how-to-monitor-authentication-logs/
[8]: https://app.datadoghq.com/security/siem/intro
[9]: https://app.datadoghq.com/security/siem/content-packs
[10]: https://app.datadoghq.com/security/configuration/siem/log-sources
[11]: https://app.datadoghq.com/security/configuration/siem/setup
[12]: /ko/security/default_rules/#cat-cloud-siem-log-detection
[13]: /ko/security/detection_rules/
[14]: https://app.datadoghq.com/security/siem/signals?query=%40workflow.rule.type%3A%28%22Log%20Detection%22%20OR%20%22Signal%20Correlation%22%29&column=time&order=desc&view=signal&viz=stream&start=1676321431953&end=1676407831953&paused=false
[15]: /ko/security/cloud_siem/triage_and_investigate/investigate_security_signals
[16]: https://app.datadoghq.com/security/configuration/notification-rules
[17]: /ko/security/notifications/rules/
[18]: /ko/dashboards/sharing/scheduled_reports/
[19]: https://app.datadoghq.com/security/siem/investigator/
[20]: /ko/security/cloud_siem/triage_and_investigate/investigator
[21]: https://app.datadoghq.com/dashboard/lists/preset/100
[22]: /ko/dashboards/#overview
[23]: /ko/security/suppressions/
[24]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules/
[25]: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
[26]: /ko/help/
[27]: /ko/logs/log_configuration/indexes/#indexes-filters
[28]: /ko/security/guide/weekly_digest_to_scheduled_reports/