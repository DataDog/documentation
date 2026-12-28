---
description: Ajoutez des composants à une page de statut pour montrer la disponibilité
  des services et fonctionnalités sur lesquels vos utilisateurs comptent.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentation
  text: Pages de statut Datadog
title: Composants
---
{{< img src="/incident_response/status_pages/status_page_components.png" alt="Configuration des composants de la page de statut avec panneau de prévisualisation en direct" style="width:100%;" >}}

Les composants sont les éléments constitutifs de votre page de statut. Chacun représente un service ou une fonctionnalité qui intéresse vos utilisateurs. Voici quelques exemples de composants :
- API Gateway
- Web Dashboard
- Database Cluster
- US Region Services

Vous pouvez ajouter des composants à votre page de statut lors de la configuration initiale ou via les paramètres de la page de statut :

1. Depuis votre page de statut, cliquez sur **Settings** et sélectionnez l'onglet **Components**.
1. Créez des composants individuels ou un groupe de composants associés. Vous pouvez associer des [avis][1] à ces composants pour afficher sur votre page de statut les répercussions qui les concernent.
1. Sélectionnez un type de visualisation :
   1. Bars and Uptime Percentage
   1. Bars Only
   1. Component Name Only

## Hiérarchie des composants {#component-hierarchy}

Si plusieurs avis affectent le même composant, l'avis ayant le plus grand impact prévaut :
Panne majeure > Panne partielle > Performances dégradées > Maintenance > Opérationnel

## État et temps de disponibilité des composants {#component-status-and-uptime}

Chaque état de composant affecte différemment les barres de disponibilité et le pourcentage de disponibilité :

| Status | Uptime bars | Uptime percentage |
|--------|-------------|-------------------|
| Panne majeure | Affiché | Compte comme downtime |
| Panne partielle | Affiché | Compte comme downtime |
| Performances dégradées | Affiché | Aucun impact |
| Maintenance | Affiché | Aucun impact |
| Opérationnel | Affiché comme sain | Aucun impact |

**Note** : Partial Outage et Major Outage sont pondérés de manière égale. La durée totale à l'un ou l'autre de ces statuts compte comme downtime dans le calcul de l'uptime percentage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/status_pages/notices/