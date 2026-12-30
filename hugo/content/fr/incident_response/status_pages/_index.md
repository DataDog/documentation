---
aliases:
- /fr/service_management/status_pages/
description: Communiquez la disponibilité des services, les incidents et la maintenance
  planifiée aux clients ou aux parties prenantes internes via une page de statut partageable.
further_reading:
- link: https://www.datadoghq.com/blog/status-pages
  tag: Blog
  text: Tenez les parties prenantes informées avec les pages de statut Datadog
- link: /incident_response/incident_management/
  tag: Documentation
  text: En savoir plus Incident Management
- link: /incident_response/on-call/
  tag: Documentation
  text: En savoir plus sur la planification On-Call
- link: /incident_response/incident_management/integrations/status_pages
  tag: Documentation
  text: Intégrez les pages de statut Datadog à Incident Management
title: Pages de statut
---
## Présentation {#overview}

{{< img src="incident_response/status_pages/shopist_status_page3.png" alt="Exemple de page de statut affichant les composants de service avec leur statut actuel et les mises à jour récentes des incidents" style="width:100%;" >}}

Les pages de statut font partie de la suite Incident Response de Datadog, aux côtés d'On-Call et d'Incident Management. Elles permettent à votre équipe de communiquer de manière proactive sur la **disponibilité des services**, les **incidents** et la **maintenance planifiée** auprès des clients ou des parties prenantes internes via une page Web partageable.

Utilisez les pages de statut pour :

* Partagez la disponibilité des systèmes et fonctionnalités critiques
* Communiquez clairement sur les interruptions de service lors des incidents
* Annoncez à l'avance la maintenance programmée et le downtime planifié
* Réduisez le volume des demandes d'assistance entrantes grâce à des notifications proactives par e-mail, sur Slack et Microsoft Teams, et via un flux RSS

Utilisez les pages suivantes pour configurer et gérer vos pages de statut :

- [Composants][5] : Représentez les services et fonctionnalités sur lesquels vos utilisateurs comptent.
- [Avis][6] : Publiez des dégradations et planifiez des fenêtres de maintenance.
- [Modèles d'avis][7] : Réutilisez les titres, messages et composants d'avis.
- [Abonnements][8] : Informez les abonnés par e-mail, Slack ou Microsoft Teams, ou publiez un flux RSS ou Atom.

## Configurer les autorisations {#configure-permissions}

Pour créer, mettre à jour ou publier des pages de statut, vous devez disposer des autorisations RBAC appropriées. Pour plus d'informations, consultez [Access Control][1].

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap;">Nom</th>
      <th>Description</th>
      <th>Rôle par défaut</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;">Lecture des paramètres des pages de statut<br><code style="white-space: nowrap;">status_pages_settings_read</code></td>
      <td>Affichez la liste des pages de statut, les paramètres de chaque page de statut, leurs avis et les pages de statut internes lancées.</td>
      <td>Rôle Datadog Read Only</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Écriture des paramètres des pages de statut<br><code style="white-space: nowrap;">status_pages_settings_write</code></td>
      <td>Créez de nouvelles pages de statut et configurez leurs paramètres.</td>
      <td>Rôle Datadog Admin</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Écriture des avis sur les pages de statut<br><code style="white-space: nowrap;">status_pages_incident_write</code></td>
      <td>Publiez et mettez à jour des incidents.</td>
      <td>Rôle Datadog Admin</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Publication de page de statut publique<br><code style="white-space: nowrap;">status_pages_public_page_publish</code></td>
      <td>Publiez et dépubliez des pages de statut publiques.</td>
      <td>Aucun</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Publication de page de statut interne<br><code style="white-space: nowrap;">status_pages_internal_page_publish</code></td>
      <td>Publiez et dépubliez des pages de statut internes.</td>
      <td>Rôle Datadog Admin</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;">Status Pages Private Page Publish<br><code style="white-space: nowrap;">status_pages_private_page_publish</code></td>
      <td>Publiez les pages privées Status Pages et retirez-les de la publication.</td>
      <td>Aucun</td>
    </tr>
  </tbody>
</table>

### Contrôle d'accès granulaire {#granular-access-control}

Par défaut, l'accès à une page de statut n'est pas restreint au sein de votre organisation. Utilisez les [contrôles d'accès granulaires][2] pour restreindre une page de statut individuelle par équipe, rôle, utilisateur ou compte de service.

| Niveau d'accès | Fonctionnalités |
|---|---|
| **Viewer** | Consulter la page de statut. |
| **Responder** | Consulter la page de statut et publier ou mettre à jour des avis. |
| **Manager** | Consulter la page de statut et intervenir dessus, modifier ses paramètres et gérer son accès. |

Le contrôle d'accès granulaire restreint uniquement l'accès et n'accorde pas d'autorisations RBAC. Les utilisateurs doivent également disposer des autorisations Status Pages correspondantes décrites ci-dessus.

La configuration de l'accès granulaire nécessite l'autorisation **Status Pages Settings Write**. Si la page de statut est déjà restreinte, vous devez également disposer d'un accès **Manager** à celle-ci.

Pour restreindre l'accès :

1. Accédez à [Status Pages][3] et sélectionnez une page de statut.
1. Cliquez sur **Settings**, puis sélectionnez **Access**.
1. Cliquez sur **Edit Access**, puis cliquez sur **Restrict Access**.
1. Ajoutez des équipes, des rôles, des utilisateurs ou des comptes de service et attribuez à chacun un niveau d'accès.
1. Cliquez sur **Save**.

**Remarque** : les restrictions d'accès s'appliquent aux utilisateurs de votre organisation Datadog. Elles ne modifient pas les personnes pouvant consulter une page de statut publique ou privée publiée.

## Créez une page de statut {#create-a-status-page}

1. Dans Datadog, accédez à [**Status Pages**][3].
1. Cliquez sur **Create Status Page** et suivez le processus d'intégration :

   | Champ | Description |
   | ----------------- | ----------- |
   | **Status Page Type**    | Choisissez qui peut accéder à la page : <br>- **Public** - toute personne disposant du lien peut la consulter <br>- **Internal** - seuls les utilisateurs authentifiés au sein de votre organisation Datadog peuvent la consulter <br>- **Private** - les visiteurs saisissent une adresse e-mail. Si cette adresse correspond aux règles de la page concernant les adresses e-mail, Datadog leur envoie un lien sécurisé pour consulter la page. Les visiteurs n'ont pas besoin d'un compte Datadog. |
   | **Page name**     | Affiché dans l'en-tête de la page (si aucun logo n'est téléchargé). <br>*Exemple : Acme Cloud Platform* |
   | **Domain Prefix** | Utilisé comme préfixe de sous-domaine pour votre page de statut. Pour plus d'informations sur les domaines personnalisés, consultez la section [Définir un domaine personnalisé](#set-a-custom-domain).<br>*Exemple de page publique : shopist → shopist.statuspage.datadoghq.com*<br>*Exemple de page privée : shopist → shopist.private.statuspage.datadoghq.com* <br>- Doit être **unique à l'échelle mondiale** <br>- En minuscules, alphanumérique et avec des traits d'union <br>- Peut affecter les liens s'il est modifié ultérieurement |
   | **Subscriptions** *(facultatif)* | Permettez aux utilisateurs de recevoir des notifications sur les mises à jour de la page de statut par [e-mail][9], [Slack][10], [Microsoft Teams][11] ou un [flux RSS ou Atom][14]. Pour les e-mails, vous pouvez laisser les visiteurs s'abonner depuis la page publiée ou [ajouter des abonnés][12] vous-même. Les abonnements par e-mail, Slack et Microsoft Teams peuvent être activés ou désactivés indépendamment pour chaque page de statut. Les pages de statut privées prennent uniquement en charge les abonnements par e-mail. **Remarque** : [Les abonnements par e-mail][9] fonctionnent selon le principe du double opt-in ; l'adresse e-mail doit être confirmée. |
   | **Logo de l'entreprise, Favicon, image d'en-tête d'e-mail ou icône d'application Slack** *(facultatif)* | Téléchargez des images pour personnaliser votre page de statut et vos notifications. L'icône de l'application Slack apparaît comme l'avatar de l'expéditeur dans les notifications Slack, à côté du nom de votre page. |
1. (Facultatif) [Ajoutez des composants][5] pour afficher le statut des services individuels.
1. Cliquez sur **Save Settings**.
   <div class="alert alert-info">La page de statut <strong>n'est pas mise en ligne</strong> après l'enregistrement de vos paramètres. Pour rendre la page disponible, <a href="#publish-your-status-page">publiez votre page de statut</a>.</div>

## Configurer l'accès des visiteurs pour une page de statut privée {#configure-visitor-access-for-a-private-status-page}

Les pages de statut privées vous permettent de partager des mises à jour de statut avec des visiteurs externes sans nécessiter de compte Datadog. Les visiteurs saisissent une adresse e-mail et, si elle correspond aux règles d'e-mail de la page, ils reçoivent un lien sécurisé pour consulter la page.

Le lien sécurisé expire après 15 minutes et peut être utilisé plusieurs fois. Toute personne cliquant sur le lien avant son expiration bénéficie d'une session de navigateur d'une durée d'une heure.

Vous pouvez configurer les règles d'e-mail lors de la création d'une page de statut privée. Pour une page existante, cliquez sur **Settings**, sélectionnez **General**, puis accédez à **Email Rules**.

Vous pouvez séparer plusieurs entrées par des virgules.

1. Dans **Allow**, ajoutez des adresses e-mail individuelles ou des domaines. Formatez les domaines avec un `@` au début, par exemple `@example.com`.
1. (Facultatif) Dans **Deny**, ajoutez les adresses e-mail individuelles qui doivent être bloquées. Les règles Deny prévalent sur les règles Allow.
1. Cliquez sur **Save**.

{{< img src="/incident_response/status_pages/private_status_page_email_rules.png" alt="Paramètres de page de statut privée avec des règles Email Rules qui autorisent un domaine et une adresse e-mail et refusent une adresse e-mail individuelle" style="width:100%;" >}}

Une adresse e-mail ne peut accéder à la page que si elle correspond à une règle Allow et ne correspond pas à une règle Deny.

La configuration des règles d'e-mail nécessite l'autorisation **Status Pages Settings Write**. Si l'accès à la page de statut est restreint par des contrôles d'accès granulaires, vous devez également disposer d'un accès **Manager**.

## Publiez votre page de statut {#publish-your-status-page}

Une fois vos paramètres de page de statut enregistrés, cliquez sur **Launch Status Page** pour rendre la page disponible à son URL.

Si vous avez sélectionné :
- **Public**, la page est immédiatement accessible à tous les visiteurs.
- **Internal**, l'accès est limité aux utilisateurs Datadog authentifiés de votre organisation.
- **Private**, l'accès est limité aux visiteurs dont l'adresse e-mail correspond aux [règles d'e-mail](#configure-visitor-access-for-a-private-status-page) de la page.

## Définir un domaine personnalisé {#set-a-custom-domain}

Pour les pages de statut publiques et privées, vous pouvez associer l'URL de la page de statut à un domaine personnalisé tel que `status.example.com`. Cette configuration est distincte de la [configuration d'un domaine d'expéditeur d'e-mail personnalisé][13], qui détermine l'adresse d'expéditeur des e-mails d'abonnement.

1. Depuis votre page de statut, cliquez sur **Settings**, puis sélectionnez **Custom Domain** sous **General**.
1. Suivez les instructions pour saisir votre domaine et ajouter des enregistrements DNS.
1. Datadog détecte automatiquement la configuration DNS et provisionne un certificat SSL.

<div class="alert alert-warning">Les domaines personnalisés nécessitent un accès à votre fournisseur DNS pour ajouter un enregistrement CNAME ou A.</div>

**Note** :

- La propagation DNS peut prendre plusieurs minutes.
- Vous pouvez revenir au domaine Datadog par défaut à tout moment.
- Les modifications DNS doivent être effectuées par une personne ayant accès à votre registraire de domaine.

## Gérer les pages de statut avec Terraform {#manage-status-pages-with-terraform}
Vous pouvez utiliser Terraform pour créer ou gérer vos pages de statut. Pour plus de détails sur les ressources disponibles, consultez le [registre Terraform][4] de Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/
[2]: /fr/account_management/rbac/granular_access/
[3]: https://app.datadoghq.com/status-pages
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/status_page
[5]: /fr/incident_response/status_pages/components/
[6]: /fr/incident_response/status_pages/notices/
[7]: /fr/incident_response/status_pages/templates/
[8]: /fr/incident_response/status_pages/subscriptions/
[9]: /fr/incident_response/status_pages/subscriptions/#email-subscriptions
[10]: /fr/incident_response/status_pages/subscriptions/#slack-subscriptions
[11]: /fr/incident_response/status_pages/subscriptions/#microsoft-teams-subscriptions
[12]: /fr/incident_response/status_pages/subscriptions/#add-or-import-subscribers
[13]: /fr/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[14]: /fr/incident_response/status_pages/subscriptions/#rss-and-atom-feeds