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

Les politiques d'accès contrôlent qui peut appeler chaque modèle et règle de routage. Une politique répertorie les fournisseurs, les modèles, les règles de routage, ou une combinaison de ceux-ci, ainsi que les utilisateurs, [les équipes Datadog][13] et les comptes de service qui peuvent les utiliser.

La sélection d'un fournisseur inclut tous ses modèles, y compris les modèles ajoutés ultérieurement. La sélection de modèles ou de règles de routage individuels n'inclut que ces ressources. Une politique sans sélection n'accorde aucun accès.

Un appelant peut utiliser les modèles inclus dans la politique par défaut. Pour les autres modèles, il lui faut un accès **Runner** ou **Editor** sur une politique qui les inclut. Le même modèle provenant d'un autre fournisseur est une entrée distincte. Ajoutez chaque paire fournisseur et modèle que vous souhaitez régir, comme la paire OpenAI et la paire Amazon Bedrock.

AI Gateway refuse l'accès si aucune politique ne l'accorde.

## Politique par défaut {#default-policy}

L'onglet {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} définit la politique par défaut. Elle accorde à toute personne de votre organisation l'accès aux ressources sélectionnées.

L'ajout d'une ressource à une autre politique d'accès ne supprime pas l'accès accordé par la politique par défaut.

## Politiques d'accès {#access-policies}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] et créez une politique.
2. Sélectionnez les fournisseurs, les modèles et les règles de routage à inclure. Une politique peut contenir uniquement des modèles, uniquement des règles de routage, ou les deux. Les modèles seuls accordent un accès direct en tant que `<PROVIDER_SLUG>/<MODEL_ID>`. Ajoutez une règle de routage pour accorder l'accès à son alias `router/<RULE_SLUG>`. Les appelants atteignent les destinations de la règle uniquement via l'alias ; la règle n'accorde pas d'accès direct `<PROVIDER_SLUG>/<MODEL_ID>` à celles-ci.
3. Choisissez les utilisateurs, les équipes et les comptes de service, ainsi que leur niveau d'accès :
   - **Viewer** : peut voir la politique mais ne peut pas appeler ses modèles ou ses règles de routage.
   - **Runner** : peut appeler les modèles et les règles de routage de la politique.
   - **Editor** : peut appeler les modèles et les règles de routage de la politique et gérer les autres personnes qui y ont accès.

   Pour supprimer l'accès, sélectionnez **Remove Access**. Une nouvelle politique est ouverte à tous les membres de votre organisation jusqu'à ce que vous définissiez son accès ; définissez donc l'accès avant d'enregistrer la politique.
4. Facultatif : configurez {{< ui >}}Allow fast mode{{< /ui >}} et le niveau de raisonnement maximal. Un fournisseur peut utiliser un nom différent pour le mode rapide.

L'accès à une règle de routage dépend de ses cibles ; une modification de celles-ci change donc les destinations que peuvent atteindre les utilisateurs disposant du rôle Runner. Une règle de routage qui achemine vers une autre règle de routage nécessite son propre accès. Une requête vers `<PROVIDER_SLUG>/<MODEL_ID>` et une requête vers `router/<RULE_SLUG>` peuvent être autorisées ou refusées séparément. Testez les deux avec l'utilisateur ou le compte de service qui les envoie.

## Inspecter l'accès aux modèles {#inspect-model-access}

Utilisez {{< ui >}}Access inspector{{< /ui >}} pour voir quels modèles un utilisateur, un compte de service ou une équipe peut appeler. Recherchez par modèle, fournisseur ou compte de fournisseur pour voir qui a accès. Les listes des droits d'accès accordés et les détails des politiques incluent uniquement les politiques que vous pouvez consulter.

Pour utiliser l'inspecteur, votre organisation doit y avoir accès et vous devez disposer des autorisations `ai_gateway_config_read`, `user_access_read` et `teams_read`. Ouvrez [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] et sélectionnez {{< ui >}}Access inspector{{< /ui >}}.

### Quels modèles peuvent utiliser un utilisateur, un compte de service ou une équipe ? {#which-models-can-a-user-service-account-or-team-use}

1. Recherchez un utilisateur, un compte de service ou une équipe et sélectionnez le résultat correspondant.
2. Si vous le souhaitez, filtrez le tableau par modèle ou par compte de fournisseur.

   Pour un utilisateur ou un compte de service, le tableau affiche les modèles qu'il peut appeler, y compris ceux auxquels il a accès par l'intermédiaire d'équipes et de rôles. Pour une équipe, il affiche les droits d'accès accordés à l'équipe et ceux accordés à tous les membres de l'organisation. Les membres individuels d'une équipe peuvent disposer d'un accès supplémentaire.

3. Sélectionnez une ligne pour ouvrir un panneau latéral présentant les politiques qui accordent l'accès. Fermez le panneau pour revenir à vos résultats.

### Qui peut utiliser un modèle ou un fournisseur ? {#who-can-use-a-model-or-provider}

1. Recherchez un modèle, un fournisseur ou un compte de fournisseur.
2. Sélectionnez le résultat que vous souhaitez inspecter.
   - Pour un **modèle**, le tableau inclut les droits d'accès accordés au modèle et ceux accordés à l'ensemble de son compte de fournisseur. Utilisez la colonne {{< ui >}}Provider account{{< /ui >}} pour distinguer le même modèle sur différents comptes.
   - Pour un **fournisseur ou un compte de fournisseur**, le tableau affiche les droits d'accès qui couvrent tous les modèles d'un compte répertorié. Pour voir les droits d'accès accordés à un modèle particulier, recherchez ce modèle.
3. Sélectionnez une ligne pour voir les politiques qui accordent cet accès. Les droits d'accès accordés à toute l'organisation apparaissent sous la forme {{< ui >}}Everyone{{< /ui >}}. Un droit d'accès accordé à une équipe apparaît sur une seule ligne pour cette équipe.

## Configuration recommandée {#recommended-setup}

Pour mieux contrôler qui peut appeler des modèles :

- Incluez uniquement les ressources approuvées pour tout le monde dans la politique par défaut.
- Créez une politique d'accès pour chaque ensemble de modèles approuvés.
- N'accordez le niveau d'accès **Runner** qu'aux utilisateurs, équipes et comptes de service qui en ont besoin.
- Examinez régulièrement l'appartenance aux politiques et les cibles des règles de routage.
- Donnez l'autorisation `ai_gateway_config_write` uniquement aux administrateurs. Un utilisateur disposant de cette autorisation peut créer une politique d'accès pour tout fournisseur qu'il peut consulter.

## Restreindre l'accès en consultation et en modification aux ressources de la passerelle {#restrict-who-can-view-and-edit-gateway-resources}

Les politiques d'accès déterminent qui peut appeler des modèles. Indépendamment de cela, chaque politique d'accès, règle de routage, fournisseur et remplacement de capture de données possède ses propres paramètres d'accès, qui déterminent qui peut consulter et modifier cette ressource. Ces paramètres utilisent le [contrôle d'accès granulaire][14].

| Ressource | Où définir l'accès | Niveaux d'accès |
|---|---|---|
| Politique d'accès | Étape 3 de [Politiques d'accès](#access-policies) | Viewer, Runner, Editor |
| Règle de routage | L'étape {{< ui >}}Access{{< /ui >}} de l'éditeur de règles de routage | Viewer, Editor |
| Fournisseur | L'étape {{< ui >}}Access{{< /ui >}} de la configuration du fournisseur | Viewer, Editor |
| Remplacement de capture de données | L'action {{< ui >}}Permissions{{< /ui >}} du remplacement | Viewer, Editor |

Une ressource sans paramètres d'accès est ouverte à tous les membres de votre organisation. Les paramètres d'accès restreignent uniquement l'accès : les utilisateurs ont toujours besoin de `ai_gateway_config_read` pour voir la configuration de la passerelle et de `ai_gateway_config_write` pour la modifier.

Lorsque vous restreignez une ressource :

- Les utilisateurs sans accès ne la voient pas dans les listes, et une requête portant sur son ID renvoie le code HTTP `404`.
- Une politique d'accès qui inclut des fournisseurs, des modèles ou des règles de routage qu'un utilisateur ne peut pas voir les affiche comme restreints. L'enregistrement de la politique ne les supprime pas.
- Un remplacement de capture de données restreint s'applique toujours au trafic correspondant.

### Conservez l'accès pour les administrateurs et l'automatisation {#keep-access-for-administrators-and-automation}

Les restrictions s'appliquent à tout le monde, y compris aux administrateurs. Si les paramètres d'accès d'une ressource excluent votre automatisation, comme le compte de service utilisé par Terraform, l'automatisation ne peut plus lire la ressource. Terraform prévoit alors de la recréer, et la commande plan ou apply échoue.

Pour conserver l'accès à chaque ressource de passerelle, accordez à une équipe ou à un rôle un [accès sans restriction][15]. Sous {{< ui >}}Choose Content Scope{{< /ui >}}, sélectionnez {{< ui >}}Assets{{< /ui >}}, puis sélectionnez les types de ressources AI Gateway. Les membres obtiennent un accès **Editor** à toutes les ressources existantes et futures de ces types. La modification des paramètres d'accès d'une ressource individuelle ne supprime pas cet accès.

- Pour les politiques d'accès, **Editor** inclut **Runner**, donc un accès sans restriction aux politiques d'accès permet aux membres d'appeler tous les modèles inclus dans ces politiques. Accordez-le uniquement aux équipes et aux rôles qui en ont besoin.
- Pour l'automatisation, ajoutez le compte de service à un rôle dédié et accordez un accès sans restriction à ce rôle.

Un utilisateur disposant de l'autorisation `user_access_manage` peut [augmenter ses droits d'accès][16] à une ressource restreinte qu'il peut voir. Une ressource que l'utilisateur ne peut pas voir n'apparaît pas dans la passerelle ; mettez donc plutôt à jour sa politique de restriction à l'aide de l'[API des politiques de restriction][17].

## Effort de raisonnement et mode rapide {#reasoning-effort-and-fast-mode}

Utilisez des politiques d'accès pour contrôler quels appelants peuvent demander un effort de raisonnement supérieur ou un mode rapide premium. L'accès au modèle, les limites de raisonnement et l'autorisation du mode rapide sont des vérifications distinctes : l'accès à un modèle n'accorde pas toutes les options que ce modèle propose.

### Avant de commencer {#before-you-begin}

- Terminez la [configuration d'AI Gateway][reasoning-1].
- Disposez de `ai_gateway_config_read` et `ai_gateway_config_write` pour configurer les politiques.
- Utilisez une information d'identification d'appelant dont le principal et le périmètre autorisent `ai_gateway_usage`.
- Choisissez un modèle qui prend en charge le niveau de raisonnement ou le mode rapide que vous souhaitez tester. Une politique AI Gateway accorde une autorisation ; elle n'ajoute pas de capacité de fournisseur.

### Configurer la politique {#configure-the-policy}

1. Ouvrez [AI Gateway > Policies > Model access][reasoning-2].
2. Créez ou modifiez une politique.
3. Sélectionnez les modèles ou les règles de routage couverts par la politique.
4. Accordez aux utilisateurs, équipes ou comptes de service prévus un accès {{< ui >}}Runner{{< /ui >}} ou {{< ui >}}Editor{{< /ui >}}.
5. Pour définir un plafond, sélectionnez {{< ui >}}Limit maximum reasoning level{{< /ui >}} et choisissez une valeur sous {{< ui >}}Maximum reasoning level{{< /ui >}}. Les valeurs disponibles sont Off (`none`), Minimal, Low, Medium, High, X-High (`xhigh`) et Max.
6. Désactivez {{< ui >}}Allow fast mode{{< /ui >}} si les appelants ne doivent pas demander le niveau d'exécution premium d'un fournisseur.
7. Enregistrez la politique.
8. Testez avec une information d'identification appartenant à l'appelant prévu.

Les nouvelles politiques d'accès n'ont aucun plafond de raisonnement et autorisent le mode rapide. La sélection de {{< ui >}}Limit maximum reasoning level{{< /ui >}} définit initialement le plafond sur {{< ui >}}Medium{{< /ui >}} ; la désélection de cette option supprime le plafond. Les politiques existantes conservent leurs valeurs enregistrées.

Pour les paramètres à l'échelle de l'organisation, configurez les mêmes options sous {{< ui >}}Policies > Org defaults{{< /ui >}}. Examinez la section [Default policy](#default-policy) avant de modifier les modèles que tout le monde peut appeler.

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

Pour Anthropic Messages, AI Gateway considère que l'effort omis est `high`, sauf si l'historique de la conversation définit une autre valeur. Un plafond inférieur à `high` refuse donc les requêtes Messages qui omettent l'effort et ne comportent aucune valeur prioritaire. Définissez l'effort explicitement pour utiliser un plafond inférieur.

Pour les requêtes OpenAI et les requêtes Gemini natives sans contrôles de réflexion, l'effort omis réussit la vérification du raisonnement, y compris un plafond de `none`. Le fournisseur applique sa propre valeur par défaut ; AI Gateway n'infère ni ne réécrit cette valeur par défaut. Envoyez une valeur explicite pour contraindre et vérifier l'effort réel.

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

Une conversation peut remplacer l'effort au niveau de la requête. Pour Responses, le dernier élément d'entrée `configuration_update` avec `reasoning.effort` prévaut. Pour Messages, le dernier message de rôle système avec `output_config.effort` prévaut. AI Gateway vérifie la valeur de remplacement par rapport au plafond. Examinez l'historique fourni par le client lorsqu'un test utilise un effort effectif différent de celui attendu.

### Contrôler le mode rapide {#control-fast-mode}

AI Gateway reconnaît les champs de requête en mode premium suivants :

| Format de requête | Requête en mode rapide |
|---|---|
| OpenAI Responses and Chat Completions | `"service_tier": "fast"` ou `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

Le fournisseur et le modèle sélectionnés doivent prendre en charge la valeur que vous envoyez. La tarification et la disponibilité du fournisseur s'appliquent. Un fournisseur peut utiliser un nom de produit différent pour son niveau premium.

Les requêtes Gemini `generateContent` natives ne comportent pas de champ de mode rapide évalué par cette vérification. Les requêtes Gemini `rawPredict` contenant des requêtes Anthropic Messages utilisent les champs d'effort et de vitesse d'Anthropic.

La désactivation de {{< ui >}}Allow fast mode{{< /ui >}} refuse les requêtes en mode rapide, même dans la limite de raisonnement. L'activation du mode rapide ne supprime pas la limite de raisonnement.

### Comprendre les politiques qui se chevauchent {#understand-overlapping-policies}

AI Gateway évalue les politiques d'accès qui couvrent la ressource demandée et que l'appelant est autorisé à utiliser. Lorsqu'au moins une telle politique d'accès s'applique, ces politiques déterminent les options de la requête. Une politique par défaut plus permissive ne remplace pas un refus.

Parmi les politiques d'accès applicables :

- Pour être admissible, une politique doit autoriser à la fois le niveau de raisonnement demandé et le mode rapide, s'il est demandé.
- Une politique admissible avec un plafond de raisonnement explicite peut autoriser la requête.
- Si aucune politique d'accès applicable ne fixe de plafond, une politique admissible sans plafond autorise les niveaux reconnus jusqu'à `max`.
- Une politique sans plafond de raisonnement ne peut pas contourner le refus imposé par le plafond explicite d'une autre politique d'accès applicable.

Par exemple, si une politique applicable limite l'effort à `medium` et qu'une autre le limite explicitement à `high`, une requête `high` sans mode rapide peut être admissible via la seconde politique. Remplacer ce second plafond par un plafond non défini ne contourne pas la restriction explicite de la première politique.

Maintenez la cohérence de l'appartenance aux politiques et des limites lorsque plusieurs politiques couvrent les mêmes modèles.

### Vérifier les substitutions définies par les règles de routage {#check-routing-rule-overrides}

Une règle de routage peut configurer un niveau de raisonnement préféré pour une destination. Une préférence de routage est distincte du maximum d'une politique d'accès :

- La préférence de routage peut remplacer les paramètres de raisonnement de l'appelant pour cette destination.
- La requête effective reste soumise aux contrôles des politiques d'accès applicables.
- Si le modèle ou la requête ne peut pas utiliser la préférence, AI Gateway conserve les paramètres de l'appelant. Si la préférence dépasse un plafond de raisonnement, AI Gateway rétablit les paramètres de l'appelant et vérifie à nouveau toutes les conditions des politiques. La requête initiale doit toujours être autorisée.
- Chaque destination de repli est évaluée séparément.

Inspectez `X-Ai-Gateway-Reasoning-Override` dans la réponse qu'AI Gateway renvoie à l'appelant après tout repli. Une valeur `applied` signifie que la préférence a été appliquée ; `not_applied` signifie que les paramètres de l'appelant ont été conservés. Lorsqu'il est présent, `X-Ai-Gateway-Reasoning-Override-Reason` explique pourquoi la préférence n'a pas été appliquée. Les raisons possibles sont les suivantes :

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

Utilisez l'exemple Responses ci-dessus et un appelant de test dont vous avez examiné les politiques applicables :

1. Avec un plafond de `medium`, envoyez une requête directe pour `medium` à un modèle qui le prend en charge. Confirmez la réussite.
2. Modifiez uniquement le niveau d'effort demandé pour le porter à un niveau pris en charge supérieur à `medium`. Confirmez HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` et `error.reason: reasoning_level_not_allowed` dans la réponse JSON.
3. Envoyez une requête prise en charge en mode rapide premium, avec {{< ui >}}Allow fast mode{{< /ui >}} désactivé, qui est par ailleurs autorisée. Confirmez HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` et `error.reason: fast_mode_not_allowed`.
4. Activez {{< ui >}}Allow fast mode{{< /ui >}} sur la politique qui s'applique à l'appelant de test.
5. Répétez la requête et confirmez la réussite si le fournisseur l'accepte.
6. Suivez les demandes depuis [AI Gateway Overview][reasoning-6] jusque dans Agent Observability. Vérifiez la destination et les détails de l'erreur. Pour les préférences de routage, inspectez également les en-têtes de réponse.

Si une requête aboutit de manière inattendue, examinez toutes les politiques d'accès applicables ainsi que l'identité réelle de l'appelant. Si le fournisseur rejette une requête autorisée, vérifiez que le modèle prend en charge cet effort ou ce niveau premium. Consultez les [codes d'erreur d'AI Gateway][reasoning-7] pour distinguer les refus liés aux politiques des erreurs du fournisseur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /fr/account_management/teams/manage/
[14]: /fr/account_management/rbac/granular_access/
[15]: /fr/account_management/rbac/data_access/#unrestricted-user-groups
[16]: /fr/account_management/rbac/granular_access/#elevate-access-to-individual-resources
[17]: /fr/api/latest/restriction-policies/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes