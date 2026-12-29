---
aliases:
- /fr/service_management/on-call/schedules/
further_reading:
- link: /incident_response/on-call/
  tag: Documentation
  text: Datadog On-Call
title: Plannings
---
Dans Datadog On-Call, les plannings définissent les moments précis où les membres de l'équipe sont disponibles pour répondre aux Pages. Les plannings organisent et gèrent la disponibilité des membres de l'équipe sur différents fuseaux horaires et différentes périodes d'astreinte.

### Concepts {#concepts}

Les plannings On-Call sont structurés en couches, où chaque couche couvre différentes parties de la semaine ou des responsabilités spécifiques.

Prenez l'exemple du planning suivant :

{{< img src="incident_response/on-call/schedule.png" alt="Un exemple de planning, avec plusieurs niveaux pour les heures de bureau au Japon, dans l'UE et aux États-Unis." style="width:100%;" >}}

Il y a quatre couches :
- **JP Business Hours** : Une personne nommée DM couvre les heures de bureau japonaises, qui commencent (du point de vue UTC) chaque jour. Se répète tous les jours du lundi au vendredi.
- **EU Business Hours** : Ensuite, DB gère les heures de bureau européennes. Se répète tous les jours du lundi au vendredi.
- **US Business Hours** : Enfin, BS est d'astreinte pour les heures de bureau américaines, à la fin (du point de vue UTC) de chaque journée. Se répète tous les jours du lundi au vendredi.
- **Overrides** : Les remplacements permettent de gérer les modifications du planning, telles que les ajustements temporaires des périodes d'astreinte et les jours fériés. Voir [Remplacements](#overrides).

Le **Final Schedule** est composé de toutes les couches. Les couches inférieures ont priorité sur les couches supérieures.

### Créer un planning {#create-a-schedule}

1. Accédez à [**On-Call** > **Schedules**][1].
1. Sélectionnez [**+ New Schedule**][2].
1. Indiquez un **Name** pour votre planning, sélectionnez le **Schedule Time Zone** à utiliser, puis sélectionnez les **Teams** responsables de ce planning.
1. Ajoutez des couches :
   - **Starts** : La date et l'heure auxquelles le planning entre en vigueur. Les périodes d'astreinte n'apparaissent pas avant cette date et cette heure.
   - **Shift length** : La durée de chaque période d'astreinte, qui détermine la fréquence de répétition du planning. Les options incluent :
      - _One Day_ (24 heures)
      - _One Week_ (168 heures)
      - _Custom_
   - **Handoff Time** : la date et l'heure auxquelles les périodes d'astreinte passent à la personne suivante.
   - **End time** : la date et l'heure après lesquelles aucune autre période d'astreinte n'est planifiée pour cette couche.
   - **Conditions** : conditions horaires appliquées à chaque période d'astreinte. Cela vous permet de limiter la plage horaire des périodes d'astreinte. Par exemple, du lundi au vendredi de 9 h 00 à 17 h 00.
   - **Members** : la liste des personnes qui assurent les astreintes. Ces personnes assurent leurs périodes d'astreinte dans l'ordre dans lequel vous les ajoutez à la liste.
1. Sélectionnez **Create**.

### Référencer un planning dans une politique d'escalade {#reference-a-schedule-within-an-escalation-policy}
Pour envoyer une Page à la personne d'astreinte pour un planning donné, référencez le planning dans une politique d'escalade. Lorsque vous créez ou modifiez une politique d'escalade, utilisez le menu déroulant **Notify** de l'étape d'escalade pour rechercher et sélectionner le planning souhaité. La politique d'escalade envoie une Page à la personne d'astreinte lorsque cette Page est déclenchée.

### Remplacements {#overrides}
Les remplacements sont des modifications apportées aux périodes d'astreinte planifiées. Ils permettent de tenir compte de changements tels que des ajustements temporaires des périodes d'astreinte et des jours fériés.

{{< img src="incident_response/on-call/schedules/schedule_override.png" alt="Lors de la modification d'un planning, une période d'astreinte est sélectionnée. Une boîte de dialogue apparaît avec un bouton Override." style="width:100%;" >}}

Pour remplacer totalement ou partiellement une période d'astreinte, sélectionnez-la et cliquez sur **Override**.

#### Demander des remplacements dans Slack ou Microsoft Teams {#request-overrides-in-slack-or-microsoft-teams}

Si vous faites partie d'une rotation On-Call et que vous savez que vous serez absent pendant votre période d'astreinte, vous pouvez demander un remplacement dans Slack ou Microsoft Teams :

- **Slack** : tapez `/dd override`, sélectionnez la période à remplacer et ajoutez une description.
- **Microsoft Teams** : dans le canal, cliquez sur **+** et sélectionnez **Request an Override**, puis sélectionnez la période et ajoutez une description.

