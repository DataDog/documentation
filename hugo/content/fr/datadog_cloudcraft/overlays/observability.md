---
description: Utilisez la superposition Agent dans Cloudcraft pour voir où le Datadog
  Agent est installé et quelles fonctionnalités sont activées pour chaque host.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentation
  text: Superposition d'infrastructure
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentation
  text: Superposition de sécurité
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentation
  text: Superposition de Cloud Cost Management
- link: /agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
title: Agent
---
## Présentation {#overview}

<div class="alert alert-info">La superposition Agent n'est pas disponible pour les comptes vSphere.</div>

La superposition Agent montre où le Datadog Agent est installé et quelles fonctionnalités sont activées pour chaque host, notamment l'Application Performance Monitoring (APM), le Cloud Network Monitoring (CNM) et le Log Management. Cela vous aide à évaluer les lacunes de visibilité dans votre environnement.

## Agir sur les hosts {#take-action-on-hosts}

Cliquez sur un host pour ouvrir un mini-panneau indiquant la version de son Agent et les produits Datadog activés sur ce host. Dans le mini-panneau, cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral avec des liens directs vers Fleet Automation, où vous pouvez déployer une configuration ou mettre à niveau l'Agent. Pour sélectionner plusieurs hosts ou groupes de ressources afin d'effectuer des actions groupées, maintenez la touche <kbd>Command</kbd> sur Mac ou la touche <kbd>Control</kbd> sur Windows enfoncée tout en cliquant sur chacun d'eux.

{{< img src="datadog_cloudcraft/overlays/observability_overlay_with_fleet_4.mp4" alt="Superposition Agent dans Cloudcraft : ouverture du mini-panneau d'un host, puis du panneau latéral pour déployer une configuration ou mettre à niveau l'Agent avec Fleet Automation." video=true >}}

## Afficher la couverture Datadog {#view-datadog-coverage}

Au-dessus du diagramme, sélectionnez un produit, tel que APM, Logs ou CNM, pour voir quels hosts il couvre. Sélectionnez {{< ui >}}Summary{{< /ui >}} pour voir où l'Agent est installé.

### Légende {#legend}

La légende en bas à droite du diagramme indique combien de hosts se trouvent dans chaque état.

| Couleur de l'épingle | Description                                                                                          |
|-----------|------------------------------------------------------------------------------------------------------|
| Vert     | L'Agent est installé et, si vous avez sélectionné un produit, celui-ci couvre le host                   |
| Orange    | L'Agent est installé, mais le produit sélectionné ne couvre pas le host. Dans la vue de la version de l'Agent, celui-ci est obsolète. |
| Gris      | L'Agent n'est pas installé                                                                           |

### Fonctionnalités suivies {#tracked-features}

La superposition Agent permet de suivre la couverture des produits suivants :

| Fonctionnalité           | Description                                                        |
|-------------------|--------------------------------------------------------------------|
| Version de l'Agent     | Vérifie si le Datadog Agent est installé et indique sa version         |
| GPU Monitoring    | Couverture de GPU Monitoring                                            |
| APM               | Application Performance Monitoring (traces collectées)              |
| CSPM              | Couverture de Cloud Security Misconfigurations                          |
| WP                | Couverture de Workload Protection                                       |
| Logs              | Statut de la collecte de Log Management                                   |
| CNM               | Couverture de Cloud Network Monitoring                                  |
| Process           | Surveillance des processus activée                                         |
| USM               | Couverture de l'Universal Service Monitoring                                  |
| CSM VM Hosts      | Couverture de Cloud Security Vulnerabilities sur les hosts                |
| CSM VM Containers | Couverture de Cloud Security Vulnerabilities sur les Containers           |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}