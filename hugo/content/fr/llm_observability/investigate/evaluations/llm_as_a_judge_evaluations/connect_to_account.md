---
aliases:
- /fr/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/connect_to_account/
- /fr/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/connect_to_account/
description: Comment connecter votre compte de fournisseur LLM afin de prendre en
  charge des évaluations reposant sur un LLM servant de juge.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: En savoir plus sur les évaluateurs LLM-as-a-judge personnalisés
title: Connectez votre compte de fournisseur LLM
---
Configurez le fournisseur LLM que vous souhaitez utiliser pour les évaluations avec votre propre clé (BYOK). Vous n'avez à effectuer cette étape qu'une seule fois.

{{< tabs >}}
{{% tab "OpenAI" %}}

<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un compte OpenAI soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

Connectez votre compte OpenAI à Agent Observability avec votre clé d'API OpenAI.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile OpenAI.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API OpenAI. Assurez-vous que cette clé dispose de l'autorisation {{< ui >}}write{{< /ui >}} pour {{< ui >}}model capabilities{{< /ui >}}.
1. Activez {{< ui >}}Use this API key to evaluate your LLM applications{{< /ui >}}.
1. Agent Observability nécessite que l'endpoint de l'API `complete/chat` soit disponible pour le modèle sélectionné. Consultez la [page de présentation des modèles d'OpenAI][3] pour plus de détails sur les modèles prenant en charge cet endpoint.

{{< img src="llm_observability/configuration/openai-tile.png" alt="La tuile de configuration OpenAI dans Agent Observability. Liste les instructions pour configurer OpenAI et fournir votre clé d'API OpenAI." style="width:100%;" >}}

Agent Observability ne prend pas en charge la [résidence des données][2] pour OpenAI.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/guides/your-data#which-models-and-features-are-eligible-for-data-residency
[3]: https://developers.openai.com/api/docs/models
{{% /tab %}}
{{% tab "Azure OpenAI" %}}

<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un compte Azure OpenAI soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

Connectez votre compte Azure OpenAI à Agent Observability avec votre clé d'API OpenAI. Datadog recommande vivement d'utiliser le modèle `GPT-4o mini` pour les évaluations. La version du modèle sélectionnée doit prendre en charge la [sortie structurée][8], et l'API Chat Completions doit être disponible. Consultez la [liste complète des modèles compatibles][9].

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Azure OpenAI.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API Azure OpenAI. Assurez-vous que cette clé dispose de l'autorisation {{< ui >}}write{{< /ui >}} pour {{< ui >}}model capabilities{{< /ui >}}.
   - Fournissez le nom de la ressource, l'ID de déploiement et la version de l'API pour terminer l'intégration.

{{< img src="llm_observability/configuration/azure-openai-tile.png" alt="La tuile de configuration Azure OpenAI dans Agent Observability. Répertorie les instructions pour configurer Azure OpenAI et fournir votre clé d'API, le nom de la ressource, l'ID de déploiement et la version de l'API." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[8]: https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/structured-outputs
[9]: https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure?tabs=global-standard-aoai%2Cglobal-standard&pivots=azure-openai
{{% /tab %}}
{{% tab "Anthropic" %}}

<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un compte Anthropic soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

Connectez votre compte Anthropic à Agent Observability avec votre clé d'API Anthropic.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Anthropic.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API Anthropic. Assurez-vous que cette clé dispose de l'autorisation {{< ui >}}write{{< /ui >}} pour {{< ui >}}model capabilities{{< /ui >}}.

{{< img src="llm_observability/configuration/anthropic-tile.png" alt="La tuile de configuration Anthropic dans Agent Observability. Répertorie les instructions pour configurer Anthropic et fournir votre clé d'API Anthropic." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}
{{% tab "Amazon Bedrock" %}}

<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un compte Amazon Bedrock soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

Connectez votre compte Amazon Bedrock à Agent Observability avec votre compte AWS.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Amazon Bedrock.
1. Suivez les instructions sur la tuile.

   {{< img src="llm_observability/configuration/amazon-bedrock-tile.png" alt="La tuile de configuration Amazon Bedrock dans Agent Observability. Liste les instructions pour configurer Amazon Bedrock." style="width:100%;" >}}

4. Assurez-vous de configurer le rôle {{< ui >}}Invoke models from Amazon Bedrock{{< /ui >}} pour exécuter les évaluations. Plus de détails sur l'action InvokeModel sont disponibles dans la [documentation de référence de l'API Amazon Bedrock][2].


   {{< img src="llm_observability/configuration/amazon-bedrock-tile-step-2.png" alt="La deuxième étape de la configuration d'Amazon Bedrock consiste à ajouter des autorisations au compte d'intégration." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
{{% /tab %}}

{{% tab "GCP Vertex AI" %}}

<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un compte Google Cloud Platform soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

Connectez Vertex AI à Agent Observability avec votre compte Google Cloud Platform.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sur la tuile Google Cloud Vertex AI, cliquez sur {{< ui >}}Connect{{< /ui >}} pour ajouter un nouveau compte GCP, ou cliquez sur {{< ui >}}Configure{{< /ui >}} à côté de la liste de vos comptes existants pour commencer le processus d'intégration.
   - Vous verrez tous les comptes GCP connectés à Datadog sur cette page. Cependant, vous devez toujours suivre le processus d'intégration pour qu'un compte puisse être utilisé dans Agent Observability.
1. Suivez les instructions d'intégration pour configurer votre compte.
   - Ajoutez le rôle [{{< ui >}}Vertex AI User{{< /ui >}}][2] à votre compte et activez le [{{< ui >}}Vertex AI API{{< /ui >}}][3].

{{< img src="llm_observability/configuration/vertex-ai-pint.png" alt="Le workflow d'intégration de Vertex AI. Suivez les étapes pour configurer votre compte de service GCP avec les autorisations Vertex AI appropriées pour une utilisation avec Agent Observability." style="width:100%;" >}}

**Remarque** : Lorsque vous exécutez des évaluations, le sélecteur d'emplacement propose des options pour une région unique, plusieurs régions et une option globale. Pour plus de détails sur chaque option, consultez la [documentation sur les emplacements Vertex AI de Google][4].

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.cloud.google.com/vertex-ai/docs/general/access-control#aiplatform.user
[3]: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com
[4]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
{{% /tab %}}

{{% tab "Baseten" %}}

Connectez votre compte Baseten à Agent Observability avec votre clé d'API Baseten. La clé doit pouvoir appeler les API des modèles Baseten (`https://inference.baseten.co/v1`). Les déploiements dédiés ne sont pas pris en charge.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Baseten.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API Baseten.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Fireworks AI" %}}

Connectez votre compte Fireworks AI à Agent Observability avec votre clé d'API Fireworks AI.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Fireworks AI.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API Fireworks AI.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Together AI" %}}

Connectez votre compte Together AI à Agent Observability avec votre clé d'API Together AI.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez {{< ui >}}Connect{{< /ui >}} sur la tuile Together AI.
1. Suivez les instructions sur la tuile.
   - Fournissez votre clé d'API Together AI.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Fournisseur personnalisé" %}}
<div class="alert alert-danger">Si vous êtes soumis à la loi HIPAA, il vous incombe de vous assurer que vous vous connectez uniquement à un fournisseur personnalisé soumis à un accord d'association commerciale (BAA) et répondant à toutes les exigences de conformité HIPAA.</div>

L'endpoint de votre fournisseur personnalisé doit être compatible avec la [spécification de l'API OpenAI][2].

Connectez votre fournisseur personnalisé à Agent Observability avec votre URL de base, un moyen de vous authentifier et des en-têtes facultatifs. Datadog peut s'authentifier avec une clé d'API ou avec des jetons d'accès OAuth 2.0 à courte durée de vie provenant de votre fournisseur d'identité.

1. Dans Datadog, accédez à [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Sélectionnez la tuile {{< ui >}}Custom Provider for Agent Observability{{< /ui >}}.
1. Cliquez sur l'onglet {{< ui >}}Configure{{< /ui >}}, puis cliquez sur {{< ui >}}New{{< /ui >}} pour créer un fournisseur.
1. Suivez les instructions sur la tuile.
   - Saisissez un nom pour votre fournisseur.
   - Sélectionnez votre fournisseur.
   - Indiquez votre URL de base.
   - Choisissez une méthode d'authentification et fournissez ses identifiants, comme décrit ci-dessous.
   - Ajoutez éventuellement des en-têtes.

#### Authentification par clé d'API {#authenticate-with-an-api-key}

Sélectionnez {{< ui >}}API key{{< /ui >}} et fournissez votre clé d'API. Datadog l'envoie à votre fournisseur sous la forme `Authorization: Bearer <API_KEY>`.

#### Authentification avec des identifiants client OAuth 2.0 {#authenticate-with-oauth-20-client-credentials}

<div class="alert alert-info">L'authentification par identifiants client OAuth 2.0 est en préversion. Contactez votre représentant Datadog pour demander l'accès.</div>

Certains fournisseurs, tels que les passerelles d'IA, acceptent les jetons d'accès OAuth 2.0 de votre fournisseur d'identité (IdP). Pour ces fournisseurs, Datadog peut obtenir des jetons à courte durée de vie avec l'[octroi d'identifiants client][3] au lieu d'utiliser une clé d'API statique. Datadog s'authentifie auprès de l'endpoint de jeton de votre IdP avec un ID client et un secret client. Il met en cache le jeton d'accès jusqu'à peu de temps avant son expiration et l'envoie à votre fournisseur sous la forme `Authorization: Bearer <ACCESS_TOKEN>`. Le secret client est envoyé uniquement à l'URL de jeton de votre IdP, jamais à votre fournisseur.

Sélectionnez {{< ui >}}OAuth 2.0 client credentials{{< /ui >}} et fournissez :

- {{< ui >}}Token URL{{< /ui >}} : l'endpoint de jeton de votre IdP. Doit utiliser HTTPS.
- {{< ui >}}Client ID{{< /ui >}} et {{< ui >}}Client secret{{< /ui >}} : les identifiants de l'application qui représente Datadog dans votre IdP.
- {{< ui >}}Scope{{< /ui >}} (facultatif) : périmètres séparés par des espaces requis par votre fournisseur.
- {{< ui >}}Audience{{< /ui >}} (facultatif) : uniquement pour les IdP qui nécessitent un paramètre `audience`.

Lorsque vous enregistrez le fournisseur, Datadog demande un jeton d'accès et appelle l'endpoint `/models` de votre fournisseur pour vérifier la connexion.

Pour faire pivoter le secret client, générez un nouveau secret dans votre IdP, mettez-le à jour dans Datadog, puis désactivez l'ancien secret. Pour révoquer l'accès de Datadog, désactivez l'application dans votre IdP. Les jetons d'accès déjà émis restent valides jusqu'à leur expiration ; veillez donc à ce que leur durée de vie soit courte.

##### Exemple Okta {#okta-example}

L'octroi d'identifiants client sur un serveur d'autorisation personnalisé Okta nécessite une offre Okta qui le prend en charge.

1. Dans Okta, accédez à {{< ui >}}Security{{< /ui >}} > {{< ui >}}API{{< /ui >}} > {{< ui >}}Authorization Servers{{< /ui >}} et utilisez un serveur d'autorisation personnalisé dont l'audience correspond à ce que votre fournisseur valide. Votre URL de jeton est `<ISSUER>/v1/token`.
1. Sous l'onglet {{< ui >}}Scopes{{< /ui >}} du serveur d'autorisation, ajoutez un périmètre pour l'accès au fournisseur, tel que `gateway.invoke`. Okta nécessite au moins un périmètre pour les demandes d'identifiants client.
1. Accédez à {{< ui >}}Applications{{< /ui >}} > {{< ui >}}Create App Integration{{< /ui >}}, sélectionnez {{< ui >}}API Services{{< /ui >}}, puis sélectionnez {{< ui >}}Use Okta-generated client ID{{< /ui >}}.
   - Sous {{< ui >}}Client Credentials{{< /ui >}}, définissez {{< ui >}}Client authentication{{< /ui >}} sur {{< ui >}}Client secret{{< /ui >}}.
   - Sous {{< ui >}}General Settings{{< /ui >}}, désactivez {{< ui >}}Require Demonstrating Proof of Possession (DPoP) header in token requests{{< /ui >}}.
   - Copiez l'ID client et le secret client.
1. Dans l'onglet {{< ui >}}Access Policies{{< /ui >}} du serveur d'autorisation, ajoutez une politique attribuée à l'application, avec une règle qui autorise le type d'octroi {{< ui >}}Client Credentials{{< /ui >}} et le périmètre de l'étape 2.
1. Dans Datadog, saisissez l'URL du jeton, l'ID client, le secret client et le périmètre. Laissez {{< ui >}}Audience{{< /ui >}} vide.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.4
{{% /tab %}}
{{< /tabs >}}

Si votre fournisseur de LLM restreint les adresses IP, vous pouvez obtenir les plages IP requises en consultant la [documentation sur les plages IP de Datadog][2], en sélectionnant votre `Datadog Site`, en collant l'URL `GET` dans votre navigateur et en copiant la section `webhooks`.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: /fr/api/latest/ip-ranges/