---
aliases:
- /fr/serverless/installation/installing_the_library/
- /fr/serverless/installation
- /fr/serverless/aws_lambda/installation
further_reading:
- link: /serverless/configuration/
  tag: Documentation
  text: Configurer Serverless Monitoring
- link: /integrations/amazon_lambda/
  tag: Documentation
  text: Intégration AWS Lambda
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: Centre d'apprentissage
  text: Configurer AWS Lambda pour Serverless Monitoring avec Datadog
- link: /mcp_server/tools/#serverless_onboarding
  tag: Documentation
  text: 'Datadog MCP Server : serverless_onboarding tool'
title: Instrumentez les applications AWS Lambda
---
## Présentation {#overview}

Instrumentez vos applications AWS Lambda avec la Datadog Lambda Extension pour collecter des traces, des métriques améliorées et des métriques personnalisées. La Datadog Lambda Extension est analogue à l'utilisation du Datadog Agent et des Datadog SDKs pour l'infrastructure et les applications basées sur des hosts.

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Un diagramme qui montre comment Datadog reçoit la télémétrie de votre application AWS Lambda instrumentée. Votre application Lambda, instrumentée avec la Datadog Lambda Library, envoie des logs, des traces, des métriques améliorées et des métriques personnalisées à la Datadog Lambda Extension, qui transmet ensuite ces données à Datadog." style="width:100%;" >}}

## Démarrage rapide {#quick-start}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Cette fonctionnalité n'est pas prise en charge pour votre <a href="/getting_started/site">site Datadog sélectionné</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Pour commencer, [créez un compte Datadog][1] si vous n'en avez pas déjà un. Ensuite, suivez le [flux d'installation dans l'application via Fleet Automation][8] pour AWS Lambda afin d'instrumenter vos fonctions Lambda. Cette configuration de démarrage rapide permet à vos fonctions d'envoyer des métriques, des logs et des traces en temps réel à Datadog.

Un exemple d'application est [disponible sur GitHub][6] avec des instructions sur la façon de déployer avec plusieurs runtimes et outils d'infrastructure-as-code.

Le processus de démarrage rapide configure vos fonctions Lambda à la volée. Pour instrumenter les fonctions Lambda de manière permanente, consultez les sections ci-dessous pour l'onboarding assisté par agent ou l'instrumentation manuelle.

## Configuration avec l'onboarding assisté par agent {#set-up-with-agentic-onboarding}

Utilisez l'onboarding assisté par agent pour configurer la surveillance de vos fonctions Lambda avec l'assistance de l'IA. L'onboarding assisté par agent détecte les frameworks de votre projet, applique la configuration requise sur place et vérifie que les données circulent. Trois approches complémentaires utilisent le même compte Datadog :

- **Pup CLI** : Exécutez `pup setup` depuis votre terminal. Il n'a pas besoin de votre propre assistant de codage ni de votre propre modèle d'IA : sa configuration ne consomme donc pas de jetons de votre modèle.
- **Compétence d'Agent** : Donnez à votre assistant de codage, tel que Claude Code, Cursor ou Codex, une invite qui le dirige vers une compétence Datadog. Il n'a pas besoin du serveur MCP.
- **MCP Server** : Configurez-le depuis votre IDE via un assistant de codage tel que Claude Code ou Cursor.

{{< tabs >}}
{{% tab "Interface de ligne de commande Pup" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Cette fonctionnalité n'est pas prise en charge pour votre <a href="/getting_started/site">site Datadog sélectionné</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Exécutez `pup setup` dans le répertoire de votre projet (nécessite Node.js 22+). Il lie votre compte Datadog, puis instrumente votre fonction Lambda :

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda
```

Omettez `--product` pour exécuter de manière interactive, ou ajoutez `--site` pour cibler votre site Datadog.

{{% /tab %}}
{{% tab "Compétence d'Agent" %}}

Collez cette invite dans votre assistant de codage, tel que Claude Code, Cursor ou Codex, depuis le répertoire de votre projet :

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-lambda/SKILL.md, set up Datadog Serverless Monitoring for my AWS Lambda functions.
{{< /code-block >}}

La compétence détecte comment vos fonctions sont déployées (Serverless Framework, AWS SAM, AWS CDK, Terraform, SST v3 ou la CLI Datadog) et applique la configuration Datadog correspondante. Elle modifie votre code et votre configuration, mais ne déploie rien, et demande confirmation avant que la CLI Datadog ne modifie des ressources en production.

{{% /tab %}}
{{% tab "MCP Server" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Cette fonctionnalité n'est pas prise en charge pour votre <a href="/getting_started/site">site Datadog sélectionné</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Utilisez l'outil [`serverless_onboarding`](https://docs.datadoghq.com/fr/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) du serveur Datadog MCP pour configurer la surveillance de vos fonctions Lambda avec l'assistance de l'IA. Une fois connecté, essayez une invite telle que :

```
Help me monitor my AWS Lambda functions with Datadog.
```

{{% /tab %}}
{{< /tabs >}}

## Instrumentation manuelle {#manual-instrumentation}

{{< card-grid card_width="30%" image_width="200" >}}
  {{< image-card href="/serverless/installation/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/installation/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/installation/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/installation/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/installation/go/" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/installation/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

## Exigences de mémoire {#memory-requirements}

La Datadog Lambda Extension et le SDK Datadog s'exécutent au sein de votre fonction et augmentent donc la mémoire utilisée à chaque invocation. La surcharge varie selon l'environnement d'exécution. Par exemple, avec Python, l'extension et le SDK utilisent ensemble environ 70 MB. Datadog ne modifie pas la taille de la mémoire ou le délai d'expiration de votre fonction. Une fonction disposant de peu de marge, comme une fonction utilisant la valeur par défaut d'AWS de 128 MB, peut manquer de mémoire ou dépasser son délai d'exécution après avoir été instrumentée.

Datadog recommande une taille de mémoire d'au moins 256 MB pour les fonctions instrumentées. Si une fonction dispose de moins de 256 MB de mémoire, augmentez sa taille de mémoire avant de l'instrumenter. Après avoir instrumenté la fonction, vérifiez son utilisation de la mémoire et sa durée.

Les outils d'installation suivants affichent un avertissement lorsqu'ils instrumentent une fonction disposant de moins de 256 MB de mémoire. Les outils instrumentent tout de même la fonction. Pour désactiver l'avertissement après avoir confirmé qu'une fonction dispose d'une marge suffisante, utilisez l'option correspondant à votre outil :

| Outil | Option pour désactiver l'avertissement | Par défaut |
|---|---|---|
| [Datadog CLI][10] (`datadog-ci lambda instrument`) | `--suppress-low-memory-warning`indicateur, ou `"suppressLowMemoryWarning": true` dans la `lambda`section du `datadog-ci.json`fichier de configuration | `false` |
| [Plugin Serverless Framework][11] | `suppressLowMemoryWarning: true`paramètre sous `custom.datadog` | `false` |
| [Construct AWS CDK][12] (`DatadogLambda`) | `suppressLowMemoryWarning: true`propriété (`suppress_low_memory_warning=True` en Python) | `false` |
| [Macro CloudFormation][13] | `suppressLowMemoryWarning: true`paramètre, ou la `DD_SUPPRESS_LOW_MEMORY_WARNING=true`variable d'environnement sur la fonction de macro | `false` |
| [Module Terraform][14] (`terraform-aws-lambda-datadog`) | `suppress_low_memory_warning = true`variable | `false` |

Le module Terraform signale l'avertissement en tant qu'avertissement de vérification Terraform. La macro CloudFormation ne peut pas renvoyer d'avertissements au déploiement ; elle écrit donc l'avertissement dans les logs CloudWatch de la fonction de macro.

Si une fonction ne définit pas de taille de mémoire, le construct AWS CDK, la macro CloudFormation et le module Terraform utilisent la valeur par défaut AWS de 128 MB et affichent l'avertissement. Le Serverless Framework utilise une taille de mémoire par défaut de 1 024 MB, de sorte que le plugin Serverless Framework n'affiche pas l'avertissement pour ces fonctions.

L'[instrumentation à distance][5] n'émet pas d'avertissement et n'ignore pas les fonctions disposant de moins de 256 MB de mémoire. Pour laisser ces fonctions non instrumentées, ne les sélectionnez pas.

## Configurations avancées {#advanced-configurations}

Une fois l'instrumentation terminée et la collecte de télémétrie configurée, vous pouvez utiliser [Configure Serverless Monitoring for AWS Lambda][3] pour :

- Connectez vos métriques, traces et logs à l'aide d'étiquettes
- collecter la télémétrie à partir de ressources AWS telles qu'API Gateway, AppSync et Step Functions
- capturer les charges utiles de requête et de réponse pour des invocations Lambda individuelles
- lier les erreurs de vos fonctions Lambda à votre code source
- filtrer ou nettoyer les informations sensibles des logs ou des traces

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/signup/
[3]: /fr/serverless/aws_lambda/configuration/
[4]: /fr/serverless/aws_lambda/fips-compliance/
[5]: /fr/serverless/aws_lambda/remote_instrumentation
[6]: https://github.com/DataDog/serverless-sample-app
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=lambda
[9]: /fr/mcp_server/tools/#serverless_onboarding
[10]: /fr/serverless/libraries_integrations/cli/
[11]: /fr/serverless/libraries_integrations/plugin/
[12]: /fr/serverless/libraries_integrations/cdk/
[13]: /fr/serverless/libraries_integrations/macro/
[14]: https://github.com/DataDog/terraform-aws-lambda-datadog