---
description: Connectez votre propre serveur SMTP pour envoyer les e-mails d'abonnement
  à la page de statut depuis votre propre domaine.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentation
  text: Pages de statut
title: Configuration SMTP
---
## Présentation {#overview}

La page SMTP Configuration dans Organization Settings vous permet de connecter votre propre serveur SMTP afin que les e-mails d'abonnement à la page de statut soient envoyés depuis votre propre domaine au lieu de l'adresse d'expéditeur Datadog par défaut. Cela améliore l'image de marque, renforce la confiance des abonnés et réduit la probabilité que les notifications soient filtrées en tant que spam.

<div class="alert alert-danger">Vous devez disposer des <code>org_management</code> autorisations pour ajouter et gérer des serveurs SMTP.</div>

## Ajouter un serveur SMTP {#add-an-smtp-server}

1. Dans Datadog, accédez à [**Organization Settings** > **SMTP Configuration**][1].
1. Cliquez sur **Add SMTP Server**.
1. Remplissez les champs requis par votre fournisseur d'e-mail et cliquez sur **Add SMTP Server**.
1. Sélectionnez le serveur et cliquez sur **Test Connection** pour vérifier la configuration.

Une fois que vous avez ajouté et validé votre serveur SMTP, vous pouvez le sélectionner comme domaine d'expéditeur d'e-mail sur vos [pages de statut][2].

<div class="alert alert-info">
Si le serveur SMTP sélectionné échoue, les notifications sont envoyées aux abonnés via <strong>Datadog Default</strong> (<code>no-reply@dtdg.co</code>).
</div>

## Fournisseurs pris en charge {#supported-providers}

Les fournisseurs d'e-mail suivants sont pris en charge :

| Fournisseur | Host SMTP | Ports TLS |
|---|---|---|
| SendGrid | `smtp.sendgrid.net` | 587, 465 |
| Mailgun | `smtp.mailgun.org` | 587, 465 |
| Amazon SES | `*.amazonaws.com` | 587, 465 |
| Postmark | `smtp.postmarkapp.com` | 587, 465 |
| SparkPost | `smtp.sparkpostmail.com` | 587, 465 |
| Mandrill (Mailchimp Transactional) | `smtp.mandrillapp.com` | 587, 465 |
| Brevo (anciennement Sendinblue) | `smtp-relay.brevo.com` | 587, 465 |
| Elastic Email | `smtp.elasticemail.com` | 587, 465 |
| Google Workspace / Gmail | `smtp.gmail.com` | 587, 465 |
| Google Workspace / Gmail (Relay) | `smtp-relay.gmail.com` | 587, 465 |
| Microsoft 365 / Outlook | `smtp.office365.com` | 587, 465 |

Si votre fournisseur ne figure pas dans la liste, [soumettez une demande][3] pour qu'il soit ajouté.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/smtp-configuration/smtp-servers
[2]: /fr/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[3]: https://app.datadoghq.com/forms/share/0e60439939478dc5063c2bc665a8cfdaf1b9ec19f6df55821c82096cbd3f9672