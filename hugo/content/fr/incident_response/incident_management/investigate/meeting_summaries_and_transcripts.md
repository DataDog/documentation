---
description: Examinez les résumés de réunion générés par l'IA, consultez les transcriptions
  de réunion en direct et réinvitez le Datadog Transcriber pendant un incident.
further_reading:
- link: /incident_response/incident_management/investigate/incident_ai
  tag: Documentation
  text: En savoir plus sur Incident AI
- link: /incident_response/incident_management/investigate/timeline
  tag: Documentation
  text: En savoir plus sur la chronologie de l'incident
title: Résumés et transcriptions de réunion
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Les résumés de réunion et les transcriptions de réunion en direct ne sont pas disponibles pour votre site Datadog sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI prend en charge trois plateformes de réunion : [Zoom][1], [Google Meet][2] et [Microsoft Teams][3]. Pour les réunions d'incident sur ces plateformes, Incident AI peut résumer et transcrire la conversation :

- **Résumés de réunion** : résumés de l'appel générés par l'IA, publiés sur la chronologie de l'incident et dans le canal de discussion. Les résumés sont publiés périodiquement pendant la réunion et à nouveau lorsqu'elle se termine.
- **Transcriptions de réunion en direct** : une transcription non modifiée de l'appel, enregistrée dans un notebook Datadog qui se met à jour pendant la réunion. La transcription fournit aux intervenants un enregistrement de la conversation, et Incident AI peut l'utiliser lors des enquêtes.

{{< img src="/incident_response/incident_management/investigate/meeting_summaries_transcripts.png" alt="Paramètres d'intégration Zoom avec les options Generate AI meeting summaries et Generate meeting transcripts activées." caption="Paramètres de résumé et de transcription de réunion pour Zoom. Google Meet et Microsoft Teams utilisent les mêmes paramètres." style="width:100%;" >}}

Les transcriptions de réunion en direct sont un ajout facultatif aux résumés de réunion. Pour configurer l'une ou l'autre fonctionnalité, consultez la page d'intégration de votre plateforme de réunion.

Les modifications des paramètres s'appliquent uniquement aux enregistrements qui commencent après que vous avez enregistré ces modifications. Elles n'affectent pas les enregistrements en cours et ne créent pas de notebooks pour les enregistrements passés. La désactivation de **Generate meeting transcripts** laisse les résumés de réunion activés. La désactivation de **Generate AI meeting summaries** désactive également **Generate meeting transcripts**.

Les deux fonctionnalités utilisent le Datadog Transcriber. Lorsqu'une réunion associée à un incident démarre, le Datadog Transcriber tente de rejoindre la réunion. Rejoindre la réunion peut prendre de 10 à 30 secondes. Si la réunion dispose d'un salon ou d'une salle d'attente, un participant doit autoriser le Datadog Transcriber à entrer avant que la transcription ne puisse commencer. Par défaut, Incident AI ne résume pas les réunions associées à des incidents privés.

## Résumés de réunion {#meeting-summaries}

Une fois le Datadog Transcriber connecté, il publie périodiquement des résumés en direct aux emplacements suivants pendant la réunion :

- La **chronologie de l'incident**, sous une entrée **Meeting Summary**.
- Le **canal de discussion d'incident**, à la fois dans le fil de discussion de la carte de réunion et sous forme de message dans le canal.

Lorsque la réunion se termine, le Datadog Transcriber publie un résumé final aux mêmes emplacements.

Une fois qu'un résumé est publié, vous pouvez l'approuver, modifier son texte ou le rejeter. Vous pouvez effectuer ces actions depuis la chronologie de l'incident dans Datadog, ou depuis le canal de discussion de l'incident si le résumé y a été diffusé.

Pour examiner un résumé depuis la chronologie de l'incident :

1. Ouvrez l'incident dans Datadog et recherchez l'entrée **Meeting Summary** sur la chronologie.
2. Cliquez sur l'icône de coche pour approuver le résumé, sur l'icône de crayon pour modifier son texte, ou sur l'icône de rejet pour le supprimer de la chronologie.

Lorsqu'un utilisateur approuve ou modifie un résumé, Datadog enregistre qui l'a fait. Une fois qu'un résumé est modifié, il ne peut plus être approuvé ; la version modifiée prévaut. Le rejet d'un résumé le supprime de la chronologie de l'incident pour tout le monde et masque son contenu dans les canaux de discussion connectés. Datadog demande une confirmation avant le rejet, car cette action ne peut pas être annulée.

Si le résumé a été diffusé sur le canal de discussion de l'incident, utilisez les boutons **Approve**, **Edit** ou **Reject summary** sur le message.

## Transcriptions de réunion en direct {#live-meeting-transcripts}

Les transcriptions de réunion en direct enregistrent la conversation d'une réunion d'incident dans un notebook Datadog, avec les noms des intervenants et les horodatages dans votre fuseau horaire. Le notebook se met à jour pendant la réunion et reste disponible par la suite.

### Afficher une transcription {#view-a-transcript}

Une fois l'enregistrement lancé, ouvrez le notebook de transcription à partir de l'un de ces emplacements :

- L'entrée **Meeting Transcript** sur la chronologie de l'incident.
- L'action **View Transcript** de la réunion liée.
- Le lien de transcription dans le fil de discussion de la carte de réunion du canal Slack de l'incident.

Le notebook comprend une carte d'incident, un lien pour rejoindre la réunion et une section pour chaque session d'enregistrement. Il inclut uniquement la parole capturée pendant que le Datadog Transcriber enregistre.

Lorsque l'enregistrement se termine, Datadog finalise la transcription et l'entrée de la chronologie passe de **LIVE** à **ENDED**. Si vous réinvitez le Datadog Transcriber, Datadog ajoute une session au même notebook et réutilise l'entrée de la chronologie de la réunion. Les sessions précédentes sont conservées.

### Accès au notebook de transcription {#transcript-notebook-access}

Datadog définit l'accès au notebook de transcription en fonction de la visibilité de l'incident et de la liste des intervenants, et met à jour l'accès lorsque l'un ou l'autre change. Par exemple, si un incident visible par l'organisation devient privé, l'accès est limité aux intervenants de l'incident. Un intervenant qui perd l'accès à un incident perd également l'accès à sa transcription, qui peut contenir des informations sensibles.

Le tableau suivant indique qui a accès au notebook de transcription :

| Visibilité de l'incident | Pendant qu'un enregistrement est actif | Une fois tous les enregistrements terminés |
| --- | --- | --- |
| Visible par l'organisation | Les membres de l'organisation reçoivent un accès Viewer. | Les membres de l'organisation reçoivent un accès Editor. |
| Privé | Les intervenants en cas d'incident reçoivent un accès Viewer. | Les intervenants en cas d'incident reçoivent un accès Editor. |

Réinviter le Datadog Transcriber ramène le notebook à un accès Viewer jusqu'à la fin de l'enregistrement. Les mises à jour des accès peuvent mettre du temps à apparaître.

## Conservation et suppression {#retention-and-deletion}

<div class="alert alert-info">Lorsque les résumés de réunion sont activés, un <a href="https://www.datadoghq.com/legal/subprocessors/">sous-traitant</a> Datadog enregistre et transcrit l'audio de la réunion. Après une période de conservation de 7 jours, le sous-traitant supprime automatiquement les données qu'il détient. Cette période de conservation ne s'applique pas aux transcriptions de réunion en direct, qui restent dans leur notebook Datadog tant que le notebook existe.</div>

Pour supprimer les résumés et les transcriptions de réunion :

- **Résumés de réunion** : Rejetez le résumé. Pour connaître les étapes, consultez la section [Résumés de réunion](#meeting-summaries).
- **Transcriptions de réunion en direct** : Supprimez le notebook de transcription ou supprimez l'incident, ce qui supprimera également les notebooks de transcription qui y sont associés.

**Remarque** : Si vous supprimez un notebook pendant l'enregistrement, les mises à jour de ce notebook s'arrêtent et Datadog ne le recrée pas pour cet enregistrement. Le Datadog Transcriber reste dans la réunion.

## Réinviter le Datadog Transcriber {#re-invite-the-datadog-transcriber}

La réinvitation nécessite l'autorisation de modifier l'incident et, pour les organisations facturées par siège, un [siège Incident Management ou Incident Response][4]. La réinvitation ne contourne pas les conditions qui empêchent la synthèse, notamment l'exclusion par défaut des incidents privés.

Si le Datadog Transcriber quitte une réunion, réinvitez-le à la même réunion liée pour reprendre la synthèse et la transcription :

1. Ouvrez l'incident dans Datadog.
2. Dans l'en-tête de l'incident, ouvrez le menu de la réunion liée.
3. Cliquez sur **Add Transcriber** (l'icône de robot) à côté de la réunion.
4. Si nécessaire, autorisez Datadog Transcriber à rejoindre la réunion depuis le hall d'accueil ou la salle d'attente afin que la transcription puisse commencer.

L'icône de robot indique si le transcripteur est en train de rejoindre la réunion ou s'il y est déjà. Si vous ne pouvez pas ajouter le transcripteur, survolez l'icône pour en connaître la raison.

Une invite à réinviter le transcripteur peut également apparaître dans le fil de discussion de la carte de réunion Slack ou Microsoft Teams de l'incident après son départ. Cela peut se produire après l'expiration du délai d'attente d'admission ou d'arrivée des participants, après que tout le monde a quitté la réunion ou lorsque quelqu'un retire le transcripteur. Sélectionnez **Oui** pour réinviter le transcripteur ou **Non** pour refuser l'invite.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration/#meeting-summaries
[2]: /fr/incident_response/incident_management/setup_and_configuration/integrations/google_meet/#meeting-summaries
[3]: /fr/incident_response/incident_management/setup_and_configuration/integrations/microsoft_teams/#meeting-summaries
[4]: /fr/account_management/billing/incident_response/#allocate-seats