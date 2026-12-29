---
description: Remplacez le résumé de sécurité hebdomadaire par des rapports planifiés
  sur les dashboards prêts à l'emploi Cloud SIEM, Cloud Security, Code Security et
  App and API Protection.
disable_toc: false
further_reading:
- link: /dashboards/sharing/scheduled_reports/
  tag: Documentation
  text: Rapports planifiés
- link: /dashboards/
  tag: Documentation
  text: Dashboards
- link: /bits_ai/bits_chat/
  tag: Documentation
  text: Bits Chat
title: Migrer du résumé de sécurité hebdomadaire vers les rapports planifiés
---
## Présentation {#overview}

Le résumé de sécurité hebdomadaire est obsolète. Le 18 janvier 2027, Datadog cessera d'envoyer le résumé et désactivera les abonnements existants. Ces abonnements sont gérés dans {{< ui >}}Security{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}Reports{{< /ui >}}][1].

Pour continuer à recevoir un résumé récurrent de votre activité de sécurité, planifiez plutôt un rapport sur les dashboards de sécurité prêts à l'emploi. Les [rapports planifiés][2] envoient un dashboard au format PDF de manière récurrente et vous offrent plus de contrôle que le résumé :

- **Contenu** : choisissez le dashboard à envoyer, la période qu'il couvre et les valeurs des variables de modèle utilisées pour le filtrer. Vous pouvez également envoyer votre propre dashboard.
- **Fréquence** : choisissez la fréquence et l'heure d'envoi du rapport.
- **Destinataires** : envoyez le rapport à des adresses e-mail, des canaux Slack ou des canaux Microsoft Teams, et gérez les destinataires pour l'ensemble du rapport plutôt que par utilisateur.

## Prérequis {#prerequisites}

- Vous devez disposer de l'[autorisation][3] **Dashboards Report Write** pour créer et modifier les plannings des rapports.
- Les rapports planifiés doivent être activés pour votre organisation. Les utilisateurs disposant de l'autorisation **Org Management** peuvent les activer dans {{< ui >}}Organization Settings{{< /ui >}} > [{{< ui >}}Public Sharing{{< /ui >}}][4] > {{< ui >}}Settings{{< /ui >}}.
- Pour envoyer des rapports vers Slack ou Microsoft Teams, installez l'intégration [Slack][5] ou [Microsoft Teams][6].

## Planifier un rapport à partir d'un dashboard de sécurité {#schedule-a-report-from-a-security-dashboard}

Vous pouvez ouvrir la boîte de dialogue {{< ui >}}Schedule Report{{< /ui >}} depuis la page d'accueil du produit ou depuis le dashboard lui-même. Les deux points d'entrée fonctionnent pour les dashboards prêts à l'emploi et personnalisés.

### Depuis la page d'accueil du produit {#from-the-product-homepage}

1. Accédez à la page d'accueil du produit sur lequel vous souhaitez établir un rapport :
   - [Cloud SIEM][10]
   - [Cloud Security][11]
   - [Code Security][12]
   - [App and API Protection][13]
1. Dans la navigation latérale, accédez à la section {{< ui >}}Dashboards{{< /ui >}} et recherchez le dashboard que vous souhaitez envoyer. Ouvrez le menu d'actions du dashboard et sélectionnez {{< ui >}}Schedule a report{{< /ui >}}. Le dashboard s'ouvre dans un nouvel onglet avec la boîte de dialogue {{< ui >}}Schedule Report{{< /ui >}} ouverte.

   Sinon, ouvrez le dashboard et utilisez l'un des points d'entrée de la section [Depuis le dashboard](#from-the-dashboard).
1. Configurez le rapport comme décrit dans la section [Configurer le rapport](#set-up-the-report).

**Remarque** : certains dashboards, tels que les dashboards Workload Protection, s'ouvrent en tant que pages produit intégrées au lieu de dashboards standard. Sur ces pages, cliquez sur le bouton {{< ui >}}Schedule Report{{< /ui >}}.

### Depuis le dashboard {#from-the-dashboard}

Ouvrez le dashboard et utilisez l'un des chemins suivants :

- Cliquez sur {{< ui >}}Configure{{< /ui >}}, puis sélectionnez {{< ui >}}Schedule a report{{< /ui >}}. Si le dashboard contient déjà des rapports, cet élément indique {{< ui >}}Manage reports{{< /ui >}}, suivi du nombre de rapports.
- Cliquez sur {{< ui >}}Share{{< /ui >}}, puis sélectionnez {{< ui >}}Schedule report{{< /ui >}}.

Les deux chemins ouvrent la boîte de dialogue {{< ui >}}Schedule Report{{< /ui >}}. Si le dashboard contient déjà des rapports, {{< ui >}}Manage reports{{< /ui >}} les liste en premier. À partir de là, ajoutez un nouveau rapport ou sélectionnez-en un à modifier.

### Configurer le rapport {#set-up-the-report}

La boîte de dialogue {{< ui >}}Schedule Report{{< /ui >}} comporte trois étapes :

1. **Définir un planning** : choisissez la fréquence et l'heure d'envoi du rapport. L'aperçu du planning répertorie les prochaines dates d'envoi du rapport.
1. **Configurer le rapport** : saisissez un {{< ui >}}Report Name{{< /ui >}} et sélectionnez la {{< ui >}}Time Frame{{< /ui >}} couverte par le rapport. Cette période peut différer de celle du dashboard. Pour filtrer le rapport, cliquez sur {{< ui >}}Edit Variables{{< /ui >}} sous {{< ui >}}Variables{{< /ui >}} et définissez les valeurs des variables de modèle. Ces valeurs ne modifient pas les paramètres par défaut du dashboard.
1. **Ajouter des destinataires** : saisissez des adresses e-mail ou sélectionnez des canaux Slack ou Microsoft Teams. Votre propre adresse e-mail est ajoutée par défaut, et vous pouvez la supprimer.

Vous pouvez également cliquer sur {{< ui >}}Send Test Email{{< /ui >}} ou {{< ui >}}Send Test Message{{< /ui >}} pour prévisualiser le rapport. Cliquez ensuite sur {{< ui >}}Schedule Report{{< /ui >}}.

Pour plus de détails sur chaque paramètre, consultez [Rapports planifiés][2].

### Gérer vos rapports {#manage-your-reports}

Pour examiner, suspendre, modifier ou supprimer les rapports d'un dashboard, ouvrez le dashboard et cliquez sur {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Manage reports{{< /ui >}}. Un dashboard peut comporter plusieurs rapports, chacun avec son propre planning, sa propre période et ses propres destinataires. Pour plus d'informations, consultez [Gestion des rapports][7].

## Créer votre propre dashboard avec Bits AI {#build-your-own-dashboard-with-bits-ai}

Pour établir des rapports sur des données non couvertes par les dashboards prêts à l'emploi, créez votre propre dashboard et planifiez un rapport sur celui-ci.

1. Ouvrez [Bits Chat][8] et décrivez le dashboard que vous souhaitez. Par exemple :
   - `Build me a dashboard that shows new high and critical Cloud SIEM signals by rule and by source over the last seven days`
   - `Build me a dashboard that shows open critical vulnerabilities by service and by team`
1. Examinez le dashboard créé par Bits AI et modifiez ses widgets si nécessaire. Les rapports ne prennent pas en charge certains types de widgets, tels que les widgets iframe et image. Pour obtenir la liste complète, consultez [Types de widgets non pris en charge][9].
1. Enregistrez le dashboard si vous y êtes invité.
1. Sur le dashboard, cliquez sur {{< ui >}}Configure{{< /ui >}}, sélectionnez {{< ui >}}Schedule a report{{< /ui >}} et suivez les étapes décrites dans [Configurer le rapport](#set-up-the-report).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/reports
[2]: /fr/dashboards/sharing/scheduled_reports/
[3]: /fr/account_management/rbac/permissions/
[4]: /fr/account_management/org_settings/#public-sharing
[5]: /fr/integrations/slack/
[6]: /fr/integrations/microsoft_teams/
[7]: /fr/dashboards/sharing/scheduled_reports/#managing-reports
[8]: /fr/bits_ai/bits_chat/
[9]: /fr/dashboards/sharing/scheduled_reports/#unsupported-widget-types
[10]: https://app.datadoghq.com/security/siem/home
[11]: https://app.datadoghq.com/security/csm
[12]: https://app.datadoghq.com/security/code-security/summary
[13]: https://app.datadoghq.com/security/appsec/landing