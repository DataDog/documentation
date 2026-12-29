---
description: Examinez les investigations de Bits Security Analyst sur les signaux
  Cloud SIEM, y compris les verdicts, les preuves, les étapes d'investigation et les
  communications avec les utilisateurs.
further_reading:
- link: /bits_ai/bits_security_analyst/respond
  tag: Documentation
  text: Répondre avec Bits Security Analyst
- link: /bits_ai/bits_security_analyst/knowledge_sources
  tag: Documentation
  text: Sources de connaissances
title: Investiguer avec Bits Security Analyst
---
## Comment Bits Investigation enquête {#how-bits-investigates}

Les investigations de Bits Security Analyst sont autonomes. Lorsqu'une règle de détection est activée pour Bits Security Analyst, Bits examine chaque signal éligible généré par la règle. Il interroge les signaux de sécurité, les logs et toutes les sources tierces connectées, analyse les résultats et recommande l'un des verdicts suivants :

- Benign
- Suspicious
- Malicious

Bits applique vos [sources de connaissances][1] pendant l'investigation, de sorte que son raisonnement reflète les politiques et l'environnement de votre organisation. Par défaut, Bits examine les signaux de gravité moyenne ou supérieure. Pour modifier les règles et les niveaux de gravité des signaux que Bits examine, consultez [Configurer Bits Security Analyst][2].

## Trouver des investigations {#find-investigations}

Dans le [Cloud SIEM Signals Explorer][3], cliquez sur l'onglet **Bits Security Analyst** pour afficher uniquement les signaux sur lesquels Bits a mené une investigation. Dans la colonne **Severity**, le statut Bits AI s'affiche sous la forme **Investigating** jusqu'à ce que Bits marque le signal comme **Benign**, **Suspicious** ou **Malicious**.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="L'explorateur de signaux Cloud SIEM, sur l'onglet Bits Security Analyst" style="width:100%;" >}}

Lorsque vous utilisez les notifications Cloud SIEM pour envoyer de nouvelles alertes de signal à votre [plateforme de notification][8], Bits met automatiquement à jour ces notifications avec sa conclusion et un lien vers l'investigation complète. Pour être averti lorsqu'une investigation est terminée, consultez [Recevoir des notifications pour les investigations terminées](#get-notifications-for-completed-investigations).

## Examiner une investigation {#review-an-investigation}

Cliquez sur une ligne contenant une investigation Bits pour ouvrir le panneau latéral **Bits AI Investigation**. Le panneau latéral affiche :

- **Conclusion** : Le verdict et les preuves clés que Bits a utilisées pour y parvenir.
  {{< img src="bits_ai/bits_security_analyst_example_conclusion.png" alt="Exemple de détection de Bits Security Analyst, intitulée « AWS IAM AdministratorAccess policy was applied to a user », évaluée comme bénigne." style="width:100%;" >}}
- **Suggested next steps** : Recommandations pour répondre au signal, telles que l'ajustement des règles ou les mesures d'atténuation. Pour plus de détails, consultez [Répondre avec Bits Security Analyst][5].
  {{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="La section Rule Tuning Recommendations d'une investigation, qui comprend deux suggestions de suppression indiquant chacune ce qu'il faut modifier et pourquoi, avec un bouton Create Suppression pour chacune" style="width:100%;" >}}
- **Investigative steps** : Chaque requête de données exécutée par Bits, avec les résultats intégrés, des liens vers les requêtes complètes et l'analyse de chaque étape. Si Bits a appliqué un contexte situationnel ou des compétences, la section **Organization context** en haut les répertorie. Pour plus de détails, consultez [Voir quand Bits utilise des connaissances dans une investigation][7].
  {{< img src="bits_ai/bits_security_analyst_example_investigative_steps_01.png" alt="La section Investigative Steps d'une investigation, montrant les questions auxquelles Bits a répondu concernant l'activité de clonage GitHub d'un utilisateur, avec un résumé de chaque résultat et les requêtes sous-jacentes" style="width:100%;" >}}

### Agir depuis le panneau latéral {#take-action-from-the-side-panel}

Depuis le panneau latéral, vous pouvez également :

- Créer un dossier avec les résultats d'investigation Bits pré-remplis
- Exécuter un workflow avec un blueprint SOAR
- Déclarer un incident
- Ajouter une suppression de règle
- Archiver le signal ou afficher le signal dans l'interface Cloud SIEM habituelle
- Donner votre avis à Bits sur son analyse

## Prise de contact avec l'utilisateur {#user-outreach}

Lorsque la meilleure étape suivante consiste à interroger la personne concernée, Bits peut contacter directement l'utilisateur associé à un signal dans Slack pour lui demander s'il a effectué l'activité. Par exemple, si un utilisateur se connecte depuis un emplacement inhabituel, Bits peut lui demander de confirmer la connexion. Bits traite la réponse comme une preuve dans l'investigation, parallèlement aux logs et à la télémétrie qu'il a interrogés.

La prise de contact avec l'utilisateur est disponible dans Slack. Bits envoie le message à l'utilisateur dans Slack via l'application Datadog.

La prise de contact avec l'utilisateur apparaît dans l'investigation comme suit :

- Le message envoyé par Bits, son destinataire et le moment de son envoi.
- La réponse de l'utilisateur et son impact sur le verdict.
- Si Bits n'a pas envoyé de message, ou si l'utilisateur n'a pas répondu, l'investigation indique que la prise de contact n'a pas abouti et pourquoi.

Selon votre [mode de prise de contact][6], Bits prend contact de l'une des deux manières suivantes :

- **Manual** : Bits prépare la prise de contact, et un analyste l'examine et l'approuve avant son envoi.
- **Automated** : Bits prend automatiquement contact avec l'utilisateur pour les règles que vous autorisez. Les analystes peuvent toujours lancer une prise de contact manuellement sur n'importe quelle règle.

Pour choisir un mode de prise de contact et définir les domaines autorisés, consultez [Configurer la prise de contact utilisateur][6].

## Recevoir des notifications pour les investigations terminées {#get-notifications-for-completed-investigations}

Vous pouvez créer des règles de notification de sécurité pour être averti lorsque Bits Security Analyst termine une investigation. Suivez les instructions dans [Créer des règles de notification][4]. Lorsque vous spécifiez les tags et les attributs qui doivent être présents pour que la règle de notification soit déclenchée, ajoutez le tag `@workflow.bits_investigator.state:*`.

## Donner votre avis {#give-feedback}

À la fin d'une investigation, utilisez les commandes du panneau latéral pour donner votre avis à Bits sur l'exactitude de sa conclusion et des éléments de preuve qu'il a présentés. Lorsque Bits se trompe, indiquez quel était le verdict correct et pourquoi. Un avis précis est plus utile qu'une simple évaluation.

Les avis sont examinés et pris en compte pour les futures investigations.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_security_analyst/knowledge_sources
[2]: /fr/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[3]: https://app.datadoghq.com/security/siem/signals
[4]: /fr/security/notifications/rules#create-notification-rules
[5]: /fr/bits_ai/bits_security_analyst/respond
[6]: /fr/bits_ai/bits_security_analyst/configure#configure-user-outreach
[7]: /fr/bits_ai/bits_security_analyst/knowledge_sources#view-when-bits-uses-knowledge-in-an-investigation
[8]: /fr/security/notifications/