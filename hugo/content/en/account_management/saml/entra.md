---
title: Microsoft Entra ID SAML IdP
description: Configure Microsoft Entra ID as a SAML identity provider for Datadog single sign-on authentication.
aliases:
  - /account_management/saml/azure/
  - /account_management/faq/how-do-i-configure-azure-ad-as-a-saml-idp/
further_reading:
- link: "/account_management/saml/"
  tag: "Documentation"
  text: "Configure SAML for your Datadog account"
- link: "/account_management/multi_organization/"
  tag: "Documentation"
  text: "Configuring Teams & Organizations with Multiple Accounts"
---

## Setup

Follow the [Microsoft Entra single sign-on (SSO) integration with Datadog][1] tutorial to configure Entra ID as a SAML identity provider (IdP). **Note**: An Entra ID subscription is required. If you don't have a subscription, sign up for a [free account][2].

### Datadog

1. Go to the [Datadog SAML page][3].

2. Choose and upload the **SAML XML Metadata** file downloaded from Microsoft.

3. You should see the messages {{< ui >}}SAML is ready{{< /ui >}} and {{< ui >}}Valid IdP metadata installed{{< /ui >}}:

    {{< img src="account_management/saml/SAML_Configuration___Datadog11.png" alt="SAML_Configuration___Datadog11" style="width:70%;">}}

4. Click {{< ui >}}Enable{{< /ui >}} to start using Entra ID single sign-on with SAML:

    {{< img src="account_management/saml/SAML_Configuration___Datadog12.png" alt="SAML_Configuration___Datadog12" style="width:70%;">}}

### Advanced URL

If you are using SSO with a Datadog button or link, a sign-on URL is required:

1. Retrieve your Single Sign-on URL from the [Datadog SAML page][3]:

    {{< img src="account_management/saml/SAML_Configuration___Datadog13.png" alt="SAML_Configuration___Datadog13" style="width:70%;">}}

2. In Microsoft Entra ID, navigate to the SSO Configuration section of your application, check {{< ui >}}Show advanced URL settings{{< /ui >}}, and add your single sign-on URL.

## Multiple Datadog organizations

[Configure SAML separately for each child organization][4]. If you plan to use a separate Entra enterprise application for each organization, compare the Datadog service provider (SP) metadata for each organization first.

| Microsoft Entra ID setting | Value in the Datadog SP metadata |
|---|---|
| {{< ui >}}Identifier (Entity ID){{< /ui >}} | The `entityID` attribute of `EntityDescriptor` |
| {{< ui >}}Reply URL (Assertion Consumer Service URL){{< /ui >}} | The `Location` attribute of `AssertionConsumerService` |

After you enable [IdP-initiated login][5], download the updated SP metadata for the organization. The reply URL is organization-specific. Two organizations with different reply URLs can still have the same entity ID.

Microsoft Entra ID [requires a unique identifier for a second application instance][6]. If the metadata lists the same entity ID for multiple organizations, contact [Datadog Support][7] before creating separate applications. Changing the identifier in Entra ID alone can cause a mismatch with the issuer in Datadog's sign-in request.

Test each sign-in path you use. Sign in from the Entra application tile, sign in from Datadog, and switch organizations in Datadog. A successful sign-in from the tile tests only the IdP-initiated flow.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/en-us/entra/identity/saas-apps/datadog-tutorial
[2]: https://azure.microsoft.com/free/
[3]: https://app.datadoghq.com/organization-settings/login-methods/saml
[4]: /account_management/multi_organization/#set-up-saml
[5]: /account_management/saml/#idp-initiated-login
[6]: https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/troubleshoot-saml-based-sso
[7]: /help/
