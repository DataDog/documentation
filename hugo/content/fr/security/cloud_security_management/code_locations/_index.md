---
description: Reliez les anomalies de configuration détectées par Cloud Security à
  l'infrastructure en tant que code (IaC) qui définit la ressource concernée afin
  de pouvoir corriger le problème à la source.
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: Documentation
  text: Mauvaises configurations de Cloud Security
- link: /source_code/
  tag: Documentation
  text: Configurez Source Code Integration
- link: /security/cloud_security_management/review_remediate/workflows/
  tag: Documentation
  text: Automatiser la remédiation avec Workflow Automation
products:
- icon: cloud-security-management
  name: Mauvaises configurations de Cloud Security
  url: /security/cloud_security_management/misconfigurations/
title: Emplacements du code
---
{{< product-availability >}}

## Présentation {#overview}

Une anomalie de configuration détectée par Cloud Security concerne d'abord une ressource cloud en service, telle qu'un bucket S3. La question suivante est généralement de savoir où ce bucket est défini dans votre base de code, afin de pouvoir corriger le problème à la source. L'emplacement du code répond à cette question en reliant l'anomalie détectée à l'infrastructure en tant que code (IaC) qui a créé la ressource, afin que la correction soit conservée au lieu d'être annulée lors de la prochaine application de votre IaC.

L'emplacement du code s'applique uniquement aux ressources définies dans l'IaC. Une ressource créée au moment de l'exécution (via l'interface de ligne de commande, la console cloud ou un SDK) n'a aucun code auquel être liée.

### Formats IaC pris en charge {#supported-iac-formats}

- Terraform

### Ce qu'affiche un emplacement de code {#what-a-code-location-shows}

Lorsque Datadog détermine l'emplacement du code associé à une anomalie détectée, le panneau latéral de celle-ci affiche le dépôt, le fichier et la ligne qui définissent la ressource, un lien vers ces lignes chez votre fournisseur de gestion de code source, ainsi que les responsables du code de ce fichier.

{{< img src="security/csm/code_location_misconfiguration.png" alt="Panneau latéral d'une anomalie de configuration détectée affichant le dépôt, le fichier et la ligne où la ressource est définie, ainsi que les responsables du code" style="width:100%;" >}}

## Prérequis {#prerequisites}

Pour voir les emplacements de code associés à vos anomalies de configuration détectées, vous avez besoin des éléments suivants :

- [Cloud Security Misconfigurations][1] activée pour les comptes cloud que vous souhaitez analyser, afin que les anomalies soient détectées.
- [Source Code Integration][2] connectée aux dépôts qui contiennent votre IaC. Datadog indexe les fichiers IaC pris en charge dans vos dépôts connectés pour déterminer où chaque ressource est définie.

Une fois les deux fonctionnalités configurées, Datadog détermine automatiquement les emplacements de code des ressources prises en charge. La couverture augmente à mesure que vous connectez davantage de dépôts qui gèrent votre infrastructure cloud.

## Améliorer la couverture des emplacements de code {#improve-code-location-coverage}

Datadog résout les emplacements de code de manière plus fiable lorsqu'il peut lire l'état maintenu par votre outil IaC. Les états associent chaque ressource de votre compte cloud au bloc de code qui la déclare, ce qui permet à Datadog d'établir une correspondance certaine. Sans cet état, Datadog déduit la correspondance à partir des noms et attributs des ressources et détermine les emplacements de code pour un nombre plus limité d'anomalies détectées.

### Fichiers d'état Terraform {#terraform-state-files}

Si vous stockez des états Terraform dans Amazon S3, activez [Agentless Scanning][9]. Agentless Scanning dispose déjà de l'accès en lecture nécessaire pour localiser les fichiers d'état dans vos compartiments S3, aucune configuration supplémentaire n'est donc requise. Datadog lit uniquement les champs nécessaires pour résoudre les emplacements de code à partir de chaque fichier d'état.

## Afficher l'emplacement du code pour un résultat {#view-the-code-location-for-a-finding}

1. Accédez à la page [Misconfigurations findings][3].
2. Sélectionnez un résultat pour ouvrir son panneau latéral.
3. Dans la section **Where (IAC)**, examinez le dépôt, le fichier et la ligne où la ressource est définie.
4. Cliquez sur le fichier pour ouvrir les lignes exactes chez votre fournisseur de gestion de code source, ou consultez la liste des responsables du code pour identifier l'équipe responsable du fichier.

## Filtrer les résultats par emplacement du code {#filter-findings-by-code-location}

Pour vous concentrer sur les résultats que Datadog peut associer au code source, recherchez `@code_location.filename:*` sur la page Misconfigurations findings. Cela renvoie toutes les mauvaises configurations pour lesquelles un emplacement de code est résolu, ce qui correspond concrètement à une vue de ce que vous pouvez corriger dans le code.

Vous pouvez affiner davantage les résultats. Par exemple :

- `@code_location.filename:*.tf` renvoie les résultats dont les emplacements de code se trouvent dans des fichiers Terraform.
- `@code_location.filename:*network*` renvoie les résultats définis dans vos modules réseau.

## Corriger dans le code source {#remediate-in-source-code}

Une fois que vous avez localisé le code qui définit une ressource mal configurée, vous pouvez la corriger de plusieurs manières :

- **Remédier avec l'IA** : cliquez sur **Remediate with AI** sur le résultat pour confier la correction à [Bits Code][7], ou pour copier une invite de correction dans l'agent de codage que vous utilisez déjà. Voir [Remédier avec l'IA][8].
- **Acheminer vers la bonne équipe** : utilisez les propriétaires du code indiqués sur le résultat pour confier la correction à l'équipe responsable du fichier, ou pour [créer un ticket][4] dans votre outil de gestion de tickets.
- **Automatiser la remédiation** : utilisez [Workflow Automation][5] pour créer des flux de remédiation automatisés, avec ou sans approbation humaine.

Si une mauvaise configuration ne s'applique pas à votre environnement ou constitue un risque accepté, vous pouvez [la masquer][6] à la place.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/cloud_security_management/misconfigurations/
[2]: /fr/source_code/
[3]: https://app.datadoghq.com/security/csm/misconfigurations-and-attack-paths
[4]: /fr/security/ticketing_integrations/
[5]: /fr/security/cloud_security_management/review_remediate/workflows/
[6]: /fr/security/cloud_security_management/review_remediate/mute_issues/
[7]: /fr/bits_ai/bits_code/
[8]: /fr/security/cloud_security_management/review_remediate/remediate_with_ai/
[9]: /fr/security/cloud_security_management/setup/agentless_scanning/