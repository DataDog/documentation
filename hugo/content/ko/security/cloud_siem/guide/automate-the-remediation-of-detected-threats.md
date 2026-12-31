---
aliases:
- /ko/security_platform/guide/automate-the-remediation-of-detected-threats/
- /ko/security_platform/cloud_siem/guide/automate-the-remediation-of-detected-threats/
further_reading:
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: 설명서
  text: Signals Explorer에서 신호 조사하기
- link: https://learn.datadoghq.com/courses/cloud-siem-automated-remediation
  tag: 학습 센터
  text: Security Workflows를 통한 위협 조사 및 수정 자동화
title: Webhooks로 탐지된 위협 복구 자동화
---
## 개요 {#overview}

[Cloud SIEM][1]을 사용하면 자동 복구 워크플로를 트리거하는 Detection Rules를 설정할 수 있습니다. Datadog의 [웹훅 통합][2]을 사용하여 [Detection Rule][3]이 트리거될 때마다 자동화하려는 서비스에 페이로드를 전달하도록 웹훅을 설정하십시오. 모든 웹훅 페이로드에는 트리거 이벤트에 대한 정보와 다운스트림 서비스를 시작하는 데 사용할 수 있는 사용자 지정 메시지가 포함되어 있습니다. 웹훅 URL이 있는 모든 서비스에 대한 명령을 자동화하십시오. 보안 오케스트레이션 및 자동화 대응 도구는 들어오는 HTTP 요청을 수락하며, 이러한 웹훅은 사용자가 정의한 모든 워크플로를 시작합니다.

아래 보안 시나리오를 선택해 자동 복구를 시작하세요.

{{% sec-hipaa-limits %}}

## 잘못 구성된 보안 그룹 삭제 {#delete-misconfigured-security-groups}

클라우드 환경에서는 잘못 구성된 리소스가 생성되는 즉시 삭제하는 것이 중요합니다. 이 시나리오에서는 [웹훅 통합][2]을 구성하여 클라우드 공급자의 API 관리 서비스로 [웹훅][2]을 보내도록 할 수 있습니다.

{{< img src="security/security_monitoring/guide/automate-the-remediation-of-detected-threats/automation-diagram.png" alt="클라우드 공급자의 API로 전송된 웹훅에 대한 다이어그램" >}}

설정이 완료되면 AWS 사용자가 AWS 환경 내에서 잘못 구성된 리소스(예: 지나치게 허용적인 보안 그룹 또는 사용자 역할)를 생성할 때 Datadog Log Management가 관련 로그를 수집하고, 이를 통해 보안 그룹 기반 Detection Rule이 트리거됩니다. 이 프로세스는 웹훅의 JSON 페이로드를 지정된 Amazon API Gateway URL로 자동으로 전송하며, 이는 다시 AWS Lambda 함수를 활성화하여 문제가 되는 리소스를 자동으로 삭제합니다.

## 의심스러운 IP 주소 차단 {#ban-a-suspicious-ip-address}

알 수 없는 IP 주소에서 로그인한 기록이 있는 경우, 공격자가 신뢰할 수 있는 사용자의 자격 증명을 조작하여 데이터에 액세스하고 사용자 환경에 지속적으로 접근할 수 있다는 의미일 수 있습니다.

이러한 유형의 공격을 방지하려면 [New Value 탐지 방법][4]을 사용할 수 있습니다. 이 방법은 선택한 기간에 계정의 과거 데이터를 분석하고 클라우드 로그에서 이전에 보지 못한 값의 알림을 제공합니다.

먼저,  New Value 탐지 방법을 사용하여 [새로운 탐지 규칙][5]을 설정합니다.

그런 다음 [웹훅][2] 규칙을 설정합니다. 웹훅 규칙이 트리거되면 알 수 없는 IP를 차단하기 위해 클라우드의 ID 및 액세스 관리(IAM) 서비스로 페이로드를 보냅니다.

{{< img src="security/security_monitoring/guide/automate-the-remediation-of-detected-threats/webhook-ip.png" alt="알 수 없는 IP 주소를 차단하는 새로운 웹훅" >}}

다음 예는 Datadog에서 보안 신호가 생성될 때 관련 웹훅 페이로드가 어떻게 나타나는지 보여줍니다.

{{< code-block lang="json" filename="webhook-payload.json" >}}
{
  "SECURITY_RULE_NAME": "Request from unexpected IP address",
  "SECURITY_SIGNAL_ID": "abcd1234",
  "SECURITY_SIGNAL_ATTRIBUTES": {
    "network": {
      "client": {
        "ip": [
          "1.2.3.4"
        ]
      }
    }
  }
}
{{< /code-block >}}

## 애플리케이션 악용 및 사기 {#application-abuse-and-fraud}

Datadog Cloud SIEM을 사용하면 애플리케이션 전반에서 [악용 또는 사기][6] 패턴을 찾아낼 수 있습니다. 예를 들어, 사용자가 애플리케이션에서 유효하지 않은 신용카드 정보로 구매를 반복적으로 시도할 때 트리거되는 [Detection Rule][7]을 설정하십시오. 그런 다음, 사용자의 자격 증명을 비활성화할 서비스에 복구 지침이 포함된 페이로드를 전송하는 웹훅을 설정하십시오.

다음 예는 Datadog에서 보안 신호가 생성될 때 관련 웹훅 페이로드가 어떻게 나타나는지 보여줍니다.

{{< code-block lang="json" filename="webhook-payload.json" >}}
{
  "SECURITY_RULE_NAME": "Fraudulent Credit Card Authorizations",
  "SECURITY_SIGNAL_ID": "efgh5678",
  "SECURITY_SIGNAL_ATTRIBUTES": {
    "usr": {
      "id": "john.doe@your_domain.com"
    },
    "evt": {
      "name": "credit_card_authorization",
      "outcome": "fail"
    },
    "network": {
      "client": {
        "ip": [
          "1.2.3.4"
        ]
      }
    }
  }
}
{{< /code-block >}}

Datadog는 보안 신호를 생성하는데, 이 신호는 IP 주소, 사용자 ID와 같은 의심스러운 사용자의 정보를 담고 있으며 웹훅 페이로드는 사용자 자격 증명을 비활성화하는 서비스로 복구 지침을 전송합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_siem/
[2]: https://app.datadoghq.com/account/settings#integrations/webhooks
[3]: /ko/security/detection_rules/
[4]: https://www.datadoghq.com/blog/new-term-detection-method-datadog/
[5]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/?cloud_siem_detection_rule_detection_method=new_value
[6]: https://www.datadoghq.com/blog/detect-abuse-of-functionality-with-datadog/
[7]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/#define-your-search-query