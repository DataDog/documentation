---
description: Utilisez Agent Tracking pour surveiller vos agents, leurs versions et
  le coût de chaque version.
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: Documentation
  text: Suivi des prompts
- link: /llm_observability/guide/agent_monitoring
  tag: Documentation
  text: Surveillance d'Agent
title: Agent Tracking
---
## Présentation {#overview}

Agent Tracking regroupe les spans de votre application par l'agent qui les a produits, afin que vous puissiez surveiller chaque agent, comparer ses versions et voir comment sa configuration a évolué entre les versions.

Agent Tracking vous permet de :
- Voir tous les agents de votre application, avec le volume d'appels, la latence, les jetons, le coût estimé et le taux d'erreur
- Trouver vos agents les plus coûteux et les plus lents
- Décomposer l'activité d'un agent par version
- Comparer deux versions côte à côte, notamment les différences entre leurs instructions, leurs outils et leur modèle
- Accéder aux spans d'un agent ou d'une version spécifique

{{< img src="llm_observability/monitoring/agent-tracking-hero.png" alt="Section Agents de la vue Overview d'une application dans Agent Observability, affichant Agent Usage, Recent agents, Most Expensive Agents et Highest Latency Agents." style="width:100%;" >}}

Agent Tracking repose sur trois types de données :

| Données | Fonctionnement | Configuration |
|------|--------------|---------------|
| Attribution d'agent | Associe chaque span de LLM, d'outil et d'embedding à l'agent responsable | Automatique |
| Version d'agent | Identifie la version d'un agent ayant produit une trace | Manuelle |
| Manifeste d'agent | Décrit la configuration de l'agent : instructions, outils, modèle et paramètres du modèle | Automatique pour certains frameworks, ou manuelle |

## Configurer Agent Tracking {#set-up-agent-tracking}

### Attribution d'agent {#agent-attribution}

L'attribution d'agent ne nécessite aucune modification de code. Lorsqu'un span démarre, le SDK trouve son ancêtre `agent` le plus proche et enregistre le nom et l'ID de span de cet agent dans le span, sous `meta.agent_attribution`. L'attribution se propage entre les services via des en-têtes de traçage distribué.

Les spans sans ancêtre `agent` ne sont pas attribués.

#### Versions du SDK prises en charge {#supported-sdk-versions}

| SDK | version minimale |
|-----|-----------------|
| Python | 4.13.0 |
| Node.js | 5.121.0 ou 6.10.0 |
| Java | 1.66.0 |

### Version de l'agent {#agent-version}

Définissez une version sur votre span d'agent. La version est définie en tant que tag `agent_version` sur le span de l'agent et sur les spans démarrés sous celui-ci dans le même processus. Agent Tracking utilise le tag sur les spans LLM et d'embedding de l'agent pour ventiler les jetons et le coût par version.

{{< tabs >}}
{{% tab "Python" %}}
Nécessite `ddtrace` v4.14.0+.

**Remarque** : Sur les versions antérieures à v4.17.0, les spans enfants ne sont pas tagués automatiquement. Taguez-les avec `LLMObs.annotation_context(tags={"agent_version": "v2"})` pour ventiler les jetons et le coût par version.

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner", version="v2"):
    ...
```

Vous pouvez également transmettre `agent={"version": "v2"}` à `LLMObs.annotate()` ou `LLMObs.annotation_context()`.
{{% /tab %}}
{{% tab "Node.js" %}}
Nécessite `dd-trace` v5.134.0+ ou v6.23.0+.

```javascript
const { llmobs } = require('dd-trace')

llmobs.trace({ kind: 'agent', name: 'travel_planner', version: 'v2' }, () => {
  // ...
})
```

La version ne doit pas contenir de virgule. Vous pouvez également la déclarer avec `llmobs.annotate({ agent: { version: 'v2' } })` ou `llmobs.annotationContext({ agent: { version: 'v2' } }, fn)`.
{{% /tab %}}
{{% tab "Java" %}}
Nécessite `dd-trace-java` v1.66.0+.

```java
LLMObsSpan agentSpan = LLMObs.startAgentSpan("travel_planner", null, null, "v2");
```

La version ne se propage que lorsqu'elle est transmise à `startAgentSpan`. Définir le tag `agent_version` par la suite avec `setTag` ne tague que ce span.
{{% /tab %}}
{{< /tabs >}}

### Manifeste de l'agent {#agent-manifest}

Le manifeste de l'agent décrit la configuration d'un agent. Agent Tracking l'utilise pour montrer ce qui a changé entre les versions.

#### Automatique {#automatic}

Le SDK Python signale automatiquement un manifeste pour les agents créés avec des frameworks pris en charge. Chaque intégration signale les champs de manifeste que son framework met à disposition, de sorte que les champs peuvent différer selon le framework. Les frameworks pris en charge incluent PydanticAI, OpenAI Agents SDK, CrewAI, LangGraph, Google ADK et Claude Agent SDK.

#### Manuel {#manual}

{{< tabs >}}
{{% tab "Python" %}}
Nécessite `ddtrace` v4.16.0+. Transmettez un dictionnaire `agent` à `LLMObs.annotate()` sur un span d'agent, ou à `LLMObs.annotation_context()` pour l'appliquer à chaque span d'agent dans un bloc :

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner") as span:
    LLMObs.annotate(
        span=span,
        agent={
            "version": "v2",
            "instructions": "You help users plan trips.",
            "model": "gpt-4o",
            "model_settings": {"temperature": 0.2},
            "tools": [
                {
                    "name": "search_flights",
                    "description": "Search for flights between two cities.",
                    "parameters": {"origin": {"type": "string", "required": True}},
                },
            ],
        },
    )
```
{{% /tab %}}
{{% tab "Node.js" %}}
Nécessite `dd-trace` v5.132.0+ ou v6.21.0+.

```javascript
llmobs.trace({ kind: 'agent', name: 'travel_planner' }, () => {
  llmobs.annotate({
    agent: {
      version: 'v2',
      instructions: 'You help users plan trips.',
      model: 'gpt-4o',
      modelSettings: { temperature: 0.2 },
      tools: [{ name: 'search_flights', description: 'Search for flights between two cities.' }]
    }
  })
})
```
{{% /tab %}}
{{% tab "Java" %}}
Nécessite `dd-trace-java` v1.67.0+.

```java
agentSpan.annotateAgentManifest(
    LLMObs.AgentManifest.builder()
        .instructions("You help users plan trips.")
        .model("gpt-4o")
        .tools(List.of(LLMObs.AgentTool.from("search_flights")))
        .build());
```
{{% /tab %}}
{{< /tabs >}}

Tous les champs du manifeste sont facultatifs. Les clés qui ne figurent pas dans le tableau suivant sont supprimées, et chaque annotation ultérieure met uniquement à jour les champs qu'elle définit.

| Champ | Description |
|-------|-------------|
| `name` | Le nom de l'agent. Par défaut, il s'agit du nom du span de l'agent. |
| `instructions` | Les instructions système avec lesquelles l'agent s'exécute. |
| `model` | Le modèle que l'agent est configuré pour appeler. |
| `model_settings` | Paramètres d'inférence tels que `temperature`, `max_tokens` et `top_p`. Les clés spécifiques au fournisseur sont supprimées. |
| `tools` | Les outils que l'agent peut appeler. Chaque outil nécessite un `name` et accepte un `description` et un `parameters` facultatifs. |

{{< img src="llm_observability/monitoring/agent-version-manifest.png" alt="Une seule version d'agent dans le panneau latéral de l'agent, affichant ses outils ainsi que des graphiques d'utilisation, de coût et de latence." style="width:100%;" >}}

## Utiliser Agent Tracking dans Agent Observability {#use-agent-tracking-in-agent-observability}

Affichez votre application dans Agent Observability et ouvrez le {{< ui >}}Overview{{< /ui >}}. La section {{< ui >}}Agents{{< /ui >}} contient :

- {{< ui >}}Agent Usage{{< /ui >}} : un graphique de série temporelle affichant les appels par agent au fil du temps
- {{< ui >}}Recent agents{{< /ui >}} : heure de dernière activité, nombre de versions, latence p95, jetons, coût estimé, nombre de spans et taux d'erreur de chaque agent
- {{< ui >}}Most Expensive Agents{{< /ui >}} : agents classés par coût estimé
- {{< ui >}}Highest Latency Agents{{< /ui >}} : agents classés par durée p95

Les jetons et le coût sont additionnés à partir des spans LLM et d'embedding attribués à chaque agent.

Cliquez sur un agent pour ouvrir un panneau latéral avec les métriques ventilées par version. Sélectionnez une version pour voir ses instructions et son manifeste.

{{< img src="llm_observability/monitoring/agent-version-details.png" alt="Panneau latéral de l'agent affichant l'utilisation par version et un tableau des versions avec les spans, les jetons, le coût, la latence et le taux d'erreur." style="width:100%;" >}}

Cliquez sur {{< ui >}}Compare{{< /ui >}} pour comparer deux versions côte à côte, y compris leurs instructions, outils et modèle.

{{< img src="llm_observability/monitoring/agent-version-compare.png" alt="Deux versions d'agent comparées côte à côte, avec une comparaison de leurs instructions et de leur utilisation par version." style="width:100%;" >}}

Cliquez sur {{< ui >}}View Spans{{< /ui >}} pour ouvrir [Trace Explorer][1] filtré sur cet agent ou cette version.

## Limitations d'Agent Tracking {#agent-tracking-limitations}

- **Agent le plus proche uniquement** : un span est attribué à son ancêtre agent le plus proche. Lorsqu'un agent en appelle un autre, les appels LLM effectués par l'agent interne ne sont comptabilisés que pour l'agent interne, et non pour l'agent externe.
- **Les agents sont identifiés par leur nom** : deux agents portant le même nom sont regroupés, et renommer un agent crée un nouvel historique.
- **La propagation de version s'effectue au sein d'un même processus** : `agent_version` ne se propage pas entre les services.
- **Comparaison de versions** : les différences portent sur les instructions, les outils et le modèle. Les autres champs du manifeste sont affichés mais ne sont pas comparés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces