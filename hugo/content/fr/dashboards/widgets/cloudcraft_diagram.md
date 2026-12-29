---
description: Affichez un diagramme d'architecture Cloudcraft en temps réel dans vos
  dashboards.
further_reading:
- link: /datadog_cloudcraft/
  tag: Documentation
  text: Cloudcraft dans Datadog
- link: /datadog_cloudcraft/overlays/
  tag: Documentation
  text: Superpositions Cloudcraft
- link: /dashboards/graphing_json/
  tag: Documentation
  text: Créer des dashboards avec JSON
title: Widget Cloudcraft Diagram
widget_type: cloud_graph
---
{{< img src="/dashboards/widgets/cloudcraft/cloudcraft_widget_2.png" alt="Exemple de widget Cloudcraft Diagram affichant un diagramme d'architecture cloud avec la vue de la version de l'Agent de la superposition Observability" style="width:100%;" >}}

Le widget Cloudcraft Diagram affiche un diagramme d'architecture en temps réel de votre infrastructure AWS, Azure ou GCP directement dans un dashboard. Utilisez-le avec d'autres widgets pour corréler le contexte de l'infrastructure avec des métriques, des logs ou des alertes.

## Configuration {#setup}

### Configuration {#configuration}

1. Sélectionnez un fournisseur cloud : {{< ui >}}AWS{{< /ui >}}, {{< ui >}}Azure{{< /ui >}} ou {{< ui >}}GCP{{< /ui >}}.
1. Sélectionnez une [superposition][1] pour déterminer les informations affichées sur le diagramme :
   - **Infrastructure** : vue de haut niveau des services et des ressources.
   - **Observability** : indique sur quels hôtes le Datadog Agent est installé.
   - **Security** : visibilité sur IAM, les pare-feux et les groupes de sécurité.
   - **Cost** : suivez et optimisez les dépenses liées aux ressources (AWS et Azure uniquement).
   - **APM** : visualisez les traces distribuées entre les ressources cloud (AWS uniquement, Preview).
1. Sélectionnez un compte (AWS), un abonnement (Azure) ou un projet (GCP) à représenter dans le diagramme.
1. Filtrez éventuellement le diagramme par type de ressource, région ou tags. Les filtres disponibles varient selon le fournisseur.
1. Configurez éventuellement **Group by** pour organiser les ressources en sections. Vous pouvez regrouper les ressources selon les groupes natifs du fournisseur ou selon n'importe quel tag de ressource.
1. Saisissez un titre pour le widget.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

### Commandes du diagramme {#diagram-controls}

Après l'enregistrement, les commandes suivantes sont disponibles directement sur le widget :

| Commande | Description |
|---------|-------------|
| Zoom in / Zoom out | Ajustez le niveau de zoom du diagramme. |
| 2D / 3D toggle | Passez d'une projection de dessus (2D) à une projection isométrique (3D). |
| Reset view | Rétablissez le zoom et la position par défaut du diagramme. |
| Find in diagram | Recherchez une ressource par nom ou par ID pour la mettre en surbrillance et zoomer dessus. |

**Remarque** : le widget Cloudcraft Diagram est indépendant de la vue Cloudcraft pleine page disponible sous [**Infrastructure** > **Resources** > **Cloudcraft**][2]. Les modifications ou sélections effectuées dans l'un n'affectent pas l'autre. Pour afficher la même vue dans le widget, configurez le widget avec les mêmes paramètres de fournisseur, de compte et de filtre.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/datadog_cloudcraft/overlays/
[2]: https://app.datadoghq.com/cloud-maps