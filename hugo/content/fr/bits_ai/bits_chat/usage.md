---
description: Ouvrez Bits Chat depuis l'application web Datadog, l'application mobile,
  Slack ou Microsoft Teams.
further_reading:
- link: /bits_ai/bits_chat/
  tag: Documentation
  text: Bits Chat
- link: /bits_ai/bits_code/slack_code_channels/
  tag: Documentation
  text: Canaux de code avec Bits Code
- link: /integrations/microsoft-teams/
  tag: Documentation
  text: Intégration Microsoft Teams
title: Utilisez Bits Chat
---
Bits Chat dispose d'un contexte sur la documentation publique, la télémétrie et la propriété de Datadog. Utilisez Bits Chat pour poser des questions sur votre système ou sur un incident actif. Bits Chat est disponible dans l'application web Datadog, l'application mobile, Slack et Microsoft Teams.

Pour utiliser Bits Chat dans votre terminal, consultez [Bits CLI][12].

## Application web {#web-application}
Il existe plusieurs façons d'ouvrir Bits Chat dans l'application Web Datadog :
- Accédez directement à [Bits Chat][1].
- En haut à droite de la barre de navigation, cliquez sur {{< ui >}}Ask Bits{{< /ui >}}.
- Dans un produit Datadog intégré à Bits Chat, cliquez sur le bouton de déclenchement de l'IA (par exemple, {{< ui >}}Ask Bits{{< /ui >}}) ou {{< img src="bits_ai/dev_agent/twinkling_stars_icon.png" inline="true" style="width:24px" alt="">}} (l'icône d'étoiles scintillantes).
- Appuyez sur <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>I</kbd>.
- Dans le panneau de navigation de gauche, cliquez sur {{< ui >}}Bits AI{{< /ui >}}, puis sélectionnez {{< ui >}}Bits Chat{{< /ui >}}.

## Application mobile {#mobile-application}

Posez des questions à Bits sur votre système ou sur un incident actif depuis l'[application mobile][2]. 

1. Sur l'écran d'accueil, appuyez sur {{< ui >}}Bits Chat{{< /ui >}}.
1. Commencez à discuter avec Bits Chat par voix ou par texte.
{{< img src="bits_ai/getting_started/bits_ai_mobile_app_2026.png" alt="Vue du dashboard de la page d'accueil de l'application mobile avec Bits AI" style="width:40%;" >}}

## Slack {#slack}
Posez des questions à Bits, déclarez des incidents, déclenchez des enquêtes ou effectuez des modifications de code. Bits Chat répond dans le fil de discussion afin que votre équipe puisse conserver la question, le contexte et la réponse au même endroit.

1. Sélectionnez votre espace de travail Slack dans les [paramètres de Bits Chat][3].
2. Cliquez sur **Connect Slack account** pour autoriser Datadog à vous reconnaître dans les deux produits.
3. (Facultatif) Cliquez sur **Grant permissions** à votre espace de travail afin que Bits Chat puisse lire les conversations Slack pertinentes.

Une fois la configuration terminée, vous pouvez envoyer des requêtes à `@Datadog` en langage naturel vers les canaux de votre espace de travail avec l'application Datadog. 

{{< img src="bits_ai/getting_started/example-slack-query.png" alt="Résultat d'un exemple de requête de dépendance de service dans Slack" style="width:60%;">}}

### Canaux de code avec Bits Code {#code-channels-with-bits-code}

Demandez à Bits Chat d'effectuer une modification de code, et il crée un [canal de code][4] dédié à la tâche. Dans le canal de code, [Bits Code][5] travaille sur la modification avec vous et votre équipe.

## Microsoft Teams {#microsoft-teams}

Posez des questions à Bits sur votre système ou sur un incident actif depuis un canal Microsoft Teams. Bits Chat répond dans le fil de discussion du canal afin que votre équipe puisse conserver la question, le contexte et la réponse au même endroit.

1. [Installez l'intégration Microsoft Teams][6] et connectez votre locataire Microsoft à Datadog.
2. Ajoutez l'application Datadog à l'équipe où vous souhaitez utiliser Bits Chat.
3. [Connectez votre compte Microsoft Teams à votre compte Datadog][7]. Si vous mentionnez `@Datadog` avant de connecter votre compte, l'application Datadog vous invite à le faire.
4. (Facultatif) Pour permettre à Bits Chat de lire les messages précédents d'un fil de discussion afin de tenir compte du contexte, un administrateur Microsoft Teams doit [accorder à Datadog le consentement administrateur pour l'ensemble du locataire][8]. Sans consentement administrateur, Bits Chat utilise uniquement le message qui le mentionne.

Votre rôle Datadog doit disposer de l'autorisation **Bits Chat Access**. Consultez [Autorisations][9].

### Utilisation de Bits Chat dans Microsoft Teams {#using-bits-chat-in-microsoft-teams}

Dans un canal où l'application Datadog est installée, mentionnez `@Datadog`, puis posez votre question en langage naturel. Pour poser une question de suivi, répondez dans le même fil de discussion et mentionnez à nouveau `@Datadog`.

- Si votre locataire Microsoft est connecté à plus d'une organisation Datadog, Bits Chat demande quelle organisation utiliser. Lorsque vous répondez à une notification Datadog, telle qu'une alerte de monitor, Bits Chat utilise l'organisation qui l'a envoyée.
- Lorsque Bits Chat doit effectuer une action nécessitant une approbation, il publie une carte d'approbation dans le fil de discussion. Seul l'utilisateur ayant posé la question peut approuver ou refuser l'action.
- `@Datadog` les commandes, telles que `@Datadog incident`, fonctionnent parallèlement à Bits Chat.

### Limitations de Bits Chat dans Microsoft Teams {#bits-chat-limitations-in-microsoft-teams}

- Bits Chat répond uniquement dans les canaux Microsoft Teams. Il ne répond pas dans les conversations personnelles ou les conversations de groupe.
- Bits Chat dans Microsoft Teams ne peut pas démarrer ni orienter [Bits Investigations][10]. Pour démarrer une investigation, utilisez l'application web Datadog, l'application mobile, l'API ou un monitor. Pour recevoir les résultats d'investigation dans Microsoft Teams, [envoyez les notifications de monitor vers un canal Microsoft Teams][11].
- [Les canaux de code avec Bits Code](#code-channels-with-bits-code) ne sont pas pris en charge.

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ask
[2]: /fr/mobile/#installing
[3]: https://app.datadoghq.com/ask/settings
[4]: /fr/bits_ai/bits_code/slack_code_channels/
[5]: /fr/bits_ai/bits_code/
[6]: /fr/integrations/microsoft-teams/
[7]: /fr/integrations/microsoft-teams/#user-setup
[8]: /fr/integrations/microsoft-teams/#granting-additional-permissions
[9]: /fr/bits_ai/bits_chat/#permissions
[10]: /fr/bits_ai/bits_investigation/
[11]: /fr/bits_ai/bits_investigation/configure/#microsoft-teams-preview
[12]: /fr/bits_ai/bits_chat/bits_cli/