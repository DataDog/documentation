---
description: Choisissez un endpoint AI Gateway, un format de requête pris en charge
  et un identifiant de modèle.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Envoyer des requêtes via AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

Chaque requête adressée à AI Gateway nécessite un identifiant Datadog, l'URL de base de votre site Datadog et un identifiant de modèle. Pour un exemple de requête complet, consultez [Prise en main](/ai_gateway/getting_started/#send-a-request). Pour configurer un client spécifique, tel que Claude Code, Codex ou un SDK, consultez [Connecter des applications](/ai_gateway/applications/).

## Authentifier les requêtes {#authenticate-requests}

AI Gateway accepte les identifiants Datadog suivants. Le compte utilisateur ou le compte de service et le périmètre de l'identifiant doivent autoriser `ai_gateway_usage`.

Pour Claude Code et Codex, [Trajectory](/ai_gateway/applications/#connect-claude-code-and-codex-with-trajectory) vous connecte à Datadog ; vous n'avez donc pas besoin d'un jeton à longue durée de vie pour eux.

| Identifiant | En-têtes de requête |
|---|---|
| [Jeton d'accès personnel][requests-1] | `Authorization: Bearer <PERSONAL_ACCESS_TOKEN>` |
| [Jeton d'accès personnel][requests-1], pour les agents de codage connectés avec un [abonnement](/ai_gateway/providers/#use-subscription-providers) | `dd-application-key: <PERSONAL_ACCESS_TOKEN>` |
| [Jeton d'accès de service (SAT)][requests-2] | `Authorization: Bearer <SERVICE_ACCESS_TOKEN>` |
| Jeton de [fédération d'identité de charge de travail][requests-3] | `Authorization: Bearer <WIF_TOKEN>` |

Les agents de codage connectés avec un abonnement envoient deux en-têtes :

- `Authorization` : l'identifiant d'abonnement, qu'AI Gateway transmet au fournisseur d'abonnement.
- `dd-application-key` : votre jeton d'accès personnel Datadog, qu'AI Gateway utilise pour vous authentifier.

Malgré son nom, `dd-application-key` accepte un jeton d'accès personnel, et non une clé d'application.

Pour les charges de travail de service, utilisez un jeton d'accès de service. Pour les charges de travail s'exécutant dans AWS, vous pouvez [vous authentifier avec la fédération d'identité de charge de travail](/ai_gateway/applications/#authenticate-aws-workloads-with-workload-identity-federation) à la place, sans secret Datadog à stocker ni à renouveler. Stockez les identifiants dans le gestionnaire de secrets de votre application et ne les enregistrez ni dans le système de gestion de versions ni dans les logs.

## URL de base {#base-url}

Envoyez les requêtes à l'URL de base de votre site Datadog, suivie du chemin du [format de requête](#supported-request-formats) :

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Les clients qui ajoutent `/v1` eux-mêmes à l'URL de base, tels que Claude Code et le SDK Anthropic, utilisent `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai` à la place.

Les URL sur cette page correspondent au site choisi dans le sélecteur {{< ui >}}Datadog Site{{< /ui >}}. Pour trouver votre site, consultez les [sites Datadog][12].

## En-têtes de requête {#request-headers}

AI Gateway lit ces en-têtes de requête. Les clients les définissent via leurs propres paramètres d'en-tête, tels que `ANTHROPIC_CUSTOM_HEADERS` dans Claude Code, `http_headers` dans Codex, ou `default_headers` dans un SDK.

| En-tête | Requis | Objet |
|---|---|---|
| `Authorization: Bearer <TOKEN>` | Oui | Votre identifiant Datadog. Consultez [Authentifier les requêtes](#authenticate-requests). |
| `dd-application-key: <PERSONAL_ACCESS_TOKEN>` | Pour les agents utilisant un abonnement | Votre jeton d'accès personnel Datadog, lorsque `Authorization` contient un identifiant [d'abonnement](/ai_gateway/providers/#use-subscription-providers). |
| `x-ai-gateway-provider: <PROVIDER_SLUG>` | Non | Envoie un ID de modèle sans son préfixe de fournisseur à ce fournisseur. Ignoré pour les modèles `router/<RULE_SLUG>`. |
| `x-ai-gateway-team: <TEAM_SLUG>` | Non | Attribue la requête à une équipe à laquelle vous appartenez. Consultez [Sélectionner une équipe](/ai_gateway/applications/#select-a-team). |
| `x-dd-tag-ml_app: <APPLICATION_NAME>` | Non | Nomme l'application dans Agent Observability. Consultez [Attribuer des requêtes à une application](/ai_gateway/applications/#attribute-requests-to-an-application). |
| `x-dd-tag-<KEY>: <VALUE>` | Non | Ajoute un tag personnalisé que les budgets, les limites de débit et les dérogations aux règles de capture de données peuvent utiliser comme critère de correspondance. |
| `x-session-id: <SESSION_ID>` | Non | Identifie la conversation, afin que le routage la maintienne sur une seule destination. Les agents de codage envoient leurs propres ID de session. Consultez [Sessions](/ai_gateway/routing/#sessions). |

## Formats de requête pris en charge {#supported-request-formats}

Ajoutez l'un des chemins suivants à l'[URL de base](#base-url). Les opérations disponibles dépendent du modèle et du compte fournisseur ; la page du fournisseur affiche les opérations et les exemples de requêtes pour votre compte.

| Format de requête | Méthode et chemin | Notes |
|---|---|---|
| OpenAI Responses | `POST /responses` | |
| OpenAI Chat Completions | `POST /chat/completions` | |
| Anthropic Messages | `POST /messages` | |
| Gemini generateContent | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent` ou `:streamGenerateContent` pour recevoir la réponse en continu | Également accepté sous `/ai/v1beta1`. Consultez [Native Gemini and decision APIs](#native-gemini-and-decision-apis). |
| Gemini rawPredict | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict` ou `:streamRawPredict` pour recevoir la réponse en continu | Corps au format Anthropic Messages, pour les modèles Claude sur Vertex AI. Non traduit. Consultez [Native Gemini and decision APIs](#native-gemini-and-decision-apis). |
| Décisions | `POST /decisions` | |
| System One | `POST /systemone` | |

Un format accepté par AI Gateway doit tout de même être pris en charge par le fournisseur et le modèle qui traitent la requête. AI Gateway effectue des traductions entre certains formats, mais tous les formats ne sont pas traduisibles les uns vers les autres. Vérifiez les opérations listées pour le modèle sur sa page fournisseur et consultez [la traduction d'API](#api-translation).

Une requête au format Anthropic Messages doit inclure l'en-tête `anthropic-version`. AI Gateway ajoute l'en-tête uniquement lorsqu'il traduit une requête d'un autre format vers Messages.

## Sélectionner un modèle {#select-a-model}

Définissez le champ `model` dans le corps de la requête sur l'une des valeurs suivantes :

- `<PROVIDER_SLUG>/<MODEL_ID>` pour appeler un modèle sur un fournisseur spécifique.
- `router/<RULE_SLUG>` pour laisser une [règle de routage](/ai_gateway/routing/) choisir la destination.

### Lister les modèles disponibles {#list-available-models}

Pour voir quelles valeurs vous pouvez utiliser pour `model`, appelez `GET /ai/v1/models`. AI Gateway renvoie les modèles et les règles de routage que vos [politiques d'accès](/ai_gateway/access_control/) autorisent au format de liste OpenAI.

```shell
curl "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/models?category=language" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "<PROVIDER_SLUG>/<MODEL_ID>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "openai",
      "category": "language",
      "metadata": {
        "source": { "provider": "openai", "model_id": "<MODEL_ID>" },
        "status": "available",
        "capabilities": { "reasoning": true, "tool_call": true, "structured_output": true },
        "modalities": { "input": ["text", "image"], "output": ["text"] },
        "limits": { "context_window_tokens": 400000, "max_output_tokens": 128000 },
        "reasoning": { "controls": [{ "type": "effort", "effort_levels": ["low", "medium", "high"] }] }
      }
    },
    {
      "id": "router/<RULE_SLUG>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "router",
      "category": "language"
    }
  ]
}
```

Transmettez le `id` d'une entrée en tant que `model`. `created` est un horodatage Unix, en secondes. Chaque modèle possède un `category` qui indique le type de tâche qu'il remplit. Les règles de routage sont toujours `language`. Pour filtrer la liste, transmettez une ou plusieurs catégories séparées par des virgules, par exemple `?category=language,fine_tune`. Une catégorie inconnue renvoie HTTP `400`. Sans `category`, AI Gateway renvoie tous les modèles que vous pouvez utiliser.

{{% collapse-content title="Catégories de modèles" level="h4" %}}

| Catégorie | Modèles |
|---|---|
| `language` | Génération de texte à usage général, y compris les règles de routage |
| `fine_tune` | Modèles affinés que votre organisation OpenAI a entraînés |
| `checkpoint` | Points de contrôle enregistrés lors de l'affinage d'un modèle |
| `image` | Génération d'images |
| `video` | Génération de vidéo |
| `tts` | Synthèse vocale |
| `transcription` | Reconnaissance vocale |
| `realtime` | Audio en temps réel ou en direct |
| `embedding` | Modèles qui convertissent du texte en vecteurs numériques, pour la recherche et les comparaisons de similarité |
| `search` | Recherche et recherche approfondie |
| `moderation` | Classificateurs de modération et de sécurité |
| `other` | Modèles connus qui ne génèrent pas de contenu, tels que les modèles de décision, les rerankers, les modèles de complétion hérités ou les modèles d'utilisation informatique |
| `unknown` | Modèles qu'AI Gateway ne peut pas classer |

{{% /collapse-content %}}

{{% collapse-content title="Champs de métadonnées du modèle" level="h4" %}}

L'objet `metadata` apparaît lorsqu'AI Gateway dispose de métadonnées pour le modèle. AI Gateway omet les champs qui n'ont aucune valeur connue.

| Champ | Type | Description |
|---|---|---|
| `source.provider` | chaîne | Fournisseur qui propose le modèle. |
| `source.model_id` | chaîne | ID du modèle chez le fournisseur. |
| `source.revision` | chaîne | Révision de la source des métadonnées. |
| `source.observed_at` | chaîne | Date à laquelle AI Gateway a lu les métadonnées pour la dernière fois, au format RFC 3339. |
| `status` | chaîne | `available` lorsque les métadonnées sont complètes, `partial` lorsque certains champs sont manquants. |
| `display_name` | chaîne | Nom du modèle compréhensible par l'utilisateur. |
| `description` | chaîne | Description du modèle. |
| `kind` | chaîne | Type de modèle rapporté par la source de métadonnées. |
| `family` | chaîne | Famille de modèles. |
| `lifecycle` | chaîne | Phase de publication, telle que `deprecated`. |
| `knowledge_cutoff` | chaîne | Date limite des données d'entraînement, sous la forme `YYYY-MM-DD` ou `YYYY-MM`. |
| `release_date` | chaîne | Date de publication, sous la forme `YYYY-MM-DD` ou `YYYY-MM`. |
| `last_updated` | chaîne | Date de la dernière mise à jour du modèle, sous la forme `YYYY-MM-DD` ou `YYYY-MM`. |
| `open_weights` | booléen | Indique si les poids du modèle sont publics. |
| `capabilities.attachment` | booléen | Indique si le modèle accepte les pièces jointes. |
| `capabilities.reasoning` | booléen | Indique si le modèle prend en charge le raisonnement. |
| `capabilities.interleaved_reasoning` | booléen | Indique si le modèle peut raisonner entre les appels d'outils. |
| `capabilities.tool_call` | booléen | Indique si le modèle prend en charge les appels d'outils. |
| `capabilities.structured_output` | booléen | Indique si le modèle prend en charge la sortie structurée. |
| `capabilities.temperature` | booléen | Indique si le modèle accepte un paramètre `temperature`. |
| `modalities.input` | tableau de chaînes | Types d'entrée, tels que `text` ou `image`. |
| `modalities.output` | tableau de chaînes | Types de sortie. |
| `limits.context_window_tokens` | entier | Fenêtre de contexte, en jetons. |
| `limits.max_input_tokens` | entier | Nombre maximal de jetons d'entrée. |
| `limits.max_output_tokens` | entier | Nombre maximal de jetons de sortie. |
| `reasoning.controls[].type` | chaîne | `toggle` (activé ou désactivé), `effort` (niveaux d'effort) ou `budget_tokens` (un budget de jetons). |
| `reasoning.controls[].effort_levels` | tableau de chaînes | Niveaux d'effort acceptés pour les contrôles `effort`. |
| `reasoning.controls[].min_budget_tokens` | entier | Budget de raisonnement minimal pour les contrôles `budget_tokens`. Une valeur de `-1` signifie que le modèle définit le budget. |
| `reasoning.controls[].max_budget_tokens` | entier | Budget de raisonnement maximal pour les contrôles `budget_tokens`. |
| `reference_pricing[].component` | chaîne | Partie facturée de la requête, telle que `input` ou `output`. |
| `reference_pricing[].amount` | chaîne | Prix, sous forme de chaîne décimale. |
| `reference_pricing[].currency` | chaîne | Toujours `USD`. |
| `reference_pricing[].unit` | chaîne | Toujours `million_tokens`. |
| `reference_pricing[].mode` | chaîne | Mode de tarification, tel que `standard`. |
| `reference_pricing[].service_tier` | chaîne | Niveau de service du fournisseur auquel le prix s'applique. |
| `reference_pricing[].context_min_tokens` | entier | Taille de contexte minimale à laquelle ce prix s'applique. |
| `reference_pricing[].context_max_tokens` | entier | Taille de contexte maximale à laquelle ce prix s'applique. En l'absence de valeur, il n'y a pas de limite supérieure. |

Le tableau `reference_pricing` liste les prix publiés du fournisseur. Lorsque vous [définissez un prix personnalisé](/ai_gateway/spend_controls/#set-a-custom-price), AI Gateway l'utilise à la place pour les budgets et les limites de débit.

{{% /collapse-content %}}

## Traduction d'API {#api-translation}

La traduction d'API permet à une application de conserver son API d'inférence tout en appelant un modèle qui prend en charge une autre API. Par exemple, un client Responses peut appeler un modèle qui accepte Anthropic Messages, et un client Messages peut appeler un modèle qui accepte Responses.

AI Gateway traduit la requête et renvoie la réponse dans l'API du client, y compris les appels d'outils pris en charge et les événements envoyés par le serveur (SSE). La traduction prend en charge un sous-ensemble de chaque API. Vérifiez les paramètres, les outils et l'historique des conversations que votre application utilise avant de changer son modèle cible.

### Choisir une cible compatible {#choose-a-compatible-target}

1. [Configurez un fournisseur][translation-1] et examinez les opérations listées pour le modèle.
2. [Authentifiez-vous][translation-2] avec un jeton Datadog disposant de `ai_gateway_usage` et d'un accès au modèle ou à la règle de routage.
3. Conservez l'endpoint AI Gateway et le format de requête du client. Définissez `model` sur `<PROVIDER_SLUG>/<MODEL_ID>` ou `router/<RULE_SLUG>`.
4. Utilisez le tableau suivant pour vérifier si AI Gateway peut traduire vers l'opération d'une cible.

| API de requête client | API cibles prises en charge via la traduction |
|---|---|
| OpenAI Responses | Anthropic Messages, OpenAI Chat Completions, Google `generateContent` |
| OpenAI Chat Completions | OpenAI Responses, Anthropic Messages, Google `generateContent` |
| Anthropic Messages | OpenAI Responses, OpenAI Chat Completions |
| Google `generateContent` | OpenAI Responses, OpenAI Chat Completions |

La traduction est sélectionnée en fonction des API prises en charge, et non du nom du fournisseur. Un modèle Gemini exposé via un endpoint Chat Completions compatible avec OpenAI peut accepter directement une requête Chat Completions. La traduction directe entre Messages et Google `generateContent` n'est pas possible.

Si une cible prend en charge l'API du client, AI Gateway utilise cette API directement. Pour une requête Messages vers une cible prenant en charge à la fois Responses et Chat Completions, AI Gateway privilégie Responses afin de préserver la continuité du raisonnement lorsque celle-ci est prise en charge. Les autres cibles de traduction sont prises en compte dans l'ordre de la liste des opérations prises en charge du catalogue de modèles. Examinez les opérations du modèle dans sa [configuration de fournisseur][translation-1]. Ceci est distinct de l'ordre de repli d'une règle de routage.

Une [règle de routage][translation-3] peut sélectionner une autre destination si une opération ou un paramètre de requête ne peut pas être traduit. Chaque tentative commence par la requête client originale. Si aucune destination n'accepte l'opération ou les paramètres, AI Gateway renvoie HTTP `400` avec le code d'erreur `unsupported_operation` et une explication du champ concerné.

### Envoyer une requête traduite {#send-a-translated-request}

Remplacez l'identifiant du modèle par une cible configurée et utilisez le host de votre [site Datadog][translation-4]. L'exemple suivant envoie une requête Responses à une cible qui prend en charge Anthropic Messages :

```shell
curl -i "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: translation-test" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with exactly: Gateway connected.",
    "max_output_tokens": 128,
    "store": false
  }'
```

La réponse utilise le format Responses. Pour demander SSE, ajoutez `"stream": true` au corps et utilisez `curl -N -i`. Inspectez le corps de la réponse et vérifiez si l'en-tête de réponse `X-Ai-Gateway-Translation-Warnings` contient des avertissements relatifs à la traduction.

Les identifiants du fournisseur restent configurés sur le fournisseur AI Gateway. L'application envoie son jeton Datadog à AI Gateway.

### Vérifier la compatibilité des fonctionnalités {#check-feature-compatibility}

Les fonctionnalités prises en charge courantes incluent le texte de l'utilisateur et de l'assistant, les instructions système, les fonctions personnalisées, le choix d'outils, ainsi que les appels et résultats d'outils. La prise en charge des images dépend du chemin de traduction. Les limites de sortie, la température, top-p, les contrôles de raisonnement et la sortie JSON dépendent de la paire d'API et du modèle.

| Fonctionnalité | Éléments à vérifier |
|---|---|
| Historique des conversations stocké | Fournissez l'historique complet pris en charge avec chaque requête. La traduction ne résout pas `previous_response_id` ou les conversations stockées sur le serveur. |
| Exécution en arrière-plan et modèles de prompt | Résolvez les modèles dans l'application et utilisez l'inférence synchrone ou SSE. Les tâches en arrière-plan ne sont pas prises en charge par la traduction. |
| Candidats multiples, audio et vidéo | Ces éléments sont en dehors du sous-ensemble de traduction pris en charge. |
| Effort de raisonnement | Les valeurs sont converties lorsque cela est pris en charge, mais le modèle cible doit accepter le niveau demandé. Un budget explicite de jetons de réflexion n'est pas équivalent à un niveau d'effort de raisonnement. |
| Paramètres spécifiques au fournisseur | Les paramètres tels que la configuration de sécurité Google, le contenu mis en cache ou top-k peuvent échouer lorsque la destination ne dispose d'aucun mappage pris en charge. Un mappage non pris en charge n'implique pas que le modèle de destination manque de cette capacité. |
| Outils hébergés | La prise en charge dépend de la paire d'API. La recherche Web hébergée effectue la traduction entre Responses et Messages avec les paramètres de recherche pris en charge. Les autres outils côté serveur, la compaction et les endpoints de comptage de jetons inter-API ne sont pas pris en charge. |
| Recherche hébergée sur des cibles qui ne peuvent pas l'exécuter, telles que les cibles Chat ou Google | Un outil de recherche déclaré est omis avec `web_search_omitted` ; un choix d'outil nécessitant une recherche hébergée échoue à la traduction. Vérifiez les avertissements avant de vous fier à la recherche. |
| Métadonnées de réponse | La traduction vers Google `generateContent` rejette les métadonnées Responses non vides `metadata`, le champ `user` et le champ `safety_identifier`. Le contexte de corrélation client dans `client_metadata` est distinct et est omis des requêtes Google et Chat traduites. |

Les paramètres désactivés ou vides tels que `background: false`, `include: []` et `truncation: "disabled"` sont acceptés sans l'en-tête de requête `X-Ai-Gateway-Allow-Lossy-Translation` ou un avertissement de traduction. Ils n'activent pas le service correspondant. Les paramètres non pris en charge significatifs renvoient une erreur spécifique au champ.

#### Outils et historique des conversations {#tools-and-conversation-history}

L'application exécute des outils côté client et renvoie chaque résultat en utilisant l'identifiant d'appel correspondant. AI Gateway traduit la représentation filaire ; il n'exécute pas ces outils.

Les outils personnalisés au format libre de Responses, y compris Codex `apply_patch`, peuvent cibler Messages, Chat Completions ou Google `generateContent`. AI Gateway représente chaque outil personnalisé comme une fonction avec un argument de chaîne, puis restaure l'appel d'outil personnalisé pour le client Responses. Les espaces de noms d'outils et les associations appel/résultat sont préservés.

Les grammaires d'outils Lark ou d'expressions régulières deviennent des instructions d'outil sans application de la grammaire. AI Gateway signale `custom_tool_grammar_relaxed`. Sur les cibles Messages, les messages de rôle développeur qui apparaissent après les messages utilisateur ou assistant deviennent des instructions système. Cela modifie leur position et la priorité de leur rôle et produit `developer_messages_normalized`. Les instructions développeur qui apparaissent uniquement avant le premier message utilisateur ou assistant ne produisent pas cet avertissement.

Préservez l'historique de l'assistant, les appels d'outils et les résultats d'outils pris en charge entre les tours. Les requêtes Messages se terminant par un pré-remplissage d'assistant sont rejetées pour la traduction. Ne supposez pas que chaque fonctionnalité client fonctionne parce qu'une requête texte uniquement réussit.

#### Continuation du raisonnement {#reasoning-continuation}

L'historique de raisonnement est spécifique à son modèle d'origine et à sa cible. Préservez les données de continuation opaques renvoyées par AI Gateway sans les modifier.

- **De Responses à Messages :** Envoyez `"include": ["reasoning.encrypted_content"]` pour recevoir des données de raisonnement rejouables. Incluez les éléments de raisonnement renvoyés dans l'historique de la requête suivante. Sans l'inclusion, l'historique de raisonnement est omis lors de la relecture et signalé comme `reasoning_history_omitted`.
- **De Messages à Responses :** Préservez les blocs de réflexion et les signatures renvoyés lors de l'envoi des tours suivants.
- **De Responses à Google :** Préservez l'élément de continuation renvoyé et les éléments de sortie associés sans les modifier, puis ajoutez les résultats de l'outil ou le tour utilisateur suivant.
- **Cibles Chat Completions ordinaires :** Le raisonnement caché du modèle n'est pas renvoyé en tant qu'historique de raisonnement rejouable. Les résumés Responses demandés ou les sorties de raisonnement chiffré sont omis avec des avertissements ; la présence d'un historique de raisonnement non pris en charge entraîne l'échec de la traduction de la requête. Les modèles Gemini exposés via un endpoint Chat Completions compatible avec OpenAI peuvent préserver l'état de continuation de Google.

Maintenez la cible stable pour les tours qui dépendent de la continuation du raisonnement. Un changement de routage vers un autre fournisseur ou modèle peut invalider les données de continuation existantes et entraîner l'échec d'une requête. Testez une boucle d'outil complète avec la configuration de cible et de routage utilisée par votre application.

#### Sortie structurée {#structured-output}

Pour les requêtes Responses ciblant Messages ou Chat Completions, `text.format.strict: true` prend en charge un sous-ensemble limité de schémas JSON. AI Gateway valide le JSON de réponse par rapport au schéma d'origine avant de renvoyer une réponse structurée réussie.

Les schémas pris en charge utilisent une racine d'objet, des types explicites ou `anyOf`, des objets fermés avec `additionalProperties: false`, des énumérations scalaires, des propriétés, des champs requis et un schéma d'élément pour les tableaux. Les longueurs de chaîne, les limites et multiples numériques, ainsi que les longueurs de tableau sont également validés. Les références, les contraintes d'expression régulière ou de format, les autres combinateurs et les mots-clés non pris en charge sont rejetés.

Les limites incluent un format de 64 KiB, 16 niveaux de schéma, 256 nœuds de schéma, 16 branches `anyOf`, 256 valeurs d'énumération et 1 MiB de JSON de réponse. Pour les flux, seules les métadonnées du cycle de vie sont envoyées avant la validation ; la réponse, le raisonnement et la sortie de l'outil attendent la validation terminale. Cela ajoute de la latence. Un refus, une troncature, un JSON invalide ou une violation de schéma renvoie une erreur. AI Gateway ne corrige pas la réponse.

Les garanties strictes concernant les sorties structurées ne sont pas transposables à Google `generateContent`. Un schéma non strict peut être converti lorsque cette conversion est prise en charge, sans offrir la même garantie.

### Gérer les avertissements de traduction {#handle-translation-warnings}

Inspectez l'en-tête de réponse `X-Ai-Gateway-Translation-Warnings` pour les requêtes mises en mémoire tampon et les requêtes en continu. Les avertissements identifient les paramètres qui ont été omis, normalisés ou assouplis. L'avertissement dépend de la paire d'API et des paramètres utilisés.

| Avertissement | Signification |
|---|---|
| `parallel_tool_calls_relaxed` | La requête a choisi d'autoriser plusieurs appels de fonction sur une cible Google. |
| `custom_tool_grammar_relaxed` | La grammaire d'un outil personnalisé est incluse en tant qu'instructions sans application de la grammaire. |
| `developer_messages_normalized` | Les messages ayant le rôle de développeur placés après des messages de l'utilisateur ou de l'assistant sont devenus des instructions système de l'API Messages. |
| `max_output_tokens_defaulted` | Une requête Responses ne précisait pas sa limite de jetons de sortie ; AI Gateway a donc défini une limite pour Messages à partir des métadonnées du modèle ou d'une valeur par défaut. Définissez la limite explicitement pour la contrôler. |
| `cache_control_omitted` | Les points d'arrêt de mise en cache des invites Anthropic ne pouvaient pas être représentés dans Responses. La mise en cache automatique du fournisseur est distincte. |
| `prompt_cache_key_omitted` | La destination ne reçoit pas la clé de mise en cache des invites de l'API source. |
| `reasoning_summary_omitted` | Une cible Chat ordinaire ne renvoie pas le résumé visible du raisonnement demandé. |
| `reasoning_encrypted_content_omitted` | Une cible Chat ordinaire ne renvoie pas la suite chiffrée du raisonnement. |
| `web_search_omitted` | L'API sélectionnée ne peut pas exécuter l'outil de recherche déclaré, hébergé par le fournisseur. |

Une requête réussie sans avertissement n'établit pas une équivalence API complète. Par exemple, les points d'arrêt de mise en cache Anthropic sont omis sans avertissement lorsque la cible est Chat Completions.

#### Assouplir la restriction d'appel unique pour les cibles Google {#relax-the-single-call-restriction-for-google-targets}

Une requête contenant `parallel_tool_calls: false` et des outils appelables ne peut pas être convertie pour Google `generateContent` tout en conservant la garantie d'un seul appel. Par défaut, AI Gateway rejette cette traduction si aucune destination native ne l'accepte. Une requête sans outils, ou avec `tool_choice: "none"`, n'a pas besoin d'assouplissement.

Si votre application peut gérer plusieurs appels en un seul tour, ajoutez l'en-tête de requête suivant :

```text
X-Ai-Gateway-Allow-Lossy-Translation: parallel_tool_calls
```

Lorsque AI Gateway assouplit la restriction, la réponse inclut :

```text
X-Ai-Gateway-Translation-Warnings: parallel_tool_calls_relaxed
```

L'option d'activation n'accepte que `parallel_tool_calls`. Ignorer tous les champs non pris en charge n'est pas une option. Les valeurs booléennes, les caractères génériques, les politiques répétées et les en-têtes répétés sont rejetés. AI Gateway renvoie chaque appel ; l'application doit gérer chacun d'eux et envoyer son résultat.

Responses to Messages conserve la restriction à un seul appel sans cette option d'activation. Les requêtes natives conservent leurs paramètres d'origine.

### Gérer les échecs de streaming {#handle-streaming-failures}

Lisez le flux jusqu'à son événement terminal. Un code HTTP `200` peut précéder un échec signalé plus tard dans le flux. Une sortie partielle n'est pas une réponse complète.

| API client | Échec après le début du streaming |
|---|---|
| Anthropic Messages | Un événement `event: error`. |
| OpenAI Chat Completions | Un `data: {"error": ...}` bloc sans marqueur `[DONE]` de succès. `error.code` est un code de statut HTTP entier ; `error.metadata.reason` contient le code d'erreur sous forme de chaîne. |
| OpenAI Responses | Un événement `response.failed`. |
| Google `generateContent` | Un bloc de données SSE avec un objet `error` de premier niveau. Inspectez le champ numérique `code`, le champ canonique `status` et le champ `message`. |

Par exemple, une erreur de streaming Google peut contenir :

```text
data: {"error":{"code":503,"status":"UNAVAILABLE","message":"The upstream service is unavailable."}}
```

Pour une erreur HTTP amont traduite, AI Gateway conserve le statut et les en-têtes pertinents, tels que `Retry-After`, et restitue l'erreur dans l'API du client. Les flux natifs conservent le comportement d'erreur du fournisseur.

### Vérifier la traduction pour votre application {#verify-translation-for-your-application}

1. Commencez par une requête texte dans l'API de votre client, envoyée au modèle cible, avec une limite explicite de jetons de sortie.
2. Vérifiez le format de réponse et les en-têtes d'avertissement de traduction.
3. Testez les fonctionnalités utilisées par votre application : une réponse en streaming, une boucle complète d'appel/résultat d'outil, une sortie structurée et une continuation du raisonnement le cas échéant.
4. Ouvrez [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][translation-5], puis suivez la trace jusqu'à Agent Observability. Confirmez le fournisseur et le modèle effectivement utilisés. La facturation utilise l'utilisation signalée par le fournisseur.
5. Si vous utilisez des solutions de secours, testez chaque destination avec les mêmes paramètres de requête et le même historique. Une requête réussie vers une destination ne prouve pas que les autres sont compatibles.

Consultez le [dépannage d'AI Gateway][translation-6] pour les erreurs d'authentification, d'accès au modèle et d'opération.
## API Gemini natives et API de décision {#native-gemini-and-decision-apis}

Utilisez une API native lorsque votre application a besoin de son format de requête et de réponse. AI Gateway accepte les requêtes Gemini generateContent, Gemini rawPredict, OpenAI Decisions et Baseten System One en plus des requêtes OpenAI Responses, Chat Completions et Anthropic Messages.

OpenAI Decisions et Baseten System One sont des API de décision : elles évaluent une entrée par rapport à des questions nommées et renvoient une réponse typée pour chaque question.

### Avant de commencer {#before-you-begin}

- Terminez la [configuration d'AI Gateway][inference_apis-1] et configurez un modèle de fournisseur qui prend en charge l'opération que vous avez l'intention d'appeler. Vérifiez les opérations prises en charge par le modèle dans sa configuration de fournisseur.
- Disposez d'un jeton d'accès personnel ou d'un jeton d'accès de service Datadog dont l'identité et le périmètre autorisent `ai_gateway_usage`.
- Confirmez qu'une [politique d'accès][inference_apis-2] autorise le modèle de fournisseur ou la règle de routage.
- Examinez la [capture de données][inference_apis-3] avant d'envoyer du contenu sensible.

Utilisez le nom de host de votre [site Datadog][inference_apis-4]. Remplacez les espaces réservés dans ces exemples par les valeurs de votre configuration de fournisseur et de modèle AI Gateway. Chargez votre jeton Datadog depuis votre gestionnaire de secrets dans `DD_AI_GATEWAY_TOKEN`.

### Choisir un endpoint {#choose-an-endpoint}

Les chemins suivants commencent par le host `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}`. They already include `/ai/v1`, donc ne les ajoutez pas à l'URL de base d'AI Gateway :

| API | Chemin AI Gateway | Sélection du modèle | Streaming |
|---|---|---|---|
| Gemini generateContent | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent` | Slug du fournisseur et ID du modèle dans l'URL | Utilisez `:streamGenerateContent` pour le streaming. |
| Gemini rawPredict | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict` | Slug du fournisseur et ID du modèle dans l'URL | Utilisez `:streamRawPredict` pour le streaming. |
| OpenAI Decisions | `POST /ai/v1/decisions` | `model` dans le corps | Réponse non diffusée en continu. |
| System One | `POST /ai/v1/systemone` | `model` dans le corps | Réponse non diffusée en continu. |

Gemini rawPredict permet d'accéder aux modèles Claude sur Vertex AI : le corps de la requête utilise le format Anthropic Messages, et AI Gateway ne le traduit pas. Pour Gemini, AI Gateway accepte également les chemins `/ai/v1beta1/publishers/...`. Trouvez votre modèle dans {{< ui >}}Model Catalog{{< /ui >}} et vérifiez ses opérations prises en charge dans la configuration du fournisseur avant de choisir un endpoint.

Pour utiliser une règle de routage avec OpenAI Decisions ou System One, définissez `model` sur `router/<RULE_SLUG>`. Pour Gemini, utilisez `/ai/v1/publishers/router/models/<RULE_SLUG>:generateContent` ou sa variante de diffusion en continu. Les destinations de la règle doivent prendre en charge l'opération demandée.

Ce guide couvre les endpoints du tableau. Les requêtes natives conservent leurs champs spécifiques au fournisseur, tels que les outils et les options de mise en cache. Suivez la référence du fournisseur pour le schéma de requête et les champs pris en charge.

<!-- vale Datadog.headings = NO -->
### Appeler Gemini generateContent {#call-gemini-generatecontent}
<!-- vale Datadog.headings = YES -->

Le segment d'éditeur de l'URL est votre **slug de fournisseur AI Gateway**, tel que `production-vertex`. Utilisez l'identifiant de modèle canonique de la configuration de modèle de ce fournisseur. N'utilisez pas le nom d'éditeur littéral `google` à la place du slug de votre fournisseur AI Gateway, sauf s'ils sont identiques. Par exemple :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

Conservez la structure `contents` et `parts` de Gemini. Le modèle est sélectionné dans l'URL, cet exemple n'utilise donc pas de champ `model` de style OpenAI dans le corps. La réponse conserve le format Gemini.

Pour la diffusion en continu, utilisez `:streamGenerateContent`. L'option `-N` désactive la mise en mémoire tampon de la sortie de curl afin que les événements apparaissent à mesure qu'ils arrivent :

```shell
curl -N -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:streamGenerateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

AI Gateway demande des événements envoyés par le serveur au fournisseur en amont ; vous n'avez pas besoin d'ajouter `?alt=sse` à l'URL d'AI Gateway. Consultez la [référence d'inférence Gemini][inference_apis-5] pour les champs de requête du fournisseur.

<!-- vale Datadog.headings = NO -->
### Appeler OpenAI Decisions {#call-openai-decisions}
<!-- vale Datadog.headings = YES -->

Utilisez l'API Decisions pour évaluer une entrée partagée par rapport à des questions typées. Sélectionnez un modèle dont la configuration AI Gateway prend en charge OpenAI Decisions, et préfixez son ID de modèle avec le slug du fournisseur AI Gateway :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/decisions" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "I was charged twice for my order.",
    "questions": [{
      "type": "choice",
      "name": "department",
      "instructions": "Select the team that should handle this request.",
      "choices": [{"value": "billing"}, {"value": "technical"}]
    }]
  }'
```

Lisez la réponse correspondante dans le tableau `answers` de la réponse. Le `name` de la question identifie sa réponse. Consultez le [guide OpenAI Decisions][inference_apis-6] pour les types de questions et les entrées acceptées.

<!-- vale Datadog.headings = NO -->
### Appeler System One {#call-system-one}
<!-- vale Datadog.headings = YES -->

Utilisez System One avec un endpoint Baseten, TypeSafe ou personnalisé compatible configuré qui prend en charge cette opération. System One utilise `state` et une carte de `questions` nommés, ce qui constitue une charge utile différente de celle d'OpenAI Decisions. Par exemple :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/systemone" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "state": "Please refund the duplicate charge.",
    "questions": {
      "department": {
        "type": "choice",
        "instructions": "Select the team that should handle this request.",
        "criteria": {
          "billing": "Billing, payments, and refunds",
          "technical": "Technical support"
        }
      }
    }
  }'
```

Ne définissez pas `stream: true`. AI Gateway rejette les requêtes System One en streaming. Pour un endpoint personnalisé compatible, AI Gateway ajoute `/systemone` à l'URL de base configurée du fournisseur pour former l'endpoint en amont.

AI Gateway préserve le format de réponse natif et utilise l'utilisation des jetons signalée pour la comptabilisation. Il ne traduit pas les requêtes System One en requêtes OpenAI Decisions ou l'inverse. Consultez la [référence System One][inference_apis-7] pour les détails de la charge utile en amont.

### Vérifier une requête {#verify-a-request}

1. Envoyez une requête sans risque avec l'opération que votre modèle prend en charge.
2. Confirmez que la réponse utilise le format natif attendu.
3. Ouvrez [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][inference_apis-8] et sélectionnez la plage horaire contenant votre requête.
4. Cliquez sur le modèle ou sur une barre de requête pour ouvrir {{< ui >}}Traces{{< /ui >}} avec les filtres correspondants.
5. Ouvrez le span AI Gateway. Vérifiez le fournisseur et le modèle utilisés, l'utilisation des jetons, les erreurs et le contenu capturé conformément au paramètre de capture de données effectif.

### Dépanner les requêtes {#troubleshoot-requests}

Pour les erreurs AI Gateway, inspectez l'en-tête de réponse `X-Ai-Gateway-Error-Code`. Les erreurs de validation du fournisseur peuvent utiliser différents messages et formats de réponse.

| Réponse ou symptôme | Que vérifier |
|---|---|
| Modèle Gemini ou fournisseur introuvable | Utilisez le slug du fournisseur AI Gateway dans le segment de l'éditeur et l'ID de modèle appartenant à ce fournisseur. |
| HTTP `400`, `unsupported_operation` | Vérifiez les opérations prises en charge par le modèle configuré et utilisez l'endpoint correspondant. |
| Une charge utile de décision est rejetée | Respectez le schéma de l'endpoint : OpenAI Decisions utilise `input` et un tableau de questions ; System One utilise `state` et une carte de questions. Lisez le message de validation du fournisseur pour plus de détails. |
| System One HTTP `400`, `bad_request`, `invalid request body` | Envoyez un objet JSON valide avec les champs de requête System One. |
| System One HTTP `400`, `bad_request`, `System One does not support streaming` | Supprimez `stream: true` et consommez la réponse non diffusée en continu. |
| La requête est refusée | Vérifiez le périmètre du jeton, l'accès au modèle, les budgets, les limites de débit et le [code d'erreur AI Gateway][inference_apis-9]. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[12]: /fr/getting_started/site/

[translation-1]: /ai_gateway/providers/#add-a-provider
[translation-2]: /ai_gateway/requests/#authenticate-requests
[translation-3]: /ai_gateway/routing/
[translation-4]: /getting_started/site/
[translation-5]: https://app.datadoghq.com/llm/gateway
[translation-6]: /ai_gateway/troubleshooting/
[inference_apis-1]: /ai_gateway/getting_started/
[inference_apis-2]: /ai_gateway/access_control/
[inference_apis-3]: /ai_gateway/security/#configure-data-capture
[inference_apis-4]: /getting_started/site/
[inference_apis-5]: https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference
[inference_apis-6]: https://developers.openai.com/api/docs/guides/decisions
[inference_apis-7]: https://docs.baseten.co/reference/inference-api/system-one
[inference_apis-8]: https://app.datadoghq.com/llm/gateway
[inference_apis-9]: /ai_gateway/troubleshooting/#error-codes
[requests-1]: /account_management/personal-access-tokens/
[requests-2]: /account_management/service-access-tokens/
[requests-3]: /account_management/workload_identity_federation/