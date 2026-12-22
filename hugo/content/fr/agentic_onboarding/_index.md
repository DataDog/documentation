---
aliases:
- /fr/agentic_onboarding/setup/
- /fr/product_analytics/agentic_onboarding/
- /fr/real_user_monitoring/application_monitoring/agentic_onboarding/
- /fr/security/application_security/agentic_onboarding/
description: Configurez Datadog avec Pup CLI, le Datadog MCP Server ou des compétences
  d'agent pour les agents de codage IA.
further_reading:
- link: https://github.com/datadog-labs/agent-skills
  tag: GitHub
  text: Compétences Datadog pour les agents IA
- link: https://www.datadoghq.com/blog/serverless-agentic-onboarding/
  tag: Blog
  text: Instrumentez les applications serverless avec Agentic Onboarding.
- link: https://www.datadoghq.com/blog/agentic-onboarding/
  tag: Blog
  text: Laissez votre agent IA configurer Datadog avec l'Agentic Onboarding
title: Agentic Onboarding
---
## Présentation {#overview}

Agentic Onboarding est un ensemble d'outils pilotés par IA qui automatisent l'instrumentation Datadog pour vos applications et votre infrastructure :

- [Pup CLI](#pup-cli) : Configurez Datadog depuis un terminal avec `pup setup`, sans assistant de codage.
- [MCP Server](#mcp-server) : Configurez Datadog via un assistant de codage (tel que Claude Code ou Cursor), qui gère la détection et la configuration du framework depuis votre IDE.
- [Compétences d'agent](#agent-skills) : Ajoutez des instructions Datadog à votre agent de codage afin qu'il puisse configurer Datadog à partir d'un objectif en langage clair et gérer d'autres tâches Datadog.

Ces approches sont complémentaires et utilisent le même compte Datadog. Par exemple, vous pouvez installer le Datadog MCP Server dans votre IDE et exécuter la CLI dans un terminal.

## Pup CLI {#pup-cli}

La [Pup CLI][20] configure Datadog depuis votre terminal. Elle ne nécessite pas votre propre assistant de codage ou modèle d'IA, donc la configuration n'utilise pas les jetons de votre modèle. Utilisez la CLI lorsque :

- Vous n'avez pas accès à votre propre assistant de codage ou modèle d'IA.
- Vous ne souhaitez pas utiliser les jetons de votre modèle pour la configuration.
- Vous ne souhaitez pas installer de serveur MCP.
- Vous devez créer un compte Datadog, ce que la configuration MCP ne prend pas en charge.

La Pup CLI peut :

- Créer un compte Datadog de bout en bout depuis le terminal
- Lier un compte Datadog existant à votre environnement local
- Instrumenter l'infrastructure locale en tant que code (Terraform, Helm, Kustomize, Ansible, Pulumi, manifestes Kubernetes bruts, fichiers Docker Compose) en modifiant les fichiers sur place
- Instrumenter le code d'application local en ajoutant l'initialisation et la configuration du SDK pour les frontends et backends pris en charge

### Prérequis {#prerequisites}

- Node.js 22 ou version ultérieure. `pup setup` exécute le package de configuration de Datadog avec `npx`, il nécessite donc Node.js même si vous avez installé Pup avec Homebrew ou un binaire précompilé.

### Produits pris en charge {#supported-products}

La Pup CLI peut configurer les produits suivants. Transmettez la valeur de la colonne `--product` à l'option `--product` :

| Produit | `--product` |
|---------|------------|
| Agent Observability | `llm-obs` |
| Amazon ECS | `ecs` |
| App and API Protection | `app_and_api_protection` |
| Code Coverage | `ci_code_coverage` |
| Docker | `docker` |
| Error Tracking | `error-tracking` |
| Infrastructure Monitoring (Kubernetes) | `infra-monitoring` |
| Linux | `linux` |
| OpenTelemetry | `otel` |
| Product Analytics | `product-analytics` |
| Real User Monitoring (RUM) | `rum` |
| Serverless Monitoring | `serverless` |
| Studio | `studio` |
| Test Optimization | `test-optimization` |

#### Options spécifiques au produit {#product-specific-flags}

Certains produits acceptent des options supplémentaires facultatives en plus de `--product`. Chaque option prend une valeur :

| `--product` | Options |
|-------------|-------|
| `ci_code_coverage`, `llm-obs`, `serverless`, `test-optimization` | `--api-key` : clé d'API Datadog. |
| `docker` | `--products` : produits séparés par des virgules à activer : `infra`, `apm`, `logs`. Par défaut, les trois sont activés.<br>`--library-versions` : versions des bibliothèques de traçage, telles que `java:v1,python:v4`.<br>`--env` : tag d'environnement. Définit `DD_ENV`. |
| `ecs` | `--ecs-launch-type` : `fargate` ou `ec2`.<br>`--ecs-deployment-method` : `cli`, `terraform`, `cdk` ou `cloudformation`. |
| `error-tracking`, `product-analytics`, `rum`, `studio` | `--rum-application-id` (alias : `--app-id`) : identifiant d'application RUM. |
| `infra-monitoring` | `--enabled-products` (alias : `--k8s-products`) : produits séparés par des virgules à activer, tels que `infrastructure,logs,apm,otel`.<br>`--k8s-distro` : distribution Kubernetes, telle que `gke`, `eks`, `aks` ou `minikube`.<br>`--k8s-cluster-name` : nom du cluster.<br>`--k8s-env-name` : tag d'environnement.<br>`--k8s-library-versions` : versions des bibliothèques de traçage, telles que `java:v1,python:v4`.<br>`--k8s-target-namespaces` : espaces de noms séparés par des virgules à inclure.<br>`--k8s-disabled-namespaces` : espaces de noms séparés par des virgules à exclure.<br>`--k8s-registry` : registre de conteneurs pour les images Datadog, tel qu'un miroir ou un registre privé. |
| `linux` | `--products` : produits séparés par des virgules à activer : `infra`, `apm`, `logs`, `otel`. La valeur par défaut est `infra,apm,logs`.<br>`--env` : tag d'environnement. Définit `DD_ENV`. |
| `llm-obs` | `--llm-obs-app` : nom de l'application LLM. Définit `DD_LLMOBS_ML_APP`. |
| `product-analytics`, `rum` | `--rum-client-token` : jeton client RUM. |
| `rum` | `--rum-framework` : `react`, `vue`, `angular`, `nextjs`, `browser`, `react-native` ou `expo`. |
| `serverless` | `--serverless-compute-type` : `aws-lambda`, `gcp-cloud-run`, `gcp-cloud-run-functions` ou `azure-container-apps`.<br>`--serverless-runtime` : `nodejs`, `python`, `java`, `ruby`, `dotnet`, `go` ou `php` (`php` est pris en charge pour Cloud Run et Container Apps uniquement).<br>`--development-framework` : `aws-cdk`, `aws-sam`, `serverless-framework`, `terraform`, `ci` ou `other`.<br>`--use-otel true` : Instrumentez avec le SDK OpenTelemetry, en envoyant directement vers l'ingestion OTLP de Datadog. |

Par exemple :

```shell
npx @datadog/pup setup --site datadoghq.com --product ecs --ecs-launch-type fargate --ecs-deployment-method terraform
```

### Exécutez la commande de configuration {#run-the-setup-command}

Exécutez `pup setup` avec `npx`, en transmettant `--site` pour cibler votre [site Datadog][16] ({{< region-param key=dd_site code="true" >}}). Vous n'avez pas besoin d'installer Pup au préalable, car `npx` le télécharge. Si Pup est déjà [installé][20], exécutez `pup setup` directement au lieu de `npx @datadog/pup setup`, en utilisant les mêmes options.

Si vous vous êtes connecté avec [`pup auth login`][22], `pup setup` utilise cette connexion.

Vous disposez de deux options, selon que vous possédez déjà un compte Datadog ou non :

   {{< tabs >}}
   {{% tab "Configuration interactive" %}}
1. Utilisez cette option si vous n'avez pas de compte Datadog, ou si vous souhaitez que l'interface de ligne de commande recommande des produits basés sur l'analyse de votre code. L'interface de ligne de commande vous guide à travers la configuration du compte, l'analyse du dépôt et les recommandations de produits.

   ```shell
   npx @datadog/pup setup --site datadoghq.com
   ```
   Remplacez la valeur de `--site` par le site Datadog correspondant à votre compte : ({{< region-param key=dd_site code="true" >}}).

1. Appuyez sur <kbd>Entrée</kbd> sur l'écran d'accueil et choisissez si vous possédez un compte Datadog. Un navigateur s'ouvre pour l'OAuth (ou pour la création de compte si vous n'en avez pas encore). Terminez le flux et accordez l'accès à votre compte Datadog.
1. Entrez le chemin d'accès au dépôt que vous souhaitez instrumenter.
1. Avec votre consentement, l'interface de ligne de commande analyse le dépôt en mode lecture seule pour détecter votre pile technique.
1. Sur la base de la pile technique détectée, l'interface de ligne de commande recommande jusqu'à trois produits Datadog pris en charge. Les recommandations sont sélectionnées par défaut. Désélectionnez des recommandations individuelles, confirmez la sélection ou choisissez **Afficher toutes les options de configuration** pour utiliser la liste complète des options de configuration à la place.
   
   {{% /tab %}}
   
   {{% tab "Configuration directe" %}}
1. Utilisez cette option si vous possédez déjà un compte Datadog et savez quel produit vous souhaitez installer. Ajoutez l'indicateur `--product` pour passer directement à la configuration et ignorer l'analyse du dépôt ainsi que les recommandations de produits.

   ```shell
   npx @datadog/pup setup --site datadoghq.com --product <PRODUCT>
   ```

   - Remplacez la valeur de `--site` par le site Datadog correspondant à votre compte : ({{< region-param key=dd_site code="true" >}}).
   - Remplacez `<PRODUCT>` par l'un des produits listés dans la section [Produits pris en charge](#supported-products).
   - Vous pouvez également ajouter l'une des [options propres à ce produit](#product-specific-flags).

1. Appuyez sur <kbd>Entrée</kbd> sur l'écran d'accueil et choisissez si vous possédez un compte Datadog. Un navigateur s'ouvre pour l'OAuth (ou pour la création de compte si vous n'en avez pas encore). Terminez le flux et accordez l'accès à votre compte Datadog.

   {{% /tab %}}
   {{< /tabs >}}

#### Configurez et vérifiez votre configuration {#configure-and-verify-your-setup}

1. Si l'interface de ligne de commande ne peut pas générer de recommandations ou ne trouve pas de correspondance pertinente pour votre dépôt, elle vous dirige vers la liste complète des options de configuration.
   {{< img src="agentic_onboarding/product-selection.png" alt="Menu de l'interface de ligne de commande « Que souhaitez-vous configurer ? » regroupés par surveillance de l'infrastructure et du backend, surveillance du frontend, applications basées sur LLM et tests CI." style="width:80%;" >}}
1. L'interface de ligne de commande détecte les frameworks de votre projet, applique la configuration requise et provisionne toutes les variables d'environnement nécessaires. La progression est signalée phase par phase.
   {{< img src="agentic_onboarding/setup-example.png" alt="Interface de ligne de commande affichant « Instrumenting your app, Stage 1 of 3: Datadog RUM (Real User Monitoring) » avec les étapes de progression." style="width:80%;" >}}
1. Une fois la configuration terminée, l'interface de ligne de commande liste les produits instrumentés et fournit des liens vers l'interface utilisateur Datadog pour vérifier les données entrantes.

1. Validez les modifications dans votre dépôt. Vous pouvez modifier les variables d'environnement Datadog (clés d'API, identifiants d'application) pour votre environnement spécifique.

Une fois l'interface de ligne de commande terminée, consultez la section [Étapes suivantes](#next-steps) pour confirmer que les données circulent.

### Mode sans interface {#headless-mode}

Le mode sans interface est conçu pour les configurations sans surveillance. Un agent de codage IA, un job CI ou un script peut exécuter l'interface de ligne de commande directement dans votre dépôt et effectuer l'instrumentation Datadog de manière autonome. Aucune personne n'a besoin d'être présente pour approuver les invites ou faire des choix interactifs.

Le mode sans interface s'active automatiquement lorsqu'un [agent de codage IA pris en charge][21] démarre `pup setup`, ou lorsqu'il n'y a pas de terminal interactif, comme dans un job CI. Pour l'activer manuellement, ajoutez `--headless` :

```shell
DD_API_KEY=<API_KEY> DD_APP_KEY=<APP_KEY> \
  npx @datadog/pup setup \
  --headless \
  --site datadoghq.com \
  --product rum
```

En mode sans interface :

- `--site` est facultatif. Si vous l'omettez, `pup setup` utilise la variable d'environnement `DD_SITE`, puis le site de votre connexion Pup ou de votre fichier de configuration, puis `datadoghq.com`.
- `--product` est facultatif. Si vous l'omettez, `pup setup` analyse le dépôt et configure le produit recommandé en priorité. Pour voir les recommandations sans rien changer, ajoutez `--recommend-only` : la commande les affiche au format JSON, puis se termine.

Le mode sans interface utilise le premier moyen de connexion disponible parmi les suivants :

1. Votre connexion Pup, ou la variable d'environnement `DD_ACCESS_TOKEN`. Si l'une ou l'autre est présente, `pup setup` ignore `DD_API_KEY` et `DD_APP_KEY`.
1. Les `DD_API_KEY` et `DD_APP_KEY` [variables d'environnement][19]. Fournissez les deux variables ensemble.
1. OAuth dans le navigateur. La commande de configuration ouvre un navigateur pour vous permettre de vous connecter. Il s'agit de la seule étape en mode sans interface qui nécessite une intervention de l'utilisateur, et elle requiert une URL de rappel sur localhost. Sur des machines distantes ou lors d'exécutions entièrement automatisées, utilisez l'une des autres options.

En exécutant `pup setup` en mode sans interface, vous confirmez que le téléversement du code source et l'exécution automatique des commandes sont autorisés pour le projet cible. Cela s'applique que vous ajoutiez `--headless` ou que le mode sans interface s'active automatiquement.

## MCP Server {#mcp-server}

Le Datadog MCP Server expose l'ensemble d'outils `onboarding` à tout assistant de codage compatible MCP. Après avoir installé et authentifié le serveur, vous instrumentez un projet en saisissant une invite d'une ligne. L'agent lit votre code, appelle les outils MCP (avec votre autorisation), applique les modifications et vérifie le résultat.

### Prérequis {#prerequisites-1}

- Un assistant de codage compatible MCP, tel que [Claude Code][17] ou [Cursor][18]
- Un compte Datadog

### Cadres pris en charge {#supported-frameworks}

| Produit | Frameworks |
|---------|------------|
| Error Tracking, RUM, Product Analytics | Android, Angular, iOS, Next.js, React, Svelte, Vanilla JS, Vue |
| Kubernetes Observability | Helm, Kustomize, raw manifests, Terraform, Pulumi, Ansible (pour GKE, EKS, AKS, minikube et d'autres comme kind, k3s et OpenShift) |
| Docker Observability | `docker-compose` et déploiements sidecar (`docker run`); Terraform, Ansible et autres IaC (Pulumi, CloudFormation, Puppet, Chef) |
| Linux Observability | Terraform, Ansible, autres IaC (Pulumi, CloudFormation, Puppet, Chef) et installation plain-shell |
| Serverless Monitoring (AWS Lambda) | AWS SAM, AWS CDK, Serverless Framework, Terraform, `datadog-ci lambda instrument` |
| Serverless Monitoring (GCP Cloud Run et Cloud Run Functions) | Terraform, `gcloud run deploy`, Cloud Run YAML, Dockerfile, Gen 2 `gcloud functions deploy` |
| Serverless Monitoring (Azure Container Apps) | Terraform, Bicep, ARM template, `azure.yaml` (azd), `az containerapp` CLI |
| Agent Observability | OpenAI, Anthropic, LangChain, Vercel AI SDK (détection automatique à partir des dépendances du projet) |
| OpenTelemetry | Node.js / server-side TS, Browser JS / React / Vite, Python (Django, Flask, FastAPI), Java, Go |
| App and API Protection | Python, Node.js, Java, Go, Ruby, .NET, PHP, et proxys (Envoy, HAProxy) pour Linux, Windows, Kubernetes, Docker, GCP Cloud Run et AWS Lambda, AWS Fargate/ECS |
| Code Coverage, Test Optimization | Jest, Vitest, Mocha, Playwright, Cypress, pytest, unittest, JUnit, TestNG, RSpec, minitest, xUnit, NUnit, MSTest v2, `go test`, XCTest / Swift Testing |

### Étape 1 : Installez le serveur MCP {#step-1-install-the-mcp-server}

{{< tabs >}}
{{% tab "Claude Code" %}}
Dans une session Claude Code active, exécutez :

   <pre><code>claude mcp add --transport http datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}} "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"</code></pre>
{{% /tab %}}

{{% tab "Cursor" %}}
**Option 1 : Lien d'installation (recommandé)**

Cliquez sur le lien d'installation pour votre [site Datadog][1], puis confirmez {{< ui >}}Install{{< /ui >}} pour le serveur `datadog-onboarding-`{{< region-param key="dd_datacenter_lowercase" >}}lorsque Cursor s'ouvre.

   <pre><code>{{< region-param key="cursor_mcp_install_deeplink" >}}</code></pre>

**Option 2 : Configuration manuelle**

Ajoutez le MCP Server à `~/.cursor/mcp.json`:

<pre><code>{
  "mcpServers": {
    "datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}": {
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"
    }
  }
}</code></pre>

[1]: /fr/getting_started/site/

{{% /tab %}}

{{% tab "Autres clients MCP" %}}

Tout client MCP qui prend en charge le transport HTTP peut se connecter au Datadog MCP Server. Pointez-le vers l'endpoint de votre [site Datadog][1] :

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding</code></pre>

[1]: /fr/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

### Étape 2 : Authentifier le serveur MCP {#step-2-authenticate-the-mcp-server}

1. Une fois le serveur MCP installé, votre assistant de codage vous invite à vous authentifier. Appuyez sur <kbd>Entrée</kbd> pour ouvrir l'écran OAuth de Datadog dans votre navigateur.
1. Une fois l'authentification terminée, choisissez {{< ui >}}Open{{< /ui >}} pour revenir à votre IDE et accorder au serveur MCP l'accès à votre compte Datadog.
1. Confirmez que les outils MCP apparaissent sous le serveur `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` server.

### Étape 3 : Instrumenter votre projet {#step-3-instrument-your-project}

Envoyez l'invite qui correspond au produit que vous souhaitez configurer :

{{< tabs >}}
{{% tab "Error Tracking" %}}
{{< code-block lang="text" >}}Add Datadog Error Tracking to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Real User Monitoring" %}}
{{< code-block lang="text" >}}Add Datadog Real User Monitoring to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Product Analytics" %}}
{{< code-block lang="text" >}}Add Datadog Product Analytics to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Infrastructure Monitoring" %}}

**Kubernetes**
{{< code-block lang="text" >}}Add Datadog for Kubernetes to my project{{< /code-block >}}

**Docker**
{{< code-block lang="text" >}}Add Datadog for Docker to my project{{< /code-block >}}

{{% /tab %}}

{{% tab "Protection des applications et des API" %}}
{{< code-block lang="text" >}}Add Datadog App and API Protection to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Serverless Monitoring" %}}

**AWS Lambda**
{{< code-block lang="text" >}}Add Datadog for AWS Lambda to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda{{< /code-block >}}

**Conteneurs GCP Cloud Run**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run containers to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run{{< /code-block >}}

**Fonctions GCP Cloud Run**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run functions to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run-functions{{< /code-block >}}

**Azure Container Apps**
{{< code-block lang="text" >}}Add Datadog for Azure Container Apps to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=azure-container-apps{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

L'agent détecte votre pile, demande l'autorisation avant chaque appel d'outil, applique les modifications localement (sans les valider) et affiche les étapes de vérification.

Une fois l'agent terminé, validez les modifications dans votre dépôt et définissez toutes les nouvelles variables d'environnement (clés d'API, identifiants d'application) dans votre environnement de production. Consultez ensuite la section [Étapes suivantes](#next-steps) pour confirmer que les données circulent.

## Compétences de l'Agent{#agent-skills}

Les compétences d'agent sont des instructions qui apprennent à un agent de codage IA comment effectuer des tâches Datadog. Utilisez-les pour configurer Datadog à partir d'un objectif en langage clair, tel que « surveiller cette application », ou pour des tâches telles que la recherche de logs et la création de moniteurs.

Commencez par la compétence `dd-orchestrator`. Elle recommande des produits Datadog pour votre projet, vous présente un plan de configuration et exécute ce plan après votre approbation.

**Remarque** : La compétence `dd-orchestrator` est en version bêta.

### Prérequis {#prerequisites-2}

- Un agent de codage prenant en charge les compétences, tel que Claude Code, Codex, Cursor ou Gemini CLI
- Node.js 22.20 ou version ultérieure, pour installer des compétences avec `npx`
- Python 3, pour la compétence `dd-orchestrator`

Certaines étapes de configuration utilisent également des outils pour votre environnement, tels que `kubectl` et Helm pour Kubernetes, Terraform pour les intégrations cloud, ou le [Pup CLI][20].

### Installer l'orchestrateur {#install-the-orchestrator}

Exécutez cette commande depuis le répertoire de votre projet :

```shell
npx skills add datadog-labs/agent-skills --skill dd-orchestrator --full-depth
```

Lorsque vous y êtes invité, sélectionnez votre agent et choisissez d'installer la compétence pour ce projet ou pour tous les projets. Vous n'avez pas besoin d'installer d'autres compétences. L'orchestrateur obtient les compétences dont il a besoin lors de la configuration.

Pour confirmer l'installation, exécutez `npx skills list` et vérifiez que `dd-orchestrator` apparaît dans la sortie.

### Configurer Datadog avec l'orchestrateur {#set-up-datadog-with-the-orchestrator}

1. Ouvrez votre projet dans votre agent de codage.
1. Demandez à l'agent de configurer Datadog :

   ```text
   Use the dd-orchestrator skill to set up Datadog for this project.
   ```

   Pour choisir vous-même les produits, nommez-les dans l'invite. Par exemple : « Utilisez la compétence dd-orchestrator pour configurer APM et RUM. »
1. Connectez-vous à Datadog ou créez un compte lorsque vous y êtes invité. Si `DD_API_KEY`, `DD_APP_KEY` et `DD_SITE` sont déjà définis, l'orchestrateur propose de les utiliser.
1. Examinez le plan. Il liste les produits à configurer, les étapes à exécuter, les choix que vous devez faire et les produits qu'il ne peut pas configurer pour vous. Approuvez le plan pour démarrer la configuration.
1. Une fois la configuration terminée, lisez le résumé. Il liste ce qui a changé, les étapes qu'il vous reste à effectuer et des liens pour confirmer que les données atteignent Datadog.
1. Examinez les modifications et validez-les dans votre dépôt. Si l'orchestrateur a enregistré des clés d'API dans un fichier `.env`, il a également ajouté `.env` à votre fichier `.gitignore`.

Pour vous connecter sans navigateur, par exemple sur une machine distante, définissez `DD_API_KEY`, `DD_APP_KEY` et `DD_SITE` avant de commencer, et demandez une configuration non interactive dans votre invite. L'orchestrateur vous demande toujours d'approuver le plan.

Certaines pages de produits incluent une invite ou une commande d'installation prête à l'emploi, telles que [RUM Browser Monitoring][24] et [Single Step APM Instrumentation][25].

Consultez ensuite la section [Étapes suivantes](#next-steps) pour confirmer que les données circulent.

### Utiliser d'autres compétences {#use-other-skills}

L'orchestrateur utilise d'autres compétences selon les besoins. Vous pouvez également installer une compétence seule pour une tâche spécifique. Les compétences couvrent des domaines tels que l'installation de l'Agent, l'APM, le RUM et les SDK mobiles, Agent Observability, les intégrations cloud, Cloud Cost Management, les logs, les moniteurs, Audit Trail et Test Optimization.

Pour voir le nom de chaque compétence, exécutez :

```shell
npx skills add datadog-labs/agent-skills --list --full-depth
```

Pour installer une compétence, exécutez la commande suivante avec son nom, puis référencez la compétence dans votre invite :

```shell
npx skills add datadog-labs/agent-skills --skill <SKILL_NAME> --full-depth
```

Pour lire le code source d'une compétence ou contribuer, consultez le [dépôt des compétences de l'agent][23].

### Mettre à jour ou supprimer des compétences {#update-or-remove-skills}

Pour mettre à jour vos compétences installées, exécutez :

```shell
npx skills update
```

Pour supprimer une compétence, exécutez :

```shell
npx skills remove <SKILL_NAME>
```

## Étapes suivantes {#next-steps}

Confirmez que les données circulent dans l'interface utilisateur Datadog pour le produit que vous avez configuré :

- [Error Tracking][6]
- [App and API Protection][11]
- [RUM > Applications][7]
- [APM > Services][12]
- [Infrastructure > Hosts][8]
- [Serverless > Functions][9]
- [Logs > Live Tail][10]


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://app.datadoghq.com/error-tracking
[7]: https://app.datadoghq.com/rum/list
[8]: https://app.datadoghq.com/infrastructure
[9]: https://app.datadoghq.com/functions
[10]: https://app.datadoghq.com/logs/livetail
[11]: https://app.datadoghq.com/security/appsec
[12]: https://app.datadoghq.com/apm/services
[16]: /fr/getting_started/site/
[17]: https://claude.com/product/claude-code
[18]: https://cursor.com/
[19]: /fr/account_management/api-app-keys/
[20]: /fr/cli/
[21]: /fr/cli/#agent-mode
[22]: /fr/cli/#authentication
[23]: https://github.com/datadog-labs/agent-skills
[24]: /fr/real_user_monitoring/application_monitoring/browser/
[25]: /fr/tracing/trace_collection/single-step-apm/