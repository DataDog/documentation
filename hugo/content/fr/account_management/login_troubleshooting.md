---
description: Résoudre les erreurs de connexion à votre compte Datadog
further_reading:
- link: /getting_started/site/
  tag: Documentation
  text: Prise en main des sites Datadog
- link: /account_management/saml/troubleshooting/
  tag: Documentation
  text: Dépannage SAML
- link: /account_management/org_switching/
  tag: Documentation
  text: Basculer entre les organisations
- link: /account_management/saml/
  tag: Documentation
  text: Authentification unique avec SAML
title: Dépannage de la connexion
---
## Présentation {#overview}

Cette page fournit des instructions de dépannage pour les erreurs de connexion Datadog courantes. Elle est destinée aux utilisateurs qui ne peuvent pas se connecter et aux Datadog Admins qui les aident.

Pour les erreurs SAML, consultez [Dépannage SAML][2]. Si vous pouvez vous connecter mais que vous arrivez dans la mauvaise organisation, consultez [Basculer entre les organisations][3].

## Erreurs courantes {#common-errors}

Recherchez l'erreur ou le symptôme que vous rencontrez dans les sections suivantes et suivez les étapes.

### Erreur Your account may be in a different region {#your-account-may-be-in-a-different-region-error}

Cette erreur apparaît lorsque la page de connexion ne peut pas authentifier vos identifiants. Une cause fréquente est le fait de vous connecter à un site Datadog différent de celui auquel votre compte est associé. Chaque site possède sa propre page de connexion, et un compte sur un site ne fonctionne pas sur un autre.

1. Choisissez le site avec le sélecteur de site sur la page de connexion, ou accédez directement à l'URL de connexion du site. Pour la liste complète des sites, consultez [Prise en main des sites Datadog][4].
2. Si l'erreur persiste, ou si vous ne savez pas à quel site votre compte appartient, utilisez la connexion toutes régions :
    1. Sélectionnez le lien {{< ui >}}Login (all regions){{< /ui >}} dans le message d'erreur, ou accédez à la [page de connexion toutes régions][1].
    1. Saisissez votre adresse e-mail.
    1. Saisissez le code de vérification à huit chiffres que Datadog vous envoie par e-mail.
    1. Sélectionnez votre organisation.

<div class="alert alert-info">La connexion toutes régions n'est pas disponible pour US1-FED.</div>

### Le code de vérification ou l'e-mail de réinitialisation de mot de passe n'arrive pas {#the-verification-code-or-password-reset-email-does-not-arrive}

Les filtres anti-spam ou le filtrage des e-mails de l'entreprise peuvent bloquer les codes de vérification et les e-mails de réinitialisation de mot de passe. Le message peut également être envoyé à une adresse différente de celle que vous attendez.

- Vérifiez votre dossier spam ou courrier indésirable.
- Confirmez que vous avez saisi l'adresse e-mail utilisée pour le compte Datadog.
- Demandez à l'équipe informatique de votre entreprise si le filtrage des e-mails bloque les messages provenant de Datadog. Les e-mails contenant le code de vérification proviennent de `no-reply@dtdg.co`.

Si l'organisation exige une authentification unique (SSO) ou une connexion Google, la réinitialisation du mot de passe ne s'applique pas. Consultez <a href="#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in">Un mot de passe ne fonctionne pas dans une organisation qui exige une authentification SSO ou Google.

### Un mot de passe ne fonctionne pas dans une organisation qui exige une authentification SSO ou Google {#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in}

Un Datadog Admin peut restreindre les méthodes de connexion autorisées par une organisation. Si seule l'authentification unique SAML ou la connexion Google est autorisée, un mot de passe ne fonctionne pas, même s'il était correct auparavant.

- Demandez à votre Datadog Admin ou à votre équipe informatique quelle méthode de connexion l'organisation utilise.
- Sur la page de connexion, sélectionnez {{< ui >}}Using Single Sign-On?{{< /ui >}} pour SAML, ou {{< ui >}}Sign in with Google{{< /ui >}}.
- Les Datadog Admins peuvent consulter les méthodes autorisées sur la page [Login Methods][5] dans {{< ui >}}Organization Settings{{< /ui >}}.

Pour les erreurs SAML après avoir choisi l'authentification unique, consultez [Dépannage SAML][2].

### Une invitation a expiré ou le compte n'est pas actif {#an-invite-has-expired-or-the-account-is-not-active}

Les invitations expirent, et un compte qui n'a jamais été activé ou qui a été désactivé ne peut pas se connecter.

- Demandez à un Datadog Admin d'envoyer une nouvelle invitation ou de confirmer que le compte est actif.
- Ouvrez le dernier e-mail d'invitation et utilisez le lien qu'il contient.

### Vous n'avez pas accès à votre appareil MFA {#you-do-not-have-access-to-your-mfa-device}

Si vous n'avez pas accès à votre application d'authentification, sélectionnez {{< ui >}}Don't have access to your authenticator?{{< /ui >}} lors de la connexion. Vous pouvez ensuite utiliser un code de récupération ou demander un lien de récupération à usage unique par e-mail. Pour connaître la marche à suivre, consultez [Récupération MFA][7] et [Secours MFA][8].

Si aucune option ne fonctionne, contactez votre Datadog Admin ou le [support Datadog](#contact-datadog-support) pour retrouver l'accès.

### La page de connexion ne fonctionne pas ou provoque des redirections répétées dans le navigateur {#the-login-page-fails-or-keeps-redirecting-in-the-browser}

Les cookies ou les extensions du navigateur peuvent interrompre le flux de connexion, surtout si vous passez d'un site Datadog ou d'une organisation à l'autre.

- Essayez une fenêtre de navigation privée ou incognito.
- Effacez les cookies du domaine de votre site Datadog (par exemple, `datadoghq.com` ou `datadoghq.eu`).
- Essayez un autre navigateur.

## Contactez le support Datadog {#contact-datadog-support}

Si aucune de ces étapes ne résout le problème, [contactez le support Datadog][6]. Incluez un enregistrement d'écran de la tentative de connexion et les réponses à ces questions :

- Êtes-vous la seule personne à ne pas pouvoir vous connecter, ou toutes les personnes de votre organisation Datadog sont-elles concernées ?
- Quelle organisation et quel site Datadog essayez-vous d'atteindre (par exemple, US1, US3 ou EU1) ?
- Comment vous connectez-vous : mot de passe, Google ou authentification unique SAML ? Si vous utilisez SAML, quel est votre fournisseur d'identité (IdP) ?
- Quel est le message d'erreur exact ?

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /fr/account_management/saml/troubleshooting/
[3]: /fr/account_management/org_switching/
[4]: /fr/getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /fr/help/
[7]: /fr/account_management/multi-factor_authentication/#mfa-recovery
[8]: /fr/account_management/multi-factor_authentication/#mfa-rescue