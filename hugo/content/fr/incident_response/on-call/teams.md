---
aliases:
- /fr/service_management/on-call/teams/
further_reading:
- link: /incident_response/on-call/
  tag: Documentation
  text: Datadog On-Call
title: Intégrer une équipe
---
Les Teams sont l'unité organisationnelle centrale de [Datadog On-Call][2]. Les alertes sont envoyées à une Team, et les plannings ou les politiques d'escalade de cette Team acheminent l'alerte vers l'un de ses membres.

Il n'y a aucune limite au nombre de Teams On-Call que vous pouvez créer.

Les Teams On-Call sont une extension de [Datadog Teams][1]. Les Teams On-Call sont répertoriées sur la page de présentation des [Teams][3], aux côtés des Teams qui n'effectuent pas de tâches d'astreinte. Datadog vous recommande d'utiliser des Teams existantes pour votre configuration On-Call dans la mesure du possible, car cela améliore la visibilité de votre Team On-Call.

### Intégrer une Team nouvelle ou existante {#onboard-a-new-or-existing-team}

1. Accédez à [**On-Call** > **Teams**][4] et sélectionnez **Set Up Team**.
1. Créez une nouvelle Team, sélectionnez une Team Datadog existante ou importez des configurations de Teams depuis PagerDuty.
  {{< tabs >}}
  {{% tab "New Team" %}}
  - **Team Name** : saisissez un nom pour votre Team. Datadog vous recommande de ne pas utiliser d'acronymes ici, sauf si l'acronyme est déjà largement utilisé dans votre organisation.
  - **Handle** : l'identifiant utilisé pour alerter la Team sur la plateforme Datadog. Vous pouvez modifier l'identifiant de votre Team à tout moment.
  - **Members** : ajoutez les membres de votre Team, y compris ceux qui n'effectuent pas de tâches d'astreinte.
  - **Description** : fournissez une description des responsabilités de votre Team. Par exemple : _Notre équipe est responsable de [primary responsibility]. Nous assurons [key objectives or activities] et intervenons [operational hours or conditions]._
  {{% /tab %}}
  {{% tab "Existing Team" %}}
  Sélectionnez une Team Datadog existante dans le menu déroulant.
  {{% /tab %}}
  {{< /tabs >}}
1. Ajoutez une politique d'escalade par défaut. 
   {{< img src="incident_response/on-call/teams/escalation_policy_blank.png" alt="Vue de configuration d'une nouvelle politique d'escalade. Envoie des notifications aux trois plannings proposés." style="width:80%;" >}}
   - Datadog propose automatiquement les plannings _Interrupt Handler_, _Primary_ et _Secondary_ pour votre Team. Vous pouvez définir ces plannings à l'étape suivante. 
   - Vous pouvez également notifier un planning existant appartenant à une autre Team. 

   Voir [Politiques d'escalade][5] pour plus de détails.
1. Définissez les plannings créés à l'étape précédente. 
   {{< img src="incident_response/on-call/teams/schedule_blank.png" alt="Vue de configuration d'un nouveau planning." style="width:80%;" >}}
   - **Schedule Time Zone** : sélectionnez le fuseau horaire dans lequel vous souhaitez faire fonctionner votre planning. Les autres paramètres, tels que les heures de transfert, respectent cette sélection.
   - **Schedule Rotations** : ajoutez les rotations souhaitées.
   Voir [Plannings][6] pour plus de détails.

### Étapes suivantes {#next-steps}

Configurez vos moniteurs, incidents ou autres ressources pour envoyer des alertes à votre Team On-Call. Voir [Envoyer une alerte][7].

Assurez-vous que les membres de votre Team On-Call ont configuré leurs [Notification Preferences][8].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/teams/
[2]: /fr/incident_response/on-call/
[3]: https://app.datadoghq.com/organization-settings/teams
[4]: https://app.datadoghq.com/on-call/
[5]: /fr/incident_response/on-call/escalation_policies
[6]: /fr/incident_response/on-call/schedules
[7]: /fr/incident_response/on-call/pages/
[8]: /fr/incident_response/on-call/notification_preferences