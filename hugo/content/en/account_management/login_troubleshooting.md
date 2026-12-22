---
title: Login Troubleshooting
description: Troubleshoot login errors for your Datadog account
further_reading:
- link: "/getting_started/site/"
  tag: "Documentation"
  text: "Getting Started with Datadog Sites"
- link: "/account_management/saml/troubleshooting/"
  tag: "Documentation"
  text: "SAML Troubleshooting"
- link: "/account_management/org_switching/"
  tag: "Documentation"
  text: "Switching Between Organizations"
- link: "/account_management/saml/"
  tag: "Documentation"
  text: "Single Sign On With SAML"
---

## Overview

This page provides troubleshooting instructions for common Datadog login errors. It is intended for users who cannot log in and for the Datadog Admins who help them.

For SAML errors, see [SAML Troubleshooting][2]. If you can log in but land in the wrong organization, see [Switching between organizations][3].

## Common errors

Find the error or symptom you see in the following sections, and follow the steps.

### "Your account may be in a different region" error

This error appears when the login page cannot authenticate your credentials. A common cause is logging in on a different Datadog site than the one your account belongs to. Each site has its own login page, and an account on one site does not work on another.

1. Choose the site with the site selector on the login page, or go directly to the site's login URL. For the full list of sites, see [Getting Started with Datadog Sites][4].
2. If the error persists, or you do not know which site your account belongs to, use the all-regions login:
    1. Select the {{< ui >}}Login (all regions){{< /ui >}} link in the error message, or go to the [all-regions login page][1].
    1. Enter your email.
    1. Enter the eight-digit verification code that Datadog emails you.
    1. Select your organization.

<div class="alert alert-info">The all-regions login is not available for US1-FED.</div>

### The verification code or password reset email does not arrive

Spam filters or company email filtering can block verification codes and password reset emails. The message can also go to a different address than the one you expect.

- Check your spam or junk folder.
- Confirm that you entered the email address used for the Datadog account.
- Ask your company's IT team whether email filtering blocks messages from Datadog. Verification code emails come from `no-reply@dtdg.co`.

If the organization requires single sign-on (SSO) or Google sign-in, a password reset does not apply. See <a href="#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in">A password does not work in an organization that requires SSO or Google sign-in.

### A password does not work in an organization that requires SSO or Google sign-in

A Datadog Admin can restrict which login methods an organization allows. If only SAML single sign-on or Google sign-in is allowed, a password does not work, even if it was correct before.

- Ask your Datadog Admin or IT team which login method the organization uses.
- On the login page, select {{< ui >}}Using Single Sign-On?{{< /ui >}} for SAML, or {{< ui >}}Sign in with Google{{< /ui >}}.
- Datadog Admins can review the allowed methods on the [Login Methods][5] page in {{< ui >}}Organization Settings{{< /ui >}}.

For SAML errors after you choose single sign-on, see [SAML Troubleshooting][2].

### An invite has expired or the account is not active

Invites expire, and an account that was never activated or was disabled cannot log in.

- Ask a Datadog Admin to send a new invite or to confirm that the account is active.
- Open the newest invite email and use the link in it.

### You do not have access to your MFA device

If you do not have access to your authenticator app, select {{< ui >}}Don't have access to your authenticator?{{< /ui >}} during login. You can then use a recovery code or request a one-time recovery link by email. For steps, see [MFA recovery][7] and [MFA rescue][8].

If neither option works, contact your Datadog Admin or [Datadog Support](#contact-datadog-support) to regain access.

### The login page fails or keeps redirecting in the browser

Browser cookies or extensions can interrupt the login flow, especially if you switch between several Datadog sites or organizations.

- Try a private or incognito window.
- Clear cookies for your Datadog site's domain (for example, `datadoghq.com` or `datadoghq.eu`).
- Try a different browser.

## Contact Datadog Support

If none of these steps resolve the problem, [contact Datadog Support][6]. Include a screen recording of the login attempt and answers to these questions:

- Are you the only person who cannot log in, or is everyone in your Datadog organization affected?
- Which Datadog organization and site are you trying to reach (for example, US1, US3, or EU1)?
- How do you log in: password, Google, or SAML single sign-on? If SAML, which identity provider (IdP)?
- What is the exact error message?

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /account_management/saml/troubleshooting/
[3]: /account_management/org_switching/
[4]: /getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /help/
[7]: /account_management/multi-factor_authentication/#mfa-recovery
[8]: /account_management/multi-factor_authentication/#mfa-rescue
