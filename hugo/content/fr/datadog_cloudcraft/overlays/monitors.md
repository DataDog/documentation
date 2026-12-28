---
description: Utilisez la superposition Monitors dans Cloudcraft pour afficher les
  états des moniteurs de vos ressources et services, et examinez les moniteurs en
  alerte avec Bits Investigation.
further_reading:
- link: /bits_ai/bits_investigation/
  tag: Documentation
  text: Bits Investigation
site_support_id: cloudcraft_monitors_overlay
title: Les monitors
---
{{< callout btn_hidden="true" header="" >}}
La superposition Monitors est en Preview.
{{< /callout >}}

## Présentation {#overview}

La superposition Monitors affiche les moniteurs associés à vos ressources et services cloud, ainsi que leur état actuel (`Alert`, `Warn` ou `OK`). Utilisez cette superposition pour identifier et examiner les problèmes de production directement dans votre diagramme d'infrastructure.

## Afficher l'état des moniteurs {#view-monitor-status}

Chaque ressource ou service avec des moniteurs associés affiche une icône indiquant :

- Le nombre de moniteurs dans l'état le plus élevé (`Alert` a priorité sur `Warn`, qui a priorité sur `OK`)
- Le titre du moniteur ayant la priorité la plus élevée

Lorsqu'un seul moniteur est dans l'état le plus élevé, le diagramme affiche l'icône du moniteur au lieu d'un nombre.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_diagram_2.png" alt="Diagramme Cloudcraft avec la superposition Monitors affichant les icônes des moniteurs et leur nombre sur les ressources" style="width:100%;" >}}

## Filtrer les moniteurs {#filter-monitors}

Utilisez la légende en bas du diagramme pour filtrer les moniteurs par statut d'alerte et par priorité des moniteurs.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_legend_2.png" alt="Légende de la superposition Monitors dans Cloudcraft avec des options de filtrage par statut d'alerte et par priorité des moniteurs." style="width:50%;" >}}

## Examiner les moniteurs {#investigate-monitors}

### Mini-panneau {#mini-panel}

Cliquez sur une ressource ou un service avec des moniteurs pour ouvrir un mini-panneau. Pour une ressource, le mini-panneau répertorie les moniteurs de la ressource, ainsi que son compte, sa région et ses tags. Pour un service, il affiche l'état de santé du service et les informations sur celui-ci. Cliquez sur {{< ui >}}Investigate with Bits{{< /ui >}} pour lancer une [Bits Investigation][1] ou en afficher une existante.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_mini_panel.png" alt="Mini-panneau de la superposition Monitors de Cloudcraft pour une instance EC2, répertoriant ses moniteurs, son compte, sa région et ses tags, avec les boutons Investigate with Bits et View Full Details." style="width:80%;" >}}

Pour plus d'informations, consultez [Bits Investigation][1].

### Panneau latéral {#side-panel}

Dans le mini-panneau, cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral listant tous les moniteurs associés à cette ressource ou à ce service, ainsi qu'un résumé de leurs états. Pour les moniteurs de ressources, vous pouvez également lancer ou consulter une investigation [Bits Investigation][1] pour tout moniteur en alerte depuis ce panneau.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_side_panel_2.png" alt="Panneau latéral de la superposition Monitors de Cloudcraft affichant un résumé de l’état des moniteurs et la liste des moniteurs associés à un service." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_investigation/