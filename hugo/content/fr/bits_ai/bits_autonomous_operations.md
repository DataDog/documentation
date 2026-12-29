---
description: Confiez à Bits les tâches opérationnelles continues afin qu'il puisse
  détecter les problèmes, enquêter sur eux et y remédier dans une seule boucle opérationnelle.
further_reading:
- link: /bits_ai/
  tag: Documentation
  text: Présentation de Bits AI
- link: /bits_ai/bits_detection/
  tag: Documentation
  text: Bits Detection
- link: /bits_ai/bits_investigation/
  tag: Documentation
  text: Bits Investigation
- link: /bits_ai/bits_remediation/
  tag: Documentation
  text: Bits Remediation
title: Bits Autonomous Operations
---
## Présentation {#overview}

Avec Bits Autonomous Operations, Bits rejoint votre équipe en tant que premier intervenant pour les alertes de production : Bits trie les alertes, enquête sur les problèmes nécessitant une attention particulière et propose les prochaines étapes. Lorsqu'une action de remédiation est approuvée, Bits l'exécute et vérifie si le problème est résolu, réduisant ainsi le temps entre l'alerte et la résolution tout en maintenant vos systèmes en bonne santé.

Bits Autonomous Operations connecte [Bits Detection][1], [Bits Investigation][2] et [Bits Remediation][3]. Il peut gérer les problèmes d'application, tels que l'augmentation des taux d'erreur ou de la latence sur un endpoint, ainsi que les problèmes d'infrastructure sur les hôtes, les conteneurs et les fonctions Serverless.

Vous pouvez travailler avec Bits Autonomous Operations dans Datadog, dans Slack ou via le [Datadog MCP Server][4]. 

## Workflow de Bits Autonomous Operations {#autonomous-ops-workflow}

Le diagramme suivant montre comment Bits Autonomous Operations gère une alerte de production, du triage et de l'enquête jusqu'à l'examen humain de la correction proposée :

{{< img src="bits_ai/autonomous_ops_workflow.svg" alt="Bits trie les alertes de production, enquête sur les problèmes nécessitant une attention particulière et recommande les prochaines étapes. Un humain peut approuver une action que Bits doit exécuter dans le respect des garde-fous, ou bien la différer ou la refuser." style="width:100%;" >}}

Lors de la phase de triage, Bits évalue chaque alerte de production et lui attribue l'un des résultats suivants, qui déterminent la prochaine action de Bits :

- **Combine** : Rattacher l'alerte à une exécution existante.
- **Dismiss** : Aucune action n'est nécessaire.
- **Investigate** : Trouver la cause probable et les éléments de preuve à l'appui, puis recommander les prochaines étapes.
- **Inconclusive** : Demander une intervention humaine.
- **Watch** : Réévaluer à mesure que les conditions changent.

Lors de la phase d'enquête, Bits utilise [Bits Investigation][2] pour formuler des hypothèses sur la cause probable et les tester à l'aide de votre télémétrie, notamment les métriques, les traces, les logs et les modifications récentes. Bits rapporte ensuite une conclusion avec la cause première, l'impact et les preuves à l'appui. Enfin, Bits recommande les prochaines étapes, telles qu'une correction de code ou une action sur l'infrastructure.

