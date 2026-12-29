---
description: Appliquez des garde-fous au trafic de l'AI Gateway et contrôlez le contenu
  des invites et des réponses enregistrées grâce aux paramètres par défaut et aux
  remplacements de capture de données.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
- link: /llm_observability/data_governance/access_control/
  tag: Documentation
  text: Data Access Control dans Agent Observability
title: Security et capture de données dans AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en Preview.
{{< /callout >}}

Avant de commencer, consultez les [prérequis AI Gateway](/ai_gateway/getting_started/#prerequisites).

## Appliquer des garde-fous {#apply-guardrails}

Les garde-fous évaluent le trafic LLM pris en charge dans AI Gateway. Les garde-fous sont alimentés par des [politiques AI Guard][ai_guard-1] : un garde-fou attache une politique AI Guard à tout le trafic ou à une règle de routage. Utilisez **Monitor only** pour observer les décisions de politique, puis sélectionnez **Block unsafe** pour les appliquer. La politique définit ce qu'AI Guard détecte ; le garde-fou définit quel trafic il évalue et comment AI Gateway gère le résultat.

Pour le trafic de l'AI Gateway, l'**AI Gateway Action** du garde-fou contrôle si une `DENY` arrête la requête, indépendamment du **Enforcement mode** de la politique. Un garde-fou **Monitor only** permet à la requête de se poursuivre même lorsque la politique est définie sur **Block unsafe**. Un garde-fou **Block unsafe** bloque une `DENY` même lorsque la politique est définie sur **Monitor only**.

Commencez par un garde-fou sur une règle de routage de test avant d'appliquer une politique à l'échelle de l'organisation.

### Prérequis {#prerequisites}

- Remplissez les [prérequis AI Gateway][ai_guard-2] et configurez un modèle ou une règle de routage accessible.
- Les garde-fous sont activés par organisation pendant la Preview. Si {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}} n'est pas visible, contactez votre responsable de la réussite client.
- Pour gérer les garde-fous, disposez des autorisations `ai_gateway_config_read` et `ai_gateway_config_write`. Pour attacher une politique à une règle de routage, vous devez également disposer des accès View et Edit à cette règle.
- Pour sélectionner une politique, disposez de **AI Guard View** (`ai_guard_view`). Pour créer ou modifier une politique, disposez également de **AI Guard Write** (`ai_guard_write`). Voir [Autorisations AI Guard][ai_guard-3].
- Le **même identifiant utilisé pour appeler AI Gateway** doit autoriser à la fois **AI Gateway Usage** (`ai_gateway_usage`) et **AI Guard Evaluate** (`ai_guard_evaluate`). L'utilisateur ou le compte de service appelant ainsi que le périmètre des identifiants doivent autoriser ces actions. Les autorisations d'un administrateur n'accordent pas d'accès d'évaluation aux identifiants d'une application.

### Choisissez le périmètre du garde-fou {#choose-the-guardrail-scope}

| Cible | Trafic évalué |
|---|---|
| **Everything** | Toutes les requêtes AI Gateway sans garde-fou spécifique à une route. Il s'agit de la valeur par défaut de l'organisation. |
| **Route** | Requêtes envoyées à la règle de routage sélectionnée, telle que `router/support-assistant`. |

Un garde-fou spécifique à une route remplace la valeur par défaut de l'organisation pour cette route. Les politiques ne se cumulent pas. La règle de routage initialement demandée par l'appelant détermine le garde-fou. Cette sélection s'applique également aux règles de routage imbriquées et aux destinations de secours.

### Créer un garde-fou {#create-a-guardrail}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}][ai_guard-4] et cliquez sur {{< ui >}}New guardrail{{< /ui >}}.
2. Sous {{< ui >}}Target{{< /ui >}}, sélectionnez {{< ui >}}Everything{{< /ui >}}, ou sélectionnez {{< ui >}}Route{{< /ui >}} et choisissez une règle de routage.
3. Sélectionnez une {{< ui >}}Existing policy{{< /ui >}}. Pour créer une politique :
   1. Saisissez un {{< ui >}}New policy name{{< /ui >}}. Les noms de politique AI Gateway utilisent le préfixe `datadog-ai-gateway.`.
   2. Cliquez sur {{< ui >}}Create in AI Guard{{< /ui >}} pour ouvrir l'éditeur de politique.
   3. Configurez et enregistrez la politique. Pour les paramètres de détection, consultez [Configurer les politiques AI Guard][ai_guard-1].
   4. Revenez au formulaire du garde-fou, cliquez sur {{< ui >}}Refresh policy list{{< /ui >}} et sélectionnez la politique enregistrée.
4. Sous {{< ui >}}AI Gateway Action{{< /ui >}}, sélectionnez explicitement {{< ui >}}Monitor only{{< /ui >}} ou {{< ui >}}Block unsafe{{< /ui >}}. Le formulaire utilise {{< ui >}}Block unsafe{{< /ui >}} par défaut.
5. Cliquez sur {{< ui >}}Attach policy{{< /ui >}}. Examinez la cible et la politique enregistrées, puis suivez les étapes de la section [Vérifier le garde-fou](#verify-the-guardrail).

Pour modifier un garde-fou, attachez à nouveau une politique à la même cible. Le nouveau garde-fou remplace le précédent. Laissez les modifications de configuration se propager avant de vérifier les nouvelles requêtes.

### Choisir une action {#choose-an-action}

| Action | Comportement |
|---|---|
| **Monitor only** | Évalue le contenu de l'invite pris en charge de manière asynchrone. Les refus de politique et les résultats concernant les données sensibles ne bloquent pas la requête du modèle. Les réponses ne sont pas évaluées. |
| **Block unsafe** | Évalue le contenu de l'invite pris en charge avant d'appeler le modèle. Les refus de politique bloquent la requête. Évalue également les sorties de Chat Completions réussies et mises en mémoire tampon avant de les renvoyer. |

Pour un garde-fou créé dans l'interface utilisateur d'AI Gateway, **Block unsafe** bloque également les résultats concernant les données sensibles. Il refuse les requêtes lorsqu'un délai d'attente de l'évaluateur, une erreur réseau ou une erreur de serveur empêche l'évaluation. **Monitor only** permet à ces résultats et aux échecs de disponibilité de l'évaluateur de passer.

Les garde-fous créés en dehors de l'interface utilisateur d'AI Gateway peuvent avoir des paramètres enregistrés différents concernant les données sensibles ou les erreurs de l'évaluateur. Le fait d'attacher à nouveau la politique dans l'interface utilisateur applique le comportement décrit ci-dessus.

Dans **Block unsafe**, d'autres échecs peuvent également empêcher les requêtes d'aboutir. Il s'agit notamment des erreurs d'autorisation d'évaluation, du contenu non pris en charge, des résultats non valides, des charges utiles d'évaluation trop volumineuses et des limites de débit de l'évaluateur. Une évaluation ayant échoué est différente d'un refus de politique. Consultez la section [Dépannage](#troubleshooting).

### Couverture de l'évaluation {#evaluation-coverage}

| API de requête | Évaluation de l'invite | Évaluation de la réponse |
|---|---|---|
| OpenAI Chat Completions | Contenu de conversation en texte brut pris en charge pour les requêtes mises en mémoire tampon et en streaming. | Sortie mise en mémoire tampon réussie dans **Block unsafe**. |
| OpenAI Responses | Entrée et instructions en texte brut explicites prises en charge pour les requêtes mises en mémoire tampon et en streaming. | Non évalué. |
| Anthropic Messages | Entrée de texte prise en charge pour les requêtes mises en mémoire tampon et en streaming. | Non évalué. |
| Native Gemini | Non évalué. | Non évalué. |

La sortie en flux n'est pas évaluée. AI Guard n'évalue pas les définitions d'outils, les appels d'outils ou les résultats d'outils pour les requêtes AI Gateway. Une requête contenant uniquement du contenu d'outil peut ignorer l'évaluation car elle ne contient aucun texte pris en charge. Les médias non pris en charge, tels que les images ou l'audio, peuvent entraîner un refus dans **Block unsafe**.

Une réponse de modèle réussie ne prouve pas à elle seule qu'AI Guard a évalué la requête. Vérifiez le span AI Gateway correspondant pour confirmer que l'évaluation est terminée.

#### Analyse des données sensibles {#sensitive-data-scanning}

Configurez l'[analyse des données sensibles][ai_guard-5] dans la politique AI Guard. Pour une barrière de sécurité créée dans l'interface utilisateur d'AI Gateway, **Monitor only** enregistre les résultats sans bloquer, et **Block unsafe** bloque les résultats liés aux données sensibles.

Les barrières de sécurité ne masquent pas le contenu. Une requête autorisée n'est pas une requête masquée. Le [masquage des données sensibles][ai_guard-9] d'AI Guard prend en charge les appels directs au SDK et l'API HTTP. AI Gateway n'applique pas ces masquages au contenu qu'il transfère.

#### Capture et évaluation des données {#data-capture-and-evaluation}

La [capture de données d'AI Gateway][ai_guard-6] contrôle le contenu des invites et des réponses enregistré dans Agent Observability. **Metadata only** ne désactive pas les barrières de sécurité : AI Gateway envoie toujours le contenu pris en charge à AI Guard pour évaluation. Choisissez séparément le paramètre de capture et l'action de la barrière de sécurité.

### Vérifier la barrière de sécurité {#verify-the-guardrail}

Utilisez du contenu synthétique et une règle de routage isolée. Évitez de modifier une barrière de sécurité à l'échelle de l'organisation pour tester son application.

1. Créez une politique AI Guard dédiée. Ajoutez une [règle personnalisée][ai_guard-7] qui refuse un mot-clé de test inoffensif tel que `gatewayguardtest` dans le dernier message évalué.
2. Associez la politique à la route de test en sélectionnant explicitement **Monitor only**.
3. Envoyez une requête de Chat Completions mise en mémoire tampon à la route de test en utilisant les identifiants de l'application :

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "router/<TEST_ROUTE_SLUG>",
       "stream": false,
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

4. Confirm the request succeeds. In [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][ai_guard-8], follow the request into Agent Observability and check that prompt evaluation completed with an `ALLOW` decision.
5. Change the last message to `Reply briefly to gatewayguardtest.` and repeat the request. Confirm that the model request continues and prompt evaluation completes with `DENY`. A skipped or failed evaluation does not verify monitoring.
6. Change the guardrail action to **Block unsafe**, save, and repeat the keyword request. For this Chat Completions request, expect HTTP `422` and `guardrail_violation` in both the `X-Ai-Gateway-Error-Code` header and the response's `error.code`. Confirm a completed prompt denial in the matching span.
7. Repeat the harmless request and confirm it still succeeds. This distinguishes selective enforcement from a credential, model-access, or evaluator failure.
8. Remove the temporary rule. To return the target to its previous behavior, attach the policy again with the original action.

Match the route, caller, and timestamp when reviewing evaluation evidence. For streaming, Responses, and Anthropic traffic, verify prompt coverage separately; this procedure does not prove output evaluation for those request types.

### Troubleshooting 

| Symptom | Check |
|---|---|
| The policy is missing from the selector. | Confirm **AI Guard View**, check the `datadog-ai-gateway.` policy-name prefix, and refresh the policy list after saving in AI Guard. |
| Evaluation fails for an application's credential. | Confirm that both the principal and credential scope permit `ai_gateway_usage` and `ai_guard_evaluate`. |
| A request succeeds without an evaluation. | Check the requested route's effective guardrail, supported API and content, and whether the evaluation completed asynchronously. Without a guardrail, AI Guard does not evaluate the request. |
| A request returns `guardrail_violation`. | AI Guard denied evaluated content, or a sensitive-data finding triggered blocking. Inspect the evaluation decision. |
| A request returns `guardrail_unavailable`. | AI Gateway could not complete a required evaluation. Check permission, payload, supported content, and evaluator availability. This code does not mean that unsafe content was detected. |
| A monitoring request is refused. | Check for errors resolving the guardrail or policy. **Monitor only** allows findings from an evaluated policy; it does not bypass configuration errors or other AI Gateway controls. |

When a guardrail refuses an AI Gateway request, OpenAI-compatible requests return HTTP `422` and native Anthropic requests return HTTP `400`. Inspect `X-Ai-Gateway-Error-Code` to distinguish a policy violation from an unavailable evaluation.

## Configure data capture 

AI Gateway records supported inference requests in Agent Observability. Requests rejected before processing, such as authentication failures or malformed request bodies, might not appear there. The data capture mode controls whether a span includes prompt and response content.

There are two capture modes. **Metadata only** can optionally add *capture items*, which are the only extra detail it records. Each item is either *structure* (the shape of the conversation, such as which tools were called and the role of each message) or *counts* (numbers, such as how many tool calls happened or how large the tool results were). No item records conversation text.

| Mode | What is recorded |
|---|---|
| Metadata only (default) | Request and response metadata, such as the model, provider, status, latency, token usage, and cost. No prompt or response content. Optional capture items add structure and counts. |
| Full capture | Everything in Metadata only, plus prompt, response, reasoning, and tool content (tool arguments and results). All capture items apply. |

When a request has no capture setting, or AI Gateway can't read the configuration, the request uses Metadata only with no capture items.

In every mode, a span also records the request's tag values, the caller's email, and, for a failed provider call, the provider's error message.

### Capture items 

Capture items apply only under Metadata only. An item can require other items, because it already reveals what those items record. When you select an item in the UI, AI Gateway also selects what it requires, and clearing an item clears the items that depend on it. The API rejects a set that breaks a dependency.

| Item | Kind | What it adds to the span | Requires |
|---|---|---|---|
| Tool usage counts (`tool_usage`) | Counts | The `tool_call_count` and `tool_result_count` metrics. | None |
| Tool output size (`tool_output_size`) | Counts | The `tool_output_estimated_tokens` and `tool_output_avg_estimated_tokens` metrics, and `tool_output_tokens` on each tool span. | Tool usage counts |
| Tool names (`tool_names`) | Structure | Each tool call and result, with its tool name, ID, and type. No arguments or result text. | Tool usage counts |
| Conversation shape (`conversation_shape`) | Structure | Every message with its role, and no text. | Tool usage counts |
| Input size by role (`input_size_by_role`) | Counts | An `input_estimated_tokens_<ROLE>` metric for each role, such as `system`, `user`, `assistant`, and `tool`. | Tool output size |
| Available tools (`available_tools`) | Structure | The names of the tools the request offered. No descriptions or schemas. | None |
| Generation settings (`generation_settings`) | Counts and structure | Numeric and enumerated settings, such as temperature, max tokens, top p, reasoning effort, and the finish reason. | None |

The following never reach a span under Metadata only, whichever items you select:

- Message, system prompt, and reasoning text
- Tool arguments and tool result text
- Tool descriptions and schemas
- Message IDs, and role names that a caller defined
- Parameters that can carry text, such as stop sequences, response schemas, tool choice, and logit bias

AI Gateway keeps a tool name, ID, or type only if it looks like an identifier (up to 128 letters, digits, and `_.:/-`). It keeps an enumerated request setting only if it is a value a provider defines.

Token counts for these items are estimates at 4 bytes per token, not tokenizer counts, and they don't replace the provider's usage and cost metrics. Tool calls are counted in the response. Tool results are counted since the model's previous turn, so summing a trace counts each result once. If AI Gateway can't decode a request or response, it reports no counts for that side instead of zeros.

AI Gateway also writes the item metrics to span metadata as `capture.<METRIC>`, for example `@meta.metadata.capture.tool_call_count`. The span's `capture.mode` and `capture.metadata` fields record the mode and the items that applied.

### What appears in Agent Observability spans 

| Span detail | Metadata only | Metadata only with items | Full capture |
|---|---|---|---|
| Model, provider, status, latency | {{< X >}} | {{< X >}} | {{< X >}} |
| Utilisation des jetons et coûts | {{< X >}} | {{< X >}} | {{< X >}} |
| Nombre d'appels d'outils et de résultats | | Tool usage counts | {{< X >}} |
| Taille de sortie de l'outil | | Tool output size | {{< X >}} |
| Noms et ID des outils | | Tool names | {{< X >}} |
| Rôles des messages sans texte | | Conversation shape | {{< X >}} |
| Taille d'entrée par rôle | | Input size by role | {{< X >}} |
| Noms des outils disponibles | | Available tools | {{< X >}} |
| Paramètres de génération | | Generation settings | {{< X >}} |
| Texte de l'invite, de la réponse et du raisonnement | | | {{< X >}} |
| Arguments et résultats de l'outil | | | {{< X >}} |

### Définir le mode par défaut de l'organisation et les remplacements {#set-the-organization-default-and-overrides}

Définissez le mode et les éléments par défaut de l'organisation dans {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}. Pour sélectionner des éléments Metadata only, sélectionnez {{< ui >}}Metadata only{{< /ui >}} et ouvrez {{< ui >}}Customize{{< /ui >}}.

Pour appliquer un mode différent ou des éléments différents aux requêtes sélectionnées, créez un remplacement sous {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Data capture{{< /ui >}}. Un remplacement possède un nom, des filtres de requête, un mode et, en mode Metadata only, ses propres éléments. Un remplacement n'hérite pas des éléments par défaut de l'organisation : un remplacement défini sur Metadata only sans aucun élément n'enregistre aucun élément, même si le paramètre par défaut de l'organisation en sélectionne certains.

Un remplacement peut correspondre à un utilisateur, une équipe, un modèle, un fournisseur ou un tag personnalisé. Chaque filtre d'un remplacement doit correspondre, et chaque filtre prend une valeur. Pour faire correspondre des alternatives, créez des remplacements distincts. Les tags personnalisés correspondent exactement à la valeur de l'en-tête `x-dd-tag-<KEY>`, en tenant compte de la casse. Une clé de tag doit commencer par une lettre minuscule et ne contenir que des lettres minuscules, des chiffres, des traits de soulignement, des points, des barres obliques ou des traits d'union. AI Gateway ignore un en-tête avec toute autre clé, donc un remplacement portant sur cette clé ne correspond pas. Les filtres de modèle et de fournisseur correspondent à la destination réelle, y compris les destinations atteintes via des règles de routage et des solutions de secours.

Un remplacement de capture pour une équipe nécessite l'en-tête `x-ai-gateway-team: <TEAM_SLUG>` pour sélectionner cette équipe. Contrairement aux budgets et aux limites de débit d'équipe, un remplacement de capture pour une équipe ne correspond pas à une requête basée uniquement sur l'appartenance à une équipe.

#### Priorité {#precedence}

1. Si aucun remplacement ne correspond, le mode et les éléments par défaut de l'organisation s'appliquent.
2. Si un remplacement correspondant est défini sur Metadata only, la requête utilise Metadata only, même si le mode par défaut de l'organisation ou un autre remplacement correspondant est défini sur Full capture.
3. En mode Metadata only, un élément ne s'applique que si chaque remplacement correspondant défini sur Metadata only le sélectionne. Les remplacements définis sur Full capture ne restreignent pas les éléments.
4. Si tous les remplacements correspondants sont définis sur Full capture, la requête utilise Full capture.

Vous devez confirmer l'activation de Full capture ou toute modification susceptible d'étendre Full capture à davantage de trafic. La modification des seuls éléments Metadata only ne nécessite jamais de confirmation.

#### Exemple {#example}

Une organisation utilise par défaut Metadata only avec {{< ui >}}Tool usage counts{{< /ui >}}. Une équipe de plateforme souhaite obtenir le contenu complet pour son propre débogage, mais souhaite que le trafic d'un client soumis à une réglementation reste caviardé. Créez les remplacements suivants :

| Remplacement | Filtres | Mode | Éléments |
|---|---|---|---|
| `platform-debug` | Équipe : `platform` | Full capture | Aucun |
| `regulated` | Tag personnalisé : `customer=acme` | Metadata only | Tool usage counts, Tool output size |

| Requête | Mode et éléments |
|---|---|
| D'une autre équipe sans tag | Metadata only, Tool usage counts (par défaut pour l'organisation) |
| Équipe `platform`, sans tag | Full capture (`platform-debug`) |
| Équipe `platform`, tag `customer=acme` | Metadata only, Tool usage counts et Tool output size. Les deux remplacements correspondent, et le remplacement défini sur Metadata only l'emporte. Les remplacements définis sur Full capture ne restreignent pas les éléments. |
| Autre équipe, tag `customer=acme` | Metadata only, Tool usage counts et Tool output size (`regulated`) |

Envoyez l'en-tête `x-ai-gateway-team: platform` pour correspondre au filtre d'équipe, et `x-dd-tag-customer: acme` pour correspondre au tag.

Avant d'envoyer des invites ou des réponses sensibles, vérifiez le mode qui s'applique à la requête :

1. Examinez le paramètre par défaut de l'organisation et tous les remplacements de capture correspondants.
2. Envoyez une requête de test inoffensive avec le même appelant, la même sélection d'équipe, les mêmes tags personnalisés et le même modèle ou la même règle de routage que la charge de travail.
3. Ouvrez le span AI Gateway de la requête et examinez les champs enregistrés.

### Restreindre l'accès au contenu capturé {#restrict-who-can-view-captured-content}

La capture de données contrôle ce qu'AI Gateway enregistre. Elle ne contrôle pas qui peut le lire : toute personne de votre organisation pouvant voir les traces Agent Observability peut ouvrir un span AI Gateway et lire les invites et les réponses qu'il a capturées.

Pour conserver Full capture pour une charge de travail et limiter les personnes pouvant lire ses spans, placez ces spans dans un [Restricted Dataset](/llm_observability/data_governance/access_control/) avec Data Access Control. La capture continue de fonctionner, et les utilisateurs en dehors des équipes ou des rôles que vous autorisez ne peuvent pas voir les spans.

Un Restricted Dataset sélectionne les spans au moyen d'un tag. Choisissez le tag qui marque la charge de travail :

| Limite | Comment la charge de travail la définit | Notes |
|---|---|---|
| Nom de l'application (`ml_app`) | Envoyez `x-dd-tag-ml_app: <APPLICATION_NAME>` avec chaque requête. Voir [Attribuer des requêtes à une application](/ai_gateway/applications/#attribute-requests-to-an-application). | Recommandé. Sans l'en-tête, les spans AI Gateway utilisent `datadog-ai-gateway`, ou le nom de l'application appelante lorsque l'appelant propage le contexte de trace Agent Observability. Un filtre `ml_app` est également le seul qui restreint les configurations d'évaluateur et les invites gérées de l'application. |
| Autre tag de span | Envoyez `x-dd-tag-<KEY>: <VALUE>`, par exemple `x-dd-tag-data_scope: restricted`. | Restreint uniquement les traces. Data Access Control utilise une clé de tag pour chaque type de télémétrie ; cela ne fonctionne donc que si tous les jeux de données Agent Observability de votre organisation utilisent cette clé. Si certains utilisent déjà `ml_app`, utilisez plutôt le nom de l'application. |

Pour configurer la restriction :

1. Choisissez le tag et la valeur, puis envoyez l'en-tête avec chaque requête de la charge de travail. Utilisez des lettres minuscules, des chiffres, des traits d'union et des traits de soulignement dans la valeur.
2. Créez le jeu de données restreint dans [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}](https://app.datadoghq.com/organization-settings/data-access-controls). Sélectionnez Agent Observability comme produit, saisissez le tag et sa valeur, puis accordez l'accès aux équipes ou aux rôles qui doivent lire les spans. La création d'un jeu de données restreint nécessite le rôle Datadog Admin ou l'autorisation `user_access_manage`. Si vous ne disposez ni de l'un ni de l'autre, envoyez à l'administrateur de votre organisation le tag, sa valeur ainsi que les équipes ou rôles auxquels accorder l'accès.
3. Envoyez une requête de test, puis confirmez auprès d'un utilisateur ne faisant pas partie des équipes et rôles autorisés que le span n'est pas visible. Un jeu de données restreint dont le filtre ne correspond à aucun span ne restreint rien et n'affiche aucun avertissement.

L'accès est accordé aux équipes et aux rôles, et non aux utilisateurs individuels. Pour limiter l'accès à un seul utilisateur, accordez l'accès à une équipe qui ne compte que ce membre et qui n'autorise personne dans l'organisation à la rejoindre.

Gardez les points suivants à l'esprit :

- **Seules les requêtes taguées sont restreintes.** Une requête qui omet l'en-tête est enregistrée sous l'application par défaut et reste visible pour toute personne pouvant consulter les traces. Pour éviter d'enregistrer du contenu en dehors de la limite, conservez le paramètre par défaut de l'organisation sur Metadata only et créez une règle de remplacement Full capture pour le même utilisateur, la même équipe ou le même tag personnalisé que la charge de travail restreinte.
- **Les autres produits nécessitent leur propre restriction.** Si l'application appelante envoie également les mêmes prompts et réponses aux traces APM ou aux métriques personnalisées, par exemple via OpenTelemetry, créez des jeux de données restreints avec des limites correspondantes pour ces produits. Voir [Data Access Control](/account_management/rbac/data_access/#agent-observability).
- **Les moniteurs lisent toutes les données.** Un moniteur effectue une évaluation avec un accès complet aux données ; vérifiez donc qui peut créer des moniteurs sur les données Agent Observability.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[ai_guard-1]: /security/ai_guard/policies/
[ai_guard-2]: /ai_gateway/getting_started/#prerequisites
[ai_guard-3]: /security/ai_guard/setup/#permissions
[ai_guard-4]: https://app.datadoghq.com/llm/gateway/guardrails
[ai_guard-5]: /security/ai_guard/policies/#sensitive-data-scanning
[ai_guard-6]: /ai_gateway/security/#configure-data-capture
[ai_guard-7]: /security/ai_guard/policies/#custom-rules
[ai_guard-8]: https://app.datadoghq.com/llm/gateway
[ai_guard-9]: /security/ai_guard/sensitive_data_redaction/