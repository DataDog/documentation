---
description: Diagnostiquez les échecs d'authentification, les limites de dépenses
  et de débit, les modèles indisponibles, les traces manquantes et les erreurs de
  passerelle.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Résoudre les problèmes d'AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

## Réponses 401 ou 403 {#401-or-403-responses}

- Confirmez que l'identifiant est valide pour la même organisation et le même site Datadog que l'URL de base.
- Confirmez que l'utilisateur ou le compte de service et le périmètre de l'identifiant autorisent `ai_gateway_usage`.
- Confirmez qu'une politique d'accès ou la politique par défaut autorise cet utilisateur ou ce compte de service à utiliser le modèle ou la règle de routage demandés.
- Envoyez un jeton d'accès personnel ou un jeton d'accès de service dans l'en-tête `Authorization: Bearer`. Écrivez le schéma exactement `Bearer` et n'envoyez pas le jeton dans l'en-tête `x-api-key`.
- Pour un agent de codage connecté avec un [abonnement](/ai_gateway/providers/#use-subscription-providers), envoyez un jeton d'accès personnel, et non une clé d'application, dans l'en-tête `dd-application-key`.
- Une `401` ou `403` peut également provenir du fournisseur de modèle, par exemple lorsqu'une clé de fournisseur est révoquée. Cette réponse contient le corps du fournisseur et aucun en-tête `X-Ai-Gateway-Error-Code`. Vérifiez le compte d'intégration du fournisseur.

## Réponses 402 {#402-responses}

Les budgets en mode Block ont bloqué toutes les destinations pour la requête. Examinez les filtres, les dépenses suivies et la fenêtre du budget sur la page [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9]. AI Gateway utilise une solution de repli lorsqu'un budget bloque une destination et qu'une autre destination reste disponible.

## Réponses 429 {#429-responses}

- Si la réponse inclut `X-Ai-Gateway-Error-Code: gateway_rate_limit`, une [limite de débit](/ai_gateway/spend_controls/#set-rate-limits) d'AI Gateway en mode Enforce a rejeté la requête. Utilisez l'en-tête `X-Ai-Gateway-Ratelimit-Id` pour trouver la règle sur la page [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15]. Réessayez une fois la durée `Retry-After` écoulée.
- Si la réponse inclut `X-Ai-Gateway-Error-Code: gateway_concurrency_limit`, votre organisation a trop de requêtes AI Gateway en cours simultanément. Réessayez après le délai indiqué dans `Retry-After`.
- Si la réponse n'inclut pas `X-Ai-Gateway-Error-Code`, le fournisseur de modèle a renvoyé le `429`. Vérifiez les limites de débit du fournisseur pour votre compte, ou ajoutez une [destination de secours](/ai_gateway/routing/#fallback-behavior) chez un autre fournisseur.

## Modèle indisponible {#model-unavailable}

- Vérifiez la valeur exacte de `<PROVIDER_SLUG>/<MODEL_ID>` ou `router/<RULE_SLUG>`.
- Confirmez que le modèle est détecté ou ajouté manuellement chez le fournisseur, et qu'il prend en charge l'opération que vous avez appelée.
- Confirmez qu'une politique d'accès ou la politique par défaut autorise l'accès à ce fournisseur et à ce modèle.

Un modèle disponible auprès du fournisseur en amont peut ne pas être activé auprès de votre fournisseur AI Gateway.

## Requête non visible dans Agent Observability {#request-not-visible-in-agent-observability}

Confirmez la plage horaire et l'organisation, et vérifiez que la requête a bien atteint AI Gateway. Vérifiez le statut HTTP et le corps de la réponse. AI Gateway n'écrit pas de span pour une requête qu'il rejette avant de sélectionner une destination: échecs d'authentification, requêtes mal formées, modèle inconnu (`model_not_found`), en-tête `x-ai-gateway-team` rejeté et règle de routage que l'appelant ne peut pas utiliser. Un span peut mettre jusqu'à une minute à apparaître. Les spans incluent le contenu de l'invite et de la réponse uniquement lorsque la capture complète s'applique à la requête.

## Codes d'erreur {#error-codes}

Les erreurs générées par AI Gateway incluent l'en-tête de réponse `X-Ai-Gateway-Error-Code`. Pour OpenAI et Anthropic, le même code se trouve dans le champ `error.code` du corps de la réponse. Pour Gemini, lisez le code à partir de l'en-tête. Le `error.code` de Gemini est le code d'état HTTP numérique.

Deux cas ne comportent pas d'en-tête de code d'erreur. Les échecs d'authentification renvoient le code HTTP `401` avec le corps `{"errors": ["Unauthorized"]}`. Sur une requête en flux, une erreur qui survient après qu'AI Gateway a commencé la réponse arrive sous forme d'événement d'erreur dans le flux.

Une réponse `4xx` ou `5xx` du fournisseur conserve son code de statut d'origine et n'inclut pas `X-Ai-Gateway-Error-Code`. Sur une requête traduite, AI Gateway renvoie le corps de l'erreur au format de l'API que vous avez appelée. Sinon, le corps est celui du fournisseur. Ces réponses ne sont pas listées ci-dessous.

La liste suivante indique le code d'état HTTP qu'AI Gateway renvoie avec chaque valeur `X-Ai-Gateway-Error-Code` et la signification du code. Lorsqu'une entrée répertorie trois codes d'état HTTP, ils s'appliquent à OpenAI, Anthropic et Gemini, dans cet ordre.

`invalid_gateway_team`
: HTTP `400`. `x-ai-gateway-team` est vide, répété ou n'est pas un slug d'équipe Datadog valide.

`gateway_team_forbidden`
: HTTP `403`. L'appelant n'est pas membre de l'équipe Datadog sélectionnée.

`gateway_team_user_required`
: HTTP `403`. La sélection d'une équipe nécessite une identité d'utilisateur Datadog. Un jeton d'accès de service sans contexte utilisateur ne peut pas sélectionner d'équipe.

`gateway_team_unavailable`
: HTTP `503`. L'appartenance à l'équipe Datadog n'a pas pu être vérifiée. Réessayez la requête.

`gateway_rate_limit`
: HTTP `429`. Une [limite de débit](/ai_gateway/spend_controls/#set-rate-limits) de la passerelle a été dépassée. La réponse définit également `Retry-After`, `X-Ai-Gateway-Ratelimit-Id` et `X-Ai-Gateway-Ratelimit-{Limit,Remaining,Reset}-<METRIC>`. Pour les rejets sur une fenêtre plus longue, `X-Ai-Gateway-Ratelimit-Window` identifie la fenêtre. Une réponse `429` d'un fournisseur ne contient pas de `X-Ai-Gateway-Error-Code`.

`gateway_concurrency_limit`
: HTTP `429`. Votre organisation a trop de requêtes AI Gateway en cours simultanément. La réponse définit `Retry-After`. Réessayez après la fin d'une requête.

`rate_limit_pricing_unavailable`
: HTTP `400`. Une limite de débit basée sur les dépenses correspondante, en mode Enforce, s'applique, mais AI Gateway n'a pas de prix pour le modèle cible. OpenAI, Anthropic et Gemini renvoient HTTP `400` ; Gemini utilise le statut canonique `FAILED_PRECONDITION`. Définissez un prix utilisable pour un modèle facturé par jeton dans [{{< ui >}}Model Catalog{{< /ui >}}][11]. Vous pouvez également choisir un modèle dont le prix est défini ou basculer la limite de débit en mode Alert.

`budget_exceeded`
: HTTP `402`. Un budget AI Gateway correspondant est épuisé pour la période en cours. OpenAI, Anthropic et Gemini renvoient tous HTTP `402`. Sur Gemini, le statut canonique est `FAILED_PRECONDITION`. Ne réessayez pas automatiquement. Augmentez le budget ou attendez la réinitialisation de la fenêtre.

`budget_pricing_unavailable`
: HTTP `400`. Un budget correspondant en mode Block s'applique, mais AI Gateway n'a pas de prix pour le modèle cible ; il ne peut donc pas comptabiliser le coût de la requête. Définissez un prix personnalisé pour le modèle dans [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][11], ou basculez le budget en mode Alert-only.

`model_not_found`
: HTTP `400`. L'identifiant du modèle, du routeur ou du fournisseur de la requête ne correspond à aucune cible connue. Recherchez un modèle inconnu, un slug de fournisseur inconnu, une règle de routage inconnue ou un identifiant vide ou mal formé. Le `message` indique si le préfixe `<PROVIDER_SLUG>/` ou `router/` manque au modèle. Sinon, il n'indique pas quel identifiant a échoué. Un slug de fournisseur qui n'est pas configuré, dans le préfixe du modèle ou dans l'en-tête `x-ai-gateway-provider`, renvoie également ce code. Les clients qui gèrent déjà le code `model_not_found` d'OpenAI continuent de fonctionner.

`bad_request`
: HTTP `400`. Une requête mal formée qu'AI Gateway a rejetée avant son acheminement, telle qu'un corps JSON invalide, un filtre de catégorie invalide ou une action inconnue. Utilisez `message` pour voir laquelle.

`request_too_large`
: HTTP `413`. Le corps de la requête dépasse la limite de 64 MiB.

`unsupported_operation`
: HTTP `400`. Aucune cible éligible ne prend en charge l'opération demandée, par exemple un champ Responses qu'aucun traducteur ne peut mapper.

`websocket_not_supported`
: HTTP `426`. Une requête `GET /responses`, telle qu'une connexion WebSocket Codex, a été rejetée. AI Gateway ne prend en charge OpenAI Responses que via `POST /responses`. Les réponses peuvent être mises en mémoire tampon ou diffusées en continu avec `stream: true`. Dans Codex, définissez `supports_websockets=false` pour le fournisseur AI Gateway.

`session_destination_unavailable`
: HTTP `409`. La session de la requête est épinglée à une destination qui ne peut plus la servir, par exemple parce que la destination a été supprimée de la règle de routage. La réponse définit `X-Should-Retry: false`. Démarrez une nouvelle conversation avec un nouvel ID de session. Consultez [Destination de session indisponible](/ai_gateway/routing/#session-destination-unavailable).

`no_eligible_target`
: HTTP `400`. Chaque cible a été refusée, pour différentes raisons. Par exemple, l'une dépasse le budget et une autre est soumise à une limite de débit, n'a pas de tarif ou n'est pas autorisée. Vérifiez les budgets, les limites de débit, la tarification et l'accès pour chaque destination de la règle de routage.

`no_permitted_target`
: HTTP `403`. Chaque cible éligible a été refusée par une politique d'accès. L'appelant ne peut atteindre aucune d'entre elles sans modification de la politique. Ne réessayez pas.

`zdr_no_eligible_target`
: HTTP `400`. Votre organisation exige une rétention de données nulle, et aucune des cibles éligibles de la requête ne remplit cette condition. Il s'agit d'un problème de configuration. Ne réessayez pas. Ce code s'applique uniquement aux organisations ayant activé la rétention de données nulle.

`zdr_requirement_unavailable`
: HTTP `503` (OpenAI) / `504` (Anthropic) / `503` (Gemini). L'exigence de rétention de données nulle n'a pas pu être lue. Ce problème est temporaire. Réessayez la requête. Ce code s'applique uniquement aux organisations ayant activé la rétention de données nulle.

`guardrail_violation`
: HTTP `422` (OpenAI) / `400` (Anthropic). Une barrière de sécurité en mode Block unsafe a refusé la requête ou sa réponse. Consultez [Appliquer des barrières de sécurité](/ai_gateway/security/#apply-guardrails).

`guardrail_unavailable`
: HTTP `422` (OpenAI) / `400` (Anthropic). AI Guard n'a pas pu évaluer une requête couverte par une barrière de sécurité en mode Block unsafe. Consultez [Appliquer des barrières de sécurité](/ai_gateway/security/#apply-guardrails).

`config_error`
: HTTP `500`. Une règle de routage est mal configurée : cycle de résolution, limite d'expansion ou règle non valide. Contactez le [support Datadog][14].

`upstream_timeout`
: HTTP `504` (OpenAI, Anthropic et Gemini). Chaque cible amont éligible a été testée et la dernière tentative n'a pas reçu de réponse à temps.

`upstream_unreachable`
: HTTP `500` / `500` / `503`. La connexion au fournisseur a échoué (refus, réinitialisation, problème DNS ou TLS) ou a été interrompue en cours de réponse.

`provider_credentials_error`
: HTTP `500` / `500` / `503`. AI Gateway n'a pas pu charger ou appliquer les identifiants de fournisseur configurés pour votre organisation. Il ne s'agit pas du jeton d'accès personnel ou du jeton d'accès de service Datadog. Vérifiez le compte d'intégration du fournisseur.

`upstream_error`
: HTTP `500` / `500` / `503`. Toute autre défaillance en amont avant une réponse du fournisseur. Également utilisé lorsque toutes les cibles ont échoué sans code plus spécifique.

`internal_error`
: HTTP `500`. Une erreur interne non classée. Contactez le [support Datadog][14] et incluez les en-têtes de réponse, l'horodatage et l'identifiant du modèle. N'envoyez pas l'en-tête `Authorization`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[11]: https://app.datadoghq.com/llm/gateway/model-catalog
[14]: https://www.datadoghq.com/support/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits