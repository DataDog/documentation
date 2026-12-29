---
description: Utilisez les politiques par défaut et d'accès pour contrôler les modèles
  et les règles de routage que les appelants peuvent utiliser.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Contrôler l'accès aux modèles dans AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

Avant de commencer, consultez les [prérequis d'AI Gateway](/ai_gateway/getting_started/#prerequisites).

Les politiques d'accès contrôlent qui peut appeler chaque modèle et règle de routage. Une politique répertorie les fournisseurs, les modèles, les règles de routage, ou une combinaison de ceux-ci, ainsi que les utilisateurs, les [équipes Datadog][13] et les comptes de service qui peuvent les utiliser.

La sélection d'un fournisseur inclut tous ses modèles, y compris les modèles ajoutés ultérieurement. La sélection de modèles ou de règles de routage individuels n'inclut que ces ressources. Une politique sans sélection n'accorde aucun accès.

Un appelant peut utiliser les modèles inclus dans la politique par défaut. Pour les autres modèles, un appelant doit disposer d'un accès **Runner** ou **Editor** à une politique qui les inclut. Le même modèle provenant d'un autre fournisseur est une entrée distincte. Ajoutez chaque paire fournisseur-modèle que vous souhaitez régir, comme la paire OpenAI et la paire Amazon Bedrock.

AI Gateway refuse l'accès si aucune politique ne l'accorde.

## Politique par défaut {#default-policy}

L'onglet {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} définit la politique par défaut. Elle accorde à toute personne de votre organisation l'accès aux ressources sélectionnées.

L'ajout d'une ressource à une autre politique d'accès ne supprime pas l'accès accordé par la politique par défaut.

## Politiques d'accès {#access-policies}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] et créez une politique.
2. Sélectionnez les fournisseurs, les modèles et les règles de routage à inclure. Une politique peut contenir uniquement des modèles, uniquement des règles de routage, ou les deux. Les modèles seuls accordent un accès direct via `<PROVIDER_SLUG>/<MODEL_ID>`. Ajoutez une règle de routage pour accorder l'accès à son alias `router/<RULE_SLUG>`. Les appelants atteignent les destinations de la règle uniquement via l'alias ; la règle n'accorde pas d'accès direct `<PROVIDER_SLUG>/<MODEL_ID>` à celles-ci.
3. Choisissez les utilisateurs, les équipes et les comptes de service, ainsi que leur niveau d'accès :
   - **Viewer** : peut voir la politique mais ne peut pas appeler ses modèles ou ses règles de routage.
   - **Runner** : peut appeler les modèles et les règles de routage de la politique.
   - **Editor** : peut appeler les modèles et les règles de routage de la politique et gérer qui d'autre y a accès.

   Pour supprimer l'accès, sélectionnez **Remove Access**. Une nouvelle politique est ouverte à tous les membres de votre organisation jusqu'à ce que vous définissiez son accès ; configurez donc l'accès avant d'enregistrer la politique.
4. Facultatif : configurez {{< ui >}}Allow fast mode{{< /ui >}} et le niveau de raisonnement maximal. Un fournisseur peut utiliser un nom différent pour le mode rapide.

L'accès à une règle de routage suit les cibles de cette règle ; ainsi, une modification des cibles change les destinations accessibles aux appelants disposant de l'accès Runner. Une règle de routage qui achemine vers une autre règle de routage nécessite son propre accès. Une requête vers `<PROVIDER_SLUG>/<MODEL_ID>` et une requête vers `router/<RULE_SLUG>` peuvent être autorisées ou refusées séparément. Testez les deux avec l'utilisateur ou le compte de service qui les envoie.

## Configuration recommandée {#recommended-setup}

Pour contrôler plus strictement qui peut appeler les modèles :

- Incluez uniquement les ressources approuvées pour tout le monde dans la politique par défaut.
- Créez une politique d'accès pour chaque ensemble de modèles approuvés.
- N'accordez **Runner** qu'aux utilisateurs, équipes et comptes de service qui en ont besoin.
- Examinez régulièrement l'appartenance aux politiques et les cibles des règles de routage.
- Donnez l'autorisation `ai_gateway_config_write` uniquement aux administrateurs. Un utilisateur disposant de cette autorisation peut créer une politique d'accès pour tout fournisseur qu'il peut consulter.

## Effort de raisonnement et mode rapide {#reasoning-effort-and-fast-mode}

Utilisez des politiques d'accès pour contrôler quels appelants peuvent demander un effort de raisonnement supérieur ou un mode rapide premium. L'accès au modèle, les limites de raisonnement et l'autorisation de mode rapide sont des vérifications distinctes : l'accès à un modèle n'accorde pas toutes les options que ce modèle propose.

### Avant de commencer {#before-you-begin}

- Terminez la [configuration d'AI Gateway][reasoning-1].
- Disposez de `ai_gateway_config_read` et `ai_gateway_config_write` pour configurer les politiques.
- Utilisez une accréditation d'appelant dont le principal et le périmètre autorisent `ai_gateway_usage`.
- Choisissez un modèle qui prend en charge le niveau de raisonnement ou le mode rapide que vous souhaitez tester. Une politique AI Gateway accorde une autorisation ; elle n'ajoute pas de fonctionnalité de fournisseur.

### Configurer la politique {#configure-the-policy}

1. Ouvrez [AI Gateway > Policies > Model access][reasoning-2].
2. Créez ou modifiez une politique.
3. Sélectionnez les modèles ou les règles de routage couverts par la politique.
4. Accordez aux utilisateurs, équipes ou comptes de service concernés un accès {{< ui >}}Runner{{< /ui >}} ou {{< ui >}}Editor{{< /ui >}}.
5. Pour définir un plafond, sélectionnez {{< ui >}}Limit maximum reasoning level{{< /ui >}} et choisissez une valeur sous {{< ui >}}Maximum reasoning level{{< /ui >}}. Les valeurs disponibles sont Off (`none`), Minimal, Low, Medium, High, X-High (`xhigh`) et Max.
6. Désactivez {{< ui >}}Allow fast mode{{< /ui >}} si les appelants ne doivent pas demander le niveau d'exécution premium d'un fournisseur.
7. Enregistrez la politique.
8. Testez avec un identifiant d'accès appartenant à l'appelant prévu.

Les nouvelles politiques d'accès n'ont pas de plafond de raisonnement et autorisent le mode rapide. La sélection de {{< ui >}}Limit maximum reasoning level{{< /ui >}} définit initialement le plafond sur {{< ui >}}Medium{{< /ui >}} ; la désactivation de cette option supprime le plafond. Les politiques existantes conservent leurs valeurs enregistrées.

Pour les paramètres à l'échelle de l'organisation, configurez les mêmes options sous {{< ui >}}Policies > Org defaults{{< /ui >}}. Examinez la section [Politique par défaut](#default-policy) avant de modifier les modèles que tout le monde peut appeler.

### Définir un plafond de raisonnement {#set-a-reasoning-ceiling}

AI Gateway compare les niveaux reconnus dans l'ordre suivant :

```text
none < minimal < low < medium < high < xhigh < max
```

Un maximum de `medium` autorise `none`, `minimal`, `low` ou `medium` et refuse `high`, `xhigh` ou `max`. AI Gateway ne réduit pas une requête directe excessive au maximum configuré.

Tous les modèles ou API ne prennent pas en charge tous les niveaux de cet ordre. Utilisez une valeur prise en charge par le modèle sélectionné et envoyez-la dans le champ correspondant au format de votre requête :

| Format de requête | Champ de raisonnement |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| Gemini natif `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` ou `generationConfig.thinkingConfig.thinkingBudget` |

Pour Anthropic Messages, AI Gateway considère que l'effort omis correspond à `high`, sauf si l'historique de la conversation indique une autre valeur. Un plafond inférieur à `high` refuse donc les requêtes Messages qui omettent l'effort et dont l'historique n'indique aucune autre valeur. Définissez explicitement l'effort pour utiliser un plafond inférieur.

Pour les requêtes OpenAI et les requêtes Gemini natives sans paramètres de réflexion, l'absence de valeur d'effort n'empêche pas de passer la vérification du raisonnement, même avec un plafond de `none`. Le fournisseur applique sa propre valeur par défaut ; AI Gateway n'infère ni ne réécrit cette valeur par défaut. Envoyez une valeur explicite pour contraindre et vérifier l'effort réel.

Pour Gemini natif, AI Gateway associe `thinkingBudget` aux niveaux suivants :

| Budget de réflexion | Niveau de raisonnement |
|---|---|
| `0` | `none` |
| Négatif (réflexion dynamique) | `max` |
| `1` à `1024` | `low` |
| `1025` à `8192` | `medium` |
| `8193` à `24576` | `high` |
| Au-dessus de `24576` | `max` |

Lorsque `thinkingLevel` et `thinkingBudget` sont tous deux présents, le niveau le plus exigeant s'applique. Les niveaux non reconnus sont refusés.

Par exemple, utilisez un modèle qui prend en charge `medium` avec cette requête Responses. Chargez le jeton Datadog depuis votre gestionnaire de secrets dans `DD_AI_GATEWAY_TOKEN` :

```shell
curl -i -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Explain why retries need a limit.",
    "reasoning": {"effort": "medium"}
  }'
```

Consultez le [guide de raisonnement OpenAI][reasoning-4] et le [guide d'effort Anthropic][reasoning-5] pour connaître les options de requête spécifiques au modèle.

Le niveau d'effort défini dans une conversation peut prendre le pas sur celui défini dans la requête. Pour Responses, le dernier élément d'entrée `configuration_update` avec `reasoning.effort` a la priorité. Pour Messages, le dernier message ayant le rôle système et contenant `output_config.effort` a la priorité. AI Gateway vérifie la valeur de remplacement par rapport au plafond. Examinez l'historique fourni par le client lorsqu'un test utilise un effort effectif différent de celui attendu.

### Contrôler le mode rapide {#control-fast-mode}

AI Gateway reconnaît les champs de requête en mode premium suivants :

| Format de requête | Requête en mode rapide |
|---|---|
| Responses et Chat Completions d'OpenAI | `"service_tier": "fast"` ou `"service_tier": "priority"` |
| Messages Anthropic | `"speed": "fast"` |

Le fournisseur et le modèle sélectionnés doivent prendre en charge la valeur que vous envoyez. La tarification et la disponibilité du fournisseur s'appliquent. Un fournisseur peut utiliser un nom de produit différent pour son niveau premium.

Les requêtes Gemini `generateContent` natives ne possèdent pas de champ de mode rapide évalué par cette vérification. Les requêtes Gemini `rawPredict` contenant des données au format Anthropic Messages utilisent les champs d'effort et de vitesse d'Anthropic.

La désactivation de {{< ui >}}Allow fast mode{{< /ui >}} entraîne le refus des requêtes en mode rapide, même si elles respectent le plafond de raisonnement. L'activation du mode rapide ne supprime pas le plafond de raisonnement.

### Comprendre les politiques qui se chevauchent {#understand-overlapping-policies}

AI Gateway évalue les politiques d'accès qui couvrent la ressource demandée et que l'appelant est autorisé à utiliser. Lorsqu'au moins une telle politique d'accès s'applique, ces politiques déterminent les options de la requête. Une politique par défaut plus permissive ne prévaut pas sur un refus.

Parmi les politiques d'accès applicables :

- Pour être admissible, une politique doit autoriser le niveau de raisonnement demandé ainsi que le mode rapide, si celui-ci est demandé.
- Une politique admissible qui définit un plafond de raisonnement explicite peut autoriser la requête.
- Si aucune politique d'accès applicable ne définit de plafond, une politique admissible sans plafond autorise les niveaux reconnus jusqu'à `max`.
- Une politique sans plafond de raisonnement ne peut pas contourner un plafond explicite qu'une autre politique d'accès applicable rejette.

Par exemple, si une politique applicable limite l'effort à `medium` et qu'une autre le limite explicitement à `high`, une requête `high` sans mode rapide peut être autorisée par la seconde politique. Remplacer ce second plafond par un plafond non défini ne contourne pas la restriction explicite de la première politique.

Maintenez la cohérence de l'appartenance aux politiques et des limites lorsque plusieurs politiques couvrent les mêmes modèles.

### Vérifier les substitutions effectuées par les règles de routage {#check-routing-rule-overrides}

Une règle de routage peut configurer un niveau de raisonnement préféré pour une destination. Une préférence de routage est distincte du maximum d'une politique d'accès :

- La préférence de routage peut remplacer les paramètres de raisonnement de l'appelant pour cette destination.
- La requête effective reste soumise aux vérifications des politiques d'accès applicables.
- Si le modèle ou la requête ne peut pas utiliser la préférence, AI Gateway conserve les paramètres de l'appelant. Si la préférence dépasse un plafond de raisonnement, AI Gateway rétablit les paramètres de l'appelant et vérifie à nouveau toutes les conditions des politiques. La requête originale doit toujours être autorisée.
- Chaque destination de secours est évaluée séparément.

Inspectez `X-Ai-Gateway-Reasoning-Override` dans la réponse qu'AI Gateway renvoie à l'appelant après tout recours à une destination de secours. Une valeur `applied` signifie que la préférence a été appliquée ; `not_applied` signifie que les paramètres de l'appelant ont été conservés. Lorsqu'il est présent, `X-Ai-Gateway-Reasoning-Override-Reason` explique pourquoi la préférence n'a pas été appliquée. Les raisons incluent :

| Raison | Signification |
|---|---|
| `catalog_unsupported` | Le catalogue de modèles ne prend pas en charge la préférence demandée. |
| `translator_unavailable` | La traduction n'est pas disponible pour la préférence demandée. |
| `request_incompatible` | La requête ne peut pas utiliser la préférence. |
| `policy_denied` | La préférence dépasse un plafond de raisonnement applicable. |
| `forced_tool_choice` | Le choix d'outil forcé est en conflit avec la configuration de raisonnement préférée. |
| `sampling_parameters` | Les paramètres d'échantillonnage sont en conflit avec la configuration de raisonnement préférée. |
| `manual_thinking_translation` | La traduction ne peut pas conserver la configuration de réflexion manuelle avec cette préférence. |

Ces en-têtes décrivent la réponse renvoyée, et non chaque destination tentée.

### Vérifier la politique {#verify-the-policy}

Utilisez l'exemple de Responses ci-dessus et un appelant de test dont vous avez examiné les politiques applicables :

1. Avec un plafond de `medium`, envoyez une demande directe pour `medium` à un modèle qui le prend en charge. Confirmez la réussite.
2. Modifiez uniquement l'effort demandé à un niveau pris en charge supérieur à `medium`. Confirmez HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` et `error.reason: reasoning_level_not_allowed` dans la réponse JSON.
3. Envoyez une requête en mode rapide premium prise en charge, avec {{< ui >}}Allow fast mode{{< /ui >}} désactivé, et par ailleurs autorisée. Confirmez HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` et `error.reason: fast_mode_not_allowed`.
4. Activez {{< ui >}}Allow fast mode{{< /ui >}} sur la politique qui s'applique à l'appelant de test.
5. Répétez la requête et confirmez la réussite si le fournisseur l'accepte.
6. Suivez les requêtes depuis [AI Gateway Overview][reasoning-6] vers Agent Observability. Vérifiez la destination et les détails de l'erreur. Pour les préférences de routage, inspectez également les en-têtes de réponse.

Si une requête aboutit de manière inattendue, examinez toutes les politiques d'accès applicables ainsi que l'identité réelle de l'appelant. Si le fournisseur rejette une requête autorisée, vérifiez que le modèle prend en charge cet effort ou ce niveau premium. Consultez [AI Gateway error codes][reasoning-7] pour distinguer les refus de politique des erreurs du fournisseur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /fr/account_management/teams/manage/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes