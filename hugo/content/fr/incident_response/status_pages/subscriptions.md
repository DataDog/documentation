---
description: Permettez aux visiteurs de s'abonner aux mises à jour de la page de statut
  par e-mail, Slack, Microsoft Teams, webhook ou via un flux RSS ou Atom, et gérez
  les abonnés.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentation
  text: Datadog Status Pages
title: Abonnements
---
Les visiteurs de la page de statut peuvent s'abonner aux mises à jour par e-mail, Slack, Microsoft Teams, webhook ou via un flux RSS ou Atom. Chaque type d'abonnement est activé ou désactivé indépendamment pour chaque page de statut. Lorsqu'un avis ou une maintenance planifiée est publié avec **Notify subscribers** activé, les abonnés par e-mail, Slack, Microsoft Teams et webhook reçoivent des mises à jour pour les composants qu'ils suivent.

Lorsque plusieurs types d'abonnement sont activés, cliquer sur **Subscribe** sur la page publiée ouvre une fenêtre modale avec un onglet pour chaque type activé.

## Abonnements aux e-mails {#email-subscriptions}

Les abonnements par e-mail sur les pages de statut sont en **double opt-in**. Après avoir saisi une adresse e-mail pour s'abonner, les utilisateurs reçoivent un e-mail de confirmation et doivent cliquer sur le lien de confirmation pour activer leur abonnement. Au cours de ce processus, les utilisateurs peuvent choisir de recevoir des notifications pour l'ensemble de la page de statut ou de sélectionner des composants spécifiques qu'ils souhaitent surveiller. Un fuseau horaire préféré peut être configuré pour le formatage de l'horodatage dans les notifications. Les utilisateurs peuvent gérer leurs préférences et mettre à jour leurs abonnements à tout moment via le lien de gestion des abonnements inclus dans les e-mails de notification.

Pour les pages de statut **internes**, le processus d'abonnement est le même, mais les utilisateurs doivent se connecter à la même organisation Datadog pour confirmer leur abonnement et recevoir des notifications.

Pour les pages de statut **privées**, les visiteurs ne peuvent s'abonner qu'avec une adresse e-mail correspondant aux règles d'e-mail de la page.

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="Capture d'écran de la fenêtre modale d'abonnement à la page de statut avec les champs remplis" style="width:70%;" >}}

### Activer les abonnements par e-mail {#enable-email-subscriptions}

Deux paramètres contrôlent les abonnements par e-mail :

- **Notify subscribers** : envoie un e-mail à tous les abonnés lorsque de nouvelles mises à jour sont publiées. Lorsqu'il est désactivé, les avis sont toujours envoyés aux autres types d'abonnement, tels que Slack et Microsoft Teams.
- **Show subscribe option to visitors** : ajoute une option **Subscribe** sur la page publiée.

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Email** sous **Subscriptions**.
2. Activez **Notify subscribers**.
3. (Facultatif) Activez **Show subscribe option to visitors**. Cette option nécessite **Notify subscribers**.
4. (Facultatif) Sous **Email Header Image**, téléversez une image à afficher en haut des e-mails de notification.

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="Paramètres d'abonnement par e-mail de la page de statut montrant les commutateurs Notify subscribers et Show subscribe option to visitors" style="width:80%;" >}}

