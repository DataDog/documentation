---
aliases:
- /fr/bits_ai/bits_ai_sre/remediate_issues/
- /fr/bits_ai/bits_investigation/remediate_issues/
- /fr/bits_ai/bits_ai_sre/take_action/
- /fr/bits_ai/bits_investigation/take_action/
description: Découvrez comment Bits fournit des étapes de remédiation exploitables
  pour les enquêtes sur les causes profondes.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Trouver et corriger les problèmes de production de manière autonome avec Bits
    AI
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Corriger automatiquement les problèmes d'infrastructure avec Bits Autonomous
    Operations
site_support_id: bits_remediation
title: Bits Remediation
---
## Présentation de Bits Remediation {#overview-of-bits-remediation}

Bits Remediation aide les ingénieurs d'astreinte, les SRE et les équipes plateforme à agir sur la cause première trouvée par [Bits Investigation][1]. À partir d'une investigation, Bits peut générer des corrections de code, exécuter des actions de triage et agir sur votre infrastructure. Les administrateurs régissent les actions que Bits peut entreprendre et qui doit les approuver. Une fois que vous avez approuvé et appliqué les modifications, Bits vérifie que le problème est résolu.

Par exemple, Bits pourrait attribuer la hausse des taux d'erreur à un déploiement Kubernetes défectueux. Depuis l'investigation, vous pouvez utiliser Bits pour ouvrir un incident, annuler le déploiement et générer une pull request qui corrige l'erreur sous-jacente. Ensuite, Bits peut vérifier que les taux d'erreur sont revenus à la normale.

Cette image montre un plan de remédiation Bits Investigation avec les prochaines étapes suggérées :

{{< img src="bits_ai/bits_remediation/remediation_plan.png" alt="Un plan de remédiation Bits Investigation avec cinq prochaines étapes suggérées : déclarer un incident, mettre à jour un déploiement Kubernetes, créer un ticket Jira, corriger le code et vérifier la résolution, qui est marquée comme terminée. En dessous, le statut du problème indique Resolved après le retour du moniteur à OK." style="width:100%;" >}}

## Corrections de code automatiques {#automatic-code-fixes}

Bits s'intègre à [Bits Code][2] pour générer des corrections de code dans le cadre du plan de remédiation pour une investigation. Bits Code se connecte à votre fournisseur de code source pour créer, mettre à jour et itérer sur des pull requests prêtes pour la production, basées sur les problèmes existants détectés par Datadog. Cela vous permet de résoudre les problèmes dont la cause première est liée au code directement depuis une investigation.

### Activer les corrections de code automatiques {#enable-automatic-code-fixes}

Pour activer les corrections de code :

1. [Configurer Bits Code][3].
1. (Facultatif) Pour que Bits ouvre des pull requests pour vous, activez [auto-push][4]. Par défaut, vous créez la pull request à partir du correctif suggéré.

   Une fois que Bits a déterminé que la cause première d'un problème est liée au code, Bits génère automatiquement une correction de code suggérée.

### Désactiver les corrections de code automatiques {#disable-automatic-code-fixes}

Par défaut, lorsque Bits Code est configuré, Bits génère automatiquement des corrections de code pour les investigations dont les causes premières sont liées au code.

Pour générer manuellement des corrections de code à la place :
* Désactivez la génération automatique de corrections de code dans [{{< ui >}}Settings{{< /ui >}}][5].

### Examiner et approuver les corrections de code {#review-and-approve-code-fixes}

Pour examiner et approuver les corrections de code issues d'une investigation :

1. Accédez à {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} et ouvrez l'investigation cible.
1. Dans l'investigation, sous {{< ui >}}Next Steps{{< /ui >}}, examinez la correction de code suggérée :
   {{< img src="bits_ai/bits_remediation/code_fix.png" alt="Une correction de code suggérée dans Next Steps, avec un résumé des modifications, un diff de login_controller.rb et des boutons pour créer une pull request ou afficher la session dans Bits Code" style="width:100%;" >}}
1. (Facultatif) Discutez avec Bits pendant la session de code pour mettre à jour la correction de code suggérée.
1. Si [auto-push][4] est désactivé, créez la pull request à partir du correctif suggéré.
1. Examinez et fusionnez la pull request lorsque vous êtes prêt.

## Actions de triage {#triage-actions}

Pendant une investigation, Bits extrait le contexte pertinent de l'investigation et de vos intégrations pour préremplir les messages Slack, les descriptions d'incidents et les métadonnées des tickets. Cela réduit l'effort manuel, aide à garantir la cohérence et accélère le temps de réponse.

### Actions de triage prises en charge {#supported-triage-actions}

Les actions de triage prises en charge incluent :

- Envoi de messages Slack
- Création d'incidents dans Datadog et PagerDuty
- Appel d'ingénieurs via Datadog On-Call
- Création d'éléments de travail dans Datadog Work Management
- Ouverture de tickets Jira

### Exécuter des actions de triage {#run-triage-actions}

