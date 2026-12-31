---
description: Créez des alias de modèles stables, répartissez le trafic par session,
  laissez un modèle de décision choisir les destinations et configurez des solutions
  de secours avec les règles de routage d'AI Gateway.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
- link: /llm_observability/instrument/sdk/#tracking-user-sessions
  tag: Documentation
  text: Suivre les sessions utilisateur dans Agent Observability
title: Acheminer les requêtes avec AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

Avant de commencer, consultez les [prérequis d'AI Gateway](/ai_gateway/getting_started/#prerequisites).

Une règle de routage donne aux appelants une valeur de modèle `router/<RULE_SLUG>` stable pendant que la règle sélectionne la destination. Utilisez une règle de routage pour changer de modèle ou de fournisseur sans modifier le code de l'application, et pour ajouter des destinations de secours.

## Créer une règle de routage {#create-a-routing-rule}

1. Accédez à [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Routing{{< /ui >}}][7] et cliquez sur {{< ui >}}New routing rule{{< /ui >}}.
2. Saisissez un slug en utilisant des lettres minuscules, des chiffres et des traits d'union, jusqu'à 128 caractères. Vous ne pouvez pas modifier le slug après avoir créé la règle. La page affiche l'identifiant `router/<RULE_SLUG>` résultant.
3. Configurez la première étape de routage. Sélectionnez un modèle, utilisez {{< ui >}}Weighted{{< /ui >}} pour attribuer des parts de trafic entre les [sessions](#sessions), utilisez {{< ui >}}Smart{{< /ui >}} pour laisser un modèle de décision choisir une destination pour chaque session (voir [Étapes de routage intelligent](#smart-routing-steps)), ou sélectionnez {{< ui >}}Another route{{< /ui >}} pour lier une règle de routage. Une destination de modèle peut utiliser un compte de fournisseur spécifique ou n'importe quel fournisseur configuré qui propose ce modèle.
4. Facultatif : ajoutez des étapes de secours par ordre de priorité.
5. Examinez la phase {{< ui >}}Access{{< /ui >}} et choisissez qui peut appeler la règle de routage. La valeur par défaut, {{< ui >}}Decide later{{< /ui >}}, n'accorde aucun accès : les requêtes adressées à la règle renvoient une erreur HTTP `403` avec `no_permitted_target` jusqu'à ce qu'une politique d'accès inclue la règle. Voir [Contrôler l'accès aux modèles](/ai_gateway/access_control/).
6. Examinez et enregistrez la règle, puis copiez son identifiant dans le champ `model` de vos requêtes.

Configurez la [capture de données](/ai_gateway/security/#configure-data-capture) à l'aide des paramètres par défaut de l'organisation et des dérogations à portée définie sous {{< ui >}}Policies{{< /ui >}}.

## Modèle proposé par n'importe quel fournisseur {#model-served-by-any-provider}

Un modèle proposé par n'importe quel fournisseur configuré prend en compte tous les fournisseurs activés dans votre organisation qui proposent ce modèle. Un appelant ayant accès à la règle de routage peut utiliser chaque fournisseur atteint par la règle, sans accès direct à ces modèles. Pour permettre aux appelants d'utiliser un modèle uniquement via une règle de routage, par exemple une règle qui limite l'effort de raisonnement, accordez [l'accès](/ai_gateway/access_control/) à la règle et non au modèle. AI Gateway essaie les fournisseurs dans l'ordre des slugs et envoie à chacun son ID de modèle de fournisseur.

## Comportement de repli {#fallback-behavior}

AI Gateway essaie le fournisseur ou la destination de repli suivante lorsque la destination actuelle ne peut pas traiter la requête ou renvoie HTTP `401`, `402`, `403`, `408`, `429` ou `5xx`. Une réponse réussie, ou toute autre réponse `4xx` (telle que `400`, `404` ou `422`), est renvoyée à l'appelant. Si chaque tentative renvoie l'un des statuts de repli, l'appelant reçoit la dernière de ces réponses. Si aucune destination ne peut traiter la requête, la requête échoue.

Le repli s'applique avant le début d'une réponse. Si une réponse en flux échoue après avoir commencé, AI Gateway ne retente pas la requête sur une autre destination.

[Budgets](/ai_gateway/spend_controls/#set-budgets) en mode Block sont vérifiés par destination. Si un budget bloque une destination, AI Gateway se replie sur la suivante. Si les budgets bloquent toutes les destinations, AI Gateway renvoie HTTP `402` jusqu'à la réinitialisation de la fenêtre budgétaire.

[Limites de débit](/ai_gateway/spend_controls/#set-rate-limits) en mode Enforce sont également vérifiées par destination. Une limite de débit appliquée à un modèle ou un fournisseur fait en sorte qu'AI Gateway se replie sur la destination suivante. Une limite de débit qui correspond à toutes les destinations, telle qu'une limite à l'échelle de l'organisation, renvoie HTTP `429`.

Si les destinations sont bloquées pour des raisons différentes, comme un budget sur l'une et une limite de débit sur l'autre, AI Gateway renvoie HTTP `400` avec `no_eligible_target`.

## Étapes de routage intelligent {#smart-routing-steps}

Une étape {{< ui >}}Smart{{< /ui >}} permet à un modèle de décision de choisir la destination de chaque session en fonction de la première requête de l'utilisateur. Par exemple, envoyez les questions rapides à un modèle rapide et peu coûteux, et le travail de codage complexe à un modèle plus puissant.

### Créer une étape intelligente {#create-a-smart-step}

1. Dans la première étape d'une règle de routage, sélectionnez {{< ui >}}Smart{{< /ui >}}. Une règle peut comporter une étape intelligente, et elle doit être la première.
2. Sous {{< ui >}}Classifier{{< /ui >}}, sélectionnez un {{< ui >}}Decision model{{< /ui >}} et son compte. La liste affiche les modèles qui prennent en charge une [API de décision](/ai_gateway/requests/#native-gemini-and-decision-apis).
3. Facultatif : ajoutez une {{< ui >}}Context prompt{{< /ui >}} qui informe le modèle de décision sur le trafic, par exemple qui l'envoie et comment choisir entre les destinations.
4. Ajoutez de 1 à 9 destinations. Pour chacune, sélectionnez un modèle, un compte et, éventuellement, un niveau de raisonnement, puis rédigez un critère de 300 caractères maximum indiquant quand la choisir, par exemple « questions factuelles rapides et reformulations courtes ».
5. Sélectionnez le {{< ui >}}Catch-all destination{{< /ui >}} et définissez le {{< ui >}}Confidence threshold{{< /ui >}}.
6. Utilisez {{< ui >}}Try it{{< /ui >}} pour voir vers quelle destination les exemples de messages seraient acheminés, et avec quel niveau de confiance.
7. Facultatif : ajoutez des étapes de secours.

### Comment une étape intelligente choisit une destination {#how-a-smart-step-chooses-a-destination}

Lorsqu'une requête atteint l'étape intelligente, AI Gateway envoie au modèle de décision les messages utilisateur du premier tour de la conversation, dans la limite de 4 000 caractères, l'invite de contexte et les critères de sélection. Les notes que les agents de codage ajoutent aux messages des utilisateurs sont supprimées en premier. Le modèle de décision s'exécute sur le compte fournisseur que vous avez sélectionné pour lui. Le modèle de décision choisit une destination, ou aucune.

AI Gateway utilise la destination fourre-tout lorsque le modèle de décision ne choisit aucune des destinations, lorsque le niveau de confiance du choix est inférieur au seuil, ou lorsque le modèle de décision rencontre une erreur, refuse de répondre ou dépasse le délai imparti.

Une étape intelligente décide une fois par session. [L'épinglage de session](#session-pinning) maintient la session sur la destination qui l'a servie, afin que les requêtes ultérieures ignorent le modèle de décision. Les sous-agents démarrent sur la destination de leur session principale. Une requête sans identifiant de session est identifiée par son [empreinte d'invite](#prompt-fingerprints), de sorte qu'une étape intelligente ne prend toujours qu'une décision par conversation. Les requêtes OpenAI Responses qui poursuivent un historique enregistré n'ont pas d'empreinte ; sans identifiant de session, chacune d'elles est donc classée à nouveau.

Si la destination choisie échoue, AI Gateway tente la destination fourre-tout, puis les étapes de secours. Il ne tente jamais les destinations que le modèle de décision n'a pas choisies.

Les appels de décision s'exécutent sur votre compte fournisseur et sont comptabilisés dans vos [budgets et limites de débit](/ai_gateway/spend_controls/). Les segments de trace de la requête dans Agent Observability enregistrent la décision dans les balises `classified_routing.*` : le résultat, la destination choisie et son niveau de confiance.

<div class="alert alert-warning">Une étape intelligente optimise le coût et la qualité. Ce n'est pas un contrôle de sécurité, de confidentialité ou de conformité. Le contenu d'une requête peut influencer la destination choisie par le modèle de décision, par exemple un message qui prétend être une tâche de codage importante, et ce choix s'applique ensuite à l'ensemble de la session et à ses sous-agents. N'ajoutez que des destinations acceptables pour tous ceux qui peuvent utiliser la règle de routage. Pour contrôler quels modèles traitent les données sensibles, utilisez <a href="/ai_gateway/access_control/">des politiques d'accès</a>, <a href="/ai_gateway/security/#configure-data-capture">des paramètres de capture de données</a> et <a href="/ai_gateway/security/#apply-guardrails">des garde-fous</a>.</div>

## Sessions {#sessions}

Une session est l'ensemble des requêtes qui appartiennent à une conversation ou à une exécution d'Agent. Une règle de routage utilise la session de chaque requête pour maintenir la conversation sur une seule destination, afin que le cache d'invites du fournisseur conserve ses données et que les tours de conversation qui dépendent de l'état côté fournisseur atteignent la destination qui détient cet état :

- Une [étape de routage pondéré](#weighted-routing-steps) répartit les sessions entre les destinations, et non les requêtes individuelles.
- Une [étape de routage intelligent](#smart-routing-steps) choisit une destination une fois par session.
- [L'épinglage de session](#session-pinning) mémorise la destination qui a servi la session et y envoie ses requêtes ultérieures.

AI Gateway regroupe également les requêtes d'une session en une seule session dans Agent Observability. Voir [Observer l'activité d'AI Gateway](/ai_gateway/observability/).

Envoyez un ID de session avec l'en-tête de requête `x-session-id`. Claude Code, Codex et plusieurs autres agents de programmation envoient leurs propres ID de session, vous n'avez donc pas besoin de définir l'en-tête pour eux. Sans ID de session, AI Gateway identifie la conversation par une [empreinte de prompt](#prompt-fingerprints).

### Définir la session pour une requête {#set-the-session-for-a-request}

Ajoutez l'en-tête `x-session-id` avec une valeur qui identifie la conversation, et envoyez la même valeur sur chaque requête de cette conversation :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "x-session-id: 3f6c1e9a-8d2b-4c4e-9a31-5b7d0e2f4a18" \
  -d '{"model": "router/<RULE_SLUG>", "messages": [{"role": "user", "content": "Woof!"}]}'
```

Un ID de session valide :

- A une longueur de 1 à 256 octets après la suppression des espaces et des tabulations au début et à la fin.
- Est encodé en UTF-8 valide et ne contient aucun caractère de contrôle ASCII.
- Est envoyé dans exactement un en-tête `x-session-id`. Si une requête répète l'en-tête, AI Gateway ignore toutes ses valeurs, même si elles sont identiques.

AI Gateway traite un ID de session comme une valeur opaque. Il ne divise pas la valeur par des virgules et ne transmet pas l'en-tête `x-session-id` au fournisseur de modèle.

Les ID de session sont limités à votre organisation Datadog. Au sein d'une organisation, chaque requête qui envoie le même ID de session appartient à la même session, quel que soit l'expéditeur. Utilisez une valeur unique pour la conversation, telle qu'un UUID, plutôt qu'un nom d'utilisateur ou une chaîne fixe.

### Signaux de session {#session-signals}

AI Gateway lit la session à partir du premier signal valide dans l'ordre suivant :

| Ordre | Signal | Envoyé par |
|---|---|---|
| 1 | `x-session-id`en-tête | Votre application, OpenCode 1.17 et versions ultérieures, Kilo Code 7, et les clients qui suivent la convention `x-session-id` d'OpenRouter |
| 2 | `x-claude-code-session-id`en-tête. Pour un sous-agent, combiné avec l'en-tête `x-claude-code-agent-id`. | Claude Code, y compris les applications créées avec Claude Agent SDK |
| 3 | `client_metadata.session_id` dans le corps de la requête, ou `client_metadata.thread_id` lorsque `session_id` est absent. Requêtes OpenAI Responses uniquement. | Codex |
| 4 | `x-dd-tag-client_session_id`en-tête, envoyé exactement une fois | Tout client |
| 5 | `x-session-affinity`en-tête | OpenCode 1.4 à 1.16, Kilo Code 7, et, lorsque l'option `compat.sendSessionAffinityHeaders` du modèle est définie, pi et OpenClaw sur les requêtes OpenAI Chat Completions et Anthropic Messages |
| 6 | `session-id`en-tête, ou `session_id`en-tête lorsque `session-id` est absent ou invalide. Requêtes OpenAI Responses uniquement. | pi, les fournisseurs OpenAI de Roo Code et OpenCode, et OpenClaw lorsque l'option `compat.sendSessionIdHeader` du modèle est définie |
| 7 | `x-litellm-session-id`en-tête | OpenHands SDK |

Les signaux d'en-tête suivent les mêmes règles que `x-session-id` : chacun doit être envoyé exactement une fois, avec une valeur valide. Un signal manquant ou invalide n'entraîne pas le rejet de la requête. AI Gateway l'ignore et vérifie le signal suivant. AI Gateway ne lit pas `x-client-request-id`, car cet en-tête identifie une requête unique plutôt qu'une session.

La même valeur produit la même session, quel que soit le signal qui la transporte. Par exemple, `x-session-id: abc` et `x-dd-tag-client_session_id: abc` désignent la même session.

Notes sur des clients spécifiques :

- **Claude Code** envoie `x-claude-code-session-id` dans chaque requête d'une session, y compris les requêtes en arrière-plan. Les requêtes de sous-agent conservent l'ID de session du parent et ajoutent `x-claude-code-agent-id`, de sorte que chaque sous-agent possède sa propre session pour le routage et l'épinglage. Dans Agent Observability, les requêtes des sous-agents apparaissent dans la session du parent.
- **Codex** conserve le même `client_metadata.session_id` tout au long des tours d'une session et lorsque vous reprenez une session, et le modifie lorsque vous en démarrez une nouvelle.
- **D'autres clients** capables d'ajouter des en-têtes de requête peuvent envoyer `x-session-id`, par exemple Qwen Code avec son paramètre `customHeaders`. Utilisez une valeur unique pour chaque conversation : si chaque conversation envoie la même valeur, elles partagent toutes une seule session.

Si vous définissez `x-session-id` pour un agent de programmation, par exemple dans le paramètre `ANTHROPIC_CUSTOM_HEADERS` de Claude Code, cela prévaut sur le propre signal de l'agent. Toutes les requêtes, y compris les requêtes des sous-agents, partagent alors cette session unique.

### Requêtes sans ID de session {#requests-without-a-session-id}

Si une requête ne contient aucun signal de session valide, AI Gateway identifie sa conversation par une empreinte de la manière dont la conversation s'ouvre : ses outils, ses instructions système et son premier message.

Les - [étapes de routage pondéré](#weighted-routing-steps) ordonnent les destinations selon l'empreinte de l'ouverture. Chaque tour de conversation conserve la même ouverture, de sorte que la conversation reste sur une seule destination.
- [L'épinglage de session](#session-pinning) et les [étapes de routage intelligent](#smart-routing-steps) identifient le premier tour par son ouverture, et les tours suivants par l'ouverture plus la première réponse du modèle. Les conversations qui s'ouvrent de la même manière se séparent après leur premier tour. Le deuxième tour commence sur la destination qui a servi le premier.

#### Empreintes de prompt {#prompt-fingerprints}

<div class="alert alert-info">

Une **empreinte** identifie une ouverture, pas une conversation. Les conversations qui commencent de façon identique partagent la même destination choisie par le routage pondéré, même lorsqu'elles sont sans rapport entre elles. Par exemple, un job par lots qui envoie le même prompt système et le même premier message pour chaque élément les envoie tous vers la même destination. Un changement dans l'ouverture, tel qu'un outil ajouté ou un prompt système modifié, produit une nouvelle empreinte, et la conversation peut se déplacer vers une autre destination. AI Gateway ne stocke pas le contenu de l'ouverture : l'empreinte est un hash limité à votre organisation.

</div>

Les requêtes OpenAI Responses qui poursuivent un historique stocké, avec `previous_response_id` ou `conversation`, ne contiennent que le nouveau tour, elles n'ont donc pas d'empreinte. Sans ID de session, elles utilisent l'ordre configuré de l'étape et ne sont pas épinglées.

Le span de la requête dans Agent Observability n'a pas de session, à moins que la requête n'envoie un en-tête `x-dd-tag-session_id`. Voir [Sessions et balises de requête](#sessions-and-request-tags).

Pour séparer les conversations non liées, envoyez à chacune son propre `x-session-id`.

### Désactiver le routage de session {#opt-out-of-session-routing}

Pour router une requête sans affinité de session ni épinglage de session, envoyez l'en-tête `x-session-id` avec une valeur vide. Avec curl, `-H "x-session-id;"` envoie un en-tête vide.

Un en-tête `x-session-id` vide est différent de l'absence d'en-tête. Pour le routage, AI Gateway ne se rabat sur aucun autre signal de session ni sur l'empreinte du contenu initial. Les étapes pondérées utilisent leur ordre configuré, et l'épinglage de session ne s'applique pas.

### Étapes de routage pondéré {#weighted-routing-steps}

Dans une étape {{< ui >}}Weighted{{< /ui >}} d'une règle de routage, les pondérations répartissent les sessions entre les destinations, et non les requêtes individuelles. AI Gateway calcule un ordre des destinations de l'étape à partir de la session et des pondérations. La même session obtient toujours le même ordre, de sorte que ses requêtes commencent à la même destination et réutilisent son cache de prompts.

Par exemple, avec la destination A à un poids de 70 et la destination B à un poids de 30, environ 70 % des sessions commencent à A et 30 % commencent à B. Les pondérations sont relatives: 7 et 3 produisent la même répartition que 70 et 30. Comme chaque session a son propre volume, la répartition des requêtes, des jetons ou des dépenses peut différer des pondérations.

Lorsque la première destination renvoie un [statut de repli](#fallback-behavior), AI Gateway essaie la destination suivante dans l'ordre de la session, puis les étapes ultérieures de la règle. Sans épinglage de session, la requête suivante de la session recommence à la première destination de la session.

L'ordre pondéré s'applique aux requêtes OpenAI Chat Completions, OpenAI Responses, Anthropic Messages et Gemini. Les autres opérations utilisent l'ordre configuré de l'étape.

L'ordre des destinations pour une requête sans identifiant de session est déterminé par son [empreinte d'invite](#prompt-fingerprints). Pour utiliser plutôt l'ordre configuré de l'étape pour une requête, [désactivez le routage de session](#opt-out-of-session-routing).

Les requêtes OpenAI Responses nécessitent un signal de session pour un ordonnancement pondéré. Sans cela, une étape pondérée suit l'ordre configuré, de sorte que chaque requête de ce type commence par la première destination indiquée dans l'étape. L'exception est une requête qui définit `store` sur `false` et ne fait référence à aucun état stocké:  : ni à `previous_response_id`, ni à `conversation`, ni à un élément d'entrée faisant référence à un élément stocké. Une telle requête peut être ordonnée selon l'empreinte de son contenu initial.

Sans épinglage de session, les modifications apportées à une étape pondérée, telles que de nouveaux poids ou une destination ajoutée ou supprimée, peuvent déplacer les sessions actives vers une autre destination. Déplacer une session peut entraîner un défaut de cache de prompt, voire l'échec d'une requête lorsque la conversation dépend d'un état conservé par le fournisseur.

### Épinglage de session {#session-pinning}

L'épinglage de session mémorise quelle destination a servi une session et y envoie les requêtes ultérieures de la session. Il s'applique aux requêtes qui appellent une règle de routage (`router/<RULE_SLUG>`) et possèdent un identifiant de session ou une [empreinte d'invite](#prompt-fingerprints). Les requêtes vers un modèle spécifique (`<PROVIDER_SLUG>/<MODEL_ID>`) ne sont pas épinglées, car elles n'ont qu'une seule destination.

AI Gateway conserve un enregistrement par session, règle de routage et format de requête. Un même identifiant de session utilisé avec deux règles de routage, ou à la fois avec `/chat/completions` et `/responses`, donne lieu à un enregistrement distinct dans chaque cas.

Un enregistrement est créé par la première réponse réussie de la session et expire 4 heures après la dernière réponse réussie de la session. Chaque réponse réussie réinitialise le délai de 4 heures. Les requêtes échouées ne prolongent ni ne raccourcissent ce délai, et une session qui continue de recevoir des réponses réussies reste épinglée sans durée maximale.

Une session épinglée se trouve dans l'un des deux états suivants :

| État | Conditions | Routage |
|---|---|---|
| Destination préférée | La session ne conserve aucun état côté fournisseur. | AI Gateway essaie d'abord la destination épinglée. Si la destination épinglée renvoie un statut déclenchant le repli, AI Gateway poursuit selon l'ordre habituel de la règle, en évitant cette destination. |
| Avec état conservé | Une requête de la session comportait un état côté fournisseur ou a pu en créer un. | AI Gateway envoie chaque requête de la session uniquement à la destination épinglée et ne se rabat jamais sur une autre destination. |

Une session passe à l'état « Avec état conservé » lorsqu'une requête réussie a pu laisser un état que seule sa destination peut utiliser ; elle y reste jusqu'à l'expiration de son enregistrement. Voici quelques exemples de workflows disponibles :

- Requêtes OpenAI Responses qui stockent des réponses (`store` est `true` ou omis), font référence à `previous_response_id`, à un `conversation` ou à un élément stocké, ou demandent un raisonnement chiffré.
- Requêtes Anthropic Messages avec réflexion étendue activée, ou qui comportent des blocs de réflexion, des outils de recherche Web côté serveur ou d'exécution de code, un conteneur d'exécution de code, ou des fichiers téléchargés.
- Requêtes Gemini avec un `thinkingConfig`, des signatures de réflexion, une référence `cachedContent`, ou une référence de fichier Files API ou Cloud Storage.
- Requêtes qui font référence à des fichiers téléchargés ou à de l'audio stocké par ID.
- Requêtes traduites entre formats d'API, lorsque AI Gateway renvoie un état de raisonnement que seule la destination d'origine peut lire.

La plupart des sessions d'Agents de codage deviennent avec état après leur première réponse, car les Agents de codage utilisent un raisonnement étendu, des réponses stockées ou un raisonnement chiffré.

#### Épinglage, pondérations et repli {#pinning-weights-and-fallback}

- **Modifications de pondération et d'ordre** : la modification des pondérations ou de l'ordre d'une règle de routage ne déplace pas les sessions épinglées. Les nouvelles sessions, et les sessions dont l'enregistrement a expiré, utilisent la nouvelle configuration.
- **Repli dans une session préférée** : si la destination épinglée échoue et qu'une autre destination traite la requête, la session est déplacée vers la destination qui l'a traitée, où son cache d'invites est déjà alimenté. La session y reste après le rétablissement de la destination d'origine, jusqu'à ce que son enregistrement expire ou qu'un repli ultérieur la déplace à nouveau.
- **Erreurs dans une session avec état** : si la destination épinglée renvoie une erreur, AI Gateway renvoie cette erreur au lieu d'effectuer un repli. Un [budget](/ai_gateway/spend_controls/#set-budgets) en mode Block ou une [limite de débit](/ai_gateway/spend_controls/#set-rate-limits) en mode Enforce qui bloque la destination épinglée renvoie sa réponse `402` ou `429`, même lorsqu'une autre destination est dans ses limites.
- **Destination épinglée indisponible** : si la destination d'une session avec état est supprimée de la règle de routage, n'est plus autorisée par une [politique d'accès](/ai_gateway/access_control/) ou ne prend plus en charge le format de la requête, AI Gateway renvoie HTTP `409` avec le code d'erreur `session_destination_unavailable`. Voir [Destination de session indisponible](#session-destination-unavailable).

Si AI Gateway ne peut pas lire ou écrire l'enregistrement d'une session, il achemine la requête comme si l'épinglage de session était désactivé et ne fait pas échouer la requête.

Une session identifiée par l'empreinte de son invite peut être partagée par des conversations qui commencent de la même manière. Pour une telle session, une requête qui ne transporte aucun état côté fournisseur traite un enregistrement avec état comme une préférence : elle essaie d'abord la destination épinglée et conserve la possibilité d'un repli. Une nouvelle conversation qui s'ouvre comme une précédente n'est donc jamais refusée avec `session_destination_unavailable`.

#### Destination de session indisponible {#session-destination-unavailable}

AI Gateway renvoie cette erreur lorsque la destination épinglée d'une session avec état ne peut plus prendre en charge cette session :

| Champ | Valeur |
|---|---|
| Statut HTTP | `409`. Pour Gemini, le statut d'erreur est `ABORTED`. |
| `X-Ai-Gateway-Error-Code` en-tête | `session_destination_unavailable` |
| `X-Should-Retry` en-tête | `false`. Les SDK OpenAI et Anthropic, qui réessaient les réponses `409` par défaut, lisent cet en-tête et ne réessaient pas. |
| Message d'erreur | `this conversation is bound to a provider destination that is no longer available; start a new conversation or session` |

Réessayer la même requête renvoie la même erreur. Pour résoudre le problème, démarrez une nouvelle conversation avec un nouvel identifiant de session. L'enregistrement expire 4 heures après la dernière réponse réussie de la session, et les requêtes de la session suivent alors le routage habituel. Une requête qui transporte l'état de l'ancienne destination, tel qu'un `previous_response_id`, peut toujours échouer sur la nouvelle destination.

### Sessions et tags de requête {#sessions-and-request-tags}

Les sessions et les `x-dd-tag-<KEY>`tags de requête  remplissent des fonctions différentes :

| | Session (`x-session-id`) | Tags de requête (`x-dd-tag-<KEY>`) |
|---|---|---|
| Objectif | Identifie une conversation ou une exécution d'Agent | Permet de taguer le trafic selon vos propres critères, tels qu'une équipe, un Agent ou un environnement |
| Routage | Pilote le classement pondéré, le routage intelligent et l'épinglage de session | Aucun effet |
| [Budgets](/ai_gateway/spend_controls/#set-budgets), [limites de débit](/ai_gateway/spend_controls/#set-rate-limits) et [dérogations aux paramètres de capture des données](/ai_gateway/security/#configure-data-capture) | Aucune correspondance | Correspondance avec les filtres de tags personnalisés |
| Agent Observability | Regroupe les requêtes en une seule session | Ajoute les tags au span de la requête |

Une session ne possède pas son propre budget ni sa propre limite de débit. Pour plafonner les dépenses ou le trafic d'une charge de travail, envoyez un tag de requête, tel que `x-dd-tag-eval_run: <RUN_ID>`, et créez un budget ou une limite de débit qui filtre sur celui-ci.

Deux tags de requête ont une signification de session :

`x-dd-tag-client_session_id`
: un signal de session, quatrième dans l'ordre de priorité. Voir [Signaux de session](#session-signals). Il est également enregistré en tant que tag de requête.

`x-dd-tag-session_id`
: définit la session du span de la requête dans Agent Observability lorsque la requête ne possède aucun autre signal de session. Cela n'affecte ni le routage ni l'épinglage de session. Pour effectuer un routage par session, utilisez `x-session-id`.

### Exemple : une session par rôle d'agent {#example-one-session-per-agent-role}

Un banc d'essai d'évaluation, tel qu'un benchmark d'agent, appelle souvent des modèles dans plusieurs rôles pour une seule tâche : l'agent testé, un simulateur d'utilisateur et un évaluateur ou juge. Si tous les rôles envoient le même ID de session, leurs requêtes partagent une seule session :

- Ils partagent une destination pondérée et un enregistrement d'épinglage, de sorte qu'une requête avec état provenant d'un rôle peut lier les autres à sa destination et les priver de leur solution de repli.
- Leurs requêtes apparaissent comme une seule session dans Agent Observability, mélangeant la conversation de l'agent avec celles du simulateur et de l'évaluateur.

Si les rôles n'envoient aucun ID de session, AI Gateway ne distingue leurs conversations que par leurs [empreintes de prompt](#prompt-fingerprints), et Agent Observability n'affiche aucune session pour eux.

Attribuez à chaque rôle dans chaque tâche son propre ID de session et ajoutez des tags de requête pour les dimensions selon lesquelles vous souhaitez définir un budget ou appliquer un filtre. L'exemple suivant utilise le SDK Python d'OpenAI :

```python
import os
import uuid

from openai import OpenAI

client = OpenAI(
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    api_key=os.environ["DATADOG_ACCESS_TOKEN"],
)

RUN_ID = uuid.uuid4().hex


def complete(role, task_id, trial, messages):
    return client.chat.completions.create(
        model="router/<RULE_SLUG>",
        messages=messages,
        extra_headers={
            # One session per run, task, trial, and role
            "x-session-id": f"{RUN_ID}:{task_id}:{trial}:{role}",
            # Tags for budgets, rate limits, and filtering
            "x-dd-tag-eval_run": RUN_ID,
            "x-dd-tag-eval_role": role,
        },
    )


# Each role keeps its own session for the whole task
complete("agent", task_id, trial, agent_messages)
complete("user_simulator", task_id, trial, simulator_messages)
complete("reviewer", task_id, trial, reviewer_messages)
```

Avec cette configuration :

- La conversation de chaque rôle a sa propre destination, son propre cache de prompt et son propre enregistrement d'épinglage.
- Agent Observability affiche une session distincte pour chaque rôle de chaque tâche.
- Un budget ou une limite de débit avec le filtre de tag personnalisé `eval_run:<RUN_ID>` couvre l'ensemble de l'exécution, et celui avec `eval_role:agent` ne couvre que les requêtes de l'agent.

Les sessions d'une même règle de routage sont distribuées indépendamment ; ainsi, dans une étape pondérée, l'agent et le simulateur d'utilisateur d'une même tâche peuvent démarrer à des destinations différentes. Pour envoyer chaque rôle vers un modèle spécifique, attribuez à chaque rôle sa propre règle de routage ou son propre modèle.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: https://app.datadoghq.com/llm/gateway/routing