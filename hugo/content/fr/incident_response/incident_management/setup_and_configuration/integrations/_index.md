---
aliases:
- /fr/service_management/incident_management/integrations/
- /fr/service_management/incident_management/incident_settings/integrations/
- /fr/incident_response/incident_management/integrations
description: Découvrez comment connecter Datadog Incident Management à des outils
  tiers pour automatiser les workflows, synchroniser les communications et rationaliser
  la réponse aux incidents.
title: Integrations d'incident
---
## Présentation {#overview}

Datadog Incident Management s'intègre à des plateformes tierces pour faciliter la collaboration et la réponse. Les intégrations relient vos workflows d'incident aux systèmes de gestion des tickets, aux canaux de communication et aux pages de statut afin que vos équipes puissent se coordonner, faire remonter les incidents et les résoudre à l'aide de leurs outils habituels.

Utilisez les intégrations dans Datadog Incident Management pour :

- **Automatiser les workflows :** Déclenchez des actions dans des systèmes externes (comme la création de tickets Jira ou la mise à jour de Statuspage) directement depuis les incidents Datadog.
- **Centraliser la communication :** Synchronisez les mises à jour et les notifications d'incident avec des outils de chat, des plateformes de ticketing et des systèmes d'astreinte pour tenir les parties prenantes informées.
- **Personnaliser les réponses :** Adaptez les paramètres d'intégration aux processus de réponse aux incidents de votre organisation, en veillant à ce que les bonnes personnes et les bons systèmes soient sollicités au bon moment.

## Paramètres d'intégration {#integration-settings}

Configurez et gérez les intégrations liées aux incidents depuis la page **Incident Settings**. Connectez des outils tels que Slack ou Microsoft Teams pour automatiser les notifications, la création de tickets et la collaboration pendant les incidents.

Pour intégrer Incident Management à une application tierce, installez l'intégration de cette application dans la [bibliothèque d'intégrations Datadog][1].

Ensuite, configurez l'intégration pour Incident Management en accédant à [**Incidents > Settings > Integrations**][2].

## Configuration {#setup}

{{< whatsnext desc="Configurez et utilisez les intégrations suivantes dans le contexte de Datadog Incident Management :">}}
    {{< nextlink href="/incident_response/incident_management/integrations/slack" >}}Slack{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/microsoft_teams" >}}Microsoft Teams{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/google_meet" >}}Google Meet{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration" >}}Zoom{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/google_chat" >}}Google Chat{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/jira" >}}Jira{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/servicenow" >}}ServiceNow{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/status_pages" >}}Pages de statut{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/statuspage" >}}Atlassian Statuspage{{< /nextlink >}}
{{< /whatsnext >}}

## Autres intégrations {#other-integrations}

Incident Management s'intègre également à :

- [Datadog On-Call][3] pour envoyer une alerte aux équipes On-Call à partir d'un incident. Vous pouvez configurer Incident Management pour résoudre automatiquement les alertes On-Call associées lorsque l'incident correspondant est résolu.
- [PagerDuty][4] et [Opsgenie][5] pour envoyer des notifications d'incident à vos ingénieurs d'astreinte. Avec PagerDuty, vous pouvez également résoudre automatiquement les incidents PagerDuty associés lorsque l'incident Datadog correspondant est résolu.
- [Confluence][6] et [Google Drive][7] pour enregistrer les post-mortems d'incident. Pour configurer cela, créez un [modèle de post-mortem][8] avec Confluence ou Google Drive comme emplacement d'enregistrement.
- [Webhooks][9] pour envoyer des notifications d'incident via des webhooks (par exemple, [envoyer des SMS à Twilio][10]).

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/incidents/settings#Integrations
[3]: /fr/incident_response/on-call/
[4]: /fr/integrations/pagerduty/
[5]: /fr/integrations/opsgenie/
[6]: /fr/integrations/confluence/
[7]: /fr/integrations/google-drive/
[8]: /fr/incident_response/incident_management/setup_and_configuration/templates/#save-location
[9]: /fr/integrations/webhooks/
[10]: /fr/integrations/webhooks/#sending-sms-through-twilio