Désactivez **Show subscribe option to visitors** pour contrôler qui reçoit les mises à jour, par exemple lors d'une migration depuis une autre page de statut, du retrait d'une page ou de la limitation des mises à jour à un public spécifique. Les administrateurs peuvent toujours [ajouter ou importer des abonnés](#add-or-import-subscribers), et les abonnés existants continuent de recevoir des notifications.

### Ajouter ou importer des abonnés {#add-or-import-subscribers}

Vous pouvez ajouter ou importer des abonnés avant de publier votre page ou d'activer **Notify subscribers**.

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Email** sous **Subscriptions**.
2. Sous **Email Subscribers**, effectuez l'une des opérations suivantes :
   - Pour ajouter un abonné, cliquez sur **Add Subscriber** et saisissez une adresse e-mail.
   - Pour importer une liste, cliquez sur **Import Subscribers** et téléversez un fichier `.txt` avec une adresse e-mail par ligne. Vous pouvez importer jusqu'à 1 000 abonnés à la fois.

Les nouveaux abonnés doivent confirmer leur adresse e-mail avant de recevoir des notifications :

- **Published page** : Datadog envoie l'e-mail de confirmation immédiatement.
- **Unpublished page** : les abonnés sont enregistrés comme **pending**. Datadog envoie l'e-mail de confirmation lorsque vous [publiez la page][2].

La dépublication d'une page n'affecte pas les abonnés existants.

### Configurer un domaine d'expéditeur d'e-mails personnalisé {#configure-a-custom-email-sender-domain}

Par défaut, les e-mails d'abonnement à la page de statut sont envoyés depuis une adresse e-mail Datadog. Pour envoyer des notifications depuis votre propre domaine, configurez un serveur SMTP personnalisé dans les paramètres de l'organisation.

<div class="alert alert-danger">La <code>org_management</code> est requise pour ajouter des serveurs SMTP dans les paramètres de l'organisation. Le format <code>status_pages_settings_write</code> est requise pour sélectionner le domaine de l'expéditeur d'e-mails sur une page de statut.</div>

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Email** sous **Subscriptions**.
2. Sous **Domaine de l'expéditeur d'e-mails**, cliquez sur **Paramètres de l'organisation**.
3. Dans Organization Settings, [ajoutez et validez un serveur SMTP][1].
4. Revenez aux **Settings** de votre page de statut, sélectionnez **Email** sous **Subscriptions**, puis sélectionnez votre serveur SMTP comme domaine d'expéditeur d'e-mails.

<div class="alert alert-info">
Si le serveur SMTP sélectionné échoue, les notifications sont envoyées aux abonnés via <strong>Datadog Default</strong> (<code>no-reply@dtdg.co</code>).
</div>

## Abonnements Slack {#slack-subscriptions}

Les visiteurs peuvent s'abonner aux mises à jour de la page de statut dans Slack via l'application Slack **Datadog Status Pages**. Lorsqu'un avis ou une maintenance planifiée est publié avec l'option **Notifier les abonnés** activée, l'application publie des mises à jour sur chaque canal abonné pour les composants qu'il suit, en utilisant le nom de votre page et l'icône de l'application Slack comme expéditeur.

### Activer les abonnements Slack {#enable-slack-subscriptions}

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Slack** sous **Subscriptions**.
2. Activer **les abonnements Slack**.
3. (Facultatif) Sous **Icône de l'application Slack**, téléchargez une image à utiliser comme avatar de l'expéditeur pour les notifications Slack.

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="Paramètres de la page de statut affichant le bouton d'activation des abonnements Slack et le téléchargement de l'icône de l'application Slack" style="width:80%;" >}}

Cliquez sur **S'abonner** sur la page publiée pour ouvrir une fenêtre modale avec un onglet pour chaque type d'abonnement activé.

### S'abonner dans Slack {#subscribe-in-slack}

Depuis une page publiée avec les abonnements Slack activés :

1. Cliquez sur **S'abonner** et ouvrez l'onglet **Slack**.
1. (Facultatif) Sélectionnez **S'abonner à des services spécifiques** pour choisir des composants individuels, ou laissez cette option décochée pour suivre la page entière.
1. Cliquez sur **S'abonner via Slack**.
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="Fenêtre modale S'abonner aux mises à jour avec l'onglet Slack sélectionné et un bouton S'abonner via Slack" style="width:70%;" >}}
1. Autorisez l'application **Datadog Status Pages** pour votre espace de travail et sélectionnez le canal pour recevoir les mises à jour.
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Écran d'autorisation Slack accordant à l'application Datadog Status Pages l'accès à un espace de travail et à un canal" style="width:70%;" >}}

Après l'abonnement, le canal sélectionné reçoit un message de bienvenue confirmant l'abonnement.

**Canaux privés** : Après l'abonnement, l'utilisateur reçoit un message dans l'onglet **Messages** de l'application Slack lui demandant d'inviter le bot **Datadog Status Pages** dans le canal. Le bot doit être invité avant de pouvoir publier des mises à jour. Les canaux de messagerie directe (DM) ne sont pas pris en charge. Sur les pages de statut **internes**, les utilisateurs doivent être connectés à la même organisation Datadog pour s'abonner.

### Gérer les abonnements {#manage-subscriptions}

Les abonnés peuvent modifier les composants qu'ils suivent ou se désabonner à tout moment via le lien **Gérer les préférences** présent dans toute notification Slack.

