---
description: Utilisez la superposition Cloud Cost Management dans Cloudcraft pour
  afficher les coûts au niveau des ressources et découvrir des opportunités d'économies
  directement sur vos diagrammes d'architecture.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentation
  text: Superposition d'infrastructure
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentation
  text: Superposition Agent
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentation
  text: Superposition de sécurité
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
title: Cloud Cost Management
---
## Présentation {#overview}

<div class="alert alert-info">La superposition Cloud Cost Management n'est pas disponible pour les comptes vSphere.</div>

La superposition Cloud Cost vous aide à visualiser les coûts au niveau des ressources et à identifier les opportunités d'économies au sein de vos diagrammes d'architecture cloud. Cette superposition propose deux vues : [{{< ui >}}Cost{{< /ui >}}](#cost-view) et [{{< ui >}}Recommendations{{< /ui >}}](#recommendations-view).

**Note** : Pour les comptes GCP et OCI, seule la vue Recommendations est disponible.

## Vue Cost {#cost-view}

La vue Cost affiche les coûts cloud au niveau des ressources des 30 derniers jours, ce qui vous permet de comprendre la répartition des dépenses dans votre architecture.

### Filtrer par coût {#filter-by-cost}

Utilisez le curseur de filtrage en bas de l'écran pour définir une plage de coûts. Le diagramme se met à jour dynamiquement pour mettre en évidence les ressources situées dans la plage sélectionnée.

Vous pouvez également filtrer par région pour vous concentrer sur des parties spécifiques de votre infrastructure.

### Détails de la ressource {#resource-details}

Cliquez sur une ressource pour ouvrir un mini panneau, puis cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir le panneau latéral, qui affiche :

- Répartition des coûts pour les 30 derniers jours
- Informations de tag associées à la ressource
- {{< ui >}}Top Cost Changes{{< /ui >}} section (le cas échéant) mettant en évidence les fluctuations de coûts significatives

**Note** : La plage temporelle est définie par défaut sur les 30 derniers jours et n'est pas configurable.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_cost_view_3.png" alt="Superposition Cloud Cost Management dans Cloudcraft affichant la vue Cost avec les coûts au niveau des ressources." style="width:100%;" >}} 

## Vue Recommendations {#recommendations-view}

La vue Recommendations affiche les opportunités d'économies directement sur les ressources, avec les économies mensuelles estimées (par exemple, supprimer des instances RDS inutilisées ou migrer des classes de stockage).

Utilisez le filtre en bas de l'écran pour restreindre les recommandations par :

- Plage d'économies mensuelles potentielles
- Type de recommandation : {{< ui >}}Terminate{{< /ui >}}, {{< ui >}}Migrate{{< /ui >}}, {{< ui >}}Downsize{{< /ui >}} ou {{< ui >}}Purchase{{< /ui >}}

### Détails de la ressource {#resource-details-1}

Cliquez sur une ressource pour ouvrir un mini panneau. Cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral détaillé avec :

- Coûts mensuels actuels et prévisionnels
- Une description des changements recommandés
- Actions rapides pour créer un ticket Jira ou un dossier de support
- Métriques et tendances d'utilisation expliquant la recommandation

Cela permet une optimisation des coûts plus rapide et contextuelle sans changer de vue.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_overlay_7.png" alt="Superposition Cloud Cost Management dans Cloudcraft affichant la vue Recommendations avec les opportunités d'économies mises en évidence." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}