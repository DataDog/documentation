---
description: Ajoutez Datadog aux expéditeurs d'e-mails approuvés de votre organisation
  et vérifiez l'authentification de l'expéditeur afin que les e-mails de Datadog ne
  soient ni filtrés ni bloqués.
further_reading:
- link: /account_management/email_delivery/troubleshooting_email_delivery/
  tag: Documentation
  text: Résoudre les problèmes liés à un e-mail dont l'envoi a déjà échoué
- link: /account_management/email_delivery/how_email_delivery_works/
  tag: Documentation
  text: Comprendre les rebonds et les exclusions des envois
private: true
site_support_id: email_delivery
title: Configurer un acheminement fiable des e-mails
---
## Présentation {#overview}

Datadog envoie des e-mails à partir de plusieurs adresses et domaines. Partagez cette page avec la personne qui gère l'infrastructure e-mail de votre organisation.

## Ajouter Datadog à vos expéditeurs approuvés {#add-datadog-to-your-trusted-senders}

<div class="alert alert-warning">Les expéditeurs autorisés contournent le filtrage du spam et de l'usurpation d'identité. Les entrées qui contournent également l'authentification de l'expéditeur (SPF, DKIM, DMARC) risquent de permettre à un attaquant d'envoyer des e-mails qui seraient autrement filtrés. Ne désactivez pas les contrôles d'authentification pour ces entrées. Surveillez les exceptions que vous ajoutez.</div>

Si les e-mails de Datadog sont filtrés dans votre environnement, ajoutez les expéditeurs ci-dessous en tant que sources approuvées en utilisant la méthode conforme à la politique de sécurité des e-mails de votre organisation.

Ajoutez-les en tant qu'adresses individuelles :

```text
noreply@datadoghq.com
alert@datadoghq.com
billing@datadoghq.com
marketplace-subscriptions@datadoghq.com
trust@datadoghq.com
security@datadoghq.com
```

Ajoutez-les en tant que domaines :

```text
dtdg.co
dtdg.eu
admin.dtdg.co
dtdg-trial.co
admin.dtdg.eu
dtdg-trial.eu
ddog-gov.com
```

**Remarque** : Datadog possède toutes ces adresses et tous ces domaines. Cette liste peut ne pas être complète. Si vous recevez un e-mail de Datadog provenant d'un expéditeur qui n'est pas répertorié ici, contactez le [support Datadog][1].

## Vérifier l'authentification des expéditeurs {#check-your-sender-authentication}

Datadog publie des enregistrements SPF et DKIM pour ces domaines, de sorte que les e-mails de Datadog sont censés réussir les contrôles d'authentification entrants. Si ce n'est pas le cas, contactez le [support Datadog][1] en indiquant l'adresse du destinataire et l'heure approximative d'envoi.

Pour les échecs qui se sont déjà produits, consultez [Raisons courantes d'échec des e-mails][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: /fr/account_management/email_delivery/troubleshooting_email_delivery/#common-reasons-email-fails