Lors de la phase de remédiation, Bits gère une correction proposée en fonction de votre mode de remédiation et de vos garde-fous. Le diagramme montre une remédiation examinée par un humain où Bits exécute une action prise en charge dans le cadre de ses garde-fous configurés uniquement après que vous avez approuvé l'action. Pour plus d'informations sur les différents modes de remédiation pris en charge par Bits, consultez [Remediation modes](/bits_ai/bits_remediation/#remediation-modes).

## Prérequis {#prerequisites}

- [Créez des moniteurs][7] qui vous alertent lorsque vos systèmes pourraient être défaillants.
- (Facultatif) [Activez les corrections de code automatiques][16] pour permettre à Bits de créer des pull requests pour les corrections de code.
- (Facultatif) Pour permettre à Bits d'effectuer des actions sur l'infrastructure après que vous les avez approuvées :
  1. Configurez le type d'action que vous souhaitez que Bits effectue :
     - Pour Kubernetes, consultez [Actions Kubernetes][20].
     - Pour Amazon EC2, Amazon ECS et AWS Lambda, consultez [Actions AWS][21].
  1. [Créez un ou plusieurs garde-fous][18] pour autoriser Bits à agir.
- (Recommandé) Installez l'[intégration Slack][19] et ajoutez Bits au canal opérationnel de votre équipe.

## Périmètres {#scopes}

{{< callout url="#" btn_hidden="true" header="faux" >}}
Certaines options de périmètre sont en Preview et pourraient ne pas être disponibles dans votre organisation. Contactez votre responsable de compte pour y accéder.
{{< /callout >}}

Vous activez Bits Autonomous Operations en créant un ou plusieurs _périmètres_. Chaque périmètre définit les zones où Bits détecte, trie et étudie les problèmes de santé et de performance.

### Prérequis {#requirements}

La création et la gestion des périmètres nécessitent les autorisations suivantes :

- Bits Investigations Read
- Bits Investigations Write
- Monitors Write

Pour plus d'informations sur les autorisations disponibles dans Datadog, consultez [Datadog Role Permissions][9].

### Créer un périmètre {#create-a-scope}

Ces étapes décrivent comment créer un périmètre dans Datadog. Vous pouvez également demander à Bits de créer un périmètre depuis [Bits Chat][6], Slack ou le [Datadog MCP Server][4].

Pour créer un périmètre :

1. Accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}}][24] et cliquez sur {{< ui >}}Create scope{{< /ui >}}.
1. Sélectionnez le type de périmètre et remplissez ses champs :

   | Type de périmètre | Comment configurer |
   |---|---|
   | {{< ui >}}Watch&nbsp;parts&nbsp;of&nbsp;my&nbsp;system{{< /ui >}} | <ol><li>Saisissez les tags des ressources que vous souhaitez que Bits surveille.</li><li>Décochez les types de ressources que vous souhaitez que Bits ignore.<div class="alert alert-info">Les types de ressources Hosts et Serverless sont en version Preview.</div></li><li>(Facultatif) Pour désactiver les investigations automatiques, décochez {{< ui >}}Investigate{{< /ui >}}.</li><li>(Facultatif) (Preview) Pour permettre à Bits de créer et de gérer des moniteurs pour vos services, activez {{< ui >}}Enable Bits Managed Monitors for services{{< /ui >}}.</li></ol> |
   | {{< ui >}}Watch&nbsp;monitor&nbsp;alerts{{< /ui >}} | Saisissez un tag ou une requête pour les moniteurs que vous souhaitez que Bits surveille. |
   | {{< ui >}}Watch&nbsp;a&nbsp;Slack&nbsp;channel{{< /ui >}} | Sélectionnez le canal Slack que Bits doit rejoindre. Facultativement, excluez des moniteurs par tag. |

1. Décrivez en langage naturel quelles alertes sont les plus importantes pour votre équipe. Vous pouvez également ajouter des étapes de runbook spécifiques que Bits doit suivre.
1. Configurez Bits pour qu'il publie dans un ou plusieurs canaux Slack lorsque Bits démarre une exécution dans ce périmètre.
1. Cliquez sur {{< ui >}}Create Scope{{< /ui >}}.

   Une fois que vous avez créé un périmètre, Bits surveille les moniteurs ou le canal Slack inclus dans ce périmètre afin de détecter les problèmes. Bits effectue le triage des problèmes et les examine, puis crée un plan de remédiation. Bits peut appliquer le plan de remédiation dans le respect des [garde-fous][18] que vous avez définis.

Pour savoir comment ajouter un quota pour l'utilisation des crédits IA à vos périmètres, consultez la section [Gérer l'utilisation des crédits](#manage-credit-usage).

### Afficher et gérer les périmètres {#view-and-manage-scopes}

Pour afficher vos périmètres, accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][24]. Pour chaque périmètre, la liste indique son statut, ce qu'il couvre, sa dernière exécution et le nombre d'exécutions dont Bits dispose pour celui-ci. À partir de la liste, vous pouvez rechercher, filtrer et épingler des périmètres, et ouvrir un périmètre pour examiner ses exécutions récentes.

