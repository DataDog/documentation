---
aliases:
- /fr/llm_observability/evaluations/ootb_evaluations
- /fr/llm_observability/configure/evaluations/ootb_evaluations
- /fr/llm_observability/evaluations/managed_evaluations/
- /fr/llm_observability/configure/evaluations/managed_evaluations/
description: Apprenez à configurer des évaluateurs gérés pour vos applications LLM.
further_reading:
- link: https://www.datadoghq.com/blog/llm-aws-strands
  tag: Blog
  text: Obtenez une visibilité sur les workflows des Agents Strands avec Datadog LLM
    Observability.
- link: /llm_observability/quickstart/terms/
  tag: Documentation
  text: En savoir plus sur les termes et concepts d'Agent Observability.
- link: /llm_observability/setup
  tag: Documentation
  text: Apprenez à configurer Agent Observability.
title: Évaluateurs gérés
---
## Présentation {#overview}

Les évaluateurs gérés sont des outils intégrés pour évaluer votre application LLM. Agent Observability associe les évaluations à des spans individuels.
spans individuels afin que vous puissiez voir les entrées et les sorties qui ont conduit à une évaluation spécifique.

En savoir plus sur les [exigences de compatibilité][2].

## Créer de nouveaux évaluateurs {#create-new-evaluations}

1. Accédez à [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1].
1. Cliquez sur le bouton {{< ui >}}Create Evaluator{{< /ui >}} dans le coin supérieur droit.
1. Sélectionnez un évaluateur géré spécifique. La fenêtre de l'éditeur d'évaluateur s'ouvre.

Après avoir cliqué sur {{< ui >}}Save and Publish{{< /ui >}}, l'évaluateur est activé. Vous pouvez aussi {{< ui >}}Save as Draft{{< /ui >}}, puis le modifier ou l'activer plus tard.

## Modifier les évaluateurs existants {#edit-existing-evaluations}

1. Accédez à [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1].
1. Survolez l'évaluateur que vous souhaitez modifier et cliquez sur le bouton {{< ui >}}Edit{{< /ui >}}.

### Évaluateurs gérés pris en charge {#supported-managed-evaluators}

- [Inadéquation linguistique][3] - Signale les réponses rédigées dans une langue différente de celle de l'entrée de l'utilisateur
- [Analyse des données sensibles][4] - Signale la présence d'informations sensibles ou réglementées dans les entrées ou sorties du modèle


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations
[2]: /fr/llm_observability/investigate/evaluations/compatibility
[3]: /fr/llm_observability/investigate/evaluations/language_mismatch
[4]: /fr/llm_observability/investigate/evaluations/managed_evaluations/security_and_safety_evaluations