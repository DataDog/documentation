---
further_reading:
- link: /incident_response/on-call/
  tag: Documentation
  text: Datadog On-Call
- link: /incident_response/on-call/pages/
  tag: Documentation
  text: Pages
- link: /incident_response/on-call/escalation_policies/
  tag: Documentation
  text: Politiques d'escalade
- link: /incident_response/on-call/notification_preferences/
  tag: Documentation
  text: Préférences de notification
title: On-Call Analytics
---
## Présentation {#overview}

On-Call Analytics montre comment l'envoi d'alertes affecte vos équipes et vos intervenants. Utilisez cet outil pour repérer les services et les moniteurs qui génèrent trop d'alertes, mesurer le temps que mettent les intervenants pour acquitter et résoudre les alertes, et voir quand les personnes sont interrompues au cours de la journée.

Pour ouvrir On-Call Analytics, accédez à [{{< ui >}}On-Call{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1]. La page comporte deux onglets :

- [Page Review](#page-review) : widgets prédéfinis qui résument l'activité d'envoi d'alertes pour votre organisation ou pour des équipes sélectionnées.
- [Explorer](#explorer) : une interface de requête pour rechercher, visualiser et exporter des événements On-Call individuels.

## Page Review {#page-review}

{{< img src="incident_response/on-call/analytics/on-call-analytics-page-review.png" alt="L'onglet Page Review pour toutes les équipes au cours de la semaine passée, affichant Total Pages, MTTA et MTTR dans la section On-Call Overview." style="width:100%;" >}}

L'onglet Page Review est un ensemble de widgets prédéfinis qui résument l'activité d'envoi d'alertes. Il répond aux questions courantes sur votre expérience d'astreinte, par exemple quelles équipes sont le plus souvent sollicitées et si les alertes sont acquittées à temps.

Utilisez le filtre {{< ui >}}Team{{< /ui >}} pour examiner une ou plusieurs équipes, ou laissez-le sur {{< ui >}}All teams{{< /ui >}} pour examiner l'ensemble de l'organisation, et sélectionnez une période. Le nombre total d'alertes, le temps moyen d'acquittement (MTTA) et le temps moyen de résolution (MTTR) sont chacun comparés à la période précédente. Cliquez sur {{< ui >}}View Pages{{< /ui >}} sur une métrique pour voir les alertes qui la composent.

Utilisez Page Review pour :

- **Mesurer les temps de réponse** : suivez le MTTA et le MTTR au fil du temps, et examinez les escalades et les alertes résolues automatiquement sans être acquittées.
- **Repérer les alertes trop fréquentes** : identifiez les services et les moniteurs qui envoient des alertes le plus souvent. Un nombre élevé d'alertes résolues automatiquement, ou un seul moniteur qui génère la plupart des alertes, indique souvent des alertes que vous pouvez ajuster.
- **Comparer la charge liée aux alertes** : voyez quelles équipes et quels intervenants reçoivent le plus d'alertes, et comment les alertes se répartissent par source, cible et urgence. Les classements des équipes n'apparaissent que lorsqu'aucun filtre d'équipe n'est appliqué.
- **Repérer les interruptions en dehors des heures de travail** : examinez une carte thermique des notifications urgentes par jour et par heure, dans le fuseau horaire local de chaque intervenant.

## Explorer {#explorer}

L'onglet Explorer vous permet d'interroger les événements On-Call et de créer vos propres visualisations. Sélectionnez un type d'événement dans le menu déroulant {{< ui >}}Type{{< /ui >}} :

| Catégorie | Types d'événements |
|----------|-------------|
| Page Events | Created, Acknowledged, Acknowledgement Timeout, Escalated, Re-assigned, Resolved, On Hold, Released |
| Others | Notification Sent, Shift Change |

Les colonnes et les facettes dans l'Explorer changent en fonction du type d'événement. Par exemple, les événements Acknowledged incluent l'utilisateur qui a acquitté l'alerte, la durée de l'alerte et le délai avant le premier acquittement.

Filtrez les événements avec une requête, telle que `page.target.team_handle:<TEAM_HANDLE>`, ou avec le panneau des facettes, et sélectionnez une période. Sous {{< ui >}}Visualize as{{< /ui >}}, affichez les résultats sous forme de liste, de série temporelle, de top list, de graphique à barres ou de tableau. Cliquez sur un événement dans la vue en liste pour voir tous ses attributs.

{{< img src="incident_response/on-call/analytics/on-call-analytics-explorer.png" alt="L'onglet Explorer affichant les événements Acknowledged pour une équipe sous forme de top list, regroupés par le nom de l'utilisateur qui a acquitté chaque alerte." style="width:100%;" >}}

Par exemple, pour voir quels intervenants acquittent les alertes d'une équipe et combien de temps ils prennent :

1. Depuis le menu déroulant {{< ui >}}Type{{< /ui >}}, sélectionnez {{< ui >}}Acknowledged{{< /ui >}}.
2. Saisissez `page.target.team_handle:<TEAM_HANDLE>` dans la barre de recherche.
3. Sous {{< ui >}}Visualize as{{< /ui >}}, sélectionnez {{< ui >}}Top List{{< /ui >}}.
4. Dans le champ {{< ui >}}by{{< /ui >}}, sélectionnez {{< ui >}}Page Acknowledged by User Name{{< /ui >}}.
5. Pour comparer les temps de réponse, remplacez {{< ui >}}All Events{{< /ui >}} par {{< ui >}}Time to 1st Acknowledge{{< /ui >}} et remplacez {{< ui >}}Count of{{< /ui >}} par {{< ui >}}Avg of{{< /ui >}}.

Pour exporter des événements, sélectionnez {{< ui >}}List{{< /ui >}} ou {{< ui >}}Table{{< /ui >}} sous {{< ui >}}Visualize as{{< /ui >}} et cliquez sur {{< ui >}}Download as CSV{{< /ui >}}. Pour réutiliser une visualisation ailleurs, cliquez sur {{< ui >}}Save to Dashboards{{< /ui >}}, ou cliquez sur {{< ui >}}More...{{< /ui >}} et sélectionnez {{< ui >}}Save to Notebook{{< /ui >}}. La visualisation List ne peut pas être enregistrée dans un dashboard ou un notebook.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/analytics