La page de chaque périmètre répertorie les exécutions récentes dans le périmètre, avec le verdict de triage ou les étapes de remédiation pour chaque exécution. Elle affiche également la configuration du périmètre. Pour modifier les paramètres d'un périmètre, cliquez sur {{< ui >}}Edit scope{{< /ui >}}.

<div class="alert alert-info">Une fois que vous avez créé un périmètre, vous ne pouvez pas modifier son type. Par exemple, si vous créez un périmètre qui surveille les alertes de moniteur, vous ne pouvez pas modifier ce périmètre pour surveiller des parties de votre système à la place. Pour couvrir d'autres services, moniteurs ou canaux Slack, créez des périmètres supplémentaires.</div>

## Gérer l'utilisation des crédits {#manage-credit-usage}

Les exécutions de Bits Autonomous Operations consomment des [crédits IA][22].

Pour contrôler le nombre de crédits IA que vos périmètres peuvent utiliser, définissez des quotas dans [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Credit Usage{{< /ui >}}][23].

Vous pouvez définir :

- Un quota par défaut qui s'applique à chaque périmètre
- Un quota pour un périmètre individuel
- Un quota total pour toutes les exécutions d'Autonomous Ops

<a id="review-bits-activity"></a>

## Examiner les exécutions {#review-runs}

La vue Autonomous Ops {{< ui >}}Runs{{< /ui >}} affiche les exécutions sur l'ensemble de vos périmètres.

Pour examiner les exécutions :

1. Accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][25]. Vous pouvez également ouvrir un périmètre depuis la vue {{< ui >}}Scopes{{< /ui >}} pour examiner ses exécutions.
1. Recherchez l'exécution que vous souhaitez examiner. Pour réduire la liste, modifiez la requête de recherche, cliquez sur {{< ui >}}Filters{{< /ui >}} ou modifiez la plage horaire.
1. Cliquez sur l'exécution pour ouvrir ses détails. Examinez la décision de triage, les hypothèses testées par Bits et la conclusion, qui inclut la cause première et l'impact.
1. Sous {{< ui >}}Remediation{{< /ui >}}, examinez les prochaines étapes suggérées par Bits. Pour chaque étape, approuvez l'action ou suivez les étapes fournies pour résoudre le problème vous-même.
1. Une fois les correctifs appliqués, cliquez sur l'{{< ui >}}Verify resolution{{< /ui >}}étape suivante . Bits vérifie si le problème est résolu. Pour plus d'informations, consultez [Vérifier que les problèmes sont résolus][12].
1. (Recommandé) Utilisez les boutons pouce levé ou pouce baissé sur la conclusion et les étapes suivantes pour donner votre avis à Bits sur l'enquête.

## Bonnes pratiques d'adoption {#adoption-best-practices}

- **Commencez par un périmètre ciblé.** Choisissez les services d'une équipe, un ensemble de moniteurs de production ou un canal opérationnel avec une responsabilité claire. Évitez de mélanger des services et des procédures de réponse sans rapport lors du déploiement initial.
- **Fournissez un contexte opérationnel.** Décrivez les workflows clients importants, les vérifications à effectuer lorsqu'une alerte se déclenche et les runbooks à suivre. Mettez à jour les consignes du périmètre lorsque les enquêtes manquent de contexte ou se concentrent sur les mauvais problèmes.
- **Examinez les résultats avant d'étendre la couverture.** Vérifiez si Bits donne la priorité aux problèmes significatifs, étaye ses conclusions avec des preuves et propose des correctifs appropriés. Utilisez les retours pour affiner les consignes et examinez l'utilisation des crédits avant d'ajouter des périmètres.

Par exemple, ajoutez aux consignes du périmètre les instructions suivantes :

> Donnez la priorité aux erreurs de production affectant le paiement. Vérifiez les déploiements récents et les dépendances en amont. Suivez le runbook de l'incident de paiement et incluez les services affectés ainsi que l'impact sur les clients dans la conclusion de l'enquête.

