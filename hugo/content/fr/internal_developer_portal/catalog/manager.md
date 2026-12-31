---
description: Examinez les propriétaires de service et les emplacements de code recommandés
  pour maintenir votre Catalog complet et à jour.
further_reading:
- link: /internal_developer_portal/catalog/set_up/
  tag: Documentation
  text: Configurer le Catalogue
- link: /internal_developer_portal/catalog/set_up/ownership/
  tag: Documentation
  text: Définir les responsables des entités du Catalog
title: Catalog Manager
---
{{< callout url="https://www.datadoghq.com/product-preview/catalog-manager-preview/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Catalog Manager est en préversion. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

Catalog Manager réduit le travail manuel nécessaire pour maintenir votre Catalog complet et à jour en détectant les emplacements de code et en recommandant des propriétaires de service. En un clic, vous pouvez renseigner les métadonnées manquantes au lieu de modifier manuellement les définitions d'entité.

Des responsables clairement identifiés et des emplacements de code précis aident vos équipes à :

- **Identifier et résoudre les problèmes** : passez d'un problème en production au code qui en est à l'origine.
- **Répondre plus rapidement aux incidents** : acheminez les alertes et les incidents vers l'équipe responsable du service concerné.
- **Clarifier les responsabilités** : attribuez à chaque service une équipe responsable de son bon fonctionnement et du respect des normes.

{{< img src="/internal_developer_portal/manager/catalog-manager.png" alt="La page Catalog Manager dans Datadog." style="width:60%;">}}

## Prérequis {#prerequisites}

- L'intégration du code source [GitHub][1] ou [GitLab][2], configurée avec les autorisations de lecture activées.
- [Datadog Teams][3] configurées pour votre organisation, afin que les recommandations puissent être associées aux équipes existantes.

## Examiner les recommandations {#review-recommendations}

1. Dans Datadog, accédez à {{< ui >}}IDP{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > [{{< ui >}}Catalog Manager{{< /ui >}}][4].
1. (Facultatif) Changez l'affichage de la liste pour voir les recommandations pertinentes pour vos équipes Datadog :
   - Entités dont votre équipe est déjà responsable
   - Entités que Datadog recommande de confier à votre équipe
1. Choisissez une action :
   - {{< ui >}}Accept{{< /ui >}} : enregistrez la valeur dans l'entité du Catalog.
   - {{< ui >}}Dismiss{{< /ui >}} : rejetez une recommandation incorrecte.

Les recommandations apparaissent également dans le tableau du Catalog et dans le panneau latéral de chaque service.

### Mettre à jour les entités gérées sous forme de code {#update-entities-managed-as-code}

Accepter une recommandation enregistre la valeur dans le Catalog. Si vous gérez l'entité avec un fichier YAML, Datadog ouvre également automatiquement une pull request pour ajouter la valeur à ce fichier. Fusionnez la pull request pour éviter que des synchronisations ultérieures n'écrasent la valeur acceptée.

Pour ouvrir automatiquement des pull requests, Datadog a besoin de :
  - L'[intégration GitHub][1] configurée pour votre organisation
  - Un compte GitHub connecté à Datadog pour l'utilisateur effectuant la modification
  - Un accès en écriture pour cet utilisateur au dépôt qui contient le fichier YAML

Vous pouvez désactiver les pull requests automatiques dans les [paramètres][5]. Si vous le faites, mettez à jour le fichier YAML manuellement après avoir accepté une recommandation.

## Fonctionnement des recommandations {#how-recommendations-work}

### Recommandations concernant les propriétaires de service {#service-owner-recommendations}

Datadog utilise les signaux suivants pour recommander un propriétaire de service :

| Signal | Description |
|---|---|
| **CODEOWNERS GitHub** | Le code du service se trouve dans un chemin que votre fichier GitHub `CODEOWNERS` attribue à cette équipe. |
| **CODEOWNERS GitLab** | Le code du service se trouve dans un chemin que votre fichier GitLab `CODEOWNERS` attribue à cette équipe. |
| **Routage des notifications de moniteur** | Les notifications des moniteurs du service sont acheminées vers cette équipe d'astreinte. |
| **Tags de moniteur** | Les moniteurs du service ont un tag `team` pour cette équipe. |

### Recommandations d'emplacement du code {#code-location-recommendations}

Datadog utilise les signaux suivants pour trouver où réside le code d'un service. Chaque recommandation indique les signaux sur lesquels elle repose :

| Signal | Description |
|---|---|
| **Lien manuel** | Le service a été lié manuellement à ce dépôt dans les [paramètres de Source Code Integration][6]. |
| **Signalé par le SDK APM** | Le SDK APM du service [signale ce dépôt][7]. |
| **Correspondance de commit** | Les spans APM du service incluent un ID de commit provenant de ce dépôt (par exemple, dans le tag `version`). |
| **Correspondance d'image de conteneur** | Le service exécute une image de conteneur que la CI a générée à partir de ce dépôt. |
| **Point d'entrée du service** | Datadog a trouvé le fichier dans le dépôt où le service est initialisé. |
| **Correspondance de nom** | Le nom du dépôt est similaire au nom du service. Examinez avant d'accepter. |

La plupart des signaux détectent uniquement le dépôt. **Le point d'entrée du service** peut également détecter le chemin d'accès au fichier.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/github/configuration
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: /fr/account_management/teams/
[4]: https://app.datadoghq.com/software?selectedComponent=suggestionsTable
[5]: https://app.datadoghq.com/software/settings/code-sync
[6]: https://app.datadoghq.com/source-code/setup/apm
[7]: /fr/source_code/service-mapping/