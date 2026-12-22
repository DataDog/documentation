---
description: Créez des réunions Google Meet pour les incidents Datadog en un clic
  ou automatiquement, et générez des résumés de réunion par IA ainsi que des notebooks
  de transcription en direct.
further_reading:
- link: /incident_response/incident_management/setup_and_configuration/integrations
  tag: Documentation
  text: Paramètres des intégrations d'incident
- link: /integrations/google-meet-incident-management/
  tag: Documentation
  text: Intégration de Google Meet à Incident Management
- link: /incident_response/incident_management/investigate/meeting_summaries_and_transcripts
  tag: Documentation
  text: Résumés et transcriptions de réunion
title: Intégrer Google Meet à Datadog Incident Management
---
## Présentation {#overview}

L'intégration Google Meet pour Datadog Incident Management permet à votre équipe de démarrer une réunion Google Meet pour un incident. Vous pouvez créer des réunions en un clic ou automatiquement, en fonction de critères que vous définissez. Vous pouvez également générer des notebooks de transcription en direct et des résumés par IA des réunions Google Meet liées aux incidents.

## Prérequis {#prerequisites}

Pour utiliser les fonctionnalités Google Meet d'Incident Management, vous devez d'abord [installer l'intégration Google Meet Incident Management][1].

Après l'installation, accédez à **[Incident Response > Incident Management > Settings > Integrations][2]** pour configurer les fonctionnalités Google Meet pour Incident Management.

## Réunions Google Meet {#google-meet-meetings}

### Création de réunion en un clic {#one-click-meeting-creation}

Pour activer les réunions Google Meet en un clic pour les incidents :

1. Accédez à [**Settings > Integrations**][2] et sélectionnez **Google Meet**.
2. Activez **Enable Google Meet creation**.
3. Enregistrez vos paramètres.

Après avoir activé les réunions Google Meet en un clic, démarrez une réunion en cliquant sur **Start Google Meet** dans l'en-tête de l'incident. Vous êtes redirigé pour rejoindre la réunion dans votre navigateur.

### Création automatique de réunion {#automatic-meeting-creation}

Pour activer les réunions Google Meet automatiques basées sur des critères pour les incidents :

1. Accédez à [**Settings > Integrations**][2] et sélectionnez **Google Meet**.
2. Activez **Enable Google Meet creation**.
   1. Activez **Automatically create Google Meet meetings**.
   2. (Facultatif) Spécifiez les critères relatifs aux incidents qui déclenchent la création d'une réunion Google Meet. Si vous laissez les critères vides, toute modification apportée à un incident sans réunion Google Meet existante crée une réunion Google Meet.
3. Enregistrez vos paramètres.

### Signet Slack {#slack-bookmark}

Pour ajouter la réunion Google Meet de l'incident aux signets du canal Slack de l'incident :

1. Accédez à [**Settings > Integrations**][2] et sélectionnez **Slack**.
2. Activez **Add important links to the incident channel's bookmarks**.
3. Enregistrez vos paramètres.

Si l'incident possède un canal Slack, Datadog ajoute un signet pour la réunion Google Meet dans ce canal.

Pour plus de fonctionnalités Slack, consultez [Intégrer Slack à Datadog Incident Management][3].

### Résumés et transcriptions de réunion {#meeting-summaries}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Les résumés de réunion et les transcriptions de réunion en direct ne sont pas disponibles pour votre site Datadog sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI peut générer des résumés des réunions Google Meet liées aux incidents et, si vous le souhaitez, enregistrer les transcriptions en direct des réunions dans des notebooks Datadog.

<div class="alert alert-info">Lorsque les résumés de réunion sont activés, un <a href="https://www.datadoghq.com/legal/subprocessors/">sous-traitant</a> Datadog enregistre et transcrit l'audio de la réunion. Pour plus de détails sur la conservation, consultez <a href="/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#retention-and-deletion">Conservation et suppression</a> dans Résumés et transcriptions de réunion.</div>

#### Prérequis pour les résumés et transcriptions de réunion {#prerequisites-for-meeting-summaries-and-transcripts}

- Les fonctionnalités d'IA doivent être activées pour votre organisation.
- Vous devez utiliser un compte disposant de l'autorisation de modifier les paramètres d'incident.

**Remarque** : Si le paramètre **Generate meeting transcripts** n'est pas disponible, contactez le [support Datadog][4].

#### Activer les résumés et transcriptions de réunion {#enable-meeting-summaries-and-transcripts}

Pour activer les résumés et les transcriptions des réunions Google Meet liées aux incidents :

1. Accédez à [**Settings > Integrations**][2] et sélectionnez **Google Meet**.
2. Activez **Enable Google Meet creation**.
3. Activez **Generate AI meeting summaries**.
4. (Facultatif) Pour enregistrer les transcriptions en direct des réunions, activez **Generate meeting transcripts**, qui apparaît sous **Generate AI meeting summaries**.
5. (Facultatif) Ajoutez des conditions pour empêcher la génération de résumés pour des incidents spécifiques.
6. Enregistrez vos paramètres.

Pour consulter les résumés et les transcriptions, gérer l'accès au notebook des transcriptions et réinviter le transcripteur, consultez [Résumés et transcriptions de réunion][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/google-meet-incident-management/
[2]: https://app.datadoghq.com/incidents/settings?section=integrations
[3]: /fr/incident_response/incident_management/setup_and_configuration/integrations/slack
[4]: /fr/help/
[5]: /fr/incident_response/incident_management/investigate/meeting_summaries_and_transcripts