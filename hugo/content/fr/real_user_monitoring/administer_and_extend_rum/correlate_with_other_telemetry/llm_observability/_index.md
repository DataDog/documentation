---
algolia:
  tags:
  - llmobs
  - ai agents
  - llm
aliases:
- /fr/real_user_monitoring/correlate_with_other_telemetry/llm_observability/
description: Connectez les sessions RUM à Agent Observability pour suivre les interactions
  des utilisateurs avec les agents IA, du frontend au traitement IA backend.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: Documentation
  text: Référence du SDK Agent Observability.
title: Corréler Agent Observability avec RUM
---
## Présentation {#overview}

Corrélez les sessions RUM et Agent Observability pour obtenir une meilleure visibilité sur la façon dont votre application web interagit avec les agents IA. Cette corrélation relie les interactions des utilisateurs côté frontend au traitement IA backend.

Le lien entre RUM et Agent Observability est créé en transmettant l'ID de session RUM au Agent Observability SDK.

## Prérequis {#prerequisites}

Avant de commencer, vous avez besoin de :

- [RUM Browser SDK][1] installé et configuré dans votre application web
- [Agent Observability SDK][2] installé dans votre service backend
- Compte Datadog avec [RUM][3] et [Agent Observability][4] activés
- endpoint d'agent IA que votre application web peut appeler

## Configuration {#setup}

### Étape 1 : Configurer votre RUM Browser SDK {#step-1-configure-your-rum-browser-sdk}

Initialisez le RUM Browser SDK dans votre application web. Pour des instructions de configuration détaillées, consultez le [guide de configuration de RUM Browser][1].

Vous devez envoyer votre ID de session RUM dans chaque appel depuis votre application web vers un agent IA. Consultez les exemples ci-dessous.

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
  /* RUM Browser SDK configuration */
});
```

### Étape 2 : Modifier vos appels IA côté frontend {#step-2-modify-your-frontend-ai-calls}

Mettez à jour votre application web pour inclure l'ID de session RUM dans chaque appel vers votre agent IA. Pour plus d'informations sur la gestion des sessions RUM, consultez [Manage Sessions][3].

```javascript
 /**
 * Example call to an AI Agent.
 *
 * We send the `session_id` in the body of the request. If the call to the AI agent
 * needs to be a GET request, the `session_id` can be sent as a query param.
 */
 const response = await fetch("/ai-agent-endpoint", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ message, session_id: datadogRum.getInternalContext().session_id }),
});
```

### Étape 3 : Mettre à jour votre gestionnaire backend {#step-3-update-your-backend-handler}

Modifiez votre code côté serveur pour extraire l'ID de session et le transmettre à l'Agent Observability SDK. Pour une configuration détaillée d'Agent Observability, consultez le [guide de configuration d'Agent Observability][2].

```python
import json

async def handle_message(request_body):
    # Read the session_id sent by the web application
    message_data = json.loads(request_body)
    session_id = message_data.get("session_id")

    # Pass the session_id to your AI agent
    return await agent_loop(
        message=message_data.get("message", ""),
        session_id=session_id,
        # Other arguments your agent needs
    )
```

Utilisez l'Agent Observability SDK pour instrumenter votre agent et vos outils, et transmettez-lui le `session_id`.

### Étape 4 : Instrumenter votre agent IA {#step-4-instrument-your-ai-agent}

Utilisez l'Agent Observability SDK pour instrumenter votre agent et l'associer à la session RUM. Pour plus de détails, consultez la [documentation de l'Agent Observability SDK][5].

```python
async def agent_loop(
    session_id,
    # Other kwargs
):
    LLMObs.annotate(
        span=None,
        tags={"session_id": session_id},
    )
    # Rest of your agent code
```

## Navigation entre RUM et Agent Observability {#navigating-between-rum-and-agent-observability}

Une fois la configuration terminée, vous pouvez naviguer entre les données corrélées :

- **De RUM vers LLM** : dans une session RUM, cliquez sur le bouton {{< ui >}}LLM Traces{{< /ui >}} dans l'en-tête du panneau latéral pour afficher les interactions IA associées.
- **De LLM vers RUM** : dans une trace LLM, cliquez sur le lien {{< ui >}}RUM Session{{< /ui >}} pour afficher la relecture de session utilisateur correspondante.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=browser
[2]: /fr/llm_observability/instrument/
[3]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[4]: /fr/llm_observability/
[5]: /fr/llm_observability/instrument/sdk/