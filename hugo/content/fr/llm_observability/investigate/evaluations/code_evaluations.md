---
description: Créez des évaluateurs personnalisés qui exécutent une fonction JavaScript
  sur vos spans, traces ou sessions au lieu d'appeler un juge LLM.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: En savoir plus sur les évaluateurs LLM-as-a-judge personnalisés
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: Documentation
  text: Référence de la création de modèles de prompts
- link: /llm_observability/investigate/evaluations/managed_evaluations
  tag: Documentation
  text: En savoir plus sur les évaluateurs gérés
title: Évaluateurs de code
---
## Présentation {#overview}

Les évaluateurs de code sont des évaluateurs personnalisés qui exécutent une fonction JavaScript que vous écrivez, au lieu d'envoyer un prompt à un juge LLM. Utilisez-les pour les vérifications dont la réponse est sans ambiguïté, telles que :

- Détecter des résultats d'outils vides ou mal formés
- Vérifier si l'entrée utilisateur ou la sortie du modèle contient un mot-clé
- Compter les spans, les appels d'outils ou les nouvelles tentatives dans une trace
- Calculer un taux sur l'ensemble des traces d'une session

Comme aucun LLM n'est appelé, les évaluateurs de code ne nécessitent pas de [compte de fournisseur LLM][1], ne consomment aucun jeton LLM et renvoient le même résultat à chaque fois pour la même entrée.

Les évaluateurs de code s'exécutent sur les mêmes périmètres que les [évaluateurs LLM-as-a-judge personnalisés][2] : span, trace et session. Les résultats apparaissent dans Agent Observability aux côtés de vos autres évaluations.

## Créer un évaluateur de code {#create-a-code-evaluator}

1. Dans Datadog, accédez à la [page Evaluators][3] d'Agent Observability. Sélectionnez {{< ui >}}Create Evaluator{{< /ui >}}.
1. Commencez à créer l'évaluateur de l'une des manières suivantes :
   - Sous {{< ui >}}Templates{{< /ui >}}, sélectionnez un modèle dans le groupe {{< ui >}}Code Evaluations{{< /ui >}}. L'éditeur s'ouvre avec {{< ui >}}Type{{< /ui >}} défini sur {{< ui >}}Code (deterministic){{< /ui >}}.
   - Sous {{< ui >}}Scratch{{< /ui >}}, sélectionnez {{< ui >}}Code{{< /ui >}}. L'éditeur s'ouvre avec {{< ui >}}Type{{< /ui >}} défini sur {{< ui >}}Code (deterministic){{< /ui >}} et une fonction de démarrage minimale.
1. Fournissez un {{< ui >}}Name{{< /ui >}} clair et descriptif (par exemple, `empty-tool-result`). Le nom doit être unique au sein de votre application.
1. Dans {{< ui >}}Runs on{{< /ui >}}, sélectionnez l'application à évaluer, le périmètre de l'évaluation (span, trace ou session) et le taux d'échantillonnage. Vous pouvez ajouter d'autres critères de filtrage, par exemple `@meta.span.kind:tool`, pour évaluer uniquement les spans d'outils. Consultez [Définir le périmètre de l'évaluation][4] pour plus de détails.
1. (Facultatif) Pour modifier votre point de départ, utilisez le sélecteur {{< ui >}}Template{{< /ui >}} :
   - {{< ui >}}Create from scratch{{< /ui >}} : Démarre à partir d'une fonction minimale.
   - {{< ui >}}Empty tool result{{< /ui >}} : Signale les appels d'outils qui renvoient un résultat vide.
   - {{< ui >}}User input contains text{{< /ui >}} : Vérifie si l'entrée utilisateur contient une chaîne donnée.

   Les modèles ont une version pour chaque périmètre. Si vous modifiez le périmètre avant d'éditer le code du modèle, l'éditeur bascule vers la version du modèle pour le nouveau périmètre. Le code que vous avez modifié n'est pas remplacé.
