---
description: Ignorez, taguez ou consignez dans les logs les évaluations AI Guard dans
  les applications Python à l'aide d'un middleware.
title: Contrôler les évaluations avec un middleware
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Le middleware AI Guard vous permet de décider dans le code Python quelles requêtes AI Guard évalue et d'exécuter votre propre logique autour de chaque évaluation. Utilisez un middleware pour ignorer les évaluations du trafic auquel vous faites confiance, ajouter des tags personnalisés aux évaluations ou consigner leurs résultats dans les logs. La politique AI Guard du service décide toujours de ce qui n'est pas sûr et si AI Guard bloque les requêtes dangereuses.

## Versions du SDK prises en charge {#supported-sdk-versions}

Le middleware est pris en charge pour les applications Python instrumentées avec des intégrations automatiques ou manuelles, ou le SDK. Le middleware nécessite `dd-trace-py` 4.17.0 ou une version ultérieure.

Les SDK Datadog pour Node.js, Java et Ruby ne prennent pas en charge le middleware.

## Enregistrer un middleware {#register-middleware}

Enregistrez le middleware au démarrage de l'application pour qu'il encadre chaque évaluation AI Guard ultérieure.

Les classes de middleware s'exécutent dans l'ordre d'enregistrement.

Les erreurs de middleware ne bloquent pas votre application. Si un hook lève une exception, le SDK ignore l'exception et la consigne dans les logs au niveau de débogage. Si `should_evaluate` lève une exception, AI Guard évalue la requête.

**Avant de commencer** : [Configurez AI Guard][1] pour l'application.

1. Créez une sous-classe de `AIGuardMiddleware` et remplacez un ou plusieurs de ses hooks :

   | Hook | Quand il s'exécute | Utiliser le hook pour |
   | --- | --- | --- |
   | `should_evaluate(context)` | Avant le début de l'évaluation, avant qu'AI Guard ne crée le span. | Ignorez l'évaluation en renvoyant `False`. Toute autre valeur de retour, y compris `None`, permet à l'évaluation de s'exécuter. |
   | `pre_evaluate(context)` | À l'intérieur du span AI Guard, juste avant la requête envoyée à AI Guard. | Ajoutez des tags au span AI Guard ou stockez des valeurs pour `post_evaluate`. |
   | `post_evaluate(context)` | Une seule fois après la fin de l'évaluation, qu'AI Guard autorise, refuse ou bloque la requête, ou que celle-ci échoue. | Consignez le résultat dans les logs, comptez-le ou taguez-le. |

   Pour les valeurs que chaque hook peut lire depuis `context`, consultez la section [Attributs de hook](#hook-attributes).

1. Au démarrage de l'application, enregistrez une instance de la classe middleware avec `register_middleware` :

   ```python
   from ddtrace.aiguard.middleware import AIGuardMiddleware, EvaluationDirection, register_middleware


   class InputOnly(AIGuardMiddleware):
       """Evaluate the messages sent to the model, not the model responses."""

       def should_evaluate(self, context):
           return context.request.direction is EvaluationDirection.INPUT


   register_middleware(InputOnly())
   ```

   Si vous utilisez LiteLLM Proxy, enregistrez le middleware dans le processus proxy, et non dans les agents derrière le proxy. Définissez le middleware dans son propre module Python que le proxy peut importer, tel qu'un module sur le `PYTHONPATH` du proxy. Importez ensuite ce module depuis le fichier `guardrails.py` qui importe la barrière de sécurité AI Guard. LiteLLM Proxy peut charger `guardrails.py` plus d'une fois, mais Python importe votre module une seule fois, le middleware est donc enregistré une seule fois :

   ```python
   # aiguard_middleware.py, on the proxy's PYTHONPATH
   from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


   class InputOnly(AIGuardMiddleware):
       ...


   register_middleware(InputOnly())
   ```

   ```python
   # guardrails.py
   import aiguard_middleware  # noqa: F401
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

Un middleware enregistré ne peut pas être désenregistré. Pour supprimer un middleware, supprimez les appels `register_middleware` de votre code.

## Ignorer les évaluations pour le trafic approuvé {#skip-evaluations-for-trusted-traffic}

Ignorez les évaluations pour le trafic auquel vous faites confiance, comme les appels via une intégration ou les requêtes vers une route interne.

<div class="alert alert-warning">Les requêtes ignorées sont envoyées au modèle sans évaluation, et aucun span AI Guard n'enregistre les requêtes ignorées. N'ignorez que les requêtes auxquelles vous faites confiance.</div>

**Avant de commencer** : [Enregistrez le middleware](#register-middleware) dans une application Python avec `dd-trace-py` 4.17.0 ou une version ultérieure.

1. Pour ignorer des requêtes, remplacez `should_evaluate` dans une classe de middleware afin que la méthode renvoie `False` pour chaque requête à ignorer et `True` pour toutes les autres requêtes.

   Les valeurs dans la section [Attributs de hook](#hook-attributes) identifient chaque requête, comme `context.request.integration` pour l'intégration ou la route HTTP sur `context.local_root_span`.

Après qu'une classe de middleware ignore une requête :

- Les appels SDK renvoient une action `ALLOW` avec la raison `skipped by middleware`, aucune catégorie d'attaque ni résultat de Sensitive Data Scanner, et les messages originaux. Une requête ignorée n'atteint jamais AI Guard, donc le masquage des données sensibles ne s'applique pas. Si vous transférez `result.messages` au modèle, le modèle reçoit les messages non masqués.
- Les classes de middleware enregistrées ultérieurement ne vérifient pas la requête.
- Aucun hook `post_evaluate` ne s'exécute pour la requête.

Pour confirmer quelles requêtes sont ignorées, consultez la section [Vérifier le middleware](#verify-middleware).

Par exemple, cette classe de middleware ignore les appels via l'intégration LangChain et les requêtes vers la route `/internal/summarize` :

```python
from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


class SkipInternalTraffic(AIGuardMiddleware):
    def should_evaluate(self, context):
        # Skip calls made through the LangChain integration.
        if context.request.integration == "langchain":
            return False
        # Skip requests served by an internal route.
        root = context.local_root_span
        if root is not None and root.get_tag("http.route") == "/internal/summarize":
            return False
        return True


register_middleware(SkipInternalTraffic())
```

## Taguer les évaluations et les consigner dans les logs {#tag-and-log-evaluations}

Attribuez aux évaluations provenant des intégrations les mêmes tags personnalisés qu'aux appels SDK, et conservez votre propre enregistrement des évaluations qui échouent ou qu'AI Guard n'autorise pas.

<div class="alert alert-info">Le SDK ne filtre pas les tags que le middleware définit sur le span AI Guard. Ne définissez jamais la clé <code>ai_guard</code> ou les clés avec le <code>ai_guard.</code> préfixe, car ces clés signalent incorrectement l'évaluation dans Datadog.</div>

**Avant de commencer** : [Enregistrez le middleware](#register-middleware) dans une application Python avec `dd-trace-py` 4.17.0 ou une version ultérieure.

1. Dans une classe de middleware, remplacez l'un de ces hooks ou les deux :

   - **Pour taguer les évaluations**, remplacez `pre_evaluate` et définissez des tags sur `context.ai_guard_span`. Si la valeur du tag provient de la requête de l'application, lisez la valeur depuis `context.local_root_span`.
   - **Pour consigner les résultats d'évaluation dans les logs**, remplacez `post_evaluate` et lisez `context.result`. Lorsque la requête échoue, `context.result` est `None`, et `context.error` contient l'exception.

Pour rechercher des évaluations par tag personnalisé, consultez [Rechercher des évaluations par tag personnalisé][2].

Par exemple, cette classe de middleware copie un tag de locataire du span de la requête de l'application vers le span AI Guard et consigne dans les logs chaque évaluation qui échoue ou qu'AI Guard n'autorise pas :

```python
import logging

from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware

log = logging.getLogger(__name__)


class TenantTagging(AIGuardMiddleware):
    def pre_evaluate(self, context):
        root = context.local_root_span
        tenant = root.get_tag("tenant") if root is not None else None
        if tenant:
            context.ai_guard_span.set_tag("tenant", tenant)

    def post_evaluate(self, context):
        if context.result is None:
            log.warning("AI Guard evaluation failed: %s", context.error)
        elif context.result["action"] != "ALLOW":
            log.info(
                "AI Guard %s on %s %s: %s",
                context.result["action"],
                context.request.integration,
                context.request.target.value,
                context.result["reason"],
            )


register_middleware(TenantTagging())
```

## Vérifier le middleware {#verify-middleware}

Vérifiez le middleware pour confirmer qu'AI Guard évalue les requêtes attendues et ignore uniquement les requêtes auxquelles vous faites confiance. Les requêtes ignorées ne créent aucun span AI Guard ; la vérification standard de la configuration n'affiche donc pas ces requêtes.

**Avant de commencer** : Pour vérifier les requêtes ignorées par les intégrations automatiques ou manuelles, consignez chaque requête ignorée dans un log ou comptez-la dans `should_evaluate`, juste avant que la méthode ne renvoie `False`. Les Integrations ne renvoient pas les évaluations à votre code ; votre propre log ou compteur est donc la seule trace d'une requête ignorée.

1. Envoyez une requête que le middleware n'ignore pas et confirmez que le span AI Guard apparaît, comme décrit dans [Vérifier la configuration][3].

   Si le middleware définit des tags, ceux-ci apparaissent sur le span AI Guard.

1. Envoyez une requête que le middleware ignore et confirmez qu'elle a été ignorée :

   - **Pour les appels au SDK**, confirmez que la méthode evaluate renvoie l'action `ALLOW` avec la raison `skipped by middleware`.
   - **Pour les intégrations automatiques et manuelles**, confirmez que votre log ou compteur dans `should_evaluate` enregistre le fait que la requête a été ignorée.

## Attributs de hook {#hook-attributes}

Les attributs de hook décrivent la provenance d'une requête, son contenu et la manière dont AI Guard a évalué la requête, afin que le middleware puisse décider quoi faire de chaque requête. Tous les hooks d'une même évaluation partagent le même `AIGuardContext`objet.

| Attribut | Description | Disponible dans |
| --- | --- | --- |
| `request.source` | `"sdk"` pour un appel au SDK. `"auto"` pour une intégration automatique ou une intégration manuelle. | Tous les hooks |
| `request.integration` | L'intégration qui a déclenché l'évaluation : `"openai"`, `"anthropic"`, `"langchain"`, `"strands"` ou `"litellm"`. `"none"` pour les appels au SDK. | Tous les hooks |
| `request.direction` | `EvaluationDirection.OUTPUT` lorsque le dernier message provient de l'assistant, `EvaluationDirection.INPUT` sinon. | Tous les hooks |
| `request.target` | `EvaluationTarget.TOOL` pour un appel d'outil ou un résultat d'outil, `EvaluationTarget.PROMPT` sinon. | Tous les hooks |
| `request.messages` | La liste ordonnée des messages à évaluer. Ne modifiez pas la liste. | Tous les hooks |
| `local_root_span` | Le span racine local de la trace de l'application, tel que le span de la requête HTTP, ou `None`. | Tous les hooks |
| `ai_guard_span` | Le span AI Guard. `None` dans `should_evaluate`, car le span n'existe pas encore. | `pre_evaluate`, `post_evaluate` |
| `result` | L'évaluation renvoyée par AI Guard, y compris lorsque la requête est bloquée. `None` si la requête a échoué. Ne modifiez pas le résultat. Modifier le résultat change uniquement l'évaluation que les appels SDK renvoient à votre code, et non le fait qu'AI Guard bloque ou non la requête. | `post_evaluate` |
| `error` | L'exception que la méthode evaluate est sur le point de lever : `AIGuardAbortError` lorsque la requête est bloquée, ou `AIGuardClientError` lorsque la requête a échoué. `None` sinon. | `post_evaluate` |
| `state` | Un dictionnaire pour partager des valeurs entre les hooks d'une évaluation. | Tous les hooks |

[1]: /fr/security/ai_guard/setup/
[2]: /fr/security/ai_guard/setup/sdk/?prog_lang=python#find-evaluations-by-custom-tag
[3]: /fr/security/ai_guard/setup/#verify