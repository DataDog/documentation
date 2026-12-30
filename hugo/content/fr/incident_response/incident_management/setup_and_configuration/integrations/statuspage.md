---
aliases:
- /fr/service_management/incident_management/guides/statuspage
- /fr/service_management/incident_management/integrations/statuspage/
- /fr/incident_response/incident_management/integrations/statuspage/
further_reading:
- link: integrations/statuspage/
  tag: Documentation
  text: Installer l'intégration Atlassian Statuspage
- link: https://app.datadoghq.com/integrations/statuspage
  tag: App
  text: Tuile d'intégration Statuspage dans l'application
- link: monitors/guide/integrate-monitors-with-statuspage/
  tag: Guide
  text: Intégration de moniteurs avec Statuspage
- link: /synthetics/notifications/statuspage/
  tag: Documentation
  text: Intégrez votre moniteur de test Synthetic avec Statuspage
title: Intégrer Atlassian Statuspage avec Datadog Incident Management
---
## Présentation {#overview}

Statuspage d'Atlassian communique le statut en temps réel des services d'une organisation sur une page web. Activez l'intégration pour lier et mettre à jour automatiquement votre incident Statuspage sur la plateforme Datadog Incident Management. En tant qu'Incident Commander ou Responder, vous pouvez :
- Envoyer des messages destinés aux clients avec des informations précises et à jour
- Mettre à jour Statuspage lors de l'investigation d'un incident sans quitter la plateforme Datadog
- Résoudre simultanément les incidents Datadog et l'incident Statuspage associé

## Prérequis {#prerequisites}

Installez l'intégration via la [tuile Statuspage Integration][1]. Pour plus d'informations, consultez la documentation sur l'[intégration Statuspage][2].

Vous devez disposer d'un rôle avec l'autorisation Incident Settings Write pour activer l'intégration Atlassian Statuspage pour Incident Management.

## Configuration {#setup}

1. Sur la [page Integration Settings][3], recherchez l'intégration Atlassian Statuspage.
1. Activez **Enable Atlassian Statuspage incident creation**.

## Ajouter un incident Statuspage {#add-a-statuspage-incident}

Vous devez disposer d'un rôle avec les autorisations Incidents Write et Integrations Read pour ajouter un incident Statuspage.

1. Sur la [page Incidents][4], ouvrez un incident existant.
1. En haut de la page de l'incident, cliquez sur **Add a Statuspage incident**.
1. Renseignez tous les champs obligatoires, notamment Select a Statuspage, Incident name et Incident status. Vous pouvez également spécifier quels composants de Statuspage sont affectés.

{{< img src="incident_response/incident_management/guides/statuspage/add_update_statuspage_form.png" alt="Formulaire permettant d'ajouter ou de mettre à jour un incident Statuspage, avec les champs obligatoires Select a Statuspage, Incident name et Incident status" style="width:70%;" >}}

## Mettre à jour le statut {#update-status}

Une fois qu'une Statuspage est ajoutée à un incident, vous pouvez continuer à la mettre à jour jusqu'à ce que l'incident soit résolu.

{{< img src="incident_response/incident_management/guides/statuspage/update_status_modal.png" alt="Exemple d'incident montrant l'incident Statuspage lié et l'option Update Statuspage incident" style="width:80%;" >}}

1. Sur la [page Incidents][4], ouvrez l'incident que vous souhaitez mettre à jour.
1. Recherchez la Statuspage que vous avez ajoutée et cliquez sur le bouton pour ouvrir une fenêtre modale d'intégration. Vous pouvez dissocier l'intégration de Statuspage, modifier l'impact ou mettre à jour la Statuspage.
1. Cliquez sur **Update Statuspage** pour ouvrir les détails de la Statuspage liée et effectuer vos modifications.
1. Cliquez sur **Update** pour mettre à jour l'incident Statuspage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/statuspage
[2]: /fr/integrations/statuspage/
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: https://app.datadoghq.com/incidents