Ceci envoie une demande au canal :

{{< img src="incident_response/on-call/schedules/schedule_override_request.png" alt="Dans Slack, un message de Datadog Staging affiche : « @Daljeet a une demande de remplacement. Schedule: [Primary] Payments & Transactions (payments-transactions). Start: Today, 1:00PM. End: Today, 3:00 PM. Duration: 2h. Note: Rendez-vous médical. Offrira des cookies pour le remplacement. » Un bouton intitulé Take it apparaît à la fin du message." style="width:80%;" >}}

Les autres membres du canal peuvent sélectionner **Take it** pour s'inscrire au planning et vous remplacer pendant votre période d'astreinte.

### Exporter les plannings {#export-schedules}

La fonctionnalité Export Shifts vous permet d'intégrer votre planning d'astreinte dans votre application de calendrier préférée (par exemple, Google Calendar, Apple Calendar ou Outlook) à l'aide d'un lien `.webcal`. Choisissez si vous souhaitez synchroniser **uniquement vos périodes d'astreinte** ou **le planning complet**.

---

##### 📆 Export *My* Shifts {#export-my-shifts}

1. Accédez à la section [**On-Call** > **Schedules**][1] de votre compte.
2. Sélectionnez **Export My Shifts**. Un lien personnel `.webcal` est généré automatiquement.
3. Cliquez sur **Copy Link**.
4. Collez le lien dans votre application de calendrier. Par exemple :
    - **Google Calendar** : [Utiliser un lien pour ajouter un calendrier public][3].
    - **Outlook** : [S'abonner à des calendriers Internet][4].
    - **Apple Calendar** : [S'abonner sur Mac ou iPhone][5].

Votre calendrier est automatiquement mis à jour si vos périodes d'astreinte changent. Pour révoquer l'accès à un lien précédemment partagé, générez-en un nouveau. Cela désactive le lien précédent.

---

##### 🌐 Export *Entire* Schedule {#export-entire-schedule}

1. Accédez à la section [**On-Call** > **Schedules**][1] de votre compte.
2. Ouvrez le planning que vous souhaitez exporter.
3. Sélectionnez **Export Schedule**. Un lien `.webcal` est généré pour le planning complet, incluant tous les participants et toutes les périodes d'astreinte.
4. Cliquez sur **Copy Link**.
5. Collez le lien dans votre application de calendrier :
    - **Google Calendar** : [Utilisez un lien pour ajouter un calendrier public.][3]
    - **Outlook** : [Abonnez-vous aux calendriers Internet.][4]
    - **Apple Calendar** : [Abonnez-vous sur Mac ou iPhone.][5]

---

##### 🔔 Recevoir des notifications {#get-notified}

Activez les rappels pour les périodes d'astreinte à venir dans votre application de calendrier. Vous pouvez également configurer des notifications personnalisées pour les périodes d'astreinte par SMS, notification push ou e-mail dans vos [préférences de notification Datadog On-Call][6].


#### Dépannage des exportations de planning {#troubleshooting-schedule-exports}

Si vous rencontrez des problèmes lors de l'exportation de vos flux de planning On-Call vers Google Calendar (par exemple could not fetch URL) ou Outlook (Couldn't import calendar. Try again), essayez les solutions suivantes lors du premier abonnement au calendrier via son URL :

- Remplacez `webcal://` par `http://` ou `https://` au début de l'URL. Par exemple, remplacez `webcal://<your_personal_link>` par `http://<your_personal_link>`.

### Gestion des départs d'utilisateurs {#managing-user-departures}

Lorsque des membres de l'équipe quittent votre organisation, ils ne sont pas automatiquement supprimés des plannings On-Call :

- **Appartenance au planning** : les utilisateurs ayant quitté l'organisation restent dans les plannings On-Call jusqu'à ce qu'ils soient supprimés manuellement. Vous devez mettre à jour les plannings pour supprimer les anciens membres de l'équipe et réattribuer leurs périodes d'astreinte.
- **Notifications** : si le compte Datadog d'un utilisateur est désactivé, il ne reçoit plus de notifications On-Call (telles que les SMS, les e-mails et les notifications push), même s'il est toujours affecté à des périodes d'astreinte planifiées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/schedules
[2]: https://app.datadoghq.com/on-call/schedules/create
[3]: https://support.google.com/calendar/answer/37100?hl=en&co=GENIE.Platform%3DDesktop
[4]: https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web-cff1429c-5af6-41ec-a5b4-74f2c278e98c
[5]: https://support.apple.com/en-us/102301
[6]: /fr/incident_response/on-call/notification_preferences/