1. Écrivez ou modifiez votre fonction dans {{< ui >}}Evaluation code{{< /ui >}}. Consultez [Écrire la fonction d'évaluation](#write-the-evaluation-function).
1. Testez l'évaluateur à l'aide du volet situé à gauche. Consultez [Tester et prévisualiser](#test-and-preview).
1. Sélectionnez {{< ui >}}Publish{{< /ui >}} pour commencer à exécuter l'évaluateur, ou {{< ui >}}Save as Draft{{< /ui >}} pour le terminer plus tard.

Lorsque {{< ui >}}Type{{< /ui >}} est défini sur {{< ui >}}Code (deterministic){{< /ui >}}, les sections modèle, invite et sortie de l'éditeur sont masquées, car la fonction définit l'évaluation complète.

Vous pouvez basculer un évaluateur existant entre {{< ui >}}LLM judge{{< /ui >}} et {{< ui >}}Code (deterministic){{< /ui >}} avec le sélecteur {{< ui >}}Type{{< /ui >}}.

## Écrire la fonction d'évaluation {#write-the-evaluation-function}

La fonction doit être nommée `__evalDeterministic`. Elle reçoit un argument, `data`, et renvoie le résultat de l'évaluation :

```javascript
function __evalDeterministic(data) {
    return {
        value: true,
        assessment: "pass",
        reasoning: "Explain why the evaluation returned this value",
        metadata: { example_key: "example value" },
    };
}
```

### Données d'entrée {#input-data}

La structure des objets `data` dépend du périmètre de l'évaluation :

| Périmètre | `data` | Exemples de champs |
|---|---|---|
| Span | Le span | `data.name`, `data.span_id`, `data.meta.span.kind`, `data.meta.input.value`, `data.meta.output.value` |
| Trace | `{ spans: [...] }`, chaque span dans la trace | `data.spans[0].name`, `data.spans.filter((s) => s.meta?.span?.kind === "tool")` |
| Session | `{ session_id, traces: [{ trace_id, spans: [...] }] }`, chaque trace dans la session | `data.session_id`, `data.traces[0].spans` |

Pour voir les champs exacts disponibles, sélectionnez {{< ui >}}Test Evaluator{{< /ui >}} > {{< ui >}}Test Manually{{< /ui >}}. Ensuite, sélectionnez un span, une trace ou une session dans le volet gauche de l'éditeur pour afficher son JSON.

Des champs peuvent être manquants sur certains spans. Utilisez le chaînage optionnel (`?.`) et les valeurs par défaut (`??`) pour éviter les erreurs, par exemple `data.meta?.output?.value ?? ""`.

### Valeur de retour {#return-value}

Le type de valeur de retour de votre fonction détermine le type de métrique de l'évaluation :

| Valeur de retour | Type de métrique |
|---|---|
| `true` ou `false` | Booléen |
| Un nombre | Score |
| Une chaîne non vide | Catégorique |
| Un objet sans clé `value` ou `assessment` | JSON |
| `null`, `undefined` ou `""` | Aucun résultat. L'évaluation est ignorée. |

Pour ajouter une évaluation, un raisonnement ou des métadonnées, retournez un objet avec une clé `value`, une clé `assessment` ou les deux. Si `value` est un objet, le résultat est au format JSON.

| Clé | Description |
|---|---|
| `value` | La valeur d'évaluation. Associée à un type de métrique selon les règles ci-dessus. |
| `assessment` | Facultatif. `"pass"` ou `"fail"`. |
| `reasoning` | Facultatif. Une chaîne expliquant le résultat. |
| `metadata` | Facultatif. Un objet avec des détails supplémentaires, tels que les identifiants des spans qui ont échoué. |

Si l'objet possède une `assessment` mais pas de `value`, le résultat est un booléen : `true` lorsque l'évaluation est `"pass"`, et `false` lorsqu'elle est `"fail"`.

Retournez `null` pour ignorer les spans, traces ou sessions auxquels l'évaluation ne s'applique pas, par exemple un span qui n'est pas un appel d'outil.

### Erreurs {#errors}

L'évaluation échoue avec une erreur si votre fonction retourne :

- Un tableau ou tout autre type non listé dans les tableaux ci-dessus
- Un `assessment` autre que `"pass"` ou `"fail"`
- Un `reasoning` qui n'est pas une chaîne de caractères
- Un `metadata` qui n'est pas un objet

### Similarité sémantique {#semantic-similarity}

Votre fonction peut appeler la fonction intégrée `similarity(a, b)` pour comparer la signification de deux chaînes de caractères. Elle renvoie un nombre compris entre -1 et 1, où 1 signifie que les deux textes ont la même signification. Les chaînes identiques renvoient 1.

Utilisez `similarity` pour comparer une sortie à une réponse attendue, ou pour déterminer lequel des candidats est le plus proche d'une cible.

`similarity` possède les limites suivantes :

- Les deux arguments doivent être des chaînes de caractères.
- Chaque chaîne peut atteindre 32 Ko (32 768 octets).
- Les chaînes ne peuvent pas contenir de caractères NUL.
- Votre fonction peut appeler `similarity` au maximum 50 fois par évaluation.

Si les arguments ne sont pas valides ou si la demande de similarité échoue, `similarity` déclenche une erreur. Vous pouvez intercepter l'erreur avec `try`/`catch`. Si vous ne l'interceptez pas, l'évaluation signale une erreur.

Les textes sans rapport obtiennent généralement un score compris entre 0,4 et 0,65, et les textes ayant la même signification obtiennent généralement un score supérieur à 0,8. `similarity` fonctionne mieux pour comparer du texte en langage naturel dans la même langue, comme une réponse et une réponse de référence. Il est moins fiable pour détecter des changements subtils de signification, comme un nombre différent ou une négation, et pour comparer des données structurées ou du code. Choisissez des seuils en testant vos propres données.

### Exemple : similarité avec les réponses de référence (périmètre span) {#example-similarity-to-reference-answers-span-scope}

Cette fonction compare la sortie du span à plusieurs réponses de référence et renvoie la similarité la plus élevée sous forme de score.

```javascript
function __evalDeterministic(data) {
    const output = String(data.meta?.output?.value ?? "").trim();
    if (output === "") {
        return null;
    }
    const references = [
        "You can reset your password from the account settings page.",
        "To reset your password, go to Settings and select Reset password.",
    ];
    try {
        const best = Math.max(...references.map((r) => similarity(output, r)));
        return {
            value: best,
            assessment: best > 0.8 ? "pass" : "fail",
            reasoning: `Highest similarity to a reference answer: ${best.toFixed(2)}`,
        };
    } catch (e) {
        console.log(`similarity failed: ${e}`);
        return null;
    }
}
```

### Exemple : résultat d'outil vide (périmètre span) {#example-empty-tool-result-span-scope}

```javascript
function __evalDeterministic(data) {
    if (data.meta?.span?.kind !== "tool") {
        return null;
    }
    const output = String(data.meta?.output?.value ?? "").trim();
    const isEmpty = output === "" || output === "[]" || output === "{}";
    return {
        value: isEmpty,
        assessment: isEmpty ? "fail" : "pass",
        reasoning: isEmpty
            ? `Tool ${data.name} returned an empty result`
            : `Tool ${data.name} returned a result`,
    };
}
```

### Exemple : résultats d'outil vides dans une trace (périmètre trace) {#example-empty-tool-results-in-a-trace-trace-scope}

```javascript
function __evalDeterministic(data) {
    const isEmpty = (span) => {
        const output = String(span.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    };
    const toolSpans = (data.spans ?? []).filter((s) => s.meta?.span?.kind === "tool");
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter(isEmpty);
    return {
        value: empty.length > 0,
        assessment: empty.length > 0 ? "fail" : "pass",
        reasoning: empty.length > 0
            ? `${empty.length} of ${toolSpans.length} tool call(s) returned an empty result`
            : `All ${toolSpans.length} tool call(s) returned a result`,
        metadata: { empty_tool_span_ids: empty.map((s) => s.span_id) },
    };
}
```

### Exemple : taux d'appels d'outil vides (périmètre session) {#example-empty-tool-call-rate-session-scope}

Cette fonction renvoie un nombre, le résultat est donc un score.

```javascript
function __evalDeterministic(data) {
    const toolSpans = (data.traces ?? []).flatMap((t) =>
        (t.spans ?? []).filter((s) => s.meta?.span?.kind === "tool"),
    );
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter((s) => {
        const output = String(s.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    });
    return empty.length / toolSpans.length;
}
```

## Tester et prévisualiser {#test-and-preview}

Le volet de gauche affiche les spans, traces ou sessions qui correspondent au périmètre de l'évaluation. Sélectionnez {{< ui >}}Test Evaluator{{< /ui >}}, puis :

- Sélectionnez {{< ui >}}Auto Test{{< /ui >}} pour exécuter votre fonction sur un échantillon des spans, traces ou sessions correspondants.
- Sélectionnez {{< ui >}}Test Manually{{< /ui >}} pour exécuter votre fonction sur un span, une trace ou une session de votre choix.

Pour chaque exécution, le panneau de résultats affiche la valeur renvoyée, toute sortie `console.log` et toute erreur générée par la fonction.

## Visualisation et utilisation des résultats {#viewing-and-using-results}

Les résultats de l'évaluateur de code apparaissent sur l'onglet {{< ui >}}Results{{< /ui >}} de l'évaluateur, aux côtés d'autres résultats d'évaluation. Vous pouvez également les rechercher sur la [page Traces][9] d'Agent Observability, en utilisant la même syntaxe que pour les autres évaluations. Par exemple :

- `@evaluation.empty-tool-result.value:true`
- `@evaluation.empty-tool-result.assessment:fail`

Consultez [Affichage et utilisation des résultats][6] pour plus de détails.

## Configurer les évaluateurs de code depuis l'API {#configure-code-evaluators-from-the-api}

Vous pouvez créer et mettre à jour des évaluateurs de code avec l'[API de configuration d'évaluateur personnalisé][7]. Dans le corps de la requête :

- Définissez `llm_provider.integration_provider` sur `deterministic` et `llm_provider.model_name` sur `javascript`.
- Omettez `llm_provider.integration_account_id`, `prompt_template`, `output_schema` et `inference_params`.
- Définissez `llm_judge_config.parsing_type` sur `json` et placez votre fonction dans `llm_judge_config.user_specified_json_post_processing_function`.

Définissez `DD_SITE` sur votre [site Datadog][8] (par exemple, {{< region-param key="dd_site" code="true" >}}).

```bash
curl -X PUT "https://api.${DD_SITE}/api/unstable/llm-obs/config/evaluators/custom/empty-tool-result" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d @- <<'EOF'
{
  "data": {
    "type": "evaluator_config",
    "id": "empty-tool-result",
    "attributes": {
      "eval_name": "empty-tool-result",
      "target": {
        "application_name": "my-app",
        "eval_scope": "span",
        "filter": "@meta.span.kind:tool"
      },
      "llm_provider": {
        "integration_provider": "deterministic",
        "model_name": "javascript"
      },
      "llm_judge_config": {
        "parsing_type": "json",
        "user_specified_json_post_processing_function": "function __evalDeterministic(data) {\n  const out = String(data.meta?.output?.value ?? \"\").trim();\n  const empty = out === \"\" || out === \"[]\" || out === \"{}\";\n  return { value: empty, assessment: empty ? \"fail\" : \"pass\" };\n}"
      }
    }
  }
}
EOF
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[2]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[3]: https://app.datadoghq.com/llm/evaluations
[4]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-scope-filtering-and-sampling
[5]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[6]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#viewing-and-using-results
[7]: /fr/api/latest/agent-observability/#create-or-update-a-custom-evaluator-configuration
[8]: /fr/getting_started/site/
[9]: https://app.datadoghq.com/llm/traces