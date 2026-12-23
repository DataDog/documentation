---
aliases:
- /fr/service_management/incident_management/describe/
- /fr/incident_response/incident_management/describe
further_reading:
- link: /incident_response/incident_management/setup_and_configuration
  tag: Documentation
  text: Personnaliser les incidents dans Incident Settings
- link: /incident_response/incident_management/notification
  tag: Documentation
  text: Configurer les notifications d'incident
title: Décrire un incident
---
## Présentation {#overview}

Peu importe l'endroit où vous [déclarez un incident][1], il est important de le décrire aussi minutieusement que possible afin de partager les informations avec les autres personnes impliquées dans le processus de gestion des incidents de votre organisation. Les détails de l'incident doivent fournir des informations sur :
- Ce qui s'est passé
- Pourquoi cela s'est produit
- Attributs associés à l'incident

## Détails de l'incident {#incident-details}

Vous pouvez mettre à jour le statut et les détails d'un incident dans l'onglet Overview de cet incident. Dans un incident, renseignez l'onglet Overview avec les informations pertinentes — notamment le résumé de l'incident, l'impact sur les clients, les services affectés, les intervenants, la cause première, la méthode de détection et la gravité — pour donner à vos équipes toutes les informations nécessaires à l'analyse et à la résolution de l'incident. 

Mettez à jour la section d'impact pour enregistrer les impacts sur les clients, y compris leurs heures de début et de fin. Ces impacts influencent les analyses d'incident pour aider votre organisation à analyser l'impact des incidents sur votre activité.

Vous pouvez définir vos propres champs d'incident personnalisés sur la page [Incident Settings Property Fields][2].

<!-- vale Datadog.words_case_insensitive = NO -->
### Cycle de vie {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

Le type d'incident détermine les statuts que les intervenants peuvent sélectionner. **Active** et **Stable** sont des statuts **Live** intégrés. **Resolved** et le statut facultatif **Completed** marquent respectivement la fin de l'intervention immédiate et du travail de suivi. Pour adapter les statuts disponibles à votre processus d'intervention, [configurez des statuts personnalisés pour le type d'incident][3].

* Active : incident affectant d'autres personnes.
* Stable : incident n'affectant plus d'autres personnes, mais dont l'enquête est incomplète.
* Resolved : l'incident n'affecte plus d'autres personnes et l'enquête est terminée.
* Completed : toutes les mesures correctives sont achevées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/incident_management/declare
[2]: https://app.datadoghq.com/incidents/settings#Property-Fields
[3]: /fr/incident_response/incident_management/setup_and_configuration/information/#status-levels