---
description: Protégez les agents basés sur Amazon Strands et le trafic des modèles
  qui transite par LiteLLM Proxy avec AI Guard en ajoutant un plugin ou une barrière
  de sécurité.
title: Intégrations manuelles
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Les intégrations manuelles d'AI Guard protègent les agents basés sur des frameworks que le SDK Datadog n'instrumente pas automatiquement. Vous enregistrez un composant AI Guard auprès du framework, qui envoie chaque appel au modèle et chaque appel d'outil à AI Guard pour évaluation.

AI Guard propose deux intégrations manuelles :

- **Amazon Strands** : un plugin que vous ajoutez à un agent Strands dans le code de votre application.
- **LiteLLM Proxy** : une barrière de sécurité que vous ajoutez à la configuration de LiteLLM Proxy. LiteLLM Proxy évalue le trafic des modèles de chaque agent qui transite par le proxy, de sorte que les agents situés derrière le proxy peuvent être écrits dans n'importe quel langage.

## Frameworks et bibliothèques pris en charge {#supported-frameworks-and-libraries}

Les intégrations manuelles ne fonctionnent qu'avec des versions spécifiques de frameworks et du SDK Datadog. Vérifiez le framework de l'agent pour confirmer qu'une intégration manuelle s'applique.

| Langage | Framework | Version du framework | Version du SDK Datadog |
| --- | --- | --- | --- |
| Python | Amazon Strands | `strands-agents` 1.29.0 ou ultérieure | `dd-trace-py` 4.13.0 ou ultérieure |
| Python | LiteLLM Proxy | `litellm` 1.78.5 ou ultérieure | `dd-trace-py` 4.13.0 ou ultérieure |

Pour LiteLLM Proxy, le langage et la version du SDK Datadog s'appliquent au proxy, et non aux agents qui acheminent le trafic via le proxy.

Pour les autres frameworks, consultez les [intégrations automatiques][1]. Si aucune intégration ne couvre votre framework, utilisez le [SDK][2].

### Opérations évaluées {#evaluated-operations}

Chaque intégration manuelle évalue l'activité de l'agent à des points spécifiques, et l'intégration réagit différemment à un blocage à chaque point. Vérifiez ces points pour comprendre ce qu'AI Guard couvre et comment un blocage affecte votre agent.

L'intégration Amazon Strands évalue ces événements Strands :

| Événement | Ce qu'AI Guard évalue | Quand AI Guard bloque |
| --- | --- | --- |
| `BeforeModelCallEvent` | L'invite système et l'historique de la conversation avant chaque appel au modèle. | Le plugin lève `AIGuardAbortError`. |
| `AfterModelCallEvent` | Le texte de la réponse du modèle. | Le plugin lève `AIGuardAbortError`. |
| `BeforeToolCallEvent` | L'historique de la conversation et l'appel d'outil en attente. | Le plugin annule l'appel d'outil et renvoie un message d'annulation à l'agent. |
| `AfterToolCallEvent` | L'historique de la conversation, l'appel d'outil et le résultat de l'outil. | Le plugin remplace le résultat de l'outil par un message de blocage. |

L'intégration LiteLLM Proxy évalue le trafic dans chaque mode que vous définissez dans la configuration du proxy :

| Mode | Ce qu'AI Guard évalue | Quand AI Guard bloque |
| --- | --- | --- |
| `pre_call` | Les messages de requête, y compris les appels d'outils, avant que le proxy n'envoie la requête au modèle. | Le proxy rejette la requête. |
| `during_call` | Les messages de requête, en parallèle avec l'appel au modèle. | Le proxy rejette la requête. |
| `post_call` | La réponse du modèle, ainsi que les messages de requête provenant d'une évaluation `pre_call` ou `during_call`. | Le proxy rejette la réponse. |

### Limitations {#limitations}

Certaines activités effectuées via des intégrations manuelles ne sont pas évaluées ou ne peuvent pas être bloquées. Examinez ces limites avant de vous fier uniquement à une intégration manuelle :

- Si AI Guard renvoie une erreur ou ne répond pas, les deux intégrations autorisent la poursuite de la requête.
- Le plugin Amazon Strands n'évalue pas les images, les documents ou les vidéos. Le plugin envoie un espace réservé pour le contenu non textuel.
- La barrière de sécurité LiteLLM Proxy ne peut pas bloquer les réponses diffusées en continu. Avec `post_call`, AI Guard évalue une réponse diffusée en continu uniquement après que le proxy a transmis chaque bloc au client.
- Si la barrière de sécurité LiteLLM Proxy s'exécute uniquement en mode `post_call`, AI Guard évalue la réponse sans les messages de requête. Combinez `post_call` avec `pre_call` ou `during_call` afin qu'AI Guard dispose de la conversation complète.

## Activer les intégrations Amazon Strands {#enable-amazon-strands-integrations}

Activez l'intégration Amazon Strands pour chaque agent Strands que vous souhaitez protéger, afin que chaque appel au modèle et chaque appel d'outil de l'agent soit envoyé à AI Guard pour évaluation.

