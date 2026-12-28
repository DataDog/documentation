---
description: Analysez les tendances de rétention et d'engagement des utilisateurs
  au fil du temps à l'aide d'une visualisation de l'analyse de cohorte.
further_reading:
- link: product_analytics/charts/retention_analysis/
  tag: Documentation
  text: Analyse de la rétention
- link: https://www.datadoghq.com/blog/user-engagement-retention-analysis/
  tag: Blog
  text: Mesurez l'engagement des utilisateurs à long terme avec l'analyse de la rétention
    Datadog
title: Widget de rétention
widget_type: cohort
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">
Le widget de rétention n'est pas disponible sur le <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}).
</div>
{{% /site-region %}}

{{< callout url="https://www.datadoghq.com/product-preview/product-analytics/" header="faux" >}}
Le widget de rétention est disponible en Preview pour les clients de Product Analytics. Pour demander l'accès, remplissez le formulaire.
{{< /callout >}}

{{< img src="/dashboards/widgets/retention/retention_widget_graph.png" alt="Visualisation graphique du widget de rétention" style="width:100%;" >}}

L'analyse de la rétention vous permet de mesurer la fréquence à laquelle les utilisateurs parviennent à revenir sur une page ou à effectuer une action. En suivant la rétention des utilisateurs au fil du temps, vous pouvez obtenir des informations sur la satisfaction globale des utilisateurs. Utilisez l'analyse de la rétention pour répondre à des questions telles que les suivantes :
- Après avoir visité la page de paiement et acheté un article, quel pourcentage de personnes reviennent et continuent de le faire dans les semaines suivantes ?
- Pendant la période des fêtes, combien de personnes consultent la page du catalogue une fois et ne reviennent jamais ?
- Sur une application de réservation de trajets avec chauffeur, combien de personnes ouvrent l'application puis commandent une course ? 

{{< img src="/dashboards/widgets/retention/retention_widget_config.png" alt="Options de configuration pour le widget de rétention" style="width:100%;" >}}

## Configuration {#setup}

Pour renseigner les données de rétention des utilisateurs, vous devez définir l'attribut `usr.id` dans votre SDK. [Voir les instructions pour l'envoi d'attributs utilisateur uniques][1].

### Configuration {#configuration}

1. Définissez l'événement initial en sélectionnant {{< ui >}}View{{< /ui >}} ou {{< ui >}}Action{{< /ui >}} et choisissez une requête dans le menu déroulant.
1. (Facultatif) Cliquez sur {{< ui >}}\+ Add different return step{{< /ui >}} pour configurer un événement de retour différent de l'événement d'origine. 
1. Définissez les utilisateurs en sélectionnant des utilisateurs ou des segments dans le menu déroulant.
1. Personnalisez le graphique pour l'afficher sous forme de pourcentage ou de nombre total, et pour effectuer la mesure par jours, semaines ou mois. 

### Options {#options}

#### Global time {#global-time}

Sur les screenboards et les notebooks, choisissez si votre widget doit utiliser un intervalle personnalisé ou l'intervalle global.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information