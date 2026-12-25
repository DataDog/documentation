---
description: Obtenez une visibilité unifiée sur les dépenses liées à l'IA chez tous
  les fournisseurs, normalisez les données de coûts et attribuez l'utilisation aux
  utilisateurs et aux équipes.
further_reading:
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/saas_costs
  tag: Documentation
  text: Coûts SaaS et IA
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: Documentation
  text: Règles d'allocation personnalisées
- link: /cloud_cost_management/ai_costs/ai_gateway_allocation
  tag: Documentation
  text: Allocation d'AI Gateway
- link: /cloud_cost_management/allocation/tag_pipelines
  tag: Documentation
  text: Tag Pipelines
- link: /cloud_cost_management/reporting
  tag: Documentation
  text: Rapports
- link: /cloud_cost_management/cost_changes/monitors
  tag: Documentation
  text: Cloud Cost Monitors
- link: /cloud_cost_management/planning/budgets
  tag: Documentation
  text: Budgets
- link: /cloud_cost_management/planning/forecasting
  tag: Documentation
  text: Prévisions
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: Blog
  text: Répartissez les coûts de l'IA entre les fournisseurs avec Datadog Cloud Cost
    Management
- link: https://www.datadoghq.com/blog/making-agentic-token-costs-visible-in-production/
  tag: Blog
  text: Rendre visibles les coûts des jetons agentiques en production
- link: https://www.datadoghq.com/blog/cloud-cost-skill-bits-chat/
  tag: Blog
  text: Répondez plus rapidement à toute question sur les coûts avec la compétence
    Cloud Cost dans Bits Chat
- link: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/
  tag: Blog
  text: Comment Datadog économise plus d'un million de dollars chaque mois en optimisant
    l'utilisation de l'IA
- link: https://www.datadoghq.com/blog/federal-agencies-ai-spend-cloud-cost-management/
  tag: Blog
  text: 'Au-delà de l''ère de l''IA à 1 $ : comment les agences fédérales peuvent
    constituer les preuves pour les renouvellements de l''exercice 2027'
- link: https://www.datadoghq.com/blog/cursor-cloud-cost-management/
  tag: Blog
  text: Gérez les coûts de Cursor avec Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/
  tag: Blog
  text: Contrôlez les coûts de l'IA et évaluez le retour sur investissement de l'IA
    avec Datadog Cloud Cost Management
title: Coûts de l'IA
---
## Présentation {#overview}

AI Costs in Cloud Cost Management offre aux équipes FinOps et d'ingénierie une destination unifiée pour analyser les dépenses d'IA entre les fournisseurs, notamment Amazon Bedrock, Amazon SageMaker, Anthropic, Azure Foundry, ChatGPT Enterprise, Databricks Mosaic AI, GitHub Copilot, Google Gemini, Grok Build, Kiro, OpenAI, Snowflake AI et Vertex AI. Visualisez les dépenses totales liées à l'IA parallèlement à vos coûts d'infrastructure cloud existants, analysez-les avec des tags normalisés, suivez les anomalies de coûts, identifiez les opportunités d'optimisation et attribuez l'utilisation aux utilisateurs et aux clés d'API spécifiques qui en sont à l'origine.

## Prérequis {#prerequisites}

Pour utiliser les coûts de l'IA, vous devez avoir configuré au moins l'un des fournisseurs pris en charge suivants pour [Cloud Cost Management][1] :

| Fournisseur d'IA | Méthode de configuration |
|---|---|
| Amazon Bedrock | [Intégration AWS][2] |
| Amazon SageMaker | [Intégration AWS][2] |
| Anthropic (Enterprise et Platform) | [Intégration SaaS][3] |
| Azure Foundry (Models and Tools) | [Intégration Azure][18] |
| ChatGPT Enterprise | [Intégration SaaS][22] |
| Google Gemini  | [Intégration Google Cloud][4] |
| Kiro | [Intégration AWS][2] |
| OpenAI (Platform uniquement)     | [Intégration SaaS][5] |
| Vertex AI  | [Intégration Google Cloud][4] |
| GitHub Copilot | [GitHub Copilot][15] |
| Grok Build | [Grok Build][16] |
| Databricks Mosaic AI     | [Intégration SaaS][19] |
| Snowflake AI | [Intégration SaaS][21] |

