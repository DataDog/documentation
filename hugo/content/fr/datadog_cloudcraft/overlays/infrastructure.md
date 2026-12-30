---
description: Utilisez la superposition Infrastructure dans Cloudcraft pour afficher
  les ressources regroupées selon une hiérarchie propre au fournisseur, afin de créer
  des diagrammes d'architecture et de faciliter le dépannage.
further_reading:
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentation
  text: Superposition Agent
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentation
  text: Superposition de sécurité
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentation
  text: Superposition de Cloud Cost Management
title: Infrastructure
---
## Présentation {#overview}

La superposition Infrastructure fournit une vue d'ensemble de votre environnement cloud en regroupant les ressources dans une hiérarchie spécifique au fournisseur. Il s'agit de la vue par défaut lors de l'ouverture d'un diagramme Cloudcraft.

{{< img src="datadog_cloudcraft/infra_overlay_6.png" alt="Superposition Infrastructure dans Cloudcraft." style="width:100%;" >}}

## Cas d'utilisation {#use-cases}

La superposition Infrastructure est idéale pour :

- Générer des diagrammes d'architecture pour la documentation ou les présentations
- Dépanner la connectivité et les relations entre les ressources
- Mener des revues d'architecture de haut niveau
- Intégrer les membres de l'équipe à votre environnement cloud

## Regroupement de ressources {#resource-grouping}

Les ressources sont regroupées par une hiérarchie spécifique au fournisseur. Utilisez les commandes **Group by** dans **Full Map Controls** au bas du diagramme pour personnaliser le regroupement.

## Interagir avec les ressources {#interact-with-resources}

Cliquez sur une ressource pour ouvrir un petit panneau, puis sur **View Full Details** pour ouvrir un panneau latéral contenant des informations supplémentaires, notamment :

- Le type et le nom de la ressource
- Tags associés
- Liens vers des vues Datadog associées

## Composants exclus {#excluded-components}

Pour réduire l'encombrement visuel et mettre en évidence les parties les plus importantes de votre architecture, la superposition Infrastructure exclut certains composants par défaut :

**AWS**
- Volumes EBS
- Passerelles NAT
- Passerelles de transit

**GCP**
- Disque de calcul
- CronJob GKE
- DaemonSet GKE
- Déploiement GKE
- Job GKE
- Pod GKE
- StatefulSet GKE

Ces composants font toujours partie de votre infrastructure mais sont masqués pour que le diagramme reste concentré sur les ressources principales.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}