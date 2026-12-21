---
description: Connectez un fournisseur, authentifiez-vous, envoyez votre première requête
  de modèle et vérifiez-la dans Agent Observability.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Démarrer avec AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en version préliminaire.
{{< /callout >}}

## Prérequis {#prerequisites}

- Accès à la version préliminaire d'AI Gateway pour votre organisation Datadog.
- Un rôle Datadog avec les autorisations `ai_gateway_config_read` et `ai_gateway_config_write` pour configurer les fournisseurs, les règles de routage, les budgets et les limites de débit d'AI Gateway.
- Un [compte d'intégration][1] pour un fournisseur pris en charge, tel qu'OpenAI, Azure OpenAI, Anthropic, Amazon Bedrock ou Vertex AI. [Voir tous les fournisseurs pris en charge](/ai_gateway/providers/#choose-a-provider-account).
- Un identifiant pour l'utilisateur ou le compte de service qui envoie les requêtes. Le mandant et le périmètre des identifiants doivent autoriser `ai_gateway_usage`, et une politique d'accès aux modèles ou la politique par défaut doit autoriser le modèle ou la règle de routage demandés. Consultez [Authentifier les requêtes](/ai_gateway/requests/#authenticate-requests) et [Contrôler l'accès aux modèles](/ai_gateway/access_control/).

## Ajouter un fournisseur {#add-a-provider}

[Connectez un fournisseur](/ai_gateway/providers/#add-a-provider) et examinez les modèles disponibles via son compte d'intégration.

## Authentifier les requêtes {#authenticate-requests}

[Choisissez un jeton d'accès personnel ou un jeton d'accès de service](/ai_gateway/requests/#authenticate-requests). L'appelant et le périmètre des identifiants doivent autoriser `ai_gateway_usage`, et une [politique d'accès aux modèles](/ai_gateway/access_control/) doit autoriser le modèle ou la règle de routage demandés.

## Envoyer une requête {#send-a-request}

Le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur cette page met à jour le host. Envoyez des requêtes à l'URL de base d'AI Gateway pour votre [site Datadog][12] ({{< region-param key="dd_site_name" >}}) :

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Transmettez le modèle en tant que `<PROVIDER_SLUG>/<MODEL_ID>` dans le champ `model`. L'exemple suivant utilise l'API Responses d'OpenAI :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -d '{"model": "<PROVIDER_SLUG>/<MODEL_ID>", "input": "Woof!"}'
```

## Vérifier la requête {#verify-the-request}

1. Vérifiez la réponse HTTP et confirmez le modèle qui a traité la requête.
2. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][3] pour voir les requêtes, les jetons, les dépenses, les erreurs et la latence pour la plage horaire sélectionnée.
3. Pour inspecter le span AI Gateway, ouvrez les [traces Agent Observability][4], qui affichent l'application `datadog-ai-gateway`. Par défaut, toutes les traces provenant d'AI Gateway apparaissent sous cette application. Pour modifier cela, envoyez l'en-tête de requête `x-dd-tag-ml_app: <VALUE>`. Le contenu enregistré dans le span dépend de votre paramètre de [capture de données](/ai_gateway/security/#configure-data-capture).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/
[3]: https://app.datadoghq.com/llm/gateway
[4]: https://app.datadoghq.com/llm/traces?query=%40ml_app%3Adatadog-ai-gateway
[12]: /fr/getting_started/site/