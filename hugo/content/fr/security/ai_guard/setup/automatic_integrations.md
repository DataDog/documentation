---
description: Protégez les agents basés sur des frameworks d'IA et des bibliothèques
  clientes pris en charge avec AI Guard, sans ajouter d'appels d'évaluation à votre
  code.
title: Intégrations automatiques
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Grâce aux intégrations automatiques d'AI Guard, vous pouvez protéger les agents basés sur des frameworks d'IA et des bibliothèques clientes pris en charge sans ajouter d'appels d'évaluation AI Guard à votre code. Si votre agent appelle un package pris en charge, vous activez AI Guard via des variables d'environnement et la configuration du SDK Datadog, au lieu d'ajouter manuellement des appels d'évaluation.

Lorsque l'application démarre avec le SDK Datadog chargé, le SDK détecte les packages pris en charge et les instrumente. Le SDK envoie chaque appel de modèle instrumenté et chaque appel d'outil instrumenté à AI Guard pour évaluation.

## Frameworks et bibliothèques pris en charge {#supported-frameworks-and-libraries}

Les intégrations automatiques ne fonctionnent qu'avec des packages et des versions spécifiques. Vérifiez les packages de l'agent pour confirmer qu'une intégration automatique s'applique.

| Langage | Package | Version du package | Version du SDK Datadog |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 ou version ultérieure | `dd-trace-py` 4.13.0 ou version ultérieure |
| Python | OpenAI | 1.102.0 ou version ultérieure | `dd-trace-py` 4.13.0 ou version ultérieure |
| Python | Anthropic | 0.28.0 ou version ultérieure | `dd-trace-py` 4.13.0 ou version ultérieure |
| Node.js | AI SDK | v6 ou version ultérieure | `dd-trace-js` 5.122.0 ou version ultérieure, ou 6.11.0 ou version ultérieure |
| Node.js | OpenAI | 4.87.0 ou version ultérieure | `dd-trace-js` 5.122.0 ou version ultérieure, ou 6.11.0 ou version ultérieure |
| Node.js | Anthropic | 0.14.0 ou version ultérieure | `dd-trace-js` 5.122.0 ou version ultérieure, ou 6.11.0 ou version ultérieure |
| Ruby | RubyLLM | 2.0.0 ou version ultérieure | `dd-trace-rb` 2.44.0 ou version ultérieure |

Les intégrations automatiques ne prennent pas en charge Java. Pour les agents Java, utilisez le [SDK][1]. Pour Amazon Strands et LiteLLM Proxy, utilisez les [intégrations manuelles][2].

En Python, si LangChain appelle un SDK de fournisseur pris en charge tel qu'OpenAI, AI Guard évalue l'appel une seule fois, via l'intégration LangChain.

### Opérations évaluées {#evaluated-operations}

Chaque intégration automatique évalue un ensemble spécifique d'opérations ; vérifiez donc les opérations appelées par votre agent pour confirmer qu'AI Guard les couvre. Pour évaluer d'autres appels, ajoutez des appels [SDK][1] dans votre code.

| Langage | Package | Opérations évaluées |
| --- | --- | --- |
| Python | LangChain | LLM `invoke()` et `ainvoke()`, modèle de chat `invoke()` et `ainvoke()`, ainsi que les appels d'outils que les agents LangChain décident d'exécuter. L'évaluation des appels d'outils couvre les agents AgentExecutor et, avec `dd-trace-py` 4.12.0 ou version ultérieure, les agents `create_agent` dans LangChain 1.0 et versions ultérieures. |
| Python | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()`, `client.responses.create()` et `client.responses.parse()`. |
| Python | Anthropic | `client.messages.create()` et `client.messages.stream()`. Avec le package `anthropic` 0.37.0 ou version ultérieure, également `client.beta.messages.create()` et `client.beta.messages.stream()`. |
| Node.js | AI SDK | Appels de modèle depuis `generateText`, `streamText`, `generateObject` et `streamObject`, y compris les appels d'outils et les résultats d'outils qu'ils contiennent. |
| Node.js | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()` et `client.responses.create()`. |
| Node.js | Anthropic | `client.messages.create()`. Avec le package `@anthropic-ai/sdk` 0.33.0 ou version ultérieure, également `client.beta.messages.create()`. |
| Ruby | RubyLLM | `RubyLLM::Chat#ask` et `RubyLLM::Chat#complete`, y compris les appels d'outils demandés par le modèle. |

### Réponses en flux {#streamed-responses}

Une réponse en flux arrive par morceaux pendant que le modèle la génère, au lieu d'arriver en une seule fois. Par défaut, AI Guard n'évalue pas les réponses de modèle en flux ; si votre agent diffuse des réponses en flux, la sortie du modèle parvient donc à l'utilisateur sans évaluation.

Pour activer l'évaluation des réponses en flux, définissez `DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true`. Le SDK Datadog met alors en mémoire tampon chaque réponse en flux jusqu'à ce qu'AI Guard renvoie un résultat, et cette mise en mémoire tampon retarde le premier jeton.

L'évaluation des réponses en flux est prise en charge pour ces packages aux versions du SDK Datadog spécifiées :

| Langage | Package | Version du SDK Datadog |
| --- | --- | --- |
| Python | OpenAI et Anthropic | `dd-trace-py` 4.12.0 ou version ultérieure |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 ou version ultérieure, ou 6.16.0 ou version ultérieure |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 ou version ultérieure, ou 6.17.0 ou version ultérieure |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 ou version ultérieure, ou 6.19.0 ou version ultérieure |

AI Guard n'évalue pas les réponses en flux provenant de LangChain ou RubyLLM.

## Activer les intégrations automatiques {#enable-automatic-integrations}

Activez les intégrations automatiques afin que le SDK Datadog envoie à AI Guard, pour évaluation, chaque appel de modèle et chaque appel d'outil pris en charge effectués par l'agent.

**Avant de commencer** : [Vérifiez les prérequis][3], [créez des clés d'API et des clés d'application][4], et installez une [version du SDK Datadog prise en charge](#supported-frameworks-and-libraries) dans l'application.

1. Définissez ces variables d'environnement dans l'environnement de l'application :

   | Variable | Valeur |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sans cette valeur, AI Guard n'évalue rien. |
   | `DD_API_KEY` | Votre clé d'API Datadog. |
   | `DD_APP_KEY` | Une clé d'application avec le périmètre `ai_guard_evaluate`. |
   | `DD_SERVICE` | Le nom du service que l'agent signale à l'APM. |
   | `DD_ENV` | Le nom de l'environnement. |

   <div class="alert alert-tip">En Python, pour désactiver AI Guard pour une intégration sans le désactiver pour les autres, définissez les variables appropriées sur <code>false</code>: <code>DD_AI_GUARD_OPENAI_ENABLED</code>, <code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>, ou <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>.</div>

1. Démarrez l'application avec le SDK Datadog chargé :

   - **Python** : exécutez l'application avec `ddtrace-run` ou ajoutez `import ddtrace.auto` comme première instruction d'importation dans l'application.
   - **Node.js** : démarrez l'application avec `node --require dd-trace/init`, ou appelez `require('dd-trace').init()` avant le chargement de tout autre module.
   - **Ruby** : activez l'intégration RubyLLM dans votre configuration Datadog. RubyLLM n'est pas instrumenté automatiquement, donc `require 'datadog/auto_instrument'` seul n'active pas l'intégration RubyLLM. Ajoutez ce bloc à votre configuration Datadog :

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   Pour d'autres options de chargement, consultez la [configuration du tracing pour votre langage][5].

**Étapes suivantes** [Créez un filtre de rétention pour les spans AI Guard][6], [limitez l'accès aux spans AI Guard][7] si nécessaire, puis [vérifiez la configuration][8].

[1]: /fr/security/ai_guard/setup/sdk/
[2]: /fr/security/ai_guard/setup/manual_integrations/
[3]: /fr/security/ai_guard/setup/#prerequisites
[4]: /fr/security/ai_guard/setup/#create-keys
[5]: /fr/tracing/trace_collection/
[6]: /fr/security/ai_guard/setup/#retention-filter
[7]: /fr/security/ai_guard/setup/#limit-access
[8]: /fr/security/ai_guard/setup/#verify