Pour exécuter des actions de triage à partir d'une investigation :
1. Accédez à {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} et ouvrez l'investigation cible.
1. Dans l'investigation, sous {{< ui >}}Next Steps{{< /ui >}}, examinez et exécutez l'action de triage.

## Actions d'infrastructure {#infrastructure-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/" >}}
  La remédiation autonome et les actions AWS sont en préversion. Cliquez sur <strong>Request Access</strong> pour rejoindre le programme de version préliminaire.
{{< /callout >}}

Pendant une investigation, Bits peut recommander des actions de remédiation sur votre infrastructure, comme revenir sur un déploiement Kubernetes, redémarrer une instance EC2 ou invoquer une fonction AWS Lambda. Une action d'infrastructure peut résoudre une cause première liée à l'infrastructure ou réduire l'impact d'un problème pendant que vous travaillez sur une solution à plus long terme. Pour plus d'informations sur les actions disponibles, consultez l'[Action Catalog][6].

### Modes de remédiation {#remediation-modes}

Bits prend en charge les modes suivants pour les actions d'infrastructure :

- **Recommandations manuelles** : Depuis la section {{< ui >}}Next Steps{{< /ui >}} d'une investigation, copiez la commande suggérée (par exemple, une commande `kubectl patch`) et exécutez-la dans votre propre CLI.
- **Actions en un clic** : Depuis la section {{< ui >}}Next Steps{{< /ui >}} d'une investigation, cliquez sur {{< ui >}}Approve{{< /ui >}} pour laisser Bits exécuter l'action de remédiation suggérée directement depuis le contexte de l'investigation. Vous pouvez également configurer des notifications Slack pour approuver l'action de remédiation depuis Slack. Les actions en un clic sont disponibles pour les infrastructures Kubernetes et AWS (préversion). Bits ne peut exécuter une action d'infrastructure que lorsqu'une [barrière de sécurité][9] couvre l'action et la ressource qu'elle cible. Pour savoir comment activer les actions d'infrastructure en un clic, consultez [Infrastructure Actions][7].

  {{< img src="bits_ai/bits_remediation/kubernetes_action_approve.png" alt="Une étape de remédiation Kubernetes suggérée qui applique un correctif au même déploiement sur quatre clusters de production, avec un bouton Approve pour chaque correctif" style="width:100%;" >}}

- **Remédiation autonome (préversion)** : Lorsqu'une {{< ui >}}Allow{{< /ui >}} [barrière de sécurité][9] couvre une action et la ressource qu'elle cible, Bits exécute l'action de lui-même, sans attendre l'approbation humaine. Si la barrière de sécurité a un canal Slack configuré, Bits y publie une notification chaque fois qu'il exécute une action sans approbation. Chaque action autonome est également enregistrée dans [Action History][8].

## Valider que les problèmes sont résolus {#validate-that-issues-are-resolved}

Bits peut vérifier si une action de remédiation a été appliquée avec succès et si le problème initial a été résolu :

{{< img src="bits_ai/bits_remediation/verify_resolution.png" alt="Une étape Verify resolution terminée, avec un statut de problème Resolved, indiquant que le moniteur est revenu à OK et affichant un graphique montrant que le taux d'erreur est revenu à son niveau de référence" style="width:100%;" >}}

Pour vérifier que les problèmes sont résolus :
* Dans l'investigation cible, cliquez sur {{< ui >}}Verify Resolution{{< /ui >}}.

Si vous vérifiez juste après l'exécution d'une action, le statut peut afficher **Not resolved yet** tant que les erreurs antérieures à la correction figurent encore dans cette fenêtre. Attendez que le moniteur associé se rétablisse, puis cliquez sur {{< ui >}}Check Again{{< /ui >}}.

## Examiner l'historique des actions {#review-action-history}

[{{< ui >}}Action History{{< /ui >}}][8] dans Bits Settings consigne, à des fins d'audit, toutes les actions effectuées par Bits, y compris les actions de triage et les actions d'infrastructure. Filtrez la liste par action, intégration ou investigation, et cliquez sur une action pour voir :

- **Détails de l'exécution** : Le statut, l'heure de début et de fin, la durée et la connexion utilisée.
- **Périmètre et politique** : La barrière de sécurité qui couvrait l'action et la personne qui l'a initiée.
- **Investigation initiale** : La cause première et l'impact à l'origine de l'action, avec un lien vers l'investigation.

[1]: /fr/bits_ai/bits_investigation/
[2]: /fr/bits_ai/bits_code/
[3]: /fr/bits_ai/bits_code/setup/
[4]: /fr/bits_ai/bits_code/setup/#enable-auto-push
[5]: https://app.datadoghq.com/bits/settings/integrations
[6]: /fr/actions/actions_catalog/
[7]: /fr/bits_ai/bits_remediation/infrastructure_actions/
[8]: https://app.datadoghq.com/bits/settings/action-history
[9]: /fr/bits_ai/bits_remediation/guardrails/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}