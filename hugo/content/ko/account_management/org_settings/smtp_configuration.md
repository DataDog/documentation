---
description: 자체 SMTP 서버를 연결하여 자체 도메인에서 상태 페이지 구독 이메일을 발송하세요.
further_reading:
- link: /incident_response/status_pages/
  tag: 설명서
  text: 상태 페이지
title: SMTP 구성
---
## 개요 {#overview}

Organization Settings의 SMTP Configuration 페이지에서 자체 SMTP 서버를 연결하면 기본 Datadog 발신자 주소 대신 자체 도메인에서 상태 페이지 구독 이메일이 발송됩니다. 이렇게 하면 브랜딩이 개선되고 구독자의 신뢰가 구축되며 알림이 스팸으로 필터링될 가능성이 줄어듭니다.

<div class="alert alert-danger">다음 권한이 있어야 합니다: <code>org_management</code> SMTP 서버를 추가하고 관리할 수 있는 권한.</div>

## SMTP 서버 추가 {#add-an-smtp-server}

1. Datadog에서 [**Organization Settings** > **SMTP Configuration**][1]으로 이동합니다.
1. **Add SMTP Server**를 클릭합니다.
1. 이메일 제공업체에서 받은 정보를 필수 필드에 입력하고 **Add SMTP Server**를 클릭합니다.
1. 서버를 선택하고 **Test Connection**을 클릭하여 구성을 확인합니다.

SMTP 서버를 추가하고 유효성을 확인한 후, [상태 페이지][2]에서 해당 서버를 이메일 발신 도메인으로 선택할 수 있습니다.

<div class="alert alert-info">
선택한 SMTP 서버가 실패하면 <strong>Datadog 기본값</strong>을 통해 구독자에게 알림이 전송됩니다(<code>no-reply@dtdg.co</code>).
</div>

## 지원되는 공급자 {#supported-providers}

다음 이메일 제공업체가 지원됩니다:

| 제공업체 | SMTP 호스트 | TLS 포트 |
|---|---|---|
| SendGrid | `smtp.sendgrid.net` | 587, 465 |
| Mailgun | `smtp.mailgun.org` | 587, 465 |
| Amazon SES | `*.amazonaws.com` | 587, 465 |
| Postmark | `smtp.postmarkapp.com` | 587, 465 |
| SparkPost | `smtp.sparkpostmail.com` | 587, 465 |
| Mandrill (Mailchimp Transactional) | `smtp.mandrillapp.com` | 587, 465 |
| Brevo (formerly Sendinblue) | `smtp-relay.brevo.com` | 587, 465 |
| Elastic Email | `smtp.elasticemail.com` | 587, 465 |
| Google Workspace / Gmail | `smtp.gmail.com` | 587, 465 |
| Google Workspace / Gmail (릴레이) | `smtp-relay.gmail.com` | 587, 465 |
| Microsoft 365 / Outlook | `smtp.office365.com` | 587, 465 |

제공업체가 목록에 없으면 [요청을 제출][3]하여 추가하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/smtp-configuration/smtp-servers
[2]: /ko/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[3]: https://app.datadoghq.com/forms/share/0e60439939478dc5063c2bc665a8cfdaf1b9ec19f6df55821c82096cbd3f9672