## Foire aux questions {#frequently-asked-questions}

### Les notifications d'alerte existantes sont-elles maintenues {#do-existing-alert-notifications-continue}

Oui. Bits effectue le triage des alertes parallèlement à vos notifications existantes. Conservez les procédures de notification et de réponse de votre équipe pendant que vous évaluez Autonomous Ops. Si votre équipe travaille dans Slack, consultez [Set up Bits in Slack][26].

### Les enquêtes peuvent-elles se dérouler sans mesures de remédiation {#can-investigations-run-without-remediation-actions}

Oui. Vous pouvez utiliser les enquêtes et les recommandations sans activer les actions d'infrastructure en un clic. Configurez ces actions lorsque votre équipe est prête. Consultez [Infrastructure Actions][27] pour connaître les exigences.

### Qu'est-ce qui contrôle les actions que Bits peut exécuter {#what-controls-which-actions-bits-can-run}

[Guardrails][18] définissent les actions d'infrastructure que Bits peut exécuter, les ressources auxquelles elles s'appliquent et qui peut les approuver. Une règle de protection (guardrail) doit couvrir à la fois l'action et sa ressource cible. Une règle de protection {{< ui >}}Ask{{< /ui >}} nécessite l'approbation d'un approbateur désigné avant que Bits n'exécute une action. Les conseils de périmètre n'accordent pas cette autorisation.

### En quoi cela diffère-t-il des enquêtes automatiques sur des moniteurs individuels {#how-does-this-differ-from-automatic-investigations-on-individual-monitors}

[Les périmètres](#scopes) vous permettent de gérer le travail automatisé sur des ressources, des requêtes de moniteur ou des canaux Slack, avec des consignes communes au périmètre. Définissez la couverture autour des responsabilités opérationnelles de votre équipe. Pour gérer les moniteurs inscrits individuellement aux enquêtes automatiques en dehors d'Autonomous Ops, utilisez [Legacy Monitor Investigations][28] dans les paramètres de Bits AI.

### Que se passe-t-il lorsqu'un périmètre atteint sa limite de crédit {#what-happens-when-a-scope-reaches-its-credit-limit}

Le périmètre termine le travail déjà en cours et suspend les nouvelles exécutions jusqu'à ce que la limite applicable soit augmentée ou que le cycle de facturation suivant commence. Pour obtenir des instructions sur la gestion des quotas, consultez [Gérer l'utilisation des crédits](#manage-credit-usage).

### Que faire si Bits ignore une alerte importante ou recommande une action inappropriée {#what-if-bits-dismisses-an-important-alert-or-recommends-an-inappropriate-action}

Examinez l'alerte et la télémétrie pertinente en suivant les procédures de réponse de votre équipe, et complétez les consignes du périmètre avec les éléments de contexte manquants. Pour les investigations, donnez votre avis en utilisant le [workflow de révision](#review-runs). Si une action proposée est inappropriée, ne l'approuvez pas ; suivez les procédures de votre équipe pour résoudre le problème.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_detection/
[2]: /fr/bits_ai/bits_investigation/
[3]: /fr/bits_ai/bits_remediation/
[4]: /fr/mcp_server/
[6]: /fr/bits_ai/bits_chat/
[7]: /fr/monitors/configuration/
[9]: /fr/account_management/rbac/permissions/
[12]: /fr/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[16]: /fr/bits_ai/bits_remediation/#enable-automatic-code-fixes
[18]: /fr/bits_ai/bits_remediation/guardrails/
[19]: /fr/integrations/slack/
[20]: /fr/bits_ai/bits_remediation/infrastructure_actions/#kubernetes-actions
[21]: /fr/bits_ai/bits_remediation/infrastructure_actions/#aws-actions
[22]: /fr/account_management/billing/ai_credits/
[23]: https://app.datadoghq.com/bits/settings/usage
[24]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[25]: https://app.datadoghq.com/bits/autonomous-ops/activity
[26]: /fr/bits_ai/bits_chat/usage/#slack
[27]: /fr/bits_ai/bits_remediation/infrastructure_actions/
[28]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations