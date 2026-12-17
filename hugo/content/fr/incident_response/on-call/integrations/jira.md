---
description: Créez des éléments de travail Jira à partir des On-Call Pages et maintenez
  leur statut, leur priorité et leurs commentaires synchronisés.
further_reading:
- link: /integrations/jira/
  tag: Documentation
  text: Installer l'intégration Jira
- link: /incident_response/on-call/routing_rules/
  tag: Documentation
  text: Règles de routage
- link: /incident_response/on-call/integrations/
  tag: Documentation
  text: Intégrations On-Call
title: Intégrer Jira à Datadog On-Call
---
{{< callout url="https://www.datadoghq.com/product-preview/on-call-integrations/" btn_hidden="false" header="Rejoignez la préversion">}}
L'intégration Jira pour Datadog On-Call est en Preview.
{{< /callout >}}

## Présentation {#overview}

L'intégration Jira pour Datadog On-Call crée des éléments de travail Jira à partir des On-Call Pages. Lorsqu'une règle de routage crée une Page, Datadog crée un élément de travail Jira et le maintient synchronisé avec la Page. Le statut, la priorité et les commentaires sont synchronisés en fonction des mappages que vous configurez.

## Prérequis {#prerequisites}

- Assurez-vous de disposer de l'autorisation [On-Call Admin (`on_call_admin`)][1], nécessaire pour créer des connexions Jira dans les paramètres On-Call.
- Installez l'intégration via la [vignette de l'intégration Jira][6] et ajoutez votre compte Jira. Pour plus d'informations, consultez la documentation sur l'[intégration Jira][2].
- Pour activer la synchronisation bidirectionnelle, configurez un webhook Jira. Consultez [Configurer un webhook Jira][7].

## Configuration {#setup}

### Créer une connexion Jira {#create-a-jira-connection}

Une connexion définit quel projet Jira reçoit les éléments de travail et comment les Pages et les éléments de travail restent synchronisés. Vous pouvez créer plusieurs connexions, par exemple une pour chaque projet ou type de travail.

1. Dans Datadog, accédez à [**On-Call > Settings > Integrations**][3].
2. Sélectionnez **Jira** et cliquez sur **Add Connection**.
3. Sélectionnez votre compte Jira, votre projet et votre type de travail, tel que **Task**.

### Configurer les méthodes de synchronisation et les mappages {#configure-sync-methods-and-mappings}

Dans la connexion, choisissez comment chaque champ se synchronise entre la Page et l'élément de travail Jira, et associez ses valeurs :

- **Statut** : associez chaque statut de Page (**Triggered**, **Acknowledged** et **Resolved**) à un statut Jira, tel que **Open**, **In Progress** et **Done**.
- **Priorité** : associez chaque niveau d'urgence de la Page (**High** et **Low**) à une priorité Jira, comme **Highest** et **Low**.
- **Commentaires** : synchronisez les commentaires entre la Page et l'élément de travail Jira.

Une fois terminé, enregistrez la connexion.

### Ajouter une cible Jira à une règle de routage {#add-a-jira-target-to-a-routing-rule}

Après avoir créé une connexion, ajoutez une cible Jira aux [règles de routage][4] d'une équipe :

1. Accédez à [**On-Call > Teams**][5] et sélectionnez une équipe.
2. Recherchez la section **Page Routing** et cliquez sur **Edit**.
3. Ajoutez ou modifiez une règle de routage.
4. Sous **Configure targets**, cliquez sur **Add**, sélectionnez **Jira work item**, puis sélectionnez la connexion à utiliser.
5. Enregistrez la règle de routage.

Lorsqu'une alerte correspond à la règle, Datadog crée la Page et un élément de travail Jira en même temps. L'élément de travail reste synchronisé avec la Page en fonction des paramètres de la connexion.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/permissions/#on-call
[2]: /fr/integrations/jira/
[3]: https://app.datadoghq.com/on-call/settings/integrations
[4]: /fr/incident_response/on-call/routing_rules/
[5]: https://app.datadoghq.com/on-call/teams
[6]: https://app.datadoghq.com/integrations/jira
[7]: /fr/integrations/jira/#configure-a-jira-webhook