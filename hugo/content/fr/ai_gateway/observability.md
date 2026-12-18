---
description: Examinez les requêtes, les jetons, les dépenses, les erreurs et la latence
  d'AI Gateway, puis inspectez les requêtes dans Agent Observability.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
title: Observer l'activité d'AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en Preview.
{{< /callout >}}

<!-- vale Datadog.words_case_insensitive = NO -->

La page [{{< ui >}}Overview{{< /ui >}}][3] comporte deux onglets pour la plage horaire sélectionnée :

- {{< ui >}}Cost{{< /ui >}} : coût total avec couverture tarifaire, limites de budget atteintes et appels LLM, ainsi que l'utilisation par coût, jetons ou appels LLM. Affichez l'utilisation par jour, ou ventilée par utilisateur, équipe ou application.
- {{< ui >}}Operations{{< /ui >}} : appels ayant échoué, comptes de fournisseur ou modèles avec des échecs, catégories d'erreurs, latence dans le temps et par modèle, et métriques de cache de prompt du fournisseur. {{< ui >}}Cache hit rate{{< /ui >}} correspond aux jetons d'entrée lus dans le cache divisés par le nombre total de jetons d'entrée. {{< ui >}}Cache reuse{{< /ui >}} correspond aux lectures de cache par écriture dans le cache.

La page Overview comptabilise les appels LLM. Chaque tentative de réexécution ou de repli constitue un appel.

<!-- vale Datadog.words_case_insensitive = YES -->

Les graphiques ventilent les requêtes et les coûts par modèle ou par fournisseur.

Pour examiner une requête :

1. Sélectionnez une plage horaire contenant la requête.
2. Utilisez la ventilation par modèle ou par fournisseur pour trouver le trafic concerné.
3. Cliquez sur une barre ou une erreur et sélectionnez {{< ui >}}View traces{{< /ui >}}, ou cliquez sur une ligne dans un classement. La page {{< ui >}}Traces{{< /ui >}} s'ouvre avec des filtres déjà définis pour cette sélection.
4. Pour une requête ayant échoué, examinez son type d'erreur et sa trace, ainsi que le taux d'erreur du fournisseur, avant de modifier une règle de routage ou un fournisseur.

Pour les métriques et les tags disponibles, consultez [AI Gateway metrics][16].

## Attribuer et corréler les requêtes {#attribute-and-correlate-requests}

Attribuez le trafic de l'AI Gateway à l'application qui l'a envoyé, ajoutez des dimensions pour l'analyse des coûts et des politiques, et connectez les requêtes aux traces d'agent existantes. Les tags d'application, l'identité de l'appelant, la sélection d'équipe, les sessions et les parents de trace servent des objectifs différents.

### Avant de commencer {#before-you-begin}

- Terminez la [configuration de l'AI Gateway][correlation-1] et confirmez que votre appelant peut envoyer une requête.
- Examinez la [capture de données][correlation-2]. L'attribution et les métriques opérationnelles restent utiles lorsque le contenu du prompt et de la réponse n'est pas enregistré.
- Si vous souhaitez qu'un span AI Gateway soit imbriqué sous un span d'agent existant, instrumentez l'appelant avec [Agent Observability][correlation-3] et propagez son contexte.

### Choisir les en-têtes d'attribution {#choose-attribution-headers}

| En-tête | Objectif |
|---|---|
| `x-dd-tag-ml_app` | Définissez le nom de l'application dans Agent Observability. |
| `x-dd-tag-<KEY>` | Ajoutez une dimension personnalisée, telle que `project` ou `workflow`, pour filtrer les requêtes et les faire correspondre aux périmètres des politiques. |
| `x-ai-gateway-team` | Sélectionnez une équipe à laquelle appartient l'appelant authentifié pour la comptabilisation et les politiques par équipe. |
| `x-session-id` | Associez les requêtes liées à une session. |
| En-têtes de trace distribuée | Poursuivez le contexte de trace de l'appelant, y compris le contexte parent d'Agent Observability lorsqu'il est disponible. |

L'identifiant Datadog authentifié détermine l'identité de l'appelant. Définir un tag n'usurpe pas l'identité d'un utilisateur et n'accorde pas d'accès au modèle. La sélection d'une équipe n'accorde pas non plus d'accès au modèle.

Utilisez des valeurs stables et non sensibles pour les tags et les sessions. Évitez les prompts, les adresses e-mail, les identifiants et autres données sensibles dans ces en-têtes.

### Attribuer des requêtes à une application {#attribute-requests-to-an-application}

Définissez `x-dd-tag-ml_app` sur les requêtes provenant de la même application. Sans nom d'application explicite ou contexte d'application propagé, les traces AI Gateway apparaissent sous `datadog-ai-gateway`.

La requête suivante ajoute également un tag personnalisé `project`. Chargez votre jeton Datadog depuis votre gestionnaire de secrets dans `DD_AI_GATEWAY_TOKEN` :

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: support-assistant" \
  -H "x-dd-tag-project: gateway-verification" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with one word: ready."
  }'
