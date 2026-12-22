---
aliases:
- /fr/service_management/on-call/escalation_policies/
further_reading:
- link: /incident_response/on-call/
  tag: Documentation
  text: Datadog On-Call
title: Politiques d'escalade
---
Dans Datadog On-Call, les politiques d'escalade garantissent que les Pages sont traitées rapidement. Les Pages sont escaladées via des étapes prédéfinies, sauf si elles sont acquittées dans les délais impartis.

Datadog crée une politique d'escalade par défaut lorsque vous [intégrez une équipe à On-Call][1].

## Créer une nouvelle politique d'escalade {#create-a-new-escalation-policy}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_2.png" alt="Un exemple de politique d'escalade." style="width:100%;" >}}

1. Accédez à [**On-Call** > **Escalation Policies**][2].
1. Sélectionnez [**+ New Escalation Policy**][3].
1. Saisissez un **Name** pour votre politique d'escalade. Par exemple, _Payment's Escalation Policy_.
1. Sélectionnez les **Teams** qui possèdent cette politique d'escalade.
1. Pour chaque étape d'escalade :
	   1. Décidez qui doit être notifié. Vous pouvez spécifier des utilisateurs individuels, des équipes ou la personne d'astreinte dans un planning.
	   1. Sélectionnez l'une des méthodes de notification suivantes : `Notify All`, `Round Robin`. Consultez [Types de notification des politiques d'escalade](#escalation-policy-step-notification-types) pour plus de détails.
	   1. Spécifiez le nombre de minutes dont dispose le destinataire pour accuser réception de la Page avant qu'elle ne soit escaladée au niveau suivant.
   Par exemple, ce qui suit notifiera l'utilisateur actuellement d'astreinte lorsqu'une Page est déclenchée. Elle sera escaladée vers Jane Doe si John n'accuse pas réception de la Page dans les 5 minutes.
   {{< img src="incident_response/on-call/escalation_policies/escalation_policy_2_steps_v2.png" alt="Une politique d'escalade configurée pour notifier l'utilisateur d'astreinte planifié et escalader vers Jane Doe si la Page n'est pas acquittée après 5 minutes." style="width:100%;" >}}
1. Définissez le nombre de répétitions des étapes si personne n'accuse réception de la Page.
1. Sélectionnez si Datadog doit automatiquement mettre à jour le statut de la Page à **Resolved** après l'exécution de toutes les règles et répétitions.

## Types de notification pour les étapes de la politique d'escalade {#escalation-policy-step-notification-types}
À chaque étape d'une politique d'escalade, vous pouvez conserver le comportement `Notify All` standard ou opter pour `Round Robin`.
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notification_type.png" alt="Sélecteur de type de notification lors de la création d'une politique d'escalade" style="width:100%;" >}}

### Notify all (default) {#notify-all-default}
Notifier toutes les cibles de l'étape en même temps.

Par exemple, si une étape inclut un utilisateur individuel, une équipe de trois membres et un planning, alors cinq personnes seront notifiées : l'utilisateur individuel, chacun des trois membres de l'équipe et l'utilisateur d'astreinte du planning.

### Round robin {#round-robin}
Distribuer automatiquement les Pages entre plusieurs cibles (utilisateurs, plannings, équipes) à tour de rôle pour assurer une répartition équitable de la charge.

Par exemple, si vous avez une équipe de support de 50 personnes, vous pouvez diviser l'équipe en cinq plannings de 10 personnes et configurer la politique suivante pour répartir uniformément la charge :
- Page A → Support Schedule Group 1
- Page B → Support Schedule Group 2
- Page C → Support Schedule Group 3
- Page D → Support Schedule Group 4
- Page E → Support Schedule Group 5
- Page F → Support Schedule Group 1
- Page G → Support Schedule Group 2

#### Comportement d'escalade {#escalation-behavior}
En mode round robin, si une Page n'est pas acquittée à temps, elle ne passe pas à la personne suivante dans la rotation round robin. Au lieu de cela, l'alerte est transmise à l'étape suivante de la politique d'escalade.

Si vous souhaitez que la Page soit transmise à la cible suivante dans la rotation round robin, utilisez une seule étape round robin dans votre politique d'escalade et configurez-la pour qu'elle se répète au moins autant de fois qu'il y a de cibles.

## Cibles de l'étape de la politique d'escalade {#escalation-policy-step-targets}
À chaque étape d'une politique d'escalade, vous pouvez notifier des utilisateurs individuels, des équipes entières ou toute personne d'astreinte selon un planning.

### Plannings {#schedules}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_schedule.png" alt="Exemple d'étape de politique d'escalade qui notifie un planning." style="width:100%;" >}}

Les politiques d'escalade peuvent notifier toute personne d'astreinte selon un planning prédéfini. Le système vérifie le planning et notifie la personne ou le groupe d'astreinte au moment de l'incident. L'utilisation de plannings est bénéfique pour :

- Acheminer les alertes vers les intervenants d'astreinte dans différents fuseaux horaires pour une couverture 24/7.
- Gérer le support hiérarchisé, où différentes équipes de rotation prennent en charge différents niveaux d'urgence.
- Notifications dynamiques pour les équipes ayant des responsabilités d'astreinte par rotation, garantissant que la bonne personne est toujours alertée.

Si personne n'est d'astreinte pour un planning donné, l'étape d'escalade est ignorée sans problème et le processus se poursuit sans délai ni interruption. L'interface utilisateur indique une escalade ignorée.

{{< img src="incident_response/on-call/escalation_policies/escalation_policy_schedule_skipped.png" alt="Exemple de politique d'escalade indiquant une escalade ignorée car personne n'est d'astreinte." style="width:100%;" >}}

### Utilisateurs {#users}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_user.png" alt="Exemple de politique d'escalade spécifiant un utilisateur dans la politique d'escalade." style="width:100%;" >}}

Vous pouvez inclure des utilisateurs spécifiques dans une politique d'escalade pour garantir que des personnes clés soient toujours notifiées en cas de Page. Les cas d'utilisation courants pour alerter directement un utilisateur sont :

- Notifier un ingénieur senior pour les incidents de haute gravité nécessitant des connaissances spécialisées.
- Alerter un chef de produit ou un directeur en cas d'incidents affectant les clients.
- Acheminer les alertes vers un intervenant de secours si le contact principal est indisponible.

### Teams {#teams}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_team.png" alt="Exemple de politique d'escalade qui notifie une équipe entière." style="width:100%;" >}}

Les cas d'utilisation courants pour avertir une équipe entière sont :

- Incidents affectant plusieurs systèmes où divers membres de l'équipe peuvent contribuer à la solution.
- Escalade vers une équipe DevOps pour les incidents liés à l'infrastructure.
- S'assurer que tous les membres concernés d'une équipe d'ingénierie ou de sécurité sont alertés en cas de pannes critiques.

## Limitations {#limitations}

- Nombre maximal d'étapes d'escalade : 10
- Nombre maximal de cibles de notification (individus, équipes ou plannings) par étape d'escalade : 10
- Temps minimal avant l'escalade à l'étape suivante : une minute

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/on-call/teams
[2]: https://app.datadoghq.com/on-call/escalation-policies
[3]: https://app.datadoghq.com/on-call/escalation-policies/create