---
description: Enregistrez des titres d'avis, des messages et des composants impactés
  réutilisables pour publier plus rapidement des avis sur la page de statut.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentation
  text: Datadog Status Pages
title: Modèles d'avis
---
Les modèles vous permettent d'enregistrer du texte préconfiguré pour les avis de dégradation et les fenêtres de maintenance que vous publiez de manière répétée, comme une activité de maintenance récurrente ou un type connu d'interruption de service. Lorsque vous publiez un avis, sélectionnez un modèle pour préremplir le titre de l'avis, les messages par statut et les composants affectés au lieu de les saisir à chaque fois.

## Créer un modèle {#create-a-template}

1. Depuis votre page de statut, cliquez sur **Paramètres** et sélectionnez l'onglet **Modèles**.
1. Dans la section **Modèles de dégradation** ou **Modèles de maintenance**, cliquez sur **Ajouter un modèle**.
1. Fournissez les détails suivants :

   | Champ | Description |
   | ---- | ---- |
   | **Nom du modèle** | Nom interne utilisé pour identifier le modèle lors de sa sélection. Non affiché sur la page de statut publiée. |
   | **Titre de l'avis** | Titre par défaut prérempli lorsque le modèle est utilisé. |
   | **Messages** | Un message pour chaque statut d'avis. Les modèles de dégradation prennent en charge **En cours d'investigation**, **Identifié**, **En cours de surveillance** et **Résolu**. Les modèles de maintenance prennent en charge **Planifié**, **En cours** et **Terminé**. |
   | **Composants** | Composants à présélectionner lors de l'utilisation du modèle. Pour les modèles de dégradation, vous pouvez également définir un statut initial pour chaque composant. |

1. Cliquez sur **Save**.

{{< img src="incident_response/status_pages/create_degradation_template.png" alt="Créez un modèle de dégradation avec un titre, des messages par statut utilisant des variables de modèle et des composants impactés" style="width:100%;" >}}

## Insérer des variables de modèle {#insert-template-variables}

Insérez une variable dans un message de modèle pour que Datadog la résolve lorsque le modèle est appliqué à un avis. Selon la variable, Datadog remplit la valeur automatiquement ou invite l'éditeur à en fournir une. Le panneau **Variables de message** à côté des champs de message répertorie les variables disponibles :

| Variable | Description |
| ---- | ---- |
| `{{date}}` | Prompts the publisher to select a date and time when the template is applied. |
| `{{components_impacted}}` | Remplit automatiquement la liste des composants sélectionnés sur l'avis. |

Pour insérer une variable, tapez `{{` dans un champ de message et sélectionnez une variable dans la liste, ou cliquez sur une variable dans le panneau **Variables de message** pour l'insérer au niveau du curseur.

## Appliquer un modèle à un avis {#apply-a-template-to-a-notice}

Depuis la fenêtre modale **Publier un avis**, sélectionnez un modèle dans le menu déroulant **Modèle** pour préremplir l'avis avec son titre, ses messages et ses composants.

L'application d'un modèle préremplit les champs de l'avis, qui restent modifiables. Pour annuler vos modifications et restaurer le contenu original du modèle, cliquez sur **Réinitialiser les valeurs**.

{{< img src="incident_response/status_pages/apply_template_to_notice.png" alt="Fenêtre modale Publier un avis avec un modèle appliqué, préremplissant le titre de l'avis, le message et les composants impactés" style="width:60%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}