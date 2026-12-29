---
description: Connectez des comptes de fournisseur et des points de terminaison personnalisés
  à AI Gateway, découvrez ou ajoutez des modèles et vérifiez les requêtes avec des
  identifiants Datadog.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Connecter des fournisseurs à AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

Un fournisseur AI Gateway connecte un compte d'intégration Datadog à un ensemble de modèles. Les applications appellent ces modèles avec des identifiants Datadog au lieu de recevoir les identifiants du fournisseur en amont.

Créez des fournisseurs distincts lorsque les charges de travail nécessitent des comptes, des régions ou des politiques d'accès en amont différents. Donnez à chaque fournisseur un slug stable : les appelants incluent ce slug dans l'identifiant du modèle.

## Prérequis {#prerequisites}

- [Accès à AI Gateway][providers-1] pour l'organisation Datadog.
- Les autorisations `ai_gateway_config_read` et `ai_gateway_config_write` pour configurer les fournisseurs et les modèles.
- Un compte d'intégration configuré pour le fournisseur. Pour créer ou mettre à jour des comptes avec une clé d'API, demandez **Integrations Manage** (`manage_integrations`). La configuration de l'intégration cloud nécessite des [autorisations de configuration distinctes pour AWS, Azure et Google Cloud][providers-9].
- Des identifiants en amont qui peuvent **appeler des modèles**, et pas seulement lire l'utilisation ou les métriques. Terminez toutes les approbations d'accès aux modèles requises dans le compte en amont.
- Un [jeton d'accès personnel ou jeton d'accès de service][providers-2] pour la vérification. Le titulaire du jeton et le périmètre de ses identifiants doivent tous deux autoriser `ai_gateway_usage`.

## Choisissez un compte de fournisseur {#choose-a-provider-account}

Le sélecteur de compte propose les fournisseurs disponibles pour l'organisation. Les capacités des fournisseurs et des modèles varient ; vérifiez les opérations sur le modèle sélectionné avant de choisir une API.

| Fournisseur | Paramètres de compte et de connexion |
|---|---|
| OpenAI | Compte d'intégration OpenAI avec une clé d'API permettant d'appeler les modèles requis. |
| Anthropic | Compte d'intégration Anthropic avec une clé d'API permettant d'appeler les modèles requis. |
| Azure OpenAI | Compte d'intégration Azure OpenAI configuré avec le nom de la ressource, la clé d'API, l'ID de déploiement et la version de l'API. |
| Amazon Bedrock | Compte d'intégration AWS activé pour Bedrock. Sélectionnez la **Region** utilisée pour l'inférence. |
| Vertex AI | Compte d'intégration Google Cloud avec accès à Vertex AI. Sélectionnez le **Project** et la **Location** utilisés pour l'inférence. |
| Azure AI Foundry | Enregistrement d'application d'intégration Azure et un **Foundry resource ID**. Consultez la section [Azure AI Foundry](#azure-ai-foundry). |
| Baseten | Compte d'intégration Baseten avec une clé d'API autorisée à appeler Baseten Model APIs. Une clé de métriques seule est insuffisante. |
| Fireworks AI | Compte d'intégration et clé d'API Fireworks AI. |
| Together AI | Compte d'intégration et clé d'API Together AI. |
| TypeSafe | Compte d'intégration et clé d'API pour les modèles System One, qui répondent à des questions typées sur l'état fourni au lieu de générer du texte de conversation. |
| Custom Provider | Compte d'intégration contenant une URL de base d'API HTTPS, une clé d'API et tous les en-têtes personnalisés requis. Consultez la section [Points de terminaison personnalisés](#custom-endpoints). |

### Ajouter un compte d'intégration {#add-an-integration-account}

Dans le sélecteur {{< ui >}}Account{{< /ui >}} du formulaire du fournisseur, sélectionnez un compte existant ou ouvrez {{< ui >}}+ Add new account{{< /ui >}} et choisissez le fournisseur. Enregistrez les paramètres d'intégration, puis revenez à la configuration d'AI Gateway.

Certains comptes utilisent une page d'intégration distincte :

- **Vertex AI** ouvre l'[intégration Google Cloud][providers-3], où vous configurez un compte de service avec un accès à Vertex AI.
- **Baseten** ouvre l'intégration Baseten, où vous configurez une clé autorisée à appeler Model APIs.
- **Azure AI Foundry** propose {{< ui >}}+ Set up the Azure integration{{< /ui >}}. Terminez la [configuration de l'intégration Azure][providers-4], revenez au formulaire et sélectionnez l'enregistrement de l'application.

Les identifiants d'intégration restent distincts de l'identifiant Datadog que l'application utilise pour appeler AI Gateway. Renouvelez les identifiants en amont dans les paramètres d'intégration.

## Ajouter un fournisseur {#add-a-provider}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][providers-5] et cliquez sur {{< ui >}}New provider account{{< /ui >}}.
2. Dans {{< ui >}}Details{{< /ui >}}, sélectionnez le compte d'intégration du fournisseur et terminez ses paramètres de connexion. Consultez la section [Choisir un compte de fournisseur](#choose-a-provider-account).
3. Saisissez un nom d'affichage et un slug unique, tel que `production-openai`. Le slug fait partie de chaque requête directe à un modèle. Le compte connecté et le slug ne peuvent pas être modifiés après la création.
4. Dans {{< ui >}}Models{{< /ui >}}, examinez {{< ui >}}Discovered models{{< /ui >}}. AI Gateway active automatiquement les modèles découverts chez le fournisseur. Les appelants ne peuvent les utiliser qu'après que vous leur avez accordé l'accès à l'étape {{< ui >}}Access{{< /ui >}}. [Ajoutez des modèles manuellement](#add-a-model-manually) si le fournisseur ne renvoie pas un modèle dont vous avez besoin.
5. Examinez le multiplicateur de coût. Il met à l'échelle les prix détectés automatiquement, et un prix personnalisé pour un modèle prévaut sur ce multiplicateur. Une fois le fournisseur créé, confirmez les prix dans [{{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][providers-6] avant de vous fier aux rapports de dépenses ou aux budgets.
6. Dans {{< ui >}}Access{{< /ui >}}, choisissez qui peut appeler les modèles du fournisseur. La valeur par défaut, {{< ui >}}Decide later{{< /ui >}}, crée le fournisseur sans accorder d'accès à quiconque : les requêtes renvoient HTTP `403` avec `no_permitted_target` jusqu'à ce qu'une politique d'accès ou la politique par défaut couvre les modèles du fournisseur. Consultez [Contrôler l'accès aux modèles][providers-7].
7. Dans {{< ui >}}Review{{< /ui >}}, vérifiez le compte, le slug, les modèles et les attributions d'accès, puis cliquez sur {{< ui >}}Create provider{{< /ui >}}.
8. Ouvrez le fournisseur enregistré et [vérifiez une requête de modèle](#verify-the-connection).

La découverte n'est pas un test d'inférence complet. Par exemple, Vertex AI peut lister un catalogue de modèles publics sans autorisation d'appeler des modèles dans le projet sélectionné. La découverte de déploiement Azure peut également réussir sans autorisations d'inférence suffisantes.

<!-- vale Datadog.headings = NO -->
### Azure AI Foundry {#azure-ai-foundry}
<!-- vale Datadog.headings = YES -->

Azure AI Foundry utilise l'enregistrement d'application de l'intégration Azure. Il s'agit d'un type de compte distinct d'Azure OpenAI.

Avant de créer le fournisseur, accordez à l'enregistrement d'application :

- **Monitoring Reader** sur l'abonnement Azure, pour découvrir les déploiements.
- **Foundry User** (nommé **Azure AI User** dans les anciens locataires) sur la ressource Foundry, pour appeler des modèles.

Dans le portail Azure, ouvrez la ressource Foundry, puis **Overview > JSON View > Resource ID**. Saisissez cette valeur dans {{< ui >}}Foundry resource ID{{< /ui >}}. Son format est :

```text
/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.CognitiveServices/accounts/<RESOURCE_NAME>
```

Utilisez l'ID de ressource parent, sans chemin `/projects/<PROJECT_NAME>` final. Les ID de projet basés sur un hub sous `Microsoft.MachineLearningServices/workspaces` ne sont pas pris en charge.

Le formulaire génère des commandes d'attribution de rôle Azure CLI pour le compte et la ressource sélectionnés. Exécutez-les avec une identité Azure autorisée à attribuer ces rôles. Les changements de rôle peuvent prendre quelques minutes à s'appliquer. Vérifiez la découverte et l'inférence une fois qu'ils ont pris effet.

### Endpoints personnalisés {#custom-endpoints}

Utilisez **Custom Provider** pour les endpoints qui acceptent les requêtes OpenAI Chat Completions, OpenAI Responses, Anthropic Messages ou System One. Voici les opérations disponibles dans le formulaire AI Gateway.

Les endpoints personnalisés s'authentifient avec une clé d'API de type bearer. Le champ {{< ui >}}Provider{{< /ui >}} dans l'éditeur de compte remplit uniquement une URL de base par défaut. AI Gateway ne l'utilise pas pour choisir un format de requête ou une méthode d'authentification : sélectionnez les formats de requête sous {{< ui >}}Supported operations{{< /ui >}} à l'étape 6.

1. Dans le sélecteur de compte, sélectionnez {{< ui >}}+ Add new account{{< /ui >}} > {{< ui >}}Custom Provider{{< /ui >}}.
2. Saisissez un {{< ui >}}Name{{< /ui >}} et sélectionnez une étiquette {{< ui >}}Provider{{< /ui >}}. L'éditeur de compte propose OpenAI, Anthropic, Gemini, Azure OpenAI, `AWS Bedrock` et Custom. Sélectionnez les formats de requête réels séparément à l'étape 6.
3. Définissez {{< ui >}}Base URL{{< /ui >}} sur l'URL de base de l'API HTTPS, incluant le chemin de base requis, par exemple `https://llm.example.com/v1`. AI Gateway découvre les modèles en appelant `GET <BASE_URL>/models`, l'endpoint doit donc implémenter l'API OpenAI [List models](https://platform.openai.com/docs/api-reference/models/list) et renvoyer `{"object": "list", "data": [{"id": "<MODEL_ID>", ...}]}`. Si ce n'est pas le cas, [ajoutez ses modèles manuellement](#add-a-model-manually).
4. Saisissez la valeur de {{< ui >}}API Key{{< /ui >}} pour le service en amont. Si le sélecteur {{< ui >}}Authentication{{< /ui >}} est affiché, sélectionnez {{< ui >}}API key{{< /ui >}} pour cette configuration.
5. Ajoutez tout {{< ui >}}Custom Headers{{< /ui >}} requis par l'endpoint, puis cliquez sur {{< ui >}}Save{{< /ui >}}.
6. De retour dans le formulaire du fournisseur AI Gateway, sélectionnez le compte enregistré. Sous {{< ui >}}Supported operations{{< /ui >}}, sélectionnez les formats de requête que cet endpoint accepte.
7. Examinez la découverte et tous les modèles manuels, puis terminez la création du fournisseur.

Les opérations sélectionnées deviennent les valeurs par défaut pour les modèles découverts et les modèles manuels nouvellement ajoutés. Déclarer une opération n'ajoute pas de prise en charge à l'endpoint en amont. Testez chaque format de requête dont l'application a besoin.

## Identifier les modèles dans les requêtes {#identify-models-in-requests}

AI Gateway distingue l'identifiant de modèle exposé à l'appelant de l'identifiant envoyé en amont :

| Paramètre | Objectif | Exemple |
|---|---|---|
| Slug du fournisseur | Identifie le compte du fournisseur AI Gateway. | `production-openai` |
| ID du modèle | Identifie un modèle au sein de ce fournisseur AI Gateway. | `approved-model` |
| ID du modèle du fournisseur | Identifie le modèle ou le déploiement en amont. Utilise par défaut **Model ID** lorsqu'il est vide. | `deployment-name` |

Pour ces exemples de valeurs, l'application envoie :

```json
{"model": "production-openai/approved-model"}
```

AI Gateway envoie `deployment-name` comme identifiant de modèle en amont. Utilisez le `<PROVIDER_SLUG>/<MODEL_ID>` complet du catalogue AI Gateway, plutôt que le seul identifiant en amont.

### Ajouter un modèle manuellement {#add-a-model-manually}

AI Gateway découvre les modèles d'un fournisseur à partir de sa liste de modèles. Ajoutez un modèle manuellement lorsqu'un modèle fourni par le fournisseur ne figure pas dans cette liste. Par exemple, OpenAI fournit `codex-auto-review`, le modèle utilisé par Codex pour les revues automatiques, mais ne le liste pas dans son API de modèles.

1. Dans la phase {{< ui >}}Models{{< /ui >}} du fournisseur, sous {{< ui >}}Manually add model{{< /ui >}}, cliquez sur {{< ui >}}Add model{{< /ui >}}.
2. Saisissez un {{< ui >}}Model ID{{< /ui >}} unique au sein du fournisseur.
3. Saisissez {{< ui >}}Provider model ID{{< /ui >}} s'il diffère de l'ID du modèle. Pour Vertex AI, le champ est {{< ui >}}Provider resource path{{< /ui >}} et prend le chemin du modèle de l'éditeur. N'incluez pas le projet ou l'emplacement, car AI Gateway les ajoute à partir des paramètres de connexion du fournisseur :

   ```text
   publishers/google/models/<PUBLISHER_MODEL_ID>
   ```

4. Sélectionnez les opérations prises en charge que le modèle en amont accepte, puis enregistrez le fournisseur.
5. Vérifiez l'état d'activation du modèle dans la section {{< ui >}}Models{{< /ui >}} du fournisseur et son prix dans Model catalog. Envoyez une requête pour vérifier le mappage.

Une entrée manuelle ne donne pas accès au modèle en amont ni aux appelants à AI Gateway. Configurez les deux avant de le tester.

## Vérifier la connexion {#verify-the-connection}

1. Ouvrez le fournisseur enregistré. Sous {{< ui >}}How to call this provider{{< /ui >}}, sélectionnez un modèle et un format de requête pour afficher un exemple généré.
2. Exécutez l'exemple avec les identifiants Datadog de l'application et l'endpoint AI Gateway pour le [site Datadog][providers-8] approprié. Pour un modèle qui prend en charge Chat Completions :

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "<PROVIDER_SLUG>/<MODEL_ID>",
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

3. Confirm a successful model response. Click {{< ui >}}View in Traces{{< /ui >}} and find the matching AI Gateway request by timestamp, caller, provider, and model.
4. Confirm the served destination and token usage. If the request succeeds but spend is missing, check model pricing separately.
5. Repeat with each operation the application uses. Success with one API does not verify another API, region, or model.

## Use subscription providers 

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les fournisseurs d'abonnement sont en Preview. Pour les activer pour votre organisation, contactez votre responsable de la réussite client.
{{< /callout >}}

Avec un fournisseur d'abonnement, les utilisateurs exécutent Claude Code et Codex via AI Gateway sur leurs propres abonnements Claude ou ChatGPT au lieu d'utiliser une clé d'API. Chaque utilisateur se connecte à l'agent de codage avec son propre compte, et Anthropic ou OpenAI facture l'utilisation à l'abonnement de cet utilisateur. AI Gateway applique des politiques d'accès et des limites de débit, attribue chaque requête à l'utilisateur Datadog qui l'a envoyée et enregistre la requête dans Agent Observability.

Les fournisseurs d'abonnement prennent en charge les agents de codage suivants :

| Agent de codage | Fournisseur | Abonnement requis |
|---|---|---|
| Claude Code | Anthropic | Claude Pro, Max, Team ou Enterprise |
| Codex | OpenAI | Un forfait ChatGPT incluant Codex |

**Remarque** : Les identifiants de l'API de la console Anthropic ne donnent pas accès à un abonnement Claude. Les requêtes envoyées avec une clé d'API Anthropic sont facturées par jeton.

Chaque utilisateur s'authentifie auprès d'AI Gateway avec son propre [jeton d'accès personnel][subscription-1] Datadog dans l'en-tête `dd-application-key`, et non avec une clé d'API ou une clé d'application. Pour plus de détails sur le fonctionnement des en-têtes, consultez la section [Authentifier les requêtes](/ai_gateway/requests/#authenticate-requests).

### Créer un fournisseur d'abonnement {#create-a-subscription-provider}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][subscription-2] et cliquez sur {{< ui >}}New provider account{{< /ui >}}.
2. À l'étape {{< ui >}}Details{{< /ui >}}, sélectionnez {{< ui >}}Use each person's own subscription instead of an integration account{{< /ui >}}. Vous ne pouvez pas modifier ce paramètre après avoir créé le fournisseur.
3. Dans {{< ui >}}Vendor{{< /ui >}}, sélectionnez {{< ui >}}Anthropic{{< /ui >}} pour Claude Code ou {{< ui >}}OpenAI{{< /ui >}} pour Codex. Pour prendre en charge les deux agents de codage, créez un fournisseur d'abonnement pour chaque éditeur.
4. Saisissez un nom de fournisseur et un slug unique. Claude Code et Codex envoient ce slug dans l'en-tête `x-ai-gateway-provider` pour acheminer les requêtes vers ce fournisseur.
5. Facultatif : à l'étape {{< ui >}}Models{{< /ui >}}, ajoutez des modèles pour définir des tarifs personnalisés pour les estimations de coûts ou limiter l'accès à des modèles spécifiques. Si vous n'ajoutez pas de modèles, les utilisateurs peuvent utiliser n'importe quel modèle inclus dans leur abonnement.
6. À l'étape {{< ui >}}Access{{< /ui >}}, choisissez qui peut utiliser le fournisseur. Consultez [Accorder l'accès à un fournisseur d'abonnement](#grant-access-to-a-subscription-provider).
7. Vérifiez la configuration et cliquez sur {{< ui >}}Create provider{{< /ui >}}.

Une fois le fournisseur créé, ouvrez-le pour copier ses paramètres Claude Code ou sa configuration Codex.

### Accorder l'accès à un fournisseur d'abonnement {#grant-access-to-a-subscription-provider}

Pour utiliser un fournisseur d'abonnement, un utilisateur doit disposer d'un accès via la [stratégie par défaut](/ai_gateway/access_control/#default-policy) ou une [stratégie d'accès](/ai_gateway/access_control/#access-policies). Accordez l'accès à l'étape {{< ui >}}Access{{< /ui >}} du fournisseur lors de sa création. Pour accorder l'accès ultérieurement, accédez à [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}][subscription-5] ou [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][subscription-4]. Choisissez les modèles couverts par l'accès :

- {{< ui >}}All models{{< /ui >}} : Tout modèle inclus dans l'abonnement de chaque utilisateur. Dans une politique, sélectionnez le fournisseur lui-même plutôt que des modèles individuels.
- {{< ui >}}Specific models{{< /ui >}} : Uniquement les modèles sélectionnés, même si l'abonnement d'un utilisateur en inclut davantage. Cette option apparaît après que vous avez ajouté des modèles au fournisseur. Dans une politique, sélectionnez les modèles individuels.

Une requête concernant un modèle auquel un utilisateur n'a pas accès renvoie le statut HTTP `403` avec le code d'erreur `no_permitted_target` et le message `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`.

### Configurer Claude Code {#set-up-claude-code}

Pointez Claude Code vers AI Gateway, puis connectez-vous avec votre compte Claude :

<div class="alert alert-warning">Avant de vous connecter, annulez le paramètre <code>ANTHROPIC_API_KEY</code> et <code>ANTHROPIC_AUTH_TOKEN</code> dans votre environnement et les paramètres de Claude Code, et supprimez le <code>apiKeyHelper</code> paramètre. Vérifiez toutes les sources de paramètres, y compris les paramètres gérés. Ces sources d'identifiants peuvent remplacer votre connexion à l'abonnement. Les requêtes envoyées avec une clé d'API Anthropic sont facturées par jeton.</div>

1. Ajoutez ce qui suit à votre fichier de paramètres utilisateur Claude Code, `~/.claude/settings.json`. Ne l'ajoutez pas à un fichier de paramètres de projet que vous placez sous gestion de versions du code source. Remplacez `<PERSONAL_ACCESS_TOKEN>` par votre [jeton d'accès personnel][subscription-1] Datadog et `<PROVIDER_SLUG>` par le slug du fournisseur d'abonnement Anthropic.

   ```json
   {
     "env": {
       "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
       "ANTHROPIC_CUSTOM_HEADERS": "dd-application-key: <PERSONAL_ACCESS_TOKEN>\nx-ai-gateway-provider: <PROVIDER_SLUG>"
     }
   }
   ```

   AI Gateway reads your personal access token from the `dd-application-key` header and removes the token before it forwards the request to Anthropic. The `x-ai-gateway-provider` header routes every request to the subscription provider. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

   To use environment variables instead, set `ANTHROPIC_BASE_URL` and `ANTHROPIC_CUSTOM_HEADERS`, with each header in `ANTHROPIC_CUSTOM_HEADERS` on its own line.

2. Start Claude Code, run `/login`, and sign in with your Claude account (not an Anthropic Console account).

To run Claude Code without an interactive sign-in, run `claude setup-token`, then set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable to the token that it prints. Store the token as a secret.

### Set up Codex 

Add AI Gateway as a model provider in Codex, then sign in with your ChatGPT account:

1. Add the following to your Codex configuration file, `~/.codex/config.toml`. Place `model_provider` before the first table in the file. Replace `<PROVIDER_SLUG>` with the slug of the OpenAI subscription provider.

   ```toml
   model_provider = "datadog"

   [model_providers.datadog]
   name = "Datadog AI Gateway"
   base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
   wire_api = "responses"
   requires_openai_auth = true
   env_http_headers = { "DD-APPLICATION-KEY" = "DD_PAT" }
   http_headers = { "x-ai-gateway-provider" = "<PROVIDER_SLUG>" }
   ```

   With `requires_openai_auth = true`, Codex sends your ChatGPT credentials in the `Authorization` header. Codex reads your personal access token from the `DD_PAT` environment variable and sends it in the `dd-application-key` header. AI Gateway removes the token before it forwards the request. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

2. Set the `DD_PAT` environment variable to your Datadog [personal access token][subscription-1].
3. Run `codex login` and sign in with your ChatGPT account. To sign in from another device, such as your phone, run `codex login --device-auth`.

### Verify subscription traffic 

1. Send a prompt from Claude Code or Codex.
2. Go to [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][subscription-3] and find the request under the subscription provider. To inspect its span, click a bar and select {{< ui >}}View traces{{< /ui >}}, or click a row in a ranking.
3. Confirm that the usage appears on the usage page of your Claude or ChatGPT plan.

### How AI Gateway handles subscription traffic 

- **Billing**: Anthropic or OpenAI bills each request to the subscription of the user who sent it. A subscription provider has no integration account, so AI Gateway never sends your organization's provider credentials with subscription traffic.
- **Models**: Without models on the provider, the vendor decides which models each user can use, based on their plan. Claude Code and Codex show their built-in model lists, which can include models that a user's access does not allow.
- **Cost**: Traces record an API-equivalent cost for models with a price, using any custom price you set. Models you don't add to the provider have no price and are recorded as unpriced. The recorded cost is not your subscription bill.
- **Budgets**: [Budgets](/ai_gateway/spend_controls/#set-budgets) don't count or block subscription traffic. If you select {{< ui >}}Track existing usage for current period{{< /ui >}} when you create a budget, its starting spend can include earlier subscription traffic.
- **Rate limits**: A [rate limit](/ai_gateway/spend_controls/#set-rate-limits) that matches subscription traffic counts it together with other matching traffic. In Enforce mode, the rate limit rejects subscription requests over the limit.
- **Routing rules**: A [routing rule](/ai_gateway/routing/) cannot include a subscription provider, and a destination for a [model served by any provider](/ai_gateway/routing/#model-served-by-any-provider) skips subscription providers. Instead, Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header.
- **Request formats**: An Anthropic subscription provider serves only Anthropic Messages, including token counting. An OpenAI subscription provider serves only OpenAI Responses, and sends requests to ChatGPT, not to the OpenAI API. A request in another format returns HTTP `400` with the `unsupported_operation` error code. AI Gateway never sends a subscription sign-in to another vendor.
- **Credentials**: AI Gateway does not check which vendor credential a client sends to a subscription provider. If a client sends an API key, such as `ANTHROPIC_API_KEY`, the vendor bills that key per token.
- **Activity**: On the [{{< ui >}}Overview{{< /ui >}}][subscription-3] page, subscription traffic appears with all other traffic. Filter by the subscription provider to see it separately. A vendor `401` or `429` response, such as for an expired sign-in or an exceeded plan limit, counts as a provider error.

### Troubleshoot subscription providers 

To check your setup without using a subscription, send a request without a sign-in to an Anthropic subscription provider. This request checks your personal access token, the provider slug, and access. Replace `<MODEL_ID>` with a Claude model ID that your access allows:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/messages" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -H "dd-application-key: <PERSONAL_ACCESS_TOKEN>" \
  -H "x-ai-gateway-provider: <PROVIDER_SLUG>" \
  -d '{"model": "<MODEL_ID>", "max_tokens": 16, "messages": [{"role": "user", "content": "Woof!"}]}'
```

If your setup is correct, Anthropic returns HTTP `401` with an `authentication_error`. This response is expected: AI Gateway accepted and forwarded the request, and Anthropic rejected it because the request has no subscription credentials. You are not billed for the request.

| Symptom | Cause | Fix |
|---|---|---|
| The subscription option doesn't appear, or creating the provider returns HTTP `403` with `subscription_providers_disabled`. | Subscription providers are not enabled for your organization. | Contact your Customer Success Manager. |
| A request returns HTTP `403` with `no_permitted_target`. | The user's access does not include the provider or the model. | Grant access to the whole provider or to the model. See [Grant access to a subscription provider](#grant-access-to-a-subscription-provider). |
| Claude Code shows `Failed to authenticate.` followed by `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`. | AI Gateway denied the model. Claude Code adds `Failed to authenticate.` to every `403` response, so the error is not a sign-in problem. | Grant access to the model or to the whole provider. |
| A request returns HTTP `400` with `model_not_found`. | The `x-ai-gateway-provider` slug doesn't match a configured provider. | Check the slug on the provider's page. |
| A request returns HTTP `400` with `unsupported_operation`. | The request used an API that the subscription provider doesn't serve. | Use Anthropic Messages with an Anthropic subscription provider, and OpenAI Responses with an OpenAI subscription provider. |
| Anthropic or OpenAI returns HTTP `401` during a session. | The subscription sign-in is missing or expired. | Sign in again: run `/login` in Claude Code, or run `codex login`. |
| Usage is billed per token instead of to the subscription. | Claude Code sends an API credential from `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, or `apiKeyHelper`. | Remove the setting, then sign in with `/login`. |
| Saving a routing rule fails with `is a subscription provider, which callers reach by pinning it rather than through a routing rule`. | Routing rules cannot include a subscription provider. | Remove the provider from the rule. Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header. |
| Codex logs `failed to refresh available models`. | AI Gateway does not return Codex's model list. | No action is needed. Codex uses its built-in model list. |

## Manage providers 

AI Gateway supports these model families on each provider. It also supports custom OpenAI-compatible endpoints.

| Model family | OpenAI | Anthropic | Google Cloud Vertex AI | Amazon Bedrock | Azure OpenAI |
|---|:---:|:---:|:---:|:---:|:---:|
| OpenAI GPT | {{< X >}} | | | {{< X >}} | {{< X >}} |
| Anthropic Claude | | {{< X >}} | {{< X >}} | {{< X >}} | |
| Gemini | | | {{< X >}} | | |

Les modèles Gemini ne sont disponibles que via les fournisseurs Google Cloud Vertex AI. AI Gateway ne prend pas en charge l'API Gemini (`generativelanguage.googleapis.com`) en tant que fournisseur et ne prend pas en charge l'API Gemini Interactions sur Vertex AI.

Ouvrez un fournisseur dans la liste pour examiner sa connexion, ses modèles, ses requêtes générées et son trafic. Cliquez sur {{< ui >}}Edit provider{{< /ui >}} pour modifier son nom d'affichage ou ses paramètres de modèle. Gérez l'accès des appelants via des politiques d'accès.

Le slug, le type de fournisseur, le compte d'intégration et la configuration de connexion ne peuvent pas être modifiés après la création du fournisseur. Pour passer à un autre compte d'intégration ou à un autre slug, créez un autre fournisseur, vérifiez-le, puis mettez à jour les applications dépendantes et les règles de routage. Avant de supprimer un fournisseur, examinez l'impact sur les dépendances indiqué dans la confirmation. Un modèle de décision choisit la destination pour une règle de routage intelligent. Si une règle utilise ce fournisseur comme modèle de décision, sélectionnez un autre modèle de décision avant de supprimer le fournisseur.

### Diagnostiquer les problèmes de connexion {#diagnose-connection-problems}

| Symptôme | Vérification |
|---|---|
| Le compte est manquant ou indisponible. | Vérifiez qu'il est enregistré dans la même organisation Datadog, activé pour l'intégration et disponible pour cette charge de travail. |
| La découverte des modèles échoue. | Ouvrez les détails du statut du fournisseur. Examinez le statut en amont et la correction suggérée, puis utilisez {{< ui >}}Open integration{{< /ui >}} pour mettre à jour les informations d'identification lorsqu'elles sont disponibles. |
| La découverte fonctionne, mais l'inférence échoue. | Vérifiez les autorisations d'appel en amont, les approbations de modèle, la configuration de déploiement, la région et le projet. Pour Foundry, confirmez les deux rôles Azure. |
| Le mauvais modèle est demandé. | Comparez le champ AI Gateway Model ID au champ Provider model ID en amont ou au chemin de ressource Vertex. |
| AI Gateway renvoie le code HTTP `401` ou `403`. | Vérifiez `ai_gateway_usage`, le périmètre des informations d'identification et la politique d'accès pour le modèle ou la route demandés. |
| Un format de requête échoue. | Vérifiez les opérations prises en charge par le modèle et les capacités de l'endpoint en amont. |

Le statut du fournisseur est mis à jour après la synchronisation du modèle ou les requêtes AI Gateway. Examinez l'horodatage et les détails de l'erreur, puis vérifiez une requête réelle après avoir corrigé la connexion.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[providers-1]: /ai_gateway/getting_started/#prerequisites
[providers-2]: /ai_gateway/requests/#authenticate-requests
[providers-3]: /integrations/google_cloud_platform/
[providers-4]: /integrations/azure/
[providers-5]: https://app.datadoghq.com/llm/gateway/providers
[providers-6]: https://app.datadoghq.com/llm/gateway/model-catalog
[providers-7]: /ai_gateway/access_control/
[providers-8]: /getting_started/site/
[providers-9]: /account_management/rbac/permissions/#integrations
[subscription-1]: /account_management/personal-access-tokens/
[subscription-2]: https://app.datadoghq.com/llm/gateway/providers
[subscription-3]: https://app.datadoghq.com/llm/gateway
[subscription-4]: https://app.datadoghq.com/llm/gateway/access
[subscription-5]: https://app.datadoghq.com/llm/gateway/governance/general