Les propriétaires de la page de statut peuvent consulter les abonnés dans les paramètres de la page de statut, qui répertorie les espaces de travail et les canaux Slack abonnés. La suppression d'un espace de travail désabonne tous ses canaux de la page.

## Abonnements Microsoft Teams {#microsoft-teams-subscriptions}

Les visiteurs peuvent abonner un canal Microsoft Teams aux mises à jour de la page de statut via un workflow Teams. Lorsqu'un avis ou une maintenance planifiée est publié avec l'option **Notify subscribers** activée, Datadog publie une Adaptive Card dans chaque canal abonné pour les composants qu'il suit.

### Activer les abonnements Microsoft Teams {#enable-microsoft-teams-subscriptions}

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Microsoft Teams** sous **Subscriptions**.
1. Activez le commutateur **Enable Microsoft Teams subscriptions**.
1. Cliquez sur **Save**.

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="Paramètres de la page de statut affichant le commutateur Enable Microsoft Teams subscriptions" style="width:80%;" >}}

Cliquez sur **S'abonner** sur la page publiée pour ouvrir une fenêtre modale avec un onglet pour chaque type d'abonnement activé. Désactivez **Enable Microsoft Teams subscriptions** pour supprimer l'onglet **Microsoft Teams** et arrêter l'envoi de notifications Microsoft Teams.

### S'abonner dans Microsoft Teams {#subscribe-in-microsoft-teams}

Les abonnements Microsoft Teams utilisent une URL de webhook de workflow provenant du canal qui reçoit les mises à jour. Créez d'abord l'URL dans Microsoft Teams :

1. Dans Microsoft Teams, ouvrez le canal qui doit recevoir les mises à jour.
1. Cliquez sur le menu **More options** (`...`) du canal, sélectionnez **Workflows**, puis recherchez le modèle **Send webhook alerts to**, qui porte le nom du canal (par exemple, **Send webhook alerts to devops**).
1. Sélectionnez l'équipe et le canal, suivez les instructions pour créer le workflow, puis copiez l'URL du webhook.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="Configuration du workflow Send webhook alerts de Microsoft Teams avec les champs d'équipe et de canal" style="width:80%;" >}}

Ensuite, depuis une page publiée avec les abonnements Microsoft Teams activés :

1. Cliquez sur **Subscribe** et ouvrez l'onglet **Microsoft Teams**.
1. Dans **Microsoft Teams URL**, collez l'URL du webhook du workflow. Par exemple :

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (Facultatif) Sélectionnez **S'abonner à des services spécifiques** pour choisir des composants individuels, ou laissez cette option décochée pour suivre la page entière.
1. Cliquez sur **Subscribe**.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="Fenêtre modale Subscribe to Updates avec l'onglet Microsoft Teams sélectionné, un champ Microsoft Teams URL et un bouton Subscribe" style="width:70%;" >}}

Après l'abonnement, un message de confirmation s'affiche.

L'URL doit utiliser HTTPS et être une URL de workflow Power Automate, avec un host se terminant par `.logic.azure.com` ou `.environment.api.powerplatform.com`. Le bouton **Subscribe** reste désactivé tant que l'URL n'est pas valide. Une même URL ne peut être utilisée qu'une seule fois pour s'abonner à une page. Sur les pages de statut **internes**, les utilisateurs doivent être connectés à la même organisation Datadog pour s'abonner.

### Notifications {#notifications}

Chaque notification Microsoft Teams est une Adaptive Card qui inclut :

- Le nom de la page et le titre de l'avis lié à l'avis sur votre page de statut, suivis du type d'événement : **New Degradation**, **Degradation Updated**, **Scheduled Maintenance**, **Maintenance Schedule Changed**, **Maintenance Canceled** ou **Maintenance Updated**.
- Le message de la mise à jour, s'il y en a un.
- Le **Status** de l'avis. Pour les fenêtres de maintenance, la carte affiche également les heures de **Start** et de **End**, ainsi que les heures précédentes lorsqu'une fenêtre est reprogrammée.
- Une liste **Components Impacted**. Chaque composant est accompagné de son statut, sauf dans les notifications de maintenance planifiée, qui affichent uniquement les noms des composants. Les longues listes sont abrégées par une ligne **+N more**.
Boutons - **Manage subscription** et **Unsubscribe**.

Seuls les abonnements **Active** reçoivent des notifications.