```

Utilisez le nom de host d'AI Gateway pour votre [site Datadog][correlation-4] ainsi qu'un modèle ou une règle de routage que l'appelant peut utiliser.

N'utilisez pas `x-dd-tag-model` ou `x-dd-tag-provider` pour décrire une destination demandée. AI Gateway réserve ces dimensions et enregistre le modèle et le fournisseur réellement servis.

Les clés personnalisées doivent commencer par une lettre minuscule, suivie de lettres minuscules, de chiffres, de traits de soulignement, de points, de barres obliques ou de traits d'union (`^[a-z][a-z0-9_./-]*$`). Pour les clés d'en-tête, évitez les barres obliques car les noms d'en-tête HTTP ne les autorisent pas. Aucune limite de longueur distincte n'est définie pour les clés de tag ; les limites de taille des en-têtes HTTP s'appliquent toujours. Les clés dans l'espace de noms réservé `_dd.*` sont ignorées.

### Sélectionner une équipe {#select-a-team}

Ajoutez l'en-tête suivant avec le slug d'une équipe à laquelle l'appelant appartient :

```text
x-ai-gateway-team: <TEAM_SLUG>
```

La sélection influe sur les budgets d'équipe et les limites de débit applicables, ainsi que sur la capture de données. Les politiques personnelles et à l'échelle de l'organisation peuvent toujours s'appliquer.

Sans cet en-tête, une requête peut être soumise aux budgets et aux limites de débit de toutes les équipes dont l'appelant est directement membre. Son coût total est comptabilisé dans chaque budget d'équipe correspondant. Une dérogation aux paramètres de capture des données d'une équipe nécessite une sélection explicite au moyen de l'en-tête. Vérifiez les [erreurs de sélection d'équipe][correlation-5] si le slug est invalide ou si l'appelant n'est pas membre.

### Propager le contexte de trace {#propagate-trace-context}

Configurez l'instrumentation Datadog de l'appelant pour injecter le contexte actif dans la requête sortante vers AI Gateway. L'appelant doit disposer d'un span Agent Observability actif, tel qu'un span d'agent ou de workflow, lorsqu'il appelle AI Gateway. Pour les étapes de configuration, consultez [Distributed tracing][correlation-8]. Préservez tous les en-têtes produits par le propagateur via les proxys et les clients HTTP.

AI Gateway accepte la propagation de trace Datadog et le contexte de trace W3C. Pour imbriquer un span AI Gateway sous un span Agent Observability, le contexte propagé doit inclure à la fois l'ID de trace Agent Observability et l'ID de span parent. Un nom d'application ou un ID de trace APM seul ne suffit pas à établir un parent Agent Observability. Sans ce contexte, chaque requête AI Gateway démarre sa propre trace. Pour regrouper les requêtes d'une exécution, associez-les à une session.

Une requête pouvant appeler plusieurs modèles, telle qu'une règle Smart Routing ou une règle prévoyant des solutions de repli, produit une trace avec un span de workflow. La décision de routage, l'appel au modèle sélectionné et les éventuelles tentatives de repli apparaissent comme des enfants de ce span.

Si votre intégration dispose déjà d'une trace Agent Observability et d'un span parent, mais n'utilise pas la propagation distribuée des traces, envoyez les deux ID sous forme d'en-têtes de requête :

```text
x-dd-tag-llmobs_trace_id: <EXISTING_LLMOBS_TRACE_ID>
x-dd-tag-llmobs_parent_id: <EXISTING_LLMOBS_PARENT_SPAN_ID>
```

Utilisez les ID d'un span existant dans la même organisation Datadog. Ne générez pas d'identifiants non liés pour chaque appel HTTP. AI Gateway ignore une paire incomplète ou mal formée. Lorsqu'un contexte parent Agent Observability valide, transmis par propagation distribuée, est également présent, il prévaut sur ces deux tags.

Un `x-dd-tag-ml_app` explicite remplace un nom d'application transporté dans le contexte propagé. Utilisez un nom d'application cohérent lorsque vous souhaitez visualiser ensemble les spans de l'appelant et d'AI Gateway.

### Associer une session {#associate-a-session}

Envoyez la même valeur `x-session-id` pour les requêtes au sein d'une conversation ou d'une exécution d'agent. Utilisez une valeur distincte pour les sessions indépendantes :

```text
x-session-id: gateway-verification-session
```

Envoyez une valeur `x-session-id`. Utilisez une valeur UTF-8 valide sans caractères de contrôle et ne dépassant pas 256 octets. Des valeurs non valides peuvent empêcher l'association de session.

Une session regroupe les activités associées dans Agent Observability. Dans une règle de routage, elle maintient également la conversation sur une seule destination. Consultez [Sessions](/ai_gateway/routing/#sessions). Une session n'établit pas de parent de trace et n'accorde pas d'accès.

### Suivre une requête connue {#follow-a-known-request}

Utilisez la vue d'ensemble pour examiner le volume de requêtes, l'utilisation des jetons, le coût, les erreurs et la latence. Pour localiser une requête spécifique :

1. Envoyez une requête inoffensive avec un nom d'application et une valeur de tag personnalisé réservée à la vérification.
2. Ouvrez [Agent Observability traces][correlation-traces].
3. Sélectionnez la plage horaire contenant votre requête.
4. Filtrez par votre application et votre tag personnalisé.
5. Vérifiez l'appelant et la destination qui a traité la requête.
6. Si vous avez fourni un contexte parent, ouvrez la trace pour confirmer que l'activité AI Gateway apparaît sous le parent prévu.
7. Si vous avez fourni une session, vérifiez que la requête y est associée.
8. Vérifiez que le contenu enregistré correspond au paramètre de capture de données effectif. Une requête contenant uniquement des métadonnées doit toujours comporter des informations opérationnelles sans le texte de l'invite et de la réponse.

Une règle de routage peut entraîner plusieurs tentatives auprès de fournisseurs en raison de nouvelles tentatives ou de solutions de repli. Inspectez la tentative qui a servi la réponse lors de la comparaison de l'alias demandé avec le fournisseur et le modèle réels. Pour les définitions des agrégats, consultez [Métriques AI Gateway][correlation-7].

### Résoudre les problèmes d'attribution {#troubleshoot-attribution}

| Symptôme | Vérification |
|---|---|
| La requête apparaît sous l'application par défaut | Vérifiez que l'en-tête de l'application atteint AI Gateway et que vous consultez la plage horaire correcte. |
| L'appelant diffère de l'utilisateur attendu | Vérifiez quel identifiant Datadog l'application envoie réellement. Les tags de l'appelant ne modifient pas l'authentification. |
| La comptabilisation par équipe ne correspond pas aux attentes | Vérifiez l'équipe sélectionnée, les appartenances directes et chaque budget ou limite de débit correspondant. |
| L'activité AI Gateway apparaît dans une trace distincte | Confirmez que le parent Agent Observability actif existe et que l'ID de trace, l'ID de span parent et le contexte distribué complet atteignent AI Gateway. |
| Tag manquant | Vérifiez la clé et la valeur, évitez les dimensions réservées et confirmez que votre client envoie l'en-tête. |
| Le texte de l'invite ou de la réponse est absent | Vérifiez la politique de capture effective avant de traiter le contenu manquant comme un problème d'attribution. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://app.datadoghq.com/llm/gateway
[16]: /fr/llm_observability/investigate/metrics/#gateway-metrics

[correlation-1]: /ai_gateway/getting_started/
[correlation-2]: /ai_gateway/security/#configure-data-capture
[correlation-3]: /llm_observability/instrument/
[correlation-4]: /getting_started/site/
[correlation-5]: /ai_gateway/troubleshooting/#error-codes
[correlation-traces]: https://app.datadoghq.com/llm/traces
[correlation-7]: /llm_observability/investigate/metrics/#gateway-metrics
[correlation-8]: /llm_observability/instrument/sdk/#distributed-tracing