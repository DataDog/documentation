---
description: Datadog 계정 로그인 오류 문제 해결
further_reading:
- link: /getting_started/site/
  tag: 설명서
  text: Datadog 사이트 시작하기
- link: /account_management/saml/troubleshooting/
  tag: 설명서
  text: SAML 문제 해결
- link: /account_management/org_switching/
  tag: 설명서
  text: 조직 간 전환
- link: /account_management/saml/
  tag: 설명서
  text: SAML을 사용한 싱글 사인온
title: 로그인 문제 해결
---
## 개요 {#overview}

이 페이지는 일반적인 Datadog 로그인 오류에 대한 문제 해결 지침을 제공합니다. 이 페이지는 로그인할 수 없는 사용자와 그들을 돕는 Datadog Admin을 위한 것입니다.

SAML 오류는 [SAML 문제 해결][2]을 참조하세요. 로그인은 되지만 잘못된 조직으로 연결되는 경우, [조직 간 전환][3]을 참조하세요.

## 일반적인 오류 {#common-errors}

다음 섹션에서 표시된 오류나 증상을 찾아 단계를 따릅니다.

### '계정이 다른 지역에 있을 수 있습니다' 오류 {#your-account-may-be-in-a-different-region-error}

이 오류는 로그인 페이지에서 자격 증명을 인증할 수 없을 때 나타납니다. 일반적인 원인은 계정이 속한 Datadog 사이트가 아닌 다른 사이트에서 로그인하는 것입니다. 각 사이트에는 고유한 로그인 페이지가 있으며, 한 사이트의 계정은 다른 사이트에서 작동하지 않습니다.

1. 로그인 페이지의 사이트 선택기에서 사이트를 선택하거나 해당 사이트의 로그인 URL로 직접 이동합니다. 전체 사이트 목록은 [Datadog 사이트 시작하기][4]를 참조하세요.
2. 오류가 지속되거나 계정이 속한 사이트를 모르는 경우, 모든 지역 로그인 페이지를 사용합니다.
    1. 오류 메시지에서 {{< ui >}}Login (all regions){{< /ui >}} 링크를 선택하거나 [모든 지역 로그인 페이지][1]로 이동합니다.
    1. 이메일을 입력합니다.
    1. Datadog에서 이메일로 보낸 8자리 인증 코드를 입력합니다.
    1. 조직을 선택합니다.

<div class="alert alert-info">모든 지역 로그인은 US1-FED에서 사용할 수 없습니다.</div>

### 인증 코드 또는 비밀번호 재설정 이메일이 도착하지 않음 {#the-verification-code-or-password-reset-email-does-not-arrive}

스팸 필터나 회사 이메일 필터링이 인증 코드 및 비밀번호 재설정 이메일을 차단할 수 있습니다. 메시지가 예상한 주소가 아닌 다른 주소로 전송되었을 수도 있습니다.

- 스팸 또는 정크 메일 폴더를 확인합니다.
- Datadog 계정에 사용된 이메일 주소를 입력했는지 확인합니다.
- 회사 IT 팀에 Datadog에서 보낸 메시지가 이메일 필터링에 의해 차단되는지 문의합니다. 인증 코드 이메일은 `no-reply@dtdg.co`에서 발송됩니다.

조직에서 싱글 사인온(SSO) 또는 Google 로그인을 요구하는 경우, 비밀번호 재설정은 적용되지 않습니다. <a href="#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in">SSO 또는 Google 로그인을 요구하는 조직에서 비밀번호가 작동하지 않는 경우를 참조하세요.

### SSO 또는 Google 로그인을 요구하는 조직에서 비밀번호가 작동하지 않음 {#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in}

Datadog Admin은 조직에서 허용하는 로그인 방법을 제한할 수 있습니다. SAML 싱글 사인온 또는 Google 로그인만 허용되는 경우, 이전에 비밀번호가 올바르게 작동했더라도 더 이상 작동하지 않습니다.

- 조직에서 사용하는 로그인 방법을 Datadog Admin이나 IT 팀에 문의하세요.
- 로그인 페이지에서 SAML로 로그인하려면 {{< ui >}}Using Single Sign-On?{{< /ui >}}를 선택하거나, {{< ui >}}Sign in with Google{{< /ui >}}을 선택하세요.
- Datadog Admin은 {{< ui >}}Organization Settings{{< /ui >}}의 [로그인 방법][5] 페이지에서 허용된 방법을 검토할 수 있습니다.

싱글 사인온을 선택한 후 발생하는 SAML 오류는 [SAML 문제 해결][2]을 참조하세요.

### 초대가 만료되었거나 계정이 활성화되지 않음 {#an-invite-has-expired-or-the-account-is-not-active}

초대는 만료되며, 활성화된 적이 없거나 비활성화된 계정은 로그인할 수 없습니다.

- Datadog Admin에게 새 초대장을 보내 달라고 요청하거나 계정이 활성 상태인지 확인해 달라고 하세요.
- 가장 최근에 받은 초대 이메일을 열고 그 안에 있는 링크를 사용하세요.

### MFA 장치에 대한 액세스 불가 {#you-do-not-have-access-to-your-mfa-device}

인증기 앱에 액세스할 수 없는 경우, 로그인 중에 {{< ui >}}Don't have access to your authenticator?{{< /ui >}}를 선택하세요. 그러면 복구 코드를 사용하거나 이메일로 일회용 복구 링크를 요청할 수 있습니다. 단계에 대해서는 [MFA 복구][7] 및 [MFA 구조][8]를 참조하세요.

두 옵션 모두 작동하지 않으면 Datadog Admin이나 [Datadog 지원팀](#contact-datadog-support)에 문의하여 액세스 권한을 복구하세요.

### 로그인 페이지가 제대로 작동하지 않거나 브라우저에서 계속 리디렉션됨 {#the-login-page-fails-or-keeps-redirecting-in-the-browser}

브라우저 쿠키나 확장 프로그램이 로그인 흐름을 방해할 수 있으며, 특히 여러 Datadog 사이트나 조직 간에 전환하는 경우 더욱 그렇습니다.

- 비공개 또는 시크릿 창을 사용해 보세요.
- Datadog 사이트 도메인(예: `datadoghq.com` 또는 `datadoghq.eu`)에 대한 쿠키를 삭제하세요.
- 다른 브라우저를 사용해 봅니다.

## Datadog 지원팀 문의 {#contact-datadog-support}

이 단계들로 문제가 해결되지 않으면 [Datadog 지원팀에 문의][6]하세요. 로그인 시도 화면 녹화본과 다음 질문에 대한 답변을 포함합니다.

- 로그인할 수 없는 사람이 귀하뿐입니까, 아니면 Datadog 조직의 모든 사람이 영향을 받습니까?
- 어떤 Datadog 조직 및 사이트에 접속하려고 하십니까(예: US1, US3 또는 EU1)?
- 비밀번호, Google, SAML 싱글 사인온 중 어떤 방식으로 로그인하십니까? SAML인 경우, 어떤 ID 공급자(IdP)를 사용하십니까?
- 정확한 오류 메시지는 무엇입니까?

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /ko/account_management/saml/troubleshooting/
[3]: /ko/account_management/org_switching/
[4]: /ko/getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /ko/help/
[7]: /ko/account_management/multi-factor_authentication/#mfa-recovery
[8]: /ko/account_management/multi-factor_authentication/#mfa-rescue