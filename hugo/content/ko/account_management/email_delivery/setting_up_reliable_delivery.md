---
description: Datadog을 조직의 신뢰할 수 있는 이메일 발신자로 추가하고 발신자 인증을 확인하여 Datadog 이메일이 필터링되거나
  전송 대상에서 제외되지 않도록 하세요.
further_reading:
- link: /account_management/email_delivery/troubleshooting_email_delivery/
  tag: 설명서
  text: 이미 전송에 실패한 이메일 문제 해결
- link: /account_management/email_delivery/how_email_delivery_works/
  tag: 설명서
  text: 반송 및 전송 제외의 의미
private: true
site_support_id: email_delivery
title: 안정적인 전송 설정
---
## 개요 {#overview}

Datadog은 여러 주소와 도메인에서 이메일을 보냅니다. 조직의 이메일 인프라를 관리하는 담당자와 이 페이지를 공유하세요.

## Datadog을 신뢰할 수 있는 발신자로 추가{#add-datadog-to-your-trusted-senders}

<div class="alert alert-warning">허용된 발신자는 스팸 및 스푸핑 필터링을 우회합니다. 발신자 인증(SPF, DKIM, DMARC)까지 우회하는 항목은 공격자가 필터링될 이메일을 전달할 수 있는 위험을 초래합니다. 이 항목들에 대해 인증 확인을 비활성화하지 마세요. 추가한 예외 사항을 모니터링하세요.</div>

Datadog 이메일이 환경에서 필터링되는 경우, 조직의 메일 보안 정책에 부합하는 방법을 사용하여 아래 발신자를 신뢰할 수 있는 소스로 추가하세요.

다음 주소를 각각 개별 주소로 추가하세요.

```text
noreply@datadoghq.com
alert@datadoghq.com
billing@datadoghq.com
marketplace-subscriptions@datadoghq.com
trust@datadoghq.com
security@datadoghq.com
```

다음을 도메인으로 추가하세요.

```text
dtdg.co
dtdg.eu
admin.dtdg.co
dtdg-trial.co
admin.dtdg.eu
dtdg-trial.eu
ddog-gov.com
```

**참고**: Datadog은 이 모든 주소와 도메인을 소유하고 있습니다. 이 목록은 완전하지 않을 수 있습니다. 여기에 나열되지 않은 발신자로부터 Datadog 이메일을 받는 경우 [Datadog 지원팀][1]에 문의하세요.

## 발신자 인증 확인{#check-your-sender-authentication}

Datadog은 이러한 도메인에 대한 SPF 및 DKIM 레코드를 게시하므로 Datadog 이메일은 인바운드 인증 확인을 통과할 것으로 예상됩니다. 그렇지 않은 경우, 수신자 주소와 대략적인 발송 시간을 기재하여 [Datadog 지원팀][1]에 문의하세요.

이미 발생한 실패에 대해서는 [이메일 전송 실패의 일반적인 원인][2]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/
[2]: /ko/account_management/email_delivery/troubleshooting_email_delivery/#common-reasons-email-fails