---
description: En savoir plus sur les évaluateurs Goal Completeness et Agent Task Completion
  que Datadog exécute pour vous.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: En savoir plus sur les évaluateurs LLM-as-a-judge personnalisés
- link: /llm_observability/quickstart/terms/
  tag: Documentation
  text: En savoir plus sur les termes et concepts d'Agent Observability.
title: Évaluateurs fournis par Datadog
---
<div class="alert alert-info">Les évaluateurs fournis par Datadog sont en préversion.</div>

## Présentation {#overview}

Datadog fournit deux évaluateurs prêts à l'emploi pour les agents. Ils s'exécutent sur les traces dès que votre application les envoie, sans configuration et sans compte de fournisseur LLM. Datadog les exécute avec son propre compte LLM et ne vous facture pas les appels au modèle évaluateur.

Les évaluateurs fournis par Datadog affichent un badge {{< ui >}}Provided by Datadog{{< /ui >}} dans [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1].

| Évaluateur | Nom de l'évaluation | Question à laquelle il répond |
|---|---|---|
| Goal Completeness | `datadog_goal_completeness` | L'agent a-t-il entièrement répondu à tout ce que l'utilisateur a demandé ? |
| Agent Task Completion | `datadog_task_completeness` | L'agent a-t-il terminé la tâche qu'il s'était fixé pour objectif d'accomplir ? |

## Méthode d'évaluation {#how-they-evaluate}

Les deux évaluateurs sont des évaluateurs LLM-as-a-judge qui opèrent à l'échelle de la trace. Par défaut, chacun s'exécute sur 5 % des traces d'une application et lit chaque span de la trace.

Chaque évaluation renvoie l'un des trois résultats suivants :

| Résultat | Goal Completeness | Agent Task Completion |
|---|---|---|
| `true` | Les éléments disponibles suffisent à établir que l'objectif a été atteint. | Chaque tâche entreprise par l'agent a été menée à terme. |
| `false` | Les éléments disponibles suffisent à établir que l'objectif n'a pas été atteint. | Au moins une tâche prise en charge par l'agent ne s'est pas terminée. |
| `unjudgeable` | Les éléments disponibles ne permettent de conclure ni à `true` ni à `false`. | Les éléments disponibles ne permettent de conclure ni à `true` ni à `false`. |

`true` et `unjudgeable` sont considérés comme des réussites : une trace qui ne contient rien à évaluer ne constitue pas un échec de l'agent. Chaque résultat inclut le raisonnement qui le sous-tend, et Goal Completeness enregistre également l'objectif qu'il a déduit.

### Traces qui ne sont pas évaluées {#traces-that-are-not-evaluated}

Datadog ignore une trace lorsque :

- Il ne contient aucun span LLM.
- Son entrée ou sa sortie LLM est expurgée.
- Il est étiqueté `disable_data_logging:true`.
- Il comporte 5 000 spans ou plus.
- Son contenu est supérieur à 1 Mo.

## Limite quotidienne {#daily-limit}

Datadog exécute jusqu'à 5 000 appels au modèle évaluateur par organisation sur toute fenêtre glissante de 24 heures, cette limite étant partagée par les deux évaluateurs. Lorsque votre organisation atteint la limite, Datadog suspend les évaluateurs : la liste {{< ui >}}Evaluators{{< /ui >}} affiche {{< ui >}}Daily limit reached{{< /ui >}}, et la page de l'évaluateur affiche un avertissement. Ils reprennent à mesure que des appels sortent de la fenêtre glissante de 24 heures.

Pour maintenir un évaluateur en activité au-delà de la limite, sélectionnez votre propre compte LLM pour celui-ci. Les appels au modèle évaluateur utilisent alors votre compte et sont facturés par votre fournisseur.

## Personnaliser ou désactiver {#customize-or-disable}

Ouvrez un évaluateur depuis la liste {{< ui >}}Evaluators{{< /ui >}} pour le modifier pour une seule application :

- Modifiez l'invite, le taux d'échantillonnage ou les filtres. L'évaluateur affiche un badge {{< ui >}}Customized{{< /ui >}} pour cette application.
- Cliquez sur {{< ui >}}Reset to Datadog default{{< /ui >}} pour annuler vos modifications. L'évaluateur reste activé ou désactivé tel quel.
- Désactivez l'évaluateur pour l'application.
- Exécutez un test ou un test automatique depuis la page de l'évaluateur avant d'enregistrer.

## Analyser les échecs {#investigate-failures}

Depuis la page des résultats d'un évaluateur, cliquez sur {{< ui >}}Investigate with Insights{{< /ui >}} pour regrouper les évaluations échouées en schémas d'échec et suggérer des correctifs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations