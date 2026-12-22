---
description: Utilisez la superposition Security dans Cloudcraft pour identifier les
  expositions de sécurité, les erreurs de configuration et les vulnérabilités de votre
  architecture.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentation
  text: Superposition d'infrastructure
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentation
  text: Superposition Agent
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentation
  text: Superposition de Cloud Cost Management
- link: /security/
  tag: Documentation
  text: Cloud Security
title: Security
---
## Présentation {#overview}

<div class="alert alert-info">La superposition Security n'est pas disponible pour les comptes vSphere.</div>

La superposition Security met en évidence les expositions de sécurité potentielles dans votre architecture, en regroupant les ressources par région, VPC et groupe de sécurité. Elle affiche les résultats de sécurité détectés par Cloud Security, vous aidant à :

- Identifier les problèmes de sécurité directement dans les diagrammes d'infrastructure
- Analyser les résultats dans leur contexte, afin de pouvoir prioriser la remédiation :
  - Mauvaises configurations
  - Risques liés aux identités
  - Données sensibles (compartiments S3 uniquement)
- Évaluer votre posture de sécurité avant de déployer des applications

Cette vue est idéale pour cartographier les surfaces d'attaque lors de tests d'intrusion ou d'audits de sécurité. Pour garder le diagramme lisible, les composants tels que les volumes EBS et les passerelles NAT sont exclus. 

## Examiner les erreurs de configuration et les risques liés aux identités {#investigate-misconfigurations-and-identity-risks}

Par défaut, la superposition Security affiche les erreurs de configuration ou les risques liés aux identités de gravité Critical, High et Medium, que vous pouvez filtrer dans la légende en bas à droite du diagramme. Utilisez les boutons {{< ui >}}Misconfigurations{{< /ui >}}, {{< ui >}}Vulnerabilities{{< /ui >}}, {{< ui >}}Identity Risks{{< /ui >}} et {{< ui >}}Sensitive Data{{< /ui >}} en haut du diagramme pour basculer entre les types de résultats.

Vous pouvez cliquer sur n'importe quelle ressource présentant des résultats pour ouvrir un mini-panneau, puis cliquer sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral avec plus de détails, permettant une investigation plus approfondie sans quitter le diagramme. Cliquez sur {{< ui >}}Investigate{{< /ui >}} pour obtenir plus de contexte sur le résultat et savoir comment y remédier.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_misconfigurations_4.png" alt="Superposition Security dans Cloudcraft avec Misconfigurations sélectionné et le panneau latéral d'une ressource ouvert, mettant en évidence le bouton de la superposition Security et le bouton Investigate" style="width:100%;" >}}

## Examiner les données sensibles {#investigate-sensitive-data}

**Remarque** : la visualisation des données sensibles est disponible uniquement pour les comptes AWS.

Vous pouvez afficher les correspondances de données sensibles pour vos compartiments S3. Cliquez sur un compartiment contenant des correspondances pour ouvrir un mini-panneau indiquant son nombre de correspondances, puis cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral qui répertorie les fichiers du compartiment contenant des correspondances de données sensibles. Survolez un nom de fichier et cliquez sur son bouton {{< ui >}}Inspect in AWS{{< /ui >}}.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_sensitive_data_4.png" alt="Superposition Security dans Cloudcraft avec Sensitive Data sélectionné et le panneau latéral d'un compartiment S3 ouvert, mettant en évidence l'onglet Sensitive Data et le bouton Inspect in AWS." style="width:100%;" >}}

## Étudier les vulnérabilités {#investigate-vulnerabilities}

Affichez les correspondances de vulnérabilités de sécurité associées à vos instances EC2. Cliquez sur une instance présentant une vulnérabilité correspondante pour ouvrir un mini-panneau indiquant le nombre de vulnérabilités par niveau de gravité, puis cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral contenant des données détaillées sur les vulnérabilités, notamment leur gravité, les paquets affectés et leur statut d'exploitation. Pour une analyse plus approfondie, cliquez sur {{< ui >}}Investigate{{< /ui >}} afin d'obtenir plus de contexte sur la vulnérabilité et d'apprendre comment y remédier.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_vuln_4.png" alt="Superposition Security dans Cloudcraft, avec Vulnerabilities sélectionné et le panneau latéral d'une instance EC2 ouvert, mettant en évidence les boutons Vulnerabilities et Investigate." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}