**Avant de commencer** : [Vérifiez les prérequis][3], [créez des clés API et des clés d'application][4] et installez une [version du SDK Datadog prise en charge](#supported-frameworks-and-libraries) dans l'application.

1. Définissez ces variables d'environnement dans l'environnement de l'application :

   | Variable | Valeur |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sans cette valeur, les spans AI Guard n'incluent pas les messages évalués. |
   | `DD_API_KEY` | Votre clé d'API Datadog. |
   | `DD_APP_KEY` | Une clé d'application avec le périmètre `ai_guard_evaluate`. |
   | `DD_SERVICE` | Le nom du service que l'agent signale à l'APM. |
   | `DD_ENV` | Le nom de l'environnement. |

1. Dans le code de l'application, ajoutez le plugin AI Guard à chaque agent Strands que vous créez :

   ```python
   from strands import Agent
   from ddtrace.aiguard.integrations.strands import AIGuardStrandsPlugin

   agent = Agent(
       model=model,
       # Send each model call and tool call to AI Guard.
       plugins=[AIGuardStrandsPlugin()],
   )
   ```

   `AIGuardStrandsPlugin()` accepte ces arguments optionnels :

   - `detailed_error=True` : Ajoutez la raison AI Guard au message bloqué. Par défaut : `False`.
   - `raise_error_on_tool_calls=True` : Levez `AIGuardAbortError` pour les appels d'outils bloqués, au lieu d'annuler l'appel d'outil ou de remplacer le résultat de l'outil. Par défaut : `False`.

**Quelle est la prochaine étape** [Créez un filtre de rétention pour les spans AI Guard][5], [limitez éventuellement l'accès aux spans AI Guard][6], puis [vérifiez la configuration][7].

## Activer les intégrations LiteLLM Proxy {#litellm-proxy}

Activez l'intégration LiteLLM Proxy pour chaque instance de LiteLLM Proxy, afin qu'AI Guard évalue le trafic des modèles de chaque agent qui passe par le proxy, quel que soit le langage utilisé par l'agent.

**Avant de commencer** : [Vérifiez les prérequis][3], [créez des clés API et des clés d'application][4] et installez une [version du SDK Datadog prise en charge](#supported-frameworks-and-libraries) dans l'environnement de LiteLLM Proxy. Les agents que vous souhaitez protéger doivent envoyer leurs requêtes de modèle via LiteLLM Proxy.

1. Définissez ces variables d'environnement dans l'environnement de LiteLLM Proxy :

   | Variable | Valeur |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sans cette valeur, les spans AI Guard n'incluent pas les messages évalués. |
   | `DD_API_KEY` | Votre clé d'API Datadog. |
   | `DD_APP_KEY` | Une clé d'application avec le périmètre `ai_guard_evaluate`. |
   | `DD_SERVICE` | Le nom du service pour le proxy. |
   | `DD_ENV` | Le nom de l'environnement. |

   Tous les agents qui passent par le proxy partagent ces valeurs `DD_SERVICE` et `DD_ENV`. AI Guard applique la même politique à chaque agent derrière le proxy, et les spans AI Guard provenant de ces agents apparaissent sous le service proxy.

1. Dans le répertoire du fichier de configuration de LiteLLM Proxy, créez un fichier `guardrails.py` qui importe la barrière de sécurité AI Guard :

   ```python
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

1. Ajoutez la barrière de sécurité à la section `guardrails` du fichier de configuration de LiteLLM Proxy :

   ```yaml
   guardrails:
     - guardrail_name: datadog_ai_guard
       litellm_params:
         guardrail: guardrails.DatadogAIGuardGuardrail
         # Evaluate each request before the model call and each response after it.
         mode: [pre_call, post_call]
         # Run the guardrail on every request, not only on requests that name it.
         default_on: true
   ```

   Sans `default_on: true`, LiteLLM Proxy exécute le garde-fou uniquement sur les requêtes qui nomment le garde-fou dans leur champ `guardrails`. Pour les autres modes, consultez la section [Opérations évaluées](#evaluated-operations).

1. Redémarrez LiteLLM Proxy pour qu'il charge le garde-fou.

Pour en savoir plus sur les garde-fous de LiteLLM Proxy, consultez la [documentation sur les garde-fous personnalisés LiteLLM][8].

**Étapes suivantes** [Créez un filtre de rétention pour les spans AI Guard][5], [limitez éventuellement l'accès aux spans AI Guard][6], puis [vérifiez la configuration][7].

[1]: /fr/security/ai_guard/setup/automatic_integrations/
[2]: /fr/security/ai_guard/setup/sdk/
[3]: /fr/security/ai_guard/setup/#prerequisites
[4]: /fr/security/ai_guard/setup/#create-keys
[5]: /fr/security/ai_guard/setup/#retention-filter
[6]: /fr/security/ai_guard/setup/#limit-access
[7]: /fr/security/ai_guard/setup/#verify
[8]: https://docs.litellm.ai/docs/proxy/guardrails/custom_guardrail