### Gérer les abonnements {#manage-subscriptions-1}

Les abonnés peuvent modifier les composants qu'ils suivent ou se désabonner à tout moment avec les boutons **Manage subscription** et **Unsubscribe** dans n'importe quelle notification.

Les propriétaires de la page de statut peuvent examiner les abonnés dans les paramètres de la page de statut. Pour une page publiée, la liste **Microsoft Teams Subscribers** affiche l'URL, les composants, la date d'abonnement et le statut de chaque abonnement, et peut être filtrée par statut. Survolez une URL tronquée pour voir la valeur complète. Pour supprimer des abonnés, sélectionnez une ou plusieurs lignes et cliquez sur **Unsubscribe**.

Un abonnement est **Active** tant que Datadog lui envoie des mises à jour. Si Datadog ne parvient pas à envoyer les mises à jour à l'URL, par exemple parce que le workflow a été supprimé ou désactivé, l'abonnement est marqué **Undeliverable** et cesse de recevoir des mises à jour. Pour reprendre les mises à jour, supprimez l'abonnement de la liste, puis abonnez-vous à nouveau avec une URL fonctionnelle.

## Abonnements webhook {#webhook-subscriptions}

Les visiteurs peuvent abonner un endpoint HTTPS aux mises à jour de la page de statut, par exemple pour les intégrer à leurs propres outils. Datadog envoie une requête JSON `POST` à l'endpoint pour chaque mise à jour des composants qu'il suit.

### Activer les abonnements webhook {#enable-webhook-subscriptions}

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Webhook** sous **Subscriptions**.
1. Activez le commutateur **Enable webhook subscriptions**.
1. Cliquez sur **Save**.

### S'abonner avec un webhook {#subscribe-with-a-webhook}

Depuis une page publiée avec les abonnements webhook activés :

1. Cliquez sur **Subscribe** et ouvrez l'onglet **Webhook**.
1. Dans **Webhook URL**, saisissez l'URL de l'endpoint. Elle doit utiliser HTTPS et pointer vers une adresse publique.
1. Dans **Email Address**, saisissez une adresse e-mail pour confirmer l'abonnement et recevoir des alertes si les mises à jour ne peuvent pas être distribuées. Sur les pages de statut **privées**, l'adresse doit respecter les règles de la page relatives aux adresses e-mail.
1. (Facultatif) Sélectionnez **S'abonner à des services spécifiques** pour choisir des composants individuels, ou laissez cette option décochée pour suivre la page entière.
1. Cliquez sur **Subscribe**, puis cliquez sur le lien de confirmation envoyé à l'adresse e-mail. Les mises à jour commencent une fois l'abonnement confirmé.

Une URL ne peut être abonnée qu'une seule fois à une même page. Les URL de workflow Microsoft Teams ne sont pas acceptées. Utilisez plutôt [abonnements Microsoft Teams](#microsoft-teams-subscriptions). Sur les pages de statut **internes**, les utilisateurs doivent être connectés à la même organisation Datadog pour s'abonner.

### Charge utile du webhook {#webhook-payload}

Par exemple, lors d'une nouvelle dégradation, les données envoyées sont les suivantes :

```json
{
  "event_type": "degradation.created",
  "event_timestamp": "2026-10-19T14:05:00Z",
  "page": {
    "id": "7c1f0e52-3b4a-4d8e-9a61-2f5d8b0c4e17",
    "name": "Acme Status",
    "url": "https://status.acme.com"
  },
  "notice": {
    "id": "b3a9d6f4-81c2-4e0b-a7d5-9c64e1f2a038",
    "type": "degradation",
    "title": "Elevated API error rates",
    "status": "investigating",
    "description": "We are seeing elevated error rates on the public API. We are investigating.",
    "components_affected": [
      {
        "id": "0d8f2c63-a1e4-4b97-9c35-6e7a4b1d8f20",
        "name": "API",
        "status": "partial_outage"
      }
    ],
    "published_at": "2026-10-19T14:05:00Z"
  },
  "manage_url": "https://status.acme.com/subscriptions/manage#<TOKEN>",
  "unsubscribe_url": "https://status.acme.com/subscriptions/unsubscribe#<TOKEN>"
}
```

| Champ | Description |
| ----- | ----------- |
| `event_type` | `degradation.created`, `degradation.updated`, `degradation.resolved`, `maintenance.scheduled`, `maintenance.updated`, `maintenance.schedule_changed`, `maintenance.canceled` ou `maintenance.completed`. |
| `event_timestamp` | Date de dernière modification de l'avis. |
| `page` | La page de statut `id`, `name` et `url`. |
| `notice.type` | `degradation` ou `maintenance`. |
| `notice.status` | Pour les dégradations : `investigating`, `identified`, `monitoring` ou `resolved`. Pour la maintenance : `scheduled`, `in_progress`, `completed` ou `canceled`. |
| `notice.description` | Le message de la mise à jour. Omis lorsque la mise à jour n'a pas de message. |
| `notice.components_affected` | Le `id`, `name` et `status` de chaque composant affecté : `operational`, `degraded`, `partial_outage`, `major_outage` ou `maintenance`. |
| `notice.start`, `notice.end` | Maintenance uniquement. La fenêtre planifiée. |
| `notice.previous_start`, `notice.previous_end` | `maintenance.schedule_changed` uniquement. La fenêtre avant son déplacement. |
| `notice.published_at` | Date de première publication de l'avis. |
| `manage_url`, `unsubscribe_url` | Liens pour modifier les composants suivis ou annuler l'abonnement. Toute personne disposant de ces liens peut gérer l'abonnement ; ne les stockez donc pas dans un endroit accessible à d'autres. |

### Livraison et nouvelles tentatives {#delivery-and-retries}

Les webhooks sont envoyés depuis votre site Datadog. Si l'endpoint d'un abonné restreint le trafic entrant par adresse IP, il doit ajouter les adresses listées sous `webhooks` à `https://ip-ranges.` à sa liste d'autorisation.{{< region-param key="dd_site" code="true" >}}.

Les requêtes possèdent un en-tête `Content-Type: application/json`. Une livraison réussit lorsque l'endpoint renvoie une réponse `2xx` dans un délai de 10 secondes. Les délais d'attente et les réponses `5xx` font l'objet de nouvelles tentatives avec un délai d'attente progressif. Les autres réponses, telles que `4xx`, ne font pas l'objet de nouvelles tentatives.

Après trois échecs de livraison consécutifs, l'abonnement est marqué **Undeliverable**, cesse de recevoir des mises à jour et Datadog envoie un e-mail à l'adresse e-mail de l'abonnement. Pour reprendre les mises à jour, corrigez l'endpoint, puis abonnez-vous à nouveau avec la même URL.

### Gérer les abonnements {#manage-subscriptions-2}

Les propriétaires de pages de statut peuvent consulter les abonnés sous **Settings** > **Subscriptions** > **Webhook**. La liste affiche l'URL, les composants, la date d'abonnement et le statut (**Active** ou **Undeliverable**) de chaque abonnement. Pour supprimer des abonnés, sélectionnez une ou plusieurs lignes et cliquez sur **Unsubscribe**.

## Flux RSS et Atom {#rss-and-atom-feeds}

Les pages de statut publiques peuvent publier leur historique des avis sous forme de flux RSS 2.0 ou Atom. Les visiteurs s'abonnent via n'importe quel lecteur de flux et reçoivent les nouveaux avis et mises à jour.

Les flux sont disponibles uniquement sur les pages de statut publiques.

### Activer les flux {#enable-feeds}

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **RSS** sous **Subscriptions**.
1. Activez **RSS feed**.
1. Cliquez sur **Save Settings**.

### URL des flux {#feed-urls}

Une fois la page publiée, ses flux sont accessibles aux chemins d'accès suivants :

| Flux | URL |
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

Si vous [définissez un domaine personnalisé][3], les flux sont également accessibles depuis ce domaine ; par exemple, `https://status.acme.com/history.rss`, où `status.acme.com` est le domaine personnalisé configuré.

Chaque entrée de flux correspond à un avis publié sur la page et inclut le titre de l'avis, le statut, le message et l'heure à laquelle la mise à jour a été publiée. Les avis résolus restent dans le flux et font partie de l'historique de la page. Les 20 derniers avis sont affichés dans le flux.

**Remarque** : les flux ne sont pas authentifiés. Toute personne pouvant consulter la page de statut peut lire son flux.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/org_settings/smtp_configuration
[2]: /fr/incident_response/status_pages/#publish-your-status-page
[3]: /fr/incident_response/status_pages/#set-a-custom-domain