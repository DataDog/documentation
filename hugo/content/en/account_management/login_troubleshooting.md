---
title: Login Troubleshooting
further_reading:
- link: "/getting_started/site/"
  tag: "Documentation"
  text: "Getting Started with Datadog Sites"
- link: "/account_management/saml/troubleshooting/"
  tag: "Documentation"
  text: "SAML Troubleshooting"
- link: "/account_management/org_switching/"
  tag: "Documentation"
  text: "Switching between organizations"
- link: "/account_management/saml/"
  tag: "Documentation"
  text: "Single Sign On With SAML"
---

## Overview

This page provides troubleshooting instructions for common errors when logging in to Datadog.

For SAML errors, see [SAML Troubleshooting][2].

## Common errors 

Login problems often have a common cause, such as using the wrong Datadog site or a login method your organization does not allow.

If you don't know which Datadog site your account belongs to, use the [all-regions login page][1] to find your account on any site. This page is not available for US1-FED.

This page is for anyone who cannot log in to Datadog and for Datadog Admins who help them. Find the error or symptom you see in the headings below, and follow the steps under it.

If you can log in but land in the wrong organization, see [Switching between organizations][3].

### The error "Your account may be in a different region" appears

Each Datadog site has its own login page, and an account that exists on one site does not work on another. This error appears when the login page cannot authenticate the credentials. One common cause is signing in on a different site than the one the account belongs to.

1. Choose the site with the site selector on the login page, or go directly to the site's login URL (for the full list, see [Getting Started with Datadog Sites][4])
2. If the error persists, select the **Login (all regions)** link in the error message. Enter your email, then the eight-digit verification code that Datadog emails you, and select your organization.

### The verification code or password reset email does not arrive

Spam filters or company email filtering can block verification codes and password reset emails. The message can also go to a different address than the one you expect.

- Check the spam and or Junk folders.
- Confirm that you entered the email address used for the Datadog account.
- Ask your  team whether email filtering blocks messages from Datadog. Verification code emails come from `no-reply@dtdg.co`.
- If the organization requires SSO or Google sign-in, a password reset does not apply. See the next section.

If you lost your 2FA device, your Datadog Admin or Datadog Support must help you regain access.

### A password does not work in an organization that requires SSO or Google sign-in

A Datadog Admin can restrict which login methods an organization allows. If only SAML single sign-on or Google sign-in is allowed, a password does not work, even if it was correct before.

- Ask your Datadog Admin or IT team which login method the organization uses.
- On the login page, select **Using Single Sign-On?** for SAML, or **Sign in with Google**.
- Datadog Admins can review the allowed methods on the [Login Methods][5] page in Organization Settings.

For SAML errors after you choose single sign-on, see [SAML Troubleshooting][2].

### An invite has expired or the account is not active

Invites expire, and an account that was never activated or was disabled cannot log in.

- Ask a Datadog Admin to send a new invite or to confirm that the account is active.
- Open the newest invite email and use the link in it.

### The login page fails or keeps redirecting in the browser

Browser cookies or extensions can interrupt the login flow, especially if you switch between several Datadog sites or organizations.

- Try a private or incognito window.
- Clear cookies for `datadoghq.com`, or for the site's domain.
- Try a different browser.

## Contact Datadog Support

If none of these steps resolve the problem, [contact Datadog Support][6]. Include a screen recording of the login attempt and answers to these questions:

- Are you the only person who cannot log in, or is everyone in your Datadog organization affected?
- Which Datadog organization and site are you trying to reach (for example, US1, US3, or EU1)?
- How do you sign in: password, Google, or SSO/SAML? If SSO/SAML, which SAML provider?
- What is the exact error message?

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /account_management/saml/troubleshooting/
[3]: /account_management/org_switching/
[4]: /getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /help/
