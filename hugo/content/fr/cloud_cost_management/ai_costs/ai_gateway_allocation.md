---
description: Répartissez les dépenses de la passerelle IA partagée entre les équipes,
  les utilisateurs ou les services qui ont envoyé les requêtes, en fonction de la
  consommation de jetons indiquée par votre passerelle.
further_reading:
- link: /cloud_cost_management/ai_costs
  tag: Documentation
  text: Coûts de l'IA
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: Documentation
  text: Règles d'allocation personnalisées
- link: /llm_observability/
  tag: Documentation
  text: Agent Observability
title: Allocation de la passerelle IA
---
<div class="alert alert-info">L'allocation personnalisée de la passerelle IA est en Preview.</div>

## Présentation {#overview}

Si vos équipes envoient des requêtes LLM via une passerelle IA partagée, la facture du fournisseur affiche ce trafic sous une seule clé d'API ou un seul projet. Connectez votre passerelle IA pour répartir ces dépenses entre les équipes, les utilisateurs ou les services qui ont envoyé les requêtes, en fonction de la consommation de jetons indiquée par votre passerelle.

Le flux **Connect your AI Gateway** génère des [Custom Allocation Rules][1] qui répartissent chaque facture du fournisseur proportionnellement à la consommation de jetons indiquée par votre passerelle.

## Prérequis {#requirements}

Pour connecter votre passerelle IA, vous avez besoin de :

- Au moins l'un des fournisseurs d'IA suivants configuré pour Cloud Cost Management :
  - [Anthropic][2]
  - [OpenAI][3]
- Une source d'utilisation des jetons de la passerelle :
  - [Agent Observability][4], qui rapporte des métriques `ml_obs.span.llm.*.tokens`
  - L'intégration [LiteLLM][5], qui rapporte des métriques `litellm.*_tokens.metric.count`
- L'autorisation `cloud_cost_management_write`

Un fournisseur n'est disponible pour l'allocation que si sa facture est connectée à Cloud Cost Management **et** que votre source d'utilisation rapporte des requêtes à ce fournisseur.

## Créer des règles d'allocation de passerelle {#create-gateway-allocation-rules}

1. Accédez à [**Cloud Cost** > **Summarize** > **AI**][6] et cliquez sur **Connect your AI Gateway**.

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-connect-button.png" alt="L'en-tête de la page AI Costs dans Cloud Cost Management, avec le bouton Connect Your AI Gateway mis en surbrillance." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

2. **Select usage metric** : Choisissez la provenance de votre télémétrie d'utilisation.
   - Sélectionnez **Agent Observability** ou **LiteLLM**.
   - Filtrez la métrique d'utilisation pour ne conserver que le trafic de votre passerelle (par exemple, `service:ai_gateway`). Pour LiteLLM, vous pouvez plutôt sélectionner **Allocate my costs based on the entire metric**.
   - Choisissez jusqu'à trois tags pour ventiler vos dépenses en IA, tels que `team`, `user` ou `service`.
3. **Match to bills** : Sélectionnez les factures du fournisseur à répartir. Pour chaque fournisseur, ajoutez un filtre de facture qui identifie les dépenses de la passerelle sur cette facture (par exemple, `api_key_name:gateway_api_key` pour Anthropic ou `project_name:ai_gateway` pour OpenAI). Les filtres de facture prennent en charge l'opérateur `is`.
4. **Confirm coverage** : Examinez le pourcentage de jetons signalés par le fournisseur que votre source d'utilisation prend en compte, pour chaque type de jeton, sur une période de sept jours. Si la couverture dépasse 100 % pour un type de jeton, vérifiez que votre filtre d'utilisation et votre filtre de facture couvrent la même clé d'API ou le même projet. Pour plus d'informations, consultez [Comment les coûts de la passerelle sont alloués](#how-gateway-costs-are-allocated).

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-coverage.png" alt="L'étape Confirm coverage du flux Connect your AI Gateway, affichant les pourcentages de couverture Anthropic pour les jetons de sortie, d'entrée, de lecture de cache et d'écriture de cache." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

Le flux crée une règle d'allocation pour chaque fournisseur et type de jeton, comme les jetons d'entrée, de sortie, de lecture de cache et d'écriture de cache.

Une fois les règles traitées, les tags que vous avez sélectionnés sont ajoutés aux coûts de vos fournisseurs. Utilisez ces tags dans l'ensemble de Cloud Cost Management, notamment dans [Cloud Cost Explorer][7], les dashboards, les [Cost Reports][8], les [moniteurs][9] et les [budgets][10].

## Comment les coûts de la passerelle sont alloués {#how-gateway-costs-are-allocated}

Les règles d'allocation de la passerelle comparent l'utilisation des jetons de votre passerelle à l'utilisation des jetons signalée par le fournisseur pour le même périmètre de facturation. Pour chaque modèle et chaque jour, la **couverture** correspond aux jetons de la passerelle divisés par les jetons signalés par le fournisseur. Par exemple, 80 000 jetons de sortie signalés par votre passerelle sur 100 000 jetons de sortie signalés par le fournisseur représentent une couverture de 80 %.

- La part couverte du coût est répartie entre les tags que vous avez sélectionnés proportionnellement à l'utilisation des jetons de chaque valeur de tag.
- La part restante du coût est attribuée à `uninstrumented`. Cela représente les dépenses relevant du périmètre de facturation que votre passerelle n'a pas signalées, comme les requêtes qui contournent la passerelle.
- La couverture est plafonnée à 100 %. Si votre passerelle signale plus de jetons que le fournisseur, la totalité du coût est répartie entre les tags que vous avez sélectionnés.
- Si le fournisseur ne signale aucune utilisation de jetons pour un modèle un jour donné, ces coûts ne sont pas alloués.

## Gérer les règles d'allocation de la passerelle {#manage-gateway-allocation-rules}

Les règles créées par le flux **Connect your AI Gateway** apparaissent dans la section **AI Gateway Rules** de la page [Custom Allocation Rules][1], regroupées par fournisseur. Vous pouvez afficher ou supprimer les règles de passerelle, mais vous ne pouvez pas les modifier ni les désactiver. Pour modifier une configuration de passerelle, supprimez ses règles et exécutez à nouveau le flux **Connect your AI Gateway**.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[2]: /fr/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[3]: /fr/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[4]: /fr/llm_observability/
[5]: /fr/integrations/litellm/
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: https://app.datadoghq.com/cost/explorer
[8]: /fr/cloud_cost_management/reporting
[9]: /fr/cloud_cost_management/cost_changes/monitors
[10]: /fr/cloud_cost_management/planning/budgets