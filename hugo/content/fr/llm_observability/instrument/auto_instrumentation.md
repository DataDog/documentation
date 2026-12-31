---
aliases:
- /fr/tracing/llm_observability/auto_instrumentation
- /fr/llm_observability/auto_instrumentation
- /fr/llm_observability/setup/auto_instrumentation
- /fr/llm_observability/sdk/auto_instrumentation
- /fr/llm_observability/instrumentation/auto_instrumentation/
- /fr/llm_observability/instrument/agentic/python/
- /fr/llm_observability/instrument/agentic/nodejs/
- /fr/llm_observability/instrument/agentic/java/
- /fr/llm_observability/instrumentation/agentic/python/
- /fr/llm_observability/instrumentation/agentic/nodejs/
- /fr/llm_observability/instrumentation/agentic/java/
description: Activez le traçage automatique pour les frameworks et bibliothèques LLM
  dans votre application Python ou Node.js à l'aide des intégrations Agent Observability.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: Documentation
  text: Référence du SDK Agent Observability.
- link: https://www.datadoghq.com/blog/llm-prompt-tracking
  tag: Blog
  text: Suivez, comparez et optimisez vos prompts LLM avec Datadog LLM Observability.
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: Blog
  text: Obtenir une visibilité de bout en bout sur les clients MCP avec Datadog LLM
    Observability
title: Instrumentation automatique d'Agent Observability
---
## Présentation {#overview}

Agent Observability peut automatiquement tracer et annoter les appels vers des frameworks et bibliothèques LLM pris en charge via diverses [intégrations LLM](#llm-integrations). Lorsque vous [exécutez votre application LLM avec l'Agent Observability SDK][2], ces intégrations LLM sont activées par défaut et fournissent des traces et une observabilité prêtes à l'emploi, sans que vous ayez à modifier votre code.

<div class="alert alert-info">L'instrumentation automatique fonctionne pour les appels vers des <a href="#supported-frameworks-and-libraries">frameworks et bibliothèques pris en charge</a>. Pour tracer d'autres appels (par exemple : appels API, requêtes de base de données, fonctions internes), consultez la <a href="/llm_observability/instrument/sdk">référence de l'Agent Observability SDK</a> pour savoir comment ajouter une instrumentation manuelle.</div>


## Configurer l'instrumentation automatique {#set-up-automatic-instrumentation}

Configurez les [variables d'environnement d'instrumentation][20] avant d'initialiser le SDK. Suivez ensuite la configuration pour votre langage.

{{< agent-only >}}
Appliquez les directives de la [présentation de l'instrumentation](/llm_observability/instrument.md) tout au long de la configuration. Inspectez la version du SDK installée et réutilisez-la si elle prend en charge l'instrumentation requise. Si une mise à jour est nécessaire, expliquez pourquoi et demandez l'autorisation avant de modifier la dépendance. Ne retardez pas l'instrumentation pour une mise à jour requise uniquement par la fonctionnalité facultative Prompt Management. Utilisez le gestionnaire de paquets existant du projet, tel qu'identifié par ses fichiers de verrouillage.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

1. Installez `ddtrace` avec le gestionnaire de paquets de l'application s'il n'est pas installé :

   ```bash
   pip install ddtrace
   # Or, for Poetry:
   poetry add ddtrace
   # Or, for uv:
   uv add ddtrace
   ```

2. Chargez la configuration de l'application, puis importez `ddtrace.auto` avant les autres importations de l'application. Pour une application qui utilise `python-dotenv` :

   ```python
   from dotenv import load_dotenv

   load_dotenv()

   import ddtrace.auto

   # Import and run the application after SDK initialization.
   ```

Si la configuration est disponible avant le démarrage du processus, vous pouvez utiliser la [configuration de ligne de commande du SDK][1] à la place. Ne combinez pas le chargement de configuration au niveau de l'application avec `ddtrace-run`.

{{< agent-only >}}
Utilisez le mécanisme de chargement de configuration existant ; l'exemple ne nécessite pas l'ajout de `python-dotenv`. Gardez `ddtrace.auto` comme premier import après tout import d'environnement ou de chargement de configuration. N'ajoutez pas de commentaires superflus au code de l'application.
{{< /agent-only >}}

[1]: /fr/llm_observability/instrument/sdk/?tab=python#command-line-setup
{{% /tab %}}
{{% tab "Node.js" %}}

Le SDK Datadog Node.js nécessite Node.js 22 ou version ultérieure pour `dd-trace` 6.x, ou Node.js 18 ou version ultérieure pour `dd-trace` 5.x. Consultez les [exigences de compatibilité Node.js][3]. Pour les versions de Node.js antérieures à 20.6, suivez la [configuration de la ligne de commande du SDK][2] au lieu de la configuration du chargeur ci-dessous. Pour les applications Next.js, suivez le [guide d'instrumentation Next.js][1] au lieu des étapes ci-dessous.

1. Installez `dd-trace` avec le gestionnaire de paquets de l'application s'il n'est pas installé :

   ```bash
   npm install dd-trace
   # Or, for pnpm:
   pnpm add dd-trace
   # Or, for Yarn:
   yarn add dd-trace
   ```

   Pour Node.js 18 ou 20, installez plutôt `dd-trace@5`.

2. Configurez les hooks du chargeur avant le démarrage du processus Node.js. Les hooks instrumentent les frameworks pris en charge qui utilisent des imports ESM et TypeScript. Par exemple, définissez `NODE_OPTIONS` dans la commande de démarrage `package.json` existante :

   ```json
   {
     "scripts": {
       "start": "NODE_OPTIONS=\"--import dd-trace/register.js\" node app.js"
     }
   }
   ```

   Vous pouvez également définir l'option dans un `Dockerfile` ou un script de démarrage existant. Conservez toutes les autres valeurs `NODE_OPTIONS` requises.

3. Chargez la configuration, puis importez `dd-trace/init` avant les autres imports de l'application. Pour une application qui utilise `dotenv` :

   ```typescript
   import 'dotenv/config';
   import 'dd-trace/init';

   // Import and run the application after SDK initialization.
   ```

Pour une initialisation entièrement au démarrage du processus, consultez la [configuration de la ligne de commande du SDK][2]. Utilisez une seule méthode d'initialisation.

{{< agent-only >}}
N'appliquez pas ces instructions à d'autres environnements d'exécution JavaScript. Pour Next.js, suivez plutôt le [guide Next.js](/llm_observability/guide/nextjs_guide.md).

Lorsque vous utilisez la méthode décrite ci-dessus, qui combine des hooks de chargement et un import dans le point d'entrée, définissez `NODE_OPTIONS="--import dd-trace/register.js"` avant le démarrage du processus Node.js. Le définir après le chargement ne fonctionne pas. Utilisez l'infrastructure de démarrage existante. Chargez la configuration de l'application avant `dd-trace/init` et conservez cet import avant les autres imports de l'application. N'introduisez pas de chargeur de configuration uniquement pour reproduire l'exemple et n'ajoutez pas de commentaires superflus.
{{< /agent-only >}}

[1]: /fr/llm_observability/guide/nextjs_guide/
[2]: /fr/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
[3]: /fr/tracing/trace_collection/compatibility/nodejs/
{{% /tab %}}
{{% tab "Java" %}}

1. Téléchargez le fichier `dd-java-agent` JAR depuis les [versions de l'agent Java Datadog][1].
2. Attachez l'agent avant le démarrage de l'application en transmettant un argument JVM :

   ```bash
   java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
   ```

   Pour un script de démarrage existant ou `Dockerfile`, vous pouvez définir `JAVA_TOOL_OPTIONS` à la place. Par exemple, dans un shell :

   ```bash
   export JAVA_TOOL_OPTIONS="-javaagent:/path/to/dd-java-agent.jar"
   ```

   Conservez toutes les autres options JVM requises.

L'agent instrumente les fournisseurs et frameworks LLM pris en charge au démarrage sans modification de code supplémentaire.

[1]: https://github.com/DataDog/dd-trace-java/releases
{{% /tab %}}
{{< /tabs >}}

Après la configuration, [instrumentez les prompts][21] et exécutez l'application pour afficher les traces.

[20]: /fr/llm_observability/instrument/#configure-environment-variables
[21]: /fr/llm_observability/instrument/#instrument-prompts

## Frameworks et bibliothèques pris en charge {#supported-frameworks-and-libraries}
{{< tabs >}}
{{% tab "Python" %}}
| Framework                                       | Versions prises en charge | Version du traceur |
|-------------------------------------------------|--------------------|----------------|
| [Amazon Bedrock](#amazon-bedrock)               | >= 1.31.57         | >= 2.9.0       |
| [Amazon Bedrock Agents](#amazon-bedrock-agents) | >= 1.38.26         | >= 3.10.0      |
| [Anthropic](#anthropic)                         | >= 0.28.0          | >= 2.10.0      |
| [Claude Agent SDK](#claude-agent-sdk)           | >= 0.0.23          | >= 4.5.0       |
| [CrewAI](#crewai)                               | >= 0.105.0         | >= 3.5.0       |
| [Google ADK](#google-adk)                       | >= 1.0.0           | >= 3.15.0      |
| [Google GenAI](#google-genai)                   | >= 1.21.1          | >= 3.11.0      |
| [LangChain](#langchain)                         | >= 0.1.0           | >= 2.9.0       |
| [LangGraph](#langgraph)                         | >= 0.2.23          | >= 3.10.1      |
| [LiteLLM](#litellm)                             | >= 1.65.4          | >= 3.9.0       |
| [MCP](#mcp)                                     | >= 1.10.0          | >= 3.11.0      |
| [MistralAI](#mistralai)                         | >= 2.0.0           | >= 4.12.0      |
| [OpenAI](#openai), [Azure OpenAI](#openai)      | >= 1.0.0           | >= 2.9.0       |
| [OpenAI Agents](#openai-agents)                 | >= 0.0.2           | >= 3.5.0       |
| [Pydantic AI](#pydantic-ai)                     | >= 0.3.0           | >= 3.11.0      |
| [Strands Agents](#strands-agents) (via OpenTelemetry) | >= 1.11.0     | Toutes         |
| [Vertex AI](#vertex-ai)                         | >= 1.71.1          | >= 2.18.0      |
| [vLLM](#vllm)                                   | >= 0.10.2          | >= 4.2.0       |


{{% /tab %}}
{{% tab "Node.js" %}}
| Framework                                  | Versions prises en charge | Version du traceur                              |
|--------------------------------------------|--------------------|---------------------------------------------|
| [Amazon Bedrock](#amazon-bedrock)          | >= 3.422.0         | >= 5.35.0 (CJS), >=5.35.0 (ESM)             |
| [Anthropic](#anthropic)                    | >= 0.14.0          | >= 5.71.0 (CJS), >=5.71.0 (ESM)             |
| [Claude Agent SDK](#claude-agent-sdk)      | >= 0.2.113         | >= 5.112.0 (v5), >= 6.1.0 (v6)             |
| [LangChain](#langchain)                    | >= 0.1.0           | >= 5.32.0 (CJS), >=5.38.0 (ESM)             |
| [LangGraph](#langgraph)                    | >= 1.1.2           | >= 5.91.0 (CJS), >= 5.91.0 (ESM)           |
| [MCP](#mcp)                                | >= 1.27.1          | >= 5.99.0 (CJS), >=5.99.0 (ESM)             |
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 4.49.0, >= 5.25.0 (CJS), >= 5.38.0 (ESM) |
| [OpenAI Agents](#openai-agents)            | >= 0.7.0           | >= 5.118.0 (v5), >= 6.7.0 (v6)             |
| [Vercel AI SDK](#vercel-ai-sdk)            | >=4.0.0            | >= 5.63.0 (CJS), >=5.63.0 (ESM)             |
| [VertexAI](#vertex-ai)                     | >= 1.0.0           | >= 5.44.0 (CJS), >=5.44.0 (ESM)             |
| [Google GenAI](#google-genai)              | >= 1.19.0          | >= 5.81.0 (CJS), >=5.81.0 (ESM)             |

{{% collapse-content title="Prise en charge des modules ECMAScript (ESM)" level="h4" expanded=false id="esm-support" %}}
L'instrumentation automatique pour les projets ESM est prise en charge à partir de `dd-trace@>=5.38.0`. Pour activer l'instrumentation automatique dans vos projets ESM, utilisez la [configuration en ligne de commande][1] et l'option Node.js suivante lors de l'exécution de votre application :

```bash
--import dd-trace/initialize.mjs
```

Par exemple :

```bash
node --import dd-trace/initialize.mjs app.js
# or
NODE_OPTIONS="--import dd-trace/initialize.mjs" node app.js
```

[1]: /fr/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
{{% /collapse-content %}}

{{% collapse-content title="Prise en charge des applications packagées (esbuild, Webpack)" level="h4" expanded=false id="bundling-support" %}}
Pour utiliser les intégrations Agent Observability dans des applications packagées (esbuild, Webpack), vous devez exclure les modules de ces intégrations du packaging.

##### esbuild {#esbuild}
Si vous utilisez esbuild, consultez [Création de bundles avec le traceur Node.js](/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/#bundling).

##### Webpack {#webpack}
Pour Webpack, spécifiez l'intégration correspondante dans la section `externals` de la configuration webpack :

```javascript
// webpack.config.js
module.exports = {
  resolve: {
    fallback: {
      graphql: false,
    }
  },
  externals: {
    openai: 'openai'
  }
}
```
{{% /collapse-content %}}

{{% collapse-content title="Prise en charge de Next.js" level="h4" expanded=false id="nextjs-support" %}}
Consultez [Instrumenter une application Next.js pour Agent Observability][1] pour configurer correctement Agent Observability dans votre application Next.js.

[1]: /fr/llm_observability/guide/nextjs_guide
{{% /collapse-content %}}

{{% /tab %}}
{{% tab "Java" %}}
| Framework                                  | Versions prises en charge | Version du traceur |
|--------------------------------------------|--------------------|----------------|
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 1.59.0      |

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">Agent Observability prend également en charge tout framework qui émet nativement des spans conformes à la <a href="https://opentelemetry.io/docs/specs/semconv/gen-ai/">convention sémantique OpenTelemetry GenAI v1.37+</a>, sans nécessiter le SDK Datadog. Consultez <a href="/llm_observability/instrument/otel_instrumentation">l'instrumentation OpenTelemetry</a> pour les détails de configuration et les <a href="/llm_observability/instrument/otel_instrumentation#tested-frameworks-and-libraries">frameworks testés</a>.</div>

## Intégrations LLM {#llm-integrations}

Les intégrations LLM de Datadog capturent la latence, les erreurs, les paramètres d'entrée, les messages d'entrée et de sortie, ainsi que l'utilisation des jetons (lorsqu'elle est disponible) pour les appels tracés.

{{% collapse-content title="Amazon Bedrock" level="h3" expanded=false id="amazon-bedrock" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration Amazon Bedrock][1] fournit une instrumentation automatique pour les appels aux modèles de chat du SDK Python Amazon Bedrock Runtime (en utilisant [Boto3][2]/[Botocore][3]).

**Nom du package :** `boto3`\
**Nom de l'intégration :** `botocore`

### Méthodes tracées {#traced-methods}

L'intégration Amazon Bedrock instrumente les méthodes suivantes :

- [Messages de chat][4] :
  - `InvokeModel`
- [Messages de chat en streaming][5] :
  -  `InvokeModelWithResponseStream`
- [Messages de chat][6] :
  - `Converse` (nécessite `ddtrace>=3.4.0`)
- [Messages de chat en streaming][7] :
  - `ConverseStream` (nécessite `ddtrace>=3.5.0`)

<div class="alert alert-info">L'intégration Amazon Bedrock ne prend pas en charge le traçage des appels d'embedding.</div>

[1]: /fr/integrations/amazon-bedrock
[2]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[5]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModelWithResponseStream.html
[6]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
[7]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html
{{% /tab %}}

{{% tab "Node.js" %}}
L'[intégration Amazon Bedrock][1] fournit un traçage automatique pour les appels aux modèles de chat du SDK Node.js Amazon Bedrock Runtime (en utilisant [BedrockRuntimeClient][2]).

**Nom du package :** `@aws-sdk/client-bedrock-runtime`\
**Nom de l'intégration :** `aws-sdk`

### Méthodes tracées {#traced-methods-1}

L'intégration Amazon Bedrock instrumente les méthodes suivantes :

- [Messages de chat][3] :
  - `InvokeModel`
  - `InvokeModelWithResponseStream`
- [Conversations][4] (nécessite `dd-trace>=5.106.0`) :
  - `Converse`
  - `ConverseStream`

[1]: /fr/integrations/amazon-bedrock
[2]: https://www.npmjs.com/package/@aws-sdk/client-bedrock-runtime
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Amazon Bedrock Agents" level="h3" expanded=false id="amazon-bedrock-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration Amazon Bedrock Agents fournit un traçage automatique pour les appels d'invocation d'agent du SDK Python Amazon Bedrock Agents Runtime (en utilisant [Boto3][1]/[Botocore][2]).

**Nom du package :** `boto3`\
**Nom de l'intégration :** `botocore`

### Méthodes tracées {#traced-methods-2}

L'intégration Amazon Bedrock Agents instrumente les méthodes suivantes :

- [Invoke Agent][3] :
  - `InvokeAgent` (nécessite ddtrace>=3.10.0)

<div class="alert alert-info">Par défaut, l'intégration Amazon Bedrock Agents ne trace que l'ensemble <code>InvokeAgent</code> méthode. Pour activer
le traçage des étapes intra-agent, vous devez définir <code>enableTrace=True</code> dans les <code>InvokeAgent</code> paramètres de la requête.</div>

[1]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[2]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_InvokeAgent.html
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Anthropic" level="h3" expanded=false id="anthropic" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration Anthropic][1] fournit un traçage automatique pour les appels de messages de chat du [SDK Python Anthropic][2].

**Nom du package :** `anthropic`\
**Nom de l'intégration :** `anthropic`

### Méthodes tracées {#traced-methods-3}

L'intégration Anthropic instrumente les méthodes suivantes :

- [Messages de chat][3] (y compris les appels en flux) :
  - `Anthropic().messages.create()`, `AsyncAnthropic().messages.create()`
- [Messages de chat en flux][4] :
  - `Anthropic().messages.stream()`, `AsyncAnthropic().messages.stream()`

[1]: /fr/integrations/anthropic
[2]: https://docs.anthropic.com/en/api/client-sdks#python
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}

{{% tab "Node.js" %}}
L'[intégration Anthropic][1] fournit un traçage automatique pour les appels de messages de chat du [SDK Node.js d'Anthropic][2].

**Nom du package :** `@anthropic-ai/sdk`\
**Nom de l'intégration :** `anthropic`

### Méthodes tracées {#traced-methods-4}

L'intégration Anthropic instrumente les méthodes suivantes :

- [Messages de chat][3] (y compris les appels en flux) :
  - `anthropic.messages.create()`
- [Messages de chat en flux][4] :
  - `anthropic.messages.stream()`

[1]: /fr/integrations/anthropic
[2]: https://docs.claude.com/en/api/client-sdks#typescript
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Claude Agent SDK" level="h3" expanded=false id="claude-agent-sdk" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration Claude Agent SDK fournit un traçage automatique pour les requêtes d'agent effectuées via le [Claude Agent SDK for Python][1].

**Nom du package :** `claude-agent-sdk`\
**Nom de l'intégration :** `claude_agent_sdk`

### Méthodes tracées {#traced-methods-5}

L'intégration Claude Agent SDK instrumente les méthodes suivantes :

- [Requêtes ponctuelles][2] :
  - `claude_agent_sdk.query()`
- [Requêtes client interactives][3] :
  - `ClaudeSDKClient.query()` (terminé par `ClaudeSDKClient.receive_messages()`)

[1]: https://github.com/anthropics/claude-agent-sdk-python
[2]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#basic-usage
[3]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#with-claudesdkclient-continuous-conversation
{{% /tab %}}

{{% tab "Node.js" %}}
L'intégration Claude Agent SDK trace automatiquement les requêtes d'agent effectuées via le [Claude Agent SDK for TypeScript][1].

**Nom du package :** `@anthropic-ai/claude-agent-sdk`\
**Nom de l'intégration :** `claude-agent-sdk`

### Méthodes tracées {#traced-methods-6}

L'intégration instrumente `query()` et enregistre les exécutions d'agent, les étapes d'agent, les appels LLM, les appels d'outils et l'activité des sous-agents.

Le SDK est un module ES. Suivez les [instructions de configuration ESM](#esm-support) pour activer l'instrumentation automatique.

[1]: https://code.claude.com/docs/en/agent-sdk/typescript
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="CrewAI" level="h3" expanded=false id="crewai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration CrewAI][1] trace automatiquement l'exécution des lancements de Crew, y compris les invocations de tâches/agents/outils, effectuées via le [SDK Python de CrewAI][2].

**Nom du package :** `crewai`\
**Nom de l'intégration :** `crewai`

### Méthodes tracées {#traced-methods-7}

L'intégration CrewAI instrumente les méthodes suivantes :

- [Lancement de Crew][3] :
  - `crew.kickoff()`
  - `crew.kickoff_async()`
  - `crew.kickoff_for_each()`
  - `crew.kickoff_for_each_async()`

- [Exécution de tâche][4] :
  - `task.execute_sync()`
  - `task.execute_async()`

- [Exécution d'agent][5] :
  - `agent.execute_task()`

- [Appel d'outil][6] :
  - `tool.invoke()`

[1]: /fr/integrations/crewai
[2]: https://docs.crewai.com/introduction
[3]: https://docs.crewai.com/concepts/crews#kicking-off-a-crew
[4]: https://docs.crewai.com/concepts/tasks
[5]: https://docs.crewai.com/concepts/agents
[6]: https://docs.crewai.com/concepts/tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google ADK" level="h3" expanded=false id="google-adk" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration Google ADK fournit un traçage automatique pour les exécutions d'agents, les appels d'outils et les exécutions de code effectués via le [SDK Python ADK de Google][1].

**Nom du package :** `google-adk`\
**Nom de l'intégration :** `google_adk`

### Méthodes tracées {#traced-methods-8}

L'intégration Google ADK instrumente les méthodes suivantes :

- [Exécutions d'agents][2]
- [Appels d'outils][3]
- [Exécutions de code][4]

Les méthodes `run_live` et `run_async` sont toutes deux prises en charge.

[1]: https://google.github.io/adk-docs/#python
[2]: https://google.github.io/adk-docs/agents/
[3]: https://google.github.io/adk-docs/tools
[4]: https://google.github.io/adk-docs/agents/llm-agents/#code-execution
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google GenAI" level="h3" expanded=false id="google-genai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration Google GenAI trace automatiquement les méthodes dans le [Google GenAI Python SDK][1].

**Nom du package :** `google-genai`\
**Nom de l'intégration :** `google_genai`

**Remarque :** Le [Google GenAI Python SDK][1] succède au Google GenerativeAI SDK et expose à la fois l'API Gemini Developer et Vertex.

### Méthodes tracées {#traced-methods-9}

L'intégration Google GenAI instrumente les méthodes suivantes :

- [Génération de contenu][2] (y compris les appels en flux) :
  - `models.generate_content()` (Capture également `chat.send_message()`)
  - `aio.models.generate_content()` (Capture également `aio.chat.send_message()`)
- [Vectorisation de contenu][3]
  -`models.embed_content()`
  -`aio.models.embed_content()`

[1]: https://ai.google.dev/gemini-api/docs
[2]: https://ai.google.dev/api/generate-content#method:-models.generatecontent
[3]: https://ai.google.dev/api/embeddings#method:-models.embedcontent
{{% /tab %}}
{{% tab "Node.js" %}}
L'intégration Google GenAI trace automatiquement les méthodes dans le [Google GenAI Node.js SDK][1] en instrumentant le [package `@google/genai`][4].

**Remarque :** Le [Google GenAI Node.js SDK][1] succède au [Google GenerativeAI SDK][6] et expose à la fois l'API Gemini Developer et Vertex.

**Nom du package :** `@google/genai`\
**Nom de l'intégration :** `google-genai`

### Méthodes tracées {#traced-methods-10}

L'intégration Google GenAI instrumente les méthodes suivantes :

- [Génération de contenu][2] (y compris les [appels en flux][5])
- [Vectorisation de contenu][3]

[1]: https://ai.google.dev/gemini-api/docs#javascript
[2]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt-JAVASCRIPT
[3]: https://ai.google.dev/api/embeddings#embed_content-JAVASCRIPT
[4]: https://www.npmjs.com/package/@google/genai
[5]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt_streaming-JAVASCRIPT
[6]: https://www.npmjs.com/package/@google/generative-ai
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangChain" level="h3" expanded=false id="langchain" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration LangChain][1] fournit un traçage automatique des appels aux LLM, aux modèles de chat et aux chaînes du [SDK Python de LangChain][2].

**Nom du package :** `langchain`, `langchain_openai`, `langchain_anthropic` et [autres packages partenaires langchain][10]\
**Nom de l'intégration :** `langchain`

### Méthodes tracées {#traced-methods-11}

L'intégration LangChain instrumente les méthodes suivantes :

- [LLMs][3] :
  - `llm.invoke()`, `llm.ainvoke()`
  - `llm.stream()`, `llm.astream()`
- [Modèles de chat][4]
  - `chat_model.invoke()`, `chat_model.ainvoke()`
  - `chat_model.stream()`, `chat_model.astream()`
- [Chaînes/LCEL][5]
  - `chain.invoke()`, `chain.ainvoke()`
  - `chain.batch()`, `chain.abatch()`
  - `chain.stream()`, `chain.astream()`
- [Embeddings][6]
  - OpenAI : `OpenAIEmbeddings.embed_documents()`, `OpenAIEmbeddings.embed_query()`
- [Outils][7]
  - `BaseTool.invoke()`, `BaseTool.ainvoke()`
- [Recherche][8]
  - `langchain_community.<vectorstore>.similarity_search()`
  - `langchain_pinecone.similarity_search()`
- [Création de modèles de prompts][9]
  - `BasePromptTemplate.invoke()`, `BasePromptTemplate.ainvoke()`

  <div class="alert alert-info">Pour de meilleurs résultats, assignez les modèles à des variables portant des noms explicites. L'instrumentation automatique utilise ces noms pour identifier les prompts.</div>

  ```python
  # "translation_template" will be used to identify the template in Datadog
  translation_template = PromptTemplate.from_template("Translate {text} to {language}")
  chain = translation_template | llm
  ```
[1]: /fr/integrations/langchain/
[2]: https://python.langchain.com/docs/introduction/
[3]: https://python.langchain.com/v0.2/docs/concepts/#llms
[4]: https://python.langchain.com/docs/concepts/chat_models/
[5]: https://python.langchain.com/docs/concepts/runnables/
[6]: https://python.langchain.com/docs/concepts/embedding_models/
[7]: https://python.langchain.com/docs/concepts/tools/
[8]: https://python.langchain.com/docs/concepts/retrieval/
[9]: https://docs.langchain.com/langsmith/manage-prompts-programmatically#pull-a-prompt
[10]: https://docs.langchain.com/oss/python/integrations/providers/all_providers
{{% /tab %}}

{{% tab "Node.js" %}}
L'[intégration LangChain][1] fournit un traçage automatique des appels aux LLM, aux modèles de chat, aux chaînes, aux embeddings, aux outils et aux stockages vectoriels du [SDK Node.js de LangChain][2].

**Nom du package :** `langchain`, `@langchain/openai`, `@langchain/anthropic` et [autres packages partenaires de LangChain][7]\
**Nom de l'intégration :** `langchain`

### Méthodes tracées {#traced-methods-12}

L'intégration LangChain instrumente les méthodes suivantes :

- [LLMs][3] :
  - `llm.invoke()`
- [Modèles de chat][4]
  - `chat_model.invoke()`
- [Chaînes][5]
  - `chain.invoke()`
  - `chain.batch()`
- [Embeddings][6]
  - `embeddings.embedQuery()`
  - `embeddings.embedDocuments()`
- Outils (nécessitent `dd-trace>=5.59.0`) :
  - `tool.invoke()`
- Bases de données vectorielles (nécessitent `dd-trace>=5.59.0`) :
  - `vectorStore.similaritySearch()`
  - `vectorStore.similaritySearchWithScore()`

[1]: /fr/integrations/langchain/
[2]: https://js.langchain.com/docs/introduction/
[3]: https://js.langchain.com/docs/integrations/llms/
[4]: https://js.langchain.com/docs/concepts/chat_models
[5]: https://js.langchain.com/docs/how_to/sequence/
[6]: https://js.langchain.com/docs/integrations/text_embedding/
[7]: https://docs.langchain.com/oss/javascript/integrations/providers/all_providers
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangGraph" level="h3" expanded=false id="langgraph" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration LangGraph trace automatiquement les invocations `Pregel/CompiledGraph` et `RunnableSeq (node)` effectuées via le [SDK Python de LangGraph][1].

**Nom du package :** `langgraph`\
**Nom de l'intégration :** `langgraph`

### Méthodes tracées {#traced-methods-13}

L'intégration LangGraph instrumente les versions synchrones et asynchrones des méthodes suivantes :

- [CompiledGraph.invoke(), Pregel.invoke(), CompiledGraph.stream(), Pregel.stream()][2]
- [RunnableSeq.invoke()][3]

[1]: https://langchain-ai.github.io/langgraph/concepts/sdk/
[2]: https://blog.langchain.dev/langgraph/#compile
[3]: https://blog.langchain.dev/langgraph/#nodes
{{% /tab %}}

{{% tab "Node.js" %}}
L'intégration LangGraph trace automatiquement l'exécution du graphe via le [SDK JavaScript de LangGraph][1].

**Nom du package :** `@langchain/langgraph`\
**Nom de l'intégration :** `langgraph`

### Méthodes tracées {#traced-methods-14}

L'intégration instrumente `Pregel.stream()`, qui capture également les appels de graphes compilés :

- `graph.invoke()`
- `graph.stream()`

L'intégration crée un span de workflow pour le graphe. L'[intégration LangChain](#langchain) enregistre des spans de workflow enfants pour les nœuds du graphe.

[1]: https://docs.langchain.com/oss/javascript/langgraph/overview
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LiteLLM" level="h3" expanded=false id="litellm" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration LiteLLM][1] fournit un traçage automatique pour le [SDK Python de LiteLLM][2] et les [méthodes de routage du serveur proxy][3].

**Nom du package :** `litellm`\
**Nom de l'intégration :** `litellm`

### Méthodes tracées {#traced-methods-15}

L'intégration LiteLLM instrumente les méthodes suivantes :

- [Chat Completions][4] (y compris les appels en flux) :
  - `litellm.completion`
  - `litellm.acompletion`
- [Completions][5] (y compris les appels en flux) :
  - `litellm.text_completion`
  - `litellm.atext_completion`
- Router Chat Completions (y compris les appels en flux) :
  - `router.Router.completion`
  - `router.Router.acompletion`
- Router Completions (y compris les appels en flux) :
  - `router.Router.text_completion`
  - `router.Router.atext_completion`

[1]: /fr/integrations/litellm
[2]: https://docs.litellm.ai/docs/#litellm-python-sdk
[3]: https://docs.litellm.ai/docs/routing
[4]: https://docs.litellm.ai/docs/completion
[5]: https://docs.litellm.ai/docs/text_completion
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MCP" level="h3" expanded=false id="mcp" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration du Model Context Protocol (MCP) instrumente les appels d'outils client et serveur dans le SDK [MCP][1].

**Nom du package :** `mcp`\
**Nom de l'intégration :** `mcp`

### Méthodes tracées {#traced-methods-16}

L'intégration MCP instrumente à la fois les clients et les serveurs MCP.

#### Clients MCP {#mcp-clients}

L'instrumentation côté client MCP enregistre les appels d'outils client.

- [Appels d'outils client][2] :
  - `mcp.client.session.ClientSession.call_tool`

#### Serveurs MCP {#mcp-servers}

L'intégration côté serveur MCP instrumente les méthodes MCP [`initialize`][3] et [`tools/call`][4]. Les appels [`tools/list`][5] sont interceptés en option lorsque la capture d'intention est activée.

Les balises suivantes sont enregistrées sur les spans serveur :
- `mcp_method` : La méthode MCP appelée.
- `mcp_session_id` : L'[identifiant de session][6] MCP, enregistré lorsqu'il est disponible dans la requête.
- `client_name` : Le nom du client tel que fourni à `initialize`.
- `client_version` : La version du client telle que fournie à `initialize`.

- Méthodes serveur instrumentées :
  - `mcp.server.shared.session.RequestResponder.__enter__`
  - `mcp.server.shared.session.RequestResponder.__exit__`
  - `mcp.server.shared.session.RequestResponder.respond`

[1]: https://modelcontextprotocol.io/docs/getting-started/intro
[2]: https://github.com/modelcontextprotocol/python-sdk?tab=readme-ov-file#writing-mcp-clients
[3]: https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization
[4]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#calling-tools
[5]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#listing-tools
[6]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
{{% /tab %}}

{{% tab "Node.js" %}}
L'intégration du Model Context Protocol (MCP) instrumente les appels d'outils client dans le [MCP JavaScript SDK][1].

**Nom du package :** `@modelcontextprotocol/sdk`\
**Nom de l'intégration :** `modelcontextprotocol-sdk`

### Méthodes tracées {#traced-methods-17}

L'intégration MCP instrumente les méthodes suivantes :

- [Appels d'outils client][2] :
  - `Client.callTool()`
  - `Client.listTools()`

[1]: https://github.com/modelcontextprotocol/typescript-sdk
[2]: https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/client.md#tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MistralAI" level="h3" expanded=false id="mistralai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration MistralAI fournit un traçage automatique pour les appels de complétion de chat et d'embeddings du [SDK Python de MistralAI][1].

**Nom du package :** `mistralai`\
**Nom de l'intégration :** `mistralai`

### Méthodes tracées {#traced-methods-18}

L'intégration MistralAI instrumente les méthodes suivantes :

- [Chat completions][2] :
  - `Chat.complete()`, `Chat.complete_async()`
- [Complétions de chat en flux][2] :
  - `Chat.stream()`, `Chat.stream_async()`
- [Embeddings][3] :
  - `Embeddings.create()`, `Embeddings.create_async()`

[1]: https://docs.mistral.ai/getting-started/clients
[2]: https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post
[3]: https://docs.mistral.ai/api/#tag/embeddings/operation/embeddings_v1_embeddings_post
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI, Azure OpenAI" level="h3" expanded=false id="openai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'[intégration OpenAI][1] fournit un traçage automatique pour les points de terminaison de complétion et de complétion de chat du [SDK Python d'OpenAI][2] vers OpenAI et Azure OpenAI.

**Nom du package :** `openai`\
**Nom de l'intégration :** `openai`

### Méthodes tracées {#traced-methods-19}

L'intégration OpenAI instrumente les méthodes suivantes, y compris les appels en flux :

- [Complétions][3] :
   - `OpenAI().completions.create()`, `AzureOpenAI().completions.create()`
   - `AsyncOpenAI().completions.create()`, `AsyncAzureOpenAI().completions.create()`
- [Complétions de chat][4] :
   - `OpenAI().chat.completions.create()`, `AzureOpenAI().chat.completions.create()`
   - `AsyncOpenAI().chat.completions.create()`, `AsyncAzureOpenAI().chat.completions.create()`
- [Réponses][5] :
   - `OpenAI().responses.create()`
   - `AsyncOpenAI().responses.create()`
   - `OpenAI().responses.parse()` (à partir de `ddtrace==3.17.0`)
   - `AsyncOpenAI().responses.parse()` (au `ddtrace==3.17.0`)
-  [Appels effectués vers DeepSeek via le SDK Python OpenAI][6] (au `ddtrace==3.1.0`)

[1]: /fr/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/responses
[6]: https://api-docs.deepseek.com/

{{% /tab %}}

{{% tab "Node.js" %}}
L'[intégration OpenAI][1] fournit un traçage automatique pour les points de terminaison completion, chat completion, embeddings et Responses du [SDK Node.js d'OpenAI][2] vers OpenAI et [Azure OpenAI][3].

**Nom du package :** `openai`\
**Nom de l'intégration :** `openai`

### Méthodes tracées {#traced-methods-20}

L'intégration OpenAI instrumente les méthodes suivantes, y compris les appels en flux :

- [Completions][4] :
  - `openai.completions.create()` et `azureopenai.completions.create()`
- [Chat completions][5] :
  - `openai.chat.completions.create()` et `azureopenai.chat.completions.create()`
- [Embeddings][6] :
  - `openai.embeddings.create()` et `azureopenai.embeddings.create()`
- [Appels effectués vers DeepSeek via le SDK Node.js d'OpenAI][7] (au `dd-trace@5.42.0`)
- [Responses][8]
  - `openai.responses.create()` (au `dd-trace@5.76.0`)

L'intégration trace également les appels `openai.decisions.create()`. Le traçage des décisions nécessite `openai>=7.30.0`, ainsi que `dd-trace>=5.133.0` sur la v5 ou `>=6.22.0` sur la v6.

[1]: /fr/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://www.npmjs.com/package/openai#microsoft-azure-openai
[4]: https://platform.openai.com/docs/api-reference/completions
[5]: https://platform.openai.com/docs/api-reference/chat
[6]: https://platform.openai.com/docs/api-reference/embeddings
[7]: https://api-docs.deepseek.com/
[8]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}

{{% tab "Java" %}}
L'[intégration OpenAI][1] fournit un traçage automatique pour les points de terminaison completion, chat completion, embeddings et responses du [SDK Java d'OpenAI][2] vers OpenAI et Azure OpenAI.

### Méthodes tracées {#traced-methods-21}

L'intégration OpenAI instrumente les méthodes suivantes sur `OpenAIClient`, y compris les appels en flux :

- [Completions][3] :
  - `openAiClient.completions().create()`
  - `openAiClient.completions().createStreaming()`
  - `openAiClient.async().completions().create()`
  - `openAiClient.async().completions().createStreaming()`
- [Chat completions][4] :
  - `openAiClient.chat().completions().create()`
  - `openAiClient.chat().completions().createStreaming()`
  - `openAiClient.async().chat().completions().create()`
  - `openAiClient.async().chat().completions().createStreaming()`
- [Embeddings][5] :
  - `openAiClient.embeddings().create()`
  - `openAiClient.async().embeddings().create()`
- [Responses][6] :
  - `openAiClient.responses().create()`
  - `openAiClient.responses().createStreaming()`
  - `openAiClient.async().responses().create()`
  - `openAiClient.async().responses().createStreaming()`

Le fournisseur (OpenAI ou Azure OpenAI) est automatiquement détecté en fonction de la `baseUrl` configurée dans `ClientOptions`. Toutes les méthodes prennent en charge les variantes bloquantes et asynchrones (basées sur CompletableFuture).

[1]: /fr/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/embeddings
[6]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI Agents" level="h3" expanded=false id="openai-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration OpenAI Agents convertit le [traçage intégré][1] du [OpenAI Agents SDK][2] au format
Agent Observability et l'envoie au produit Agent Observability en ajoutant un processeur de traces Datadog.

**Nom du package :** `openai-agents`\
**Nom de l'intégration :** `openai_agents`

Les opérations suivantes sont prises en charge :
- [`traces`][3]
- [`agent`][4]
- [`generation`][5] en utilisant l'intégration [OpenAI](#openai) de Datadog
- [`response`][6]
- [`guardrail`][7]
- [`handoff`][8]
- [`function`][9]
- [`custom`][10]

[1]: https://openai.github.io/openai-agents-python/tracing/
[2]: https://openai.github.io/openai-agents-python/
[3]: https://openai.github.io/openai-agents-python/ref/tracing/traces/
[4]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.agent_span
[5]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.generation_span
[6]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.response_span
[7]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.guardrail_span
[8]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.handoff_span
[9]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.function_span
[10]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.custom_span
{{% /tab %}}

{{% tab "Node.js" %}}
L'intégration OpenAI Agents ajoute un processeur de traces Datadog au [OpenAI Agents SDK pour JavaScript][1]. Elle convertit les traces et les spans intégrés du SDK en traces Agent Observability.

**Nom du package :** `@openai/agents`\
**Nom de l'intégration :** `openai-agents`

L'intégration prend en charge les opérations suivantes, y compris les exécutions d'agent en flux :

- Traces (workflows)
- Exécutions d'agent
- Générations et réponses LLM
- Garde-fous
- Transferts
- Outils de fonction
- Spans personnalisés :

Maintenez le [traçage intégré][1] du SDK activé afin que le processeur de traces Datadog reçoive ces opérations.

[1]: https://openai.github.io/openai-agents-js/guides/tracing/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Pydantic AI" level="h3" expanded=false id="pydantic-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration Pydantic AI instrumente les invocations d'agent et les appels d'outils effectués à l'aide du framework d'agent [Pydantic AI][1].

**Nom du package :** `pydantic-ai`\
**Nom de l'intégration :** `pydantic_ai`

### Méthodes tracées {#traced-methods-22}

L'intégration Pydantic AI instrumente les méthodes suivantes :

- [Invocations d'agent][2] (y compris tous les outils ou ensembles d'outils associés à l'agent) :
  - `agent.Agent.iter` (trace également `agent.Agent.run` et `agent.Agent.run_sync`)
  - `agent.Agent.run_stream`

[1]: https://ai.pydantic.dev/
[2]: https://ai.pydantic.dev/agents/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Strands Agents" level="h3" expanded=false id="strands-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
À partir de [v1.11.0][1], [Strands Agents][2] émet nativement des spans conformes aux [conventions sémantiques OpenTelemetry GenAI v1.37][3], qu'Agent Observability ingère automatiquement sans nécessiter le SDK Datadog.

Pour les instructions de configuration et un exemple complet, consultez [Instrumentation OpenTelemetry — Utilisation de Strands Agents][4].

[1]: https://github.com/strands-agents/sdk-python/releases/tag/v1.11.0
[2]: https://strandsagents.com
[3]: https://opentelemetry.io/docs/specs/semconv/gen-ai/
[4]: /fr/llm_observability/instrument/otel_instrumentation#using-strands-agents
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vercel AI SDK" level="h3" expanded=false id="vercel-ai-sdk" %}}
{{< tabs >}}
{{% tab "Node.js" %}}
L'intégration [Vercel AI SDK][1] trace automatiquement la génération de texte et d'objets, les embeddings et les appels d'outils en interceptant les spans OpenTelemetry créés par le cœur sous-jacent [Vercel AI SDK][2] et en les convertissant en spans Agent Observability.

**Nom du package :** `ai`\
**Nom de l'intégration :** `ai`

### Méthodes tracées {#traced-methods-23}
- [Génération de texte][3] :
  - `generateText`
  - `streamText`
- [Génération d'objets][4] :
  - `generateObject`
  - `streamObject`
- [Embedding][5] :
  - `embed`
  - `embedMany`
- [Appels d'outils][6] :
  - `tool.execute`

### Télémétrie du SDK Vercel AI Core {#vercel-ai-core-sdk-telemetry}

Cette intégration applique automatiquement un patch au traceur transmis à chacune des méthodes tracées via l'option [`experimental_telemetry`][7]. Si aucune configuration `experimental_telemetry` n'est transmise, l'intégration l'active pour continuer à envoyer des spans Agent Observability.

```javascript
require('dd-trace').init({
  llmobs: {
    mlApp: 'my-ml-app',
  }
});

const { generateText } = require('ai');
const { openai } = require('@ai-sdk/openai');

async function main () {
  let result = await generateText({
    model: openai('gpt-4o'),
    ...
    experimental_telemetry: {
      isEnabled: true,
      tracer: someTracerProvider.getTracer('ai'), // this tracer will be patched to format and send created spans to Agent Observability
    }
  });

  result = await generateText({
    model: openai('gpt-4o'),
    ...
  }); // since no tracer is passed in, the integration will enable it to still send Agent Observability spans
}
```

**Remarque** : si `experimental_telemetry.isEnabled` est défini sur `false`, l'intégration ne l'active pas et n'envoie pas de spans à Agent Observability.

[1]: /fr/integrations/vercel-ai-sdk
[2]: https://ai-sdk.dev/docs/introduction
[3]: https://ai-sdk.dev/docs/ai-sdk-core/generating-text
[4]: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
[5]: https://ai-sdk.dev/docs/ai-sdk-core/embeddings
[6]: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
[7]: https://ai-sdk.dev/docs/ai-sdk-core/telemetry
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vertex AI" level="h3" expanded=false id="vertex-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration [Vertex AI][1] trace automatiquement les appels de génération de contenu et de messages de chat effectués via le [SDK Python Vertex AI de Google][2].

**Nom du package :** `vertexai`\
**Nom de l'intégration :** `vertexai`

### Méthodes tracées {#traced-methods-24}

L'intégration Vertex AI instrumente les méthodes suivantes :

- [Génération de contenu][3] (y compris les appels en flux) :
  - `model.generate_content()`
  - `model.generate_content_async()`

- [Messages de chat][4] (y compris les appels en flux) :
  - `chat.send_message()`
  - `chat.send_message_async()`

[1]: /fr/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_preview_generative_models_GenerativeModel_generate_content_summary
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_generative_models_ChatSession_send_message_summary
{{% /tab %}}

{{% tab "Node.js" %}}
[L'intégration Vertex AI][1] trace automatiquement les appels de génération de contenu et de messages de chat effectués via le [SDK Node.js Vertex AI de Google][2].

**Nom du package :** `@google-cloud/vertexai`\
**Nom de l'intégration :** `google-cloud-vertexai`

### Méthodes tracées {#traced-methods-25}

L'intégration Vertex AI instrumente les méthodes suivantes :

- [Génération de contenu][3] :
  - `model.generateContent()`
  - `model.generateContentStream()`
- [Messages de chat][4] :
  - `chat.sendMessage()`
  - `chat.sendMessageStream()`

[1]: /fr/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-text-prompt-requests
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-multiturn-chat-requests
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="vLLM" level="h3" expanded=false id="vllm" %}}
{{< tabs >}}
{{% tab "Python" %}}
L'intégration vLLM trace automatiquement le traitement des requêtes et la génération de jetons dans le moteur d'inférence [vLLM][1]. Elle capture le nom du modèle, les jetons d'entrée et de sortie, ainsi que les métriques de latence (temps jusqu'au premier jeton, temps de file d'attente, temps de préremplissage, temps de décodage et temps d'inférence).

**Nom du package :** `vllm`\
**Nom de l'intégration :** `vllm`

### Méthodes tracées {#traced-methods-26}

L'intégration vLLM instrumente les méthodes suivantes sur `LLMEngine` (hors ligne) et `AsyncLLM` (en ligne) :

- Traitement des entrées :
  - `Processor.process_inputs`
- Traitement des sorties :
  - `OutputProcessor.process_outputs`

[1]: https://docs.vllm.ai/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

## Activer ou désactiver les intégrations LLM {#enable-or-disable-llm-integrations}

Toutes les intégrations sont **activées par défaut**.

### Désactiver toutes les intégrations LLM {#disable-all-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
Utilisez la [configuration du SDK dans le code][1] et spécifiez `integrations_enabled=False`.

**Exemple** : configuration du SDK dans le code qui désactive toutes les intégrations LLM

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)
```

[1]: /fr/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
Utilisez la [configuration du SDK dans le code][1] et spécifiez `plugins: false`.

**Exemple** : configuration du SDK dans le code qui désactive toutes les intégrations LLM

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
```

[1]: /fr/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

### Activer uniquement des intégrations LLM spécifiques {#only-enable-specific-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
1. Utilisez la [configuration du SDK dans le code][1] et désactivez toutes les intégrations avec `integrations_enabled=False`.
2. Activez manuellement certaines intégrations avec `ddtrace.patch()`.

**Exemple** : configuration du SDK dans le code qui active uniquement l'intégration LangChain

```python
from ddtrace import patch
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)

patch(langchain=True)
```

[1]: /fr/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. Utilisez la [configuration du SDK dans le code][1] et désactivez toutes les intégrations avec `plugins: false`.
2. Activez manuellement certaines intégrations avec `use()`.

**Exemple** : configuration du SDK dans le code qui active uniquement l'intégration LangChain

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
tracer.use('langchain', true);
```

[1]: /fr/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

Pour contrôler plus précisément l'application de correctifs à la bibliothèque et l'intégration qui démarre le span, vous pouvez définir les variables d'environnement suivantes :

{{< tabs >}}
{{% tab "Python" %}}

`DD_PATCH_MODULES`
: Une liste de modules séparés par des virgules pour lesquels activer ou désactiver l'application de correctifs. Remplace le comportement par défaut de l'application de correctifs. Utilisez le format `module:true,module:false`. Disponible dans la version 2.17.4+.<br>
**Exemple** : `DD_PATCH_MODULES=openai:false,langchain:false`

{{% /tab %}}

{{% tab "Node.js" %}}

`DD_TRACE_DISABLED_INSTRUMENTATIONS`
: Une chaîne contenant des noms de bibliothèques séparés par des virgules, auxquelles aucun correctif n'est appliqué lors de l'initialisation du traceur.<br>
**Exemple** : `DD_TRACE_DISABLED_INSTRUMENTATIONS=openai,http`

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/instrument/sdk
[2]: /fr/llm_observability/quickstart/