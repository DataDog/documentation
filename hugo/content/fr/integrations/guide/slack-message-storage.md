---
description: Stockez les messages Slack et les réactions par émoji dans Datadog, et
  gérez les notifications, le masquage, la conservation et la suppression.
further_reading:
- link: /integrations/slack/
  tag: Documentation
  text: Intégration Slack Datadog
- link: https://app.datadoghq.com/integrations/slack
  tag: App
  text: Tuile d'intégration Slack
title: Stockage des messages Slack
---
## Présentation {#overview}

Le stockage des messages Slack capture les messages et les réactions par émoji des canaux dont l'application Datadog Slack est membre, ainsi que les messages directs 1:1 avec l'application Datadog. Les administrateurs peuvent choisir d'activer le stockage et de configurer la conservation par organisation Datadog et espace de travail Slack dans la [tuile d'intégration Slack][1]. La durée de conservation par défaut est de 30 jours.

Si vous êtes un utilisateur Slack ayant reçu un avis concernant le stockage des messages, consultez la section [Pourquoi vous avez reçu une notification](#why-you-received-a-notification).

## Ce que Datadog stocke {#what-datadog-stores}

Datadog stocke uniquement les messages et les réactions envoyés après l'activation du stockage. Datadog n'importe pas les messages antérieurs.

### Données stockées {#stored-data}

Datadog stocke tous les messages et réactions par émoji (pas seulement les mentions `@Datadog`), y compris les messages de bots, provenant des canaux publics et privés dont l'application Datadog est membre, ainsi que des messages directs 1:1 avec l'application Datadog.

Pour chaque message, Datadog stocke :

- Texte du message, blocs structurés et pièces jointes au format hérité
- Métadonnées de fichier (y compris les URL de fichier)
- Horodatages, relations de fil de discussion et statut de modification
- Métadonnées de l'expéditeur (ID utilisateur Slack, nom d'affichage et statut de bot)
- Métadonnées du canal (ID de canal, nom, type et ID d'espace de travail)

Lorsqu'un utilisateur modifie un message dans Slack, Datadog met à jour le texte stocké. Lorsqu'un utilisateur supprime un message ou retire une réaction par émoji dans Slack, Datadog supprime le message ou la réaction correspondante de ses données stockées.

### Données exclues {#excluded-data}

Datadog ne stocke pas :

- Les messages envoyés avant que le stockage ne soit activé ou avant que l'application Datadog ne rejoigne un canal.
- Les canaux d'incident privés créés par Datadog Incident Management. Les canaux d'incident publics sont stockés.
- Les canaux Slack Connect partagés avec des organisations externes. Les canaux partagés entre des espaces de travail au sein de la même organisation Slack Enterprise Grid sont stockés.
- Les messages directs de personne à personne et les messages directs de groupe.
- Fichiers et images téléversés (Datadog stocke uniquement les métadonnées et les URL des fichiers).

Certaines fonctionnalités de Datadog peuvent également récupérer des messages individuels directement depuis Slack à la demande sans les stocker dans Datadog.

## Comment les messages stockés sont utilisés {#how-stored-messages-are-used}

Les messages et réactions stockés fournissent un contexte de conversation à travers divers produits et flux de travail Datadog. Les fonctionnalités d'IA de Datadog utilisent les messages Slack stockés uniquement si votre organisation a activé les fonctionnalités d'IA. Datadog n'utilise pas les messages Slack stockés pour améliorer ses produits, entraîner des modèles d'IA généralisés ou faire bénéficier d'autres clients Datadog de ces messages.

## Security, masquage et contrôles d'accès {#security-redaction-and-access-controls}

Avant d'enregistrer les messages entrants, Datadog analyse le texte des messages avec des règles [Sensitive Data Scanner][2] basées sur des expressions régulières et remplace les secrets, identifiants financiers et données personnelles sensibles correspondants par `[REDACTED]`. Pour maintenir la lisibilité des conversations, Datadog ne masque pas les noms de personnes, les adresses e-mail, les URL, les adresses IP ou les adresses MAC.

Les données stockées sont accessibles uniquement aux organisations Datadog connectées ayant activé le stockage des messages Slack. Lors de l'affichage de messages de canaux privés dans l'interface utilisateur de Datadog, Datadog vérifie que l'utilisateur qui consulte est membre de ce canal privé dans Slack.

## Configurer le stockage des messages Slack {#configure-slack-message-storage}

<div class="alert alert-info">
<p>Lorsque vous activez le stockage des messages Slack, vous autorisez explicitement Datadog à collecter, traiter et stocker les données de l'API Slack, y compris les messages, les réactions et les métadonnées associées, provenant des canaux Slack, des canaux privés et des messages directs avec l'application Datadog là où l'application Datadog est présente et où les portées OAuth requises sont accordées.</p>
<p>Ces données sont utilisées dans divers produits Datadog, et ne sont utilisées par les fonctionnalités d'IA de Datadog que si votre organisation a activé les fonctionnalités d'IA. Les données stockées sont conservées pendant la période que vous sélectionnez lors de la configuration et ne sont accessibles qu'aux organisations Datadog connectées à votre espace de travail Slack qui ont activé cette fonctionnalité.</p>
<p>Cette autorisation est accordée au nom de votre organisation et couvre tous les utilisateurs de l'espace de travail Slack connecté dont les messages apparaissent dans les canaux où l'application Datadog est présente. Datadog recommande aux administrateurs d'informer les utilisateurs de l'espace de travail que cette fonctionnalité est activée. Pour la configuration de la conservation, les droits de suppression et des détails supplémentaires, consultez la section <a href="#retention-and-data-deletion">Conservation et suppression des données</a>.</p>
</div>

Les canaux éligibles sont tous les canaux dont l'application Datadog est membre, à l'exception de ceux listés dans la section [Données exclues](#excluded-data). Le stockage des messages s'applique à tous les canaux éligibles. Vous ne pouvez pas l'activer par canal ou par produit. Son activation nécessite l'autorisation `Integrations Manage`, ainsi qu'un accès **Editor** si le [Granular Access Control][3] restreint l'espace de travail.

1. Accédez à la [tuile d'intégration Slack][1] et sélectionnez l'onglet **Channels**.
2. Sélectionnez votre espace de travail Slack.
3. Sous **Store Slack messages in Datadog**, activez **Store messages and reactions**. Si vous y êtes invité, cliquez sur **Reauthorize the Slack integration** et approuvez les portées de jeton de bot facultatives (`channels:history`, `groups:history` et `reactions:read`) dans Slack.
4. Sous **Retain Slack messages for**, choisissez une durée de conservation (**30 days** par défaut). Pour connaître les options disponibles et le fonctionnement, consultez la section [Durées de conservation](#retention-periods).
5. Examinez l'avis d'autorisation, choisissez comment informer les membres existants de l'espace de travail et confirmez :

| Option de notification | Comportement |
| ------------------- | -------- |
| **Send a private message to every member in channels where the Datadog app is present** | Envoie un message direct à chaque membre de l'espace de travail qui partage un canal éligible avec l'application Datadog. Les messages directs sont envoyés de manière asynchrone ; les utilisateurs des grands espaces de travail peuvent donc constater un délai. |
| **Post a message in a single channel** | Publie l'avis dans un canal non archivé que vous sélectionnez et dans lequel l'application Datadog est déjà présente. Datadog ne rejoint pas le canal automatiquement, et les utilisateurs en dehors de ce canal ne reçoivent pas cet avis initial. |
| **Don't send a notification** | Active le stockage sans annonce initiale. Les avis concernant l'adhésion aux canaux, l'adhésion des membres et l'App Home continuent de s'appliquer. Pour plus de détails, consultez la section [Pourquoi vous avez reçu une notification](#why-you-received-a-notification). |

## Conservation et suppression des données {#retention-and-data-deletion}

### Durées de conservation {#retention-periods}

Les administrateurs définissent la durée de conservation par organisation Datadog et espace de travail Slack dans la [tuile d'intégration Slack][1] : **30 days** (par défaut), **90 days**, **1 year** ou **Indefinite** (conservation jusqu'à ce que le stockage soit désactivé, que l'espace de travail soit supprimé ou que l'organisation Datadog soit supprimée).

La rétention est indépendante des paramètres de rétention de l'espace de travail Slack et est gérée séparément par chaque organisation Datadog connectée. Une fois qu'un message a dépassé sa période de rétention, Datadog le place dans une file d'attente pour suppression et le supprime automatiquement, généralement dans les 24 heures.

La mise à jour de la période de rétention s'applique à la fois aux nouveaux messages et aux messages précédemment stockés. Datadog place automatiquement les messages plus anciens que la nouvelle période de rétention dans une file d'attente pour suppression. Datadog enregistre également les modifications apportées aux paramètres de stockage des messages et aux périodes de rétention dans [Datadog Audit Trail][4]. D'autres fonctionnalités Datadog (telles que la synchronisation de la chronologie d'Incident Management) suivent leurs propres politiques de rétention.

### Désactiver le stockage des messages {#disable-message-storage}

La désactivation du stockage arrête toute nouvelle ingestion et supprime définitivement l'accès de votre organisation Datadog aux messages et réactions précédemment stockés. Si aucune autre organisation Datadog connectée n'a accès à ces messages, Datadog les supprime définitivement.

1. Accédez à la [tuile d'intégration Slack][1] et sélectionnez l'onglet **Channels**.
2. Sélectionnez l'espace de travail Slack.
3. Désactivez **Store messages and reactions** et confirmez.

### Supprimer les données utilisateur Slack {#delete-slack-user-data}

<div class="alert alert-warning">La suppression des données utilisateur Slack ne concerne que les données du site Datadog (par exemple, US1 ou EU1) où vous soumettez la demande. Si l'espace de travail Slack est connecté à des organisations Datadog sur d'autres sites Datadog, soumettez la demande sur chaque site Datadog.</div>

Les administrateurs peuvent supprimer définitivement tous les messages et réactions stockés créés par un utilisateur Slack spécifique :

1. Accédez à la [tuile d'intégration Slack][1] et sélectionnez l'onglet **Channels**.
2. Sélectionnez l'espace de travail Slack.
3. Ouvrez le menu des options supplémentaires de l'espace de travail et sélectionnez **Delete Slack user data**.
4. Sélectionnez l'utilisateur Slack et confirmez.

La suppression est permanente, est enregistrée dans [Datadog Audit Trail][4] et supprime tous les messages et réactions stockés créés par cet utilisateur dans toutes les organisations Datadog connectées à l'espace de travail sur le site Datadog actuel. Les messages, réponses et réactions des autres utilisateurs ne sont pas affectés. La suppression des données précédemment stockées n'empêche pas Datadog de stocker les futurs messages et réactions de cet utilisateur dans les canaux où l'application Datadog est présente.

### Suppression de l'espace de travail, désinstallation de l'application et suppression de l'organisation {#workspace-removal-app-uninstall-and-organization-deletion}

La suppression d'un espace de travail de la tuile d'intégration Slack, la désinstallation de l'application Datadog Slack ou la suppression d'une organisation Datadog met fin à toute nouvelle ingestion, désactive le consentement de cette organisation au stockage des messages Slack et lui retire définitivement l'accès aux messages et réactions stockés. Si aucune autre organisation Datadog connectée n'a accès à ces messages, Datadog les supprime définitivement. Pour les demandes de suppression qui ne peuvent pas être effectuées à l'aide des fonctionnalités en libre-service (telles que la suppression de messages stockés pour un canal spécifique), contactez le [support Datadog][5].

## Pourquoi vous avez reçu une notification {#why-you-received-a-notification}

L'administrateur de votre organisation a activé le stockage des messages Slack pour une organisation Datadog connectée à votre espace de travail Slack. Tant que le stockage est actif, Datadog publie des avis d'information dans Slack :

- Dans un canal lorsque l'application Datadog le rejoint.
- Sous forme de message éphémère que vous seul pouvez voir lorsque vous rejoignez un canal dans lequel l'application Datadog est présente.
- Sous forme de bannière dans l'App Home de Datadog, pour chaque organisation Datadog connectée dont le stockage est activé.
- Optionnellement, dans un canal d'annonces ou un message direct lorsqu'un administrateur active le stockage.

### Options pour les utilisateurs Slack {#options-for-slack-users}

- Supprimez l'application Datadog d'un canal dans Slack pour arrêter de stocker les futurs messages de ce canal.
- Vérifiez si le stockage est activé et consultez la période de rétention dans la [tuile d'intégration Slack][1] (nécessite l'autorisation `Integrations Read`).
- Contactez votre administrateur Datadog pour demander la suppression de vos messages et réactions Slack stockés dans Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /fr/security/sensitive_data_scanner/
[3]: /fr/account_management/rbac/granular_access/
[4]: /fr/account_management/audit_trail/
[5]: /fr/help/