## Résumé des coûts IA {#ai-cost-summary}

Après avoir connecté vos fournisseurs d'IA, accédez à [**Cloud Cost** > **Summarize** > **AI**][6] pour afficher la page de résumé des coûts IA.

{{< img src="cloud_cost/ai_costs/ccm-ai-costs-overview.png" alt="Le dashboard de résumé des coûts IA, affichant les tendances des dépenses quotidiennes sur une période d'un mois, une liste des principaux facteurs de dépenses et un graphique des anomalies." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

La page de résumé des coûts IA fournit :

- **Coût total de l'IA** : coût IA agrégé et variation des coûts sur la période sélectionnée.
- **Coût quotidien de l'IA** : tendances des coûts quotidiens chez les fournisseurs sélectionnés sur la période sélectionnée. Utilisez la liste déroulante **Filter to** pour définir quels fournisseurs apparaissent dans le graphique.
- **Principaux facteurs de coût** : les modèles, projets, services et utilisateurs générant le plus de dépenses.
- **Anomalies de coût IA actives** : [anomalies][7] de coût détectées de manière proactive chez tous les fournisseurs connectés. Sélectionnez une anomalie pour ouvrir un panneau latéral contenant plus de détails et d'options pour une action ultérieure.
- **Recommandations de coût de l'IA** : [recommandations][17] de coût et opportunités d'optimisation détectées chez tous les fournisseurs connectés. Sélectionnez une recommandation pour ouvrir un panneau latéral contenant plus de détails et d'options pour une action ultérieure.
- **dashboards de coût de l'IA** : modèles de dashboards prêts à l'emploi pour chaque fournisseur pris en charge, combinant les données de coûts avec des signaux d'utilisation tels que la consommation de jetons, la répartition des modèles et les analyses des utilisateurs.

## Balises IA normalisées {#normalized-ai-tags}

Les données de coût de l'IA de tous les fournisseurs pris en charge sont normalisées selon un ensemble cohérent de tags. Utilisez ces tags pour filtrer, regrouper, comparer et planifier les dépenses de l'IA dans les dashboards, [monitors][8], [budgets][9], [prévisions][10] et autres outils Datadog. Utilisez [Cloud Cost Explorer][11] pour interroger et comparer les dépenses entre les fournisseurs sans avoir à écrire de logique spécifique par fournisseur.

Les tags suivants sont disponibles pour tous les fournisseurs d'IA pris en charge :

| Nom de la balise&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | Description de la balise |
|---|---|
| `providername` | Le fournisseur d'IA. |
| `ai_vendor` | Le fournisseur d'IA et le plan auxquels le coût est associé (par exemple, `amazon_bedrock`, `anthropic_enterprise` ou `anthropic_platform`). |
| `model` | L'identifiant du modèle d'IA (par exemple, `claude-opus-4-6`, `gpt-4.1`). |
| `model_name` | Le nom du modèle lisible par l'homme (par exemple, `Claude Opus 4.6`). |
| `token_direction` | Si les jetons sont consommés (entrée) ou générés (sortie) au sein d'un service ou d'une application. |
| `token_category` | La catégorie spécifique de jetons consommés, telle que les jetons d'entrée, les jetons de sortie ou les jetons liés aux opérations de mise en cache et de recherche (par exemple, `cached input`, `cache write`, `standard input`, `output`). |
| `project` | Le projet, l'espace de travail ou l'environnement auquel appartiennent les coûts d'IA. |

## Attribuer les dépenses d'IA aux sources {#attribute-ai-spend-to-sources}

Chaque fournisseur fournit ses propres tags qui permettent d'attribuer les dépenses d'IA aux utilisateurs, aux clés d'API, aux projets et aux autres sources qui les ont générées. Pour Anthropic et OpenAI, Datadog ajoute également des tags au moyen de [règles d'allocation prêtes à l'emploi (OOTB)][12], qui ne nécessitent aucune configuration.

### Tags propres à chaque fournisseur {#provider-specific-tags}

En plus des [tags d'IA normalisés](#normalized-ai-tags), chaque fournisseur fournit son propre ensemble de tags. La page de résumé des coûts d'IA utilise ces tags pour ventiler, filtrer et regrouper les dépenses de chaque fournisseur. La colonne Libellé indique le nom utilisé par le tag sur la page de résumé des coûts d'IA.

{{< tabs >}}
{{% tab "Amazon Bedrock" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `project` | Projet | Le projet auquel appartient le coût. |
| `aws_iam_principal_user` | Utilisateur IAM | L'utilisateur IAM qui a effectué la demande. |
| `aws_iam_principal_session_name` | Nom de session IAM | Le nom de session du rôle IAM qui a effectué la demande. |
| `aws_iam_principal_application_role` | Rôle d'application IAM | Le rôle IAM que l'application a assumé pour effectuer la demande. |

Les tags de principal IAM ne sont disponibles que lorsque votre [AWS Cost and Usage Report (CUR 2.0)][101] inclut des données de principal IAM.

[101]: /fr/cloud_cost_management/setup/aws/?tab=cloudformation#configure-the-cost-and-usage-report-settings

{{% /tab %}}
{{% tab "Amazon SageMaker" %}}

| Tag | Libellé | Description |
|---|---|---|
| `sagemaker_resource_type` | Type de ressource | Le type de ressource SageMaker ayant généré le coût (par exemple, `app`). |
| `sagemaker_resource_name` | Nom de la ressource | Le nom de la ressource SageMaker ayant généré le coût. |
| `sagemaker_app_type` | Type d'application | Le type d'application SageMaker. Disponible uniquement pour les ressources où `sagemaker_resource_type` est `app`. |
| `sagemaker_app_name` | Nom de l'application | Le nom de l'application SageMaker. Disponible uniquement pour les ressources où `sagemaker_resource_type` est `app`. |
| `sagemaker_component` | Composant | Le composant SageMaker ayant généré le coût. |

{{% /tab %}}
{{% tab "Anthropic" %}}

Anthropic signale un ensemble de tags différent pour chaque plan.

**Anthropic Enterprise**

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur qui a généré le coût. |
| `product` | Produit | Le produit Anthropic qui a généré le coût (par exemple, `claude_code`). |
| `context_window` | Fenêtre de contexte | La plage de taille de la fenêtre de contexte de la requête (par exemple, `tier_0-200k` ou `tier_200k-1m`). |
| `speed` | Vitesse | Le mode de vitesse de sortie de la requête. |

**Anthropic Platform**

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `api_key_name` | Nom de la clé d'API | Le nom de la clé d'API qui a effectué la requête. |
| `workspace_name` | Espace de travail | L'espace de travail Anthropic auquel appartient le coût. |
| `context_window` | Fenêtre de contexte | La plage de taille de la fenêtre de contexte de la requête (par exemple, `tier_0-200k` ou `tier_200k-1m`). |
| `service_tier` | Niveau de service | Le niveau de service qui a traité la requête (par exemple, `Standard`). |
| `cost_type` | Type de coût | Le type de frais (par exemple, `tokens`). |

**Tags supplémentaires**

Les tags Anthropic suivants ne sont pas affichés sur la page de résumé des coûts de l'IA, mais sont disponibles pour le filtrage et le regroupement dans Cloud Cost Management :

| Tag | Description |
|---|---|
| `api_key_id` | L'identifiant unique de la clé d'API qui a effectué la requête. |
| `model` | Un alias pour `model_id`, fourni pour assurer la cohérence avec les métriques d'utilisation. |
| `model_id` | L'identifiant canonique du modèle Anthropic (par exemple, `claude-opus-4-6`). |
| `org_id` | Identifiant unique de l'organisation Anthropic. |
| `org_name` | Version normalisée par tag du nom de l'organisation Anthropic. |
| `user_id` | L'identifiant unique de l'utilisateur ayant généré le coût. |
| `user_name` | Le nom de l'utilisateur ayant généré le coût. |
| `workspace_id` | L'identifiant unique de l'espace de travail Anthropic. |

{{% /tab %}}
{{% tab "Azure Foundry" %}}

Les dépenses Azure Foundry sont réparties entre Foundry Models, qui couvre la catégorie de compteur `Foundry Models`, et Foundry Tools, qui couvre toutes les autres catégories de compteurs IA.

**Azure Foundry Models**

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle ayant généré le coût. |
| `resourcegroupname` | Groupe de ressources | Le groupe de ressources Azure auquel appartient le coût. |
| `metercategory` | Catégorie | La catégorie de compteur Azure des frais (par exemple, `Foundry Models`). |
| `metersubcategory` | Sous-catégorie | La sous-catégorie de compteur Azure des frais. |

**Azure Foundry Tools**

| Tag | Libellé | Description |
|---|---|---|
| `resourcegroupname` | Groupe de ressources | Le groupe de ressources Azure auquel appartient le coût. |
| `metercategory` | Catégorie | La catégorie de compteur Azure des frais (par exemple, `Foundry Tools` ou `Cognitive Services`). |
| `metersubcategory` | Sous-catégorie | La sous-catégorie de compteur Azure des frais. |

{{% /tab %}}
{{% tab "ChatGPT Enterprise" %}}

Les coûts de ChatGPT Enterprise sont estimés.

L'API Costs d'OpenAI indique les coûts d'utilisation, y compris un montant estimé en USD pour l'utilisation facturée en crédits, plutôt que les montants finaux de la facture. Comme ces coûts sont des estimations, ils ne sont pas pris en compte dans les dépenses facturées par Datadog pour Cloud Cost Management.

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur ayant généré le coût. |
| `product` | Produit | Le produit ChatGPT ayant généré le coût (par exemple, `ChatGPT`, `codex` ou `Work`). |
| `surface` | Surface | La surface ChatGPT où l'activité a eu lieu (par exemple, `chatgpt`, `codex` ou `Workspace Agents`). |
| `agent_name` | Agent | Le nom du Workspace Agent ayant généré le coût. Disponible uniquement pour l'utilisation des Workspace Agents. |
| `service_tier` | Niveau de service | Le niveau de service ayant traité la requête (par exemple, `standard` ou `codex_fast`). |
| `reasoning` | Raisonnement | L'effort de raisonnement de la requête (par exemple, `low`, `medium` ou `high`). |

**Tags supplémentaires**

Les tags ChatGPT Enterprise suivants ne sont pas affichés sur la page de résumé des coûts de l'IA, mais sont disponibles pour le filtrage et le regroupement dans Cloud Cost Management :

| Tag | Description |
|---|---|
| `agent_id` | Identifiant unique de l'agent d'espace de travail ayant généré le coût. |
| `billing_mode` | Indique si l'utilisation a été facturée en crédits ou directement en dollars américains (`credits` ou `usd`). |
| `client` | Le client où l'activité a eu lieu (par exemple, `web`, `desktop_app` ou `cli`). |
| `model` | L'identifiant du modèle OpenAI (par exemple, `gpt-5.6-sol`). |
| `organization_id` | Identifiant unique de l'organisation OpenAI. |
| `sku` | Le SKU de facturation ChatGPT de la charge. |
| `user_id` | Identifiant unique de l'utilisateur ayant généré le coût. |

{{% /tab %}}
{{% tab "Grok Build" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur ayant généré le coût. |
| `max_mode` | Max Mode | Indique si la requête a utilisé Max Mode de Grok Build. |
| `is_headless` | Headless Mode | Indique si la requête a été exécutée en mode sans interface, sans l'éditeur Grok Build. |
| `billing_group` | Groupe de facturation | Le groupe de facturation Grok Build auquel l'utilisateur appartient. |

{{% /tab %}}
{{% tab "Databricks Mosaic AI" %}}

| Tag | Libellé | Description |
|---|---|---|
| `billing_origin_product` | Produit d'origine de la facturation | Le produit Databricks qui a généré le coût (par exemple, `MODEL_SERVING` ou `VECTOR_SEARCH`). |
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `workspace_name` | Espace de travail | L'espace de travail Databricks auquel le coût appartient. |

{{% /tab %}}
{{% tab "Gemini" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `project` | Projet | Le projet Google Cloud auquel le coût appartient. |

{{% /tab %}}
{{% tab "GitHub Copilot" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur ayant généré le coût. |
| `copilot_user` | Utilisateur GitHub | Le nom d'utilisateur GitHub de la personne qui a généré le coût. |
| `organization_name` | Organisation | L'organisation GitHub à laquelle le coût est associé. |
| `repository_name` | Dépôt | Le dépôt GitHub auquel le coût est associé. |

Les tags `user_email` et `copilot_user` ne sont disponibles que lorsque l'intégration GitHub Costs est connectée à un compte d'entreprise GitHub. Si l'intégration est connectée à une seule organisation GitHub, les coûts Copilot ne sont pas ventilés par utilisateur. Pour plus d'informations, consultez les [instructions de configuration GitHub][101].

**Tags supplémentaires**

Les tags GitHub Copilot suivants ne sont pas affichés sur la page de résumé des coûts de l'IA, mais sont disponibles pour le filtrage et le regroupement dans Cloud Cost Management :

| Tag | Description |
|---|---|
| `copilot_user_email` | L'adresse e-mail ou l'identité d'authentification unique SAML que GitHub signale pour l'utilisateur. |
| `copilot_user_email_source` | La source de l'adresse e-mail dans `copilot_user_email` : `verified_domain` pour un e-mail de domaine vérifié, ou `saml_name_id` pour une identité d'authentification unique SAML. |
| `copilot_user_name` | Le nom d'affichage GitHub de l'utilisateur qui a généré le coût. Disponible uniquement si l'utilisateur a défini un nom d'affichage. |
| `model` | Le modèle Copilot tel que rapporté par GitHub, incluant le mode de sélection du modèle (par exemple, `Auto: Claude Opus 4.6`). |

`user_email` copie `copilot_user_email` dans le même tag utilisateur que celui utilisé par d'autres fournisseurs d'IA, et n'est défini que lorsque `copilot_user_email` est une adresse e-mail plutôt qu'une identité d'authentification unique SAML dans un autre format. `copilot_user_name` est le nom d'affichage de l'utilisateur (par exemple, `Jane Doe`), tandis que `copilot_user` est son nom d'utilisateur GitHub (par exemple, `jdoe`).

[101]: /fr/cloud_cost_management/setup/saas_costs/?tab=github#setup

{{% /tab %}}
{{% tab "Kiro" %}}

| Tag | Libellé | Description |
|---|---|---|
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur IAM Identity Center qui détient l'abonnement Kiro. |
| `plan` | Plan | Le plan d'abonnement Kiro. Défini uniquement pour les coûts d'abonnement. |

Kiro facture des abonnements et des crédits par utilisateur ; ses coûts ne comportent donc aucun tag de modèle ou de jeton.

**Tags supplémentaires**

Les tags Kiro suivants ne sont pas affichés sur la page de résumé des coûts de l'IA, mais sont disponibles pour le filtrage et le regroupement dans Cloud Cost Management :

| Tag | Description |
|---|---|
| `user_id` | L'ID utilisateur IAM Identity Center de l'utilisateur qui détient l'abonnement Kiro. |
| `user_name` | Le nom d'utilisateur IAM Identity Center de l'utilisateur qui détient l'abonnement Kiro. |

Les tags `user_email` et `user_name` nécessitent que la [collecte de ressources][102] soit activée pour le compte AWS qui héberge votre instance IAM Identity Center. Sans cela, les coûts Kiro sont ventilés par `user_id` uniquement.

[102]: /fr/integrations/amazon_web_services/#resource-collection

{{% /tab %}}
{{% tab "OpenAI" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `user_email` | Utilisateur | L'adresse e-mail de l'utilisateur ayant généré le coût. |
| `project` | Projet | Le projet OpenAI auquel appartient le coût. |
| `api_key_name` | Nom de la clé d'API | Le nom de la clé d'API qui a effectué la requête. |

**Tags supplémentaires**

Les tags OpenAI suivants ne sont pas affichés sur la page de résumé des coûts de l'IA, mais sont disponibles pour le filtrage et le regroupement dans Cloud Cost Management :

| Tag | Description |
|---|---|
| `account_id` | L'identifiant unique du compte OpenAI. |
| `account_name` | Le nom du compte OpenAI. |
| `api_key_id` | L'identifiant unique de la clé d'API ayant effectué la requête. |
| `batch` | Indique si la requête a utilisé l'API Batch d'OpenAI. |
| `endpoint` | L'endpoint de l'API OpenAI vers lequel la requête a été envoyée. |
| `model` | L'identifiant du modèle OpenAI (par exemple, `gpt-4.1`). |
| `org_id` | L'identifiant unique de l'organisation OpenAI. |
| `project_id` | L'identifiant unique du projet OpenAI. |
| `project_name` | Le nom du projet OpenAI. |
| `user_id` | L'identifiant unique de l'utilisateur ayant généré le coût. |

{{% /tab %}}
{{% tab "Snowflake AI" %}}

| Tag | Libellé | Description |
|---|---|---|
| `account_name` | Compte | Le compte Snowflake auquel appartient le coût. |

{{% /tab %}}
{{% tab "Vertex AI" %}}

| Tag | Libellé | Description |
|---|---|---|
| `model_name` | Modèle | Le modèle qui a généré le coût. |
| `project` | Projet | Le projet Google Cloud auquel le coût appartient. |

{{% /tab %}}
{{< /tabs >}}

### Associer les tags aux équipes {#map-tags-to-teams}

Configurez les [Tag Pipelines][13] pour associer les tags propres à chaque fournisseur (tels que `user_email`) aux équipes, aux services ou aux unités commerciales afin de produire des rapports agrégés :

{{< img src="cloud_cost/ai_costs/ccm-tag-pipeline-ai-costs.png" alt="La page de configuration des règles de Tag Pipelines, affichant les valeurs user_email mappées aux valeurs d'équipe via une tableau de référence existant, ainsi que des options de mappage de tags supplémentaires." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

Après le mappage, les dépenses attribuées apparaissent dans les dashboards spécifiques au fournisseur et dans les [Cost Reports][14] :

{{< img src="cloud_cost/ai_costs/ccm-anthropic-ai-cost-reporting.png" alt="Un dashboard spécifique au fournisseur avec un graphique à barres empilées montrant les dépenses quotidiennes du fournisseur attribuées par équipe et par nom de modèle, ainsi qu'une liste récapitulative des attributions de dépenses." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

### Répartir les dépenses liées à une passerelle IA partagée {#allocate-shared-ai-gateway-spend}

Si vos équipes envoient des requêtes LLM via une passerelle IA partagée, vous pouvez répartir ces dépenses entre les équipes, utilisateurs ou services qui ont envoyé les requêtes. Pour plus d'informations, consultez [Répartition des dépenses liées à la passerelle IA][20].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloud_cost_management/
[2]: /fr/cloud_cost_management/setup/aws
[3]: /fr/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[4]: /fr/cloud_cost_management/setup/google_cloud
[5]: /fr/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: /fr/cloud_cost_management/cost_changes/anomalies/
[8]: /fr/cloud_cost_management/cost_changes/monitors
[9]: /fr/cloud_cost_management/planning/budgets
[10]: /fr/cloud_cost_management/planning/forecasting
[11]: https://app.datadoghq.com/cost/explorer
[12]: /fr/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[13]: /fr/cloud_cost_management/allocation/tag_pipelines
[14]: /fr/cloud_cost_management/reporting
[15]: /fr/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts
[16]: /fr/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts
[17]: /fr/cloud_cost_management/recommendations
[18]: /fr/cloud_cost_management/setup/azure/?tab=terraform
[19]: /fr/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts
[20]: /fr/cloud_cost_management/ai_costs/ai_gateway_allocation
[21]: /fr/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts
[22]: /fr/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts