---
description: Configurez les budgets et les limites de débit, examinez le trafic correspondant
  et surveillez les dépenses et l'utilisation.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Contrôler les dépenses et l'utilisation de l'AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
L'AI Gateway est en Preview.
{{< /callout >}}

Avant de commencer, examinez les [prérequis de l'AI Gateway](/ai_gateway/getting_started/#prerequisites).

## Définir des budgets {#set-budgets}

Un budget suit les dépenses pour le trafic correspondant de l'AI Gateway sur une journée, une semaine ou un mois civil UTC. Il peut bloquer les requêtes lorsque la limite est atteinte.

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9] et cliquez sur {{< ui >}}New budget{{< /ui >}}.
2. Choisissez le trafic à faire correspondre. Sélectionnez {{< ui >}}Everything{{< /ui >}} pour suivre toutes les dépenses de l'AI Gateway, ou ciblez un utilisateur, une équipe, un modèle, un fournisseur ou un tag personnalisé. Envoyez un tag personnalisé dans un en-tête de requête `x-dd-tag-<KEY>: <VALUE>`, par exemple `x-dd-tag-ai_agent: claudecode`. Une requête correspond au budget lorsqu'elle inclut tous les filtres que vous avez sélectionnés. Le formulaire estime les correspondances historiques et renvoie aux spans correspondants dans Agent Observability.
3. Saisissez une limite de dépenses et sélectionnez une fenêtre {{< ui >}}Daily{{< /ui >}}, {{< ui >}}Weekly{{< /ui >}} ou {{< ui >}}Monthly{{< /ui >}}. La fenêtre suit le calendrier UTC.
4. Examinez {{< ui >}}Track existing usage for current period{{< /ui >}}, qui est sélectionné par défaut lorsqu'il est disponible pour la configuration du budget. Il inclut l'utilisation correspondante et tarifée déjà enregistrée dans Agent Observability pendant la fenêtre actuelle, y compris l'utilisation antérieure à la création du budget. Après avoir enregistré le budget, vérifiez ses dépenses initiales. Les requêtes toujours en cours ou l'utilisation non encore enregistrée pourraient être absentes de ce montant initial. Décochez l'option pour ne comptabiliser que les dépenses effectuées après la création du budget.
5. Choisissez un mode d'application et un seuil d'alerte, puis enregistrez le budget.

| Mode d'application | Comportement |
|---|---|
| Block | Les requêtes correspondantes sont rejetées avec HTTP `402` jusqu'à la réinitialisation de la fenêtre. |
| Alert-only | Les requêtes continuent. Le monitor `AI Gateway budget: <BUDGET_NAME>` déclenche des alertes au seuil d'alerte et à la limite. |

Lorsqu'un budget est limité à une [équipe Datadog][13], il s'applique aux requêtes des membres de cette équipe. L'équipe ne doit pas autoriser l'adhésion ouverte : l'API rejette une équipe à adhésion ouverte, et un sélecteur par équipe ne correspond pas à une telle équipe. Pour sélectionner une équipe, envoyez `x-ai-gateway-team: <TEAM_SLUG>` avec le slug d'une équipe à laquelle l'appelant appartient. L'en-tête sélectionne les budgets d'équipe qui s'appliquent ; les budgets personnels et à l'échelle de l'organisation correspondants s'appliquent également. Une requête sans en-tête correspond aux budgets de chaque équipe dont l'appelant fait directement partie, et son coût total est comptabilisé pour chacun d'eux. La sélection d'équipe n'accorde pas l'accès au modèle. Consultez [Codes d'erreur](/ai_gateway/troubleshooting/#error-codes) pour les sélections d'équipe non valides ou non autorisées.

Datadog crée un [monitor][10] nommé `AI Gateway budget: <BUDGET_NAME>` pour chaque budget et avertit le créateur du budget au seuil d'alerte et lorsque la limite est atteinte. Sur la page des détails du budget, cliquez sur l'icône du monitor à côté de {{< ui >}}Warning threshold{{< /ui >}} pour modifier les destinataires et le message.

La liste des budgets affiche les budgets actifs, les dépenses suivies, les budgets à risque et les dépenses **Untracked** qui ne correspondent à aucun budget. Un budget créé dans l'interface utilisateur inclut l'utilisation correspondante antérieure de la période en cours lorsque {{< ui >}}Track existing usage for current period{{< /ui >}} est sélectionné, ce qui est la valeur par défaut. Un budget créé via l'API ne comptabilise que les dépenses postérieures à sa création, sauf si vous définissez `track_existing`. Utilisez les filtres Team, User, Model, Provider et Tag pour examiner la couverture.

### Prérequis des budgets {#budget-prerequisites}

- [Accès à AI Gateway et à un fournisseur configuré][budgets-2].
- L'autorisation `ai_gateway_config_read` pour consulter les budgets et `ai_gateway_config_write` pour les modifier.
- [Identifiants de la Datadog API][budgets-3] pour les exemples d'API. L'identité associée à la clé d'application et son périmètre doivent permettre d'obtenir les autorisations requises.
- Un modèle avec un prix utilisable. L'application du budget nécessite qu'AI Gateway calcule le coût de la requête. Vérifiez le prix dans le [Model Catalog][budgets-4].

### Choisir une allocation partagée ou par valeur {#choose-a-shared-or-per-value-allowance}

Le sélecteur d'un budget définit à la fois le trafic auquel il correspond et la manière dont il regroupe les dépenses. L'[API AI Gateway][budgets-5] prend en charge les dimensions de sélecteur suivantes :

| Dimension | Éléments correspondants |
|---|---|
| `user_id` | L'ID de l'utilisateur authentifié. |
| `team_id` | Un ID d'équipe Datadog correspondant. La sélection d'équipe suit les [règles relatives à l'en-tête d'équipe d'AI Gateway][budgets-1]. |
| `model` | Le modèle de destination résolu, y compris une destination sélectionnée par routage ou repli. |
| `provider` | Le fournisseur de destination résolu. |
| `tag:<KEY>` | Un tag de requête personnalisé, tel que `tag:project` pour l'en-tête `x-dd-tag-project`. |

Chaque entrée de sélecteur doit correspondre. Au sein d'une entrée, `values` accepte l'une des valeurs listées. Avec `per_value: true`, omettez `values` pour accepter toute valeur présente pour cette dimension. Une entrée sans `values` ni `per_value: true` est ignorée, et un sélecteur sans entrée restante correspond à tout le trafic.

Définissez `per_value` pour contrôler la manière dont l'allocation est partagée :

| Configuration | Résultat pour un budget mensuel de 100 $ |
|---|---|
| Toutes les entrées utilisent `per_value: false` | Tout le trafic correspondant partage 100 $. |
| `user_id` utilise `per_value: true` | Chaque utilisateur correspondant dispose de 100 $. |
| `user_id` et `tag:project` utilisent `per_value: true` | Chaque combinaison distincte d'utilisateur et de projet dispose de 100 $. |
| `tag:project` filtre sur `search`, et `user_id` utilise `per_value: true` | Chaque utilisateur dispose de 100 $ pour le trafic tagué `project:search`. |

Une allocation distincte est une **instance** du budget. La capacité de base d'un budget par valeur est l'allocation pour chaque instance, et non un plafond de dépenses total pour le budget. Ajoutez un budget partagé distinct si vous avez également besoin d'un plafond global.

Une requête sans dimension par valeur ne correspond pas à ce budget. Par exemple, un budget divisé par `tag:project` ne couvre pas les requêtes sans `x-dd-tag-project`. Examinez les dépenses non suivies et ajoutez un budget partagé pour couvrir le trafic si nécessaire.

#### Créer des allocations mensuelles indépendantes {#create-independent-monthly-allowances}

Les montants de l'API utilisent des microcents : **1 $ = 100 000 000 microcents**. Remplacez les identifiants avant d'exécuter l'exemple. Le sélecteur de site met à jour le host de l'API. La requête suivante crée une allocation mensuelle de 100 $ pour chaque utilisateur envoyant des requêtes taguées `project:search` :

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "budgets",
      "attributes": {
        "name": "Monthly search allowance per user",
        "selector": [
          {"dim": "tag:project", "values": ["search"], "per_value": false},
          {"dim": "user_id", "per_value": true}
        ],
        "capacity_microcents": 10000000000,
        "window_policy": "MONTHLY",
        "warning_threshold": 0.9,
        "enforcement": "NOTIFY"
      }
    }
  }'
```

Utilisez `DAILY`, `WEEKLY` ou `MONTHLY` pour `window_policy`. `NOTIFY` (Alert-only dans l'interface utilisateur) permet aux requêtes de continuer lorsqu'une allocation est épuisée. `BLOCK` (Block dans l'interface utilisateur) rejette les nouvelles requêtes correspondantes avec HTTP `402`. Commencez par `NOTIFY` et examinez la couverture avant de passer à `BLOCK`.

Dans le corps de la requête :

- `enforcement` est requis et n'a pas de valeur par défaut.
- `warning_threshold` est une fraction supérieure à `0` et au plus `1`. La valeur par défaut est `0.9` (90 %).
- `per_value` et `track_existing` ont pour valeur par défaut `false` lorsqu'ils sont omis.

Pour inclure l'utilisation correspondante antérieure de la même période comptable, définissez `track_existing: true`. Cela inclut l'utilisation tarifée enregistrée dans Agent Observability, avec un montant de départ distinct pour chaque instance. Vérifiez les dépenses résultantes après la création. Les requêtes en cours ou l'utilisation non encore enregistrée peuvent être absentes. L'utilisation financée par abonnement est exclue.

L'utilisation historique ne peut pas être importée pour les sélecteurs qui dépendent de tags supprimés ou remplacés dans les étendues enregistrées, tels que `tag:env` ou `tag:ml_app`. Cela s'applique également aux clés de tag personnalisées commençant par `gateway.`. Utilisez des tags personnalisés spécifiques à l'application, tels que `project`, pour la comptabilité historique.

L'API rejette également les valeurs de filtre vides et les listes par valeur contenant des valeurs que les étendues enregistrées ne peuvent pas distinguer, telles que `Prod` et `prod`. Les sélecteurs d'équipe nécessitent des données comptables historiques complètes sur l'équipe. Si la validation ne permet pas de confirmer ces exigences, l'API renvoie HTTP `400` pour `track_existing` avant d'enregistrer la création ou la mise à jour. Cette vérification s'applique aux budgets basés sur des sélecteurs. Dans d'autres cas, même si l'importation échoue, une réponse de réussite est renvoyée et le budget commence à zéro ; vérifiez donc les dépenses initiales.

### Inspecter les instances de budget {#inspect-budget-instances}

Enregistrez l'ID de budget renvoyé lors de la création. Listez ses instances :

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets/<BUDGET_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Pour chaque instance, examinez `split_dims`, `spend_microcents` et `effective_capacity_microcents`. Copiez `instance_key` à partir de cette réponse lors de l'ajustement d'une instance ; ne le construisez pas à partir des valeurs de dimension.

Utilisez `GET /api/v2/budgets/<BUDGET_ID>/instances/summary` pour les dépenses globales et le nombre d'instances approchant ou dépassant leur allocation. Utilisez le paramètre de requête `window` pour consulter une période comptable précédente. Consultez la [référence de l'API][budgets-5] pour les filtres et la pagination.

### Ajuster un budget actif {#adjust-an-active-budget}

Choisissez si une modification doit affecter l'allocation de base pour les périodes futures ou uniquement la période active.

| Objectif | Opération API | Effet |
|---|---|---|
| Modifier l'allocation de base | `PATCH /api/v2/budgets/<BUDGET_ID>` avec `capacity_microcents` | Modifie la capacité pour les périodes futures. |
| Donner une capacité temporaire à une instance | `POST /api/v2/budgets/<BUDGET_ID>/instances/capacity` avec `instance_key`, `capacity_microcents` et, facultativement, `reason` | Modifie uniquement l'allocation de la période active de cette instance. |
| Modifier toutes les instances existantes pour cette période | `PATCH /api/v2/budgets/<BUDGET_ID>/current-period` avec `capacity_microcents` et, facultativement, `reason` | Remplace l'allocation de la période active. Pour un budget par valeur, affecte uniquement les instances existantes. |
| Réinitialiser les dépenses d'une instance | `POST /api/v2/budgets/<BUDGET_ID>/instances/reset` avec `instance_key` et, facultativement, `reason` | Réinitialise les dépenses de la période active de cette instance et enregistre l'ajustement. |
| Réinitialiser les dépenses de toutes les instances actives | `POST /api/v2/budgets/<BUDGET_ID>/current-period/reset` avec, facultativement, `reason` | Réinitialise les dépenses des instances actives et enregistre l'ajustement. |

Une dérogation pour la période active expire à la fin de celle-ci ; la période suivante utilise l'allocation de base. La réinitialisation des dépenses d'une instance modifie la comptabilité budgétaire, et non les requêtes sous-jacentes ou les frais du fournisseur. Incluez un motif pour expliquer l'ajustement.

Un budget à périmètre fixe utilise les champs `user_id`, `team_id` ou `tags` de l'API sans `selector`. Il dispose d'une allocation partagée. Pour ces budgets, `apply_to_current_period: true` lors d'une mise à jour de définition modifie également l'allocation active. Les budgets basés sur des sélecteurs rejettent cette option ; utilisez plutôt les opérations de période ou d'instance. Une dérogation pour toutes les instances existantes renvoie HTTP `409` si aucune instance n'existe encore.

Le périmètre et la politique de période ne peuvent pas être modifiés pour un budget existant. Créez un budget de remplacement si l'un ou l'autre change. La suppression d'un budget l'archive et conserve l'historique des périodes.

### Vérifier la couverture et l'application {#verify-coverage-and-enforcement}

Utilisez un tag de test dédié et une petite allocation pour vérifier la configuration avant de l'appliquer au trafic de production.

1. Envoyez une requête avec le tag auquel correspond le budget. Confirmez que la requête aboutit et que son coût apparaît dans l'instance attendue.
2. Pour un budget par valeur, envoyez des requêtes provenant de deux utilisateurs différents ou portant deux valeurs de tag différentes qui correspondent aux critères. Confirmez que ces utilisateurs ou ces valeurs de tag apparaissent comme des instances distinctes.
3. Envoyez une requête sans le tag de répartition. Confirmez qu'elle n'est pas comptabilisée dans ce budget, puis vérifiez si un budget partagé la couvre.
4. En mode Alert-only (`NOTIFY`), confirmez que les requêtes continuent d'être traitées après l'épuisement d'une allocation. En mode Block (`BLOCK`), confirmez qu'une nouvelle requête correspondante renvoie HTTP `402` avec `budget_exceeded`.
5. Confirmez qu'une autre instance avec une capacité disponible peut toujours envoyer des requêtes, à moins qu'un budget partagé distinct ne soit également épuisé.

Une requête est comptabilisée dans chaque budget correspondant. Une allocation personnelle disponible ne contourne pas une allocation d'équipe ou d'organisation épuisée. Les réponses déjà en cours peuvent se terminer après l'atteinte d'une allocation. AI Gateway vérifie un budget avant chaque requête et enregistre le coût une fois la réponse terminée, si bien que la requête qui atteint la limite et celles qui sont exécutées en même temps peuvent entraîner des dépenses supérieures à cette limite. Le trafic des fournisseurs d'abonnement et les opérations non mesurées en jetons, comme la recherche sur le Web et le comptage des jetons, ne sont ni comptabilisés ni bloqués. Si AI Gateway ne peut pas effectuer une vérification budgétaire, il autorise la requête.

### Résoudre les problèmes de comptabilisation des dépenses dans les budgets {#troubleshoot-budget-accounting}

| Symptôme | Vérification |
|---|---|
| Les dépenses n'apparaissent pas dans une instance | Vérifiez l'appelant, la sélection de l'équipe, l'orthographe du tag et chaque entrée du sélecteur. Vérifiez la tarification du modèle et accordez du temps pour que les requêtes terminées apparaissent. |
| Tous les appelants consomment la même allocation | Vérifiez que la dimension destinée à avoir des allocations indépendantes utilise `per_value: true`. |
| Une allocation a changé pour la période suivante mais pas pour celle-ci | Mettez à jour l'instance active ou la période comptable séparément de la capacité de base. |
| Une requête échoue avec `budget_pricing_unavailable` | Définissez un prix utilisable pour un modèle facturé par jeton dans le [Model Catalog][budgets-4], choisissez un modèle dont le prix est défini ou passez en mode Alert-only (`NOTIFY`). |
| Les dépenses globales dépassent la capacité de base | Pour un budget par valeur, comparez chaque instance à sa propre capacité effective. La capacité de base n'est pas le plafond total. |

## Définir des limites de débit {#set-rate-limits}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les limites de débit sont disponibles en Preview. Pour les activer pour votre organisation, contactez votre Customer Success Manager.
{{< /callout >}}

Une limite de débit plafonne les requêtes AI Gateway correspondantes, les jetons d'entrée, les jetons de sortie ou les dépenses sur une fenêtre glissante. Utilisez les limites de débit pour protéger le quota du fournisseur contre les agents ou scripts incontrôlés, partager la capacité entre les équipes ou plafonner le trafic vers un modèle coûteux. [Les budgets](/ai_gateway/spend_controls/#set-budgets) plafonnent les dépenses sur une journée, une semaine ou un mois ; les limites de débit plafonnent le trafic sur une minute glissante. Les fenêtres supérieures à une minute, jusqu'à 24 heures, sont activées par organisation pendant la phase Preview. Pour les demander, contactez votre Customer Success Manager.

### Créer une limite de débit {#create-a-rate-limit}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15] et cliquez sur {{< ui >}}New rate limit{{< /ui >}}.
2. Choisissez le trafic à faire correspondre. Laissez le périmètre vide pour couvrir tout le trafic AI Gateway de votre organisation, ou ciblez un utilisateur, une équipe, un modèle, un fournisseur ou un tag personnalisé. Envoyez un tag personnalisé dans un en-tête de requête `x-dd-tag-<KEY>: <VALUE>`. Une requête correspond à la limite de débit lorsqu'elle inclut tous les filtres que vous avez sélectionnés.
3. Définissez au moins une limite : {{< ui >}}Requests / minute{{< /ui >}}, {{< ui >}}Input tokens / minute{{< /ui >}} ou {{< ui >}}Output tokens / minute{{< /ui >}}.
4. Choisissez un mode, puis enregistrez la limite de débit.

| Mode | Comportement |
|---|---|
| Alert | Les requêtes dépassant la limite continuent d'être traitées. La limite de débit affiche le statut {{< ui >}}Would limit{{< /ui >}}. Il s'agit du mode par défaut. |
| Enforce | Les nouvelles requêtes dépassant la limite sont rejetées avec le code HTTP `429`. Les réponses diffusées en continu qui sont déjà en cours se terminent. Si une règle de routage comporte une autre destination qui n'est pas concernée par la limite de débit, AI Gateway bascule vers cette destination. |

Commencez en mode Alert et examinez la limite de débit pendant quelques jours avant de passer au mode Enforce. Le statut {{< ui >}}Would limit{{< /ui >}} reflète uniquement la minute glissante en cours ; utilisez donc le monitor de la limite de débit et le nombre de requêtes limitées au cours des 15 dernières minutes.

### Comment les limites de débit sont comptabilisées {#how-rate-limits-are-counted}

- Les limites par minute s'appliquent à une fenêtre glissante de 60 secondes. Des fenêtres plus longues sont également disponibles. Voir [Choisir la métrique et la fenêtre](#choose-the-metric-and-window).
- Une règle partagée regroupe le trafic correspondant dans une seule allocation. Par exemple, une règle d'équipe partagée de 600 requêtes par minute accorde à toute l'équipe 600 requêtes. Les règles par valeur accordent à chaque valeur correspondante sa propre allocation.
- Une requête est comptabilisée pour chaque limite de débit à laquelle elle correspond. AI Gateway ne l'accepte que si chaque limite de débit correspondante en mode Enforce dispose d'une capacité disponible.
- Les jetons et le coût sont comptabilisés lorsqu'une réponse est terminée, de sorte que les requêtes déjà en cours peuvent faire dépasser la limite de consommation.
- Une limite de débit définie pour une [équipe Datadog][13] s'applique aux requêtes qui sélectionnent cette équipe avec l'en-tête `x-ai-gateway-team: <TEAM_SLUG>`. Utilisez le slug d'une équipe à laquelle l'appelant appartient. Sans l'en-tête, elle s'applique aux requêtes des utilisateurs qui appartiennent directement à l'équipe.
- Si une requête bascule vers une autre destination, elle est comptabilisée une fois pour chaque limite de débit.
- Si AI Gateway ne peut pas effectuer une vérification de limite de débit, elle autorise la requête.
- Votre organisation peut avoir jusqu'à 100 limites de débit actives. Les modifications s'appliquent en quelques secondes.
- Si AI Gateway ne peut pas vérifier une limite de débit, elle accepte la requête.

Les limites de débit d'AI Gateway sont distinctes des limites de débit de votre fournisseur de modèle. Une requête peut rester en dessous de toutes les limites de débit d'AI Gateway et recevoir tout de même une réponse `429` du fournisseur.

### Réponses en cas de dépassement d'une limite de débit {#rate-limited-responses}

Lorsqu'une limite de débit en mode Enforce rejette une requête, AI Gateway renvoie le code HTTP `429` avec le code d'erreur `gateway_rate_limit`. La réponse utilise le format d'erreur de l'API que vous avez appelée (OpenAI, Anthropic ou Gemini). La réponse inclut ces en-têtes :

| En-tête | Valeur |
|---|---|
| `Retry-After` | Secondes avant que la requête ne respecte la limite de débit. |
| `X-Ai-Gateway-Error-Code` | `gateway_rate_limit`. Un `429` de fournisseur n'inclut pas cet en-tête. |
| `X-Ai-Gateway-Ratelimit-Id` | L'identifiant de la limite de débit qui a rejeté la requête. |
| `X-Ai-Gateway-Ratelimit-Window` | La fenêtre glissante plus longue qui a été dépassée, telle que `1h`. Absent lorsqu'une limite par minute a rejeté la requête. |
| `X-Ai-Gateway-Ratelimit-Limit-<METRIC>` | La limite autorisée qui a été dépassée. |
| `X-Ai-Gateway-Ratelimit-Remaining-<METRIC>` | `0`. |
| `X-Ai-Gateway-Ratelimit-Reset-<METRIC>` | Temps avant que la requête ne soit conforme, par exemple `12s`. |

`<METRIC>` est `Requests`, `Input-Tokens`, `Output-Tokens` ou `Cost`, selon la limite qui a été dépassée. Les valeurs de l'en-tête `Cost` sont en microcents (1 $ = 100 000 000 microcents). Par exemple, une requête qui dépasse une limite de requêtes par minute renvoie `X-Ai-Gateway-Ratelimit-Limit-Requests`.

Les clients qui réessaient après avoir reçu `429` doivent attendre la durée indiquée par `Retry-After` avant de réessayer.

### Surveiller l'utilisation de la limite de débit {#monitor-rate-limit-usage}

La liste des limites de débit affiche l'utilisation sur une minute glissante et le statut de chaque règle. Elle affiche également les requêtes limitées au cours des 15 dernières minutes. Le décompte inclut les requêtes qui ont basculé vers une autre destination. L'utilisation devient orange à 80 % d'une limite et rouge lorsque la limite est atteinte.

| Statut | Signification |
|---|---|
| Within limit | L'utilisation est inférieure à 80 % de chaque limite. |
| Near limit | L'utilisation est égale ou supérieure à 80 % d'au moins une limite. |
| Limiting | Une limite de débit en mode Enforce est atteinte et rejette les nouvelles requêtes. |
| Would limit | Une limite de débit en mode Alert est atteinte. Les requêtes se poursuivent. |

Lorsqu'au moins une limite de débit existe, la liste inclut également une ligne **Untracked** pour le trafic auquel aucune limite de débit en mode Enforce ne correspond.

### Prérequis pour la limite de débit {#rate-limit-prerequisites}

- [Accès à AI Gateway et fournisseur configuré][rate_limits-2].
- L'autorisation `ai_gateway_config_read` pour inspecter les limites de débit et `ai_gateway_config_write` pour les modifier.
- [Identifiants Datadog API][rate_limits-3] pour les exemples d'API. Le principal et le périmètre de la clé d'application doivent permettre d'accorder les autorisations requises.
- Un prix de modèle utilisable pour les limites de dépenses appliquées. Vérifiez le modèle dans le [Model Catalog][rate_limits-4].

Pour le workflow de base dans l'interface utilisateur et les en-têtes de réponse, consultez [Set rate limits][rate_limits-5]. Les fenêtres plus longues et les limites de dépenses sont configurées via l'[AI Gateway API][rate_limits-6]. Des fenêtres plus longues doivent être activées pour votre organisation. Sans elles, l'API renvoie HTTP `400` avec `rate_limit_windows_disabled`. L'interface utilisateur prend en charge les allocations partagées ou par valeur pour les limites de requêtes et de jetons par minute.

### Choisir la métrique et la fenêtre {#choose-the-metric-and-window}

Une limite de débit peut contenir jusqu'à quatre paires de métriques et de fenêtres, en comptant à la fois les limites par minute et les limites sur fenêtre plus longue.

| Métrique | Attribut par minute | Fenêtre plus longue `metric` | Unité |
|---|---|---|---|
| Requêtes | `requests_per_minute` | `requests` | Requêtes |
| Jetons d'entrée | `input_tokens_per_minute` | `input_tokens` | Jetons |
| Jetons de sortie | `output_tokens_per_minute` | `output_tokens` | Jetons |
| Dépenses | `cost_microcents_per_minute` | `cost` | Microcents : 1 $ = 100 000 000 microcents |

Les limites par minute utilisent une fenêtre glissante de 60 secondes. Pour `window_limits`, choisissez `5m`, `15m`, `30m`, `1h`, `3h`, `6h`, `12h` ou `24h`. Il s'agit de fenêtres glissantes, et non de périodes calendaires. L'utilisation cesse d'être prise en compte dans chaque fenêtre selon les incréments suivants ; la capacité peut donc se libérer jusqu'à un incrément après la fin de la fenêtre :

| Fenêtre | Incrément |
|---|---|
| `5m` | 30 secondes |
| `15m` | 1 minute |
| `30m` | 2 minutes |
| `1h` | 5 minutes |
| `3h` | 15 minutes |
| `6h` | 30 minutes |
| `12h` et `24h` | 1 heure |

Suivez `Retry-After` lors d'une nouvelle tentative.

Chaque paire de métrique et de fenêtre doit être unique. Si une métrique a plus d'une fenêtre, son quota doit augmenter à mesure que la fenêtre s'allonge. Par exemple, 60 requêtes par minute et 1 000 requêtes par heure sont valides ensemble.

### Choisir des quotas partagés ou indépendants {#choose-shared-or-independent-allowances}

Utilisez `selector` pour définir le trafic correspondant et s'il partage la capacité :

- `dim` identifie `user_id`, `team_id`, `model`, `provider` ou un `tag:<KEY>` personnalisé.
- `values` restreint la dimension aux valeurs listées. Avec `per_value: true`, omettez-le pour correspondre à toute valeur présente. Une entrée sans `values` ni `per_value: true` est ignorée.
- `per_value: false` regroupe le trafic dans un quota partagé.
- `per_value: true` attribue à chaque valeur correspondante distincte son propre quota.

Chaque entrée de sélecteur doit correspondre. Plusieurs dimensions par valeur créent un quota pour chaque combinaison distincte. Une requête sans dimension par valeur ne correspond pas à cette règle. Par exemple, une règle répartie selon `tag:project` ne couvre pas les requêtes sans en-tête `x-dd-tag-project`.

Les dimensions de modèle et de fournisseur utilisent la destination résolue, y compris les destinations sélectionnées via le routage et le repli. La correspondance d'équipe suit les [règles d'en-tête d'équipe AI Gateway][rate_limits-5]. Ne combinez pas `selector` avec les champs de périmètre hérités `user_id`, `team_id` ou `tags` dans la même requête API.

Une règle partagée pour une équipe avec 600 requêtes par minute accorde à l'équipe 600 requêtes au total. Une règle répartie par utilisateur avec le même quota accorde à chaque utilisateur correspondant 600 requêtes. Ajoutez également une règle partagée lorsque vous avez besoin d'un plafond global.

Votre organisation peut avoir jusqu'à 100 règles actives. Une règle par valeur compte pour une seule règle ; ses instances ne consomment pas chacune une règle.

#### Créer des quotas par projet {#create-per-project-allowances}

L'exemple démarre en mode Alert afin que les requêtes se poursuivent pendant que vous examinez le périmètre. Remplacez les identifiants avant de l'exécuter. Le sélecteur de site met à jour le host de l'API. L'exemple suivant accorde à chaque projet 60 requêtes par minute :

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "rate-limits",
      "attributes": {
        "name": "Per-project request allowance",
        "selector": [{"dim": "tag:project", "per_value": true}],
        "requests_per_minute": 60,
        "mode": "ALERT"
      }
    }
  }'
```

Envoyez `x-dd-tag-project: <PROJECT_NAME>` dans les requêtes d'inférence. Pour regrouper des projets spécifiques dans un seul quota, listez-les dans `values` et définissez `per_value: false`. Si des fenêtres plus longues sont activées pour votre organisation, ajoutez `window_limits`, par exemple `[{"metric": "requests", "window": "1h", "amount": 1000}]`.

### Choisir un mode et un comportement d'application {#choose-a-mode-and-enforcement-behavior}

| Mode | Comportement |
|---|---|
| `ALERT` | Les requêtes continuent lorsqu'un quota est épuisé. Les données d'utilisation montrent que la règle limiterait le trafic. C'est le mode par défaut. |
| `ENFORCE` | Les nouvelles requêtes dépassant une limite renvoient HTTP `429` avec `gateway_rate_limit`. Les réponses en streaming déjà en cours se terminent. |

Chaque règle correspondante s'applique. Une requête ne réussit que si chaque règle correspondante appliquée dispose d'une capacité suffisante, y compris en présence d'un plafond partagé en plus d'un quota par valeur.

Les jetons et le coût sont comptabilisés une fois les réponses terminées. Les requêtes en cours peuvent donc entraîner une utilisation supérieure au quota. Une limite de dépenses nécessite un prix de modèle utilisable ; les limites de dépenses appliquées rejettent les requêtes vers des cibles sans prix avec HTTP `400` et `X-Ai-Gateway-Error-Code: rate_limit_pricing_unavailable`. Cela s'applique aux requêtes OpenAI, Anthropic et Gemini ; Gemini utilise le statut canonique `FAILED_PRECONDITION`.

### Inspecter l'utilisation et les instances {#inspect-usage-and-instances}

Enregistrez l'ID de règle renvoyé lors de la création. Pour une règle par valeur, inspectez ses instances actives :

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits/<RATE_LIMIT_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

La liste des instances fait apparaître les compteurs approchant d'une limite ou récemment limités, y compris les compteurs qui auraient été limités en mode Alert. Il ne s'agit pas d'un répertoire de chaque valeur ayant déjà envoyé du trafic. Les compteurs peuvent mettre quelques minutes à apparaître. Les règles partagées n'ont pas de lignes d'instance par valeur.

Utilisez les endpoints suivants pour examiner l'utilisation globale :

| Endpoint | Objectif |
|---|---|
| `GET /api/v2/rate-limits/usage` | Utilisation à travers les règles, avec le trafic non suivi et total. |
| `GET /api/v2/rate-limits/<RATE_LIMIT_ID>/instances/summary` | Résumé des instances actives pour une règle. |
| `GET /api/v2/rate-limits/instances/summary` | Résumés d'instances à travers les règles. |

Interprétez les métadonnées de réponse avant de traiter un résultat vide comme une inactivité :

- `usage_known: false` signifie que l'utilisation n'a pas été lue, plutôt que confirmée comme étant nulle.
- `scope_restricted: true` signifie que vos autorisations restreignent le périmètre visible et les détails des instances.
- `truncated: true` signifie que le résumé ne couvre pas toutes les instances correspondantes.

Les champs numériques relatifs aux requêtes, aux jetons et aux coûts dans les réponses d'utilisation et d'instance décrivent la fenêtre glissante d'une minute. Ne les interprétez pas comme l'utilisation pour une fenêtre plus longue. Pour un rejet sur une fenêtre plus longue, inspectez `X-Ai-Gateway-Ratelimit-Window` et `Retry-After`.

Consultez la [référence de l'API][rate_limits-6] pour les paramètres de requête et les champs de réponse.

### Mettre à jour une règle {#update-a-rule}

Utilisez `PATCH /api/v2/rate-limits/<RATE_LIMIT_ID>` pour modifier le nom, le mode ou les quotas. Les mises à jour ne réinitialisent pas l'utilisation, donc réduire un quota peut immédiatement faire dépasser la limite à l'utilisation existante.

- Définissez un attribut par minute sur `0` pour supprimer cette limite ; omettez-le ou envoyez `null` pour le laisser inchangé.
- Un tableau `window_limits` non vide remplace toutes les limites existantes sur une fenêtre plus longue. Incluez chaque limite de fenêtre plus longue que vous souhaitez conserver.
- Définissez `window_limits` sur un tableau vide pour supprimer les limites de fenêtre plus longues ; omettez-le ou envoyez `null` pour les laisser inchangées.
- Conservez au moins une limite positive, avec au maximum quatre paires métrique-fenêtre au total.
- Un sélecteur ne peut pas être modifié après sa création. Créez une règle de remplacement lorsque les dimensions de correspondance ou de fractionnement changent. Vérifiez le remplacement, puis supprimez l'original avec `DELETE /api/v2/rate-limits/<RATE_LIMIT_ID>` pour éviter d'appliquer les deux règles.

### Vérifier le périmètre et l'application {#verify-scope-and-enforcement}

Créez une règle de test distincte avec un faible quota de requêtes, tel que `requests_per_minute: 2`. Restreignez-la aux valeurs de test avec le sélecteur suivant :

```json
[{"dim": "tag:project", "values": ["gateway-test-a", "gateway-test-b"], "per_value": true}]
```

Gardez la règle de test en mode Alert pour commencer.

1. Envoyez des requêtes taguées `x-dd-tag-project: gateway-test-a` et `x-dd-tag-project: gateway-test-b` jusqu'à ce que chacune approche son quota. Attendez quelques minutes, puis confirmez que des instances distinctes apparaissent.
2. Dépassez le quota de test pour un projet en mode Alert. Confirmez que son utilisation indique que les requêtes seraient limitées, alors qu'elles continuent d'aboutir.
3. Passez la règle en mode Enforce. L'utilisation existante demeure ; attendez-vous donc à ce que la prochaine requête correspondante dépassant le quota renvoie `429`.
4. Vérifiez l'en-tête de réponse `X-Ai-Gateway-Error-Code: gateway_rate_limit` et l'ID de la règle. Une réponse `429` d'un fournisseur ne comporte pas cet en-tête d'erreur AI Gateway.
5. Confirmez que l'autre projet dispose toujours de capacité, à moins qu'une règle partagée correspondante ne soit également épuisée.
6. Attendez `Retry-After`, puis confirmez qu'une requête correspondante aboutit lorsque la capacité est disponible.

Si le trafic contourne la règle, vérifiez le tag, l'appelant, l'équipe sélectionnée et chaque entrée de sélecteur. Si le trafic est limité de manière inattendue, inspectez toutes les règles et fenêtres correspondantes. Les limites d'AI Gateway sont distinctes des limites du fournisseur, et un fournisseur peut renvoyer `429` même lorsque la capacité d'AI Gateway est disponible.

## Tarification des modèles et comptabilisation des coûts {#model-pricing-and-cost-accounting}

AI Gateway utilise les prix des modèles pour estimer le coût des requêtes, rendre compte des dépenses et appliquer des contrôles de dépenses. Examinez le prix appliqué avant de vous fier à un budget ou à une limite de taux de dépenses, en particulier pour les modèles ajoutés manuellement et les endpoints de fournisseurs personnalisés.

### Prérequis de tarification {#pricing-prerequisites}

- [Accès à AI Gateway et configuration d'un fournisseur][pricing-1].
- L'autorisation `ai_gateway_config_read` pour examiner les prix et `ai_gateway_config_write` pour les modifier, avec un accès en modification au fournisseur.
- Les tarifs de votre fournisseur si vous avez besoin d'un prix personnalisé, exprimés en USD par million de jetons.
- [Identifiants de la Datadog API][pricing-2] pour les exemples d'API. Le principal et le périmètre de la clé d'application doivent disposer des autorisations requises.

### Examiner le prix appliqué d'un modèle {#review-a-models-applied-price}

1. Ouvrez [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][pricing-3].
2. Recherchez le modèle et son compte fournisseur. Le même modèle peut avoir un prix différent sur un autre compte fournisseur.
3. Examinez son statut de tarification. Cliquez sur {{< ui >}}Set Pricing{{< /ui >}} pour un modèle sans prix. Pour un modèle avec un prix automatique ou un prix personnalisé existant, cliquez sur {{< ui >}}Override{{< /ui >}}.
4. Dans {{< ui >}}Model pricing{{< /ui >}}, examinez le {{< ui >}}Applied price{{< /ui >}} et les tableaux de tarifs disponibles. Vérifiez les tarifs d'entrée, de sortie, de lecture de cache et d'écriture de cache, ainsi que toute condition liée à la taille du contexte ou au niveau de service.

Un prix automatique peut varier en fonction de la taille du contexte, du mode ou du niveau de service de la requête. La condition d'un tableau de tarifs explique quand ce prix s'applique. Vérifiez ces conditions avant de comparer les tarifs affichés avec une facture de fournisseur.

Un prix manquant est différent d'un prix nul. Un tarif nul explicite signifie que la catégorie de jetons est gratuite selon votre configuration ; un modèle sans prix n'a pas de prix utilisable pour la comptabilité analytique.

### Définir un prix personnalisé {#set-a-custom-price}

Utilisez un prix personnalisé lorsque votre contrat diffère du prix automatique ou que le modèle n'a pas de prix automatique.

1. Dans le [Model Catalog][pricing-3], recherchez le modèle et le compte fournisseur. Cliquez sur {{< ui >}}Set Pricing{{< /ui >}} s'il n'a pas de prix, ou sur {{< ui >}}Override{{< /ui >}} sinon. Saisissez les tarifs des jetons qui s'appliquent à votre contrat fournisseur.
2. Examinez toutes les catégories de jetons, y compris les entrées en cache. Utilisez zéro uniquement lorsque cette catégorie n'est pas facturée.
3. Cliquez sur {{< ui >}}Save{{< /ui >}}, puis rouvrez la boîte de dialogue de tarification pour confirmer le prix appliqué.

Pour plusieurs modèles ayant les mêmes tarifs, sélectionnez leurs lignes et cliquez sur {{< ui >}}Set Pricing{{< /ui >}}. Examinez les paires modèle-compte fournisseur sélectionnées avant de cliquer sur {{< ui >}}Apply Pricing{{< /ui >}}. Une modification en masse applique la même configuration de prix à chaque paire sélectionnée.

Les tarifs personnalisés sont utilisés tels qu'ils ont été saisis. Le multiplicateur de coût du fournisseur ne s'applique pas aux prix personnalisés. Pour les prix détectés automatiquement, le multiplicateur ajuste le coût ; par exemple, `0.8` représente 80 % du prix automatique. Confirmez les tarifs effectifs pour le modèle spécifique après avoir modifié l'un ou l'autre paramètre.

#### Définir un prix personnalisé avec l'API {#set-a-custom-price-with-the-api}

Utilisez l'[AI Gateway API][pricing-4] pour lire ou modifier la tarification d'un modèle sur un compte fournisseur spécifique. `<PROVIDER_ID>` est l'ID d'API du compte fournisseur, et non son slug de requête. Obtenez-le à partir du `data[].id` du fournisseur correspondant dans la réponse `GET /api/v2/providers`. `<MODEL_ID>` est l'ID de modèle canonique au sein de ce fournisseur. Encodez-le en URL en tant que composant de chemin s'il contient des caractères réservés. Les ID de modèle contenant `/` ne sont pas pris en charge par cet endpoint.

Remplacez les identifiants, les informations d'identification et les espaces réservés de tarif avant d'exécuter cet exemple. Entrez chaque tarif sous forme de nombre en USD par million de jetons. Le sélecteur de site met à jour le host de l'API :

```shell
curl -X PUT "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "model-pricing",
      "attributes": {
        "pricing_config": {
          "version": 1,
          "source": {"type": "custom"},
          "rates": {
            "non_cached_input_cost_per_mtok": <INPUT_RATE>,
            "cache_write_cost_per_mtok": <CACHE_WRITE_RATE>,
            "cache_read_cost_per_mtok": <CACHE_READ_RATE>,
            "output_cost_per_mtok": <OUTPUT_RATE>
          }
        }
      }
    }
  }'
```

Pour une tarification personnalisée, fournissez les quatre tarifs sous forme de nombres finis et non négatifs. N'utilisez pas un prix par jeton pour approximer le coût d'un modèle facturé à la durée audio : les remplacements de prix par jeton ne peuvent pas représenter les frais audio par minute.

### Supprimer un remplacement {#remove-an-override}

Pour revenir au prix automatique disponible, ouvrez la boîte de dialogue de tarification du modèle et cliquez sur {{< ui >}}Remove Override{{< /ui >}}. Avec l'API, utilisez :

```shell
curl -X DELETE "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Après la suppression, examinez à nouveau le prix appliqué. La suppression d'un remplacement ne garantit pas l'existence d'un prix automatique. Si aucun n'est disponible, le modèle n'a plus de prix.

### Examiner la disponibilité des prix {#inspect-price-availability}

Lisez l'état de tarification effectif pour un modèle avec :

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Examinez les champs de réponse suivants :

| Champ | Que vérifier |
|---|---|
| `status` | `priced` signifie qu'un prix utilisable existe ; `unpriced` signifie qu'il n'en existe pas. |
| `effective_source` | Indique si le prix appliqué provient d'un remplacement ou d'une tarification automatique. |
| `cost_multiplier` | Le multiplicateur appliqué aux tarifs effectifs. Les prix personnalisés utilisent `1`. |
| `unpriced_reason` et `unpriced_description` | Pourquoi la tarification n'est pas disponible. |
| `automatic_pricing` | Tarifs automatiques, conditions, source, horodatages de validation et statut `stale` lorsqu'ils sont disponibles. |
| `blocks_budgeted_requests` | Indique si un budget imposé bloque les requêtes car la tarification n'est pas disponible. |
| `duration_priced` | Indique si le fournisseur facture à la durée audio, ce que les remplacements de prix par jeton ne peuvent pas représenter. |

Un prix automatique obsolète peut correspondre au dernier prix connu plutôt qu'à un tarif nouvellement validé. Examinez sa source et ses horodatages avant de l'utiliser pour expliquer une variation de coût.

### Vérifier la comptabilisation des coûts {#verify-cost-accounting}

1. Enregistrez les tarifs appliqués et le multiplicateur du modèle.
2. Envoyez une petite requête via AI Gateway en utilisant ce fournisseur et ce modèle. Ajoutez un en-tête de tag personnalisé, tel que `x-dd-tag-pricing_check: <VALUE>`, pour retrouver la requête.
3. Ouvrez le span AI Gateway de la requête dans Agent Observability. Consultez [Vérifier la requête][pricing-5] sur la page AI Gateway. Comparez l'utilisation des jetons enregistrée et le coût estimé avec les tarifs correspondant au mode et à la taille de contexte de la requête.
4. Si un budget couvre la requête, vérifiez que les dépenses comptabilisées augmentent une fois la réponse terminée. Pour un budget par valeur, examinez l'instance correspondant aux valeurs d'utilisateur, d'équipe ou de tag de la requête.
5. Si vous avez modifié ou supprimé un remplacement, recommencez avec une nouvelle requête et vérifiez que le nouveau prix effectif est utilisé.

Le coût d'AI Gateway est une estimation basée sur l'utilisation enregistrée et le prix configuré. Les factures des fournisseurs peuvent inclure des conditions contractuelles, des crédits, des allocations d'abonnement ou des frais en dehors des tarifs par jeton. Utilisez les relevés de facturation du fournisseur pour rapprocher le montant final.

### Résoudre les problèmes de prix manquants {#troubleshoot-missing-prices}

| Symptôme | Action |
|---|---|
| Une requête échoue avec `budget_pricing_unavailable` | Vérifiez le prix du modèle résolu. Les requêtes couvertes par un budget imposé peuvent échouer avec HTTP `400` lorsque le prix n'est pas disponible. |
| Un modèle ajouté manuellement n'a pas de prix | Configurez les tarifs réels par jeton pour ce modèle si le fournisseur facture par jeton. |
| Le coût diffère après l'application d'un prix personnalisé | Vérifiez les quatre catégories de taux. Les prix personnalisés contournent le multiplicateur du fournisseur. |
| La tarification disparaît après la suppression d'un prix personnalisé | Vérifiez si un prix automatique est disponible pour le fournisseur et le modèle canonique. Rétablissez des taux personnalisés valides si nécessaire. |
| Une requête renvoie HTTP `400` avec `rate_limit_pricing_unavailable` | Définissez un prix utilisable pour un modèle facturé par jeton, choisissez un modèle avec un prix défini ou passez la limite de débit fondée sur les dépenses en mode Alert. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[10]: /fr/monitors/
[13]: /fr/account_management/teams/manage/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits

[budgets-1]: /ai_gateway/spend_controls/#set-budgets
[budgets-2]: /ai_gateway/getting_started/
[budgets-3]: /account_management/api-app-keys/
[budgets-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[budgets-5]: /api/latest/ai-gateway/
[rate_limits-1]: /ai_gateway/spend_controls/#set-budgets
[rate_limits-2]: /ai_gateway/getting_started/
[rate_limits-3]: /account_management/api-app-keys/
[rate_limits-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[rate_limits-5]: /ai_gateway/spend_controls/#set-rate-limits
[rate_limits-6]: /api/latest/ai-gateway/

[pricing-1]: /ai_gateway/providers/#add-a-provider
[pricing-2]: /account_management/api-app-keys/
[pricing-3]: https://app.datadoghq.com/llm/gateway/model-catalog
[pricing-4]: /api/latest/ai-gateway/
[pricing-5]: /ai_gateway/getting_started/#verify-the-request